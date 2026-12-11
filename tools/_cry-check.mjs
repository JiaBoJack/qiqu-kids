// 第三十道强制门（第四十批新增，第四十一批按用户定夺改成 20 项）：这一声动物叫必须是**人声仿声**，
// 排得到、排得开、排得完，而且**真录音一次都不许再播**
//
// 判据 20 项：C1 键集三方对齐（CALL_CHANT == CALL_FILE == 磁盘 audio/z_*.mp3）且 fish 不在表内 /
//   C2 每条**恰好两声**、每声 1~3 个汉字（用户：三条改两条）/ C3 屏上 fact 写「XX叫」的动物首声必须同那两个字 /
//   C4 14 条拼串两两不同 / C5 排期算术自洽（气口既要看得起产品常量、也要顶住门自己立的地板 380ms，每条 ≤2.6s）/
//   C6 页内逐条真放 14 条：每一声都到货、实测气口 ≥ 地板、声与声不叠、进引擎的字数与表里一致、
//      页内 cryMs == 门在 node 里按公式重算（两边必须是同一把尺子）/
//   C7 动物乐园答对后「人声叫 → 夸奖 → 下一题」时间戳单调 / C8 喂一喂答对后同一形状 /
//   C9 静音（S.sound=false）时 call 返回 0 且零 enqueue /
//   C10 没答对时按「再听一遍」必须真放出那一声**人声**叫（animals 与喂一喂两处，改前三处都只重念题干）/
//   C11 重听后排着的那句题干不许早于仿声念完 / C12 下一题不得早于夸奖念完（两处）/
//   C13 反恒绿自证：同一个计数器在没登记的键上必须读到 0 声、登记过的键读到 2 声 /
//   C14~C17 四组现场证伪（抹掉一条动物 / 改成只有一声 / 与屏上 fact 对不上 / 把气口顶成 0）必须各自当场被抓 /
//   C18 门自身零异常零卡死（跑不完红在 C18）/
//   C19 静态锚点：js/games.js 里不许再直接调 AudioFX.animal()/hasReal()，「这一声」一律走 AudioFX.call()，
//       而 call() 内部**人声在前、录音只在没有朗读引擎时兜底**；14 个 z_*.mp3 仍须在磁盘与包内（清单与署名不改）/
//   C20 页内实测：答对与重听两处全程 0 次 <audio>.play()（录音真的不播了，不是嘴上说说）。
// 用法：node tools/_cry-check.mjs（要 Chromium，路径靠 CHROME_BIN）；全过退出 0，有不过退出 1。
//
// 为什么要这一道（来历两次转向，都记着）：
//   第四十批加仿声时用户批准的是路线 b——「**加**一条跟得上的人声，真录音一条都不删」。
//   当时的实测依据：狮子 f0 中位 125Hz、兔子 696Hz、小鸟 727Hz，而 3~5 岁孩子的自然音区大致 200~400Hz，
//   录音里那一声孩子的嗓子够不到（docs/当前状态.md §2.57 ⑦）。
//   第四十一批用户改口「**只留人声，录音先去掉**」+「三条声减成两条」+「缩短两声之间那 620ms 的空档」，
//   于是这一道门改判三件事：① 这一声走的是人声（`AudioFX.call`）；② 只有两声、气口更短（一局少等约 2.4 秒）；
//   ③ 接力里**不许再出现录音**（`<audio>.play()` 计数必须为 0）。`audio/z_*.mp3`、`CALL_FILE`、
//   `CALL_SECONDS`、`CALL_PEAK_DB`、`SOUND_CREDITS` 与 `tools/_audio-keys-check` 的键全集**一个都不动**——
//   删文件要动 `audio-files` 基线与 `A1/A2` 的 1358/14，那是改既有判据，得另外点头。
//
// 顺带被这道门钉住的同层缺陷（第四十批实测到的，改前对照红在 C10）：
//   ① 动物乐园与**喂一喂**按「再听一遍」原来都只重念题干、不放叫声：这两屏的题面就是一声叫，
//      孩子没听清就再也听不到第二遍（`js/games.js` 的 bindGameWrap replay 分支与 `#wrap-feed` 那个 click）。
//   ② 修完①又实测到：题干早先用 speak() 排进队列（进来先 hush()），会把刚排上的那声叫**掐掉**，
//      所以两处都补了轮次 token 守卫（`Round.token` / `Feed.round`）。
//
// 写探针时守的规矩（沿用前四十批的教训）：
//   · 必须带 --autoplay-policy=no-user-gesture-required：缺它 a.play() 抛 NotAllowedError，
//     js/sound.js 的 catch 会 delete CALL_FILE[name]，那只动物整会话都退回合成怪声（第三十九批实测到）。
//   · 判据的数全部从产品文件现算：键集从 js/sound.js 与磁盘目录，气口从 CRY_GAP_MS，
//     每声时长从 cryMs 的两个系数与 TTS_RATE 重算，再与页内 AudioFX.cryStats() 逐字对账——一个都不手抄。
//   · 门给自己立地板（GAP_FLOOR=380ms）：气口若只判「≥ 产品常量」，把常量改成 0 门照样绿（C17 就是来揭这一点的）。
//     这块地板从上一批的 500 收到 380，是**用户明令缩短气口**之后重定的，不是为了让门变绿。
//   · 端口不写死（读 DevToolsActivePort）；每条 CDP 调用带看门狗；等页内异步一律带上限轮询并打实际毫秒；
//     临时 user-data-dir 删除带 try/catch + maxRetries；注入只在 node 内存里换表，产品文件一个字节都不动。
//   · 页内轮询用 for/while，不许在 forEach 里 await。
//   · 页内抛异常有两副面孔：`result.exceptionDetails`，以及 `result.result.subtype === 'error'`。
//     只认前者的话改前对照会先炸在"读 o.adds"上（`AudioFX.call is not a function` 返回的是个 error 对象），
//     满屏看不出红在哪一条。跑不到的一律按同一条 id 补成判红，两趟都必须正好 20 项才可比。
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
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const GAP_FLOOR = 380;   // 两声之间最少留这么久：孩子跟着叫的一拍，门自己立的地板（上一批 500，用户明令缩短气口后重定）
const MAX_SPAN = 2600;   // 一条仿声最多占这么久：三声改两声之后，再长就是拿仿声挤兑下一题

/* ---------- 产品真值（全部现算；先剥行注释——注释里写着 CALL_CHANT 字样会把正则带偏） ---------- */
const strip = (s) => s.split('\n').filter((l) => !/^\s*\/\//.test(l)).join('\n');
function chantOf(src) {
  const blk = (src.match(/const CALL_CHANT = \{([\s\S]*?)\n\s*\};/) || [, ''])[1];
  const t = {};
  [...blk.matchAll(/([a-z]+)\s*:\s*\[([^\]]*)\]/g)].forEach((m) => {
    t[m[1]] = [...m[2].matchAll(/'([^']*)'/g)].map((x) => x[1]);
  });
  return t;
}
function keysOf(src, name) {
  return [...((src.match(new RegExp('const ' + name + ' = \\{([^}]*)\\}')) || [, ''])[1]).matchAll(/([a-z]+)\s*:/g)].map((m) => m[1]);
}
function numsOf(src, name) {
  const o = {};
  ((src.match(new RegExp('const ' + name + ' = \\{([^}]*)\\}')) || [, ''])[1])
    .split(',').forEach((p) => { const m = /^\s*([a-z]+)\s*:\s*(-?[\d.]+)/.exec(p); if (m) o[m[1]] = +m[2]; });
  return o;
}
function constsOf(src) {
  const g = /const CRY_LEAD_MS\s*=\s*(\d+)\s*,\s*CRY_GAP_MS\s*=\s*(\d+)/.exec(src);
  const f = /function cryMs\(w\)\{\s*return Math\.round\(\((\d+)\s*\+\s*w\.length\s*\*\s*(\d+)\)\s*\/\s*ttsRate\(\)\);?\s*\}/.exec(src);
  return { lead: g ? +g[1] : NaN, gap: g ? +g[2] : NaN, a: f ? +f[1] : NaN, b: f ? +f[2] : NaN };
}
const SOUND = strip(read('js/sound.js'));
const GAMES = strip(read('js/games.js'));
const C0 = constsOf(SOUND);
const RATE = numsOf(SOUND, 'TTS_RATE');
// 时长公式与气口都从「传进来的那份源码」现算——现场证伪改的是源码里的常数，
// 若图省事只读模块加载时算好的那一份，注入就咬不动（本批第一次跑就是这样假绿在 C17 上）
const cryMsAt = (w, rate, c) => Math.round((c.a + w.length * c.b) / rate);
const SLOW = Math.min(RATE.small || 1, RATE.big || 1);   // 语速最慢那一档：同样的字念得最久
const diskKeys = fs.readdirSync(path.join(ROOT, 'audio')).filter((f) => /^z_[a-z]+\.mp3$/.test(f)).map((f) => f.slice(2, -4)).sort();
const CALL_FILE = keysOf(SOUND, 'CALL_FILE');
const TABLE = chantOf(SOUND);
const KEYS = Object.keys(TABLE);
// 调试用：CRYFAST=1 只跑前 4 条仿声（CI/正式跑不置这个变量，跑满 14 条）
const LIMIT = process.env.CRYFAST ? KEYS.slice(0, 4) : KEYS;
// 屏上那句 fact（js/games.js 的 ANIMALS）：写「喵喵叫」就必须念「喵喵」，不然孩子听到的两句自相矛盾
const factOf = {};
(GAMES.match(/const ANIMALS = \[([\s\S]*?)\n\];/) || [, ''])[1].split('\n').forEach((l) => {
  const k = /sound:\s*'([a-z]+)'/.exec(l), f = /fact:\s*'([^']*)'/.exec(l);
  if (k && f) factOf[k[1]] = f[1];
});

/* ---------- C1~C5 的判法写成函数：现场证伪要用同一把尺子再判一遍 ---------- */
function jC1(t, src) {
  const ks = Object.keys(t).sort();
  const miss = diskKeys.filter((k) => !t[k]), extra = ks.filter((k) => diskKeys.indexOf(k) < 0);
  return {
    ok: !miss.length && !extra.length && !t.fish && ks.length === diskKeys.length,
    detail: '表 ' + ks.length + ' 条 · CALL_FILE ' + CALL_FILE.length + ' 条 · 磁盘 z_*.mp3 ' + diskKeys.length + ' 条' +
      (miss.length ? ' · 漏登记：' + miss.join('/') : '') + (extra.length ? ' · 表里有而磁盘没有：' + extra.join('/') : '') +
      ' · fish 在表内 ' + (!!t.fish) + '（真鱼不发这种声，给孩子编一个就是教错他）',
  };
}
function jC2(t) {
  const bad = [];
  Object.keys(t).forEach((k) => {
    const ws = t[k];
    if (ws.length !== 2) bad.push(k + ' 有 ' + ws.length + ' 声（用户定夺：恰好两声）');
    ws.forEach((w) => { if (!/^[一-鿿]{1,3}$/.test(w)) bad.push(k + '「' + w + '」不是 1~3 个汉字'); });
  });
  const n = Object.keys(t).map((k) => t[k].length);
  return {
    ok: n.length > 0 && !bad.length,
    detail: (bad.length ? bad.slice(0, 4).join(' | ') : n.length + ' 条全部恰好 2 声、每声 1~3 个汉字') +
      ' · 共 ' + n.reduce((a, b) => a + b, 0) + ' 声（三声改两声：一局少等约 2.4 秒）',
  };
}
function jC3(t) {
  const bad = [], hit = [];
  Object.keys(factOf).forEach((k) => {
    const m = /^([一-鿿]{2})叫/.exec(factOf[k] || '');
    if (!m) return;
    hit.push(k + '=' + m[1]);
    if (!t[k] || t[k][0] !== m[1]) bad.push(k + '：屏上写「' + m[1] + '叫」，仿声首声是「' + ((t[k] || [])[0] || '（没登记）') + '」');
  });
  return { ok: hit.length >= 3 && !bad.length, detail: (bad.length ? bad.join(' | ') : '逐条同字') + ' · 点名 ' + hit.length + ' 条：' + hit.join('、') };
}
function jC4(t) {
  const seen = {}, dup = [];
  Object.keys(t).forEach((k) => { const s = t[k].join('·'); if (seen[s]) dup.push('「' + s + '」' + seen[s] + '=' + k); else seen[s] = k; });
  return {
    ok: !dup.length && Object.keys(t).length > 0,
    detail: dup.length ? '重复念法：' + dup.join(' | ')
      : Object.keys(t).length + ' 条念法两两不同（' + Object.keys(t).slice(0, 4).map((k) => k + '「' + t[k].join('·') + '」').join(' ') + ' …）',
  };
}
function jC5(t, src) {
  const c = constsOf(src), bad = []; let lo = 1e9, hi = 0;
  Object.keys(t).forEach((k) => {
    const ws = t[k], span = c.lead + ws.reduce((a, w) => a + cryMsAt(w, SLOW, c), 0) + (ws.length - 1) * Math.max(c.gap, GAP_FLOOR);
    lo = Math.min(lo, span); hi = Math.max(hi, span);
    if (span > MAX_SPAN) bad.push(k + ' 一条占 ' + span + 'ms > ' + MAX_SPAN);
  });
  if (c.gap < GAP_FLOOR) bad.push('气口 CRY_GAP_MS ' + c.gap + 'ms < 门地板 ' + GAP_FLOOR + 'ms');
  if (!(c.lead > 0)) bad.push('起手空 CRY_LEAD_MS ' + c.lead);
  if (!isFinite(c.a) || !isFinite(c.b)) bad.push('读不到 cryMs 的公式（系数 NaN）');
  return {
    ok: !bad.length,
    detail: 'CRY_LEAD_MS ' + c.lead + ' · CRY_GAP_MS ' + c.gap + '（门地板 ' + GAP_FLOOR + '）· cryMs=(' + c.a + '+字数*' + c.b +
      ')/语速，最慢档 ' + SLOW + ' → 每条 ' + (lo > 1e8 ? '-' : lo) + '~' + hi + 'ms（上限 ' + MAX_SPAN + '）' + (bad.length ? ' · 越界：' + bad.slice(0, 3).join(' | ') : ''),
  };
}
[['C1', '仿声键集 == CALL_FILE == 磁盘 z_*.mp3，且 fish 不在表内', jC1],
 ['C2', '每条**恰好两声**、每声 1~3 个汉字（用户定夺：三条改两条）', jC2],
 ['C3', '屏上 fact 写「XX叫」的动物，仿声首声必须就是那两个字（嘴上念的和屏上写的不许是两套）', jC3],
 ['C4', '念法两两不同（不许两只动物共用一套，孩子就学不到「不同动物不一样」）', jC4],
 ['C5', '排期算术自洽：气口顶得住门自己的地板 ' + GAP_FLOOR + 'ms、每条总占用 ≤ ' + MAX_SPAN + 'ms', jC5],
].forEach(([id, nm, fn]) => { const r = fn(TABLE, SOUND); chk(id, nm, r.ok, r.detail); });

/* ---------- C19：静态锚点——「这一声」只能从 call() 走，而且人声排在录音前面 ----------
   这条也不依赖浏览器，同样放在启 Chromium 之前，保证改前/改后两趟的项数可比 ---------- */
function jC19(gamesSrc, soundSrc) {
  const bad = [];
  const nAnimal = (gamesSrc.match(/AudioFX\.animal\(/g) || []).length;
  const nReal = (gamesSrc.match(/AudioFX\.hasReal\(/g) || []).length;
  const nCall = (gamesSrc.match(/AudioFX\.call\(/g) || []).length;
  if (nAnimal) bad.push('js/games.js 里还有 ' + nAnimal + ' 处直接调 AudioFX.animal(');
  if (nReal) bad.push('js/games.js 里还有 ' + nReal + ' 处直接调 AudioFX.hasReal(');
  if (nCall < 4) bad.push('AudioFX.call( 只有 ' + nCall + ' 处，少于四处（动物乐园答对、动物乐园重听、喂一喂答对、喂一喂重听）');
  const body = (soundSrc.match(/function call\(name, at\)\{([\s\S]*?)\n\s*\}/) || [, ''])[1];
  const iChant = body.indexOf('chant(name, at)'), iRec = body.indexOf('AudioFX.animal(name)');
  if (!body) bad.push('读不到 call() 的函数体');
  else {
    if (iChant < 0) bad.push('call() 里没有 chant(name, at)：这一声没走人声');
    if (iRec < 0) bad.push('call() 里没有 AudioFX.animal(name)：朗读引擎不可用时没有兜底');
    else if (iChant > iRec) bad.push('call() 里录音排在人声前面');
    if (/animal\(\s*name\s*\)/.test(body.replace(/AudioFX\.animal\(name\)/g, ''))) bad.push('call() 里有裸 animal(name)：那是 return{} 上的方法，IIFE 里没这个变量，走到就 ReferenceError');
  }
  const files = diskKeys.map((k) => 'audio/z_' + k + '.mp3');
  const gone = files.filter((f) => !fs.existsSync(path.join(ROOT, f)));
  const tiny = files.filter((f) => { try { return fs.statSync(path.join(ROOT, f)).size < 1000; } catch (e) { return true; } });
  if (gone.length) bad.push('录音文件被删了：' + gone.slice(0, 3).join('/'));
  if (tiny.length) bad.push('录音文件小得不正常：' + tiny.slice(0, 3).join('/'));
  const sec = keysOf(soundSrc, 'CALL_SECONDS'), pk = keysOf(soundSrc, 'CALL_PEAK_DB');
  const cf = keysOf(soundSrc, 'CALL_FILE');
  if (cf.length !== files.length || sec.length !== files.length || pk.length !== files.length)
    bad.push('三张表不齐：CALL_FILE ' + cf.length + ' / CALL_SECONDS ' + sec.length + ' / CALL_PEAK_DB ' + pk.length + ' vs 磁盘 ' + files.length);
  return {
    ok: !bad.length,
    detail: 'games.js：AudioFX.animal ' + nAnimal + ' 处、hasReal ' + nReal + ' 处、call ' + nCall + ' 处' +
      ' · call() 人声@' + iChant + ' 录音@' + iRec + '（人声在前）' +
      ' · 磁盘 z_*.mp3 ' + (files.length - gone.length) + '/' + files.length + ' 个、三张表各 ' + [cf.length, sec.length, pk.length].join('/') + ' 键' +
      (bad.length ? ' · 不对：' + bad.slice(0, 3).join(' | ') : '（文件与署名清单一个都没动，只是不再播）'),
  };
}
{ const r = jC19(GAMES, SOUND); chk('C19', '静态锚点：这一声只走 AudioFX.call()，人声排在录音前；14 个 z_*.mp3 与三张表原封不动', r.ok, r.detail); }

/* ---------- C14~C17：四组现场证伪（只在 node 内存里改表与改常数，产品文件一个字节都不动）
   这四组不依赖浏览器，所以放在启 Chromium 之前——改前那份连页面都起不来时，
   「静态五项 + 证伪四组」照样能逐条比（否则总数会从 18 掉到 14，两趟不可比） ---------- */
[
  ['C14', '抹掉一条动物（删掉 rabbit 那一行）→ C1 必须报「漏登记」', SOUND.replace(/rabbit:\[[^\]]*\],?/, ''), jC1],
  ['C15', '把小猫改成只剩一声 → C2 必须报「恰好两声」', SOUND.replace(/cat:\[[^\]]*\]/, "cat:['喵']"), jC2],
  ['C16', '把小猫改成「咪咪」而屏上仍写「喵喵叫」→ C3 必须判对不上', SOUND.replace(/cat:\[[^\]]*\]/, "cat:['咪咪','咪咪']"), jC3],
  ['C17', '把 CRY_GAP_MS 顶成 0 → C5 必须被门自己的地板拦住（只判「≥产品常量」的话这组会假绿）', SOUND.replace(/CRY_GAP_MS\s*=\s*\d+/, 'CRY_GAP_MS = 0'), jC5],
].forEach(([id, nm, src, fn]) => {
  const before = fn(TABLE, SOUND), after = fn(chantOf(src), src);
  chk(id, nm, !after.ok && before.ok, '同一把尺子：真表判 ' + (before.ok ? 'PASS' : 'FAIL（不该）') + ' · 注入后判 ' +
    (after.ok ? 'PASS（漏了）' : 'FAIL（抓到）') + ' · ' + after.detail.slice(0, 92));
});

/* ---------- 页内桩：壳子的 TTS 与 <audio> 一律记时间戳（相对本轮起点） ---------- */
const boot = `(function(){
  var R = window.__CRY = {ev:[], t0:0};
  var now = function(){ return Math.round(performance.now()); };
  R.clr = function(){ R.ev = []; R.t0 = now(); return R.t0; };
  R.get = function(){ return R.ev.map(function(e){ return {m:e.m, x:e.x, s:e.s, n:e.n, v:e.v, t:e.t - R.t0}; }); };
  window.AndroidTts = {
    speak: function(t){ R.ev.push({m:'tts', x:String(t), t:now()}); },
    enqueue: function(t){ R.ev.push({m:'add', x:String(t), t:now()}); },
    cancel: function(){ R.ev.push({m:'cancel', t:now()}); },
    setRate: function(r){ R.ev.push({m:'rate', v:r, t:now()}); }
  };
  var pp = HTMLAudioElement.prototype.play;
  HTMLAudioElement.prototype.play = function(){ R.ev.push({m:'aud', s:String(this.currentSrc||this.src||'').split('/').pop(), t:now()}); return pp.apply(this, arguments); };
  var qq = HTMLAudioElement.prototype.pause;
  HTMLAudioElement.prototype.pause = function(){ R.ev.push({m:'pau', s:String(this.currentSrc||this.src||'').split('/').pop(), t:now()}); return qq.apply(this, arguments); };
})();`;

// 一条仿声的页内实测：清零 → call(k,0) → 等它自己报的毫秒数到齐 → 回收
// 走 call()（产品真正的入口）而不是 chant()：调用点全在 call 上，只测 chant 会漏掉"人声排在录音前"这一层
const ONE = `(async function(k){
  var st = AudioFX.cryStats(); var ws = st.table[k] || [];
  __CRY.clr();
  var span = AudioFX.call(k, 0);
  var one = ws.map(function(w){ return st.one(w); });
  var waited = 0, lim = span + 1200;
  while(waited < lim){ await new Promise(function(r){ setTimeout(r, 40); }); waited += 40; }
  return { k:k, ws:ws, span:span, one:one, lead:st.lead, gap:st.gap, age:S.age,
    aud:__CRY.get().filter(function(e){ return e.m==='aud'; }).length,
    adds:__CRY.get().filter(function(e){ return e.m==='add'; }) };
})`;
// 动物乐园答对一整串：把本轮目标换成指定动物（选项按钮仍按 data-correct 判对，改的只是念出来的那一串）
// praiseMs 用产品自己的 sayMs 现算（两边同一把尺子）——C12 判的就是「下一题不许早于夸奖念完」
const FLOW = `(async function(k, ms){
  var tgt = ANIMALS.filter(function(a){ return a.key===k; })[0];
  var st = AudioFX.cryStats(), ws = st.table[tgt.sound] || [];
  Round.data.target = tgt; Round.data.speak = tgt.name + '在哪里？';
  var say = tgt.name + '！' + tgt.fact;
  var praiseMs = sayMs(say);
  __CRY.clr();
  var i0 = Round.i;
  document.querySelector('#wrap-animals [data-correct="1"]').click();
  var waited = 0;
  while(Round.i === i0 && waited < ms){ await new Promise(function(r){ setTimeout(r, 60); }); waited += 60; }
  var nextSeen = waited; waited = 0;
  while(waited < 1500){ await new Promise(function(r){ setTimeout(r, 60); }); waited += 60; }
  return { k:k, name:tgt.name, one:ws.map(function(w){ return st.one(w); }), nextAt:nextSeen, praiseMs:praiseMs,
    say:say, ev:__CRY.get(), age:S.age };
})`;
// 喂一喂答对一整串：那只 .feed-food 只绑 pointerdown，所以必须派发真 pointer 事件才选得中
const FLOWFEED = `(async function(ms){
  var p = Feed.pair, key = p.food;
  var btn = document.querySelector('#wrap-feed .feed-food[data-food="' + key + '"]');
  if(!btn) return { err:'找不到 data-food=' + key + ' 的按钮' };
  var say = p.name + '吃' + FOODS[key].name + '。' + p.why;
  var praiseMs = sayMs(say);
  __CRY.clr();
  var r = btn.getBoundingClientRect(), cx = r.left + r.width/2, cy = r.top + r.height/2;
  btn.dispatchEvent(new PointerEvent('pointerdown', { bubbles:true, pointerId:7, clientX:cx, clientY:cy, isPrimary:true, pointerType:'touch' }));
  btn.dispatchEvent(new PointerEvent('pointerup', { bubbles:true, pointerId:7, clientX:cx, clientY:cy, isPrimary:true, pointerType:'touch' }));
  var sel = Feed.sel === key;
  var drop = document.getElementById('feedDrop'), r2 = drop.getBoundingClientRect();
  drop.dispatchEvent(new PointerEvent('pointerdown', { bubbles:true, pointerId:7, clientX:r2.left+r2.width/2, clientY:r2.top+r2.height/2 }));
  drop.dispatchEvent(new PointerEvent('pointerup', { bubbles:true, pointerId:7, clientX:r2.left+r2.width/2, clientY:r2.top+r2.height/2 }));
  drop.click();
  var st = AudioFX.cryStats(), ws = st.table[p.sound] || [];
  var one = ws.map(function(w){ return st.one(w); });
  var i0 = Feed.round, waited = 0;
  while(Feed.round === i0 && waited < ms){ await new Promise(function(r3){ setTimeout(r3, 60); }); waited += 60; }
  var nextAt = waited; waited = 0;
  while(waited < 1500){ await new Promise(function(r3){ setTimeout(r3, 60); }); waited += 60; }
  return { key:p.animal, name:p.name, food:key, sel:sel, nextAt:nextAt, one:one, praiseMs:praiseMs,
    cry:(st.table[p.sound]||[]).join('/'), ev:__CRY.get() };
})`;
// 喂一喂按「再听一遍」：这一屏的重听从前也只重念「XX吃什么？」，孩子没听清的那声叫再也听不到第二遍
const REPLAYFEED = `(async function(){
  var p = Feed.pair, st = AudioFX.cryStats(), ws = st.table[p.sound] || [];
  __CRY.clr();
  document.querySelector('#wrap-feed [data-action="replay"]').click();
  var w = 0, g = [];
  while(w < 5000){ g = __CRY.get();
    if(g.filter(function(e){ return e.m==='add'; }).length >= ws.length && g.filter(function(e){ return e.m==='tts'; }).length) break;
    await new Promise(function(r){ setTimeout(r, 60); }); w += 60; }
  await new Promise(function(r){ setTimeout(r, 400); });
  return { k:p.sound, name:p.name, n:ws.length, lastMs: st.one(ws[ws.length-1] || ''), ev:__CRY.get() };
})`;

const hangs = [];
const perr = [];
let ran = 0;
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'qiqu-cry-'));
const chrome = spawn(CHROME_BIN, ['--headless=new', '--disable-gpu', '--no-sandbox', '--mute-audio',
  '--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required',
  '--remote-debugging-port=' + PORT, '--window-size=844,390', '--user-data-dir=' + profile, 'about:blank'], { stdio: 'ignore' });
const CJK = (s) => (String(s || '').match(/[一-鿿]/g) || []).length;
const of = (evs, m, test) => (evs || []).filter((e) => e.m === m && (!test || test(e)))[0];
const all = (evs, m, test) => (evs || []).filter((e) => e.m === m && (!test || test(e)));
const at = (e) => (e ? '+' + e.t + 'ms' : '无');

try {
  const apFile = path.join(profile, 'DevToolsActivePort');
  for (let i = 0; i < 200 && !PORT; i++) {
    try { PORT = +(fs.readFileSync(apFile, 'utf8').split('\n')[0].trim()); } catch (e) {}
    if (!PORT) await sleep(200);
  }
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
  const CW = +(process.env.CRYCW || 45000);
  const send = (method, params, label) => new Promise((res, rej) => {
    const id = ++mid; pend.set(id, res);
    sock.send(JSON.stringify({ id, method, params: params || {} }));
    setTimeout(() => { if (pend.has(id)) { pend.delete(id); rej(new Error('CDP 无响应 ' + method + ' @ ' + (label || '?'))); } }, CW);
  });
  const ev = async (expression, where) => {
    let r;
    try { r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, 'ev:' + (where || '')); }
    catch (e) { hangs.push((where || 'evaluate') + '（' + String(expression).slice(0, 40).replace(/\s+/g, ' ') + '）'); return undefined; }
    // 页内抛异常时 CDP 有两副面孔：exceptionDetails 可能挂在 result 上，而 result.result 是一个
    // subtype:'error' 的对象。只认前者的话，`AudioFX.call is not a function`（改前对照就是这样）
    // 会被当成"取到了一个对象"，往下读 o.adds 就 undefined —— 门自己先炸，反而看不出红在哪一条
    const box = r.result || {};
    const rr = box.result;
    if (box.exceptionDetails || (rr && rr.exceptionDetails) || (rr && rr.subtype === 'error')) {
      const ed = box.exceptionDetails || rr.exceptionDetails || {};
      perr.push(String((ed.exception && (ed.exception.description || ed.exception.value)) || ed.text || (rr && (rr.className || rr.description)) || '页内抛异常'));
      return undefined;
    }
    return rr ? rr.value : undefined;
  };
  await send('Runtime.enable'); await send('Page.enable');
  await send('Page.addScriptToEvaluateOnNewDocument', { source: boot });
  await send('Page.navigate', { url: 'file:///' + path.join(ROOT, 'index.html') }, '导航');
  // 改前对照（APPROOT 指向 git archive 出来的 HEAD 那份）会红在这一句：那一份还没有 cryStats()。
  // 这里不许抛，抛了就只留下一条 C18，看不出后面十二项到底咬不咬得住
  let ready = false;
  for (let i = 0; i < 240 && !ready; i++) {
    ready = await ev("(typeof launchGame==='function'&&typeof AudioFX!=='undefined'&&!!AudioFX.cryStats&&document.readyState==='complete')?'y':'n'", '等页面就绪') === 'y';
    if (!ready) await sleep(200);
  }
  if (!ready) {
    // 改前对照（APPROOT 指向 git archive 出来的 HEAD 那一份）会红在这一句：那一份还没有 AudioFX.cryStats()。
    // 这里必须把页内那九项按同一条 id 补成判红，「20 项」才是可比的——只留一条 C18 就看不出后面咬不咬得住
    const cs = await ev("(typeof AudioFX!=='undefined'&&!!AudioFX.cryStats)?'有':'没有'", '就绪复查');
    const why = (id) => '页面 48s 没就绪（这一份的 AudioFX.cryStats：' + cs + '）→ ' + id + ' 跑不到';
    chk('C6', '页内逐条真放：每一条每一声都到货、实测气口 ≥ 门地板、不叠字', false, why('C6'));
    chk('C7', '动物乐园答对后「人声叫 → 夸奖 → 下一题」时间戳单调', false, why('C7'));
    chk('C8', '喂一喂答对后同一形状（选中必须靠真 pointerdown 才量得到）', false, why('C8'));
    chk('C9', '静音（S.sound=false）时 call 返回 0 且零 enqueue', false, why('C9'));
    chk('C10', '没答对时按「再听一遍」必须真放出那一声人声叫（animals 与喂一喂两处）', false, why('C10'));
    chk('C11', '重听后排着的那句题干不许早于仿声念完', false, why('C11'));
    chk('C12', '下一题不得早于夸奖念完（animals 与喂一喂两处）', false, why('C12'));
    chk('C13', '这把尺子量得出「没有」：没登记的键 0 声、登记过的键真到货（防恒绿）', false, why('C13'));
    chk('C20', '页内实测：答对与重听全程 0 次 <audio>.play()，摘掉朗读引擎才许退回录音', false, why('C20'));
    throw new Error('页面 48s 没就绪（AudioFX.cryStats 有没有导出？）');
  }
  await ev("(function(){if(!document.getElementById('__noanim')){var s=document.createElement('style');s.id='__noanim';" +
    "s.textContent='*,*::before,*::after{animation:none!important;transition:none!important}';document.head.appendChild(s);}return 1;})()", '关动画');
  // 记下 AudioFX.animal 报回来的秒数：那是产品自己认为「录音该放多久」，题干/夸奖都照它排
  await ev("(function(){var o=AudioFX.animal; AudioFX.animal=function(n){ var s=o(n); __CRY.ev.push({m:'howl',n:n,v:s,t:Math.round(performance.now())}); return s; }; return 1;})()", '包一层 animal()');

  /* ---------- C6：14 条逐条真放 ---------- */
  const runs = [];
  for (const k of LIMIT) {
    const o = await ev(ONE + '("' + k + '")', '逐条仿声 ' + k);
    if (o) runs.push(o);
  }
  const gapNeed = Math.max(C0.gap, GAP_FLOOR);
  const bad6 = [], info6 = [];
  runs.forEach((o) => {
    const ws = o.ws || [], adds = o.adds || [], onsets = adds.map((a) => a.t);
    for (let i = 0; i < adds.length; i++) {
      if (CJK(adds[i].x) !== CJK(ws[i])) bad6.push(o.k + ' 第 ' + (i + 1) + '声进引擎的是「' + adds[i].x + '」，表里写「' + ws[i] + '」');
      if (i) {
        const d = onsets[i] - onsets[i - 1], est = (o.one || [])[i - 1];
        if (d < gapNeed - 60) bad6.push(o.k + ' 第 ' + (i + 1) + '声只隔 ' + d + 'ms（气口要 ≥' + gapNeed + '）');
        if (typeof est === 'number' && d < est - 60) bad6.push(o.k + ' 第 ' + (i + 1) + '声比上一声该念的 ' + est + 'ms 提前到 ' + d + 'ms（会叠字）');
      }
    }
    if (adds.length !== ws.length) bad6.push(o.k + ' 表里 ' + ws.length + ' 声，页内只到货 ' + adds.length + ' 声');
    ws.forEach((w, i) => {
      const mine = cryMsAt(w, o.age === 'small' ? RATE.small : RATE.big, C0);
      if (o.one[i] !== mine) bad6.push(o.k + ' cryMs(「' + w + '」) 页内 ' + o.one[i] + ' vs 门重算 ' + mine);
    });
    info6.push(o.k + ' ' + adds.length + '声@' + onsets.join('/') + '（call 报 ' + o.span + 'ms）');
  });
  runs.forEach((o) => { if (o.aud) bad6.push(o.k + ' 放仿声期间还播了 ' + o.aud + ' 次 <audio>'); });
  chk('C6', '页内逐条真放：' + LIMIT.length + ' 条每一声都到货、实测气口 ≥' + gapNeed + 'ms、不叠字、字数与表里一致',
    runs.length === LIMIT.length && LIMIT.length > 0 && !bad6.length,
    '跑到 ' + runs.length + '/' + LIMIT.length + ' 条 · 页内 S.age=' + (runs[0] ? runs[0].age : '?') + '（语速除数 ' + (runs[0] ? (runs[0].age === 'small' ? RATE.small : RATE.big) : '?') + '）· ' +
    (bad6.length ? '不对：' + bad6.slice(0, 4).join(' | ') : '全部到齐，最晚一条末声落在 +' + Math.max(...runs.map((o) => { const a = o.adds || []; return a.length ? a[a.length - 1].t : 0; })) + 'ms') +
    ' · 抽样：' + info6.slice(0, 2).join(' / '));
  ran = runs.length;   // C18 用它核对「每条都跑到」

  /* ---------- C13：反恒绿自证（这把尺子必须量得出「没有」） ---------- */
  const neg = await ev(`(async function(){ __CRY.clr(); var a=AudioFX.call('fish',0); var w=0;
    while(w<900){ await new Promise(function(r){ setTimeout(r, 40); }); w+=40; }
    var e0=__CRY.get().filter(function(x){ return x.m==='add'; }).length;
    var h0=__CRY.get().filter(function(x){ return x.m==='howl'; }).length;
    __CRY.clr(); var b=AudioFX.call('cat',0); w=0;
    while(w<b+400){ await new Promise(function(r){ setTimeout(r, 40); }); w+=40; }
    var e1=__CRY.get().filter(function(x){ return x.m==='add'; }).length;
    return { fish:a, fishEv:e0, fishHowl:h0, cat:b, catEv:e1 }; })()`, '反恒绿自证');
  chk('C13', '这把尺子量得出「没有」：没登记仿声的键必须 0 声人声（只走合成音），登记过的键必须真到货（防恒绿）',
    !!neg && neg.fishEv === 0 && neg.fishHowl === 1 && neg.catEv === 2 && neg.cat > 0,
    neg ? 'call("fish") 返回 ' + neg.fish + 'ms、人声 enqueue ' + neg.fishEv + ' 条、走 animal() 兜底 ' + neg.fishHowl + ' 次' +
      ' · call("cat") 返回 ' + neg.cat + 'ms、人声 enqueue ' + neg.catEv + ' 条' : '页内没跑完');

  /* ---------- C9：静音时一分钱都不许花 ---------- */
  const mute = await ev(`(async function(){ var old=S.sound; S.sound=false; __CRY.clr();
    var a=AudioFX.call('cat',0), b=AudioFX.call('dog',1000);
    await new Promise(function(r){ setTimeout(r, 900); });
    var n=__CRY.get().filter(function(x){ return x.m==='add'||x.m==='tts'||x.m==='aud'; }).length;
    S.sound=old; var c=AudioFX.call('cat',0);
    await new Promise(function(r){ setTimeout(r, 80); });
    return { r1:a, r2:b, n:n, back:c }; })()`, '静音档仿声');
  chk('C9', '静音（S.sound=false）时 call 必须返回 0 且零 enqueue 零 play：静音就是静音，不许往队列里塞',
    !!mute && mute.r1 === 0 && mute.r2 === 0 && mute.n === 0 && mute.back > 0,
    mute ? '静音档 cat→' + mute.r1 + 'ms、dog(at=1000)→' + mute.r2 + 'ms · 等 900ms 后 enqueue/tts/aud ' + mute.n + ' 条 · 恢复声音后 cat→' + mute.back + 'ms' : '页内没跑完');
  await sleep(3000);   // 上面恢复声音那一声还排着定时器，等它跑完再走时序实测

  /* ---------- C10 / C11：没答对时按「再听一遍」（animals 与喂一喂两处） ---------- */
  await ev("(function(){ go('home'); renderHome(); launchGame('animals'); return 1; })()", '进动物乐园（重听探针）');
  let qr = false;
  for (let i = 0; i < 150 && !qr; i++) {
    qr = await ev("(Round.data&&Round.data.target&&document.querySelector('#wrap-animals [data-action=\"replay\"]'))?'y':'n'", '等一轮出题') === 'y';
    if (!qr) await sleep(100);
  }
  // dupSay 会把 900ms 内的同一句吞掉（题干刚念过），所以先等过这一档再按重听
  await sleep(1600);
  // 本轮目标随机，而「小鱼」根本没有仿声登记（CALL_CHANT 里没有 fish，那一格走的是合成音），
  // 拿它判「必须放出两声人声」会随机假红——所以把本轮目标钉成一条登记过的（选项按钮仍按
  // data-correct 判对，这里改的只是重听要放哪一声），钉不上就退回原来那一轮
  const rp = await ev(`(async function(){
    var tb = AudioFX.cryStats().table;
    var d = ANIMALS.filter(function(a){ return a.sound==='dog'; })[0];
    if(d && tb.dog){ Round.data.target = d; Round.data.speak = d.name + '在哪里？'; }
    var k = Round.data.target.sound, nm = Round.data.target.name;
    var ws = tb[k] || [], st = AudioFX.cryStats();
    __CRY.clr();
    document.querySelector('#wrap-animals [data-action="replay"]').click();
    var w = 0;
    while(w < 6000){ if(__CRY.get().filter(function(e){ return e.m==='tts'; }).length) break; await new Promise(function(r){ setTimeout(r, 60); }); w += 60; }
    await new Promise(function(r){ setTimeout(r, 700); });
    return { k:k, nm:nm, cry:ws.join('/'), lastMs: st.one(ws[ws.length-1] || ''), ev:__CRY.get() };
  })()`, '未答对按重听（animals）');
  const rAdds = all(rp && rp.ev, 'add');
  const rTts = of(rp && rp.ev, 'tts');
  const rAud = all(rp && rp.ev, 'aud');
  const rLast = rAdds[rAdds.length - 1];
  const rf = await ev("(function(){ go('home'); renderHome(); launchGame('feed'); return 1; })()", '进喂一喂（重听探针）');
  let qr2 = false;
  for (let i = 0; i < 150 && !qr2; i++) {
    qr2 = await ev("(Feed.pair&&document.querySelector('#wrap-feed [data-action=\"replay\"]'))?'y':'n'", '等喂一喂出题（重听）') === 'y';
    if (!qr2) await sleep(100);
  }
  await sleep(1600);
  const rp2 = await ev(REPLAYFEED + '()', '未答对按重听（喂一喂）');
  const r2Adds = all(rp2 && rp2.ev, 'add');
  const r2Tts = of(rp2 && rp2.ev, 'tts');
  const r2Aud = all(rp2 && rp2.ev, 'aud');
  const r2Last = r2Adds[r2Adds.length - 1];
  chk('C10', '没答对时按「再听一遍」必须真放出那一声**人声**叫（animals 与喂一喂两处，改前都只重念题干）',
    !!rTts && rAdds.length === 2 && !!r2Tts && r2Adds.length === 2,
    '动物乐园这一轮是' + (rp ? rp.nm : '?') + '（' + (rp ? rp.k : '?') + '，仿声 ' + (rp ? rp.cry : '-') + '）：人声 ' + rAdds.length +
      ' 声@+' + rAdds.map((e) => e.t).join('/+') + ' · 题干「' + (rTts ? rTts.x : '没念') + '」@' + at(rTts) +
      '；喂一喂这一轮是' + (rp2 ? rp2.name : '?') + '：人声 ' + r2Adds.length + ' 声@+' + r2Adds.map((e) => e.t).join('/+') +
      ' · 题干「' + (r2Tts ? r2Tts.x : '没念') + '」@' + at(r2Tts));
  chk('C11', '重听后排着的那句题干不许早于仿声念完：题干开口 ≥ 末声起点 + cryMs(末声)（两处，早一步题干头一个字就埋在叫声里）',
    !!rLast && !!rTts && !!r2Last && !!r2Tts &&
    rTts.t >= rLast.t + (rp.lastMs || 0) - 120 && r2Tts.t >= r2Last.t + (rp2 && rp2.lastMs || 0) - 120,
    'animals 末声@+' + (rLast ? rLast.t : '-') + 'ms + 该声 ' + (rp ? rp.lastMs : '-') + 'ms = +' + (rLast ? rLast.t + (rp.lastMs || 0) : '-') +
      ' vs 题干@+' + (rTts ? rTts.t : '-') + 'ms；喂一喂末声@+' + (r2Last ? r2Last.t : '-') + ' + ' + (rp2 ? rp2.lastMs : '-') +
      ' = +' + (r2Last ? r2Last.t + (rp2.lastMs || 0) : '-') + ' vs 题干@+' + (r2Tts ? r2Tts.t : '-') + 'ms');
  const audEv = { animals重听: rAud, feed重听: r2Aud };

  /* ---------- C7 / C8：答对以后那一整串 ---------- */
  await ev("(function(){ go('home'); renderHome(); launchGame('animals'); return 1; })()", '再开一局动物乐园');
  for (let i = 0; i < 150; i++) { if (await ev("Round.data&&Round.data.target?'y':'n'", '等出题（cat）') === 'y') break; await sleep(100); }
  const flow = await ev(FLOW + '("cat", 16000)', '动物乐园答对整串');
  await ev("(function(){ go('home'); renderHome(); launchGame('feed'); return 1; })()", '进喂一喂');
  let fd = false;
  for (let i = 0; i < 150 && !fd; i++) { fd = await ev("(Feed.pair&&document.querySelector('#wrap-feed .feed-food'))?'y':'n'", '等喂一喂出题') === 'y'; if (!fd) await sleep(100); }
  const ff = await ev(FLOWFEED + '(18000)', '喂一喂答对整串');

  function read_seq(f, isFeed) {
    if (!f || f.err || !f.ev) return null;
    const name = f.name;
    const adds = all(f.ev, 'add');
    const tts = all(f.ev, 'tts');
    const praise = tts.filter((e) => String(e.x || '').indexOf(name) === 0 && !/在哪里？$|吃什么？$/.test(e.x))[0];
    const nextq = tts.filter((e) => (isFeed ? /吃什么？$/.test(String(e.x || '')) : /在哪里？$/.test(String(e.x || '')))).slice(-1)[0];
    return { aud: all(f.ev, 'aud'), howl: all(f.ev, 'howl'), adds, tts, praise, nextq, first: adds[0], last: adds[adds.length - 1] };
  }
  const q7 = read_seq(flow, false), q8 = read_seq(ff, true);
  audEv['animals答对'] = (q7 && q7.aud) || [];
  audEv['feed答对'] = (q8 && q8.aud) || [];
  // 形状：人声叫（两声）→ 夸奖 → 下一题。三个时刻必须单调，且末声与夸奖都不能压在下一题上
  const mono = (q, one) => {
    if (!q || !q.praise || !q.first || !q.last || !q.nextq) return { ok: false, miss: '缺事件' };
    const arr = one || [];
    const endLast = q.last.t + (arr[arr.length - 1] || 0);
    const step = [
      ['仿声首声→夸奖', q.first.t, q.praise.t],
      ['夸奖→下一题', q.praise.t, q.nextq.t],
    ];
    const bad = step.filter(([, a, b]) => !(b > a));
    return { ok: !bad.length && q.nextq.t >= endLast - 40, bad, endLast };
  };
  const m7 = mono(q7, flow && flow.one), m8 = mono(q8, ff && ff.one);
  // C12 的尺子：夸奖这句产品自己估该念 praiseMs 毫秒，下一题不许早于「夸奖开口 + praiseMs」
  const praiseEnd = (q, f) => (q && q.praise && f ? q.praise.t + (f.praiseMs || 0) : -1);
  const p7 = praiseEnd(q7, flow), p8 = praiseEnd(q8, ff);
  chk('C7', '动物乐园答对后「人声叫 → 夸奖 → 下一题」时间戳单调，夸奖不许抢在首声前面',
    !!(q7 && m7.ok && q7.adds.length === 2),
    flow && flow.err ? flow.err : '小猫：人声 ' + (q7 ? q7.adds.length : 0) + ' 声@+' + (q7 ? q7.adds.map((e) => e.t).join('/+') : '') +
      '（cryMs ' + (flow && flow.one ? flow.one.join('/') : '-') + '） → 夸奖@' + (q7 && q7.praise ? at(q7.praise) : '无') +
      '「' + (q7 && q7.praise ? q7.praise.x : '') + '」 → 下一题@' + (q7 && q7.nextq ? at(q7.nextq) : '无') +
      '「' + (q7 && q7.nextq ? q7.nextq.x : '') + '」 · 等到换题 ' + (flow ? flow.nextAt : '-') + 'ms · 录音 ' +
      (q7 ? q7.aud.length : 0) + ' 次、animal() ' + (q7 ? q7.howl.length : 0) + ' 次' + (m7.bad && m7.bad.length ? ' · 倒序：' + m7.bad.map((b) => b[0]).join('/') : ''));
  chk('C8', '喂一喂答对后同一形状（那只 .feed-food 只认 pointerdown，所以选中必须靠真 pointer 事件量）',
    !!(q8 && q8.praise && q8.first && q8.last && q8.nextq && ff && ff.sel && m8.ok && q8.adds.length === 2),
    ff && ff.err ? ff.err : '喂 ' + (ff ? ff.name : '?') + ' 吃 ' + (ff ? ff.food : '?') + ' · 选中=' + (ff ? ff.sel : '?') +
      ' · 人声（' + (ff ? ff.cry : '-') + '）' + (q8 ? q8.adds.length : 0) + ' 声@+' + (q8 ? q8.adds.map((e) => e.t).join('/+') : '') +
      ' → 讲解@' + (q8 && q8.praise ? at(q8.praise) : '无') + '「' + (q8 && q8.praise ? q8.praise.x : '') + '」' +
      ' → 下一轮@' + (q8 && q8.nextq ? at(q8.nextq) : '无') + '（等 ' + (ff ? ff.nextAt : '-') + 'ms） · 录音 ' + (q8 ? q8.aud.length : 0) + ' 次');
  chk('C12', '下一题不得早于夸奖「念完」：夸奖开口 + sayMs(夸奖那句) ≤ 下一题开口（animals 与喂一喂两处）',
    !!(m7.ok && m8.ok) && p7 > 0 && p8 > 0 && (!q7 || q7.nextq.t >= p7 - 120) && (!q8 || q8.nextq.t >= p8 - 120),
    'animals 夸奖@+' + (q7 && q7.praise ? q7.praise.t : '-') + 'ms + sayMs ' + (flow ? flow.praiseMs : '-') + 'ms = +' + p7 +
      ' vs 下一题@+' + (q7 && q7.nextq ? q7.nextq.t : '-') + 'ms（提前 ' + (q7 && q7.nextq ? p7 - q7.nextq.t : '-') + 'ms）；' +
      '喂一喂夸奖@+' + (q8 && q8.praise ? q8.praise.t : '-') + ' + ' + (ff ? ff.praiseMs : '-') + ' = +' + p8 +
      ' vs 下一轮@+' + (q8 && q8.nextq ? q8.nextq.t : '-') + 'ms（提前 ' + (q8 && q8.nextq ? p8 - q8.nextq.t : '-') + 'ms）');

  /* ---------- C20：录音真的不进接力了（页内实测 <audio>.play() 计数） ---------- */
  const cnt = Object.keys(audEv).map((k) => k + ' ' + audEv[k].length + ' 次');
  const extraAud = Object.keys(audEv).reduce((a, k) => a + audEv[k].filter((e) => /^z_/.test(e.s || '')).length, 0);
  // 摘掉朗读引擎之后必须退回录音，而且不许炸——`call()` 里那句兜底写的是 return{} 上的方法名，
  // 裸调 animal(name) 是 ReferenceError，这一档就是专门把它逼出来的一条
  const fb = await ev(`(async function(){
    var keepT = window.AndroidTts, keepS = window.speechSynthesis;
    try{ delete window.AndroidTts; }catch(e){}
    try{ Object.defineProperty(window, 'speechSynthesis', { value: undefined, configurable: true }); }catch(e){}
    var r = { ready: AudioFX.ttsReady(), err:'', ms:0, aud:0, howl:0 };
    try{
      __CRY.clr();
      r.ms = AudioFX.call('cat', 0);
      await new Promise(function(x){ setTimeout(x, 700); });
      var g = __CRY.get();
      r.aud = g.filter(function(e){ return e.m==='aud'; }).length;
      r.howl = g.filter(function(e){ return e.m==='howl'; }).length;
      r.src = (g.filter(function(e){ return e.m==='aud'; })[0] || {}).s || '';
    }catch(e){ r.err = String(e && e.message || e); }
    try{ window.AndroidTts = keepT; Object.defineProperty(window, 'speechSynthesis', { value: keepS, configurable: true }); }catch(e){}
    return r; })()`, '无朗读引擎时退回录音');
  chk('C20', '页内实测：答对与重听四处全程 0 次录音播放；摘掉朗读引擎才许退回 z_*.mp3 且不许抛异常',
    extraAud === 0 && !!fb && !fb.err && fb.ready === false && fb.ms > 0 && fb.aud >= 1 && /^z_cat\.mp3$/.test(fb.src || ''),
    '四处 <audio>.play()：' + cnt.join(' / ') + ' · 其中 z_*.mp3 ' + extraAud + ' 次' +
      (fb ? '｜无引擎档 ttsReady=' + fb.ready + ' → call(cat) ' + fb.ms + 'ms、play ' + fb.aud + ' 次（' + (fb.src || '没放') + '）' +
        (fb.err ? '、抛了 ' + fb.err : '、没抛') : '｜页内没跑完'));

} catch (e) {
  chk('C18', '门自身跑完了（浏览器/导航/取数失败会红在这里）', false, String((e && (e.stack || e.message)) || e).split('\n').slice(0, 3).join(' ⏎ '));
} finally {
  chrome.kill('SIGKILL');
  try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 9, retryDelay: 120 }); } catch (e) {}
}

if (!rows.some((r) => r.id === 'C18')) {   // 正常跑完才补这条自证
  chk('C18', '门自身零脚本异常、每条 CDP 调用都按时返回、' + LIMIT.length + ' 条仿声逐条都跑到',
    perr.length === 0 && hangs.length === 0 && ran === LIMIT.length,
    (perr.length ? '异常 ' + perr.slice(0, 2).join(' | ') : '零异常') + ' · 逐条仿声跑到 ' + ran + '/' + LIMIT.length + ' 条' +
      (hangs.length ? ' · 卡死 ' + hangs.length + ' 次：' + hangs.slice(0, 2).join(' / ') : ' · 全部按时返回'));
}

// 门跑到一半挂了（改前对照就是这样）也必须凑满 20 项：项数一样的两趟才叫可比，
// 少几项的"改前红 6 条 / 改后绿 20 条"根本对不上账
const ALL = ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8', 'C9', 'C10', 'C11', 'C12', 'C13', 'C14', 'C15', 'C16', 'C17', 'C18', 'C19', 'C20'];
ALL.forEach((id) => { if (!rows.some((r) => r.id === id)) chk(id, '（门没跑到这一项）', false, '前面某一步挂了 → 这一项没判，不许当成"没这条判据"'); });

const num = (id) => +/C(\d+)/.exec(id)[1];
const bad = rows.filter((r) => !r.ok);
rows.sort((a, b) => num(a.id) - num(b.id)).forEach((r) => console.log((r.ok ? '  OK  ' : '  FAIL') + ' ' + r.id.padEnd(4) + ' ' + r.name.padEnd(46) + ' · ' + r.detail));
console.log('\n人声仿声门：' + rows.length + ' 项，非 success ' + bad.length + ' 个 → ' + (bad.length ? 'FAIL' : 'PASS'));
process.exit(bad.length ? 1 : 0);
