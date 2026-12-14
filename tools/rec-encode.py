#!/usr/bin/env python3
# 用法：python3 tools/rec-encode.py <源目录> <映射表> <输出目录> [报告路径]
#   映射表每行：源文件名 <TAB> 规范曲名 <TAB> id <TAB> 别名(可空)
#   报告：TSV，列见 REP_COLS，就是 docs/儿歌录音来源.tsv 里那些读数的来源
#
# 这是一台**本地压轨机**，不参与 CI —— CI runner 里没有 ffmpeg（.github/workflows/check.yml 只
# apt-get 字体和 chrome deb），所以对音频的强制判据在 tools/_recording-check.mjs，纯 Node 解 Ogg 页。
# 这个脚本负责把用户下载的成品录音做成「同一口大小、够小、能进 APK」的那一份，并且把每一项读数当场量下来。
#
# 为什么链子长这样（每一句都是踩过坑换来的）：
#   · aformat=channel_layouts=mono 必须放在 loudnorm **之前**：loudnorm 自带下混，
#     先下混再归一，测出来的 I/TP 才是最终单声道那条轨的；反过来（把 -ac 1 丢在输出端）
#     实测解码后样本峰能到 +1.15 dBFS —— 归一说没超，实际是超的。
#   · loudnorm 走两遍（先 print_format=json 量，再带 measured_* 压）：一遍式是动态追，
#     整首的响度会飘；这批歌源响度从 -6.7 到 -19.3 LUFS 跨 12.6 LU，不两遍归一就是孩子要拧音量。
#   · linear=true 让 loudnorm 用线性增益，不预先压缩动态；峰值超过 -1.5 的交给后面的限幅器。
#   · alimiter=limit=0.631（＝-4 dBFS）兜住余量，实测入库真峰全部 ≤ -0.9 dBFS。
#   · 单声道 Opus 32kbps：儿歌是人声为主，32k 单声道比原来的立体声 AAC 小一个数量级，
#     第四十八批那 55 首 130 分钟压到 33.1 MB（第四十九批下架 19 条、第五十批再下架同名《大风车》那张 1 条后现 35 首 78.2 分钟 / 19.7 MB），
#     才塞得进 APK 而不把包撑爆。
import os
import re
import subprocess
import sys
import json

REP_COLS = ['id', '曲名', '别名', '演唱者', '源文件', '源时长s', '源I', '源TP', '入库时长s', '入库字节',
            '入库I', '入库TP', '入库LRA', '高频差dB', '源高频差dB', '网易云id', 'cover', 'sync', '判定']
TARGET_I, TARGET_TP = -16.0, -1.5
LRA = 11
BR = 32000
SR = 48000
# 判「源削峰」的那条线：>0.5 dBFS 才算（tools/_recording-check.mjs 的 B9 用的是同一条线）
CLIP = 0.5
# 判「源偏轻」：整首比 -18.5 LUFS 还轻，孩子在那个播放器上基本听不见
QUIET = -18.5


def sh(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)


def dur(path):
    o = sh(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path]).stdout.strip()
    return float(o) if o else float('nan')


def ebu(path):
    """ebur128 的读数只在**末尾那个 summary 块**里。取前面若干行会撞上周期打印的
    中间值（实测会量到 -70.0 LUFS 这种没意义的数），所以从尾部切固定行数再找。"""
    e = sh(['ffmpeg', '-hide_banner', '-nostats', '-i', path, '-map', 'a:0',
            '-af', 'silencedetect=n=-45dB:d=0.5,ebur128=peak=true', '-f', 'null', '-']).stderr
    blk = '\n'.join(e.splitlines()[-16:])
    g = lambda p: (re.search(p, blk).group(1) if re.search(p, blk) else None)
    return dict(I=g(r'I:\s+(-?[0-9.]+) LUFS'), LRA=g(r'LRA:\s+(-?[0-9.]+) LU'),
                TP=g(r'Peak:\s+(-?[0-9.]+) dBFS'),
                starts=[float(x) for x in re.findall(r'silence_start: ([-0-9.]+)', e)],
                stops=[float(x) for x in re.findall(r'silence_duration: ([0-9.]+)', e)])


def bands(path):
    """hi_db = 「13k 以上那段的 RMS」减「全带 RMS」，是个相对量（越负越闷）。
    绝对 dB 没意义，源越响这个数越大，所以只用来比同一首压前压后、以及挑出闷得反常的那几条。"""
    a = sh(['ffmpeg', '-hide_banner', '-nostats', '-i', path, '-map', 'a:0',
            '-af', 'astats=metadata=0:reset=0', '-f', 'null', '-']).stderr
    hi = sh(['ffmpeg', '-hide_banner', '-nostats', '-i', path, '-map', 'a:0',
             '-af', 'highpass=f=13000,astats=metadata=0:reset=0', '-f', 'null', '-']).stderr
    full = re.search(r'RMS level dB: (-?[0-9.]+)', a)
    h = re.search(r'RMS level dB: (-?[0-9.]+)', hi)
    if not full or not h:
        return None
    return round(float(h.group(1)) - float(full.group(1)), 1)


def artist_of(fn):
    m = re.split(r'\s+-\s+', re.sub(r'^\d+\.', '', fn.rsplit('.', 1)[0]))
    return m[0] if len(m) > 1 else ''


def one(src_dir, out_dir, fn, title, sid, alias):
    src = os.path.join(src_dir, fn)
    out = os.path.join(out_dir, 'v_%s.ogg' % sid)
    s0 = ebu(src)
    d0 = dur(src)
    b0 = bands(src)
    # 第一遍：只量，不出声
    e = sh(['ffmpeg', '-hide_banner', '-nostats', '-i', src, '-map', 'a:0', '-af',
            'aformat=channel_layouts=mono,loudnorm=I=%s:TP=%s:LRA=%s:print_format=json' % (TARGET_I, TARGET_TP, LRA),
            '-f', 'null', '-']).stderr
    j = re.findall(r'\{[^{}]*"input_i"[^{}]*\}', e, re.S)
    P = json.loads(j[-1]) if j else None
    if P:
        pre = ('aformat=channel_layouts=mono,loudnorm=I=%s:TP=%s:LRA=%s:measured_I=%s:measured_TP=%s:'
               'measured_LRA=%s:measured_thresh=%s:offset=%s:linear=true' %
               (TARGET_I, TARGET_TP, LRA, P['input_i'], P['input_tp'], P['input_lra'], P['input_thresh'], P['target_offset']))
    else:
        pre = 'aformat=channel_layouts=mono,loudnorm=I=%s:TP=%s:LRA=%s' % (TARGET_I, TARGET_TP, LRA)
    sh(['ffmpeg', '-v', 'error', '-y', '-i', src, '-map', 'a:0', '-af',
        pre + ',alimiter=level=0:limit=0.631:attack=5:release=120,aformat=sample_fmts=fltp',
        '-ar', str(SR), '-ac', '1', '-c:a', 'libopus', '-b:a', str(BR), '-application', 'audio', out])
    if not os.path.exists(out) or os.path.getsize(out) < 5000:
        raise RuntimeError('编码失败：' + out)
    s1 = ebu(out)
    d1 = dur(out)
    b1 = bands(out)
    flags = []
    if abs(float(s1['I']) - TARGET_I) > 1.0:
        flags.append('归一没到位 I=%s' % s1['I'])
    if float(s1['TP']) > -1.0:
        flags.append('入库峰太高 TP=%s' % s1['TP'])
    if abs(d1 - d0) > 0.3:
        flags.append('Δdur=%.2f' % (d1 - d0))
    if float(s0['TP']) > CLIP:
        flags.append('源削峰%+.1f' % float(s0['TP']))
    if float(s0['I']) < QUIET:
        flags.append('源偏轻%s' % s0['I'])
    head = s1['starts'][0] if (s1['starts'] and s1['stops'] and s1['starts'][0] < 0.2) else 0.0
    tail = (d1 - s1['starts'][-1]) if (s1['starts'] and len(s1['stops']) == len(s1['starts'])
                                       and d1 - s1['starts'][-1] > 0.4) else 0.0
    if head > 1.0:
        flags.append('开头空 %0.1fs' % head)
    if tail > 2.0:
        flags.append('结尾空 %0.1fs' % tail)
    return [sid, title, alias, artist_of(fn), fn, '%.1f' % d0, s0['I'], s0['TP'], '%.1f' % d1,
            os.path.getsize(out), s1['I'], s1['TP'], s1['LRA'], b1, b0, '', '', '', '|'.join(flags) or 'ok']


def main():
    if len(sys.argv) < 4:
        print('用法：python3 tools/rec-encode.py <源目录> <映射表> <输出目录> [报告路径]')
        print('  映射表每行：源文件名<TAB>规范曲名<TAB>id<TAB>别名(可空)')
        sys.exit(2)
    src_dir, mapping, out_dir = sys.argv[1:4]
    rep = sys.argv[4] if len(sys.argv) > 4 else os.path.join(out_dir, '..', 'rec-encode-report.tsv')
    os.makedirs(out_dir, exist_ok=True)
    rows = [REP_COLS]
    with open(mapping, encoding='utf-8') as fp:
        for line in fp:
            a = line.rstrip('\n').split('\t')
            if len(a) < 3:
                continue
            r = one(src_dir, out_dir, a[0], a[1], a[2], a[3] if len(a) > 3 else '')
            rows.append(r)
            print(r[0], r[8] + 's', r[9] + 'B', r[18], flush=True)
    with open(rep, 'w', encoding='utf-8') as fp:
        fp.write('\n'.join('\t'.join(str(x) for x in r) for r in rows) + '\n')
    tot = sum(int(r[9]) for r in rows[1:])
    print('-> %d 条 · %.1f MB · 报告 %s' % (len(rows) - 1, tot / 1048576, rep))


if __name__ == '__main__':
    main()
