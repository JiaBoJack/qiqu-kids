// 量每条朗读音频的真实时长和头尾静音有多长，js/sound.js 的 SAY_MUTE 就是从这儿来的。
// 做法：起一个 headless Chrome，通过 CDP 在页面里用 WebAudio decodeAudioData 解出 PCM，
// 按 10ms 窗找最后一次有声音的位置——不装任何编解码环境，纯靠浏览器自己解。
// 用法：node tools/audio-silence.mjs [文件名前缀，如 p_ s_ x_]   结果同时写 _silence.json
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

const CHROME = (process.env.CHROME_BIN || (typeof process.getBuiltinModule === "function" ? ["C:/Program Files/Google/Chrome/Application/chrome.exe","C:/Program Files (x86)/Google/Chrome/Application/chrome.exe","/usr/bin/chromium-browser","/usr/bin/chromium","/usr/bin/google-chrome","/snap/bin/chromium","/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((p) => process.getBuiltinModule("fs").existsSync(p)) : "chrome") || "chrome");
const PORT = 9333;
const filter = process.argv[2] || '';
const files = fs.readdirSync('audio').filter(f => f.endsWith('.mp3') && (!filter || f.startsWith(filter))).sort();

const tmp = path.join(process.env.TEMP || '/tmp', 'qiqu-silence-profile');
const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--allow-file-access-from-files',
  '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--remote-debugging-port=' + PORT,
  '--user-data-dir=' + tmp, 'about:blank'], { stdio: 'ignore' });

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function waitTarget(){
  for(let i=0;i<80;i++){
    try{
      const j = await (await fetch('http://127.0.0.1:'+PORT+'/json/list')).json();
      const t = j.find(x => x.type === 'page' && x.webSocketDebuggerUrl);
      if(t) return t.webSocketDebuggerUrl;
    }catch(e){}
    await sleep(250);
  }
  throw new Error('连不上 Chrome 调试端口');
}

const ws = await waitTarget().catch(async e => { chrome.kill(); throw e; });
const sock = new WebSocket(ws);
await new Promise((res, rej) => { sock.onopen = res; sock.onerror = rej; });
let mid = 0;
const pend = new Map();
sock.onmessage = ev => {
  const m = JSON.parse(ev.data);
  if(m.id && pend.has(m.id)){ pend.get(m.id)(m); pend.delete(m.id); }
};
const send = (method, params) => new Promise(res => { const id = ++mid; pend.set(id, res); sock.send(JSON.stringify({id, method, params})); });
await send('Runtime.enable', {});
async function evaluate(expr){
  const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
  if(r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0,300));
  const res = (r.result && r.result.result) || {};
  if(res.value === undefined && res.description) throw new Error(res.description.slice(0,300));
  return res.value;
}

// 页面里常驻一个测量函数，之后每批只把 base64 数组喂进去
await evaluate(`
window.__ac = new (window.AudioContext||window.webkitAudioContext)();
window.__M = async function(list){
  const out = [];
  for(const [name,b64] of list){
    const bin = Uint8Array.from(atob(b64), c=>c.charCodeAt(0));
    let buf;
    try{ buf = await window.__ac.decodeAudioData(bin.buffer); }
    catch(e){ out.push([name,0,0,0,0,'ERR']); continue; }
    const ch = buf.getChannelData(0), sr = buf.sampleRate, W = Math.round(sr*0.01);
    const peaks = []; let gp = 0;
    for(let i=0;i<ch.length;i+=W){
      let p = 0, n = Math.min(i+W, ch.length);
      for(let j=i;j<n;j++){ const v = ch[j] < 0 ? -ch[j] : ch[j]; if(v > p) p = v; }
      peaks.push(p); if(p > gp) gp = p;
    }
    const lastAbove = th => { for(let k=peaks.length-1;k>=0;k--) if(peaks[k] >= th) return k; return -1; };
    const firstAbove = th => { for(let k=0;k<peaks.length;k++) if(peaks[k] >= th) return k; return peaks.length; };
    const t = [0.002, 0.005, 0.01, gp*0.06];
    out.push([name, Math.round(buf.duration*1000), Math.round(gp*10000)/10000,
      t.map(th => (peaks.length-1-lastAbove(th))*10).join('/'),
      firstAbove(0.005)*10, '']);
  }
  return out;
};
'ok'`);

const rows = [];
const BATCH = 20;
for(let i=0;i<files.length;i+=BATCH){
  const slice = files.slice(i, i+BATCH);
  const list = slice.map(f => [f, fs.readFileSync(path.join('audio', f)).toString('base64')]);
  const r = await evaluate('window.__M(' + JSON.stringify(list) + ')');
  rows.push(...r);
  process.stdout.write('\r已测 ' + rows.length + '/' + files.length);
}
console.log('');

// 阈值列：peak>=0.002 / >=0.005 / >=0.01 / >=6%峰值 四种判据下的尾部静音毫秒
const groups = {};
for(const [name, dur, gp, tails, lead] of rows){
  if(!dur) continue;
  const kind = name.startsWith('p_') ? (/_0\./.test(name) ? '诗词报题' : '诗词句子')
    : name.startsWith('s_') ? '故事句子' : name.startsWith('x_') ? '诗词讲解' : '其它';
  (groups[kind] = groups[kind] || []).push({ dur, tails: tails.split('/').map(Number), lead: +lead, size: fs.statSync(path.join('audio', name)).size });
}
const pct = (a, q) => { const s = a.slice().sort((x,y)=>x-y); return s[Math.min(s.length-1, Math.floor(s.length*q))]; };
const report = {};
for(const k in groups){
  const g = groups[k];
  report[k] = {
    条数: g.length,
    体积反推ms: Math.round(g.reduce((s,x)=>s+x.size/3, 0) / g.length),
    真实时长中位: pct(g.map(x=>x.dur), .5),
    真实时长P90: pct(g.map(x=>x.dur), .9),
    尾静音_48dB: pct(g.map(x=>x.tails[0]), .5),
    尾静音_46dB: pct(g.map(x=>x.tails[1]), .5),
    尾静音_40dB: pct(g.map(x=>x.tails[2]), .5),
    尾静音_6pct峰值: pct(g.map(x=>x.tails[3]), .5),
    尾静音P90_46dB: pct(g.map(x=>x.tails[1]), .9),
    头静音ms: pct(g.map(x=>x.lead), .5),
    体积除3误差ms: Math.round(g.reduce((s,x)=>s+(x.size/3 - x.dur), 0) / g.length)
  };
}
console.log(JSON.stringify(report, null, 1));
fs.writeFileSync('_silence.json', JSON.stringify(rows));
chrome.kill();
process.exit(0);
