// 用法：node tools/_sw-check.mjs（要 CHROME_BIN，门内起真 http 源 + 真 service worker + 真 Chromium）
// 离线缓存体检。这一门管的是「发出去的东西到不到得了已经装过的那台手机」——
// 审查第十三批实测到的两个真窟窿：
//   ① 重录的音频永远到不了老设备：`AUDIO_CACHE` 故意不跟版本号走（否则顶一次号就得重下全库 23.6MB），
//      于是命中缓存就直接回、永不复核。真 SW 跑两个会话（同一个用户资料目录 = 同一台手机的第二天）：
//      服务端把同一路径换成新字节后，改前这台手机两次取到的仍是老录音，而且这一会话里
//      服务端一次都没被问到这条音频 —— 发版流程里唯一的补救是把音频缓存整个换一号（= 整库重下）。
//      同一份实测里壳文件确实是「第一次旧、第二次新」，所以 README 那句「打开两次即更新到新版」
//      对壳成立、对音频不成立 —— 而第十二批刚教家长「改了文字就得重录那一条」，重录完这一步是断的。
//   ② 十道强制门里没有一道看过 sw.js：CORE 是一份手抄清单（条数由 CORE 数组现算，本批 19 项），漏登记 / 退回一把梭 addAll /
//      activate 顺手把音频缓存一起删，都无人拦；sw.js 写坏一个字符 → js/app.js:236 的注册失败
//      被 .catch(()=>{}) 吞掉，离线能力静默归零，CI 照样全绿。
// 判据本身：静态注入 F1~F4 + 真跑倒带版 F5 + 真跑拆掉 416 那一支的 F6，每条都证明「必须命中」。
// 全过退出 0，有不过退出 1；它参与 check.yml 的强制门。
import fs from 'fs';
import path from 'path';
import os from 'os';
import http from 'http';
import { spawn } from 'child_process';

const ROOT = path.join(import.meta.dirname, '..');
const CHROME_BIN = process.env.CHROME_BIN || '/usr/bin/chromium';
const rows = [];
function chk(id, name, pass, detail){ rows.push({id, name: name, ok: !!pass, detail: String(detail == null ? '' : detail)}); }
const sleep = ms => new Promise(r => setTimeout(r, ms));

// ---------- 被测音频：用仓库里的真 mp3（假字节会让解码器报错，结论就不干净） ----------
// R = 会被重录的一条；S = 没动过的一条（走 304）；T = 服务端不理条件头的一条；U = 停手之后才被点的一条
const CLIP = { R: 'p_yesu_1.mp3', S: 'z_duck.mp3', T: 'z_goose.mp3', U: 'p_yesu_2.mp3' };
const ALT = { R: 'z_bear.mp3', T: 'z_cat.mp3' };      // 「重录」后的新字节（换了内容也换了长度）
const read = f => fs.readFileSync(path.join(ROOT, 'audio', f));
const fnv = b => { let h = 0x811c9dc5; for (let i = 0; i < b.length; i++){ h ^= b[i]; h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, '0') + ':' + b.length; };
const HASH = {};
Object.keys(CLIP).forEach(k => { HASH[k] = { old: fnv(read(CLIP[k])), neu: ALT[k] ? fnv(read(ALT[k])) : fnv(read(CLIP[k])) }; });
const P = k => '/audio/' + CLIP[k];
const Q = k => '/q/' + CLIP[k];   // 只在这道门里存在的「改名」情形：路径不在发布表上 → 走磁盘兜底 → 404
const SHELL = '/js/core.js';
const SHELL_NEW = '/* shell v2-CHANGED */\n';

// ---------- A 静态对账（不起浏览器） ----------
const SW = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const WMAN = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.webmanifest'), 'utf8'));
const APPJS = fs.readFileSync(path.join(ROOT, 'js', 'app.js'), 'utf8');
const coreOf = src => (/const CORE = \[([\s\S]*?)\];/.exec(src) || [, ''])[1]
  .split(',').map(x => x.trim().replace(/^'|'$/g, '')).filter(Boolean);
const refsOf = html => [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(m => m[1])
  .filter(u => !/^(https?:|data:|#|mailto:)/.test(u))
  .map(u => './' + u.replace(/^\.\//, '').split(/[?#]/)[0]);
const actFilterOf = src => (/keys\.filter\(([\s\S]*?)\)\.map/.exec(src) || [, '-'])[1];

function staticRows(sw, index, wman, appjs){
  const core = coreOf(sw);
  const refs = [...new Set(refsOf(index))];
  const icons = (wman.icons || []).map(i => './' + i.src.replace(/^\.\//, ''));
  // './' 和 './index.html' 是导航兜底，页面自己不会引用它们
  const extra = core.filter(u => u !== './' && u !== './index.html' && !refs.includes(u) && !icons.includes(u));
  return {
    core, refs, icons,
    miss: refs.filter(u => !core.includes(u)), extra,
    dead: core.filter(u => u !== './' && !fs.existsSync(path.join(ROOT, u.replace(/^\.\//, '')))),
    orphanIcon: icons.filter(u => !core.includes(u) || !fs.existsSync(path.join(ROOT, u.replace(/^\.\//, '')))),
    syn: (() => { try { new Function(sw); return ''; } catch (e) { return String(e.message || e); } })(),
    cache: (/const CACHE = '([^']+)'/.exec(sw) || [, '-'])[1],
    acache: (/const AUDIO_CACHE = '([^']+)'/.exec(sw) || [, '-'])[1],
    filter: actFilterOf(sw),
    wired: /if\(hit\)\{\s*revalidate\(/.test(sw),
    noRange: /new Request\(url, \{ headers: hd, cache: 'no-cache' \}\)/.test(sw) && !/new Request\([^)]*[Rr]ange/.test(sw),
    registered: /navigator\.serviceWorker\.register\(/.test(appjs) && /location\.protocol==='https:'/.test(appjs)
  };
}
const SA = staticRows(SW, INDEX, WMAN, APPJS);
chk('A1', 'sw.js 语法过（写坏一个字符 = 注册被 catch 吞掉、离线静默归零）', !SA.syn, SA.syn || SA.cache);
chk('A2', 'CORE 与页面引用的本地资源一一对上', SA.miss.length === 0 && SA.extra.length === 0,
  'CORE ' + SA.core.length + ' 项 · 页面引用 ' + SA.refs.length + ' 项 · 漏登记 ' + JSON.stringify(SA.miss) +
  ' · 多登记 ' + JSON.stringify(SA.extra));
chk('A3', 'CORE 里没有死条目（漏传或改名会让这一条静默不进缓存）', SA.dead.length === 0, JSON.stringify(SA.dead));
chk('A4', 'manifest 图标全在 CORE 且在磁盘', SA.orphanIcon.length === 0, JSON.stringify(SA.orphanIcon));
chk('A5', '音频缓存不跟版本号走、activate 不许连它一起删',
  SA.cache !== SA.acache && /^qiqu-v/.test(SA.cache) && /^qiqu-audio-/.test(SA.acache) && SA.filter.includes('AUDIO_CACHE'),
  SA.cache + ' / ' + SA.acache + ' / filter=' + SA.filter.slice(0, 56));
chk('A6', '页面仍在 https/localhost 下注册 SW', SA.registered, SA.registered ? '注册调用在' : '注册调用没了');
chk('A7', '命中音频缓存后仍走后台复核（重录能不能触达就靠这一行接线）', SA.wired, SA.wired ? 'revalidate(cache, req.url, hit)' : '没接线');
chk('A8', '复核请求不带 Range（带就会把半条文件当成整条写进缓存）', SA.noRange, SA.noRange ? "new Request(url,{headers:hd,cache:'no-cache'})" : '复核处出现 Range');

// ---------- 起真 http 源（CORE 从磁盘发，四条音频从可变的「发布目录」发） ----------
let SWRC = SW, OFFLINE = false, BLOCKED = new Set();
const PUB = {};
Object.keys(CLIP).forEach(k => { PUB[P(k)] = { buf: read(CLIP[k]), policy: 'ok' }; });
PUB[P('S')].policy = 'conditional';                                    // 没重录 → 认条件头，回 304
PUB[P('T')] = { buf: read(CLIP.T), policy: 'ignore', stale: HASH.T.old };   // 重录了却不换 etag（理条件头的服务端）
PUB[SHELL] = { buf: Buffer.from('/* shell v1 */\n', 'utf8') };
const REQS = [];
const MIME = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.png': 'image/png',
  '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg' };
const PAGE = '<!doctype html><meta charset="utf-8"><title>sw</title><body>probe';
const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  if (url === '/' || url === '/probe.html'){ res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); return res.end(PAGE); }
  // no-store 只是顺手干净；真正让注入上场的是下面 __reg 换了脚本 URL。
  // 实测（/tmp/_r13_hdr.mjs）：同一个 profile 里把 /sw.js 的内容换掉，再 register 同一个 URL，
  // Chrome 一次都没问服务端（max-age=600 和 no-store 两种头都一样，都是 0 次），跑的还是它自己
  // SW 脚本缓存里那份旧字节 —— 所以「倒回改前写法」必须换个 URL，否则 E5 测的仍是正版，红得莫名其妙、绿得也是假的。
  if (url === '/sw.js'){ REQS.push({ url, kind: 'sw' }); res.writeHead(200, { 'Content-Type': 'text/javascript', 'Cache-Control': 'no-store' }); return res.end(SWRC); }
  const inm = req.headers['if-none-match'] || '', range = req.headers['range'] || '';
  REQS.push({ url, kind: OFFLINE && /^\/(audio|css|icons)\//.test(url) ? 'refused' : 'net', inm, range });
  if (OFFLINE && /^\/(audio|js|css|icons)\//.test(url)) return req.destroy();
  if (BLOCKED.has(url)){ res.writeHead(404); return res.end('404'); }
  if (url.startsWith('/q/')){ res.writeHead(404); return res.end('404 renamed away'); }
  if (PUB[url]){
    const e = PUB[url];
    const et = e.stale || fnv(e.buf);
    if (e.policy === 'conditional' && inm === et){ res.writeHead(304, { 'ETag': et, 'Cache-Control': 'no-store' }); return res.end(); }
    res.writeHead(200, { 'Content-Type': 'audio/mpeg', 'Content-Length': e.buf.length, 'ETag': et,
      'Cache-Control': 'no-store', 'Last-Modified': new Date(1700000000000).toUTCString(), 'Accept-Ranges': 'bytes' });
    return res.end(e.buf);
  }
  if (url === SHELL){
    const b = PUB[SHELL].buf;
    res.writeHead(200, { 'Content-Type': 'text/javascript', 'Content-Length': b.length, 'ETag': fnv(b), 'Cache-Control': 'no-store' });
    return res.end(b);
  }
  const f = path.join(ROOT, url.replace(/^\/+/, ''));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ res.writeHead(404); return res.end('404'); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(url)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
const reqsFor = p => REQS.filter(r => r.url === p);

// ---------- 会话：一个会话 = 一个全新 Chrome 进程 + 同一个 user-data-dir = 同一台手机的隔天 ----------
const HELPERS = `(function(){
  function sl(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }
  window.__sl = sl;
  window.__hash = function(u){ return fetch(u).then(function(r){ return r.arrayBuffer().then(function(b){
      var a=new Uint8Array(b),h=0x811c9dc5; for(var i=0;i<a.length;i++){ h^=a[i]; h=Math.imul(h,0x01000193)>>>0; }
      return {fp:h.toString(16).padStart(8,'0')+':'+a.length, status:r.status, cr:r.headers.get('content-range'), len:a.length};
    }); }).catch(function(e){ return {fp:'throw:'+String(e&&e.message||e).slice(0,40), status:0, cr:'', len:0}; }); };
  window.__rg = function(u,h){ return fetch(u,{headers:{range:h}}).then(function(r){ return r.arrayBuffer().then(function(b){
      return {status:r.status, len:b.byteLength, cr:r.headers.get('content-range')}; }); }).catch(function(e){
      return {status:'throw:'+String(e&&e.message||e).slice(0,40), len:0, cr:''}; }); };
  window.__play = function(u){ return new Promise(function(res){ var a=new Audio(u);
    a.oncanplay=function(){ res('canplay'); }; a.onerror=function(){ res('error:'+(a.error?a.error.code:'?')); };
    a.play().catch(function(){}); setTimeout(function(){ res(a.error?'error':'ok'); }, 2200); }); };
  // 带查询串 = 换缓存键：Chrome 按 URL 复用 SW 脚本字节（见上面服务端那段注释），不带串注入根本不上场
  window.__reg = function(u){ return navigator.serviceWorker.register(u || '/sw.js', {scope:'/'}).then(function(reg){
    return Promise.race([reg.ready, sl(25000).then(function(){ return 'TIMEOUT'; })])
      .then(function(x){ return x === 'TIMEOUT' ? 'TIMEOUT' : 'ok'; }); }); };
  window.__audioN = function(){ return caches.open('qiqu-audio-v1').then(function(c){ return c.keys(); })
    .then(function(ks){ return ks.map(function(k){ return new URL(k.url).pathname.split('/').pop(); }).sort(); }); };
  window.__etag = function(u){ return caches.open('qiqu-audio-v1').then(function(c){ return c.match(u); })
    .then(function(h){ return h ? h.headers.get('etag') : null; }); };
  window.__shellN = function(){ return caches.keys().then(function(ns){
    var n = ns.filter(function(x){ return /^qiqu-v/.test(x); })[0];
    if(!n) return -1; return caches.open(n).then(function(c){ return c.keys(); }).then(function(ks){ return ks.length; }); }); };
  return 'ready';
})()`;

async function session(profile, base, body){
  const chrome = spawn(CHROME_BIN, ['--headless=new', '--disable-gpu', '--no-sandbox', '--no-first-run',
    '--user-data-dir=' + profile, '--remote-debugging-port=0', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  let log = '';
  chrome.stderr.on('data', d => { log += d.toString('utf8'); });
  let ws;
  try {
    for (let i = 0; i < 250 && !/DevTools listening on ws:/.test(log); i++) await sleep(100);
    const m = /DevTools listening on (ws:\/\/127\.0\.0\.1:\d+\/\S+)/.exec(log);
    if (!m) throw new Error('没拿到 CDP 端口：' + log.slice(-200));
    ws = new WebSocket(m[1]);
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('CDP ws 连不上')); });
    let seq = 0; const pend = new Map();
    ws.onmessage = ev => { const d = JSON.parse(ev.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } };
    const send = (method, params, sessionId) => new Promise((res, rej) => {
      const id = ++seq; pend.set(id, d => d.error ? rej(new Error(method + ': ' + JSON.stringify(d.error))) : res(d.result));
      ws.send(JSON.stringify({ id, method, params: params || {}, sessionId }));
      setTimeout(() => { if (pend.has(id)) { pend.delete(id); rej(new Error('CDP 超时 ' + method)); } }, 120000);
    });
    const { targetId } = await send('Target.createTarget', { url: base + '/probe.html' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    await send('Runtime.enable', {}, sessionId);
    await send('Page.enable', {}, sessionId);
    for (let i = 0; i < 160; i++){
      const w = await send('Runtime.evaluate', { expression: 'document.readyState+"|"+(!!navigator.serviceWorker)', returnByValue: true }, sessionId);
      if (/complete\|true/.test(String(w.result.value))) break;
      await sleep(250);
      if (i === 159) throw new Error('页面一直没就绪：' + w.result.value);
    }
    await send('Runtime.evaluate', { expression: HELPERS, returnByValue: true }, sessionId);
    const r = await send('Runtime.evaluate', { expression: body, awaitPromise: true, returnByValue: true }, sessionId);
    if (r.result.exceptionDetails) throw new Error('页面脚本抛错：' +
      JSON.stringify(r.result.exceptionDetails.exception || r.result.exceptionDetails).slice(0, 240));
    const out = JSON.parse(r.result.value || '{}');
    // 让 Chrome 自己退出：SIGTERM 直接杀会来不及把 CacheStorage 落盘，
    // 下一个进程（= 同一台手机的第二天）就看不到昨天的缓存，跨会话的判据会偶发假红
    try { await Promise.race([send('Browser.close', {}), sleep(3000)]); } catch (e) {}
    return out;
  } finally {
    try { ws && ws.close(); } catch (e) {}
    if (chrome.exitCode === null && chrome.signalCode === null){
      chrome.kill('SIGTERM');
      await Promise.race([new Promise(res => chrome.once('exit', res)), sleep(5000)]);
      if (chrome.exitCode === null && chrome.signalCode === null){ try { chrome.kill('SIGKILL'); } catch (e) {} }
    }
  }
}

// 会话一：装 SW + 把四条都播/取一遍（进缓存）
const FIRST = `(async function(){
  var out = {};
  out.reg = await __reg();
  await __sl(1200);
  out.shellN = await __shellN();
  out.play = await __play(location.origin+'${P('R')}');
  await __hash('${P('R')}'); await __hash('${P('S')}'); await __hash('${P('T')}'); await __hash('${P('U')}');
  out.audio = await __audioN();
  out.etagR = await __etag('${P('R')}');
  return JSON.stringify(out);
})()`;
// 会话二：重录已发布，逐条看触达；末尾是 Range 切片
const SECOND = `(async function(){
  var out = {};
  out.reg = await __reg();
  await __sl(1500);
  await __play(location.origin+'${P('R')}');
  await __sl(2500);
  out.hR = await __hash('${P('R')}');
  out.audio = await __audioN();
  out.eR = await __etag('${P('R')}');
  await __play(location.origin+'${P('S')}');
  await __sl(2000);
  out.hS = await __hash('${P('S')}');
  await __play(location.origin+'${P('T')}');
  await __sl(2000);
  out.hT = await __hash('${P('T')}');
  await __hash('${P('T')}'); await __hash('${P('T')}');
  await __play(location.origin+'${P('U')}');
  await __sl(1500);
  out.hU = await __hash('${P('U')}');
  var t = location.origin + '${P('R')}';
  out.d1 = await __hash(t);
  var tot = out.d1.len;
  out.d2 = await __rg(t, 'bytes=0-99');
  out.d3 = await __rg(t, 'bytes=-500');
  out.d4 = await __rg(t, 'bytes=100-50');
  out.d5 = await __rg(t, 'bytes=' + (tot + 10) + '-');
  return JSON.stringify(out);
})()`;
// 只装不播（用于挡一项 404 看其余）
const INSTALL_ONLY = `(async function(){ var out = {}; out.reg = await __reg(); await __sl(1500);
  out.shellN = await __shellN(); return JSON.stringify(out); })()`;
// 断网后取已缓存的两条
const OFFLINE_PROBE = `(async function(){ var out = {}; await __reg(); await __sl(1200);
  out.offS = await __hash('${P('S')}'); out.offR = await __hash('${P('R')}'); return JSON.stringify(out); })()`;
// 对照：壳文件同一次会话里取两次
const SHELL_PROBE = `(async function(){ await __reg(); await __sl(1200);
  var a = await __hash('${SHELL}'); await __sl(2000); var b = await __hash('${SHELL}');
  return JSON.stringify({a:a, b:b}); })()`;
// 只播一条再看指纹（倒带版专用）
const ONE_PROBE = `(async function(){
  var r0 = await navigator.serviceWorker.getRegistration(); if(r0) await r0.unregister(); await __sl(1500);
  await __reg('/sw.js?e5=1'); await __sl(1500);
  var b = await __audioN(), bE = await __etag('${P('R')}');   // 会话二开局：昨天的缓存到底活没活过来
  await __play(location.origin+'${P('R')}'); await __sl(2500);
  return JSON.stringify({hR: await __hash('${P('R')}'), audio: await __audioN(), b: b, bE: bE}); })()`;

// 注入用的两份 sw.js（都在内存里改，不碰仓库文件）。
// 锚点找不到时不中止整道门：那说明「这一支本来就没有」，让 A7 / D4 这些正面判据自己红，
// 否则证伪脚本一改 sw.js 就把门打断在门口，报出来的红反而说不清是谁红的。
const OLD_SW = SW.replace('if(hit){ revalidate(cache, req.url, hit); return ranged(hit, req); }', 'if(hit) return ranged(hit, req);');
const BAD416_SW = SW.replace('if(end < start) return new Response(null, {status: 416,', 'if(false) return new Response(null, {status: 416,');
const HAS_REV = OLD_SW !== SW, HAS_416 = BAD416_SW !== SW;

server.listen(0, '127.0.0.1', async () => {
  const base = 'http://127.0.0.1:' + server.address().port;
  const profs = [];
  const mkprof = () => { const p = fs.mkdtempSync(path.join(os.tmpdir(), 'qiqu-swg-')); profs.push(p); return p; };
  const nCore = SA.core.length;
  let lastB = {}, lastB3 = {};
  try {
    // ---------- B 安装 ----------
    const p1 = mkprof();
    REQS.length = 0; BLOCKED = new Set(); OFFLINE = false; SWRC = SW;
    const b = await session(p1, base, FIRST); lastB = b;
    chk('B1', 'SW 注册成功并被页面接管', b.reg === 'ok', 'ready=' + b.reg + ' Audio 元素=' + b.play);
    chk('B2', 'CORE ' + nCore + ' 项在无 404 时全部进了壳缓存', b.shellN === nCore, '壳缓存 ' + b.shellN + ' 条 / CORE ' + nCore + ' 项');
    const p2 = mkprof();
    const blocked = './' + SA.core.find(u => /icon-192/.test(u)).replace(/^\.\//, '');
    BLOCKED = new Set([blocked.replace(/^\.\//, '/')]);
    REQS.length = 0;
    const b3 = await session(p2, base, INSTALL_ONLY); lastB3 = b3; lastB3 = b3;
    chk('B3', '故意让一项 404 时其余照常进缓存（不许退回一把梭 addAll）', b3.shellN === nCore - 1,
      '挡掉 ' + [...BLOCKED][0] + ' → 壳缓存 ' + b3.shellN + ' 条（' + nCore + '-1）');
    // CORE 里留一个「磁盘上已经没有了」的条目 = 改名或漏传那种死条目，真跑看它是不是静默漏掉
    const p2b = mkprof();
    SWRC = SW.replace("'./js/meta.js',", "'./js/meta.js', '" + Q('U') + "',");
    if (SWRC === SW) throw new Error('A3 注入锚点丢了（CORE 里找不到 ./js/meta.js）');
    REQS.length = 0; BLOCKED = new Set();
    const b4 = await session(p2b, base, INSTALL_ONLY);
    lastB3.dead = b4.shellN;
    BLOCKED = new Set(); SWRC = SW;

    // ---------- C 重录触达 ----------
    chk('C1', '首次播放后条目留在音频缓存、且缓存里带得上校验头', (b.audio || []).includes(CLIP.R) && !!b.etagR,
      JSON.stringify(b.audio) + ' etag=' + b.etagR);
    PUB[P('R')].buf = read(ALT.R); PUB[P('T')].buf = read(ALT.T); PUB[SHELL].buf = Buffer.from(SHELL_NEW, 'utf8');
    REQS.length = 0;
    const c = await session(p1, base, SECOND);
    chk('C2', '重录后同一次会话内就换成新录音（改前：两次都还是老录音）', c.hR && c.hR.fp === HASH.R.neu,
      '服务端新字节 ' + HASH.R.neu + ' · 页面取到 ' + (c.hR && c.hR.fp) + ' · 缓存 etag=' + c.eR);
    chk('C3', '复核不许连带清掉没动过的条目', ['S', 'T', 'U'].every(k => (c.audio || []).includes(CLIP[k])), JSON.stringify(c.audio));
    const rR = reqsFor(P('R'));
    chk('C4', '复核走带旧 etag 的条件请求、且一条都不带 Range',
      rR.length === 1 && rR[0].inm === HASH.R.old && !rR[0].range,
      rR.length + ' 次 inm=' + (rR[0] && rR[0].inm) + ' range=' + (rR[0] && (rR[0].range || '无')));
    const rS = reqsFor(P('S'));
    chk('C5', '没重录过的条目走 304、缓存字节不许被动过',
      rS.length === 1 && rS[0].inm === HASH.S.old && c.hS && c.hS.fp === HASH.S.old,
      '服务端被问 ' + rS.length + ' 次 inm=' + (rS[0] && rS[0].inm) + ' · 取到 ' + (c.hS && c.hS.fp) + '（应仍是 ' + HASH.S.old + '）');
    const rT = reqsFor(P('T')), rU = reqsFor(P('U'));
    chk('C6', '服务端不理条件头时这一条仍照写进缓存（不拿省流量当借口丢重录）', c.hT && c.hT.fp === HASH.T.neu,
      '应换新字节 ' + HASH.T.neu + ' · 取到 ' + (c.hT && c.hT.fp));
    chk('C7', '认出服务端不理条件头后立刻停手（不许一条条把全库重下）', rT.length === 1 && rU.length === 0,
      'T 被问 ' + rT.length + ' 次（应 1）· 停手后 U 被问 ' + rU.length + ' 次（应 0）');
    const shellNew = fnv(Buffer.from(SHELL_NEW, 'utf8'));
    const sh = await session(p1, base, SHELL_PROBE);
    chk('C8', '对照：壳文件第一次旧、后台写回后同一次会话第二次就新（README「打开两次即更新」说的就是这个）',
      sh.a.fp !== shellNew && sh.b.fp === shellNew, '第一次 ' + sh.a.fp + ' → 第二次 ' + sh.b.fp + ' · 服务端 ' + shellNew);

    // ---------- D Range 切片与断网 ----------
    const tot = c.d1.len;
    chk('D1', '不带 Range → 200 全长', c.d1.status === 200 && c.d1.len > 0, 'status=' + c.d1.status + ' 长度=' + c.d1.len);
    chk('D2', 'bytes=0-99 → 206 · 正好 100 字节 · Content-Range 对',
      c.d2.status === 206 && c.d2.len === 100 && c.d2.cr === 'bytes 0-99/' + tot, JSON.stringify(c.d2));
    chk('D3', 'bytes=-500 → 206 末尾 500 字节（拖动进度就发这种）',
      c.d3.status === 206 && c.d3.len === 500 && c.d3.cr === 'bytes ' + (tot - 500) + '-' + (tot - 1) + '/' + tot, JSON.stringify(c.d3));
    chk('D4', 'bytes=100-50 这种坏区间 → 416（不许回空 body 挂负长度）', c.d4.status === 416, JSON.stringify(c.d4));
    chk('D5', '起点越过文件尾 → 416', c.d5.status === 416, JSON.stringify(c.d5));
    OFFLINE = true;
    const d6 = await session(p1, base, OFFLINE_PROBE);
    OFFLINE = false;
    chk('D6', '断网后已缓存音频照播（复核发不出去不许把请求弄挂）',
      d6.offS && d6.offS.len > 0 && d6.offR && d6.offR.fp === HASH.R.neu,
      'S 取到 ' + (d6.offS && d6.offS.len) + ' 字节 · R 取到 ' + (d6.offR && d6.offR.fp));

    chk('B4', 'CORE 塞一个盘上没有的条目 → 壳缓存只少这一条、其余照常（静默不炸也不补）',
      lastB3.dead === nCore, '注入死条目后壳缓存 ' + lastB3.dead + ' 条 / CORE ' + (nCore + 1) + ' 项');

    // ---------- E 自我证伪：每条判据都得证明自己量的是真东西 ----------
    const i1 = staticRows(SW.replace("'./js/hanzi.js',", ''), INDEX, WMAN, APPJS);
    chk('E1', '注入「CORE 漏登记一个在用文件」→ A2 必须红', i1.miss.length > 0 || i1.extra.length > 0,
      '漏登记 ' + JSON.stringify(i1.miss) + ' 多登记 ' + JSON.stringify(i1.extra));
    const i2 = staticRows(SW, INDEX.replace('</body>', '<script src="js/_ghost.js"></script></body>'), WMAN, APPJS);
    chk('E2', '注入「index.html 多引一个没登记的 js」→ A2 必须红', i2.miss.includes('./js/_ghost.js'), JSON.stringify(i2.miss));
    const i3 = staticRows(SW.replace('k !== CACHE && k !== AUDIO_CACHE', 'k !== CACHE'), INDEX, WMAN, APPJS);
    chk('E3', '注入「activate 连音频缓存一起删」→ A5 必须红', !i3.filter.includes('AUDIO_CACHE'), i3.filter.slice(0, 56));
    const i4 = staticRows(OLD_SW, INDEX, WMAN, APPJS);
    chk('E4', '注入「摘掉后台复核」→ A7 必须红', HAS_REV ? !i4.wired : !SA.wired,
      (HAS_REV ? '注入后' : '文件里本就没有复核') + '：' + (i4.wired ? '还连着' : '已断开'));
    // E5 要同时满足两件事才量得到「改前」：昨天的老录音真的跨进程活了过来（bE），注入的改前 sw.js 真的上过场（sw 请求数 > 0）。
    // 这两件都是本机 Chrome 的时序，不满足就再来一趟（最多三趟），判据里把它们摊开写清楚，免得红得说不清是谁红的。
    const p3 = mkprof();
    let f5 = {}, t5 = 0, sw5 = 0;
    for (let k5 = 1; k5 <= 3; k5++){
      t5 = k5;
      PUB[P('R')].buf = read(CLIP.R); SWRC = SW; REQS.length = 0; BLOCKED = new Set(); OFFLINE = false;
      await session(p3, base, FIRST);                     // 正版先把老录音缓存住
      PUB[P('R')].buf = read(ALT.R);                      // 发布重录
      SWRC = OLD_SW; REQS.length = 0;                     // 换回改前写法
      f5 = await session(p3, base, ONE_PROBE);
      sw5 = REQS.filter(r => r.kind === 'sw').length;
      if (f5.bE === HASH.R.old && sw5 > 0) break;
      await sleep(1200);
    }
    chk('E5', '真跑改前写法 → 新录音必须取不到（证明 C2 量的就是这件事）',
      f5.bE === HASH.R.old && sw5 > 0 && f5.hR && f5.hR.fp === HASH.R.old && reqsFor(P('R')).length === 0,
      '第 ' + t5 + ' 趟 · 会话二开局缓存 ' + (f5.b || []).length + ' 条 etag=' + f5.bE + ' · sw 被取 ' + sw5 +
      ' 次 · 服务端被问 ' + reqsFor(P('R')).length + ' 次 · 取到 ' + (f5.hR && f5.hR.fp) + '（老录音 ' + HASH.R.old + '）');
    const p4 = mkprof();
    SWRC = BAD416_SW; REQS.length = 0;
    const f6 = await session(p4, base, `(async function(){ await __reg(); await __sl(1200); await __hash('${P('R')}');
      return JSON.stringify({d4: await __rg(location.origin+'${P('R')}', 'bytes=100-50')}); })()`);
    chk('E6', '真跑拆掉 416 那一支 → D4 必须不再报 416（证明 D4 量的是真分支）',
      (HAS_416 ? f6.d4 && f6.d4.status !== 416 : c.d4.status !== 416),
      (HAS_416 ? '注入后 ' : '文件里本就没有那一支，看基线：') + JSON.stringify(HAS_416 ? f6.d4 : c.d4));
    SWRC = SW;
  } catch (e) {
    chk('X0', '探针本身没崩', false, String(e && e.stack || e).slice(0, 300));
  } finally {
    profs.forEach(p => { try { fs.rmSync(p, { recursive: true, force: true }); } catch (e) {} });
    server.close();
  }

  // ---------- 汇总 ----------
  const bad = rows.filter(r => !r.ok);
  rows.forEach(r => console.log((r.ok ? '  PASS  ' : '  FAIL  ') + r.id.padEnd(4) + r.name.padEnd(56) + r.detail.slice(0, 96)));
  console.log('\n离线缓存门：' + (bad.length ? 'FAIL ' + bad.length + ' 项' : 'PASS 全部通过（' + rows.length + ' 项）'));
  fs.writeFileSync(path.join(ROOT, '_swcheck.txt'), JSON.stringify({
    CORE: nCore, 壳缓存: lastB.shellN, 挡一项后: lastB3.shellN, 指纹: HASH,
    服务端被问: REQS.filter(r => /^\/audio\//.test(r.url)).map(r => ({ u: r.url, inm: r.inm, range: r.range || '无' })),
    rows
  }, null, 1), 'utf8');
  process.exit(bad.length ? 1 : 0);
});
