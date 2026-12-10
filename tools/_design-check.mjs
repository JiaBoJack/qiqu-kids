// 第三十一批新增的强制门：家长中心「设计理念」那 9 张卡写给家长的承诺，必须与真机渲染出来的一致
// 判据 27 项（T0–T19，其中触摸那几项按 320x568 / 390x844 / 844x390 三个视口各打一遍）
// 用法：node tools/_design-check.mjs（要 Chromium，路径靠 CHROME_BIN）；全过退出 0，有不过退出 1。
//
// 为什么要这一道（改前读数记在 docs/当前状态.md §3.32）：
//   这 9 张卡是家长中心整屏的家长话术，此前 **二十一道门没有一道看过其中除「第 6 张卡三个数」以外的任何一句**
//   （`_rest-check` U15 只核过家长门那张卡里的 defaults().limitMin / LIMIT_STEP）。本批实测到的四件事：
//   ① 「点击目标最小 53px（在安卓 48dp 建议底线之上）」——CDP 逐屏量真可点元素（关掉入场动画）：
//      竖屏两档实测 **音乐琴键 32/38px、家长页那颗「清空全部进度」87×31px、诗词堂筛选键
//      84/70/61×39px**，全站非例外最小短边 31px；首页「家长中心」入口 108×40 恰好卡在线上。
//      连项目自己在 §1 立的 40px 线都没全过，更别提它自称的 53——53 这个数全站只出现在那一行文案里。
//   ② 为什么 21 道门一道没拦住：`_fit-check` 的触摸断言只量 `#wrap-<游戏>` 里
//      `[data-correct],[data-action],[data-listen],[data-sort],[data-key]` 五种属性，
//      筛选键挂的是 `[data-kind]`，首页/家长页/小铺整体不在它的屏清单里。
//   ③ 「4-5岁：…加入跟弹旋律」是假差异：`renderMusic()` 全文不读 S.age，两档年龄进音乐屏
//      可点元素逐个相同（实测各 13 个）。
//   ④ 「每个指令…可一键重听」是夸大：20 个内容屏里只有 15 个屏内有 `[data-action="replay"]`，
//      音乐和诗词/儿歌/汉字/故事四个列表页只在进入时念一句，屏上没有重听键。
//   ⑤ 还有一条是**写门的过程中自己踩出来的**：可点口径原本只认 `closest('[data-..]')`，而儿歌的
//      逐句点读行是 `<div class="rhyme-line">`（js/rhyme.js:828 `closest('.rhyme-line')`），
//      既没有 data 属性也不是原生 button，整屏 16 行「点哪句从哪句唱」一行都没被量到。补上
//      `closest('.类名')` 这一路之后：竖屏这些行 43/47px（过线），横屏 844x390 只有 34px。
//   本批把横屏那一档写进产品的例外清单（TAP_EXCEPTIONS.readLine），并只赦免横屏——竖屏照常量。
//   另有四处「数字抄在文案里」：分龄那六个数（真值在 adapt()）、语速 .85/.95（散写四遍）、
//   「错两次」的 2（散写四遍）、局数 4-7（散在三个函数里）——本批全部改成从产品真值现算。
//
// 写探针时注意：整段判据塞在 JS 模板字符串里，正则的 \d \s 必须写成 \\d \\s。
// 量之前必须 `__NOANIM()` 关掉入场动画，否则同一批目标会小 6% 左右（与 `_fit-check` 同一个坑）。
// 加调试：DC_SCREENS=1 会多打一行「每屏量到几个可点目标」，用来确认门真的走到了那一屏。
import fs from 'fs';
import path from 'path';
import os from 'os';
import { spawn } from 'child_process';

const ROOT = process.env.APPROOT || path.join(import.meta.dirname, '..');
const CHROME_BIN = process.env.CHROME_BIN || (typeof process.getBuiltinModule === 'function'
  ? ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/chromium-browser',
     '/usr/bin/chromium', '/usr/bin/google-chrome-stable', '/usr/bin/google-chrome', '/snap/bin/chromium'].find((p) => process.getBuiltinModule('fs').existsSync(p))
  : 'chromium') || 'chromium';
const PORT = +(process.env.DPORT || 9356);
const VIEWPORTS = [[320, 568], [390, 844], [844, 390]];
const rows = [];
function chk(id, name, pass, detail) { rows.push({ id, name: name || id, ok: !!pass, detail: String(detail == null ? '' : detail) }); }
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const src = ['core.js', 'sound.js', 'games.js', 'meta.js', 'app.js', 'home.js', 'ui.js', 'story.js', 'poem.js', 'rhyme.js', 'hanzi.js', 'art.js']
  .map((f) => read('js/' + f)).join('\n');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// 真可点元素的口径：原生控件 + [role=button] + [onclick] + 出现在 closest('...') 里的 [data-*]
// 与 .类名（全站没有内联 onclick、也没有 querySelectorAll('[data-..]') 后绑事件，点击委托只走 closest）。
// 类名那一路是第三十一批补上的：儿歌的逐句点读行挂的是 `<div class="rhyme-line">`（js/rhyme.js:828
// `closest('.rhyme-line')`），没有 data 属性也不是原生 button，光按 data-* 收口径会漏掉它——
// 实测 844x390 下这些行只有 34px，正是这条线之下最该被看见的一档。
// 按这个口径，纯装饰的进度点 .pip、家长页那 20 行 data-chart 时长条都不会被算成触摸目标。
const clickAttrs = [...new Set([...src.matchAll(/closest\(\s*(['"])([^'"]+)\1/g)]
  .flatMap((m) => [...m[2].matchAll(/\[data-([a-z][a-z-]*)/g)].map((x) => x[1])))].sort();
// 类名那一路要带点：拼选择器时是 ',.'+c（写成 ','+c 会把类名当标签名，静默量不到任何东西——本批踩过）
const clickClasses = [...new Set([...src.matchAll(/closest\(\s*(['"])\.([A-Za-z][A-Za-z0-9_-]*)/g)]
  .map((m) => m[2]))].sort();
// 只赦免横屏的例外：那几条逐句点读的行给出的理由就是「横屏一屏摊开」，竖屏同样这些行必须照常
// 被底线量到（320x568 实测 43px、390x844 实测 47px）——不这么切，这条例外会把竖屏一起买断。
const EXC_LAND_ONLY = ['readLine'];

const boot = `
window.__err=[];
window.addEventListener('error',function(e){window.__err.push(String(e.message||e.error));});
window.__ATTRS=${JSON.stringify(clickAttrs)};
window.__CLASSES=${JSON.stringify(clickClasses)};
window.__EXCLAND=${JSON.stringify(EXC_LAND_ONLY)};
window.__NOANIM=function(){ if(window.__noanimDone) return; window.__noanimDone=1;
  var st=document.createElement('style');
  st.textContent='.screen.active{animation:none!important} *{transition:none!important}';
  (document.head||document.documentElement).appendChild(st); };
window.__TAP=function(){
  var sel='button:not([disabled]),input:not([disabled]),select,textarea,a[href],[role=button],[onclick]';
  (window.__ATTRS||[]).forEach(function(a){ sel+=',[data-'+a+']'; });
  (window.__CLASSES||[]).forEach(function(c){ sel+=',.'+c; });
  var els=document.querySelectorAll(sel), out=[];
  for(var i=0;i<els.length;i++){
    var e=els[i];
    if(e.offsetParent===null && getComputedStyle(e).position!=='fixed') continue;
    var r=e.getBoundingClientRect(); if(r.width<1||r.height<1) continue;
    var cs=getComputedStyle(e);
    if(cs.visibility==='hidden'||cs.opacity==='0'||cs.display==='none'||cs.pointerEvents==='none') continue;
    var w=r.width,h=r.height, key=e.id?'#'+e.id:'';
    if(!key) key=(typeof e.className==='string'&&e.className.trim())?'.'+e.className.trim().split(/\\s+/)[0]:e.tagName.toLowerCase();
    // 原生 checkbox 的手指命中区是包着它的那一行 label，量 label 才是真话
    if(e.tagName.toLowerCase()==='input'){
      var lb=e.id?document.querySelector('label[for="'+e.id+'"]'):e.closest('label');
      if(lb){ var lr=lb.getBoundingClientRect(); if(lr.width>=1&&lr.height>=1){ w=Math.max(w,lr.width); h=Math.max(h,lr.height); key+='+label'; } }
    }
    // 三个例外 id 各自对应哪一路 DOM，由门认（产品只声明有哪几条例外，不决定哪些元素算它）
    var cid=e.closest('.key')?'musicKey':(e.id==='wipeBtn'?'wipeBtn':
      (e.closest('.story-line,.poem-line,.rhyme-line')?'readLine':''));
    var ex='';
    if(cid && typeof TAP_EXCEPTIONS!=='undefined'){
      var off = (window.__EXCLAND||[]).indexOf(cid)>=0 && !window.__LAND;
      if(!off) for(var q=0;q<TAP_EXCEPTIONS.length;q++){ if(TAP_EXCEPTIONS[q].id===cid){ ex=cid; break; } }
    }
    out.push([Math.round(w),Math.round(h),key,ex]);
  }
  return out;
};`;

// 逐屏走一遍：每屏量可点目标 + 数屏内重听键 + 记音乐屏指纹（判「跟弹是否按年龄分档」）
const walkExpr = `(async function(){
  window.__LAND=@@LAND@@;
  function wait(ms){ return new Promise(function(x){ setTimeout(x,ms); }); }
  var screens=[];
  async function snap(name){ window.__NOANIM(); await wait(80);
    var sc=document.querySelector('.screen.active');
    screens.push({name:name, tap:window.__TAP(),
      replay: sc?sc.querySelectorAll('[data-action="replay"]').length:0,
      screen: sc?sc.id:'' });
  }
  async function visit(name, fn){ try{ fn(); await snap(name); }catch(e){ screens.push({name:name+' 抛错', err:String(e.message||e), tap:[], replay:0, screen:''}); } }
  await visit('start', function(){ go('start'); });
  await visit('home', function(){ go('home'); renderHome(); });
  var ids=GAME_IDS.slice();
  for(var i=0;i<ids.length;i++){
    var id=ids[i];
    await visit('G:'+id, function(){ go('home'); renderHome(); launchGame(id); });
  }
  await visit('story读', function(){ go('home'); renderHome(); launchGame('story'); var el=document.querySelector('[data-story]'); if(!el) throw new Error('列表里没有可点的故事'); el.click(); });
  await visit('poem读', function(){ go('home'); renderHome(); launchGame('poem'); var el=document.querySelector('[data-poem]'); if(!el) throw new Error('列表里没有可点的诗'); el.click(); });
  await visit('rhyme读', function(){ go('home'); renderHome(); launchGame('rhyme'); var el=document.querySelector('[data-rhyme]'); if(!el) throw new Error('列表里没有可点的儿歌'); el.click(); });
  await visit('hanzi读', function(){ go('home'); renderHome(); launchGame('hanzi'); var el=document.querySelector('[data-hanzi]'); if(!el) throw new Error('列表里没有可点的字'); el.click(); });
  await visit('parent', function(){ go('parent'); renderParent(); });
  var pText=(document.getElementById('wrap-parent')||{}).textContent||'';
  await visit('stickers', function(){ go('stickers'); });
  var tabs=['theme','frame','decor','pattern'];
  for(var t=0;t<tabs.length;t++){
    var tb=tabs[t];
    await visit('shop:'+tb, function(){ go('shop'); renderShop(tb); });
  }
  // 音乐屏两档年龄逐个比：只有屏内可点目标的 id/class 序列相同，才说明它真的不分年龄档
  function musicKeys(){ window.__NOANIM(); go('home'); renderHome(); launchGame('music');
    return window.__TAP().map(function(x){ return x[2]+'@'+x[0]+'x'+x[1]; }).join('|'); }
  var origAge=S.age, smallFp='', bigFp='';
  try{ S.age='small'; smallFp=musicKeys(); S.age='big'; bigFp=musicKeys(); }catch(e){ smallFp='ERR '+e.message; }
  S.age=origAge; try{ save(); }catch(e){}
  return { screens:screens, musicSmall:smallFp, musicBig:bigFp,
    design:(typeof DESIGN!=='undefined'?DESIGN.map(function(d){ return {t:d.t,p:d.p}; }):null),
    truth:{ floor:typeof TAP_FLOOR!=='undefined'?TAP_FLOOR:null,
      except:(typeof TAP_EXCEPTIONS!=='undefined'?TAP_EXCEPTIONS.map(function(x){return x.id;}):null),
      exceptNames:(typeof TAP_EXCEPTIONS!=='undefined'?TAP_EXCEPTIONS.map(function(x){return x.name+'|'+x.why;}):null),
      hint:typeof HINT_AFTER!=='undefined'?HINT_AFTER:null,
      rate:(typeof TTS_RATE!=='undefined'?[TTS_RATE.small,TTS_RATE.big]:null),
      replayList:(typeof REPLAY_SCREENS!=='undefined'?REPLAY_SCREENS.slice():null),
      ids:(typeof GAME_IDS!=='undefined'?GAME_IDS.slice():null),
      quiz:(typeof quizSpan==='function'?quizSpan():null), feed:(typeof feedSpan==='function'?feedSpan():null),
      puzzle:(typeof spanOf==='function'&&typeof puzzleTotal==='function')?spanOf(['small','big'].map(puzzleTotal)):null,
      spanSmall:(typeof adaptSpan==='function'?['opts','countMax','shapePool'].map(function(f){return adaptSpan('small',f);}):null),
      spanBig:(typeof adaptSpan==='function'?['opts','countMax','shapePool'].map(function(f){return adaptSpan('big',f);}):null),
      limitMin:(typeof defaults==='function'?defaults().limitMin:null), step:(typeof LIMIT_STEP!=='undefined'?LIMIT_STEP:null),
      groups:(typeof GROUPS!=='undefined'?GROUPS.map(function(g){ return [g[0], g[1].slice()]; }):null),
      grid:(typeof puzzleGridSet==='function'?puzzleGridSet():null) },
    parentText:pText, err:(window.__err||[]).slice(),
    gameNames:(typeof GAMES!=='undefined'?GAMES.map(function(g){return g.id+'='+g.name;}):null) };
})()`;

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'qiqu-design-'));
const chrome = spawn(CHROME_BIN, ['--headless=new', '--disable-gpu', '--no-sandbox', '--mute-audio',
  '--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required',
  '--remote-debugging-port=' + PORT, '--window-size=' + VIEWPORTS[0][0] + ',' + VIEWPORTS[0][1],
  '--user-data-dir=' + profile, 'about:blank'], { stdio: 'ignore' });

let fatal = '', perVp = [];
try {
  let ws = null;
  for (let i = 0; i < 160 && !ws; i++) {
    try {
      const j = await (await fetch('http://127.0.0.1:' + PORT + '/json/list')).json();
      const t = j.find((x) => x.type === 'page' && x.webSocketDebuggerUrl);
      if (t) ws = t.webSocketDebuggerUrl;
    } catch (e) {}
    if (!ws) await sleep(250);
  }
  if (!ws) throw new Error('连不上 Chrome');
  const sock = new WebSocket(ws);
  await new Promise((res, rej) => { sock.onopen = res; sock.onerror = rej; });
  let mid = 0; const pend = new Map();
  sock.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } };
  const send = (method, params) => new Promise((res) => { const id = ++mid; pend.set(id, res); sock.send(JSON.stringify({ id, method, params: params || {} })); });
  await send('Runtime.enable'); await send('Page.enable');
  await send('Page.addScriptToEvaluateOnNewDocument', { source: boot });
  await send('Page.navigate', { url: 'file:///' + path.join(ROOT, 'index.html').replace(/\\/g, '/') });
  let ready = false;
  for (let i = 0; i < 200 && !ready; i++) {
    const r = await send('Runtime.evaluate', { expression: "(typeof launchGame==='function' && typeof renderParent==='function' && document.readyState==='complete') ? 'y':'n'", returnByValue: true });
    ready = r.result && r.result.result && r.result.result.value === 'y';
    if (!ready) await sleep(200);
  }
  if (!ready) throw new Error('页面没就绪');
  for (const [w, h] of VIEWPORTS) {
    const land = w > h ? 1 : 0;
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: true });
    const r = await send('Runtime.evaluate', { expression: walkExpr.replace('@@LAND@@', String(land)), awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(w + 'x' + h + ' 页内异常：' + JSON.stringify(r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text).slice(0, 300));
    const v = r.result && r.result.result && r.result.result.value;
    if (!v) throw new Error(w + 'x' + h + ' 没拿到结果');
    perVp.push({ vp: w + 'x' + h, land, ...v });
  }
} catch (e) {
  fatal = e.message;
} finally {
  try { chrome.kill(); } catch (e) {}
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) {}
}

const P = perVp[0] || {};
const truth = P.truth || {};
const design = P.design || [];
const card = (kw) => design.find((d) => (d.t || '').indexOf(kw) >= 0) || { t: '(没找到这张卡)', p: '' };

/* ===== T0 门自己得先真的走到了那么多屏，否则后面全是空转 ===== */
const expectScreens = 2 + (truth.ids ? truth.ids.length : 0) + 4 + 2 + 4;
perVp.forEach((v) => {
  const thrown = v.screens.filter((s) => s.err);
  chk('T0', v.vp + ' 走屏数与抛错数', v.screens.length >= expectScreens && thrown.length === 0,
    '走到 ' + v.screens.length + ' 屏（应 ≥' + expectScreens + '）· 抛错 ' + thrown.length + ' 个' +
    (thrown.length ? '：' + thrown.map((s) => s.name + ' ' + s.err).join(' / ').slice(0, 160) : ''));
});

/* ===== T1/T2/T3 触摸目标：底线、例外清单、例外是否名副其实 ===== */
const FLOOR = truth.floor;
const EXC = truth.except || [];
perVp.forEach((v) => {
  const bad = [], excSeen = new Map();
  v.screens.forEach((s) => (s.tap || []).forEach(([w, h, key, ex]) => {
    const short = Math.min(w, h);
    if (ex) { const p = excSeen.get(ex) || { n: 0, min: 1e9, key }; excSeen.set(ex, { n: p.n + 1, min: Math.min(p.min, short), key }); return; }
    if (short < (FLOOR || 0)) bad.push(s.name + ' ' + key + ' ' + w + 'x' + h + '=' + short);
  }));
  const shorts = [];
  v.screens.forEach((s) => (s.tap || []).forEach(([w, h, key, ex]) => { if (!ex) shorts.push(Math.min(w, h)); }));
  chk('T1', v.vp + ' 可点目标短边 ≥' + FLOOR + 'px', !!FLOOR && bad.length === 0,
    '非例外可点目标 ' + shorts.length + ' 个 · 实测最小短边 ' + (shorts.length ? Math.min(...shorts) : '-') +
    'px · 越线 ' + bad.length + ' 个' + (bad.length ? '：' + bad.slice(0, 4).join(' / ') : ''));
  v.excSeen = excSeen;
  const on = EXC.filter((id) => !EXC_LAND_ONLY.includes(id) || v.land);
  chk('T2', v.vp + (v.land ? '(横屏)' : '(竖屏)') + ' 本档该赦免的例外都真的量到了',
    on.length > 0 && on.every((id) => excSeen.has(id)) && [...excSeen.keys()].every((id) => EXC.includes(id)),
    '赦免 ' + on.map((id) => { const e = excSeen.get(id); return id + (e ? '=' + e.min + 'px×' + e.n + '个' : '=没量到'); }).join(' ') +
    ' · 只赦横屏的 ' + EXC.filter((id) => EXC_LAND_ONLY.includes(id)).map((id) => id + (v.land ? '' : '=本档照常被量')).join(' '));
});
chk('T2b', '每条例外至少在一档视口里真的低于底线（清单不许空转）',
  EXC.length > 0 && EXC.every((id) => perVp.some((v) => v.excSeen && v.excSeen.has(id) && v.excSeen.get(id).min < (FLOOR || 0))),
  EXC.map((id) => id + '=' + perVp.map((v) => { const e = v.excSeen && v.excSeen.get(id); return v.vp + ':' + (e ? e.min : '-'); }).join(' ')).join(' · '));
chk('T3', '例外只有产品清单声明的那三条', EXC.length === 3 && EXC.join(',') === 'musicKey,wipeBtn,readLine',
  'TAP_EXCEPTIONS = ' + JSON.stringify(EXC) + ' · ' + (truth.exceptNames || []).join(' / ').slice(0, 160));

/* ===== T4 卡 3 那句话写的数字 == TAP_FLOOR，且不许再写 53 / 不许冒充 48dp ===== */
const c3 = card('大目标');
const m4 = c3.p.match(/不小于\s*(\d+)\s*px/g) || [];
chk('T4', '卡「大目标」写的底线就是产品常量',
  m4.length === 1 && +m4[0].match(/\d+/)[0] === FLOOR && !/(53|48dp)/.test(c3.p) &&
  (truth.exceptNames || []).every((x) => c3.p.indexOf(x.split('|')[0]) >= 0),
  '屏上「' + (m4[0] || '没写到几 px') + '」· 常量 TAP_FLOOR=' + FLOOR + ' · 53/48dp 残留 ' + ((c3.p.match(/53|48dp/g) || []).length) + ' 处');
const mHint = c3.p.match(/错\s*(\d+)\s*次/);
chk('T5', '卡「大目标」的「错几次提示」== HINT_AFTER', !!mHint && +mHint[1] === truth.hint,
  '屏上「' + (mHint ? mHint[0] : '没写到') + '」· 常量 HINT_AFTER=' + truth.hint);
const gamesHint = (read('js/games.js').match(/Round\.attempts\s*>=\s*HINT_AFTER/g) || []).length;
const gamesLit = (read('js/games.js').match(/Round\.attempts\s*>=\s*\d/g) || []).length;
chk('T6', 'HINT_AFTER 真的接管了那几处提示代码', gamesHint >= 2 && gamesLit === 0,
  '引常量 ' + gamesHint + ' 处 · 仍写死数字 ' + gamesLit + ' 处');

/* ===== T7 卡 1 那六个分龄数字必须逐一对上 adapt() 真值 ===== */
const c1 = card('分龄');
const sp = truth.spanSmall || [], bp = truth.spanBig || [];
const smallSeg = c1.p.split('；')[0] || '', bigSeg = c1.p.split('；')[1] || '';
const nums = (seg) => (seg.match(/\d+-\d+|\d+/g) || []);
chk('T7', '卡「分龄」2-3 岁那三个区间 == adaptSpan 真值',
  ['opts', 'countMax', 'shapePool'].every((f, i) => smallSeg.indexOf(sp[i]) >= 0) && sp.length === 3,
  '真值 ' + sp.join(' / ') + ' · 屏上 ' + nums(smallSeg).join(' '));
chk('T8', '卡「分龄」4-5 岁那三个区间 == adaptSpan 真值',
  bp.every((x) => bigSeg.indexOf(x) >= 0) && bp.length === 3, '真值 ' + bp.join(' / ') + ' · 屏上 ' + nums(bigSeg).join(' '));
const rateTxt = (truth.rate || []).map((x) => String(x)).join(' , ');
chk('T9', '卡「分龄」的语速数字 == TTS_RATE，且源码不再散写那四个数',
  (truth.rate || []).every((x) => c1.p.indexOf(String(x)) >= 0) &&
  (read('js/sound.js').match(/\?\s*\.?0?\.85\s*:\s*\.?0?\.95/g) || []).length === 0,
  '屏上语速 ' + rateTxt + ' · sound.js 残留散写 ' + (read('js/sound.js').match(/\?\s*\.?0?\.85\s*:\s*\.?0?\.95/g) || []).length + ' 处');

/* ===== T10 音乐屏真不分年龄档，卡 1 也不许再把它写成某档专属 ===== */
const sameMusic = P.musicSmall && P.musicSmall === P.musicBig && !/^ERR/.test(P.musicSmall || '');
chk('T10', '音乐屏两档年龄的可点目标逐个相同（跟弹不是某档专属）', sameMusic,
  'small ' + (P.musicSmall || '').split('|').length + ' 个 / big ' + (P.musicBig || '').split('|').length +
  ' 个 · 指纹' + (sameMusic ? '相同' : '不同：' + String(P.musicSmall).slice(0, 70) + ' vs ' + String(P.musicBig).slice(0, 70)));
chk('T11', '卡「分龄」不再把跟弹写成某档专属，并写明不分年龄',
  !/[24]-\d岁[^。]*跟弹/.test(c1.p.replace(/音乐琴键不分年龄档[^。]*。?/, '')) && c1.p.indexOf('不分年龄') >= 0,
  '跟弹出现在分档句子里 ' + (/[24]-\d岁[^。]*跟弹/.test(c1.p.replace(/音乐琴键不分年龄档[^。]*。?/, '')) ? '是' : '否') + ' · 写明不分年龄 ' + (c1.p.indexOf('不分年龄') >= 0 ? '是' : '否'));

/* ===== T12 卡 2 的重听覆盖率数字 == 逐屏实测 ===== */
const v0 = perVp[perVp.length - 1] || P;
const ids = truth.ids || [];
const measured = ids.filter((id) => { const s = v0.screens.find((x) => x.name === 'G:' + id); return s && s.replay > 0; }).map((id) => id);
const declared = truth.replayList || [];
const c2 = card('语音优先');
const mr = c2.p.match(/(\d+)\s*\/\s*(\d+)\s*个内容屏/);
chk('T12', '卡「语音优先」的重听覆盖率数字 == 逐屏实测',
  !!mr && +mr[1] === measured.length && +mr[2] === ids.length && measured.join(',') === declared.join(','),
  '屏上「' + (mr ? mr[0] : '没写到') + '」· 实测有重听键 ' + measured.length + ' 屏 · REPLAY_SCREENS ' + declared.length + ' 条 ' +
  (measured.join(',') === declared.join(',') ? '一致' : '不符：多 ' + declared.filter((x) => measured.indexOf(x) < 0).join(',') + ' 少 ' + measured.filter((x) => declared.indexOf(x) < 0).join(',')));
chk('T13', '卡「语音优先」必须写明没覆盖的那几屏', /没有重听键|屏上没有重听/.test(c2.p) && /音乐/.test(c2.p),
  '写明缺口 ' + (/没有重听键/.test(c2.p) ? '是' : '否') + ' · 点名音乐 ' + (/音乐/.test(c2.p) ? '是' : '否'));

/* ===== T14 卡 4 的六个玩法名 + 「按能力分组」真在家长屏上 ===== */
const names = Object.fromEntries((P.gameNames || []).map((x) => x.split('=')));
const c4 = card('六种新玩法');
const named = ['找影子', '看仔细', '排排队', '听指令', '喂一喂', '拼一拼'];
const nameOk = named.every((n) => c4.p.indexOf(n) >= 0 && Object.values(names).indexOf(n) >= 0);
const CN = { 一:1, 二:2, 三:3, 四:4, 五:5, 六:6, 七:7, 八:8, 九:9, 十:10 };
const cntRaw = (c4.t.match(/([0-9一二三四五六七八九十])种/) || [])[1];
const cnt = cntRaw == null ? null : (CN[cntRaw] != null ? CN[cntRaw] : +cntRaw);
const groups = truth.groups || [];
const grpOk = groups.length >= 2 && groups.every((g) => (P.parentText || '').indexOf(g[0]) >= 0);
// 分组表必须一个游戏不多一个不少，且每组都得真的印在家长屏上
const flat = groups.flatMap((g) => g[1]);
const coverOk = ids.length > 0 && flat.slice().sort().join(',') === ids.slice().sort().join(',');
const gridTxt = (truth.grid || []).map((n) => n + '×' + n);
const gridOk = gridTxt.length >= 2 && gridTxt.every((x) => c4.p.indexOf(x) >= 0);
chk('T14', '卡「六种新玩法」的名目数、六个玩法名、按能力分组、拼图格子都对得上真值',
  !!cnt && cnt === named.length && nameOk && grpOk && coverOk && gridOk,
  '卡标题写 ' + (cntRaw || '?') + ' 种=' + cnt + ' · 点名 ' + named.filter((n) => c4.p.indexOf(n) >= 0).length + '/' + named.length +
  ' 个能对上 GAMES 表 · 能力分组 ' + groups.length + ' 组 [' + groups.map((g) => g[0]).join(',') + '] 上屏' +
  (grpOk ? '全' : '有缺') + ' · 覆盖游戏 ' + flat.length + '/' + ids.length + (coverOk ? '不重不漏' : '有出入') +
  ' · 拼图格子真值 ' + gridTxt.join('/') + (gridOk ? ' 已写明' : ' 屏上没写全'));

/* ===== T15 卡 5 的局数区间 == quizSpan/feedSpan/puzzleTotal 真值 ===== */
const c5 = card('即时正向反馈');
chk('T15', '卡「即时正向反馈」三处局数区间 == 产品真值',
  [truth.quiz, truth.feed, truth.puzzle].every((x) => x && c5.p.indexOf(x) >= 0),
  '真值 选择题 ' + truth.quiz + ' / 喂一喂 ' + truth.feed + ' / 拼一拼 ' + truth.puzzle + ' · 屏上区间 ' +
  (c5.p.match(/\d+-\d+/g) || []).join(' '));

/* ===== T16 卡 7「无外链」：屏上没有可跳出的链接，源码没有开新窗口的口 ===== */
const openers = (src.match(/window\.open\s*\(/g) || []).length + (src.match(/target=("|')_blank/g) || []).length;
const hrefs = (read('index.html').match(/<a\s+[^>]*href=("|')https?:/gi) || []).length;
chk('T16', '卡「无外链」成立：无 <a href=http> 且无 window.open/target=_blank', openers === 0 && hrefs === 0,
  '源码 window.open/target=_blank ' + openers + ' 处 · index.html 外链 ' + hrefs + ' 处');

/* ===== T17 9 张卡全部真渲染到家长屏上（话术不许写了不上屏） ===== */
const notShown = design.filter((d) => (P.parentText || '').indexOf(d.t) < 0);
chk('T17', '9 张卡全部出现在家长中心屏上', design.length === 9 && notShown.length === 0,
  'DESIGN ' + design.length + ' 张 · 未上屏 ' + notShown.length + ' 张' + (notShown.length ? '：' + notShown.map((d) => d.t).join('/') : ''));

/* ===== T18 家长屏话术里不许留旧谎（53px / 加入跟弹旋律 / 可一键重听） ===== */
chk('T18', '家长屏整屏文本不再出现本批改掉的那三句原话',
  (P.parentText || '').indexOf('53px') < 0 && (P.parentText || '').indexOf('加入跟弹旋律') < 0 &&
  (P.parentText || '').indexOf('可一键重听') < 0,
  '53px ' + ((P.parentText || '').indexOf('53px') >= 0 ? '在' : '不在') + ' · 跟弹旋律 ' +
  ((P.parentText || '').indexOf('加入跟弹旋律') >= 0 ? '在' : '不在') + ' · 可一键重听 ' +
  ((P.parentText || '').indexOf('可一键重听') >= 0 ? '在' : '不在'));

/* ===== T19 全程零脚本错误 ===== */
chk('T19', '全程零脚本错误', !!perVp.length && (P.err || []).length === 0 && !fatal,
  fatal ? '门外异常：' + fatal.slice(0, 160) : perVp.map((v) => v.vp + ' 走查完成').join(' · '));

/* ===== 输出 ===== */
console.log('口径：真可点 = 原生控件 + [role=button] + [onclick] + closest() 里出现过的 [data-*] 与 .类名（本批源码抓到 ' + clickAttrs.length + ' 个属性 + ' + clickClasses.length + ' 个类名：' + clickClasses.join(',') + '）· 视口 ' + VIEWPORTS.map((v) => v[0] + 'x' + v[1]).join('/'));
perVp.forEach((v) => {
  const all = [];
  const ex = new Map();
  v.screens.forEach((s) => (s.tap || []).forEach(([w, h, key, exId]) => {
    if (exId) { const k = exId + ' ' + s.name + ' ' + key; const p = ex.get(k) || { n: 0, min: 1e9 }; ex.set(k, { n: p.n + 1, min: Math.min(p.min, Math.min(w, h)) }); return; }
    all.push(Math.min(w, h));
  }));
  console.log(v.vp + '：走屏 ' + v.screens.length + ' · 非例外可点目标 ' + all.length + ' 个 · 最小短边 ' +
    (all.length ? Math.min(...all) : '-') + 'px · 底线 TAP_FLOOR=' + (v.truth && v.truth.floor) +
    (ex.size ? ' · 赦免 ' + [...ex].map(([k, x]) => k + '×' + x.n + '(最小' + x.min + ')').join(' ') : ''));
});
if (process.env.DC_SCREENS) perVp.forEach((v) => console.log('SCREENS ' + v.vp + '：' +
  v.screens.map((s) => s.name + '#' + s.screen + '×' + (s.tap || []).length).join(' ')));
if (fatal) console.log('异常：' + fatal.slice(0, 400));
const bad = rows.filter((x) => !x.ok);
rows.forEach((x) => console.log((x.ok ? 'OK  ' : 'FAIL') + ' ' + x.id + ' ' + x.name + '：' + x.detail));
console.log('设计理念门：' + rows.length + ' 项，非 success ' + bad.length + ' 个' + (bad.length ? '：' + bad.map((x) => x.id).join(' | ') : '') + ' → ' + (bad.length ? 'FAIL' : 'PASS'));
process.exit(bad.length ? 1 : 0);
