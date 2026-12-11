// 第二十六道强制门（第三十五批新增）：提示条那句话说完之前，你到底读不读得完
//
// 判据 10 项：T1 抽源完整（每条 toast 调用点都能求成真实字符串）+ T2 整句可读（全部句子 ×
//   320/360/390 三档，墨迹必须完整落在提示条与 .app 内）+ T3 时长随字数走 + T4 时长上下限 +
//   T5 连发不叠条（前一句的定时器必须被收掉）+ T6 到点自己收（实测真实elapsed，带上限轮询）+
//   T7 位置纪律（墨迹**和那颗药丸盒**都不越 .app、不压顶栏、不贴屏边）+ T8 不整块盖住可点件 +
//   T9 判据自证（把 nowrap+ellipsis 注回去，T2 必须红）+ T10 零脚本错误、零卡死
// 用法：node tools/_toast-check.mjs（要 Chromium，路径靠 CHROME_BIN）；全过退出 0，有不过退出 1。
//
// 为什么要这一道（改前读数记在 docs/当前状态.md §3.37）：
//   此前二十五道门里管提示条的只有「弹窗按钮可达」那一道，它量的是按钮能不能点、够不够大，
//   没有一条量过**提示条里的字读不读得完整、停不停得够久**。而 `css/app.css` 的 `#toast` 原本是
//   `white-space:nowrap` + `max-width:88%` + `text-overflow:ellipsis`，`js/ui.js` 的 `toast()`
//   不分字数一律 `setTimeout(...,1800)`——两个设定叠在一起，正好落在最要命的那类话上：
//   改前实测（320 宽，35 句从产品源码抽出的真实句子）有 **4 句被省略号吃尾**，
//   最狠一句丢 **48px**（≈3.4 个字），被吃掉的是「留下那份副本读不出来了，请改用存档码恢复」
//   这种**只有一次机会、读不全就照着做不了**的话；360 宽还剩 2 句，390 宽 0 句——
//   也就是说这个缺陷只在最小的手机上犯，而最小的手机正是这个 App 的主战场。
//   时长那一半更隐蔽：31 字那句也只停 1800ms，等于要求人 17 字/秒读完（比成人朗读还快）。
//
// 判据里两个不显然的地方，都是本批实测出来的：
//   · 「读不读得完整」用**墨迹法**量（`Range.getBoundingClientRect()` 对提示条自己的盒子），
//     不用 `scrollWidth>clientWidth`：前者是「这几个像素到底画没画出来」，被 ellipsis 裁掉的
//     文字照样会算出 right 越界；后者在 `overflow:visible` 时压根不报警。
//   · 句子里的数字/名字一律取**产品真值里的最长可能**（星星数填 5 位、名字填最长成就名、
//     限额标签走 `limitMaxLabel()`），不手抄一份句子清单——手抄那份将来内容一改就会失真，
//     这正是第二十九批 `_sound-credit-check` 已经踩过的坑。
//
// 写探针时注意（沿用前几批的教训）：
//   · 判「停留多久」必须**钩住真的 `window.setTimeout`**，不许信 `toast()` 的返回值或包装对象；
//     `toastTimer` 是顶层 `let`，不挂 window（第三十三批教训①同一形状）。
//   · 等收条的那一段用带上限的轮询并打出实际等待毫秒，不许写死 `sleep(2000)`（§8 红线）。
//   · 端口不许写死：`--remote-debugging-port=0` + 读 `DevToolsActivePort`。
//   · 量几何前关动画（`*` 级、幂等）：`#toast` 自己带 `transition:all .3s`，收条过程中心算的
//     位置会连着三帧不一样。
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
const VPS = [[320, 568], [360, 640], [390, 844]];
const rows = [];
function chk(id, name, pass, detail) { rows.push({ id, name: name || id, ok: !!pass, detail: String(detail == null ? '' : detail) }); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------- node 侧：从产品源码抽所有 toast 调用点的第一实参 ---------- */
function extract() {
  const out = [];
  for (const f of fs.readdirSync(path.join(ROOT, 'js'))) {
    if (!f.endsWith('.js')) continue;
    const src = fs.readFileSync(path.join(ROOT, 'js', f), 'utf8');
    const re = /(^|[^.\w])toast\(/g; let m;
    while ((m = re.exec(src))) {
      let i = m.index + m[0].length, depth = 1, s = '', q = null;
      while (i < src.length && depth > 0) {
        const c = src[i];
        if (q) { s += c; if (c === q && src[i - 1] !== '\\') q = null; i++; continue; }
        if (c === "'" || c === '"' || c === '`') { q = c; s += c; i++; continue; }
        if (c === '(') depth++;
        else if (c === ')') { depth--; if (!depth) break; }
        s += c; i++;
      }
      let d2 = 0, q2 = null, cut = -1;
      for (let k = 0; k < s.length; k++) {
        const c = s[k];
        if (q2) { if (c === q2 && s[k - 1] !== '\\') q2 = null; continue; }
        if (c === "'" || c === '"' || c === '`') { q2 = c; continue; }
        if ('([{'.includes(c)) d2++; else if (')]}'.includes(c)) d2--;
        else if (c === ',' && d2 === 0) { cut = k; break; }
      }
      const expr = (cut >= 0 ? s.slice(0, cut) : s).trim();
      if (!expr || expr === 'msg') continue;   // ui.js 里 toast(msg) 自身是定义，不是调用点
      out.push({ file: f, line: src.slice(0, m.index).split('\n').length, expr });
    }
  }
  return out;
}
const sites = extract();
const uniq = []; const seenE = new Set();
for (const s of sites) { if (!seenE.has(s.expr)) { seenE.add(s.expr); uniq.push(s); } }

/* ---------- 页内：把每条表达式求成真实句子（变量取产品真值里的最长可能） ---------- */
const ENV = `(function(){
  var longest=function(arr,key){var b={};var n=-1;(arr||[]).forEach(function(x){var v=(key?x[key]:x)||'';if(String(v).length>n){n=String(v).length;b=x;}});return b;};
  var big={stars:99999,stickers:new Array(STICKERS.length).fill('a'),history:new Array(999).fill(1),
    age:'big',orient:'portrait',limitMin:LIMIT_MAX,extraMin:999,repeatOn:true};
  window.__ENV={S:big,DAILY_STAR_CAP:DAILY_STAR_CAP,LIMIT_STEP:LIMIT_STEP,LIMIT_MAX:LIMIT_MAX,
    THEMES:THEMES,FRAMES:FRAMES,DECORS:DECORS,PATTERNS:PATTERNS,ACH:ACH,STICKERS:STICKERS,ORIENTS:ORIENTS,TITLES:TITLES,
    limitLabel:limitLabel,limitMaxLabel:limitMaxLabel,
    n:'柠檬柠檬柠檬柠檬',add:999,beforeExtra:0,msg:'副本已损坏，读不出来',
    more:[{name:(longest(ACH,'name')||{}).name}],
    t:longest(THEMES,'name'),f:longest(FRAMES,'name'),p:longest(PATTERNS,'name'),d:longest(DECORS,'name'),
    isHat:true,next:0,atLimit:true,e:new Error('副本已损坏，读不出来')};
  return Object.keys(window.__ENV).length;
})()`;
const evalExpr = (expr) => "(function(){try{with(window.__ENV){return String(" + expr + ");}}catch(e){return '__ERR '+(e&&e.message||e)}})()";

/* ---------- 页内：墨迹法量一句话在提示条里读不读得完整 ---------- */
const measureAll = (list) => `(function(){
  var t=document.getElementById('toast');if(!t)return JSON.stringify({err:'没有 #toast'});
  go('home');renderHome();
  var app=document.querySelector('.app').getBoundingClientRect();
  var bar=document.querySelector('.topbar').getBoundingClientRect();
  if(!t.classList.contains('show'))t.classList.add('show');
  var arr=${JSON.stringify(JSON.stringify(list))};arr=JSON.parse(arr);
  var cs=getComputedStyle(t),out=[];
  for(var i=0;i<arr.length;i++){
    t.textContent=arr[i];
    var br=t.getBoundingClientRect();
    var rg=document.createRange();rg.selectNodeContents(t);var rr=rg.getBoundingClientRect();
    out.push({t:arr[i],len:arr[i].length,
      line:Math.round(rr.height/parseFloat(cs.lineHeight||14)),
      cutR:Math.round((rr.right-br.right)*10)/10,cutB:Math.round((rr.bottom-br.bottom)*10)/10,
      sw:t.scrollWidth,cw:t.clientWidth,sh:t.scrollHeight,ch:t.clientHeight,dsw:t.scrollWidth-t.clientWidth,
      ws:cs.whiteSpace,to:cs.textOverflow,ov:cs.overflow,
      inApp:rr.left>=app.left-0.5&&rr.right<=app.right+0.5&&rr.bottom<=app.bottom+0.5&&rr.top>=app.top-0.5,
      // 墨迹读得完不等于那颗**药丸本身**没出屏：max-width 放大后盒子可以比 .app 还宽，
      // 字仍在屏内、底却顶出边框（第三十五批证伪 I5 实测出来的一条漏判）。
      bxOut:Math.round(Math.max(0,app.left-br.left,br.right-app.right,br.bottom-app.bottom,app.top-br.top)*10)/10,
      bw:Math.round(br.width*10)/10,bh:Math.round(br.height*10)/10,
      overBar:rr.top<bar.bottom-0.5,bv:bar.bottom>0,edge:Math.round(Math.min(rr.left-app.left,app.right-rr.right)*10)/10,
      it:Math.round(rr.top),ib:Math.round(rr.bottom),bt:Math.round(bar.top),bb:Math.round(bar.bottom),al:Math.round(app.left),ar:Math.round(app.right),ab:Math.round(app.bottom)});
  }
  t.classList.remove('show');t.textContent='';
  return JSON.stringify({out:out,iw:window.innerWidth,appW:Math.round(app.width),ws:cs.whiteSpace,mw:cs.maxWidth});
})()`;

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'qiqu-toast-gate-'));
const chrome = spawn(CHROME_BIN, ['--headless=new', '--disable-gpu', '--no-sandbox', '--mute-audio',
  '--autoplay-policy=no-user-gesture-required', '--remote-debugging-port=' + PORT,
  '--window-size=390,844', '--user-data-dir=' + profile, 'about:blank'], { stdio: 'ignore' });
const hangs = []; const perr = [];
try {
  const apFile = path.join(profile, 'DevToolsActivePort');
  for (let i = 0; i < 200 && !PORT; i++) { try { PORT = +(fs.readFileSync(apFile, 'utf8').split('\n')[0].trim()); } catch (e) {} if (!PORT) await sleep(200); }
  let wsUrl = null;
  for (let i = 0; i < 200 && !wsUrl; i++) {
    try {
      const j = await (await fetch('http://127.0.0.1:' + PORT + '/json/list')).json();
      const t = j.find((x) => x.type === 'page' && x.webSocketDebuggerUrl &&
        (!x.url || x.url === 'about:blank' || x.url.indexOf(path.join(ROOT, 'index.html')) >= 0));
      if (t) wsUrl = t.webSocketDebuggerUrl;
    } catch (e) {}
    if (!wsUrl) await sleep(200);
  }
  if (!wsUrl) throw new Error('Chromium 没起来（CHROME_BIN？端口 ' + PORT + '）');
  const sock = new WebSocket(wsUrl);
  await new Promise((res, rej) => { sock.onopen = res; sock.onerror = rej; });
  let mid = 0; const pend = new Map();
  sock.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } };
  const CW = +(process.env.TC_WAIT || 30000);
  const send = (method, params, label) => new Promise((res, rej) => {
    const id = ++mid; pend.set(id, res); sock.send(JSON.stringify({ id, method, params: params || {} }));
    setTimeout(() => { if (pend.has(id)) { pend.delete(id); rej(new Error('CDP 无响应 ' + method + ' @ ' + (label || '?'))); } }, CW);
  });
  const ev = async (expression, where) => {
    let r;
    try { r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, 'ev:' + (where || '')); }
    catch (e) { hangs.push(where + '（' + String(expression).slice(0, 40).replace(/\s+/g, ' ') + '）'); return undefined; }
    const rr = r.result && r.result.result;
    const ed = r.result && r.result.exceptionDetails;
    if (ed) { perr.push(where + ': ' + String((ed.exception && (ed.exception.description || ed.exception.value)) || ed.text).replace(/\n.*/s, '')); return undefined; }
    return rr ? rr.value : undefined;
  };
  await send('Runtime.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true }, '视口');
  await send('Page.navigate', { url: 'file:///' + path.join(ROOT, 'index.html') }, '导航');
  let ready = false;
  for (let i = 0; i < 240 && !ready; i++) {
    ready = await ev("(typeof toast==='function'&&typeof toastMs==='function'&&typeof limitMaxLabel==='function'&&document.readyState==='complete')?'y':'n'", '等页面就绪') === 'y';
    if (!ready) await sleep(200);
  }
  if (!ready) throw new Error('页面 48s 没就绪（toast/toastMs/limitMaxLabel 有一个不存在？）');
  await ev("(function(){if(!document.getElementById('__noanim')){var s=document.createElement('style');s.id='__noanim';" +
    "s.textContent='*,*::before,*::after{animation:none!important;transition:none!important}';document.head.appendChild(s);}return 1;})()", '关动画');

  /* ---- T1 抽源完整：每条调用点都要能求成真实句子 ---- */
  const envN = await ev(ENV, '装环境变量');
  const got = []; const errs = [];
  for (const s of uniq) {
    const v = await ev(evalExpr(s.expr), s.file + ':' + s.line);
    if (typeof v !== 'string' || v.indexOf('__ERR') === 0) errs.push(s.file + ':' + s.line + ' [' + s.expr.slice(0, 22) + '] ' + v);
    else got.push(v);
  }
  const sent = []; for (const x of got) if (x && sent.indexOf(x) < 0) sent.push(x);
  chk('T1', '产品源码里每一条 toast 调用点都抽到并求成真实句子（判据不靠手抄清单）',
    uniq.length >= 30 && !errs.length && sent.length >= 30,
    '调用点 ' + sites.length + ' 处 · 去重表达式 ' + uniq.length + ' 条 · 求出唯一句 ' + sent.length + ' 句 · 求值失败 ' + errs.length + ' 条' +
      (errs.length ? '：' + errs.slice(0, 2).join(' | ') : '') + ' · 环境变量 ' + envN + ' 键');
  const longest = sent.slice().sort((a, b) => b.length - a.length)[0] || '';
  const top5 = sent.slice().sort((a, b) => b.length - a.length).slice(0, 5);

  /* ---- T2 三档视口整句可读（墨迹不许出提示条、不许出 .app） ---- */
  const perVp = [];
  for (const [VW, VH] of VPS) {
    await send('Emulation.setDeviceMetricsOverride', { width: VW, height: VH, deviceScaleFactor: 1, mobile: true }, '视口 ' + VW);
    const r = JSON.parse(await ev(measureAll(sent), '量 ' + VW) || '{"out":[]}');
    const cut = r.out.filter((x) => x.cutR > 1 || x.cutB > 1 || x.ws === 'nowrap' || !x.inApp);
    perVp.push({ vw: VW, total: r.out.length, cut, ws: r.ws, mw: r.mw, lines: Math.max(...r.out.map((x) => x.line || 1)), out: r.out });
  }
  const anyCut = perVp.reduce((a, p) => a.concat(p.cut), []);
  chk('T2', '每一条提示在 320/360/390 三档都必须整句读得完（墨迹不越提示条、不越 .app、不许 nowrap）',
    perVp.every((p) => p.total === sent.length) && !anyCut.length,
    anyCut.length ? anyCut.slice(0, 4).map((x) => '「' + x.t.slice(0, 16) + '」丢 ' + Math.max(x.cutR, x.cutB) + 'px ws=' + x.ws).join(' | ')
      : sent.length + ' 句 × 3 档全读得完 · 最多折 ' + Math.max(...perVp.map((p) => p.lines)) + ' 行 · 最长那句 ' + longest.length + ' 字「' + longest.slice(0, 18) + '…」');

  /* ---- T3 时长必须随字数走（钩真的 setTimeout，不信包装） ---- */
  const CONST = JSON.parse(await ev("(function(){return JSON.stringify({min:TOAST_MS_MIN,per:TOAST_MS_PER_CHAR,max:TOAST_MS_MAX});})()", '读时长常量')) || {};
  const probeSent = ['', '已静音', '已换上「晚霞海岸」', '今天最多 2 小时，明天再来', '留下那份副本读不出来了，请改用存档码恢复', longest].filter(Boolean);
  const dur = JSON.parse(await ev("(function(){var t=document.getElementById('toast');var got=[];" +
    "var o=window.setTimeout,oc=window.clearTimeout;var live={};window.clearTimeout=function(id){if(live[id]){got.push('clear'+live[id]);delete live[id];}return oc.apply(window,arguments);};" +
    "window.setTimeout=function(f,ms){var id=o.apply(window,arguments);got.push({ms:ms});return id;};" +
    "try{" + probeSent.map((s) => "toast(" + JSON.stringify(s) + ");").join('') + "}" +
    "finally{window.setTimeout=o;window.clearTimeout=oc;}" +
    "return JSON.stringify({got:got,min:TOAST_MS_MIN,per:TOAST_MS_PER_CHAR,max:TOAST_MS_MAX});})()", '抓时长')) || {};
  const msList = (dur.got || []).filter((x) => x && x.ms != null).map((x) => x.ms);
  const want = probeSent.map((s) => Math.min(CONST.max, Math.max(CONST.min, Math.round(s.length * CONST.per))));
  const durBad = probeSent.map((s, i) => [s, msList[i], want[i]]).filter(([, a, b]) => a !== b);
  chk('T3', '停留时长必须等于「按字数算出来的那个数」（每字 ' + CONST.per + 'ms，地板 ' + CONST.min + 'ms，上限 ' + CONST.max + 'ms）',
    !!CONST.min && !!CONST.per && !!CONST.max && msList.length === probeSent.length && !durBad.length &&
      msList[msList.length - 1] > msList[1],
    durBad.length ? durBad.map(([s, a, b]) => '「' + s.slice(0, 10) + '」实际 ' + a + 'ms（应 ' + b + '）').join(' | ')
      : probeSent.map((s, i) => s.length + '字→' + msList[i] + 'ms').join(' · ') + ' · 最长那句比 3 字那句多 ' + (msList[msList.length - 1] - msList[1]) + 'ms');

  /* ---- T4 时长上下限：短不许低于地板、长不许赖屏 ---- */
  const loBad = msList.filter((x) => x < CONST.min);
  const hiBad = msList.filter((x) => x > CONST.max);
  chk('T4', '任何一句都不得短于 ' + CONST.min + 'ms、长于 ' + CONST.max + 'ms（短句要看得见，长句不许赖着不走）',
    !loBad.length && !hiBad.length && Math.max(...msList) - Math.min(...msList) >= 1000,
    '实测最短 ' + Math.min(...msList) + 'ms · 最长 ' + Math.max(...msList) + 'ms · 差 ' + (Math.max(...msList) - Math.min(...msList)) + 'ms · 越界 ' + (loBad.length + hiBad.length) + ' 条 · 改前一律 1800ms');

  /* ---- T5 连发两句：前一句的定时器必须被收掉，屏上只剩新句 ---- */
  const seq = JSON.parse(await ev("(function(){var t=document.getElementById('toast');var cleared=0,active=[];" +
    "var o=window.setTimeout,oc=window.clearTimeout;var mine=new Set();" +
    "window.setTimeout=function(f,ms){var id=o.apply(window,arguments);mine.add(id);return id;};" +
    "window.clearTimeout=function(id){if(mine.has(id)){cleared++;mine.delete(id);}return oc.apply(window,arguments);};" +
    "toast('第一句短');var before=t.textContent;toast('第二句更长一些一些一些');var after=t.textContent;" +
    "window.setTimeout=o;window.clearTimeout=oc;" +
    "return JSON.stringify({cleared:cleared,before:before,after:after,show:t.classList.contains('show'),lines:document.querySelectorAll('#toast').length});})()", '连发两句')) || {};
  chk('T5', '连发两句不许叠条：前一句的隐藏定时器必须被收掉，屏上只剩最后一句',
    seq.cleared >= 1 && seq.before === '第一句短' && seq.after === '第二句更长一些一些一些' && seq.show && seq.lines === 1,
    '收掉旧定时器 ' + seq.cleared + ' 个 · 屏上「' + seq.after + '」· #toast 个数 ' + seq.lines);

  /* ---- T6 到点自己收（带上限轮询，打实际等待毫秒） ---- */
  const t6 = JSON.parse(await ev("(async function(){var t=document.getElementById('toast');" +
    "var sl=window.setTimeout;var ms=null;window.setTimeout=function(f,m){ms=m;return sl.apply(window,arguments);};" +
    "toast(" + JSON.stringify(longest) + ");window.setTimeout=sl;" +
    "var want=ms||0;var t0=Date.now();var waited=-1;" +
    "while(Date.now()-t0<want+4000){ if(!t.classList.contains('show')){waited=Date.now()-t0;break;} await new Promise(function(r){sl(r,60);}); }" +
    "return JSON.stringify({want:want,waited:waited,show:t.classList.contains('show')});})()", '等收条')) || {};
  chk('T6', '提示条必须到点自己收掉（不许永久挂在屏上），实际收条时间与承诺值对得上',
    t6.want >= CONST.min && t6.waited > 0 && t6.waited <= t6.want + 500 && !t6.show,
    '承诺 ' + t6.want + 'ms · 实测 ' + t6.waited + 'ms 后收掉（轮询上限 4s）· 现在还在屏上=' + (t6.show ? '是' : '否'));

  /* ---- T7 位置纪律 ---- */
  const offAll = [];
  perVp.forEach((p) => p.out.forEach((x) => { if (!x.inApp || x.overBar || x.edge < 4 || !x.bv || x.bxOut > 0.5) offAll.push(p.vw + '「' + x.t.slice(0, 10) + '」' + (!x.inApp ? '出.app ' : '') + (x.bxOut > 0.5 ? '药丸出屏' + x.bxOut + 'px ' : '') + (x.overBar ? '压顶栏 ' : '') + (x.edge < 4 ? '贴边' + x.edge : '') + ' [墨迹top' + x.it + ' bot' + x.ib + ' 顶栏bot' + x.bb + (x.bv?'':'(不可见)') + ' app左' + x.al + '右' + x.ar + '底' + x.ab + ' 盒宽' + x.bw + '高' + x.bh + ']'); }));
  chk('T7', '提示条那颗药丸必须整块待在 .app 内、不压顶栏、左右各留 ≥4px（三档全量）',
    !offAll.length && perVp.every((p) => p.ws !== 'nowrap' && p.out.length && p.out.every((x) => x.bv)),
    offAll.length ? offAll.slice(0, 4).join(' | ') : '三档 ' + (perVp[0].total) + ' 句：墨迹与药丸盒全部落在 .app 内 · 不压顶栏 · 最小离边 ' +
      Math.min(...perVp.map((p) => Math.min(...p.out.map((x) => x.edge)))) + 'px · 药丸最多出屏 ' +
      Math.max(...perVp.map((p) => Math.max(...p.out.map((x) => x.bxOut)))) + 'px · 最宽药丸 ' +
      perVp.map((p) => p.vw + '档' + Math.max(...p.out.map((x) => x.bw)) + 'px').join('/') + ' · max-width=' + perVp[0].mw);

  /* ---- T8 提示条不许整块盖住可点件（三屏 × 最长三句 × 320 档） ---- */
  await send('Emulation.setDeviceMetricsOverride', { width: 320, height: 568, deviceScaleFactor: 1, mobile: true }, '视口 320');
  const cover = JSON.parse(await ev("(function(){var t=document.getElementById('toast');" +
    "var msgs=" + JSON.stringify(JSON.stringify(top5.slice(0, 3))) + ";msgs=JSON.parse(msgs);" +
    "var screens=[['math',function(){go('home');renderHome();launchGame('math')}],['story',function(){go('home');renderHome();launchGame('story')}],['home',function(){go('home');renderHome()}]];" +
    "var res=[];screens.forEach(function(sc){try{sc[1]();}catch(e){res.push({sc:sc[0],err:String(e.message||e)});return;}" +
    "msgs.forEach(function(m){t.textContent=m;t.classList.add('show');var tr=t.getBoundingClientRect();var best=0,who='';" +
    "var els=document.querySelectorAll('button,.opt,.m-btn,.key,[data-action],.learn-card,.today-chip,.game-card');" +
    "for(var i=0;i<els.length;i++){var e=els[i];var r=e.getBoundingClientRect();if(r.width<=0||r.height<=0)continue;" +
    "var ox=Math.max(0,Math.min(r.right,tr.right)-Math.max(r.left,tr.left));var oy=Math.max(0,Math.min(r.bottom,tr.bottom)-Math.max(r.top,tr.top));" +
    "if(ox<=0||oy<=0)continue;var f=(ox*oy)/(r.width*r.height);if(f>best){best=f;who=(e.id||e.className||e.tagName)+'';}}" +
    "t.classList.remove('show');res.push({sc:sc[0],len:m.length,pct:Math.round(best*100),who:who.slice(0,20)});});});" +
    "t.textContent='';return JSON.stringify(res);})()", '量压键')) || [];
  const covBad = cover.filter((x) => x.err || x.pct >= 50);
  chk('T8', '提示条折行后不许整块盖住任何可点件（重叠面积必须 <50%）',
    cover.length === 9 && !covBad.length,
    covBad.length ? covBad.map((x) => x.err ? x.sc + ' 抛错 ' + x.err : x.sc + ' ' + x.pct + '%（' + x.who + '）').join(' | ')
      : '3 屏 × 3 句最大重叠 ' + Math.max(...cover.map((x) => x.pct)) + '%（' + (cover.find((x) => x.pct === Math.max(...cover.map((y) => y.pct))) || {}).who + '）· 全部 <50%');

  /* ---- T9 判据自证：把 nowrap+ellipsis 注回去，T2 那条必须抓到 ---- */
  await send('Emulation.setDeviceMetricsOverride', { width: 320, height: 568, deviceScaleFactor: 1, mobile: true }, '视口 320 注入');
  await ev("(function(){var s=document.createElement('style');s.id='__forcetoast';" +
    "s.textContent='#toast{white-space:nowrap!important;max-width:88%!important;overflow:hidden!important;text-overflow:ellipsis!important;width:auto!important;line-height:normal!important}';" +
    "document.head.appendChild(s);return 1;})()", '注入旧写法');
  const inj = JSON.parse(await ev(measureAll(sent), '注入后量') || '{"out":[]}');
  const injCut = inj.out.filter((x) => x.ws === 'nowrap');
  const injInk = inj.out.filter((x) => x.cutR > 1 || x.cutB > 1);
  const injSw = inj.out.filter((x) => x.dsw > 1);
  const removed = await ev("(function(){var s=document.getElementById('__forcetoast');if(s)s.remove();return s?'removed':'none';})()", '撤注入');
  const back = JSON.parse(await ev(measureAll(sent), '撤后复量') || '{"out":[]}');
  const backCut = back.out.filter((x) => x.cutR > 1 || x.cutB > 1);
  chk('T9', '自证 T2 不是摆设：把 nowrap+ellipsis 注回提示条，必须当场抓到吃尾；撤掉注入后必须回到 0 条',
    injInk.length >= 1 && injSw.length >= 1 && removed === 'removed' && !backCut.length,
    '注回旧写法：nowrap ' + injCut.length + ' 句 · 墨迹真被裁 ' + injInk.length + ' 句（最狠 ' + Math.max(0, ...injInk.map((x) => x.cutR)) + 'px）· ' +
      'scrollWidth 口径 ' + injSw.length + ' 句（最狠 ' + Math.max(0, ...injSw.map((x) => x.dsw)) + 'px，改前实测 4 句/48px）· 撤掉后 ' + backCut.length + ' 条 · 注入 ' + removed);

  chk('T10', '这一层不许抛脚本错误、每条 CDP 调用都要按时返回', !perr.length && !hangs.length,
    (perr.length ? '异常 ' + perr.slice(0, 2).join(' | ') : '零异常') + ' · 共 ' + mid + ' 次调用' + (hangs.length ? '，卡死 ' + hangs.length + ' 次' : '，全部按时'));
} catch (e) {
  chk('T0', '门自身跑完了（浏览器/导航失败会红在这里）', false, String(e.message || e));
} finally {
  chrome.kill('SIGKILL');
  try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 9, retryDelay: 120 }); } catch (e) {}
}

const bad = rows.filter((r) => !r.ok);
rows.forEach((r) => console.log((r.ok ? '  OK  ' : '  FAIL') + ' ' + r.id.padEnd(3) + ' ' + r.name.padEnd(46) + ' · ' + r.detail));
console.log('\n提示条门：' + rows.length + ' 项，非 success ' + bad.length + ' 个 → ' + (bad.length ? 'FAIL' : 'PASS'));
process.exit(bad.length ? 1 : 0);
