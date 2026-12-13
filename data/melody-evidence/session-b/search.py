import re, subprocess, urllib.parse, pathlib, json, html

UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
OUT = pathlib.Path("sitesearch.txt")


def get(url, binary=False):
    r = subprocess.run(["curl", "-sS", "-L", "--max-time", "30", "-A", UA, url], capture_output=True)
    b = r.stdout
    for enc in ("utf-8", "gb18030", "big5"):
        try:
            return b.decode(enc)
        except Exception:
            pass
    return b.decode("utf-8", "replace")


def clean(s):
    s = re.sub(r"<[^>]+>", "", s)
    return re.sub(r"\s+", " ", html.unescape(s)).strip()


def jp114(song):
    t = get("https://www.jp114.com/search.html?key=" + urllib.parse.quote(song))
    out = []
    for m in re.finditer(r'<a[^>]+href="(/jianpu/\d+\.html)"[^>]*>(.*?)</a>', t, flags=re.S | re.I):
        x = clean(m.group(2))
        if x and "简谱" in x or "推荐" in x:
            out.append((m.group(1), x))
    seen, res = set(), []
    for u, x in out:
        if u not in seen:
            seen.add(u)
            res.append(("jp114", "https://www.jp114.com" + u, x))
    return res


def jianpucn(song):
    t = get("http://www.jianpu.cn/search?q=" + urllib.parse.quote(song))
    res = []
    for m in re.finditer(r'<a[^>]+href="(/pu/\d+/\d+\.htm[l]?)"[^>]*>(.*?)</a>', t, flags=re.S | re.I):
        x = clean(m.group(2))
        if x:
            res.append(("jianpu.cn", "http://www.jianpu.cn" + m.group(1), x))
    if not res:
        for m in re.finditer(r'href="([^"]*pu[^"]*\.htm[l]?)"[^>]*>(.*?)</a>', t, flags=re.S | re.I):
            x = clean(m.group(2))
            if x and len(x) < 70:
                res.append(("jianpu.cn", m.group(1), x))
    return res


def jianpujia(song):
    t = get("https://www.jianpujia.com/e/search/index.php?dopost=show&keyboard=" + urllib.parse.quote(song) + "&show=title&tempid=1&tbname=article&mid=1&submit=")
    res = []
    for m in re.finditer(r'<a[^>]+href="(https?://www\.jianpujia\.com/jianpu/\d+[^"]*)"[^>]*>(.*?)</a>', t, flags=re.S | re.I):
        x = clean(m.group(2))
        if x:
            res.append(("jianpujia", m.group(1), x))
    if not res:
        for m in re.finditer(r'href="([^"]*jianpu/\d+[^"]*)"[^>]*>(.*?)</a>', t, flags=re.S | re.I):
            x = clean(m.group(2))
            if x and len(x) < 70:
                res.append(("jianpujia", m.group(1), x))
    return res


def gangqinpu(song):
    t = get("https://www.gangqinpu.com/search.htm?q=" + urllib.parse.quote(song))
    res = []
    for m in re.finditer(r'href="([^"]*/(?:jianpu|song|pu)/\d+[^"]*)"[^>]*>(.*?)</a>', t, flags=re.S | re.I):
        x = clean(m.group(2))
        if x and len(x) < 70:
            res.append(("gangqinpu", m.group(1) if m.group(1).startswith("http") else "https://www.gangqinpu.com" + m.group(1), x))
    return res


SONGS = ["六只小鸭子", "我是小茶壶", "数星星", "月亮走", "小蝴蝶", "划小船", "拉钩钩", "城门几丈高"]
lines = []
for s in SONGS:
    lines.append("\n\n########## " + s)
    for fn in (jp114, jianpucn, jianpujia, gangqinpu):
        try:
            r = fn(s)
        except Exception as e:
            r = [("ERR", "", str(e))]
        lines.append(f"-- {fn.__name__}: {len(r)} hits")
        for site, url, title in r[:12]:
            lines.append(f"   [{site}] {title}  ->  {url}")
OUT.write_text("\n".join(lines), encoding="utf-8")
print("written", OUT)
