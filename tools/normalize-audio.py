# 把 audio/ 里所有 mp3 按响度标准拉齐（EBU R128 / LUFS），解决"故事比诗词轻、诗词每首之间又不一样"
# 两遍法：第一遍量每条的真实响度，第二遍用固定增益线性对齐——人声不会被动态处理"泵"来"泵"去
# 真人演唱的 r_*.mp3 加进来后，再跑一次就能一起拉齐
# 用法：python -m pip install --target=_pkgs imageio-ffmpeg
#       PYTHONPATH=_pkgs python tools/normalize-audio.py [--dry] [--i=-16]
#       跑完把 _pkgs 删掉，本机不留环境
import json, math, os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
import imageio_ffmpeg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AU = os.path.join(ROOT, 'audio')
FF = imageio_ffmpeg.get_ffmpeg_exe()
INT = -17.5             # 目标响度 LUFS：比原来的中位 -20.6 响 3dB，又不至于刺耳
TP = -1.5               # 真峰值上限 dBTP，留够余量：mp3 解码会过冲
NEAR = 0.0              # 动态模式对所有条统一处理，character 才一致
args = sys.argv[1:]
dry = '--dry' in args
check = '--check' in args
for a in args:
    if a.startswith('--i='):
        INT = float(a.split('=')[1])

try:
    sys.stdout.reconfigure(encoding='utf-8')
except Exception:
    pass
KEYS = ('input_i', 'input_tp', 'input_lra', 'input_thresh', 'target_thresh', 'target_offset')


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True, encoding='utf8', errors='ignore')


def measure(name):
    """返回该条的 LUFS / 真峰值等，供第二遍线性归一化用"""
    p = run([FF, '-hide_banner', '-i', os.path.join(AU, name),
             '-af', f'loudnorm=I={INT}:TP={TP}:LRA=11:print_format=json', '-f', 'null', '-'])
    m = re.search(r'\{[^{}]*"input_i"[^{}]*\}', p.stderr, re.S)
    if not m:
        return None
    try:
        j = json.loads(m.group(0))
    except Exception:
        return None
    if not re.match(r'^-?[\d.]+$', str(j.get('input_i', ''))):
        return None
    return j


def now(name):
    """复核用：直接读 ebur128 的汇总响度"""
    p = run([FF, '-hide_banner', '-i', os.path.join(AU, name), '-af', 'ebur128=framelog=quiet:peak=true', '-f', 'null', '-'])
    m = re.findall(r'I:\s*(-?[\d.]+) LUFS', p.stderr)
    tp = re.findall(r'Peak:\s*(-?[\d.]+) dB', p.stderr)   # 标签写的是 dBFS，值就是真峰值
    if not m:
        return None
    return float(m[-1]), (float(tp[-1]) if tp else None)


names = sorted(n for n in os.listdir(AU) if n.endswith('.mp3'))

if check:   # 只看现状，按内容分类统计，不改任何文件
    with ThreadPoolExecutor(max_workers=8) as ex:
        rs = list(ex.map(now, names))
    grp = {}
    for n, r in zip(names, rs):
        if r:
            grp.setdefault(n.split('_')[0], []).append(r)
    print(f'当前状态（目标 {INT} LUFS / 真峰上限 {TP} dBTP）：')
    for k in sorted(grp):
        iv = sorted(x[0] for x in grp[k])
        pv = [x[1] for x in grp[k] if x[1] is not None]
        print(f'  {k}_  {len(iv):5} 条  响度 最轻 {iv[0]:6.1f} 中位 {iv[len(iv)//2]:6.1f} 最响 {iv[-1]:6.1f}'
              f'  真峰最高 {max(pv):6.1f} dBTP')
    allv = [x[0] for v in grp.values() for x in v]
    print(f'  整体：{len(allv)} 条，跨 {max(allv) - min(allv):.1f} dB')
    sys.exit(0)

with ThreadPoolExecutor(max_workers=8) as ex:
    ms = list(ex.map(measure, names))
plan, got = [], []
for n, j in zip(names, ms):
    if not j:
        print('量不到，跳过：', n)
        continue
    i0 = float(j['input_i'])
    tp0 = float(j['input_tp'])
    got.append((i0, tp0))
    if abs(INT - i0) <= NEAR and tp0 <= TP:
        continue
    plan.append((n, j, i0, tp0))

if got:
    iv = sorted(x[0] for x in got)
    pv = [x[1] for x in got if x[1] is not None]
    print(f'{len(names)} 条：响度 最轻 {iv[0]:.1f} 中位 {iv[len(iv)//2]:.1f} 最响 {iv[-1]:.1f} LUFS，跨 {iv[-1]-iv[0]:.1f} dB'
          f'；真峰值最高 {max(pv):.1f} dBTP')
if not plan:
    print(f'已经很齐了（±{NEAR} LUFS 内），不重编码')
    sys.exit(0)
d = sorted(INT - x[2] for x in plan)
print(f'待处理 {len(plan)} 条，需加增益 {d[0]:+.1f} ~ {d[-1]:+.1f} dB（中位 {d[len(d)//2]:+.1f}）'
      f'，其中会被真峰值顶住的 {sum(1 for x in plan if x[3] + (INT - x[2]) > TP)} 条')
if dry:
    for n, j, i0, tp0 in plan[:10]:
        print(f'  {n:30} {i0:6.1f} LUFS  TP {tp0:6.1f} -> {INT - i0:+.1f} dB')
    sys.exit(0)

tmp = tempfile.mkdtemp(dir=ROOT, prefix='_nl_')


def work(item):
    name, j, _, _ = item
    src = os.path.join(AU, name)
    dst = os.path.join(tmp, name)
    af = f'loudnorm=I={INT}:TP={TP}:LRA=11'   # 动态模式：峰值不够时自动收着抬，保证每条都到同一响度
    run([FF, '-y', '-loglevel', 'error', '-i', src, '-af', af, '-ar', '24000', '-ac', '1',
         '-c:a', 'libmp3lame', '-b:a', '24k', dst])
    if os.path.getsize(dst) < 200:
        print('  失败：', name)
        return None
    os.replace(dst, src)
    return name


with ThreadPoolExecutor(max_workers=6) as ex:
    for i, _ in enumerate(ex.map(work, plan), 1):
        if i % 200 == 0:
            print(' ', i, '/', len(plan), flush=True)
shutil.rmtree(tmp, ignore_errors=True)

with ThreadPoolExecutor(max_workers=8) as ex:
    after = [a for a in ex.map(now, names) if a]
av = sorted(a[0] for a in after)
apv = [a[1] for a in after if a[1] is not None]
print(f'复核 {len(av)} 条：响度 最轻 {av[0]:.1f} 中位 {av[len(av)//2]:.1f} 最响 {av[-1]:.1f} LUFS，跨度 {av[-1]-av[0]:.1f} dB')
if apv:
    print(f'复核真峰值：最高 {max(apv):.1f} dBTP（超过 -1.0 的 {sum(1 for x in apv if x > -1.0)} 条）')
