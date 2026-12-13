import re, sys, subprocess, pathlib, html

def fetch(url, out):
    r = subprocess.run(["curl", "-sS", "-L", "--max-time", "30",
                        "-A", "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
                        "-w", "\n@@HTTP=%{http_code}", url],
                       capture_output=True)
    raw = r.stdout
    code = re.search(rb"@@HTTP=(\d+)", raw)
    code = code.group(1).decode() if code else "000"
    body = re.sub(rb"\n@@HTTP=\d+$", b"", raw)
    for enc in ("utf-8", "gb18030", "big5"):
        try:
            t = body.decode(enc); break
        except Exception:
            t = body.decode("utf-8", "replace")
    t = html.unescape(t)
    imgs = re.findall(r'(?:src|data-src|href)="([^"]+\.(?:jpg|jpeg|png|gif|webp))"', t, flags=re.I)
    bodytxt = re.sub(r"<script.*?</script>", "", t, flags=re.S | re.I)
    bodytxt = re.sub(r"<style.*?</style>", "", bodytxt, flags=re.S | re.I)
    bodytxt = re.sub(r"<[^>]+>", "\n", bodytxt)
    bodytxt = "\n".join(l.strip() for l in bodytxt.splitlines() if l.strip())
    p = pathlib.Path(out).with_suffix(".txt")
    p.write_text(f"URL: {url}\nHTTP: {code}\n\n=== TEXT ===\n{bodytxt}\n\n=== MEDIA ===\n" + "\n".join(dict.fromkeys(imgs)), encoding="utf-8")
    print(f"{out} http={code} chars={len(bodytxt)} media={len(set(imgs))}")
    return p

if __name__ == "__main__":
    fetch(sys.argv[1], sys.argv[2])
