import re, subprocess, os, json, pathlib, html

UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
D = pathlib.Path("cand")
D.mkdir(exist_ok=True)


def raw(u, ref=None):
    cmd = ["curl", "-sS", "-L", "--max-time", "30", "-A", UA]
    if ref:
        cmd += ["-e", ref]
    cmd.append(u)
    return subprocess.run(cmd, capture_output=True).stdout


def dec(b):
    for e in ("utf-8", "gb18030", "big5"):
        try:
            return b.decode(e)
        except Exception:
            pass
    return b.decode("utf-8", "replace")


def clean(s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s))).strip()


def page(url, tag):
    t = dec(raw(url))
    title = re.search(r"<title>(.*?)</title>", t, flags=re.S | re.I)
    body = re.sub(r"<script.*?</script>|<style.*?</style>", "", t, flags=re.S | re.I)
    txt = clean(body)
    imgs = [i for i in re.findall(r'(?:src|data-src)="([^"]+\.(?:jpg|jpeg|png|gif|webp))"', t, flags=re.I)
            if re.search(r"92kk|attachment|jianpu|pu/|img|photo|score", i, re.I)
            and not re.search(r"logo|pic/|icon|face|qr|banner|ad", i, re.I)]
    (D / f"{tag}.txt").write_text(f"URL: {url}\nTITLE: {title.group(1).strip() if title else ''}\n\n=== TEXT ===\n{txt}\n\n=== IMG ===\n" + "\n".join(dict.fromkeys(imgs)), encoding="utf-8")
    n = 0
    for i in dict.fromkeys(imgs):
        u = ("https:" + i) if i.startswith("//") else (i if i.startswith("http") else url.rsplit("/", 1)[0] + "/" + i)
        b = raw(u, ref=url)
        if len(b) < 15000:
            continue
        n += 1
        (D / f"{tag}_{n}.img").write_bytes(b)
    return n, (title.group(1).strip() if title else "")


TARGETS = json.loads(pathlib.Path("targets.json").read_text(encoding="utf-8"))
rep = []
for tag, url in TARGETS.items():
    try:
        n, title = page(url, tag)
    except Exception as e:
        n, title = -1, str(e)
    rep.append(f"{tag}\timgs={n}\t{title[:70]}\t{url}")
    print(rep[-1])
pathlib.Path("report.txt").write_text("\n".join(rep), encoding="utf-8")
