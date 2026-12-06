// 离线渲染每种动物叫声，量峰值/时长/过零率（当音高带用），验证仿声既有音调又不削顶。
// 直接从 js/sound.js 抠出 tone/noise/CALLS 三段源码，塞进 OfflineAudioContext 重跑，不复制实现。
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const CHROME = (process.env.CHROME_BIN || (typeof process.getBuiltinModule === "function" ? ["C:/Program Files/Google/Chrome/Application/chrome.exe","C:/Program Files (x86)/Google/Chrome/Application/chrome.exe","/usr/bin/chromium-browser","/usr/bin/chromium","/usr/bin/google-chrome","/snap/bin/chromium","/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((p) => process.getBuiltinModule("fs").existsSync(p)) : "chrome") || "chrome");
const src = fs.readFileSync(path.join(ROOT, 'js/sound.js'), 'utf8');

function block(from){
  const i = src.indexOf(from);
  if(i < 0) throw new Error('找不到：'+from);
  let d = 0, j = src.indexOf('{', i);
  for(;j<src.length;j++){
    if(src[j]==='{') d++;
    else if(src[j]==='}'){ d--; if(!d) break; }
  }
  return src.slice(i, j+1);
}
const parts = [block('function tone(o){'), block('function noise(o){'), block('const CALLS = {')];
const names = (parts[2].match(/^\s{4}[a-z]+:/gm)||[]).map(s=>s.trim().replace(':',''));

const html = `<!doctype html><meta charset="utf-8"><pre id="geo">INIT</pre><script>
const BODY = ${JSON.stringify(parts.join('\n') + '\nreturn {tone,noise,CALLS};')};
const NAMES = ${JSON.stringify(names)};
const G = document.getElementById('geo');
const line = t => G.textContent = G.textContent + '||' + t;
(async()=>{
  // 无头 dump-dom 是"虚拟时间一到就输出"，串行 await 渲染会被截断（只有前几只出结果）。
  // 所以一次把所有叫声的渲染都发出去并发跑，最后 Promise.all 收，1.5 秒的音频量很快。
  const jobs = NAMES.map(name=>{
    const ctx = new OfflineAudioContext(1, 44100*1.3, 44100);
    const master = ctx.createGain(); master.gain.value = 1; master.connect(ctx.destination);
    const fx = new Function('ensure','master', BODY)(()=>ctx, master);
    fx.CALLS[name].forEach(o=>{ if(o.n) fx.noise(o); else fx.tone(o); });
    const expect = fx.CALLS[name].reduce((m,o)=>Math.max(m,(o.delay||0)+(o.dur||(o.n?.15:.2))+.06),0);
    return {name, expect, p:ctx.startRendering()};
  });
  let totalPeak = 0;
  for(const j of jobs){
    const buf = (await j.p).getChannelData(0);
    let peak=0, sum=0, last=-1, zc=0, prev=0;
    for(let i=0;i<buf.length;i++){
      const v=buf[i], a=Math.abs(v);
      if(a>peak) peak=a;
      sum+=v*v;
      if(a>peak*0.02) last=i;
      if((v>=0)!==(prev>=0)) zc++;
      prev=v;
    }
    const dur=last/44100, rms=Math.sqrt(sum/(44100*1.3));
    // 过零率折半≈主音高。白噪声每样本乱跳，折算出来会上万赫兹；有音调的叫落在几百到几千
    line(j.name+'  峰值 '+peak.toFixed(3)+'  RMS '+rms.toFixed(3)+'  实测 '+dur.toFixed(2)+'s / 上报 '+j.expect.toFixed(2)+'s  音高带 '+Math.round((zc/2)/dur)+'Hz');
    if(peak>totalPeak) totalPeak=peak;
  }
  line('最大峰值 '+totalPeak.toFixed(3)+(totalPeak>0.99?' ← 削顶':'（未削顶）'));
})().catch(e=>line('FATAL '+e.message));
</`+`script></body></html>`;

const tmp = path.join(ROOT, 'tools', '_animal.html');
fs.writeFileSync(tmp, html);
const dom = execFileSync(CHROME, ['--headless=new','--disable-gpu','--no-sandbox',
  '--virtual-time-budget=90000','--dump-dom','file:///'+tmp.split('\\').join('/')],
  {encoding:'utf8', maxBuffer:1<<26});
fs.unlinkSync(tmp);
const got = /<pre id="geo"[^>]*>([\s\S]*?)<\/pre>/.exec(dom);
process.stdout.write((got ? got[1].split('||').slice(1).join('\n') : 'NO-RESULT')
  .replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&amp;/g,'&')+'\n');
