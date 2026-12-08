#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
儿歌真人演唱音频采集（适配本项目奇趣乐园）

参考 WorkBuddy 流程 A（网上公开真人演唱视频 → 采集 + 转码，不是 AI 合成），按本项目做了三点改造：
  1. 只认 js/rhyme.js 里现有的儿歌（id / 标题 / 首句），输出到 audio/r_<id>.mp3；
  2. 最终格式对齐 tools/normalize-audio.py 的房规：-17.5 LUFS / 24kHz / 单声道 / 24kbps，
     这样「听演唱」按钮直接就能播，且和故事/诗词一样响；
  3. 音源不写死某一个站：主走 B 站公开搜索接口（search / view / playurl 都能直接开，
     绕开 yt-dlp 抓网页被 412 挡的问题），每首按候选打分自动换源，并做校验。

用法：
  python3 tools/rhyme-audio.py --dry              # 只搜候选并打印，不下载、不落盘
  python3 tools/rhyme-audio.py                    # 逐首下载+校验+转码，写 audio/r_<id>.mp3（已存在则跳过）
  python3 tools/rhyme-audio.py --only tigers      # 只做某一首
  python3 tools/rhyme-audio.py --redo             # 已存在的也重下

注意：下载用的媒体 CDN 会按出口 IP 放行，云沙箱这类机房 IP 常被 403 挡；
      本机/家用网络一般能直接下。--dry 只走搜索接口，机房 IP 也能跑。
"""
import hashlib, json, os, re, subprocess, sys, time, urllib.parse, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AU = os.path.join(ROOT, 'audio')
UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/120.0 Safari/537.36")
REFER = "https://www.bilibili.com/"
COOKIE = "buvid3=12345678-1234-1234-1234-123456789012infoc"   # 搜索接口随便给一个即可
FF = os.environ.get("FFMPEG", "ffmpeg")
LOUD = "loudnorm=I=-17.5:TP=-1.5:LRA=11"       # 与 normalize-audio.py 一致

BANNED = ("伴奏", "纯音乐", "钢琴", "吉他", "器乐", "教学", "舞蹈", "简谱", "朗诵",
          "英语", "英文", "钢琴曲", "demo", "Demo")
GOOD = ("儿歌", "童谣", "经典", "完整", "贝瓦", "亲宝", "贝乐虎", "兔小贝", "宝宝", "唱")


def http_json(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Referer": REFER, "Cookie": COOKIE})
    with urllib.request.urlopen(req, timeout=25) as r:
        return json.loads(r.read().decode("utf-8", "ignore"))


def rhymes():
    src = open(os.path.join(ROOT, 'js', 'rhyme.js'), encoding='utf-8').read()
    out = []
    for m in re.finditer(r"\{id:'([^']+)',\s*title:'([^']+)'", src):
        rid, title = m.group(1), m.group(2)
        seg = src[m.start():]
        tm = re.search(r"lines:\s*\[\s*\{text:'([^']+)'", seg)
        out.append({"id": rid, "title": title, "first": tm.group(1) if tm else title})
    return out


def parse_dur(s):
    parts = [int(x) for x in str(s).split(":") if x.strip().isdigit()]
    sec = 0
    for p in parts:
        sec = sec * 60 + p
    return sec


def search(title, first):
    kw = f"{title} {first} 儿歌"
    url = ("https://api.bilibili.com/x/web-interface/search/type"
           f"?search_type=video&keyword={urllib.parse.quote(kw)}")
    d = http_json(url)
    res = []
    for r in (d.get("data") or {}).get("result") or []:
        t = re.sub(r"</?em[^>]*>", "", r.get("title", ""))
        sec = parse_dur(r.get("duration", ""))
        res.append({"bvid": r.get("bvid"), "title": t, "sec": sec,
                    "author": r.get("author", ""), "play": r.get("play", 0)})
    return res


def score(r):
    t = r["title"]
    s = 0
    s += sum(3 for g in GOOD if g in t)
    s -= sum(6 for b in BANNED if b in t)
    if 20 <= r["sec"] <= 300:
        s += 2
    elif r["sec"] > 600:          # 合集/串烧：大概率不是单曲
        s -= 4
    elif 0 < r["sec"] < 12:       # 几秒钟的片头
        s -= 8
    return s


def get_cid(bvid):
    d = http_json(f"https://api.bilibili.com/x/web-interface/view?bvid={bvid}")
    return (d.get("data") or {}).get("cid")


def audio_urls(bvid, cid):
    d = http_json(f"https://api.bilibili.com/x/player/playurl?bvid={bvid}&cid={cid}&fnval=16&fourk=0")
    audio = ((d.get("data") or {}).get("dash") or {}).get("audio") or []
    urls = []
    for a in audio:
        urls.append(a.get("baseUrl"))
        urls.extend(a.get("backupUrl") or [])
    return [u for u in urls if u]


def download(url, dst):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Referer": REFER, "Cookie": COOKIE})
    with urllib.request.urlopen(req, timeout=180) as r, open(dst, 'wb') as f:
        while True:
            b = r.read(1 << 16)
            if not b:
                break
            f.write(b)
    return os.path.getsize(dst)


def probe(path):
    p = subprocess.run([FF, '-hide_banner', '-i', path, '-af', 'volumedetect',
                        '-f', 'null', '-'], capture_output=True, text=True, errors='ignore')
    err = p.stderr
    m = re.search(r"Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)", err)
    sec = 0.0
    if m:
        sec = int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3))
    v = re.search(r"mean_volume:\s*(-?[\d.]+)\s*dB", err)
    return sec, (float(v.group(1)) if v else -100.0)


def convert(src, rid):
    tmp = os.path.join(AU, f"r_{rid}.mp3.tmp")
    r = subprocess.run([FF, '-y', '-loglevel', 'error', '-i', src, '-vn',
                        '-af', LOUD, '-ar', '24000', '-ac', '1',
                        '-c:a', 'libmp3lame', '-b:a', '24k', tmp],
                       capture_output=True, text=True, errors='ignore')
    if r.returncode != 0 or not os.path.exists(tmp) or os.path.getsize(tmp) < 200:
        if os.path.exists(tmp):
            os.remove(tmp)
        return None
    os.replace(tmp, os.path.join(AU, f"r_{rid}.mp3"))
    return os.path.join(AU, f"r_{rid}.mp3")


def main():
    args = sys.argv[1:]
    dry = '--dry' in args
    redo = '--redo' in args
    only = None
    for i, a in enumerate(args):
        if a.startswith('--only'):
            only = a.split('=', 1)[1].strip() if '=' in a else (args[i + 1].strip() if i + 1 < len(args) else None)
            break

    rh = rhymes()
    if only:
        rh = [x for x in rh if x['id'] == only] or rh
    print(f"共 {len(rh)} 首" + ("（--dry 只搜候选）" if dry else ""))

    seen = {}          # sha1 -> 已产出的歌，防两首下成同一个文件
    for r in rh:
        dst = os.path.join(AU, f"r_{r['id']}.mp3")
        if os.path.exists(dst) and not redo:
            print(f"跳过 已有 r_{r['id']}.mp3")
            continue
        cands = sorted(search(r['title'], r['first']), key=score, reverse=True)
        print(f"\n[{r['id']}] {r['title']}（{r['first']}）")
        for c in cands[:4]:
            print(f"    {c['bvid']}  {c['sec']}s  score={score(c):+d}  {c['title'][:36]}")
        if dry:
            continue

        ok = False
        for c in cands:
            if c['sec'] and c['sec'] < 12:
                continue
            try:
                cid = get_cid(c['bvid'])
                if not cid:
                    continue
                urls = audio_urls(c['bvid'], cid)
            except Exception as e:
                print(f"    取流失败 {c['bvid']}: {e}")
                continue
            for u in urls:
                raw = os.path.join(AU, '_rhyme_raw.m4s')
                try:
                    sz = download(u, raw)
                except Exception as e:
                    print(f"    下载失败 {c['bvid']} {type(e).__name__}")
                    continue
                if sz < 2000:
                    print(f"    空文件 {c['bvid']} ({sz}B)，换下一路")
                    continue
                sec, vol = probe(raw)
                short = c['sec'] and sec and sec < c['sec'] * 0.6
                if sec < 12 or vol < -55 or short:
                    print(f"    校验不过 {c['bvid']} {sec:.0f}s/{c['sec']}s vol={vol:.0f}dB")
                    continue
                out = convert(raw, r['id'])
                os.path.exists(raw) and os.remove(raw)
                if not out:
                    print(f"    转码失败 {c['bvid']}")
                    continue
                h = hashlib.sha1(open(out, 'rb').read()).hexdigest()
                if h in seen:
                    print(f"    与 {seen[h]} 重复，删掉重试")
                    os.remove(out)
                    continue
                seen[h] = r['id']
                print(f"    ✓ {c['bvid']} -> r_{r['id']}.mp3（{sec:.0f}s）")
                ok = True
                break
            if ok:
                break
        if not ok:
            print(f"    ✗ {r['title']} 全部候选失败，留空")
        time.sleep(0.4)      # 别打太快


if __name__ == '__main__':
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass
    main()
