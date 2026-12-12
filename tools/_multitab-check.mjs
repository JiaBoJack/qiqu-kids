// 用法：node tools/_multitab-check.mjs（要 Chromium，路径靠 CHROME_BIN）
// 多窗口门（审查第九批）：同一个浏览器开两个窗口时，两边各拿一份内存副本，谁最后写谁把对方
// 整份吞掉。改前实测（A 先开、B 后开接着玩）：
//   B 玩到 星星 40 · 今日已用 200 秒 · 连击 9 天 · 读过 3 个故事并落盘，把 A 那个窗口一关 ——
//   A 退出时的 pagehide 落盘把盘上退回 星星 10 · 已用 60 秒 · 连击 3 天 · 已学 0 个，
//   B 那一段进度整份没了；A 一直开着玩时还绕开家长限额（它心里的今日已用只有 60 秒，
//   限额 300 秒永远弹不出休息屏，改后同一个场景 1.5 秒就弹）。
// 全站原来没有任何一处 storage 监听，落盘也不看盘上现在是谁写的。这道门验：
// ① 写盘前发现盘上不是自己那份 → 整份跟随，旧窗口不再退回新进度、也不各算各的；
// ② 另一个窗口写盘后本窗口 2 秒内自己跟上（storage 事件，不用重新激活），跟上后限额照旧弹休息屏；
// ③ 关掉旧窗口（pagehide 落盘）不吃掉另一边的进度；
// ④ 家长「导存档码 / 一键换回」仍然整份照办，不被接管退回去；
// ⑤ 接管在家长中心写明白，且单窗口一路玩零接管、重复落盘字节稳定（不误伤一个人用的情况）。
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
  window.__disk = function(){ try{ return JSON.parse(localStorage.getItem('qiqu-v1')||'null'); }catch(e){ return null; } };
})();`;

// ---------- 窗口 A：先开的那个，之后一直放着 ----------
const A_SETUP = `(async function(){
  var o = {checks:{}, notes:[]};
  await __sl(300);
  try{ S.sound = false; }catch(e){}
  window.speak = function(){}; window.speakCn = function(){};
  __ck(o,'M0 接管的三个函数都在', typeof adoptDiskSave==='function' && typeof adoptIfRemote==='function'
    && typeof syncDiskBaseline==='function', 'adoptDiskSave/adoptIfRemote/syncDiskBaseline');
  S = defaults(); normalize();
  S.limitMin = 5;                       // 家长限额 5 分钟 = 300 秒
  S.stars = 10; S.today = freshToday(); S.today.seconds = 60;
  S.today.earnedStars = 5; S.streak = {day:todayStr(), n:3};
  saveNow(); go('home'); updateStars(true);
  o.notes.push('A 先落盘 · 星星 '+S.stars+' · 已用 '+S.today.seconds+' 秒 · 盘上 '+localStorage.getItem('qiqu-v1').length+' 字节');
  return JSON.stringify(o);
})()`;

// ---------- 窗口 B：后开，接着玩一段 ----------
const B_PLAY = `(async function(){
  var o = {checks:{}, notes:[]};
  await __sl(300);
  try{ S.sound = false; }catch(e){}
  window.speak = function(){}; window.speakCn = function(){};
  __ck(o,'M1 新窗口读到上一份落盘', S.stars===10 && S.today.seconds===60,
    '读到 星星 '+S.stars+' · 已用 '+S.today.seconds+' 秒');
  S.stars = 40; S.today.seconds = 200; S.today.earnedStars = 25; S.streak = {day:todayStr(), n:9};
  S.learned.story = [STORIES[0].id, STORIES[1].id, STORIES[2].id];
  saveNow();
  var d = __disk();
  __ck(o,'M1b B 这段已落到盘上', d.stars===40 && d.today.seconds===200 && d.learned.story.length===3,
    '盘上 星星 '+d.stars+' · 已用 '+d.today.seconds+' 秒 · 已学 '+d.learned.story.length+' 个 · 连击 '+d.streak.n+' 天');
  o.notes.push('B 玩完后 hidden=' + document.hidden);
  return JSON.stringify(o);
})()`;

// A 被切回前台：应当整份跟随 B 那一份
const A_ADOPT = `(async function(){
  var o = {checks:{}, notes:[]};
  var mt = (typeof multiTab==='number' ? multiTab : -1);   // 这段代码被删掉时报红，不让探针整个崩在 ReferenceError 上
  for(var i=0;i<10 && document.hidden;i++) await __sl(500);
  o.notes.push('A 重新可见 hidden=' + document.hidden);
  for(var j=0;j<8 && S.stars!==40;j++) await __sl(500);
  __ck(o,'M2 旧窗口写盘前发现盘已变 → 整份跟随', S.stars===40 && S.today.seconds>=200,
    'A 内存里 星星 '+S.stars+' · 已用 '+S.today.seconds+' 秒 · 接管 '+mt+' 次');
  __ck(o,'M2b 跟随后屏幕上的星星牌立刻改数', $('#starCount').textContent === String(S.stars),
    '#starCount=' + $('#starCount').textContent + ' vs S.stars=' + S.stars);
  __ck(o,'M2c 跟随后已学内容也回来', S.learned.story.length===3, 'learned.story=' + S.learned.story.length);
  return JSON.stringify(o);
})()`;

// A 继续玩 12 秒：它自己的自动落盘不得把 B 那段吞掉，且要在 B 那份上继续累计
const A_PLAY = `(async function(){
  var o = {checks:{}, notes:[]};
  var mt = (typeof multiTab==='number' ? multiTab : -1);   // 这段代码被删掉时报红，不让探针整个崩在 ReferenceError 上
  var s0 = S.today.seconds;
  for(var i=0;i<16 && S.today.seconds - s0 < 11;i++) await __sl(1000);
  var d = __disk();
  __ck(o,'M3 旧窗口自动落盘不退回自己那份', d.stars>=40 && ((d.learned||{}).story||[]).length===3,
    '盘上 星星 '+d.stars+' · 已学 '+((d.learned||{}).story||[]).length+' 个（A 自己那份是 10 颗 / 0 个）');
  __ck(o,'M4 旧窗口在新进度上继续累计，不是各算各的', S.today.seconds >= 200+10,
    'A 内存 已用 '+S.today.seconds+' 秒（B 落盘时 200 秒，A 玩了 '+(S.today.seconds-200)+' 秒）· 盘上 '+d.today.seconds);
  o.notes.push('接管次数 '+mt+' · A 侧盘上 '+(localStorage.getItem('qiqu-v1')||'').length+' 字节');
  return JSON.stringify(o);
})()`;

// B 再写一次（已用 400 秒 > 限额 300），A 不重新激活，只靠 storage 事件跟上
const B_PUSH = `(async function(){
  var o = {checks:{}, notes:[]};
  // 「设完就 saveNow()」在两个窗口同开时不保证落得下去：writeSave 写前先读盘，盘上若已不是本窗口
  // 认账的那一份（A 的 tick 刚写过），本窗口就整份跟随再落盘 —— 刚设的 400/55 被 A 那份盖掉。
  // 云端 run 48429793727（job 148753003797）的 M5/M6 就是这么假红的：B 这一句自己打出的已是
  // 「已用 210 秒 · 星星 40」，本机同一份代码连跑多轮却一直是 400/55。
  // 改成「设 → 落 → 验盘 → 没吃进去就重试」；一旦落下去，A 后续只会跟随这一份，不会再抢回去。
  var tries = 0, d = null;
  for(; tries < 8; tries++){
    S.today.seconds = 400; S.stars = 55; saveNow();
    d = __disk();
    if(d && d.stars === 55 && d.today.seconds >= 400) break;
    await __sl(250);
  }
  __ck(o,'M4b 对面也在写时，本窗口这次强制写照样落得下去',
    !!d && d.stars === 55 && d.today.seconds >= 400,
    '重试 '+tries+' 次 · 盘上 星星 '+(d?d.stars:'-')+' · 已用 '+(d?d.today.seconds:'-')+' 秒');
  o.notes.push('B 又写一次 · 已用 '+S.today.seconds+' 秒（限额 300）· 星星 '+S.stars+' · 重试 '+tries+' 次');
  return JSON.stringify(o);
})()`;
const A_SYNC = `(async function(){
  var o = {checks:{}, notes:[]};
  var t0 = Date.now(), el = -1;
  while(Date.now() - t0 < 2500){ if(S.stars === 55){ el = Date.now() - t0; break; } await __sl(100); }
  __ck(o,'M5 另一边写盘后本窗口 2 秒内自己跟上（storage 事件）', el >= 0 && S.stars===55 && S.today.seconds>=400,
    '跟上用了 '+(el>=0 ? (el/1000).toFixed(2)+' 秒' : '超过 2.5 秒')+' · A 内存 星星 '+S.stars+' · 已用 '+S.today.seconds+' 秒');
  for(var j=0;j<8 && !$('#rest').classList.contains('show');j++) await __sl(500);
  __ck(o,'M6 跟上之后家长限额照旧弹休息屏', $('#rest').classList.contains('show') && restActive===true,
    '休息屏=' + $('#rest').classList.contains('show') + ' · 今日已用 '+S.today.seconds+' 秒 / 限额 300 秒');
  return JSON.stringify(o);
})()`;

// 家长「导存档码 → 换一份」必须按家长的意思整份替换，不能被接管退回。
// 分两步：先出码（encodeSaveCode 自己会落一次盘），再让另一个窗口写一次，
// 这样「应用这份码」时盘上确实不是本窗口认账的那一份 —— 没有 syncDiskBaseline 就会被接管退回。
const IMPORT_MAKE = `(async function(){
  var o = {checks:{}, notes:[]};
  var src = JSON.parse(JSON.stringify(S)); src.stars = 999; src.name = '换机名';
  var keep = S; S = src;
  var code = await encodeSaveCode();
  S = keep;
  window.__code = code;
  o.notes.push('B 出了一份码（'+code.length+' 字符，星星 999）');
  return JSON.stringify(o);
})()`;
const A_WRITE = `(function(){ var o = {checks:{}, notes:[]};
  // 先落一次盘（这一步本身就会跟随 B 那份），再故意写一份内容明显不同的档：
  // 只靠「时间过了几轮」造不出稳定差异，那会让 M8 在删掉 syncDiskBaseline 时也恰好绿掉
  saveNow();
  S.stars = 12345; S.name = '旧窗口名'; saveNow();
  o.notes.push('A 又写了一次（星星 '+S.stars+' · 名字 '+S.name+' · 已用 '+S.today.seconds+' 秒）→ 盘上已不是 B 认账的那份');
  return JSON.stringify(o); })()`;
const IMPORT_APPLY = `(async function(){
  var o = {checks:{}, notes:[]};
  var mt = (typeof multiTab==='number' ? multiTab : -1);   // 这段代码被删掉时报红，不让探针整个崩在 ReferenceError 上
  await applySaveData(await decodeSaveCode(window.__code));
  var d = __disk();
  __ck(o,'M8 家长导码/换回仍然整份照办（不被多窗口接管退回）', d.stars===999 && S.stars===999 && d.name==='换机名',
    '盘上 星星 '+d.stars+' · 名字 '+d.name+' · 接管次数 '+mt);
  return JSON.stringify(o);
})()`;

// 关掉 A：pagehide 落盘不得把 B 那份吃掉
const B_AFTER_CLOSE = `(async function(){
  var o = {checks:{}, notes:[]};
  var d0 = __disk();
  // 原来这里写死 await __sl(2500)。串行整套门跑到第二步时机器正忙，那一跑 2.5 秒里 B 还没来得及
  // 把接管后的档写回盘上，M7 吃了个假红（同一道门单独连跑三遍全绿）。改成带上限轮询：
  // 判据一个字没动（仍是「盘上必须是 B 那份」），只是把「等多久」换成「等到稳为止，最多 15 秒」，
  // 并把实际等的毫秒数打出来——稳定判据是「连续 800ms 盘上字节没再变」，不是撞运气
  var t0 = Date.now(), prev = JSON.stringify(d0), stableSince = Date.now(), d = d0;
  while (Date.now() - t0 < 15000) {
    await __sl(200);
    var cur = __disk(), s = JSON.stringify(cur);
    if (s !== prev) { prev = s; stableSince = Date.now(); d = cur; }
    var settled = (d && d.stars === 999 && d.name === '换机名');
    if (settled && Date.now() - stableSince >= 800) break;
  }
  var waited = Date.now() - t0;
  d = __disk() || {};
  // 判定落在「盘上最终是谁那份」，不再要求「关窗那一瞬盘上是 B 那份」：后者是 A 的 pagehide 落盘
  // 与 B 的接管回写谁先到，产品从没承诺过顺序，机器一忙就先红在 d0 上（本批串行第二跑就是这颗假红）。
  // 真正要钉的那件事一个字没松：旧窗口关掉以后，盘上必须回到 B 这一份（星星 999 / 名字 换机名 / 学过的还在）
  __ck(o,'M7 关掉旧窗口（pagehide 落盘）不吃掉另一边的进度',
    d.stars===999 && d.name==='换机名' && ((d.learned||{}).story||[]).length===3,
    '刚关掉时盘上 星星 '+d0.stars+'（'+(d0.stars===999?'已是 B 那份':'A 的落盘抢在前面')+') · 稳定后（实等 '+waited+'ms）星星 '+d.stars+' · 名字 '+d.name+' · 已用 '+d.today.seconds+' 秒 · 已学 '+((d.learned||{}).story||[]).length+' 个');
  o.notes.push('M7 轮询实等 ' + waited + 'ms（上限 15000ms）');
  return JSON.stringify(o);
})()`;

// 新开一个窗口：一个人用（没有第二个写者）时不该有任何接管，重复落盘字节要稳定
const C_SINGLE = `(async function(){
  var o = {checks:{}, notes:[]};
  var mt = (typeof multiTab==='number' ? multiTab : -1);   // 这段代码被删掉时报红，不让探针整个崩在 ReferenceError 上
  await __sl(300);
  __ck(o,'M10 单窗口零接管', mt===0, 'multiTab=' + mt + ' · 读到 星星 '+S.stars);
  saveNow(); var b1 = localStorage.getItem('qiqu-v1');
  saveNow(); var b2 = localStorage.getItem('qiqu-v1');
  __ck(o,'M10b 单窗口重复落盘字节稳定（不来回接管）', b1===b2 && mt===0,
    '两次落盘'+(b1===b2?'相同':'不同')+' · 字节 '+b1.length+' · multiTab=' + mt);
  go('parent');
  if(mt>=0) multiTab = 5; renderParent();
  var note = [].slice.call(document.querySelectorAll('#wrap-parent .clock-note'))
    .filter(function(n){ return n.textContent.indexOf('另一个窗口') >= 0; })[0];
  __ck(o,'M9 家长中心写明发生过接管', !!note, note ? '提示：' + note.textContent.slice(0, 44) + '…' : '没有这条提示');
  __ck(o,'M9b 这条提示没把按钮吞进去', !!note && !note.querySelector('.parent-actions, .p-btn'),
    note ? 'note 里 button=' + note.querySelectorAll('button').length : '没有这条提示');
  __ck(o,'M11 本窗口无脚本错误', window.__err.length===0, window.__err.join(' | '));
  return JSON.stringify(o);
})()`;
const A_ERR = `(function(){ var o={checks:{},notes:[]};
  __ck(o,'M11b A 侧无脚本错误', window.__err.length===0, window.__err.join(' | '));
  return JSON.stringify(o); })()`;
const B_ERR = `(function(){ var o={checks:{},notes:[]};
  __ck(o,'M11c B 侧无脚本错误', window.__err.length===0, window.__err.join(' | '));
  return JSON.stringify(o); })()`;

const checks = {}, notes = [];
function absorb(raw){
  const o = JSON.parse(raw || '{}');
  Object.entries(o.checks || {}).forEach(([k, v]) => { checks[k] = v; });
  (o.notes || []).forEach(n => notes.push(n));
}

server.listen(0, '127.0.0.1', async () => {
  const port = server.address().port, base = 'http://127.0.0.1:' + port;
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'qiqu-tab-'));
  const chrome = spawn(CHROME_BIN, ['--headless=new', '--disable-gpu', '--no-sandbox', '--no-first-run',
    '--user-data-dir=' + prof, '--remote-debugging-port=0', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  let log = '', code = 1;
  try {
    chrome.stderr.on('data', d => { log += d.toString('utf8'); });
    for (let i = 0; i < 200 && !/DevTools listening on ws:/.test(log); i++) await sleep(100);
    const m = /DevTools listening on (ws:\/\/127\.0\.0\.1:\d+\/\S+)/.exec(log);
    if (!m) throw new Error('没拿到 CDP 端口：' + log.slice(-300));
    const ws = new WebSocket(m[1]);
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('CDP ws 连不上')); });
    let seq = 0; const pend = new Map();
    ws.onmessage = e2 => { const d = JSON.parse(e2.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } };
    const send = (method, params, sessionId) => new Promise((res, rej) => {
      const id = ++seq;
      pend.set(id, d => d.error ? rej(new Error(method + ': ' + JSON.stringify(d.error))) : res(d.result));
      ws.send(JSON.stringify({ id, method, params: params || {}, sessionId }));
      setTimeout(() => { if (pend.has(id)) { pend.delete(id); rej(new Error('CDP 超时 ' + method)); } }, 180000);
    });
    const open = async () => {
      const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
      const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
      await send('Page.enable', {}, sessionId);
      await send('Runtime.enable', {}, sessionId);
      await send('Page.addScriptToEvaluateOnNewDocument', { source: PRE }, sessionId);
      await send('Page.navigate', { url: base + '/index.html' }, sessionId);
      await sleep(1500);
      return { targetId, sessionId };
    };
    const run = async (s, expr) => {
      const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }, s.sessionId);
      if (r.exceptionDetails) throw new Error('页面异常：' + JSON.stringify(r.exceptionDetails.exception || r.exceptionDetails).slice(0, 400));
      absorb(r.result.value || '{}');
    };

    const A = await open();
    await run(A, A_SETUP);
    const B = await open();
    await run(B, B_PLAY);
    await send('Target.activateTarget', { targetId: A.targetId });
    await run(A, A_ADOPT);
    await run(A, A_PLAY);
    await run(B, B_PUSH);
    await run(A, A_SYNC);
    await run(B, IMPORT_MAKE);
    await run(A, A_WRITE);
    await run(B, IMPORT_APPLY);
    await run(A, A_ERR);
    await send('Target.closeTarget', { targetId: A.targetId });
    await run(B, B_AFTER_CLOSE);
    await run(B, B_ERR);
    const C = await open();
    await run(C, C_SINGLE);

    // A 关掉之后再补一次 A 侧错误检查拿不到，改为在关闭前取
    notes.forEach(n => console.log(n));
    Object.entries(checks).forEach(([k, v]) => { if (!v) console.log('NO ' + k); });
    const keys = Object.keys(checks);
    const ok = keys.length > 0 && keys.every(k => checks[k]);
    console.log('多窗口门：' + (ok ? 'PASS 全部通过（' + keys.length + ' 项）' : 'FAIL 有项没过'));
    code = ok ? 0 : 1;
  } catch (e) {
    console.error('探针失败：' + e.message);
    code = 1;
  } finally {
    chrome.kill(); server.close();
    try { fs.rmSync(prof, { recursive: true, force: true }); } catch (e) {}
  }
  process.exit(code);
});
