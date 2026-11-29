# 用法：python tools/gen-audio.py —— 读 _manifest.json 合成语音，压成 24kHz/24kbps 单声道 mp3 放进 audio/
import json, os, sys, subprocess, asyncio, shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, '_pkgs'))
import edge_tts
import imageio_ffmpeg

FF = imageio_ffmpeg.get_ffmpeg_exe()
items = json.load(open(os.path.join(ROOT, '_manifest.json'), encoding='utf-8'))
os.makedirs(os.path.join(ROOT, 'audio'), exist_ok=True)
tmp = os.path.join(ROOT, '_tts_tmp')
os.makedirs(tmp, exist_ok=True)

fail = []

async def one(it):
    voice = it['voice']
    rate = it.get('rate', '-12%')
    text = it['text'].replace('，', '，').strip()
    raw = os.path.join(tmp, it['key'] + '.raw.mp3')
    out = os.path.join(ROOT, 'audio', it['key'] + '.mp3')
    for attempt in range(3):
        try:
            c = edge_tts.Communicate(text, voice, rate=rate)
            await c.save(raw)
            if os.path.getsize(raw) < 500:
                raise RuntimeError('tiny file')
            subprocess.run([FF, '-y', '-loglevel', 'error', '-i', raw, '-ac', '1', '-ar', '24000',
                            '-b:a', '24k', out], check=True)
            os.remove(raw)
            return True
        except Exception as e:
            if attempt == 2:
                fail.append((it['key'], str(e)[:120]))
                return False
            await asyncio.sleep(1.5)

async def main():
    batch = 4
    for i in range(0, len(items), batch):
        part = items[i:i+batch]
        await asyncio.gather(*[one(x) for x in part])
        done = min(i+batch, len(items))
        print(f'{done}/{len(items)} fail={len(fail)}', flush=True)

asyncio.run(main())
for k, e in fail:
    print('FAILED', k, e, flush=True)
print('total_fail', len(fail), flush=True)
