// 用法：node tools/_baseline-check.mjs（纯静态扫描，不需要浏览器）
// 兼容基线体检：这个仓库没有构建步骤，js/ 里的源码就是手机上真正跑的东西，CI 用的是最新版 Chrome，
// 所以「新语法把老手机弄白屏」这件事现有门一条都看不见——一个 .at() 或一行没兜底的 100dvh
// 就足以让 2021 年以前的手机打不开乐园，而且只在用户那边坏。
// 支持的最低版本（2026-12-09 定，写进 README）：**Chrome/WebView 85 · Safari/iOS 14.1**（2021 年上半年）。
// 依据是 CSS：flex 容器上的 gap 要 Chrome 84 / Safari 14.1，全站 195 处 gap，这是真正的硬门槛；
// 100dvh 要 Chrome 108 / Safari 15.4，已经全部补了 100vh 兜底，所以它只影响地址栏收起时的观感。
// 判据：
//   1) js/*.js 与 sw.js 里出现「比基线更新的语法或 API」→ FAIL（表见 RULES，两个引擎取更高的那个）
//   2) css/app.css 里用了 dvh/dvw 却没在同一条规则里先写一条非 dvh 的兜底 → FAIL
//   3) CSS 现代特性只做 INFO 统计（数量 + 需要的最低引擎），不判定：这些老引擎是「忽略该行」，不会塌
//   4) 每条判据都带一段「必须命中」的样本自我证伪，正则写坏了这门会立刻变红，不会假装绿
//   5) 确实是「带检测 / 带兜底」的合法越界写法，可以在那一行写「基线豁免：理由」放行；
//      但它必须出现在输出的「豁免项」里、理由少于 6 个字就算问题——放行是让它变可见，不是把它藏起来
//   6) 豁免开关自己也要证伪：不带标记必须报、带标记必须不报，两边各验一次；
//      否则开关哪天悄悄失效，后面真越界的写法也会被静默放过
import fs from 'fs';
import path from 'path';

const ROOT = path.join(import.meta.dirname, '..');
const FLOOR = { chrome: 85, safari: 14.1 };

// chrome / safari = 该特性最早稳定支持的引擎版本；任一超出基线就拦
const RULES = [
  { name:'可选链 ?.',        re:/\?\.[A-Za-z_$[(]/,            chrome:80,  safari:13.1, demo:'a?.b' },
  { name:'空值合并 ??',       re:/\?\?[^=]/,                    chrome:80,  safari:13.1, demo:'a ?? b' },
  { name:'逻辑赋值 ||= &&= ??=', re:/(\|\||&&|\?\?)=/,          chrome:85,  safari:14,   demo:'a ||= b' },
  { name:'数值分隔符 1_000',   re:/[0-9]_[0-9]/,                chrome:75,  safari:13,   demo:'const n = 1_000;' },
  { name:'public 类字段',     re:/\bclass\b[^{};]{0,80}\{[^{};]*[A-Za-z_$][\w$]*\s*=[^=]/, chrome:72, safari:14.5, demo:'class A { x = 1; }' },
  { name:'static 初始化块',   re:/\bstatic\s*\{/,              chrome:94,  safari:16.4, demo:'class A { static { } }' },
  { name:'Array.prototype.at()', re:/\.at\(\s*-?[0-9]/,        chrome:92,  safari:15.4, demo:'arr.at(-1)' },
  { name:'replaceAll()',      re:/\.replaceAll\(/,             chrome:85,  safari:13.1, demo:"s.replaceAll('a','b')" },
  { name:'findLast / findLastIndex', re:/\.findLast(Index)?\(/, chrome:97, safari:15.4, demo:'arr.findLast(f)' },
  { name:'toSorted / toReversed / toSpliced', re:/\.to(Sorted|Reversed|Spliced)\(/, chrome:110, safari:16.4, demo:'a.toSorted()' },
  { name:'Object.groupBy / Map.groupBy', re:/\b(Object|Map)\.groupBy\(/, chrome:117, safari:18, demo:'Object.groupBy(a,f)' },
  { name:'structuredClone()', re:/\bstructuredClone\(/,        chrome:98,  safari:15.4, demo:'structuredClone(o)' },
  { name:'Object.hasOwn()',   re:/\bObject\.hasOwn\(/,         chrome:93,  safari:16,   demo:'Object.hasOwn(o,"k")' },
  { name:'Object.fromEntries()', re:/\bObject\.fromEntries\(/, chrome:73,  safari:12.1, demo:'Object.fromEntries(e)' },
  { name:'flat / flatMap',    re:/\.flat(Map)?\(/,             chrome:69,  safari:12,   demo:'a.flat()' },
  { name:'globalThis',        re:/\bglobalThis\b/,             chrome:71,  safari:12.1, demo:'globalThis.x' },
  { name:'Promise.allSettled', re:/\bPromise\.allSettled\(/,   chrome:76,  safari:13,   demo:'Promise.allSettled([])' },
  { name:'Promise.any',       re:/\bPromise\.any\(/,           chrome:85,  safari:14,   demo:'Promise.any([])' },
  { name:'Promise.withResolvers', re:/\bPromise\.withResolvers\(/, chrome:119, safari:17.4, demo:'Promise.withResolvers()' },
  { name:'WeakRef / FinalizationRegistry', re:/\b(WeakRef|FinalizationRegistry)\b/, chrome:84, safari:14.4, demo:'new WeakRef(o)' },
  { name:'Error cause',       re:/new\s+Error\([^)]*,\s*\{\s*cause/, chrome:93, safari:15, demo:'new Error("x", {cause:e})' },
  { name:'AbortSignal.timeout/abort', re:/\bAbortSignal\.(timeout|abort)\(/, chrome:103, safari:16, demo:'AbortSignal.timeout(1)' },
  { name:'Intl.Segmenter',    re:/\bIntl\.Segmenter\b/,        chrome:99,  safari:17,   demo:'new Intl.Segmenter()' },
  { name:'BigInt 字面量',      re:/[0-9]n\b/,                   chrome:67,  safari:11,   demo:'const b = 10n;' },
  { name:'ResizeObserver',    re:/\bResizeObserver\b/,         chrome:64,  safari:13.1, demo:'new ResizeObserver(f)' },
  { name:'IntersectionObserver', re:/\bIntersectionObserver\b/, chrome:51, safari:12.2, demo:'new IntersectionObserver(f)' },
  { name:'navigator.clipboard', re:/\bnavigator\.clipboard\b/, chrome:66,  safari:13.4, demo:'navigator.clipboard.writeText(c)' },
  { name:'元素对象展开 {...}',  re:/\{\s*\.\.\./,               chrome:60,  safari:11.1, demo:'const o = {...a, b:1};' },
  // 这两个是「存档码能不能跨设备」的门槛，不是语法糖：Safari 16.4 以下完全没有，
  // 而 iOS 14.1–16.3 正落在 README 声明的支持范围里。用到就必须带检测或纯 JS 兜底，
  // 否则那一头的家长导得出、进不去（第六批审查发现的，兜底见 js/meta.js 的 inflateRawJS）
  { name:'CompressionStream',   re:/\bCompressionStream\b/,     chrome:80,  safari:16.4, demo:"new CompressionStream('deflate-raw')" },
  { name:'DecompressionStream', re:/\bDecompressionStream\b/,   chrome:80,  safari:16.4, demo:"new DecompressionStream('deflate-raw')" }
];

/* ---------- 把注释/字符串挖空，位置不变（这样报出来的行号是真的） ---------- */
function mask(src){
  const out = src.split('');
  const blank = (from, to)=>{ for(let i=from;i<to;i++) if(out[i] !== '\n') out[i] = ' '; };
  let i = 0, prev = '';
  const isRegexOk = ()=>{
    for(let k=i-1;k>=0;k--){
      const c = out[k];
      if(c===' '||c==='\t'||c==='\n'||c==='\r') continue;
      return /[({[,;:=!&|?+\-*~%^<>]/.test(c) || /\b(return|typeof|case|in|of|new|delete|void|instanceof)$/.test(src.slice(0,k+1).replace(/\s+$/,''));
    }
    return true;
  };
  while(i < src.length){
    const c = src[i], n = src[i+1];
    if(c==='/' && n==='/'){ let j=i; while(j<src.length && src[j]!=='\n') j++; blank(i,j); i=j; continue; }
    if(c==='/' && n==='*'){ let j=src.indexOf('*/', i+2); j = j<0 ? src.length : j+2; blank(i,j); i=j; continue; }
    if(c==='"' || c==="'"){ let j=i+1; while(j<src.length){ if(src[j]==='\\'){ j+=2; continue; } if(src[j]===c) break; j++; } blank(i,Math.min(j+1,src.length)); prev=c; i=j+1; continue; }
    if(c==='`'){                                          // 模板字面量：文本挖空，但 ${…} 里的代码留着
      let j=i+1;
      while(j<src.length){
        if(src[j]==='\\'){ blank(j,j+2); j+=2; continue; }
        if(src[j]==='`') break;
        if(src[j]==='$' && src[j+1]==='{'){
          blank(j,j+2); j+=2; let d=1;
          while(j<src.length && d>0){ if(src[j]==='{') d++; else if(src[j]==='}') d--; if(d>0) j++; }
          blank(j,j+1); j++; continue;
        }
        blank(j,j+1); j++;
      }
      prev='`'; i=j+1; continue;
    }
    if(c==='/' && isRegexOk()){                            // 正则字面量整体挖空
      let j=i+1, cls=false;
      while(j<src.length){
        const d = src[j];
        if(d==='\\'){ j+=2; continue; }
        if(d==='[') cls=true; else if(d===']') cls=false;
        else if(d==='/' && !cls) break; else if(d==='\n') break;
        j++;
      }
      blank(i,j+1); i=j+1; continue;
    }
    if(!/\s/.test(c)) prev = c;
    i++;
  }
  return out.join('');
}
const lineOf = (src, idx)=> src.slice(0, idx).split('\n').length;

/* ---------- JS 侧 ---------- */
const files = fs.readdirSync(path.join(ROOT,'js')).filter(f=>/\.js$/.test(f)).map(f=>'js/'+f).concat(['sw.js']);
const hits = [];
const waivers = [];
// 一行代码里写了「基线豁免」就当这条已有人核对过（要么带检测、要么带兜底），
// 但必须**当场列出来**给人看：豁免不是把门关掉，是把责任写明白
// 注意不能用 \b：JS 的 \w 只有 ASCII，汉字两边都算「非单词字符」，\b基线豁免\b 永远匹配不上
const WAIVE = /基线豁免/;
function scanSource(rel, src, into, waiv){
  const code = mask(src);
  const rawLines = src.split('\n');
  for(const r of RULES){
    if(r.chrome <= FLOOR.chrome && r.safari <= FLOOR.safari) continue;   // 基线以内，不算问题
    let m; const re = new RegExp(r.re.source, 'g');
    while((m = re.exec(code))){
      const line = lineOf(src, m.index);
      if(WAIVE.test(rawLines[line-1] || '')){ if(waiv) waiv.push({ 文件:rel, 行:line, 特性:r.name, 需要:'Chrome '+r.chrome+' / Safari '+r.safari }); continue; }
      if(into) into.push({ 文件:rel, 行:line, 特性:r.name, 需要:'Chrome '+r.chrome+' / Safari '+r.safari });
    }
  }
}
files.forEach(rel => scanSource(rel, fs.readFileSync(path.join(ROOT, rel), 'utf8'), hits, waivers));

/* ---------- CSS 侧：dvh/dvw 必须有非 dvh 兜底；现代特性只统计 ---------- */
const css = fs.readFileSync(path.join(ROOT,'css/app.css'), 'utf8');
const cssCode = css.replace(/\/\*[\s\S]*?\*\//g,'');   // 注释里的 dvh/gap 不算用到
const noFallback = [];
for(const b of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)){
  const sel = b[1].trim().replace(/\s+/g,' ').slice(0, 44);
  const bodyStart = b.index + b[0].indexOf('{') + 1;
  const byProp = {};
  for(const d of b[2].split(';')){
    const clean = d.replace(/\/\*[\s\S]*?\*\//g,'').trim();
    const mm = clean.match(/^([-a-z]+)\s*:\s*(.+)$/i);
    if(!mm) continue;
    const p = mm[1].toLowerCase();
    (byProp[p] = byProp[p] || []).push({ v: mm[2], at: bodyStart + d.indexOf(mm[2]) });
  }
  Object.keys(byProp).forEach(p=>{
    byProp[p].forEach((item, k)=>{
      if(!/dvh\b|dvw\b/.test(item.v)) return;
      const hasFallback = byProp[p].slice(0,k).some(x=>!/(dvh|dvw)\b/.test(x.v));
      if(!hasFallback) noFallback.push({ 选择器:sel, 属性:p, 值:item.v.slice(0,56), 行:lineOf(css, item.at) });
    });
  });
}
const CSS_FEATURES = [
  { name:'flex 容器上的 gap', re:/display\s*:\s*flex[^}]*?gap|gap\s*:/g, chrome:84, safari:14.1, 说明:'这一条定下全站硬门槛，处数见上面统计' },
  { name:'clamp()', re:/clamp\(/g, chrome:79, safari:13.1, 说明:'老引擎整条声明失效，退回上一条字号' },
  { name:'min()/max()', re:/\bmin\(|\bmax\(/g, chrome:79, safari:11.1, 说明:'' },
  { name:'aspect-ratio', re:/aspect-ratio\s*:/g, chrome:88, safari:15, 说明:'老引擎忽略，靠 min-height 撑' },
  { name:'inset 简写', re:/\binset\s*:/g, chrome:87, safari:14.5, 说明:'' },
  { name:'100dvh / 100dvw', re:/(dvh|dvw)\b/g, chrome:108, safari:15.4, 说明:'已要求每条都先写 vh 兜底' },
  { name:'backdrop-filter', re:/backdrop-filter\s*:/g, chrome:76, safari:9, 说明:'iOS 需 -webkit- 前缀' },
  { name:'env(safe-area-inset-*)', re:/env\(\s*safe-area/g, chrome:69, safari:11.2, 说明:'' },
  { name:'scrollbar-width', re:/scrollbar-width\s*:/g, chrome:121, safari:16.4, 说明:'只影响滚动条外观' },
  { name:':is() / :where()', re:/:(is|where)\(/g, chrome:88, safari:14, 说明:'' },
  { name:':has()', re:/:has\(/g, chrome:105, safari:15.4, 说明:'用了就会在 2022 年前的 Safari 上失去样式' },
  { name:'@container', re:/@container/g, chrome:105, safari:16, 说明:'' },
  { name:'color-mix()', re:/color-mix\(/g, chrome:111, safari:16.2, 说明:'' },
  { name:'text-wrap: balance', re:/text-wrap\s*:/g, chrome:114, safari:15.4, 说明:'' }
];
const cssInfo = CSS_FEATURES.map(f=>({ 特性:f.name, 处数:(cssCode.match(f.re)||[]).length, 需要:'Chrome '+f.chrome+' / Safari '+f.safari, 说明:f.说明 })).filter(x=>x.处数>0);

/* ---------- 自我证伪：每条判据都要能被自己的样本打中 ---------- */
const selfBad = [];
for(const r of RULES){
  const code = mask(r.demo + ' // 注释里的 a?.b 和 "字符串里的 .at(-1)" 不算');
  const re = new RegExp(r.re.source, 'g');
  if(!re.test(code)) selfBad.push(r.name + ' 的样本没命中（正则写坏了）');
}
const cleanProbe = "const a = cond ? .15 : .2; const s = 'x ?? y ?.z .at(0)'; /* {...  } */ const arr = [ ...b ]; f(a, ...b);";
const cleanHit = RULES.filter(r => (r.chrome > FLOOR.chrome || r.safari > FLOOR.safari) && new RegExp(r.re.source,'g').test(mask(cleanProbe)));

/* ---------- 豁免机制也要自我证伪 ---------- */
// 写了「基线豁免」就不报，没写必须报——两边各验一次，否则这个开关可能早就失效，
// 下一次谁加个真越界的写法也会被静默放过
const waiverProbeHit = [], waiverProbeMiss = [], waiverSelfBad = [];
scanSource('probe', "new DecompressionStream('deflate-raw');", waiverProbeHit, null);
scanSource('probe', "new DecompressionStream('deflate-raw');   // 基线豁免：有纯 JS 兜底", waiverProbeMiss, []);
if(waiverProbeHit.length === 0) waiverSelfBad.push('不带标记时本该报出来，却没报（规则或扫描坏了）');
if(waiverProbeMiss.length !== 0) waiverSelfBad.push('带「基线豁免」标记仍被报出来（标记没生效）');
// 标记必须写清理由，光写两个字就放行等于没有门槛
const noReason = waivers.filter(w => {
  const src = fs.readFileSync(path.join(ROOT, w.文件), 'utf8').split('\n');
  const line = src[w.行-1] || '';
  const after = line.split('基线豁免')[1] || '';
  return after.replace(/^[：:\s]*|\/\*|\*\//g,'').trim().length < 6;
});

/* ---------- 输出 ---------- */
const bad = hits.concat(noFallback.map(x=>({ 文件:'css/app.css', 行:x.行, 特性:'dvh 没有 vh 兜底（'+x.属性+' '+x.值+'）', 需要:'Chrome 108 / Safari 15.4' })));
const verdict = bad.length === 0 && selfBad.length === 0 && cleanHit.length === 0 && waiverSelfBad.length === 0 && noReason.length === 0;
console.log(JSON.stringify({
  基线: FLOOR,
  扫描文件: files.length + 1,
  越界项: bad,
  豁免项: waivers,
  豁免没写理由: noReason,
  dvh无兜底: noFallback.length,
  现代CSS统计: cssInfo,
  自检: { 判据样本失效: selfBad, 干净样本被误报: cleanHit.map(x=>x.name), 豁免开关失效: waiverSelfBad },
  ok: verdict,
  verdict: verdict ? 'PASS 基线内（Chrome '+FLOOR.chrome+' / Safari '+FLOOR.safari+'）' : 'FAIL 有越界项'
}, null, 1));
process.exit(verdict ? 0 : 1);
