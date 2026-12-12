// 第三十批新增的强制门：家长中心「声音来源与许可」那几句写给家长的承诺，必须就是磁盘上那 14 个 mp3（V1–V16）
// 用法：node tools/_sound-credit-check.mjs（要 Chromium，路径靠 CHROME_BIN）；全过退出 0，有不过退出 1。
//
// V16 是第四十三批（用户点头改那句假话）加的：此前十五项核的全是那三个**数**（秒数区间、峰值上界、
// 条数、缺录音那条），没有一项看过「这一声到底走的是人声还是录音」这半句——第四十一批改成人声优先后
// 它就地成了假话，十五项照旧全绿。V16 把这句的先后对回 js/sound.js 的 call() 源码，两头都拦。
//
// 为什么要这一道（本批全都实测复现过，改前读数记在 docs/当前状态.md §3.31）：
//   家长中心那一节对着家长说了四件事，此前 **二十道门没有一道看过其中任何一件**
//   （`grep -rln "Heismark|sound-credit|署名" tools/*.mjs` 改前为空）：
//   ① 「剪到 2 秒上下」——本机 Chrome 逐条解码实测：最短 pig 0.67s、最长 horse 2.29s，
//      cow 1.22s、frog/goose 1.80s；「2 秒上下」对 pig 差了近三倍。
//   ② 「峰值统一到 −4dBFS」——实测峰值区间 −4.74 … **−3.47dBFS**，pig 高出 0.53dB，
//      14 条之间还散开 1.27dB，「统一」与「−4」两头都不成立。
//   ③ 「改造方式为…响度归一化」——实测综合响度 −13.9 … −24.9 LUFS（散开 11 LU，
//      朗读全库是 −17.5），这一族根本没做过响度归一化，只有峰值归一化做过。
//   ④ 「展开 14 条」的 14 是**写死的字面量**，紧跟在它后面的就是那份 14 行清单——
//      清单少一行/多一行，标题照旧说 14（同第二十九批「延长 5 分钟」、第二十七批「12/18 个百分点」那一形状）。
//   另两处结构性问题一并钉住：那份清单**没有动物键**，靠「数组顺序 == CALL_FILE 键顺序」对齐磁盘文件，
//   谁调一次顺序就会把作者署到别的动物名下（无声无息）；README「声音来源」那 14 行同样没有任何对账。
//
// 本批修的是：js/sound.js 新增 CALL_PEAK_DB（逐条实测峰值）+ callStats()，js/meta.js 那两句的
// 数字全部从 CALL_SECONDS / CALL_PEAK_DB / 清单条数现算，「响度归一化」改成真话，清单每行补上动物键；
// README 那句同步。**一栏音频文件都没动**（顶 AUDIO_CACHE 会让已装手机重下 23.6MB）。
// 写探针时注意：整段判据塞在 JS 模板字符串里，正则的 \d \s 必须写成 \\d \\s。
import fs from 'fs';
import path from 'path';
import os from 'os';
import { spawn } from 'child_process';

const ROOT = path.join(import.meta.dirname, '..');
const CHROME_BIN = process.env.CHROME_BIN || (typeof process.getBuiltinModule === 'function'
  ? ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/chromium-browser',
     '/usr/bin/chromium', '/usr/bin/google-chrome-stable', '/usr/bin/google-chrome', '/snap/bin/chromium'].find((p) => process.getBuiltinModule('fs').existsSync(p))
  : 'chromium') || 'chromium';
const PORT = 9355;
const rows = [];
function chk(id, name, pass, detail) { rows.push({ id, name, ok: !!pass, detail: String(detail == null ? '' : detail) }); }
const code = (f) => fs.readFileSync(path.join(ROOT, 'js', f), 'utf8').split('\n').map((l) => l.replace(/\/\/.*$/, '')).join('\n');
const lits = (s) => (s.match(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/g) || []).map((x) => x.slice(1, -1));

/* ===== node 侧：磁盘、三张表、署名清单、README ===== */
const SOUND = code('sound.js');
const META = code('meta.js');
const GAMES = code('games.js');
const README = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');

const callFile = [...(SOUND.match(/const CALL_FILE = \{([^}]*)\}/) || [, ''])[1].matchAll(/([a-z]+):1/g)].map((m) => m[1]);
const seconds = {}; (SOUND.match(/const CALL_SECONDS = \{([^}]*)\}/) || [, ''])[1]
  .match(/([a-z]+):([0-9.]+)/g).forEach((x) => { const m = /([a-z]+):([0-9.]+)/.exec(x); seconds[m[1]] = +m[2]; });
const pk = {}; const PKBLK = (SOUND.match(/const CALL_PEAK_DB = \{([^}]*)\}/) || [, ''])[1];
PKBLK.replace(/([a-z]+):(-?[0-9.]+)/g, (m, a, b) => { pk[a] = +b; return m; });
const diskFiles = fs.readdirSync(path.join(ROOT, 'audio')).filter((f) => /^z_[a-z]+\.mp3$/.test(f)).sort();
const diskKeys = diskFiles.map((f) => f.replace(/^z_/, '').replace(/\.mp3$/, ''));

// 署名清单：整份抠出来，每行现在是 [动物键, 中文名, 原文件名, 作者, 许可]
const cBlock = (META.match(/const SOUND_CREDITS = \[[\s\S]*?\n\];/) || [''])[0];
const credits = [...cBlock.matchAll(/\[\s*'([a-z]+)'\s*,\s*'([^']*)'\s*,\s*'([^']*)'\s*,\s*'([^']*)'\s*,\s*'([^']*)'\s*\]/g)]
  .map((m) => ({ k: m[1], cn: m[2], file: m[3].replace(/&amp;/g, '&'), au: m[4], lic: m[5] }));
// 应用里「有叫声」的动物（sound: 键）与键→中文名（游戏侧那份表是唯一来源）
const soundKeys = [...new Set([...GAMES.matchAll(/sound:'([a-z]+)'/g)].map((m) => m[1]))];
const nameOf = {};
[...GAMES.matchAll(/\{key:'([a-z]+)',\s*name:'([^']+)'/g)].forEach((m) => { if (!(m[1] in nameOf)) nameOf[m[1]] = m[2]; });
[...GAMES.matchAll(/\{animal:'([a-z]+)',\s*name:'([^']+)'/g)].forEach((m) => { if (!(m[1] in nameOf)) nameOf[m[1]] = m[2]; });
const missing = soundKeys.filter((k) => !callFile.includes(k));
// 从产品真值算出「家长面前该说的那两个数」——门自己不算第二套口径，只核对屏上说的是不是这个
const secVals = Object.keys(seconds).map((k) => seconds[k]);
const WANT_SPAN = secVals.length ? Math.min(...secVals).toFixed(1) + '~' + Math.max(...secVals).toFixed(1) : 'NO-TABLE';
const peakVals = Object.keys(pk).map((k) => pk[k]);
const WANT_PEAK = peakVals.length ? String(Math.ceil(Math.max(...peakVals))) : 'NO-TABLE';
const PEAKTXT = peakVals.length ? WANT_PEAK.replace('-', '−') : '（没有峰值表）';

// README 的两句承诺（一条在「声音来源」那段，一条在特性清单里那条 bullet）
const rmLines = README.split('\n').filter((l) => /dBFS|秒上下|动物叫声/.test(l)).join(' ');
const rmSpans = [...rmLines.matchAll(/([\d.]+)\s*~\s*([\d.]+)\s*秒/g)].map((m) => m[1] + '~' + m[2]);
const rmPeaks = [...rmLines.matchAll(/不高于\s*([−-]?[\d.]+)\s*dBFS/g)].map((m) => m[1].replace('−', '-'));
const rmCount = (rmLines.match(/(\d+)\s*条实测/) || [])[1] || '';
const rmHard = [/[\d.]+\s*秒上下/, /约\s*[\d.]+\s*秒/, /归一化到\s*[−-]?[\d.]+\s*dBFS/, /峰值拉到\s*[−-]?[\d.]+\s*dBFS/, /统一到\s*[−-]?[\d.]+\s*dBFS/]
  .filter((re) => re.test(rmLines));
const rmRows = [...README.matchAll(/\|\s*`z_([a-z]+)\.mp3`\s*\|\s*([^|]+?)\s*\|\s*\[([^\]]+)\]\([^)]+\)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|/g)]
  .map((m) => ({ k: m[1], cn: m[2], file: m[3].replace(/&amp;/g, '&'), au: m[4], lic: m[5] }));

/* V1 五方同数：磁盘 / CALL_FILE / CALL_SECONDS / CALL_PEAK_DB / 署名清单 */
const counts = [diskKeys.length, callFile.length, Object.keys(seconds).length, Object.keys(pk).length, credits.length];
chk('V1', '磁盘条数=CALL_FILE=CALL_SECONDS=CALL_PEAK_DB=署名清单（五方同数）',
  credits.length > 0 && Object.keys(pk).length > 0 && counts.every((x) => x === counts[0]),
  '磁盘 ' + diskKeys.length + ' · CALL_FILE ' + callFile.length + ' · CALL_SECONDS ' + Object.keys(seconds).length +
  ' · CALL_PEAK_DB ' + Object.keys(pk).length + ' · 署名清单 ' + credits.length);
/* V2 清单靠动物键对齐，不靠数组顺序；标题的条数必须由清单长度算出 */
const badMap = credits.filter((c) => !callFile.includes(c.k) || !diskKeys.includes(c.k) || !nameOf[c.k]);
const lenRef = (META.match(/SOUND_CREDITS\.length/g) || []).length;
chk('V2', '署名清单每一条的动物键都在 CALL_FILE 且 audio/z_<键>.mp3 真存在，条数由清单长度算',
  credits.length === callFile.length && badMap.length === 0 && lenRef >= 1,
  '对不上 ' + badMap.length + ' 条' + (badMap.length ? '：' + badMap.slice(0, 3).map((c) => c.k || '（无键）').join('/') : '') +
  ' · 引用 SOUND_CREDITS.length ' + lenRef + ' 次 · 清单键 ' + credits.map((c) => c.k).join(','));
/* V3 README 那张表与清单逐字段一致（按动物键对，不按行序） */
const rmDiff = [];
credits.forEach((c) => {
  const t = rmRows.filter((r) => r.k === c.k)[0];
  if (!t) return rmDiff.push(c.k + ' README 没有这一行');
  if (t.cn !== c.cn) rmDiff.push(c.k + ' 中文名 ' + t.cn + '/' + c.cn);
  if (t.file !== c.file) rmDiff.push(c.k + ' 原文件名');
  if (t.au !== c.au) rmDiff.push(c.k + ' 作者 ' + t.au + '/' + c.au);
  if (t.lic !== c.lic) rmDiff.push(c.k + ' 许可 ' + t.lic + '/' + c.lic);
});
const rmNumOk = rmSpans.length >= 2 && rmSpans.every((x) => x === WANT_SPAN) &&
  rmPeaks.length >= 2 && rmPeaks.every((x) => x === WANT_PEAK) && String(rmCount) === String(diskKeys.length);
chk('V3', 'README 那张表逐字段等于清单，且那两处承诺的数等于表算的数',
  rmRows.length === credits.length && rmDiff.length === 0 && rmNumOk,
  'README 行 ' + rmRows.length + ' · 清单行 ' + credits.length + ' · 字段不一致 ' + rmDiff.length + ' 处' +
  (rmDiff.length ? '：' + rmDiff.slice(0, 3).join(' / ') : '') +
  ' · README 秒=[' + (rmSpans.join(',') || '没读到') + '](应 ' + WANT_SPAN + ') 峰值=[' + (rmPeaks.join(',') || '没读到') + '](应 ' + PEAKTXT + ') 条数=' + (rmCount || '没读到') + '(应 ' + diskKeys.length + ')');
/* V4 许可只许那句列出的四种家族 */
const LICS = ['公有领域', 'CC0', 'CC BY', 'CC BY-SA'];
const licFam = (s) => s.indexOf('CC BY-SA') === 0 ? 'CC BY-SA' : s.indexOf('CC BY') === 0 ? 'CC BY' : s;
const oddLic = [...new Set(credits.map((c) => c.lic).filter((x) => LICS.indexOf(licFam(x)) < 0))];
chk('V4', '许可全落在那句列出的四种家族里', credits.length > 0 && oddLic.length === 0,
  '家族 ' + [...new Set(credits.map((c) => licFam(c.lic)))].join('/') + ' · 句外 ' + oddLic.length + ' 种' + (oddLic.length ? '：' + oddLic.join('/') : ''));
/* V5 屏上话术里不许出现写死的条数/秒数/峰值（字面量扫描——拼接结果与字面量一字不差，运行时抓不住） */
const HARDN = lits(META).filter((s) => /展开\s*\d+\s*条/.test(s));
const HARDSPAN = lits(META).filter((s) => /(剪到|约)\s*[\d.]+(\s*~\s*[\d.]+)?\s*(秒|上下)/.test(s) || /秒上下/.test(s));
const HARDDB = lits(META).filter((s) => /[\d.]+\s*dBFS/.test(s));
// 「响度归一化」这句实测不成立：14 条的综合响度散开 11 LU（−13.9 … −24.9 LUFS，朗读全库是 −17.5）
const HARDLU = lits(META).filter((s) => /响度归一化/.test(s));
const RMHARD = rmHard.length + HARDLU.length;
chk('V5', '家长中心与 README 那几句里的条数/秒数/峰值不许是写死的字面量，也不许说做过响度归一化',
  HARDN.length === 0 && HARDSPAN.length === 0 && HARDDB.length === 0 && HARDLU.length === 0 && rmHard.length === 0,
  '写死的条数 ' + HARDN.length + ' 处 · 写死的秒数 ' + HARDSPAN.length + ' 处 · 写死的 dBFS ' + HARDDB.length + ' 处 · 响度归一化 ' + HARDLU.length + ' 处 · README 写死 ' + rmHard.length + ' 处' +
  (HARDN.concat(HARDSPAN, HARDDB, HARDLU).length ? '：' + HARDN.concat(HARDSPAN, HARDDB, HARDLU).slice(0, 2).map((x) => '"' + x.slice(0, 40) + '"').join(' / ') : ''));
/* V6 表里不许出现 CALL_FILE 之外的孤儿键 */
const orphan = [...new Set(Object.keys(seconds).concat(Object.keys(pk)))].filter((k) => !callFile.includes(k));
chk('V6', 'CALL_SECONDS / CALL_PEAK_DB 不许有 CALL_FILE 之外的键', orphan.length === 0,
  '孤儿键 ' + orphan.length + ' 个' + (orphan.length ? '：' + orphan.join('/') : '') + ' · CALL_FILE ' + callFile.length + ' 条');
/* V7 「只有小鱼没有现成录音」这一句的名单必须就是那个差集 */
const wantMissing = missing.length === 1 ? (nameOf[missing[0]] || '?') : 'NO-' + missing.length;
chk('V7', '应用内的动物叫声键减 CALL_FILE 只剩一条（缺录音的那条）',
  missing.length === 1 && !!nameOf[missing[0]],
  '应用内 sound 键 ' + soundKeys.length + ' 个 · 无录音 ' + missing.length + ' 个：' + missing.map((k) => (nameOf[k] || '?') + '(' + k + ')').join('/') + ' → 屏上应写「只有' + wantMissing + '」');
/* V16 那句「谁优先」必须就是 call() 里的那个先后（第四十三批）
   第四十一批把这一声改成人声优先之后，开头半句「动物叫声用的是 Wikimedia Commons 上的真实录音」
   当场成了假话（四处实测 z_*.mp3 播放 0 次），而 V1–V15 全都只核那三个**数**，没人核这句**先后**。
   判据两头都拦：按源码现读 call() 里 chant(人声) 与 AudioFX.animal(录音) 谁在前 = 真值；
   屏上那句说「人声优先 + 录音兜底」= 说法。两者不一致就红——所以日后谁把 call() 换回录音优先
   而忘了改这句话，或反过来只改话不改代码，都当场抓到。 */
const callBody = (SOUND.match(/\n  function call\(name, ?at\)\{[\s\S]*?\n  \}/) || [''])[0];
const iChant = callBody.indexOf('chant(name');
const iAnimal = callBody.indexOf('AudioFX.animal(');
const voiceFirst = !!callBody && iChant >= 0 && (iAnimal < 0 || iChant < iAnimal);

/* ===== 浏览器侧：真页面渲染 + 真解码 ===== */
const boot = `
window.__err = [];
window.addEventListener('error', function(e){ window.__err.push(String(e.message || e.error)); });
window.__M = async function(list){
  var ac = new (window.AudioContext||window.webkitAudioContext)();
  var out = [];
  for(var i=0;i<list.length;i++){
    var bin = Uint8Array.from(atob(list[i][1]), function(c){ return c.charCodeAt(0); });
    var buf = await ac.decodeAudioData(bin.buffer);
    var ch = buf.getChannelData(0), m = 0;
    for(var j=0;j<ch.length;j++){ var v = ch[j] < 0 ? -ch[j] : ch[j]; if(v > m) m = v; }
    out.push([list[i][0], Math.round(buf.duration*1000)/1000, Math.round(20*Math.log10(m)*100)/100]);
  }
  return out;
};`;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'qiqu-sound-'));
const chrome = spawn(CHROME_BIN, ['--headless=new', '--disable-gpu', '--no-sandbox', '--mute-audio',
  '--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required',
  '--remote-debugging-port=' + PORT, '--user-data-dir=' + profile, 'about:blank'], { stdio: 'ignore' });
let result = null, fatal = '';
try {
  let wsUrl = null;
  for (let i = 0; i < 120 && !wsUrl; i++) {
    try {
      const j = await (await fetch('http://127.0.0.1:' + PORT + '/json/list')).json();
      const t = j.find((x) => x.type === 'page' && x.webSocketDebuggerUrl);
      if (t) wsUrl = t.webSocketDebuggerUrl;
    } catch (e) {}
    if (!wsUrl) await sleep(250);
  }
  if (!wsUrl) throw new Error('连不上 Chrome 调试端口');
  const sock = new WebSocket(wsUrl);
  await new Promise((res, rej) => { sock.onopen = res; sock.onerror = rej; });
  let mid = 0; const pend = new Map();
  sock.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } };
  const send = (method, params) => new Promise((res) => { const id = ++mid; pend.set(id, res); sock.send(JSON.stringify({ id, method, params: params || {} })); });
  await send('Runtime.enable'); await send('Page.enable');
  await send('Page.addScriptToEvaluateOnNewDocument', { source: boot });
  await send('Page.navigate', { url: 'file:///' + path.join(ROOT, 'index.html').replace(/\\/g, '/') });
  let ready = false;
  for (let i = 0; i < 160 && !ready; i++) {
    const r = await send('Runtime.evaluate', { expression: "(typeof AudioFX!=='undefined' && typeof go==='function' && document.readyState==='complete') ? 'y':'n'", returnByValue: true });
    ready = r.result && r.result.result && r.result.result.value === 'y';
    if (!ready) await sleep(200);
  }
  if (!ready) throw new Error('页面没起来（AudioFX/go 不在）');
  const files = diskFiles.map((f) => [f.replace(/^z_/, '').replace(/\.mp3$/, ''), fs.readFileSync(path.join(ROOT, 'audio', f)).toString('base64')]);
  const expr = `(async function(){
    var out = {checks: [], notes: [], measured: null, dom: null, err: []};
    function ck(n, ok, d){ out.checks.push([n, !!ok, String(d == null ? '' : d)]); }
    function txt(e){ return e ? (e.textContent||'').replace(/\\s+/g,' ').trim() : ''; }
    try{
      go('parent'); renderParent();
      var sec = Array.prototype.slice.call(document.querySelectorAll('#wrap-parent .parent-sec'))
        .filter(function(s){ var h=s.querySelector('h3'); return h && /声音来源/.test(h.textContent); })[0];
      if(!sec){ ck('V0 这一节渲染出来了', false, '找不到「声音来源与许可」这一节'); return out; }
      var det = sec.querySelector('details.sound-credit');
      var summary = det ? txt(det.querySelector('summary')) : '';
      var noteRows = det ? Array.prototype.slice.call(det.querySelectorAll('.usage-note'))
        .filter(function(e){ return /《/.test(e.textContent || ''); }).length : -1;
      var sent = txt(sec.querySelector('.usage-note'));
      out.dom = { summary: summary, sent: sent, noteRows: noteRows };
      var mN = /展开\\s*(\\d+)\\s*条/.exec(summary);
      var mS = /剪到\\s*([\\d.]+)\\s*~\\s*([\\d.]+)\\s*秒/.exec(sent);
      var mP = /不高于\\s*([\\u2212-]?[\\d.]+)\\s*dBFS/.exec(sent);
      var gotPeak = mP ? mP[1].replace(/\\u2212/g, '-') : '';
      var mF = /只有\\s*([\\u4e00-\\u9fa5]{1,4})\\s*没有现成录音/.exec(sent);
      var N = ${JSON.stringify(credits.length)};
      ck('V8 标题里的条数 = 清单条数 = 磁盘条数 = 渲染出的署名行数',
        !!mN && +mN[1] === N && noteRows === N,
        '标题 "' + (mN ? mN[1] : '没读到') + '" · 清单 ' + N + ' · 屏上渲染 ' + noteRows + ' 行');
      ck('V9 屏上那句的秒数区间 = CALL_SECONDS 现算的 min~max',
        !!mS && (mS[1] + '~' + mS[2]) === ${JSON.stringify(WANT_SPAN)},
        '屏上 ' + (mS ? mS[1] + '~' + mS[2] + ' 秒' : '没读到秒数') + ' · 表算应 ' + ${JSON.stringify(WANT_SPAN)} + ' 秒');
      ck('V10 屏上那句的峰值上界 = CALL_PEAK_DB 现算的上界',
        !!mP && gotPeak === ${JSON.stringify(WANT_PEAK)},
        '屏上 "' + (mP ? mP[1] : '没读到') + 'dBFS' + '" · 表算应 ' + ${JSON.stringify(PEAKTXT)} + 'dBFS');
      ck('V11 那句点名「没有现成录音」的动物 = 差集里那一条',
        !!mF && mF[1] === ${JSON.stringify(wantMissing)},
        '屏上说「只有 ' + (mF ? mF[1] : '没读到') + '」· 差集应 ' + ${JSON.stringify(wantMissing)});
      var hr = 0, hrMiss = [];
      ${JSON.stringify(soundKeys)}.forEach(function(k){ if(AudioFX.hasReal(k)) hr++; else hrMiss.push(k); });
      ck('V12 hasReal 与 CALL_FILE 逐条一致（应用内每一条动物都要表态）',
        hr === ${JSON.stringify(callFile.length)} && hrMiss.join(',') === ${JSON.stringify(missing.join(','))},
        'hasReal 为真 ' + hr + ' 条 · 为假 ' + hrMiss.join('/') + ' · animal(fish) 返回 ' + (function(){ try{ return String(Math.round(AudioFX.animal('fish')*100)/100); }catch(e){ return 'THROW ' + e.message; } })());
      var meas = await window.__M(${JSON.stringify(files).replace(/"REPL"/g, '"')});
      out.measured = meas;
      var CS = ${JSON.stringify(seconds)}, PK = ${JSON.stringify(pk)};
      var worstT = 0, worstName = '', overPk = [], maxPk = -99, minDur = 99, maxDur = -99, hit = 0, worstPk = 0, worstPkName = '';
      meas.forEach(function(x){
        var k = x[0];
        if(!(k in CS) || !(k in PK)) return;
        hit++;
        var d = Math.abs(x[1] - CS[k]); if(d > worstT){ worstT = d; worstName = k; }
        var dp = Math.abs(x[2] - PK[k]); if(dp > worstPk){ worstPk = dp; worstPkName = k; }
        if(x[2] > maxPk) maxPk = x[2];
        if(x[1] < minDur) minDur = x[1];
        if(x[1] > maxDur) maxDur = x[1];
        if(x[2] > +${JSON.stringify(WANT_PEAK)}) overPk.push(k + ' ' + x[2]);
      });
      ck('V13 磁盘真实时长与 CALL_SECONDS 逐条对账（差 ≤0.06s）',
        meas.length === ${JSON.stringify(diskKeys.length)} && hit === ${JSON.stringify(diskKeys.length)} && worstT <= 0.06,
        '解出 ' + meas.length + '/' + ${JSON.stringify(diskKeys.length)} + ' 条 · 两张表都覆盖 ' + hit + ' 条 · 最大偏差 ' + (worstName || '无') + ' ' + (worstT*1000).toFixed(0) + 'ms · 实测区间 ' + (hit ? minDur + '~' + maxDur : '没读到') + 's');
      ck('V14 磁盘真实峰值逐条等于 CALL_PEAK_DB（差 ≤0.3dB），一条都不许越过屏上承诺的上界，上界也不许随手放宽',
        hit === ${JSON.stringify(diskKeys.length)} && worstPk <= 0.3 && overPk.length === 0 && (+${JSON.stringify(WANT_PEAK)} - maxPk) <= 1.0,
        '表↔磁盘最大差 ' + worstPkName + ' ' + worstPk.toFixed(2) + 'dB · 上界 ' + ${JSON.stringify(PEAKTXT)} + 'dBFS · 实测最响 ' + maxPk + 'dBFS（余量 ' + ((+${JSON.stringify(WANT_PEAK)} - maxPk).toFixed(2)) + 'dB）· 越界 ' + overPk.length + ' 条' + (overPk.length ? '：' + overPk.join('/') : ''));
      // V16 那句的「谁优先」对回 call() 的源码先后（真值在 node 侧现读，门不在页内另立一套口径）
      var vVoice = /叫声优先[^。；]{0,30}(系统语音|人声)/.test(sent);
      var vFall = /(真实录音|录音)[^。；]{0,30}兜底/.test(sent);
      var vOld = /叫声用的是[^。；]{0,24}(真实录音|Wikimedia)/.test(sent);
      var said = vVoice && vFall && !vOld;
      ck('V16 那句说的「谁优先」== call() 源码里的先后（人声优先与录音优先两头都拦）',
        ${JSON.stringify(voiceFirst)} && ${JSON.stringify(!!callBody)} && said === ${JSON.stringify(voiceFirst)},
        'call() 现读：chant 在第 ' + ${JSON.stringify(iChant)} + ' 字、AudioFX.animal 在第 ' + ${JSON.stringify(iAnimal)} +
        ' 字 → 真值「' + (${JSON.stringify(voiceFirst)} ? '人声优先' : '录音优先') + '」· 屏上那句：人声优先=' + vVoice +
        ' 录音兜底=' + vFall + ' 旧假话形状=' + vOld + ' → 说法「' + (said ? '人声优先' : '录音优先') + '」');
    }catch(e){
      ck('V0 探针没抛异常', false, e.message + ' @ ' + String(e.stack||'').split('\\n')[1]);
    }finally{
      out.err = (window.__err || []).slice(0, 3);
    }
    return out;
  })()`;
  const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error('页内异常：' + JSON.stringify(r.exceptionDetails).slice(0, 400));
  result = r.result && r.result.result && r.result.result.value;
  if (!result) throw new Error('页内没返回结果');
  result.checks.forEach(([n, ok, d]) => chk(n.split(' ')[0], n, ok, d));
} catch (e) {
  fatal = e.message;
} finally {
  try { chrome.kill(); } catch (e) {}
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) {}
}

/* ===== 输出 ===== */
const mdur = result && result.measured && result.measured.length
  ? Math.min(...result.measured.map((x) => x[1])) + '~' + Math.max(...result.measured.map((x) => x[1])) + 's · 峰值 最响 ' +
    Math.max(...result.measured.map((x) => x[2])) + ' / 最轻 ' + Math.min(...result.measured.map((x) => x[2])) + 'dBFS'
  : '（没解出来）';
console.log('磁盘 ' + diskKeys.length + ' 条 z_*.mp3 在浏览器里实测：' + mdur);
console.log('表（真值来源）：CALL_SECONDS ' + Object.keys(seconds).length + ' 条 → ' + WANT_SPAN + ' 秒 · CALL_PEAK_DB ' + Object.keys(pk).length + ' 条 → 上界 ' + PEAKTXT + 'dBFS');
console.log('署名清单 ' + credits.length + ' 条 · README 表 ' + rmRows.length + ' 行 · README 两处承诺 秒=[' + (rmSpans.join(',') || '没读到') + '] 峰值=[' + (rmPeaks.join(',') || '没读到') + '] 条数=' + (rmCount || '没读到'));
if (result && result.dom) console.log('屏上：标题 "' + result.dom.summary + '" · 署名 ' + result.dom.noteRows + ' 行');
if (result && result.dom) console.log('屏上：句子 "' + result.dom.sent.slice(0, 120) + '…"');
if (result && result.err && result.err.length) console.log('页内脚本错误 ' + result.err.length + ' 条：' + result.err.join(' / '));
chk('V15', '全程零脚本错误', !!result && (result.err || []).length === 0,
  fatal ? '门外异常：' + fatal.slice(0, 120) : (result ? '脚本错误 ' + (result.err || []).length + ' 条' : '没跑起来'));
if (fatal) console.log('异常：' + fatal.slice(0, 400));
const bad = rows.filter((x) => !x.ok).map((x) => x.id);
rows.forEach((x) => console.log((x.ok ? 'OK  ' : 'FAIL') + ' ' + x.id + ' ' + x.name + '：' + x.detail));
console.log('声音来源门：' + rows.length + ' 项，非 success ' + bad.length + ' 个' + (bad.length ? '：' + bad.join(' | ') : '') + ' → ' + (bad.length ? 'FAIL' : 'PASS'));
process.exit(bad.length ? 1 : 0);
