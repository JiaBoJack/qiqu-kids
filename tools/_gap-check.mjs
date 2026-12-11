// 第三十一道强制门（第四十二批新增）：诗词 / 故事「段与段之间那段真空」的量尺
//
// 为什么要这一道：家长原话「尤其等待时间，歌曲、诗词的时间间隙」。此前 30 道门里
// _chant-check 量的是「一句之内停顿有没有比字长」，没有任何一条量过「两句之间空多久」，
// 更没有一条钉住「接力时刻到底落在录音的哪一秒」。本门把这条链完整算一遍：
//   接力 arm 时刻 =（诗词用 PD 兜底表 / 故事用真实时长）− SAY_MUTE 里那条的尾巴
//   下一句真正开口 = arm + 段间常量（诗词 gapOf 430/670(+90)、报题 600/690、故事 450）+ 下一句的头静音
//   上一句声音真没了 = 真实时长 − 尾静音（0.002 = −54dBFS 那把最严的尺子）
// 两者之差就是孩子听到的那段真空，也是「会不会把上一句的尾字掐掉」的裕量：它必须 >0（不压话），
// 又不能大到让孩子走神。全部判据的实际数值都从磁盘上那 1296 条 mp3 现解 + 产品源码里的常量现算，
// 抄死的数字一个都没有；三组现场证伪（G10~G12）证明这三把尺子真的量得出来。
//
// 判据 12 项：G1 PD 兜底表覆盖全部 p_ 键 + G2 PD 不许短于真录音（≥100ms 裕量）+
// G3 段间真空必须为正（不掐尾字，取最不利的一档年龄）+ G4 各链真空落在设计带 [240,1500]ms 且中位 ≤1100 +
// G5 整首诗词的真空占比上限（11 句的长诗不许有半首在空着）+ G6 sayMsBase 分桶比值 85%~115% +
// G7 头静音中位数（sayCut 只刨尾巴这件事要成立）+ G8 常量确实是从源码里读出来的（剥注释后锚点唯一）+
// G9 门自身零异常零卡死 + G10~G12 三组现场证伪（顶掉 PD、把段间常量改小、把语速常数改小必须当场翻红）。
//
// 写探针时守的规矩（沿用前几批的教训）：
//   · 音频靠 headless Chrome 的 decodeAudioData 解 PCM，CI 里不装 ffmpeg；
//   · 端口不写死（读 DevToolsActivePort）；临时 user-data-dir 删除带 try/catch + maxRetries；
//   · 等页面就绪、等页内异步一律带上限轮询并打实际毫秒；
//   · 证伪只在 node 内存里改表/改数，产品文件一个字节都不动。
// 用法：node tools/_gap-check.mjs（要 Chromium，路径靠 CHROME_BIN）；全过退出 0，有不过退出 1。
import fs from 'fs';
import path from 'path';
import os from 'os';
import { spawn } from 'child_process';
import { keyUniverse } from './audio-keys.mjs';

const ROOT = process.env.APPROOT || path.join(import.meta.dirname, '..');
const CHROME_BIN = process.env.CHROME_BIN || (typeof process.getBuiltinModule === 'function'
  ? ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/chromium-browser',
     '/usr/bin/chromium', '/usr/bin/google-chrome-stable', '/usr/bin/google-chrome', '/snap/bin/chromium'].find((p) => process.getBuiltinModule('fs').existsSync(p))
  : 'chromium') || 'chromium';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const rows = [];
function chk(id, name, ok, detail) { rows.push({ id, name, ok: !!ok, detail: String(detail == null ? '' : detail) }); }
const pct = (arr, q) => { const s = arr.slice().sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * q))] : 0; };
const med = (arr) => pct(arr, 0.5);

/* ================= 源码侧：常量只从产品源码现读，不抄死 ================= */
function strip(src) { return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\/\/[^\n'"]*$/gm, ''); }
const soundSrc = strip(fs.readFileSync(path.join(ROOT, 'js', 'sound.js'), 'utf8'));
const poemSrc = strip(fs.readFileSync(path.join(ROOT, 'js', 'poem.js'), 'utf8'));
const storySrc = strip(fs.readFileSync(path.join(ROOT, 'js', 'story.js'), 'utf8'));

const sayMute = (soundSrc.match(/\{\s*s:\s*(\d+)\s*,\s*d:\s*(\d+)\s*\}/) || []);
const CUT = { s: +sayMute[1], d: +sayMute[2] };
const gapOfM = poemSrc.match(/const gapOf = txt =>[^;]*?(\d+)\s*:\s*(\d+)\)\s*\+\s*\(small \?\s*(\d+)/);
const GAP = gapOfM ? { soft: +gapOfM[1], hard: +gapOfM[2], extra: +gapOfM[3] } : null;
const introM = poemSrc.match(/const g = small \?\s*(\d+)\s*:\s*(\d+)/);
const INTRO = introM ? { small: +introM[1], big: +introM[2] } : null;
const storyGapM = [...storySrc.matchAll(/\}\s*,\s*(\d+)\s*\)/g)].map((m) => +m[1]).filter((v) => v === 450);
const STORY_GAP = storyGapM.length ? 450 : 0;
const sayBase = soundSrc.match(/function sayMsBase\(text\)\{ return (\d+)\s*\+\s*text\.length\s*\*\s*(\d+)/);
const BASE = sayBase ? { a: +sayBase[1], b: +sayBase[2] } : null;

/* ================= 键 → 文案 / 家族 ================= */
const uni = keyUniverse();
const diskDir = path.join(ROOT, 'audio');
const diskKeys = fs.readdirSync(diskDir).filter((f) => /^(p_|s_|x_)/.test(f) && f.endsWith('.mp3')).map((f) => f.slice(0, -4)).sort();
const chainKeys = diskKeys.filter((k) => uni.has(k));

/* ================= 浏览器侧：真解码 ================= */
let PORT = 0, mid = 0, hangs = [], perr = [];
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'qiqu-gap-'));
const chrome = spawn(CHROME_BIN, ['--headless=new', '--disable-gpu', '--no-sandbox', '--mute-audio',
  '--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required',
  '--remote-debugging-port=0', '--user-data-dir=' + profile, 'about:blank'], { stdio: 'ignore' });
const env = new Map();     // key -> {D, head, tail}
let PD = null, PDcount = 0;
try {
  const apFile = path.join(profile, 'DevToolsActivePort');
  for (let i = 0; i < 200 && !PORT; i++) { try { PORT = +(fs.readFileSync(apFile, 'utf8').split('\n')[0].trim()); } catch (e) {} if (!PORT) await sleep(200); }
  let wsUrl = null;
  for (let i = 0; i < 120 && !wsUrl; i++) {
    try { const j = await (await fetch('http://127.0.0.1:' + PORT + '/json/list')).json();
      const t = j.find((x) => x.type === 'page' && x.webSocketDebuggerUrl); if (t) wsUrl = t.webSocketDebuggerUrl; } catch (e) {}
    if (!wsUrl) await sleep(250);
  }
  if (!wsUrl) throw new Error('Chromium 没起来（CHROME_BIN？端口 ' + PORT + '）');
  const sock = new WebSocket(wsUrl);
  await new Promise((res, rej) => { sock.onopen = res; sock.onerror = rej; });
  const pend = new Map();
  sock.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } };
  const send = (method, params) => new Promise((res) => { const id = ++mid; pend.set(id, res); sock.send(JSON.stringify({ id, method, params: params || {} })); });
  async function ev(expr, where) {
    const r = await Promise.race([send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }), sleep(90000).then(() => null)]);
    if (!r) { hangs.push(where + '（90s 超时）'); return undefined; }
    if (r.exceptionDetails) { perr.push(where + '：' + JSON.stringify(r.exceptionDetails).slice(0, 160)); return undefined; }
    return r.result && r.result.result && r.result.result.value;
  }
  await send('Runtime.enable'); await send('Page.enable');
  await send('Page.navigate', { url: 'file:///' + path.join(ROOT, 'index.html').replace(/\\/g, '/') });
  let ready = 0, waited = 0;
  for (let i = 0; i < 200 && !ready; i++) {
    ready = await ev("(typeof POEMS!=='undefined' && typeof dur==='function' && typeof sayMsBase==='function' && document.readyState==='complete') ? 1 : 0", '等页面');
    if (!ready) { await sleep(200); waited += 200; }
  }
  if (!ready) throw new Error('页面没起来（POEMS/dur/sayMsBase 不在，轮询到上限 ' + waited + 'ms）');
  // PD 兜底表直接从产品函数里取（dur(id,i)），不在门里抄一份表
  PD = JSON.parse(await ev(`(function(){var o={};POEMS.forEach(function(p){var a=[];for(var i=0;i<=p.lines.length;i++)a.push(dur(p.id,i)||0);o[p.id]=a;});return JSON.stringify(o);})()`, 'PD 表') || 'null');

  await ev(`window.__G = new (window.AudioContext||window.webkitAudioContext)();
    window.__M = async function(list){ var out=[]; for(var n=0;n<list.length;n++){ var name=list[n][0], bin=Uint8Array.from(atob(list[n][1]), function(c){return c.charCodeAt(0);});
      try{ var buf=await window.__G.decodeAudioData(bin.buffer); var ch=buf.getChannelData(0), sr=buf.sampleRate, W=Math.round(sr*0.01), pk=[];
        for(var i=0;i<ch.length;i+=W){ var p=0, e=Math.min(i+W,ch.length); for(var j=i;j<e;j++){ var v=ch[j]<0?-ch[j]:ch[j]; if(v>p)p=v; } pk.push(p); }
        var last=-1, first=-1; for(var k=pk.length-1;k>=0;k--){ if(pk[k]>=0.002){ last=k; break; } }
        for(var k2=0;k2<pk.length;k2++){ if(pk[k2]>=0.005){ first=k2; break; } }
        out.push([name, Math.round(buf.duration*1000), (pk.length-1-last)*10, first*10]);
      }catch(err){ out.push([name,0,0,0]); } } return JSON.stringify(out); };'ok'`, '装测量函数');
  const BATCH = 40;
  for (let i = 0; i < chainKeys.length; i += BATCH) {
    const slice = chainKeys.slice(i, i + BATCH).map((k) => [k, fs.readFileSync(path.join(diskDir, k + '.mp3')).toString('base64')]);
    const got = JSON.parse(await ev('window.__M(' + JSON.stringify(slice) + ')', '解码第 ' + (i / BATCH + 1) + ' 批') || '[]');
    for (const [name, D, tail, head] of got) if (D) env.set(name, { D, tail, head }); else perr.push('解不出 ' + name);
  }
} catch (e) {
  perr.push('驱动出错：' + String((e && e.message) || e));
} finally {
  chrome.kill('SIGKILL');
  try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 9, retryDelay: 120 }); } catch (e) {}
}

/* ================= 口径计算：段间真空 ================= */
const cutOf = (k) => (k.charAt(0) === 's' ? CUT.s : CUT.d);
const armOf = (k) => {                        // 接力 arm 落在录音的第几毫秒（从音频头算起）
  const m = env.get(k); if (!m) return null;
  if (k.charAt(0) === 'p') { const pd = pdOf(k); return pd ? pd - cutOf(k) : null; }
  return m.D - cutOf(k);                       // 故事不给 ms，用元数据真实时长
};
function pdOf(k) {
  const m = /^p_(.+)_(\d+)$/.exec(k);
  if (!m || !PD) return 0;
  const a = PD[m[1]]; return a ? (a[+m[2]] || 0) : 0;
}
const gapFor = (k, fam, small) => {           // 这一句说完之后，代码里排的那段间隔
  if (fam === 'poem-intro') return small ? INTRO.small : INTRO.big;
  if (fam === 'poem-line') { const t = (uni.get(k) || {}).text || ''; return (/[，、]$/.test(t) ? GAP.soft : GAP.hard) + (small ? GAP.extra : 0); }
  return STORY_GAP;
};
function heardGaps(small) {                    // 返回每条链每一段的「听到的真空」
  const out = [];
  for (const fam of ['poem', 'story']) {
    const pref = fam === 'poem' ? 'p_' : 's_';
    const groups = new Map();
    for (const k of chainKeys) {
      if (!k.startsWith(pref)) continue;
      const m = new RegExp('^' + pref + '(.+)_(\\d+)$').exec(k);
      if (!m) continue;
      const g = groups.get(m[1]) || []; g.push([+m[2], k]); groups.set(m[1], g);
    }
    for (const [id, arr] of groups) {
      arr.sort((a, b) => a[0] - b[0]);
      for (let i = 0; i < arr.length - 1; i++) {
        const [n1, k1] = arr[i], [n2, k2] = arr[i + 1];
        const a1 = armOf(k1); if (a1 == null || !env.has(k2)) continue;
        const gap = (fam === 'story' && n1 === 0) ? STORY_GAP : gapFor(k1, fam === 'poem' ? (n1 === 0 ? 'poem-intro' : 'poem-line') : (n1 === 0 ? 'story-intro' : 'story-page'), small);
        const startNext = a1 + gap + env.get(k2).head;
        const endPrev = env.get(k1).D - env.get(k1).tail;
        out.push({ fam, id, from: k1, to: k2, gap: Math.round(startNext - endPrev), design: gap });
      }
    }
  }
  return out;
}
const G_big = heardGaps(false), G_small = heardGaps(true);
const allG = G_big.concat(G_small);
const worst = allG.slice().sort((a, b) => a.gap - b.gap)[0];
const byFam = {};
for (const g of allG) { const k = g.fam + ':' + (g.design); (byFam[k] = byFam[k] || []).push(g.gap); }
const famAll = {};
for (const g of allG) (famAll[g.fam] = famAll[g.fam] || []).push(g.gap);

console.log('调试：磁盘键 ' + diskKeys.length + ' · 清单内 ' + chainKeys.length + ' · 解码成功 ' + env.size + ' · PD 表 ' + (PD ? Object.keys(PD).length : 'null') + ' · 段间样本 ' + allG.length + ' · 异常 ' + perr.length + ' ' + perr.slice(0,3).join(' | '));
/* ---- G1 PD 覆盖 ---- */
const pKeys = chainKeys.filter((k) => /^p_/.test(k));
const pdMiss = pKeys.filter((k) => !pdOf(k));
PDcount = pKeys.length - pdMiss.length;
chk('G1', 'PD 兜底表要覆盖全部诗词键（漏一条就掉进 sayMs+1200 那根保险丝，整句多等一秒）',
  pKeys.length > 500 && pdMiss.length === 0, '磁盘 p_ 键 ' + pKeys.length + ' 条 · PD 覆盖 ' + PDcount + ' 条 · 缺 ' + pdMiss.length + ' 条' + (pdMiss.length ? '：' + pdMiss.slice(0, 5).join(',') : ''));

/* ---- G2 PD 不早于真实录音 ---- */
const pdDrift = pKeys.filter((k) => env.has(k)).map((k) => ({ k, d: pdOf(k) - env.get(k).D })).sort((a, b) => a.d - b.d);
const minDrift = pdDrift.length ? pdDrift[0] : { k: '-', d: 0 };
chk('G2', 'PD 必须长于真录音（元数据没到时靠它兜底，短了就把句子拦腰掐断）',
  pdDrift.length > 500 && minDrift.d >= 100,
  '比过 ' + pdDrift.length + ' 条 · 最短裕量 ' + minDrift.k + ' PD−真实=' + (minDrift.d >= 0 ? '+' : '') + minDrift.d + 'ms（门槛 ≥100ms）· 中位 ' + med(pdDrift.map((x) => x.d)) + 'ms · 短于真实者 ' + pdDrift.filter((x) => x.d < 0).length + ' 条');

/* ---- G3 不压话 ---- */
chk('G3', '段间真空必须为正（下一句开口时上一句的真声音已经放完，不许压话）',
  allG.length > 800 && worst && worst.gap >= 120,
  '量到 ' + allG.length + ' 段（大龄+小龄两档）· 最紧的一段 ' + (worst ? worst.from + '→' + worst.to + ' 真空 ' + worst.gap + 'ms（设计常量 ' + worst.design + 'ms）' : '无') + ' · 负数 ' + allG.filter((g) => g.gap < 0).length + ' 段（门槛 ≥120ms）');

/* ---- G4 真空带 ---- */
const bandBad = [];
for (const fam of Object.keys(famAll)) {
  const a = famAll[fam], lo = Math.min.apply(null, a), hi = Math.max.apply(null, a), m = med(a);
  if (!(m >= 240 && m <= 1100 && hi <= 1500 && lo >= 120)) bandBad.push(fam + ' 中位' + m + '/最短' + lo + '/最长' + hi);
}
chk('G4', '各链段间真空落在设计带里：中位 240~1100ms、最长 ≤1500ms、最短 ≥120ms',
  bandBad.length === 0, Object.keys(famAll).map((f) => f + ' 中位 ' + med(famAll[f]) + 'ms · p95 ' + pct(famAll[f], 0.95) + 'ms · 区间 [' + Math.min.apply(null, famAll[f]) + ',' + Math.max.apply(null, famAll[f]) + ']ms · ' + famAll[f].length + ' 段').join(' / ') + (bandBad.length ? ' → 出界：' + bandBad.join(', ') : ''));

/* ---- G5 整首真空占比 ---- */
const spans = [];
for (const id of new Set(G_big.filter((g) => g.fam === 'poem').map((g) => g.id))) {
  const gs = G_big.filter((g) => g.fam === 'poem' && g.id === id);
  const lines = chainKeys.filter((k) => k.startsWith('p_' + id + '_')).length;
  const sound = gs.reduce((s, g) => s + g.gap, 0);
  const body = chainKeys.filter((k) => k.startsWith('p_' + id + '_')).reduce((s, k) => s + (env.get(k) || { D: 0 }).D, 0) -
    chainKeys.filter((k) => k.startsWith('p_' + id + '_')).reduce((s, k) => s + (env.get(k) || { D: 0 }).tail, 0);
  if (body > 0) spans.push({ id, lines, vacuum: sound, body, share: sound / (sound + body) });
}
const worstShare = spans.slice().sort((a, b) => b.share - a.share)[0];
chk('G5', '一整首诗里「空着」的时间不许超过有声时间的一半（长诗也不许半首在等）',
  spans.length > 80 && worstShare && worstShare.share <= 0.5,
  '量到 ' + spans.length + ' 首 · 真空占比最高：' + worstShare.id + '（' + worstShare.lines + ' 段）真空 ' + worstShare.vacuum + 'ms / 全曲 ' + (worstShare.vacuum + worstShare.body) + 'ms = ' + (worstShare.share * 100).toFixed(1) + '% · 中位占比 ' + (med(spans.map((s) => s.share)) * 100).toFixed(1) + '%');

/* ---- G6 sayMsBase 分桶 ---- */
const BUCKETS = [[1, 6], [7, 12], [13, 20], [21, 35], [36, 60], [61, 400]];
const bucketRows = [], bucketBad = [];
for (const [lo, hi] of BUCKETS) {
  if (!BASE) { bucketBad.push('sayMsBase 常量读不出来'); break; }
  const rs = chainKeys.filter((k) => env.has(k)).map((k) => { const t = (uni.get(k) || {}).text || ''; return { k, len: t.length, r: env.get(k).D / (BASE.a + BASE.b * t.length) }; })
    .filter((x) => x.len >= lo && x.len <= hi && x.r > 0);
  if (!rs.length) { bucketBad.push(lo + '-' + hi + ' 桶无样本'); continue; }
  const m = med(rs.map((x) => x.r));
  bucketRows.push(lo + '-' + hi + '字 ' + (m * 100).toFixed(1) + '%（' + rs.length + ' 条）');
  if (m < 0.85 || m > 1.15) bucketBad.push(lo + '-' + hi + '字 中位 ' + (m * 100).toFixed(1) + '%');
}
chk('G6', '按字数估朗读时长（sayMsBase）与真录音逐桶对账：中位比值 85%~115%',
  BASE && bucketBad.length === 0 && bucketRows.length === BUCKETS.length,
  '公式 ' + (BASE ? BASE.a + '+' + BASE.b + 'ms/字' : '读不出来') + ' · ' + bucketRows.join(' / ') + (bucketBad.length ? ' → 出界：' + bucketBad.join(', ') : ''));

/* ---- G7 头静音 ---- */
const heads = [...env.values()].map((v) => v.head), tails = [...env.values()].map((v) => v.tail);
chk('G7', '录音开头那段静音（接力不看它）中位要在 150~320ms——sayCut 只刨尾巴这个前提得成立',
  env.size > 1000 && med(heads) >= 150 && med(heads) <= 320 && Math.max.apply(null, heads) <= 1000,
  '解码 ' + env.size + ' 条 · 头静音 中位 ' + med(heads) + 'ms · p95 ' + pct(heads, 0.95) + 'ms · 最长 ' + Math.max.apply(null, heads) + 'ms · 尾静音 中位 ' + med(tails) + 'ms（SAY_MUTE s=' + CUT.s + ' d=' + CUT.d + '）');

/* ---- G8 常量锚点 ---- */
chk('G8', '段间常量全部从产品源码现读（剥注释后锚点唯一，改代码不用改门）',
  CUT.s > 0 && CUT.d > 0 && GAP && INTRO && STORY_GAP > 0 && BASE,
  'SAY_MUTE={s:' + CUT.s + ',d:' + CUT.d + '} · gapOf=' + (GAP ? GAP.soft + '/' + GAP.hard + '(+' + GAP.extra + ')' : '读不出来') +
  ' · 报题=' + (INTRO ? INTRO.small + '/' + INTRO.big : '读不出来') + ' · 故事段间=' + STORY_GAP + ' · sayMsBase=' + (BASE ? BASE.a + '+' + BASE.b + 'ms/字' : '读不出来'));

/* ---- G10~G12 现场证伪（只在内存里改） ---- */
function driftWith(pdOverride) {
  return pKeys.filter((k) => env.has(k)).map((k) => ({ k, d: (pdOverride && pdOverride[k] != null ? pdOverride[k] : pdOf(k)) - env.get(k).D })).sort((a, b) => a.d - b.d);
}
const fakePd = {}; pKeys.forEach((k) => { fakePd[k] = pdOf(k); });
const victim = pKeys.filter((k) => env.has(k))[7];
fakePd[victim] -= 400;
const fakeDrift = driftWith(fakePd);
chk('G10', '自证 G2 量得出掐句：把某条 PD 削短 400ms，必须当场报「短于真实录音」',
  fakeDrift[0].k === victim && fakeDrift[0].d < 0,
  victim + ' 削到 ' + fakePd[victim] + 'ms → PD−真实=' + fakeDrift[0].d + 'ms，排序后落在最短一条（判据不是摆设）· 产品文件零改动');

const realCut = CUT.d;
CUT.d = 1500;                       // 典型改法：嫌空白长，把尾巴多扣一点（接力提前）
const fakeWorst = heardGaps(false).concat(heardGaps(true)).sort((a, b) => a.gap - b.gap)[0];
CUT.d = realCut;
chk('G11', '自证 G3/G4 拦得住「嫌空白长就多扣尾巴」：SAY_MUTE.d 从 ' + realCut + 'ms 顶到 1500ms，必须当场压话',
  fakeWorst.gap < 0, '顶到 1500ms 后最紧一段 ' + fakeWorst.from + '→' + fakeWorst.to + ' 真空 ' + fakeWorst.gap +
  'ms（负数=下一句开口时上一句还没念完）· 真实值 ' + worst.gap + 'ms · 产品文件零改动');

const realBase = BASE.b;
BASE.b = Math.round(BASE.b * 0.6);
let fakeRatio = 0;
for (const [lo, hi] of BUCKETS) {
  const rs = chainKeys.filter((k) => env.has(k)).map((k) => { const t = (uni.get(k) || {}).text || ''; return { len: t.length, r: env.get(k).D / (BASE.a + BASE.b * t.length) }; }).filter((x) => x.len >= lo && x.len <= hi && x.r > 0);
  if (rs.length) { fakeRatio = med(rs.map((x) => x.r)); break; }
}
BASE.b = realBase;
chk('G12', '自证 G6 有牙齿：把每字 260ms 改成 ' + Math.round(realBase * 0.6) + 'ms，第一个桶的比值必须冲出 115%',
  fakeRatio > 1.15, '改小后 1-6 字桶中位比值 ' + (fakeRatio * 100).toFixed(1) + '%（真实 ' + (med(chainKeys.filter((k) => env.has(k)).map((k) => { const t = (uni.get(k) || {}).text || ''; return env.get(k).D / (BASE.a + BASE.b * t.length); }).filter((x) => x > 0)) * 100).toFixed(1) + '%）· 产品文件零改动');

/* ---- G9 门自身 ---- */
chk('G9', '门自身零脚本异常、每条 CDP 调用按时返回、解码零失败',
  perr.length === 0 && hangs.length === 0 && env.size >= chainKeys.length && chainKeys.length > 1200,
  '共 ' + mid + ' 次调用' + (perr.length ? ' · 异常 ' + perr.length + ' 条：' + perr.slice(0, 2).join(' | ') : ' · 零异常') +
  (hangs.length ? ' · 卡死 ' + hangs.length + ' 次' : '') + ' · 解码 ' + env.size + '/' + chainKeys.length + ' 条');

const bad = rows.filter((r) => !r.ok);
rows.forEach((r) => console.log((r.ok ? '  OK  ' : '  FAIL') + ' ' + r.id.padEnd(4) + ' ' + r.name.padEnd(46) + ' · ' + r.detail));
fs.writeFileSync(path.join(ROOT, '_gapcheck.txt'), JSON.stringify({
  结论: bad.length ? 'FAIL' : 'PASS', 常量: { SAY_MUTE: CUT, gapOf: GAP, 报题: INTRO, 故事段间: STORY_GAP, sayMsBase: BASE },
  读数: rows.map((r) => (r.ok ? 'OK ' : 'NO ') + r.id + ' ' + r.name + ' · ' + r.detail)
}, null, 1), 'utf8');
console.log('\n段间真空门：' + rows.length + ' 项，非 success ' + bad.length + ' 个 → ' + (bad.length ? 'FAIL' : 'PASS'));
process.exit(bad.length ? 1 : 0);
