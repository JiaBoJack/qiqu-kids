// 第二十八道强制门（第三十七批新增）：诗句「念出来」的那一句，字要一字不差、停顿要不能比字还长
//
// 判据 13 项：W1 清点「同一个字被标点一个个拆开」的诗行（打印名单，证明这把尺子点得出来）+
// W2 这类诗行 100% 登记了朗读专用文本（改前红在这一项）+ W3 反向：登记的每一条屏显确实还是那个形状、
// 键也确实存在（不许留冗余/悬空登记）+ W4 朗读文本只许动标点（汉字逐字相同 + 末位标点相同）+
// W5 页面真念的就是那一份（拦 speak/speakThen 实听，同时核对屏上按钮仍是原文）+
// W6 全库 513 条诗句：录音清单要念的字 == 页面上真会念的字（逐条比，防两边各抄一份）+
// W7 实测那条录音：句内零断档、叠字连成一整块 ≥170ms/字、三个字的句子不许比同诗五个字的句子长 +
// W8 同一把尺子量一条对照音频（含 810ms 大断档）必须量得出来（W7 不是恒 0）+
// W9 PD 兜底时长表 == 磁盘字节反推（全库 p_ 键逐条，改前 5 条各差 10ms）+
// W10/W11/W12 三组现场证伪：抹掉登记 / 换一个汉字 / 顶 10ms，W2、W4、W9 必须当场判红 +
// W13 门自身零异常零卡死（跑不完红在 W0）。
// 用法：node tools/_chant-check.mjs（要 Chromium，路径靠 CHROME_BIN）；全过退出 0，有不过退出 1。
//
// 为什么要这一道：家长原话「咏鹅的诗，鹅，鹅，鹅，念的时候怎么有气无力」。根因在录音，不在屏显——
//   「鹅，鹅，鹅，」这条 mp3 里每个「鹅」只发声 362/342/246ms，中间却要停 388/354ms，
//   **停顿比字本身还长**，三个字念了 2.616s（发声只占 38.1%），比同一首诗里五个字的句子
//   （2.23~2.30s）还磨叽。全库 630 条诗词音频实测：这一条是 512 条诗句里发声占比最低的一条（其余
//   诗句中位 61.7%），而「同一个字被逗号一个个拆开」这个写法在全库 117 首 / 513 条诗句里也只有这一处。
//   语速救不了：同一份文本改 rate（−15% / 0% / +5%）占空比纹丝不动（38.1% / 37.9% / 37.5%），
//   顿号也一样（38.6%）——那是标点带来的停顿，不是语速。只有去掉朗读时的逗号才断得掉：
//   「鹅鹅鹅，」三鹅连成 626ms 一整块、零句内断档、整条 1.920s。
//   此前二十七道门没有任何一条量过「念出来的节奏」：_audio-keys-check 只核对
//   「屏幕上那行字 == 录音里那行字」（所以这次它立刻把改口后的 p_goose_1 判成陈旧，逼我把音重录），
//   节奏（停顿有没有比字长）从来没被量过。
//
// 写探针时守的规矩（沿用前几批的教训）：
//   · 音频一律靠 headless Chrome 的 decodeAudioData 解 PCM 取包络，CI 里不装 ffmpeg；
//     阈值 0.0178（= −35dBFS）与最短 80ms 是用改前那条 mp3 标定的：同一把尺子量旧音频得
//     [380,340]ms 两处句内断档，ffmpeg silencedetect=noise=-35dB 得 [388,354]ms，只差一个 10ms 窗；
//     同一把尺子量新音频得零处、有声块 630ms（ffmpeg 实测 626ms）。
//   · 端口不写死（读 DevToolsActivePort）；临时 user-data-dir 删除带 try/catch + maxRetries；
//   · 等页面就绪、等页内异步一律带上限轮询并打实际毫秒（§8 红线）；
//   · 注入只在 node 内存里换表/换数，产品文件一个字节都不动（W10~W12）。
import fs from 'fs';
import path from 'path';
import os from 'os';
import { spawn } from 'child_process';
import { keyUniverse, poems } from './audio-keys.mjs';

const ROOT = process.env.APPROOT || path.join(import.meta.dirname, '..');
const CHROME_BIN = process.env.CHROME_BIN || (typeof process.getBuiltinModule === 'function'
  ? ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/chromium-browser',
     '/usr/bin/chromium', '/usr/bin/google-chrome-stable', '/usr/bin/google-chrome', '/snap/bin/chromium'].find((p) => process.getBuiltinModule('fs').existsSync(p))
  : 'chromium') || 'chromium';
let PORT = 0;
const rows = [];
function chk(id, name, pass, detail) { rows.push({ id, name: name || id, ok: !!pass, detail: String(detail == null ? '' : detail) }); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const THR = 0.0178;                        // −35dBFS：包络低于它算静音
const MIN_GAP = 8;                         // 最短 80ms 才算一次断档（一个窗 10ms）
const MS_PER_CHAR = 170;                   // 叠字连读时每个字至少要占的发声毫秒

/* ================= node 侧静态口径 ================= */
const poemSrc = fs.readFileSync(path.join(ROOT, 'js', 'poem.js'), 'utf8');
const uni = keyUniverse();
const P = poems();

// 「同一个字被标点一个个拆开」：按标点切段后，连续 ≥2 段都是同一个单字（鹅|鹅|鹅 → run=3）
function splitShapes(list) {
  const hit = [];
  list.forEach((p) => {
    (p.lines || []).forEach((t, i) => {
      const seg = String(t).split(/[，、。！？；：,.!?;:\s]/).filter(Boolean);
      let run = 1, best = 1;
      for (let k = 1; k < seg.length; k++) {
        if (seg[k].length === 1 && seg[k] === seg[k - 1]) { run++; if (run > best) best = run; }
        else run = 1;
      }
      if (best >= 2) hit.push({ id: p.id, no: i + 1, text: t, run: best });
    });
  });
  return hit;
}
// 那张表只从产品源码读（门不另抄一份 FIX）
function readFix(src) {
  const m = /const FIX = \{[^\n]*\};/.exec(src);
  if (!m) return null;
  const out = {};
  for (const g of m[0].matchAll(/([a-zA-Z0-9_]+):\{([^}]*)\}/g)) {
    out[g[1]] = {};
    for (const x of g[2].matchAll(/(\d+)\s*:\s*'([^']*)'/g)) out[g[1]][+x[1]] = x[2];
  }
  return out;
}
const hanzi = (t) => String(t).replace(/[^一-龥]/g, '');
const lastPen = (t) => { const m = /[，、。！？；：]$/.exec(String(t)); return m ? m[0] : ''; };
const unregistered = (shapes, fix) => shapes.filter((s) => !(fix && fix[s.id] && fix[s.id][s.no]));
function badEntries(fx, shapes) {
  const key = new Set(shapes.map((s) => s.id + '#' + s.no));
  const ids = new Set(P.map((p) => p.id));
  const out = [];
  Object.keys(fx || {}).forEach((id) => {
    Object.keys(fx[id]).forEach((no) => {
      const k = id + '#' + no;
      if (!ids.has(id) || !uni.has('p_' + id + '_' + no)) out.push(k + ' 悬空（诗不存在，或没有这个音频键）');
      else if (!key.has(k)) out.push(k + ' 冗余（屏显已经不是那个形状）');
    });
  });
  return out;
}
function penOnly(fx) {
  const out = [];
  Object.keys(fx || {}).forEach((id) => {
    const p = P.find((x) => x.id === id);
    if (!p) return;
    Object.keys(fx[id]).forEach((no) => {
      const disp = p.lines[+no - 1], say = fx[id][no];
      if (say === undefined) return;
      if (hanzi(disp) !== hanzi(say)) out.push(id + '_' + no + ' 换了字：「' + hanzi(disp) + '」→「' + hanzi(say) + '」');
      else if (lastPen(disp) !== lastPen(say)) out.push(id + '_' + no + ' 末位标点变了：' + lastPen(disp) + '→' + lastPen(say) + '（gapOf 会跟着变）');
    });
  });
  return out;
}
// PD 表 vs 磁盘字节：与 tools/poem-durations.mjs 同一个算法（24kbps = 3000 字节/秒，取整到 10ms）
const diskMs = (k) => {
  const f = path.join(ROOT, 'audio', k + '.mp3');
  return fs.existsSync(f) ? Math.round(fs.statSync(f).size / 3 / 10) * 10 : null;
};
function pdFromSrc(src) {
  const m = /const PD = \{([\s\S]*?)\};/.exec(src);
  const out = {};
  if (m) for (const g of m[1].matchAll(/([a-zA-Z0-9_]+):\[([0-9,]+)\]/g)) out[g[1]] = g[2].split(',').map(Number);
  return out;
}
function pdDrift(tbl) {
  const bad = [];
  Object.keys(tbl).forEach((id) => tbl[id].forEach((v, i) => {
    const b = diskMs('p_' + id + '_' + i);
    if (b === null || b === v) return;
    bad.push({ k: 'p_' + id + '_' + i, pd: v, disk: b, d: v - b });
  }));
  return bad;
}

const shapes = splitShapes(P);
const fix = readFix(poemSrc);
const allLines = P.reduce((a, p) => a + (p.lines || []).length, 0);
const miss = unregistered(shapes, fix), miss0 = unregistered(shapes, {});
const sayOf = (s) => ((fix || {})[s.id] || {})[s.no];          // 没登记时取不到，读数一律走这个，别让注入把门本身炸了
const s0 = shapes[0] ? sayOf(shapes[0]) : '';

chk('W1', '清点「同一个字被标点一个个拆开」的诗行（这把尺子必须点得出咏鹅首句）',
  shapes.length >= 1 && shapes.some((s) => s.id === 'goose' && s.no === 1),
  shapes.length + ' 条 / 全库 ' + P.length + ' 首 · ' + allLines + ' 条诗句：' +
  shapes.map((s) => s.id + '_' + s.no + '「' + s.text + '」×' + s.run).join(' '));

chk('W2', '这类诗行必须逐条登记了朗读专用文本（不登记 = 念出来一字一顿）',
  !!fix && miss.length === 0,
  '该登记 ' + shapes.length + ' 条 · 已登记 ' + (shapes.length - miss.length) + ' 条 · 缺 ' + miss.length + ' 条 · ' +
  shapes.map((s) => s.id + '_' + s.no + ' 屏显「' + s.text + '」→ 朗读「' + (sayOf(s) || '（未登记）') + '」').join(' / '));

chk('W3', '登记过的每条，屏显确实还是那个形状、音频键也确实存在（不许留冗余或悬空登记）',
  !!fix && badEntries(fix, shapes).length === 0,
  '登记 ' + Object.keys(fix || {}).reduce((a, id) => a + Object.keys(fix[id]).length, 0) + ' 条 · 冗余/悬空 ' +
  badEntries(fix, shapes).length + ' 条' + (badEntries(fix, shapes).length ? '：' + badEntries(fix, shapes).join(' / ') : '（零）'));

chk('W4', '朗读文本只许动标点：汉字序列逐字相同、末位标点也相同（屏显与录音念的字必须一模一样）',
  !!fix && penOnly(fix).length === 0,
  '违例 ' + penOnly(fix).length + ' 条' + (penOnly(fix).length ? '：' + penOnly(fix).join(' / ') : '（零）') +
  (shapes.length ? ' · 首条实测：汉字 ' + hanzi(shapes[0].text) + ' vs ' + hanzi(s0) +
    '，末位标点 ' + (lastPen(shapes[0].text) || '无') + ' vs ' + (lastPen(s0) || '无') : ''));

const pd = pdFromSrc(poemSrc);
const drift = pdDrift(pd);
const pdCmp = Object.keys(pd).reduce((a, id) => a + pd[id].filter((v, i) => diskMs('p_' + id + '_' + i) !== null).length, 0);

chk('W9', 'PD 兜底时长表必须等于磁盘字节反推（重录过忘了刷表，接力就先按老时长走）',
  Object.keys(pd).length > 0 && drift.length === 0,
  '比过 ' + pdCmp + ' 条 · 不一致 ' + drift.length + ' 条' +
  (drift.length ? '：' + drift.slice(0, 6).map((x) => x.k + ' PD' + x.pd + '/字节反推' + x.disk + '（差' + (x.d > 0 ? '+' : '') + x.d + 'ms）').join(' ') : '') +
  ' · 咏鹅首句 PD=' + (pd.goose ? pd.goose[1] : '-') + 'ms，磁盘反推=' + diskMs('p_goose_1') + 'ms');

/* ================= 三组现场证伪（只改 node 内存里的表，产品文件零改动） ================= */
chk('W10', '自证 W2 判得出来：把朗读表在内存里抹空，必须当场报「该登记而未登记」',
  miss0.length === shapes.length && shapes.length > 0,
  '抹空后缺 ' + miss0.length + ' 条（应=' + shapes.length + '）· 名单 ' + miss0.map((s) => s.id + '_' + s.no).join(' ') + ' · 产品文件零改动');

const fake = JSON.parse(JSON.stringify(fix || {}));
if (fake.goose) fake.goose[1] = '鹅鹅鸭，';
const penBad = penOnly(fake);
chk('W11', '自证 W4 拦得住改字：把朗读文本里偷偷换一个汉字，必须当场判红',
  penBad.length === 1 && /换了字/.test(penBad[0]),
  '改成「鹅鹅鸭，」→ 违例 ' + penBad.length + ' 条：' + (penBad[0] || '没抓到（判据是摆设）') + ' · 产品文件零改动');

const fakePd = JSON.parse(JSON.stringify(pd));
if (fakePd.goose) fakePd.goose[1] += 10;
const fakeDrift = pdDrift(fakePd);
chk('W12', '自证 W9 量得出 10ms：把 PD 里那一条顶 10ms，必须当场判红',
  fakeDrift.length === 1 && fakeDrift[0].k === 'p_goose_1' && Math.abs(fakeDrift[0].d) === 10,
  '顶 +10ms 后不一致 ' + fakeDrift.length + ' 条：' + (fakeDrift.map((x) => x.k + ' PD' + x.pd + '/反推' + x.disk + '（' + (x.d > 0 ? '+' : '') + x.d + 'ms）').join(' ') || '没抓到（判据是摆设）') + ' · 产品文件零改动');

/* ================= 浏览器侧：真念的那一句 + 真解码 ================= */
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'qiqu-chant-'));
const chrome = spawn(CHROME_BIN, ['--headless=new', '--disable-gpu', '--no-sandbox', '--mute-audio',
  '--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required',
  '--remote-debugging-port=0', '--user-data-dir=' + profile, 'about:blank'], { stdio: 'ignore' });
const apFile = path.join(profile, 'DevToolsActivePort');
const hangs = []; const perr = [];
let mid = 0, pend = null;
try {
  for (let i = 0; i < 200 && !PORT; i++) { try { PORT = +(fs.readFileSync(apFile, 'utf8').split('\n')[0].trim()); } catch (e) {} if (!PORT) await sleep(200); }
  let wsUrl = null;
  for (let i = 0; i < 120 && !wsUrl; i++) {
    try {
      const j = await (await fetch('http://127.0.0.1:' + PORT + '/json/list')).json();
      const t = j.find((x) => x.type === 'page' && x.webSocketDebuggerUrl);
      if (t) wsUrl = t.webSocketDebuggerUrl;
    } catch (e) {}
    if (!wsUrl) await sleep(250);
  }
  if (!wsUrl) throw new Error('Chromium 没起来（CHROME_BIN？端口 ' + PORT + '）');
  pend = new Map();
  const sock = new WebSocket(wsUrl);
  await new Promise((res, rej) => { sock.onopen = res; sock.onerror = rej; });
  sock.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } };
  const send = (method, params) => new Promise((res) => { const id = ++mid; pend.set(id, res); sock.send(JSON.stringify({ id, method, params: params || {} })); });
  async function ev(expr, where) {
    const t0 = Date.now();
    const r = await Promise.race([send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }),
      sleep(60000).then(() => null)]);
    if (!r) { hangs.push(where + '（等 ' + (Date.now() - t0) + 'ms 超时）'); return undefined; }
    if (r.exceptionDetails) { perr.push(where + '：' + JSON.stringify(r.exceptionDetails).slice(0, 160)); return undefined; }
    return r.result && r.result.result && r.result.result.value;
  }
  await send('Runtime.enable'); await send('Page.enable');
  await send('Page.navigate', { url: 'file:///' + path.join(ROOT, 'index.html').replace(/\\/g, '/') });
  let ready = 0, waited = 0;
  for (let i = 0; i < 200 && !ready; i++) {
    ready = await ev("(typeof POEMS!=='undefined' && typeof sayLine==='function' && typeof speak==='function' && document.readyState==='complete') ? 1 : 0", '等页面');
    if (!ready) { await sleep(200); waited += 200; }
  }
  if (!ready) throw new Error('页面没起来（POEMS/sayLine/speak 不在，轮询到上限 ' + waited + 'ms）');

  /* W6 全库诗句：录音清单要念的字 == 页面真会念的字 */
  const pageSay = JSON.parse(await ev(`(function(){
    var out={}; POEMS.forEach(function(p){ for(var i=1;i<=p.lines.length;i++) out['p_'+p.id+'_'+i]=sayLine(p,i); });
    return JSON.stringify(out);
  })()`, 'W6 页面朗读文本') || 'null');
  const nodeSay = {};
  uni.forEach((v, k) => { if (v.fam === 'poem-line') nodeSay[k] = v.text; });
  const sayDiff = Object.keys(nodeSay).filter((k) => pageSay && pageSay[k] !== nodeSay[k]);
  const sayExtra = Object.keys(pageSay || {}).filter((k) => nodeSay[k] === undefined);
  chk('W6', '录音清单要念的字必须就是页面真会念的字（全库诗句逐条比，防两边各抄一份）',
    !!pageSay && sayDiff.length === 0 && sayExtra.length === 0 && Object.keys(nodeSay).length > 500,
    '清单 ' + Object.keys(nodeSay).length + ' 条 · 页面 ' + Object.keys(pageSay || {}).length + ' 条 · 不一致 ' +
    sayDiff.length + ' 条 · 页面多出 ' + sayExtra.length + ' 条' + (sayDiff.length ? '：' + sayDiff.slice(0, 4).map((k) => k + ' 页面「' + pageSay[k] + '」≠清单「' + nodeSay[k] + '」').join(' / ') : ''));

  /* W5 真点屏上那一句：听它念出去的是哪句，同时核对屏上显示的仍是原文 */
  const heard = JSON.parse(await ev(`(function(){
    var p=POEMS.filter(function(x){return x.id==='goose';})[0];
    var out={said:'',screen:'',via:'none',key:''};
    var rST=speakThen, rSP=speak;
    function cap(t,k,v){ if(!out.said){ out.said=t; out.key=k; out.via=v; } return t; }
    speakThen=function(t,k,o,m){ cap(t,k,'speakThen'); return rST(t,k,o,m); };
    speak=function(t,k){ cap(t,k,'speak'); return rSP(t,k); };
    try{
      go('poem'); openPoem(p.id); stopPoem();
      var b=document.querySelector('#wrap-poem [data-pline="0"]');
      out.screen=b?(b.textContent||'').trim():'';
      out.said='';
      if(b) b.click();
    }catch(e){ out.err=String(e); }
    speakThen=rST; speak=rSP;
    return JSON.stringify(out);
  })()`, 'W5 实听') || '{}');
  const gp = P.find((x) => x.id === 'goose') || { lines: [] };
  chk('W5', '点屏上那一句时真念出去的必须是朗读文本，而屏上显示的仍是诗原文（各归各，不许互相顶掉）',
    heard.said === (fix && fix.goose ? fix.goose[1] : null) && heard.screen === gp.lines[0] && heard.key === 'p_goose_1',
    '屏显「' + heard.screen + '」＝原文 ' + (heard.screen === gp.lines[0]) + ' · 念出「' + heard.said + '」（走 ' + heard.via + '，键 ' + heard.key +
    '）＝朗读文本 ' + (heard.said === (fix && fix.goose ? fix.goose[1] : null)) + ' · 与原文不同 ' + (heard.said !== gp.lines[0]) + (heard.err ? ' · 页内异常 ' + heard.err : ''));

  /* W7/W8 真解码取包络 */
  await ev(`(function(){
    window.__ac = new (window.AudioContext||window.webkitAudioContext)();
    window.__E=function(list){ return (async function(){
      var out=[];
      for(var i=0;i<list.length;i++){
        var bin=Uint8Array.from(atob(list[i][1]),function(c){return c.charCodeAt(0);});
        var buf; try{ buf=await window.__ac.decodeAudioData(bin.buffer); }catch(e){ out.push([list[i][0],0,0,[]]); continue; }
        var ch=buf.getChannelData(0), sr=buf.sampleRate, W=Math.round(sr*0.01), pk=[], gp=0;
        for(var k=0;k<ch.length;k+=W){ var mx=0,n=Math.min(k+W,ch.length);
          for(var j=k;j<n;j++){ var v=ch[j]<0?-ch[j]:ch[j]; if(v>mx) mx=v; }
          pk.push(Math.round(mx*1e6)/1e6); if(mx>gp) gp=mx; }
        out.push([list[i][0], Math.round(buf.duration*1000), Math.round(gp*1e6)/1e6, pk]);
      }
      return JSON.stringify(out);
    })(); };
    return 1;
  })()`, '装解码器');

  const keys = ['p_goose_1', 'p_goose_2', 'p_goose_3', 'p_goose_4', 'p_ci_qingpine2_1'];
  const b64 = keys.map((k) => [k, fs.readFileSync(path.join(ROOT, 'audio', k + '.mp3')).toString('base64')]);
  const env = {};
  JSON.parse(await ev('window.__E(' + JSON.stringify(b64) + ')', '解 ' + keys.length + ' 条音频') || '[]')
    .forEach(([k, dur, gp, pk]) => { env[k] = { dur, gp, pk }; });

  // 包络 → 断档：贴 0 的那段算头静音，贴尾的那段算尾静音，中间剩下的才是句内断档
  function rhythm(pk) {
    const runs = []; let s = -1;
    pk.forEach((p, i) => {
      const q = p < THR;
      if (q && s < 0) s = i;
      if (!q && s >= 0) { runs.push([s, i]); s = -1; }
    });
    if (s >= 0) runs.push([s, pk.length]);
    const lng = runs.filter(([a, b]) => (b - a) >= MIN_GAP).map(([a, b]) => [a, b]);
    const head = lng.length && lng[0][0] === 0 ? lng.shift() : null;
    const tail = lng.length && lng[lng.length - 1][1] >= pk.length - 1 ? lng.pop() : null;
    const blocks = []; let prev = head ? head[1] : 0;
    for (const [a, b] of lng) { if (a > prev) blocks.push((a - prev) * 10); prev = b; }
    const stop = tail ? tail[0] : pk.length;
    if (stop > prev) blocks.push((stop - prev) * 10);
    return { gaps: lng.map(([a, b]) => (b - a) * 10), blocks, head: head ? head[1] * 10 : 0,
      tail: tail ? (pk.length - tail[0]) * 10 : 0 };
  }
  const g1 = env['p_goose_1'], r1 = g1 ? rhythm(g1.pk) : null;
  const others = ['p_goose_2', 'p_goose_3', 'p_goose_4'].map((k) => (env[k] || {}).dur).filter(Boolean);
  const minOther = others.length ? Math.min(...others) : 0;
  const needMs = 3 * MS_PER_CHAR;
  chk('W7', '实测这条录音：句内零断档、三个叠字连成一整块（≥' + MS_PER_CHAR + 'ms/字），且三个字的句子不许比同诗五个字的句子长',
    !!r1 && r1.gaps.length === 0 && Math.max.apply(null, r1.blocks) >= needMs && g1.dur > 0 && g1.dur < minOther,
    'p_goose_1 实测 ' + (g1 ? g1.dur : '-') + 'ms（改前 2568ms）· 句内断档 ' + (r1 ? r1.gaps.length : '-') + ' 处' +
    (r1 && r1.gaps.length ? '[' + r1.gaps + ']' : '') + ' · 有声块 [' + (r1 ? r1.blocks : '') + ']ms，最长 ' +
    (r1 ? Math.max.apply(null, r1.blocks) : '-') + 'ms（门槛 ' + needMs + 'ms）· 头静音 ' + (r1 ? r1.head : '-') +
    'ms 尾静音 ' + (r1 ? r1.tail : '-') + 'ms · 同诗其余三句 ' + others.join('/') + 'ms，最短 ' + minOther + 'ms');

  const cKey = 'p_ci_qingpine2_1', cg = env[cKey], rc = cg ? rhythm(cg.pk) : null;
  chk('W8', '同一把尺子必须量得出「停顿比字长」：拿一条含大断档的对照音频量，不许恒 0',
    !!rc && rc.gaps.length >= 1 && Math.max.apply(null, rc.gaps) > 300,
    cKey + ' 实测 ' + (cg ? cg.dur : '-') + 'ms · 句内断档 ' + (rc ? rc.gaps.length : '-') + ' 处 [' + (rc ? rc.gaps : '') +
    ']ms · 有声块 [' + (rc ? rc.blocks : '') + ']ms（ffmpeg 同参实测这一条 814ms）→ 尺子量得出');
} catch (e) {
  chk('W0', '门自身跑完了（浏览器/导航/取数失败会红在这里）', false, String((e && e.message) || e));
} finally {
  chrome.kill('SIGKILL');
  try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 9, retryDelay: 120 }); } catch (e) {}
}

chk('W13', '门自身零脚本异常、每条 CDP 调用都按时返回', perr.length === 0 && hangs.length === 0,
  (perr.length ? '异常 ' + perr.slice(0, 2).join(' | ') : '零异常') + ' · 共 ' + mid + ' 次调用' +
  (hangs.length ? '，卡死 ' + hangs.length + ' 次：' + hangs.slice(0, 2).join(' / ') : '，全部按时'));

const num = (id) => +/W(\d+)/.exec(id)[1];
const bad = rows.filter((r) => !r.ok);
rows.sort((a, b) => num(a.id) - num(b.id)).forEach((r) => console.log((r.ok ? '  OK  ' : '  FAIL') + ' ' + r.id.padEnd(4) + ' ' + r.name.padEnd(48) + ' · ' + r.detail));
console.log('\n朗读节奏门：' + rows.length + ' 项，非 success ' + bad.length + ' 个 → ' + (bad.length ? 'FAIL' : 'PASS'));
process.exit(bad.length ? 1 : 0);
