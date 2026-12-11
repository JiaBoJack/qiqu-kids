// 第二十七道强制门（第三十六批新增）：每秒那一拍「实时刷新」有没有把屏上的话吃掉一行
//
// 判据 11 项：V1 逐秒 tick 的活写主普查（谁在往 DOM 写文本、写哪几个 id）+ V2 那句话与那条公式
// 全站各只许有一处拼法（共用同一个供给函数）+ V3 这些 id 真在页上 + V4 运行时骨架不缩水（家长中心 +
// 首页全量 id，跨 ≥2 拍，数字允许变、句子不许少）+ V5 家长中心那一行逐字不缩（改前红在这一项）+ V6 连点 7 次 ±
// 每次都稳 + V7 数字仍然跟得上（防止用「干脆不写」糊掉 V5）+ V8 同一屏四处同一个限额数 +
// V9 静默拍零节点改动（MutationObserver 数 childList/characterData）+ V10 判据自证（把旧写法注回去，
// V5 必须当场抓到）+ V11 零脚本异常、零卡死。
// 用法：node tools/_live-check.mjs（要 Chromium，路径靠 CHROME_BIN）；全过退出 0，有不过退出 1。
//
// 为什么要这一道（改前读数记在 docs/当前状态.md §3.38）：
//   家长报的缺陷是「家长中心·屏幕时间管理，每点一下加减号，内容就多出一行，一闪就没有了」。
//   根因不是新增节点，也不是样式：进度条下面那句「今日已用 …」在 `js/meta.js` 里被抄了两遍 ——
//   `renderParent()` 的模板带着最后一句「安卓手机建议在系统设置里开启『屏幕固定』…」，
//   而每秒一次的 `updateParentLive()` 抄的是不带那句的短版。点一下 → 整屏重渲把那句补回来 →
//   下一拍（实测点完后 701~807ms）又被删掉，屏幕上就是「多一行、一闪就没」。
//   这条建议还是全站**唯一**一处告诉家长「怎么让孩子退不出这个 App」的地方，删掉就再也回不来。
//   此前二十六道门里没有任何一条量过「同一句话有两个写主」这件事：`_hscroll`/`_fit` 量的是裁切，
//   `_toast-check` 量的是提示条，而这句话被删掉时**没有任何一个像素被裁掉**，只有字变少了。
//
// 写探针时守的规矩（沿用前几批的教训）：
//   · 「等多久」一律带上限轮询并打出实际毫秒（§8 红线），不许写死 sleep；
//   · 量行数前关掉动画（`*` 级、幂等），否则 `.parent-sec` 的高度会被 transition 拖着；
//   · 骨架比较只留汉字和字母（数字、标点全剔），这样「今日已玩 3 分钟 → 4 分钟」不算改文案；
//   · 屏查询一律写 `.screen[data-screen="X"]`（`#app` 自己带 data-screen，教训②）；
//   · V10 的注入只改页内函数（包一层 `updateParentLive`），产品文件一个字节都不动。
import fs from 'fs';
import path from 'path';
import os from 'os';
import { spawn } from 'child_process';

const ROOT = process.env.APPROOT || path.join(import.meta.dirname, '..');
const CHROME_BIN = process.env.CHROME_BIN || (typeof process.getBuiltinModule === 'function'
  ? ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/chromium-browser',
     '/usr/bin/chromium', '/usr/bin/google-chrome-stable', '/usr/bin/google-chrome', '/snap/bin/chromium'].find((p) => process.getBuiltinModule('fs').existsSync(p))
  : 'chromium') || 'chromium';
let PORT = 0;
const rows = [];
function chk(id, name, pass, detail) { rows.push({ id, name: name || id, ok: !!pass, detail: String(detail == null ? '' : detail) }); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------- node 侧：把某个函数的源码体抠出来 ---------- */
function fnBody(src, name) {
  const re = new RegExp('function\\s+' + name + '\\s*\\(');
  const m = re.exec(src);
  if (!m) return '';
  let i = src.indexOf('{', m.index), d = 0, k = i;
  for (; k < src.length; k++) { if (src[k] === '{') d++; else if (src[k] === '}') { d--; if (!d) break; } }
  return src.slice(i, k + 1);
}
const readJs = () => {
  const out = {};
  for (const f of fs.readdirSync(path.join(ROOT, 'js'))) if (f.endsWith('.js')) out[f] = fs.readFileSync(path.join(ROOT, 'js', f), 'utf8');
  return out;
};
const SRC = readJs();
const appSrc = SRC['app.js'] || '';
const metaSrc = SRC['meta.js'] || '';

/* ---------- V1 逐秒 tick 的活写主普查（纯静态） ---------- */
const tickStart = appSrc.indexOf('setInterval(');
const tickBody = tickStart < 0 ? '' : appSrc.slice(tickStart, appSrc.indexOf('}, 1000);', tickStart) + 8);
const called = [];
{ const seen = new Set(); const re = /([A-Za-z_$][\w$]*)\s*\(/g; let m;
  while ((m = re.exec(tickBody))) { const n = m[1]; if (!seen.has(n) && !['if', 'for', 'while', 'return', 'Math', 'floor', 'min', 'max', 'stringify', 'parse', 'Number', 'String', 'catch', 'function'].includes(n)) { seen.add(n); called.push(n); } } }
const writers = called.filter((n) => {
  for (const f of Object.keys(SRC)) {
    const b = fnBody(SRC[f], n);
    if (b && (/\.(textContent|innerHTML)\s*=/.test(b) || /\.style\.\w+\s*=/.test(b))) return true;
  }
  return false;
});
const census = [];
for (const n of writers) {
  for (const f of Object.keys(SRC)) {
    const b = fnBody(SRC[f], n); if (!b) continue;
    const ids = [];
    const re = /\$\('#([A-Za-z0-9_-]+)'\)|getElementById\('([A-Za-z0-9_-]+)'\)/g; let m;
    while ((m = re.exec(b))) ids.push(m[1] || m[2]);
    census.push({ fn: n, file: f, ids: [...new Set(ids)] });
  }
}
const censusIds = [...new Set(census.flatMap((c) => c.ids).filter((x) => x && x !== 'wrap-parent' && x !== 'wrap-home'))];
chk('V1', '逐秒那一拍到底在写谁：先静态点清「被 tick 调到、又会写 DOM 文本」的函数和它们点的 id',
  census.length >= 2 && censusIds.length >= 3 && tickBody.length > 200,
  'tick 里调了 ' + called.length + ' 个函数，其中会写 DOM 文本的 ' + census.length + ' 个：' +
    census.map((c) => c.fn + '(' + c.file + '，写 ' + c.ids.length + ' 个 id)').join(' + ') +
    ' · 合计点到 ' + censusIds.length + ' 个 id：' + censusIds.join(', '));

/* ---------- V2 同一句话/同一条公式只能有一处 ---------- */
function countAll(re) {
  let n = 0; const hit = [];
  for (const f of Object.keys(SRC)) {
    const s = SRC[f]; const r = new RegExp(re.source, 'g'); let m;
    while ((m = r.exec(s))) { n++; hit.push(f + ':' + s.slice(0, m.index).split('\n').length); }
  }
  return { n, hit };
}
// 锚点选「这句话的拼法」而不是「这几个字」：改前模板里那句是包在整段 HTML 字符串中间的，
// 拿带引号的字面串正则抓不到；反过来只搜「今日已用」又会撞进块注释和设计理念卡里那句
// 「今日已用时长」（core.js 的块注释、meta.js 那张卡），那是两回事。这两条一撞就红：
// 今日已用 '+fmtTime(  —— 改前 2 处、现在 1 处；「。到点后自动进入休息屏」—— 改前 2 处、现在 1 处
const noteCopies = countAll(/今日已用\s*'\s*\+\s*fmtTime\(/);
const tailCopies = countAll(/。到点后自动进入休息屏/);
const secCopies = countAll(/\(S\.limitMin\s*\+\s*S\.extraMin\)\s*\*\s*60/);
const builderOnce = countAll(/function\s+usageNoteText\s*\(/);
const builderCalls = countAll(/usageNoteText\(\)/).n - builderOnce.n;
chk('V2', '抄两遍迟早脱钩：那句「今日已用 …」的两种拼法与 (限额＋延长)×60 全站各只许出现一次，且必须由同一个函数供给',
  noteCopies.n === 1 && tailCopies.n === 1 && secCopies.n === 1 && builderOnce.n === 1 && builderCalls >= 2,
  '「今日已用」+fmtTime 拼法 ' + noteCopies.n + ' 处（' + noteCopies.hit.join(',') + '）· 「。到点后自动进入休息屏」' + tailCopies.n +
    ' 处（' + tailCopies.hit.join(',') + '）· 生效上限公式 ' + secCopies.n + ' 处（' + secCopies.hit.join(',') + '）· ' +
    'usageNoteText 定义 ' + builderOnce.n + ' 处、被调 ' + builderCalls + ' 处（模板 + 每秒那拍）（改前实测：两种拼法各 2 处、公式 5 处、共用函数 0 处）');

/* ---------- 起浏览器 ---------- */
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'qiqu-live-gate-'));
const chrome = spawn(CHROME_BIN, ['--headless=new', '--disable-gpu', '--no-sandbox', '--mute-audio',
  '--autoplay-policy=no-user-gesture-required', '--remote-debugging-port=' + PORT,
  '--window-size=320,568', '--user-data-dir=' + profile, 'about:blank'], { stdio: 'ignore' });
const hangs = []; const perr = [];
try {
  const apFile = path.join(profile, 'DevToolsActivePort');
  for (let i = 0; i < 200 && !PORT; i++) { try { PORT = +(fs.readFileSync(apFile, 'utf8').split('\n')[0].trim()); } catch (e) {} if (!PORT) await sleep(200); }
  let wsUrl = null;
  for (let i = 0; i < 200 && !wsUrl; i++) {
    try {
      const j = await (await fetch('http://127.0.0.1:' + PORT + '/json/list')).json();
      const t = j.find((x) => x.type === 'page' && x.webSocketDebuggerUrl);
      if (t) wsUrl = t.webSocketDebuggerUrl;
    } catch (e) {}
    if (!wsUrl) await sleep(200);
  }
  if (!wsUrl) throw new Error('Chromium 没起来（CHROME_BIN？端口 ' + PORT + '）');
  const sock = new WebSocket(wsUrl);
  await new Promise((res, rej) => { sock.onopen = res; sock.onerror = rej; });
  let mid = 0; const pend = new Map();
  sock.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } };
  const send = (method, params, label) => new Promise((res, rej) => {
    const id = ++mid; pend.set(id, res); sock.send(JSON.stringify({ id, method, params: params || {} }));
    setTimeout(() => { if (pend.has(id)) { pend.delete(id); rej(new Error('CDP 无响应 ' + method + ' @ ' + (label || '?'))); } }, 30000);
  });
  const ev = async (expression, where) => {
    let r;
    try { r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, 'ev:' + (where || '')); }
    catch (e) { hangs.push(where + '（' + String(expression).slice(0, 40).replace(/\s+/g, ' ') + '）'); return undefined; }
    const ed = r.result && r.result.exceptionDetails;
    if (ed) { perr.push(where + ': ' + String((ed.exception && (ed.exception.description || ed.exception.value)) || ed.text).replace(/\n.*/s, '')); return undefined; }
    const rr = r.result && r.result.result;
    return rr ? rr.value : undefined;
  };
  await send('Runtime.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 320, height: 568, deviceScaleFactor: 1, mobile: true }, '视口');
  await send('Page.navigate', { url: 'file:///' + path.join(ROOT, 'index.html') }, '导航');
  let ready = false;
  for (let i = 0; i < 240 && !ready; i++) {
    ready = (await ev("typeof renderParent==='function' && typeof updateParentLive==='function' && typeof go==='function'", 'ready')) === true;
    if (!ready) await sleep(200);
  }
  if (!ready) throw new Error('页面没就绪');

  // 页内公共工具：墨迹行数、汉字骨架、那张卡的高度（先关动画，幂等）
  await ev(`(function(){
    if(!document.getElementById('__nanoanim')){ var st=document.createElement('style'); st.id='__nanoanim';
      st.textContent='*,*::before,*::after{transition:none!important;animation:none!important}'; document.head.appendChild(st); }
    window.__L={};
    __L.ink=function(sel){ var e=document.querySelector(sel); if(!e) return null;
      var cs=getComputedStyle(e), lh=parseFloat(cs.lineHeight)||21;
      var rg=document.createRange(); rg.selectNodeContents(e); var rr=rg.getBoundingClientRect();
      return {chars:e.textContent.length, lines:Math.round(rr.height/lh*10)/10, h:Math.round(rr.height*10)/10, lh:Math.round(lh*10)/10}; };
    __L.skel=function(t){ return String(t==null?'':t).replace(/[^\\u4e00-\\u9fa5A-Za-z]/g,''); };
    __L.card=function(){ var s=Array.prototype.filter.call(document.querySelectorAll('#wrap-parent .parent-sec'),
      function(x){ return x.textContent.indexOf('屏幕时间管理')>=0; })[0]; return s?Math.round(s.getBoundingClientRect().height):-1; };
    __L.allIds=function(wrap){ return Array.prototype.filter.call(document.querySelectorAll(wrap+' [id]'),function(e){ return e.id; }); };
    return typeof __L.ink;
  })()`, '工具');

  /* ---------- V3 活写主点到的 id 真在页上 ---------- */
  await ev("(function(){ S.today.seconds=754; S.extraMin=0; S.limitMin=25; go('parent'); renderParent(); return 1; })()", '进家长中心');
  await sleep(260);
  const v3 = JSON.parse(await ev(`(function(){
    var ids=${JSON.stringify(censusIds)}; var miss=[], have=[];
    ids.forEach(function(id){ var e=document.getElementById(id);
      if(!e) miss.push(id);
      else have.push(id+':'+(e.tagName)+(e.textContent?(' len'+e.textContent.length):'')); });
    return JSON.stringify({miss:miss, have:have.join(' ')});
  })()`, 'V3') || '{}');
  chk('V3', '这些 id 必须真的画在屏上（活写主点名一个不存在、或当下没渲染出来的节点＝那一拍在写空气）',
    !v3.miss || !v3.miss.length, '缺 ' + ((v3.miss || []).length) + ' 个' + ((v3.miss || []).length ? '：' + v3.miss.join(',') : '') + ' · 在场 ' + (v3.have || '') + ' · 家长中心那张卡 ' + (await ev('__L.card()', '卡高')) + 'px');

  /* ---------- V4 跨两拍：屏上每个带 id 的节点，句子一句都不许少（数字允许变） ---------- */
  const stableAcross = (wrap, goto, want) => `(function(){
    ${goto}
    var els=__L.allIds('${wrap}'); var b={},bch={};
    els.forEach(function(e){ b[e.id]=__L.skel(e.textContent); bch[e.id]=(e.textContent||'').length; });
    var t0=performance.now(), changed=[];
    return new Promise(function(res){
      var poll=function(){
        var done = performance.now()-t0 > 2400;
        els.forEach(function(e){ var id=e.id; var cur=document.getElementById(id); if(!cur) return;
          var s=__L.skel(cur.textContent);
          if(s.length < (b[id]||'').length && changed.indexOf(id)<0) changed.push(id); });
        if(done){ var a={}; els.forEach(function(e){ var cur=document.getElementById(e.id); a[e.id]=cur?cur.textContent.length:0; });
          res(JSON.stringify({n:els.length, changed:changed, waitMs:Math.round(performance.now()-t0),
            covered: els.some(function(e){ return e.id=== ${JSON.stringify(want)}; }),
            shrink:els.filter(function(e){ return a[e.id] < bch[e.id]; }).map(function(e){ return e.id+' '+(a[e.id]-bch[e.id])+'字'; }),
            ids:els.map(function(e){ return e.id; }).join(',') })); return; }
        setTimeout(poll,25); };
      setTimeout(poll,25); });
  })()`;
  const p4 = JSON.parse(await ev(stableAcross('.screen[data-screen="parent"]', "go('parent'); renderParent();", 'pUsageNote'), 'V4 家长中心') || '{}');
  const h4 = JSON.parse(await ev(stableAcross('.screen[data-screen="home"]', "go('home'); renderHome(); renderHomeTime();", 'homeTime'), 'V4 首页') || '{}');
  chk('V4', '活写主跑过两拍之后，屏上每个带 id 的节点都不许少句子（只许改数字）——家长中心与首页各测一遍',
    p4.n >= 8 && h4.n >= 3 && p4.covered && h4.covered && !p4.changed.length && !h4.changed.length && !p4.shrink.length && !h4.shrink.length,
    '家长中心 ' + p4.n + ' 个 id（覆盖 pUsageNote=' + p4.covered + '）等 ' + p4.waitMs + 'ms：少句子 ' + (p4.changed.length ? p4.changed.join(',') : '0 个') + '，缩字 ' + (p4.shrink.join(' ') || '0 处') +
      ' · 首页 ' + h4.n + ' 个 id（' + h4.ids + '，覆盖 homeTime=' + h4.covered + '）等 ' + h4.waitMs + 'ms：少句子 ' + (h4.changed.length ? h4.changed.join(',') : '0 个') + '，缩字 ' + (h4.shrink.join(' ') || '0 处'));

  /* ---------- V5 家长中心那一行逐字不缩（这条就是家长报的缺陷本身） ---------- */
  const v5 = JSON.parse(await ev(`(function(){
    S.today.seconds=754; S.extraMin=0; S.limitMin=25; go('parent'); renderParent();
    var a=__L.ink('#pUsageNote'); var txtA=document.getElementById('pUsageNote').textContent;
    var cardA=__L.card(); var t0=performance.now(), shrinkAt=0, b=null;
    return new Promise(function(res){
      var poll=function(){
        b=__L.ink('#pUsageNote'); var txtB=document.getElementById('pUsageNote').textContent;
        if(!shrinkAt && (b.lines<a.lines || b.chars<a.chars)) shrinkAt=Math.round(performance.now()-t0);
        if(performance.now()-t0>3200){ res(JSON.stringify({a:a, b:b, cardA:cardA, cardB:__L.card(),
          shrinkAt:shrinkAt, waitMs:Math.round(performance.now()-t0),
          fixA:txtA.indexOf('屏幕固定')>=0, fixB:txtB.indexOf('屏幕固定')>=0,
          lost:txtA.slice(txtB.length>=txtA.length?txtA.length:txtB.length), tail:txtA.slice(-22),
          headA:txtA.slice(0,26), headB:txtB.slice(0,26)})); return; }
        setTimeout(poll,15); };
      setTimeout(poll,15); });
  })()`, 'V5') || '{}');
  chk('V5', '那句「今日已用 …」在两拍之间不许少一个字、一行（含「安卓手机建议…屏幕固定」那半句）',
    v5.a && v5.b && v5.shrinkAt === 0 && v5.fixA && v5.fixB && v5.b.lines === v5.a.lines && v5.cardB === v5.cardA,
    v5.a.chars + '字/' + v5.a.lines + '行（' + v5.a.h + 'px）→ 等 ' + v5.waitMs + 'ms 后 ' + v5.b.chars + '字/' + v5.b.lines + '行（' + v5.b.h + 'px）· ' +
      '缩水发生在第 ' + v5.shrinkAt + 'ms（改前实测 701~807ms 掉一行）· 建议句 前=' + v5.fixA + ' 后=' + v5.fixB +
      ' · 那张卡高 ' + v5.cardA + '→' + v5.cardB + 'px（改前注入实测 414→393）· 行首「' + v5.headB + '」');

  /* ---------- V6 连点 7 次 ±，每次都稳（家长真实操作路径） ---------- */
  const v6 = JSON.parse(await ev(`(function(){
    S.today.seconds=754; S.extraMin=0; S.limitMin=0; go('parent'); renderParent();
    var out=[], i=0;
    function one(dir){
      var t0=performance.now();
      document.querySelector('#wrap-parent [data-limit-step="'+dir+'"]').click();
      var a=__L.ink('#pUsageNote'); var cardA=__L.card(); var lm=S.limitMin;
      return new Promise(function(res){
        var poll=function(){
          if(performance.now()-t0>1700){
            var c=__L.ink('#pUsageNote');
            res({dir:dir, lm:lm, from:a.lines+'/'+a.chars, to:c.lines+'/'+c.chars,
              cardA:cardA, cardB:__L.card(), ms:Math.round(performance.now()-t0),
              fix:document.getElementById('pUsageNote').textContent.indexOf('屏幕固定')>=0,
              val:document.querySelector('.limit-val').textContent});
            return; }
          setTimeout(poll,25); };
        setTimeout(poll,25); });
    }
    return (async function(){
      var seq=[1,1,1,1,-1,-1,-1];
      for(var k=0;k<seq.length;k++){ out.push(await one(seq[k])); }
      return JSON.stringify(out); })();
  })()`, 'V6') || '[]');
  const v6bad = v6.filter((x) => x.to !== x.from || !x.fix || x.cardB !== x.cardA);
  chk('V6', '家长真会连点：连点 7 次 ±（每点后等满 1.7 秒，跨两拍），那一行每次都得原样留着',
    v6.length === 7 && !v6bad.length,
    v6.map((x) => x.dir + '→' + x.lm + ' ' + x.from + '→' + x.to + ' 卡' + x.cardA + '/' + x.cardB + (x.fix ? '' : '缺建议句')).join(' | ') +
      ' · 不稳 ' + v6bad.length + ' 次（改前 7 次全掉一行：3.9/84→2.9/53）· 每次实际等 ' + (v6[0] ? v6[0].ms : 0) + 'ms');

  /* ---------- V7 数字仍然跟得上（防「干脆不写」糊过去） ---------- */
  const v7 = JSON.parse(await ev(`(function(){
    S.today.seconds=754; S.extraMin=0; S.limitMin=25; go('parent'); renderParent();
    var p0=document.getElementById('pTime').textContent, n0=document.getElementById('pUsageNote').textContent;
    var t0=performance.now();
    S.today.seconds += 132;                      // 别的屏攒出来的 2 分 12 秒
    return new Promise(function(res){
      var poll=function(){
        var p=document.getElementById('pTime').textContent, n=document.getElementById('pUsageNote').textContent;
        if(p!==p0 && n.indexOf(fmtTime(S.today.seconds))>=0){ res(JSON.stringify({ok:1, ms:Math.round(performance.now()-t0), p0:p0, p1:p, n:n.slice(0,40)})); return; }
        if(performance.now()-t0>4200){ res(JSON.stringify({ok:0, ms:Math.round(performance.now()-t0), p0:p0, p1:p, n:n.slice(0,40), n0:n0.slice(0,40)})); return; }
        setTimeout(poll,25); };
      setTimeout(poll,25); });
  })()`, 'V7 时间') || '{}');
  const v7b = JSON.parse(await ev(`(function(){
    S.limitMin=60; S.extraMin=0; save(); renderParent();
    var n0=document.getElementById('pUsageNote').textContent; var t0=performance.now();
    S.extraMin=15;
    return new Promise(function(res){
      var poll=function(){
        var n=document.getElementById('pUsageNote').textContent;
        if(n.indexOf('75 分钟')>=0 && n.indexOf('含延长 15 分钟')>=0){ res(JSON.stringify({ok:1, ms:Math.round(performance.now()-t0), n:n.slice(0,44)})); return; }
        if(performance.now()-t0>4200){ res(JSON.stringify({ok:0, ms:Math.round(performance.now()-t0), n:n.slice(0,44), n0:n0.slice(0,44)})); return; }
        setTimeout(poll,25); };
      setTimeout(poll,25); });
  })()`, 'V7 延长') || '{}');
  chk('V7', '改成「变了才写」之后，活写主必须仍然跟得上：时间涨 2 分 12 秒、延长 15 分钟，两样都得在下一拍落回屏上',
    v7.ok === 1 && v7b.ok === 1,
    '已用 ' + v7.p0 + '→' + v7.p1 + '（等 ' + v7.ms + 'ms，屏上那行读到「' + v7.n + '…」）· 延长 60＋15 → 「' + v7b.n + '…」（等 ' + v7b.ms + 'ms）');

  /* ---------- V8 同一屏四处报的必须是同一个限额数 ---------- */
  const v8 = JSON.parse(await ev(`(function(){
    var pairs=[[0,0],[5,0],[60,0],[115,0],[LIMIT_MAX,0],[60,15],[LIMIT_MAX,15]];
    var out=[];
    pairs.forEach(function(p){ S.limitMin=p[0]; S.extraMin=p[1]; renderParent();
      var val=document.querySelector('.limit-val').textContent;
      var hint=document.querySelector('.limit-hint').textContent;
      var note=document.getElementById('pUsageNote').textContent;
      var mm=note.match(/限额 ([^（）]+)/); 
      out.push({lm:p[0], em:p[1], val:val, hint:hint.indexOf(limitMaxLabel())>=0,
        note:mm?mm[1]:'', want: p[0]===0?null:(p[1]===0?limitLabel(p[0]):(p[0]+p[1])+' 分钟'),
        bar:document.getElementById('pUsageBar').style.width}); });
    // 提示条那一路：逐档点一次 + 号，记下 toast 说的数
    var tcase=[];
    [[0,1],[115,1],[LIMIT_MAX,1],[LIMIT_MAX,-1]].forEach(function(p){ S.limitMin=p[0]; S.extraMin=0; renderParent();
      document.querySelector('#wrap-parent [data-limit-step="'+p[1]+'"]').click();
      tcase.push({from:p[0], dir:p[1], lm:S.limitMin, toast:document.getElementById('toast').textContent,
        val:document.querySelector('.limit-val').textContent, note:(document.getElementById('pUsageNote').textContent.match(/限额 ([^（）]+)/)||[])[1]}); });
    return JSON.stringify({out:out, tcase:tcase, LBL:limitLabel(LIMIT_MAX)});
  })()`, 'V8') || '{}');
  const bad8 = (v8.out || []).filter((x) => x.note && x.note !== x.want);
  const bad8v = (v8.out || []).filter((x) => x.em === 0 && x.lm > 0 && x.note !== x.val);
  const bad8t = (v8.tcase || []).filter((x) => x.toast.indexOf(x.val) < 0 && x.note !== x.val);
  chk('V8', '限额这个数在同一屏上出现四处（读数窗 / 说明行 / 进度条下面那句 / 点完的提示条），不许各说各话',
    !bad8.length && !bad8v.length && !bad8t.length && (v8.out || []).length === 7,
    (v8.out || []).map((x) => x.lm + '+' + x.em + '：窗「' + x.val + '」 那行「' + (x.note || '—') + '」').join(' | ') +
      ' · 文案口径不符 ' + bad8.length + ' 档 · 与读数窗不符 ' + bad8v.length + ' 档（改前 120＋0 这档：窗「2 小时」而那句写「120 分钟」）' +
      ' · 点完的提示条 ' + (v8.tcase || []).map((x) => x.toast + '(窗' + x.val + ')').join('/') + ' 不符 ' + bad8t.length + ' 次');

  /* ---------- V9 静默拍零节点改动（改前每秒重建 2 个文本节点） ---------- */
  const v9 = JSON.parse(await ev(`(function(){
    S.today.seconds=754; S.extraMin=0; S.limitMin=25; go('parent'); renderParent();
    var w=document.getElementById('wrap-parent'), k={child:0,char:0,attr:0}, t0=performance.now();
    var mo=new MutationObserver(function(l){ l.forEach(function(m){
      k[m.type==='childList'?'child':(m.type==='characterData'?'char':'attr')]++; }); });
    mo.observe(w,{childList:true,subtree:true,characterData:true,attributes:true});
    return new Promise(function(res){ setTimeout(function(){
      mo.disconnect();
      res(JSON.stringify({k:k, waitMs:Math.round(performance.now()-t0), pt:document.getElementById('pTime').textContent})); },3200); });
  })()`, 'V9') || '{}');
  chk('V9', '不改一个数据、不点一下，静坐 3.2 秒：家长中心这屏的 DOM 不许被拆了重装（文本节点重建＝闪烁的机制本身）',
    v9.k && v9.k.child === 0 && v9.k.char === 0,
    'childList ' + v9.k.child + ' 次 · characterData ' + v9.k.char + ' 次 · attributes ' + v9.k.attr + ' 次（实际等 ' + v9.waitMs +
      'ms，屏上「' + v9.pt + '」）· 改前实测同一窗口 childList 5 次（每拍重建 #pTime + #pUsageNote 两个文本节点）');

  /* ---------- V10 判据自证：把「两个写主」注回去，V5 必须当场红 ---------- */
  await ev(`(function(){
    if(window.__origLive) return 1;
    window.__origLive = updateParentLive;
    updateParentLive = function(){ window.__origLive();
      var n=document.getElementById('pUsageNote'); if(!n) return;
      n.textContent = '今日已用 ' + fmtTime(S.today.seconds) + (limitSec()>0 ? ' / 限额 ' + (S.limitMin+S.extraMin) + ' 分钟（含延长 ' + S.extraMin + ' 分钟）' : '（未设限额）') + '。到点后自动进入休息屏，宝宝无法自行跳过。'; };
    return typeof updateParentLive;
  })()`, '注入旧写法');
  const inj = JSON.parse(await ev(`(function(){
    S.today.seconds=754; S.extraMin=0; S.limitMin=25; go('parent'); renderParent();
    var a=__L.ink('#pUsageNote'); var fa=document.getElementById('pUsageNote').textContent.indexOf('屏幕固定')>=0;
    var t0=performance.now(), shrinkAt=0, b=null;
    return new Promise(function(res){
      var poll=function(){
        b=__L.ink('#pUsageNote'); var fb=document.getElementById('pUsageNote').textContent.indexOf('屏幕固定')>=0;
        if(!shrinkAt && (b.chars<a.chars || b.lines<a.lines)) shrinkAt=Math.round(performance.now()-t0);
        if(performance.now()-t0>3200 || (shrinkAt && !fb && b.lines<a.lines)){
          res(JSON.stringify({a:a, b:b, shrinkAt:shrinkAt, fa:fa, fb:fb, waitMs:Math.round(performance.now()-t0), card:__L.card()})); return; }
        setTimeout(poll,15); };
      setTimeout(poll,15); });
  })()`, '注入后复量') || '{}');
  const back = await ev("(function(){ if(window.__origLive) updateParentLive=window.__origLive; return updateParentLive===window.__origLive?'restored':'none'; })()", '撤注入');
  const again = JSON.parse(await ev(`(function(){
    S.today.seconds=754; S.extraMin=0; S.limitMin=25; go('parent'); renderParent();
    var a=__L.ink('#pUsageNote'); var t0=performance.now();
    return new Promise(function(res){ setTimeout(function(){
      var b=__L.ink('#pUsageNote');
      res(JSON.stringify({a:a.lines+'/'+a.chars, b:b.lines+'/'+b.chars, ms:Math.round(performance.now()-t0)})); },3200); });
  })()`, '撤注入后复量') || '{}');
  chk('V10', '自证 V5 不是摆设：把「两个写主」那个旧写法在页内注回去，必须当场抓到同一行缩水；撤掉注入必须回到不缩',
    inj.shrinkAt > 0 && inj.a && inj.b && inj.b.lines < inj.a.lines && !inj.fb && inj.fa && back === 'restored' && again.a === again.b,
    '注回旧写法：' + inj.a.chars + '字/' + inj.a.lines + '行 → 第 ' + inj.shrinkAt + 'ms 掉到 ' + inj.b.chars + '字/' + inj.b.lines +
      '行（等 ' + inj.waitMs + 'ms，建议句 ' + inj.fa + '→' + inj.fb + '，卡高 ' + inj.card + 'px）→ 撤注入后 ' + again.a + ' → ' + again.b + '（等 ' + again.ms + 'ms，注入还原 ' + back + '，产品文件零改动）');

  /* ---------- V11 零异常 ---------- */
  chk('V11', '这个门自身不许抛脚本错误、每条 CDP 调用都要按时返回', !perr.length && !hangs.length,
    (perr.length ? '异常 ' + perr.slice(0, 2).join(' | ') : '零异常') + ' · 共 ' + mid + ' 次调用' + (hangs.length ? '，卡死 ' + hangs.length + ' 次' : '，全部按时'));
} catch (e) {
  chk('V0', '门自身跑完了（浏览器/导航失败会红在这里）', false, String(e.message || e));
} finally {
  chrome.kill('SIGKILL');
  try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 9, retryDelay: 120 }); } catch (e) {}
}

const bad = rows.filter((r) => !r.ok);
rows.forEach((r) => console.log((r.ok ? '  OK  ' : '  FAIL') + ' ' + r.id.padEnd(3) + ' ' + r.name.padEnd(46) + ' · ' + r.detail));
console.log('\n实时刷新门：' + rows.length + ' 项，非 success ' + bad.length + ' 个 → ' + (bad.length ? 'FAIL' : 'PASS'));
process.exit(bad.length ? 1 : 0);
