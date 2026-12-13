// 用法：node tools/_rhythm-check.mjs（要 CHROME_BIN，门内起真 Chromium 做离线渲染）
// 儿歌跟唱的节奏门。审查第十四批（用户反馈「歌曲中间正常的停顿都给去掉了，能不能完全按照节奏来弹」）
// 实测到的两个真窟窿，并把「停顿只能从拍子里出来」这条口径钉成硬判据：
//   ① dd4d35c 把句间 gap 从 .28 一刀切成 0，48 首 393 个接缝一个气口都没有（改前实测），
//      而且 17 首共 95 句的起点踩在半拍上（时值不满整拍又不补休止）—— 重音位置一路漂，越唱越赶；
//   ② 四首曲谱的时值是照录音量的「秒」，却没写 beat，落到缺省拍长 .48 上等于整首快放一倍，
//      最短的音只剩 0.13 秒（bday/bridge/lamb），听不出是个音。
// 判据分四段：S 曲谱静态（全库首数现算，m.songs）· B 编曲行为（构造用例，跑 js/sound.js 里 arrange 的真源码）
// · R 真渲染（OfflineAudioContext 出 PCM，从包络反推每个音头，跟曲谱对表）
// · F 自我证伪（四种坏法必须被抓，还原后必须全绿且字节一致）。
// 全过退出 0，有不过退出 1；它参与 check.yml 的强制门。
import fs from 'fs';
import path from 'path';
import os from 'os';
import vm from 'vm';
import http from 'http';
import { spawn } from 'child_process';

const ROOT = path.join(import.meta.dirname, '..');
const CHROME_BIN = process.env.CHROME_BIN || '/usr/bin/chromium';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const rows = [];
function chk(id, name, pass, detail){ rows.push({ id, name, ok: !!pass, detail: String(detail == null ? '' : detail) }); }
const r4 = x => Math.round(x * 10000) / 10000;
const MIN_BEAT = .40, MAX_BEAT = .85, MIN_NOTE = .20, TOL = 1e-6;

// ---------- 取数：曲谱用 vm + Proxy 兜住 sceneSVG/ART；arrange 抠真源码，不复制实现 ----------
function rhymesOf(text){
  const N = eval('(' + /const N = (\{[\s\S]*?\});/.exec(text)[1] + ')');
  const arr = /const RHYMES = (\[[\s\S]*?\n\];)/.exec(text)[1].replace(/;$/, '');
  const stub = new Proxy(function(){}, { get: () => stub, apply: () => stub, construct: () => stub });
  const g = new Proxy({ N, sceneSVG: () => [], ART: stub },
    { has: () => true, get: (t, k) => (k in t ? t[k] : stub), set: () => true });
  return vm.runInContext('(' + arr + ')', vm.createContext(g));
}
function blockOf(src, from){
  const i = src.indexOf(from);
  if (i < 0) throw new Error('源码里找不到：' + from);
  let d = 0, j = src.indexOf('{', i);
  for (; j < src.length; j++){ if (src[j] === '{') d++; else if (src[j] === '}'){ d--; if (!d) break; } }
  return src.slice(i, j + 1);
}
// arrange 只依赖 beginSong/musicbox：注入记账用的替身，量到的就是产品排出来的时刻
function arrangeOf(soundSrc){
  return new Function('beginSong', 'musicbox', blockOf(soundSrc, 'function arrange(lines, opt){') + '\nreturn arrange;')(
    () => ({}), () => {});
}
function soundBlocks(soundSrc){
  // 渲染体里用到的模块级常量必须一起搬过去，缺一个页内就是 ReferenceError
  const decl = (/^\s*const MBOX_SUSTAIN = [^;]+;/m.exec(soundSrc) || [''])[0];
  if (!decl) throw new Error('js/sound.js 里找不到 MBOX_SUSTAIN 的声明');
  return [decl, 'let songTrack = null;', blockOf(soundSrc, 'function kill(n)'),
    blockOf(soundSrc, 'function beginSong()'), blockOf(soundSrc, 'function endSong()'),
    blockOf(soundSrc, 'function musicbox(tr,f,at,dur,vol)'),
    blockOf(soundSrc, 'function arrange(lines, opt){'), 'return {arrange};'].join('\n');
}

const SOUND = fs.readFileSync(path.join(ROOT, 'js', 'sound.js'), 'utf8');
const RHYME = fs.readFileSync(path.join(ROOT, 'js', 'rhyme.js'), 'utf8');
const EDGE = fs.readFileSync(path.join(ROOT, 'tools', '_edge.mjs'), 'utf8');
const fnv = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16); };
const SOUND_HASH = fnv(SOUND), RHYME_HASH = fnv(RHYME);

// ---------- 一把尺子：对任意 (曲谱, arrange) 算出节奏指标 ----------
function measure(RHYMES, arrange){
  const badBeat = [], offGrid = [], offBeat = [], shortNote = [], nonIntTotal = [], tooMuchAir = [];
  let airSeams = 0, tightSeams = 0, airMin = Infinity, airMax = 0, notes = 0;
  for (const s of RHYMES){
    const declared = s.beat != null, beat = s.beat || .48;
    if (beat < MIN_BEAT || beat > MAX_BEAT) badBeat.push(`${s.id}=${beat}`);
    const lines = s.lines.map(l => ({ notes: (l.notes || []).map(n => [n[0], n[1] == null ? 1 : n[1]]) }));
    const plan = arrange(lines, declared ? { beat } : null);
    let tb = 0, minNote = Infinity;
    lines.forEach((l, i) => {
      const pos = plan.starts[i] / beat;
      if (Math.abs(pos - Math.round(pos)) > TOL) offBeat.push(`${s.id}#${i + 1}=${r4(pos)}拍`);
      for (const nt of l.notes){
        notes++;
        if (Math.abs(nt[1] * 4 - Math.round(nt[1] * 4)) > TOL) offGrid.push(`${s.id}#${i + 1}=${nt[1]}`);
        if (nt[0]) minNote = Math.min(minNote, nt[1] * beat);
      }
      let used = 0; for (const nt of l.notes) used += nt[1];
      tb += used;
      if (i + 1 < lines.length){
        const air = plan.starts[i + 1] - (plan.starts[i] + used * beat);
        if (air > 1e-9){
          airSeams++; airMin = Math.min(airMin, air); airMax = Math.max(airMax, air);
          if (air > beat * (1 - TOL)) tooMuchAir.push(`${s.id}#${i + 1}=${r4(air / beat)}拍`);
        } else tightSeams++;
      }
    });
    const endB = plan.total / beat;
    if (Math.abs(endB - Math.round(endB)) > TOL) nonIntTotal.push(`${s.id}=${r4(endB)}拍`);
    if (minNote < MIN_NOTE) shortNote.push(`${s.id}=${r4(minNote)}s`);
  }
  return { songs: RHYMES.length, notes, badBeat, offGrid, offBeat, shortNote, nonIntTotal, tooMuchAir,
    airSeams, tightSeams, airMin: airSeams ? airMin : 0, airMax };
}

const arrangeReal = arrangeOf(SOUND);
const m = measure(rhymesOf(RHYME), arrangeReal);
const airTxt = `气口 ${m.airSeams} 处（${r4(m.airMin)}~${r4(m.airMax)}s）· 紧挨 ${m.tightSeams} 处`;

// ---------- S 曲谱静态 ----------
chk('S1', `${m.songs} 首拍长都在 ${MIN_BEAT}~${MAX_BEAT}s（缺省 .48）`, m.badBeat.length === 0,
  m.badBeat.length ? '越界：' + m.badBeat.join(' ') : '实际范围 ' +
    (() => { const b = rhymesOf(RHYME).map(s => s.beat || .48); return Math.min(...b) + '~' + Math.max(...b) + 's'; })());
chk('S2', `全部 ${m.notes} 个音符的时值落在 1/4 拍格上`, m.offGrid.length === 0,
  m.offGrid.length ? '不在格上 ' + m.offGrid.length + ' 个：' + m.offGrid.slice(0, 6).join(' ') : '违例 0');
chk('S3', `最短音符 ≥ ${MIN_NOTE}s（再短就不像一个音，孩子跟不上）`, m.shortNote.length === 0,
  m.shortNote.length ? m.shortNote.join(' ') : '各首最短音均在门槛上');
chk('S4', '每一句的起点都落在整拍上（不漂移 = 重音位置每句一致）', m.offBeat.length === 0,
  m.offBeat.length ? m.offBeat.length + ' 句错位：' + m.offBeat.slice(0, 6).join(' ') : '违例 0 · ' + airTxt);
chk('S5', '每首全曲总拍数是整数', m.nonIntTotal.length === 0,
  m.nonIntTotal.length ? m.nonIntTotal.join(' ') : m.songs + ' 首收在整拍');
chk('S6', '句末气口 < 1 拍（停顿来自拍子，不是硬塞的空档）', m.tooMuchAir.length === 0,
  m.tooMuchAir.length ? '超过一拍：' + m.tooMuchAir.join(' ') : airTxt);

// ---------- B 编曲行为（构造用例）----------
const L_FULL = [{ text: '一', notes: [[261.63, 1]] }, { text: '二', notes: [[293.66, 2]] }];
const L_HALF = [{ text: '一', notes: [[261.63, 1.5]] }, { text: '二', notes: [[293.66, 1]] }];
const L_TWO  = [{ text: '一', notes: [[261.63, 1.5]] }, { text: '二', notes: [[293.66, 1.5]] }, { text: '三', notes: [[293.66, 1]] }];
const bFull = arrangeReal(L_FULL, { beat: .5 }), bHalf = arrangeReal(L_HALF, { beat: .4 }), bTwo = arrangeReal(L_TWO, { beat: .4 });
chk('B1', '占满整拍的两句仍然紧挨（这就是「连唱不留空白」，没被补回来）',
  bFull.starts[1] === .5 && Math.abs(bFull.total - 1.5) < TOL, JSON.stringify(bFull.starts) + ' total=' + bFull.total + ' 期望[0,0.5]/1.5');
chk('B2', '谱面没写休止就不补：1.5 拍的句子唱完立刻进下一句，一秒不多（第三十八批口径）',
  Math.abs(bHalf.starts[1] - .6) < TOL && Math.abs(bHalf.total - 1) < TOL,
  'starts=' + JSON.stringify(bHalf.starts.map(r4)) + ' total=' + r4(bHalf.total) + ' 期望[0,0.6]/1 气口=' + r4(bHalf.starts[1] - 1.5 * .4) + 's');
chk('B3', '总时长严格等于谱面时值之和（代码不掺水：1.5+1.5+1 → 0、0.6、1.2，收在 1.6）',
  Math.abs(bTwo.starts[1] - .6) < TOL && Math.abs(bTwo.starts[2] - 1.2) < TOL && Math.abs(bTwo.total - 1.6) < TOL,
  'starts=' + JSON.stringify(bTwo.starts.map(r4)) + ' total=' + r4(bTwo.total));
const bGap = arrangeReal(L_FULL, { beat: .5, gap: .9 });
chk('B4', '固定 gap 参数已摘掉：传 gap:.9 也长不出空档',
  bGap.starts[1] === .5 && Math.abs(bGap.total - 1.5) < TOL,
  'starts=' + JSON.stringify(bGap.starts) + ' total=' + bGap.total);
chk('B5', 'arrange 源码里不再有 gap/固定秒数的空档', !/\bgap\b/.test(blockOf(SOUND, 'function arrange(lines, opt){')),
  blockOf(SOUND, 'function arrange(lines, opt){').split('\n').filter(l => /Math.ceil|t \+=/.test(l)).map(s => s.trim()).join(' | '));

// ---------- R 真渲染：OfflineAudioContext 出 PCM，音头对表 ----------
const PAGE_JS = `
var BODY = ${JSON.stringify(soundBlocks(SOUND))};
var SONGS = ${JSON.stringify(rhymesOf(RHYME).map(r => ({ id: r.id, beat: r.beat || .48,
  lines: r.lines.map(l => ({ notes: (l.notes || []).map(n => [n[0], n[1] == null ? 1 : n[1]]) })) })))};
window.__render = function(SR, W){
  return Promise.all(SONGS.map(function(s){
    var tb = 0, exp = [];
    s.lines.forEach(function(l){ l.notes.forEach(function(n){ if(n[0]) exp.push(tb * s.beat); tb += n[1]; }); });
    var ctx = new OfflineAudioContext(1, Math.ceil(SR * (tb * s.beat + 2.5)), SR);
    var master = ctx.createGain(); master.gain.value = 1; master.connect(ctx.destination);
    var fx = new Function('ensure', 'master', BODY)(function(){ return ctx; }, master);
    var plan = fx.arrange(s.lines, { beat: s.beat });
    return ctx.startRendering().then(function(b){
      var buf = b.getChannelData(0), n = Math.floor(buf.length / W), env = new Float32Array(n), pk = 0, i, k;
      for (i = 0; i < n; i++){ var mx = 0; for (k = 0; k < W; k++){ var v = Math.abs(buf[i * W + k]); if (v > mx) mx = v; } env[i] = mx; if (mx > pk) pk = mx; }
      var on = [], armed = true;
      for (i = 1; i < n; i++){
        if (armed && env[i] > pk * 0.3 && env[i - 1] <= pk * 0.3){ on.push(i * W / SR); armed = false; }
        if (!armed && env[i] < pk * 0.12) armed = true;
      }
      var cut = Math.floor((0.14 + plan.total + 0.6) * SR / W), late = 0;
      for (i = cut; i < n; i++) if (env[i] > late) late = env[i];
      var hit = 0, worst = 0;
      on.forEach(function(t){ var d = 1e9; exp.forEach(function(e){ var q = Math.abs(t - (e + 0.14)); if (q < d) d = q; });
        if (d <= 0.04) hit++; if (d > worst) worst = d; });
      var cov = 0; exp.forEach(function(e){ for (var i2 = 0; i2 < on.length; i2++) if (Math.abs(on[i2] - (e + 0.14)) <= 0.04){ cov++; break; } });
      return { id: s.id, want: exp.length, got: on.length, hit: hit, cov: cov, lead: on.length ? +(on[0] - exp[0]).toFixed(4) : -1,
        worst: Math.round(worst * 1000), peak: +pk.toFixed(3), late: +(late / pk).toFixed(4), total: +plan.total.toFixed(2) };
    });
  }));
};
`;

let render = null;
let waitExitMs = 0, rmMs = 0, rmErr = '';
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'rhythm-prof-'));
const srv = http.createServer((rq, rs) => {
  rs.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  rs.end('<!doctype html><meta charset="utf-8"><title>rhythm</title><body><script>' + PAGE_JS + '</' + 'script></body></html>');
});
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const BASE = 'http://127.0.0.1:' + srv.address().port + '/';
const chrome = spawn(CHROME_BIN, ['--headless=new', '--disable-gpu', '--no-sandbox', '--no-first-run', '--mute-audio',
  '--user-data-dir=' + prof, '--remote-debugging-port=0', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
let log = '';
chrome.stderr.on('data', d => { log += d.toString('utf8'); });
try {
  for (let i = 0; i < 250 && !/DevTools listening on ws:/.test(log); i++) await sleep(100);
  const mm = /DevTools listening on (ws:\/\/127\.0\.0\.1:\d+\/\S+)/.exec(log);
  if (!mm) throw new Error('没拿到 CDP 端口：' + log.slice(-200));
  const ws = new WebSocket(mm[1]);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('CDP ws 连不上')); });
  let seq = 0; const pend = new Map();
  ws.onmessage = ev => { const d = JSON.parse(ev.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } };
  const send = (method, params, sessionId) => new Promise((res, rej) => {
    const id = ++seq; pend.set(id, d => d.error ? rej(new Error(method + ': ' + JSON.stringify(d.error))) : res(d.result));
    ws.send(JSON.stringify({ id, method, params: params || {}, sessionId }));
    setTimeout(() => { if (pend.has(id)) { pend.delete(id); rej(new Error('CDP 超时 ' + method)); } }, 180000);
  });
  const t0 = Date.now();
  const { targetId } = await send('Target.createTarget', { url: BASE });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  await send('Runtime.enable', {}, sessionId);
  await send('Page.enable', {}, sessionId);
  for (let i = 0; i < 160; i++){
    const w = await send('Runtime.evaluate', { expression: 'typeof window.__render', returnByValue: true }, sessionId);
    if (w.result.value === 'function') break;
    await sleep(250);
    if (i === 159) throw new Error('页面脚本没装上：' + w.result.value);
  }
  const rr = await send('Runtime.evaluate', { expression: 'window.__render(22050,32).then(function(a){return JSON.stringify(a);})',
    awaitPromise: true, returnByValue: true }, sessionId);
  render = JSON.parse(rr.result.value);
  chk('R0', m.songs + ' 首全部渲染出 PCM（真 WebAudio，不是算术复述）', Array.isArray(render) && render.length === m.songs,
    (render ? render.length : 0) + ' 首 · 取数 ' + (Date.now() - t0) + 'ms');
  const sumWant = render.reduce((a, x) => a + x.want, 0), sumGot = render.reduce((a, x) => a + x.got, 0);
  const sumHit = render.reduce((a, x) => a + x.hit, 0), worst = render.reduce((a, x) => Math.max(a, x.worst), 0);
  const wRow = render.filter(x => x.worst === worst)[0];
  chk('R1', '耳朵听到的每个音头都落在曲谱的拍格上（±40ms）', sumHit === sumGot,
    `音头 ${sumGot} 个 · 落格 ${sumHit}（${(100 * sumHit / sumGot).toFixed(1)}%）· 最大偏差 ${worst}ms（${wRow.id}）`);
  const cov = render.reduce((a, x) => a + x.cov, 0);
  chk('R2', '曲谱要求的音头都响了出来（覆盖率 ≥99%）', cov >= sumWant * 0.99,
    `期望 ${sumWant} · 检出 ${cov}（${(100 * cov / sumWant).toFixed(1)}%）· 密集段合并：` +
    render.filter(x => x.got !== x.want).map(x => x.id + '(' + x.got + '/' + x.want + ')').join(' '));
  const lateWorst = render.reduce((a, x) => Math.max(a, x.late), 0), lRow = render.filter(x => x.late === lateWorst)[0];
  chk('R3', 'plan.total 之后 0.6s 内包络归零（结算定时器不会把音掐在嘴里）', lateWorst < 0.05,
    `最响残留 ${(lateWorst * 100).toFixed(1)}% 峰值（${lRow.id}）· 上报时长 ${lRow.total}s`);
  const pk = render.reduce((a, x) => Math.max(a, x.peak), 0);
  chk('R4', '渲染不削顶（峰值 <1）', pk < 1, '峰值最大 ' + pk.toFixed(3));

  // ---------- E 产品接线 ----------
  chk('E1', 'js/rhyme.js 的高亮/结算吃的是 arrange 返回的 starts/total（补出来的休止会带着走）',
    /plan\.starts\[k\]/.test(RHYME) && /plan\.total\*1000/.test(RHYME),
    (RHYME.match(/const plan = AudioFX\.arrange\(.*\);/) || ['未找到'])[0]);
  const leadMin = Math.min(...render.map(x => x.lead)), leadMax = Math.max(...render.map(x => x.lead));
  chk('E2', '起唱延迟与画面高亮是同一个数（synth t0 +.14s ↔ rhyme.js +140ms），渲染实测对得上',
    /t0:c\.currentTime\+\.14/.test(SOUND) && /t0\*1000\)\+140/.test(RHYME) && leadMin >= .12 && leadMax <= .17,
    `${m.songs} 首第一个音头滞后 ${r4(leadMin)}~${r4(leadMax)}s · 逐音头最大偏差 ${worst}ms`);
  const probe = EDGE.slice(EDGE.indexOf("'rhyme-gap'"));
  chk('E3', "_edge 的 rhyme-gap 探针口径已改成「拍格 + 休止」，没留「句间都紧挨」的老断言",
    /整拍/.test(probe.slice(0, 2400)) && !/句间都紧挨/.test(probe.slice(0, 2400)),
    (probe.split('\n').find(l => /offBeat|整拍/.test(l)) || '未找到').trim().slice(0, 90));

  // ---------- F 自我证伪：坏法必须被抓，还原必须变绿 ----------
  const PAD = 'if(whole*beat > t) t = whole*beat;';
  const CEIL = 'const whole = Math.ceil(t/beat - 1e-6);';
  const anchor = (s, k, id, name) => {
    if (s.includes(k)) return true;
    chk(id, name, false, '注入锚点在源码里找不到：' + k); return false;
  };
  // 注入点：句子的音符循环结束、下一句开始之前（arrange 的真源码里）
  const TAIL = '        t += dur;\n      }\n    }';
  const PADBACK = '        t += dur;\n      }\n      const w = Math.ceil(t/beat - 1e-6); if(w*beat > t) t = w*beat;\n    }';
  const HARDGAP = '        t += dur;\n      }\n      t += .28;\n    }';
  // F1 把第三十八批删掉的「句末自动补到整拍」加回来：构造用例必须红，真谱不该再有气口（补齐已经是谱面事实）
  if (anchor(SOUND, TAIL, 'F1a', 'F1 注入锚点在')){
    const padded = SOUND.replace(TAIL, PADBACK);
    const m1 = measure(rhymesOf(RHYME), arrangeOf(padded));
    chk('F1', '注入「句末自动补到整拍」（旧行为回归）→ B2/B3 必须红',
      Math.abs(arrangeOf(padded)(L_HALF, { beat: .4 }).starts[1] - .6) > TOL &&
      Math.abs(arrangeOf(padded)(L_TWO, { beat: .4 }).starts[2] - 1.2) > TOL,
      'B2 starts=' + JSON.stringify(arrangeOf(padded)(L_HALF, { beat: .4 }).starts.map(r4)) +
      ' · B3 starts=' + JSON.stringify(arrangeOf(padded)(L_TWO, { beat: .4 }).starts.map(r4)) + '（都应紧挨，不该被撑开）');
    chk('F1c', m1.songs + ' 首真谱的气口仍是 0 处 —— 说明整拍已经由曲谱自己保证，不再靠代码补',
      m1.airSeams === 0 && m1.offBeat.length === 0,
      `气口 ${m1.airSeams} 处 · 起点错位 ${m1.offBeat.length} 句`);
  }
  // F2 退回固定秒数的硬空档（第十四批被投诉的写法）
  if (anchor(SOUND, TAIL, 'F2a', 'F2 注入锚点在')){
    const hardGap = SOUND.replace(TAIL, HARDGAP);
    const mg = measure(rhymesOf(RHYME), arrangeOf(hardGap));
    const bF = arrangeOf(hardGap)(L_FULL, { beat: .5 });
    chk('F2', '注入「每句硬塞 .28s」→ B1 紧挨必须红、S4 整拍必须红',
      Math.abs(bF.starts[1] - .5) > TOL && mg.offBeat.length > 0,
      `占满整拍的两句 starts=${JSON.stringify(bF.starts.map(r4))}（应为 [0,0.5]）· 错位 ${mg.offBeat.length} 句`);
  }
  // F3 拍长写成秒制残留（拍长 .2 = 快放一倍）
  if (anchor(RHYME, "{id:'tigers', title:'两只老虎', cover:'tiger',", 'F3a', 'F3 注入锚点在')){
    const fast = RHYME.replace("{id:'tigers', title:'两只老虎', cover:'tiger',", "{id:'tigers', title:'两只老虎', cover:'tiger', beat:.2,");
    const m3 = measure(rhymesOf(fast), arrangeReal);
    chk('F3', '注入「拍长 .2s」（音挤成 0.1 秒）→ S3 必须抓到',
      m3.shortNote.length > 0 && m3.badBeat.length > 0,
      `抓到 ${m3.shortNote.join(' ')} · 拍长越界 ${m3.badBeat.join(' ')}`);
  }
  // F4 时值写成非拍格的数（就是 bday/bridge/lamb/睡吧宝贝原来的写法）
  if (anchor(RHYME, 'notes:[[N.G,.5],[N.G,.5],[N.G,1]]', 'F4a', 'F4 注入锚点在')){
    const loose = RHYME.replace('notes:[[N.G,.5],[N.G,.5],[N.G,1]]', 'notes:[[N.G,.59],[N.G,.27],[N.G,1.21]]');
    const m4 = measure(rhymesOf(loose), arrangeReal);
    chk('F4', '注入三个「照秒量的」时值 → S2 必须抓到不在拍格上的音符',
      m4.offGrid.length > 0, `抓到 ${m4.offGrid.length} 个：${m4.offGrid.slice(0, 3).join(' ')}`);
  }
  // F5 还原：源码字节没被动过（门只在内存里注入，从来不写盘）
  chk('F5', '门全程只读：js/sound.js、js/rhyme.js 字节与开检时一致',
    fs.readFileSync(path.join(ROOT, 'js', 'sound.js'), 'utf8') === SOUND &&
    fs.readFileSync(path.join(ROOT, 'js', 'rhyme.js'), 'utf8') === RHYME,
    'sound.js fnv=' + SOUND_HASH + ' · rhyme.js fnv=' + RHYME_HASH + ' · 只在内存里注入，不落盘');
} catch (e) {
  chk('X0', '渲染探针本身没崩', false, String(e && e.stack || e).slice(0, 300));
} finally {
  srv.close();
  if (chrome.exitCode === null && chrome.signalCode === null){
    chrome.kill('SIGTERM');
    await Promise.race([new Promise(res => chrome.once('exit', res)), sleep(5000)]);
    if (chrome.exitCode === null && chrome.signalCode === null){ try { chrome.kill('SIGKILL'); } catch (e) {} }
    // SIGKILL 只是发信号，内核回收进程与 Chromium 写盘还会继续几百毫秒，
    // 立刻删临时目录会撞上正在写的 Default/（实测 ENOTEMPTY，整道门一条读数都不打就退 1）
    const tk = Date.now();
    while (chrome.exitCode === null && chrome.signalCode === null && Date.now() - tk < 5000) await sleep(100);
    waitExitMs = Date.now() - tk;
  }
  const tr = Date.now();
  try { fs.rmSync(prof, { recursive: true, force: true, maxRetries: 20, retryDelay: 200 }); }
  catch (e) { rmErr = String((e && (e.code || e.message)) || e); }
  rmMs = Date.now() - tr;
}

const bad = rows.filter(r => !r.ok);
rows.forEach(r => console.log((r.ok ? '  PASS  ' : '  FAIL  ') + r.id.padEnd(4) + r.name.padEnd(52) + r.detail.slice(0, 110)));
console.log('\n节奏门：' + (bad.length ? 'FAIL ' + bad.length + ' 项' : 'PASS 全部通过（' + rows.length + ' 项）') +
  ' · 收摊：等 Chromium 退出 ' + waitExitMs + 'ms · 删临时目录 ' + rmMs + 'ms' +
  (rmErr ? '（残留 ' + rmErr + '：' + prof + '）' : '（目录已无残留：' + (fs.existsSync(prof) ? '仍在' : 'gone') + '）'));
fs.writeFileSync(path.join(ROOT, '_rhythm.txt'), JSON.stringify({ 指标: m, 渲染: render, rows }, null, 1), 'utf8');
process.exit(bad.length ? 1 : 0);
