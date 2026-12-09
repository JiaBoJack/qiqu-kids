// 用法：node tools/_mic-check.mjs（要 Chromium，路径靠 CHROME_BIN）
// 跟读麦克风门（审查第十批）：诗词堂「跟我读」是全站唯一一处开麦克风的地方，改前有三条路
// 会让孩子干等或被误判，实测都在 Chromium + 桩麦克风上复现（改前代码跑这支探针，P1/P2/P5/P6/P7 全红）：
//   ① getUserMedia 永远不返回 → 界面停在「该你啦，大声读这一句」23 秒以上不动，整首诗的接力
//      卡在 Poem.at=1。壳子里这条路真实存在：权限弹窗被系统收回、渲染进程崩过重建（MainActivity.kt
//      的 pendingAudio 只留一个格子）都会让请求永远不落地。
//   ② AudioContext 建出来是 suspended（录音起在上一句念完后的定时器里，那一刻没有用户手势，
//      iOS/WebView 就让它停在 suspended）→ analyser 全是 0，每句白等满 9 秒再判「没听见」，
//      实测 resume 一次都没被叫过。
//   ③ 计时按 setInterval 的拍数累加（spent += 60）→ 回调一旦超过 60ms（真机上的音频解码、GC、
//      渲染），后面的拍子整段晚到，量到的朗读时长比真实少。门里用 slow 模式每拍自烧 90ms 把这条
//      钉住：把计时换回「每拍 +60」实测只有真实耗时的 0.65（2340ms / 3588ms），改后 0.97。
// 另外钉住打分口径：星级量的是「读了多久」，取首末过线的跨度。把孩子读得和范读一模一样
// （回放 audio/*.mp3 的 60ms 帧 RMS）喂进改前算法，12 句只有 4 句三星（6 句 2 星、2 句 1 星），
// 同一句「读完整」和「只读半句」都判成 1 星；改后 11/12 三星、只读半句 2 星，电视底噪照旧 0 星。
// 跨度这一路还会被零星噪声尖峰拉长，所以两条闸各自承重：去掉占比闸 → P9c 三星（证伪 F6），
// 收紧绝对闸 → P9/P9b 放行（证伪里没有它，但 P9 一路 active 只有 120ms，靠的就是这条）。
// 全过退出 0，有不过退出 1；它参与 check.yml 的强制门。
import fs from 'fs';
import path from 'path';
import os from 'os';
import http from 'http';
import { spawn } from 'child_process';

const ROOT = path.join(import.meta.dirname, '..');
const CHROME_BIN = process.env.CHROME_BIN || '/usr/bin/chromium';
const MIME = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.png': 'image/png',
  '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg', '.json': 'application/json', '.svg': 'image/svg+xml' };

// audio/p_goose_1.mp3（「白毛浮绿水」范读）的 60ms 帧 RMS，2026-12-09 用
// ffmpeg -f f32le -ac 1 -ar 16000 解出来算的，42 帧 = 2520ms。门里不依赖 ffmpeg，
// 要重算：ffmpeg -v error -i audio/p_goose_1.mp3 -f f32le -ac 1 -ar 16000 - | 每 960 点取 sqrt(mean(x^2))
const GOOSE1 = [0, 0, 0.0004, 0.095, 0.2288, 0.2664, 0.2713, 0.1905, 0.1106, 0.0337, 0.0009, 0.0006,
  0.0006, 0.0007, 0.0007, 0.0008, 0.1605, 0.2222, 0.255, 0.2052, 0.1173, 0.0388, 0.0015, 0.0007,
  0.0007, 0.0006, 0.0006, 0.0403, 0.2075, 0.2178, 0.1268, 0.0429, 0.0019, 0, 0, 0, 0, 0, 0, 0, 0, 0];

const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  if (url === '/sw.js') { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('no sw here'); }
  const f = path.join(ROOT, url.replace(/^\/+/, '') || 'index.html');
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('404 ' + url);
  }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
const sleep = ms => new Promise(r => setTimeout(r, ms));

const PRE = `(function(){
  window.__err = [];
  window.addEventListener('error', function(e){ __err.push(String(e.message || e.error)); });
  window.__sl = function(ms){ return new Promise(function(r){ setTimeout(r, ms); }); };
  window.__ck = function(o, k, ok, note){ o.checks[k] = !!ok; if(note!==undefined) o.notes.push((ok?'OK ':'NO ')+k+' · '+note); };
  window.__now = function(){ return performance.now(); };
  window.GOOSE1 = ${JSON.stringify(GOOSE1)};

  // 装一套假麦克风 + 假 AudioContext。mode：
  //   run    正常，env 是 60ms 一帧的 RMS（不给就用恒定 0.28）
  //   hang   getUserMedia 永远不返回
  //   late   getUserMedia 20 秒后才返回（远晚于授权上限，别把判据贴在两秒余量上）
  //   reject 直接拒绝（家长点了不允许）
  //   susok  建出来是 suspended，resume() 之后转 running
  //   susbad 建出来是 suspended，resume() 叫了也不转
  //   slow   正常，但每拍把主线程占住 90ms（超过 60ms 的拍子，专门用来量「计时有没有走真实毫秒」）
  window.__stub = function(mode, env){
    var s = { resume: 0, track: 0, close: 0, idx: 0, calls: 0, first: 0, last: 0, mode: mode, slow: mode === 'slow' };
    s.val = function(){
      var t = __now();
      // slow：每拍故意把主线程占住 90ms——比 60ms 的间隔还长，setInterval 只能往后挨着排。
      // setInterval 是按绝对期限调度的，回调不超过 60ms 时拍子并不漂（空载机器实测就是整 60ms
      // 一拍），所以「按拍数累加」在轻载机器上看不出问题；真机上音频解码、GC、渲染一旦把某次
      // 回调拖过 60ms，那一拍之后的每一拍都会整段晚到，按拍数算就把孩子朗读的时间算少了。
      // 不人为拖这一趟，这条判据就是看机器负载的运气绿灯
      if(s.slow){ var w = t + 90; while(__now() < w){} }
      if(!s.first) s.first = t;
      s.last = __now(); s.calls++; s.dsum = (s.dsum||0) + (s.last - t);
      if(!env) return 0.28;
      var v = s.idx < env.length ? env[s.idx] : 0.001;
      s.idx++;
      return v;
    };
    var stream = { getTracks: function(){ return [{ stop: function(){ s.track++; } }]; } };
    navigator.mediaDevices.getUserMedia = function(){
      return new Promise(function(res, rej){
        if(mode === 'reject'){ rej(new Error('NotAllowed')); return; }
        if(mode === 'hang') return;
        if(mode === 'late'){ setTimeout(function(){ res(stream); }, 20000); return; }
        res(stream);
      });
    };
    function AC(){
      var self = this;
      this.state = (mode === 'susok' || mode === 'susbad') ? 'suspended' : 'running';
      this.resume = function(){ s.resume++; if(mode === 'susok') self.state = 'running'; return Promise.resolve(); };
      this.close = function(){ s.close++; self.state = 'closed'; };
      this.createMediaStreamSource = function(){ return { connect: function(){} }; };
      this.createAnalyser = function(){ return { fftSize: 1024, getFloatTimeDomainData: function(b){
        // 上下文没跑起来时平台就是给一堆 0——桩必须照这个来，否则「suspended 那一路」在门里
        // 会被演成「照样采得到」，改前的错判就漏掉了
        var v = self.state === 'suspended' ? 0 : s.val();
        for(var i=0;i<b.length;i++) b[i] = v; } }; };
    }
    window.AudioContext = window.webkitAudioContext = AC;
    return s;
  };

  // 跑一次录音：等它自己收手（或到 maxWait），把界面、耗时、量到的标量一起交回来
  window.__take = async function(mode, env, want, maxWait){
    var bar = document.getElementById('repeatBar');
    var s = __stub(mode, env);
    RecStat = null;
    if(bar){ bar.hidden = true; bar.textContent = ''; }
    var t0 = __now(), done = false;
    S.sound = false; S.repeatOn = true; Poem.repeat = true;
    micListen(want, function(){ done = true; });
    var wait = 0;
    while(!done && (wait = __now() - t0) < (maxWait || 15000)) await __sl(50);
    return { ms: Math.round(__now() - t0), done: done, waited: Math.round(wait),
      msg: bar ? bar.textContent : '', hidden: bar ? bar.hidden : null,
      repeat: Poem.repeat, abort: !!Poem.recAbort, stat: RecStat,
      stream: !!(Rec && Rec.stream), resume: s.resume, track: s.track, close: s.close,
      calls: s.calls, dsum: Math.round(s.dsum||0), per: s.calls > 1 ? Math.round((s.last - s.first) / (s.calls - 1)) : 0, live: s };
  };

  window.__poem = function(){
    var p = POEMS.find(function(x){ return x.id === 'goose'; });
    go('poem'); openPoem('goose'); stopPoem();
    return p;
  };
})();`;

// ---------- P0 环境 + P1 授权挂死必须在 10 秒内自己松手 ----------
const P1 = `(async function(){
  var o = {checks:{}, notes:[]};
  __poem();
  var bar = document.getElementById('repeatBar');
  __ck(o,'P0 诗词页有跟读状态条，micListen/RecStat 都在',
    !!bar && typeof micListen==='function' && typeof RecStat!=='undefined' && typeof scoreOf==='function',
    typeof micListen+' / '+(typeof RecStat));
  var t = await __take('hang', null, dur('goose',1), 14000);
  __ck(o,'P1 授权永不返回也会自己松手', t.done === true,
    '等了 '+t.ms+'ms · 条上「'+t.msg+'」');
  __ck(o,'P1b 松手时把话说清楚，不是继续催「该你啦」',
    t.msg.indexOf('该你啦') < 0 && t.msg.indexOf('先用听的') >= 0, t.msg);
  __ck(o,'P1c 挂死这一路也松了麦克风并关掉跟读',
    t.repeat === false && t.abort === false && t.stream === false,
    'repeat='+t.repeat+' recAbort='+t.abort+' stream='+t.stream);
  __ck(o,'P1d 上限在 10~13 秒之间（不是 23 秒不动，也不是一有卡就秒退）', t.ms >= 9500 && t.ms <= 13500, t.ms+'ms');
  return JSON.stringify(o);
})()`;

// ---------- P2 挂死不能把整首诗吞掉：后面的句子照旧往下走 ----------
const P2 = `(async function(){
  var o = {checks:{}, notes:[]};
  window.speak = function(){};
  window.speakThen = function(t,k,cb,ms){ later(cb, 200); };   // 每句固定 200ms，只管接力
  var p = __poem();
  Poem.repeat = true; S.repeatOn = true;
  __stub('hang', null);
  stopPoem(); Poem.at = 0; Poem.done = false; poemRead(p, 0);
  var t0 = __now(), at1 = -1;
  while(__now() - t0 < 22000){
    await __sl(100);
    if(at1 < 0 && Poem.at >= 2) at1 = Math.round(__now() - t0);
    if(Poem.done) break;
  }
  __ck(o,'P2 授权挂死时朗读链仍往前走（不卡在第二句）', at1 > 0,
    '第一次跨过句 1 用了 '+(at1>0?at1:'-')+'ms · 末了 at='+Poem.at+'/'+(p.lines.length+1));
  __ck(o,'P2b 挂死之后这一首还是走完了（只等一轮，不每句干等）',
    Poem.done === true && Poem.at === p.lines.length+1 && Poem.playing === false,
    'done='+Poem.done+' at='+Poem.at+' playing='+Poem.playing+' 共 '+Math.round(__now()-t0)+'ms');
  repeatStop();
  return JSON.stringify(o);
})()`;

// ---------- P3 迟到的授权（比上限晚）不能把麦克风接回来 ----------
const P3 = `(async function(){
  var o = {checks:{}, notes:[]};
  __poem();
  var t = await __take('late', null, dur('goose',1), 15000);
  var early = { done: t.done, ms: t.ms };
  await __sl(13000);           // t0 起第 20 秒 promise 才落地，这里等到 23 秒开外，余量三秒
  __ck(o,'P3 松手在前（没等满 20 秒）', early.done === true && early.ms < 14000, early.ms+'ms');
  __ck(o,'P3b 迟到的 stream 当场被 stop，没有重新占住麦克风',
    t.live.track >= 1 && Rec.stream === null && Poem.recAbort === null,
    'track stop 次数='+t.live.track+' · Rec.stream='+(Rec && Rec.stream)+' · recAbort='+!!Poem.recAbort);
  __ck(o,'P3c 迟到之后也不再往里记数', RecStat === null || RecStat.spent < 1000,
    RecStat ? 'spent='+RecStat.spent : '没开过表');
  return JSON.stringify(o);
})()`;

// ---------- P4 suspended 的 AudioContext：先补 resume，能起来就照常打分 ----------
const P4 = `(async function(){
  var o = {checks:{}, notes:[]};
  __poem();
  var t = await __take('susok', GOOSE1, dur('goose',1), 14000);
  __ck(o,'P4 建出来是 suspended 时会补一次 resume', t.resume >= 1, 'resume 被叫 '+t.resume+' 次');
  __ck(o,'P4b resume 成功就照常给星（不因此判孩子没听见）',
    t.msg.charAt(0) === '★' && t.msg.indexOf('没听见') < 0, t.msg);
  __ck(o,'P4c 结束时松开轨道和上下文', t.track >= 1 && t.close >= 1, 'track='+t.track+' close='+t.close);
  return JSON.stringify(o);
})()`;

// ---------- P5 resume 也叫不醒：别拿一堆 0 判孩子「没听见」 ----------
const P5 = `(async function(){
  var o = {checks:{}, notes:[]};
  __poem();
  var t = await __take('susbad', null, dur('goose',1), 14000);
  __ck(o,'P5 起不来时很快收手，不满窗白等', t.done === true && t.ms <= 3000, t.ms+'ms');
  __ck(o,'P5b 不说「没听见」（那是把设备的错算到孩子头上）',
    t.msg.indexOf('没听见') < 0 && t.msg.indexOf('该你啦') < 0 && t.msg.length > 0, t.msg);
  __ck(o,'P5c 关掉跟读并松麦克风', t.repeat === false && t.track >= 1 && t.close >= 1,
    'repeat='+t.repeat+' track='+t.track+' close='+t.close);
  return JSON.stringify(o);
})()`;

// ---------- P6 计时走真实毫秒：60ms 一拍实测会漂 ----------
const P6 = `(async function(){
  var o = {checks:{}, notes:[]};
  __poem();
  var t = await __take('slow', GOOSE1, dur('goose',1), 14000);
  var st = t.stat || {};
  __ck(o,'P6a 这一路确实被拖慢了（每拍间隔 '+t.per+'ms > 75ms）', t.per >= 75, '每拍 '+t.per+'ms · '+t.calls+' 拍 · 桩里自烧 '+t.dsum+'ms');
  // 拿「假 analyser 自己报的每一拍间隔」当尺子：60ms 一拍实测会漂，按拍数累加就少算同样一截
  var real = (t.per || 60) * t.calls;
  var ratio = st.spent ? st.spent / real : 0;
  __ck(o,'P6 计时走真实毫秒（改前每拍硬加 60ms，实测只有真实耗时的约 0.65）',
    t.calls > 5 && ratio >= 0.85 && ratio <= 1.05,
    'spent='+st.spent+'ms · 按拍间隔推算 '+real+'ms（'+t.calls+' 拍 × '+t.per+'ms）· 比 '+ratio.toFixed(2));
  __ck(o,'P6b 跨度按首末过线算，比「过线帧数」更接近她读了多久',
    st.active > st.voiced, 'active='+st.active+'ms voiced='+st.voiced+'ms line='+st.line+' floor='+st.floor);
  return JSON.stringify(o);
})()`;

// ---------- P7~P9 打分口径 ----------
const P7 = `(async function(){
  var o = {checks:{}, notes:[]};
  __poem();
  var full = await __take('run', GOOSE1, dur('goose',1), 14000);
  var halfEnv = GOOSE1.map(function(v,i){ return i < GOOSE1.length/2 ? v : 0.001; });
  var half = await __take('run', halfEnv, dur('goose',1), 14000);
  var noise = GOOSE1.map(function(){ return 0.11; });
  var nn = await __take('run', noise, dur('goose',1), 14000);
  var tv = GOOSE1.map(function(v){ return Math.max(v*0.5, 0.11); });
  var tt = await __take('run', tv, dur('goose',1), 14000);
  var star = x => (x.msg.match(/★/g) || []).length;
  __ck(o,'P7 读得和范读一模一样 → 三星', star(full) === 3, full.msg+' · active='+(full.stat||{}).active);
  __ck(o,'P8 只读半句 → 比读完整低（'+star(half)+' 星）', star(half) < star(full) && star(half) >= 1,
    half.msg+' · active='+((half.stat||{}).active)+' vs '+((full.stat||{}).active));
  __ck(o,'P9 屋里只有电视底噪（恒定 0.11）→ 不给星', star(nn) === 0, nn.msg);
  __ck(o,'P9b 电视噪声里冒出来的零星过线也不给星（跨度闸 + 占比闸）', star(tt) === 0,
    tt.msg+' · active='+((tt.stat||{}).active)+' voiced='+((tt.stat||{}).voiced)+
    ' 占比='+(((tt.stat||{}).voiced)/Math.max(1,(tt.stat||{}).active)).toFixed(2));
  // 断续的噪声尖峰：五下响声摊在 3 秒里，过线总时长够 360ms，但只占跨度 14%。
  // 这一条专门给「占比闸」当重量——只看跨度就会把它读成「孩子读了整整一句」给三星
  var spikes = GOOSE1.map(function(v,i){ return (i===2||i===8||i===14||i===20||i===26||i===32||i===38) ? 0.3 : 0.11; });
  var sp = await __take('run', spikes, dur('goose',1), 14000);
  __ck(o,'P9c 屋里断续响几声（过线总量 '+((sp.stat||{}).voiced)+'ms 已过 360 闸、占比只有 '+(((sp.stat||{}).voiced)/Math.max(1,(sp.stat||{}).active)).toFixed(2)+'）→ 不给星',
    star(sp) === 0, sp.msg+' · active='+((sp.stat||{}).active)+' voiced='+((sp.stat||{}).voiced));
  __ck(o,'P10 一路都松了麦克风', [full,half,nn,tt,sp].every(x=>x.track>=1&&x.close>=1),
    [full,half,nn,tt,sp].map(x=>x.track+'/'+x.close).join(' '));
  return JSON.stringify(o);
})()`;

// ---------- P11 家长拒绝授权：退回「先用听的」并关掉跟读 ----------
const P11 = `(async function(){
  var o = {checks:{}, notes:[]};
  __poem();
  var t = await __take('reject', null, dur('goose',1), 10000);
  __ck(o,'P11 被拒绝时当场退回，不卡住', t.done === true && t.ms <= 2500, t.ms+'ms');
  __ck(o,'P11b 关掉跟读、按钮不再显示「跟读中」', t.repeat === false && Poem.repeat === false,
    'repeat='+t.repeat+' · 条上「'+t.msg+'」');
  __ck(o,'P11c 不判孩子没听见', t.msg.indexOf('没听见') < 0 && t.msg.length > 0, t.msg);
  return JSON.stringify(o);
})()`;

// ---------- P12 静音开关关掉时不该开麦（家长中心没勾就别碰麦克风） ----------
const P12 = `(async function(){
  var o = {checks:{}, notes:[]};
  var opened = 0;
  navigator.mediaDevices.getUserMedia = function(){ opened++; return new Promise(function(){}); };
  S.repeatOn = false;
  __poem();
  var b = document.querySelector('#wrap-poem [data-action="p-repeat"]');
  __ck(o,'P12 家长中心没勾时按钮不画', !b, b ? b.textContent.trim() : '无按钮');
  Poem.repeat = true;
  poemRead(POEMS.find(function(x){ return x.id==='goose'; }), 1);
  await __sl(2500);
  __ck(o,'P12b 没勾就不开麦（哪怕 Poem.repeat 被别的路上残留成开）', opened === 0, '开麦次数='+opened);
  repeatStop();
  return JSON.stringify(o);
})()`;

const ALL = { P1, P2, P3, P4, P5, P6, P7, P11, P12 };
// QQ_CASES=P6,P7 只跑其中几组（证伪时用，不必每次都等满九组）
const CASES = (process.env.QQ_CASES || '').split(',').map(x => x.trim()).filter(Boolean).map(k => ALL[k] || ALL['P' + k]);
if (!CASES.length) CASES.push(...Object.values(ALL));
if (CASES.some(c => !c)) { console.error('QQ_CASES 里有不存在的组：' + process.env.QQ_CASES); process.exit(2); }

server.listen(0, '127.0.0.1', async () => {
  const port = server.address().port, base = 'http://127.0.0.1:' + port;
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'qiqu-mic-'));
  const chrome = spawn(CHROME_BIN, ['--headless=new', '--disable-gpu', '--no-sandbox', '--no-first-run',
    '--user-data-dir=' + prof, '--remote-debugging-port=0',
    '--autoplay-policy=document-user-activation-required', 'about:blank'],
    { stdio: ['ignore', 'ignore', 'pipe'] });
  let log = '';
  const checks = {}, notes = [];
  let code = 1;
  try {
    chrome.stderr.on('data', d => { log += d.toString('utf8'); });
    for (let i = 0; i < 250 && !/DevTools listening on ws:/.test(log); i++) await sleep(100);
    const m = /DevTools listening on (ws:\/\/127\.0\.0\.1:\d+\/\S+)/.exec(log);
    if (!m) throw new Error('没起 CDP：' + log.slice(-300));
    const ws = new WebSocket(m[1]);
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('ws 连不上')); });
    let seq = 0; const pend = new Map();
    ws.onmessage = e2 => { const d = JSON.parse(e2.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } };
    const send = (method, params, sessionId) => new Promise((res, rej) => {
      const id = ++seq;
      pend.set(id, d => d.error ? rej(new Error(method + ': ' + JSON.stringify(d.error))) : res(d.result));
      ws.send(JSON.stringify({ id, method, params: params || {}, sessionId }));
      setTimeout(() => { if (pend.has(id)) { pend.delete(id); rej(new Error('CDP 超时 ' + method)); } }, 120000);
    });
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    await send('Page.enable', {}, sessionId); await send('Runtime.enable', {}, sessionId);
    await send('Page.navigate', { url: base + '/index.html' }, sessionId);
    await sleep(1800);
    await send('Runtime.evaluate', { expression: PRE }, sessionId);
    for (const c of CASES) {
      const r = await send('Runtime.evaluate', { expression: c, awaitPromise: true, returnByValue: true }, sessionId);
      if (r.exceptionDetails) throw new Error('探针异常：' + JSON.stringify(r.exceptionDetails.exception || r.exceptionDetails).slice(0, 400));
      const j = JSON.parse(r.result.value || '{}');
      Object.assign(checks, j.checks || {}); notes.push(...(j.notes || []));
      process.stdout.write('.');
    }
    console.log('');
    notes.forEach(n => console.log('   ' + n));
    const errs = await send('Runtime.evaluate', { expression: 'JSON.stringify(window.__err)', returnByValue: true }, sessionId);
    const bad = JSON.parse(errs.result.value || '[]');
    if (bad.length) console.log('   页面报错：' + bad.join(' | '));
    const keys = Object.keys(checks);
    keys.forEach(k => console.log((checks[k] ? 'PASS ' : 'FAIL ') + k));
    console.log('麦克风体检：' + keys.length + ' 项，不合格 ' + keys.filter(k => !checks[k]).length + ' 项');
    code = keys.length >= (process.env.QQ_CASES ? 1 : 20) && keys.length > 0 && keys.every(k => checks[k]) && !bad.length ? 0 : 1;
  } catch (e) {
    console.error('探针失败：' + e.message);
  } finally {
    chrome.kill(); server.close();
    try { fs.rmSync(prof, { recursive: true, force: true }); } catch (e) {}
  }
  process.exit(code);
});
