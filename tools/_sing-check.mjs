// 第二十九道强制门（第三十八批新增）：儿歌的「字」和「音」到底对不对得上
//
// 家长原话（第三十八批）：**「我要求你完全按照旋律弹奏儿歌，不要加额外的停顿，有标点的时候你也不要
// 自作主张加一个音符，是完全按照节奏弹」**，以及「人家那些听歌软件是怎么实现的，歌词跟旋律都是一起的，
// 怎么我们弄的就是不对呢」。这一道门把这三条钉成判据：
//   ① 字与音头同步（卡拉OK 式）：每个唱得出来的字都必须有一个明确的音头，亮字时刻 = 那个音头的时刻；
//   ② 零谱外停顿：代码不许自己补停顿，停顿只能写在谱上（休止音），实测句间空档必须 0 处 / 0ms；
//   ③ 标点不占音符位：「，」既不进字数、不进对照、也永远不亮。
//
// 判据 17 项（A14 拆成 a–d 四条注入）：A1 标注自洽（段数=音数、拼出的字=屏显可唱字）· A2 有字必有音 · A3 零插值兜底 ·
// A4 标点不占位 · A5 拖腔显式 · A6 每句时值凑满整拍 · A7 真 arrange 实测零自动停顿 ·
// A8 arrange 源码不许有补拍语句 · A9 谱面休止（构造用例：不敲琴、不亮字、照拍走时间）·
// A10 延音地板实测（接缝谷要「连得上」又「分得开」）· A11 两处内容缺陷已修（第四十五批按四段全本重新量）·
// A12 全库 48 首逐字排期 = 谱面对照表 · A13 真页面播放：字灯到货与音头对表、标点零亮 ·
// A14 四组注入必须被抓（门全程只读，产品文件字节不变）。
// 用法：node tools/_sing-check.mjs（要 Chromium，路径靠 CHROME_BIN）。全过退出 0，有不过退出 1。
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
function chk(id, name, pass, detail) { rows.push({ id, name, ok: !!pass, detail: String(detail == null ? '' : detail) }); }
const r4 = x => Math.round(x * 10000) / 10000;
const SING_RE_SRC = 'const SING_RE = /[^\\s\\p{P}\\p{S}]/u;';

/* ---------- 取数：曲谱走 vm + Proxy（sceneSVG/ART 在别的模块里）；产品函数一律抠真源码，不复制实现 ---------- */
const SOUND = fs.readFileSync(path.join(ROOT, 'js', 'sound.js'), 'utf8');
const RHYME = fs.readFileSync(path.join(ROOT, 'js', 'rhyme.js'), 'utf8');
const fnv = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16); };
const SOUND_HASH = fnv(SOUND), RHYME_HASH = fnv(RHYME);

function blockOf(src, from) {
  const i = src.indexOf(from);
  if (i < 0) throw new Error('源码里找不到：' + from);
  let d = 0, j = src.indexOf('{', i);
  for (; j < src.length; j++) { if (src[j] === '{') d++; else if (src[j] === '}') { d--; if (!d) break; } }
  return src.slice(i, j + 1);
}
function rhymesOf(text) {
  const N = eval('(' + /const N = (\{[\s\S]*?\});/.exec(text)[1] + ')');
  const arr = /const RHYMES = (\[[\s\S]*?\n\];)/.exec(text)[1].replace(/;$/, '');
  const stub = new Proxy(function () {}, { get: () => stub, apply: () => stub, construct: () => stub });
  const g = new Proxy({ N, sceneSVG: () => [], ART: stub },
    { has: () => true, get: (t, k) => (t[k] !== undefined ? t[k] : stub), set: () => true });
  return vm.runInContext('(' + arr + ')', vm.createContext(g));
}
// alignLine 连着 singableChars / SING_RE 一起抠出来实例化：量的就是产品真代码
function alignOf(rhymeSrc) {
  const re = /^const SING_RE = .*;$/m.exec(rhymeSrc);
  if (!re) throw new Error('js/rhyme.js 里找不到 SING_RE 的声明');
  return new Function(re[0] + '\n' + blockOf(rhymeSrc, 'function singableChars(text)') + '\n' +
    blockOf(rhymeSrc, 'function alignLine(ln)') + '\nreturn alignLine;')();
}
const ARR_SRC = blockOf(SOUND, 'function arrange(lines, opt){');
function arrangeOf(soundSrc) {
  return new Function('beginSong', 'musicbox', blockOf(soundSrc, 'function arrange(lines, opt){') + '\nreturn arrange;')(() => null, () => {});
}
const alignReal = alignOf(RHYME);
const arrangeReal = arrangeOf(SOUND);
const RS = rhymesOf(RHYME);
const ALL = RS.reduce((a, r) => a + r.lines.length, 0);
const charsOf = t => [...t].filter(c => /[^\s\p{P}\p{S}]/u.test(c));

/* ---------- A1~A6 谱面静态 ---------- */
let annLines = 0, one2one = 0, fallback = 0, badSeg = 0, badSpell = 0, missChar = 0, melisma = 0, multi = 0;
let nonInt = 0, punct = 0, punctInSyl = 0, words = 0;
const samples = { badSpell: [], missChar: [], fallback: [], nonInt: [] };
for (const r of RS) {
  r.lines.forEach((ln, i) => {
    const cs = charsOf(ln.text);
    words += cs.length;
    punct += [...ln.text].length - cs.length;
    const notes = ln.notes || [];
    const syl = notes.map(nt => typeof nt[2] === 'string' ? nt[2] : '');
    const hasAnn = syl.some(s => s !== '');
    if (hasAnn) {
      annLines++;
      if (syl.join('') !== cs.join('')) { badSpell++; if (samples.badSpell.length < 4) samples.badSpell.push(r.id + '#' + i); }
      syl.forEach(s => { if ([...s].some(c => !/[^\s\p{P}\p{S}]/u.test(c))) punctInSyl++; });
      melisma += syl.filter(s => s === '').length;
      multi += syl.filter(s => [...s].length > 1).length;
    }
    const slots = alignReal(ln);
    const covered = slots.reduce((a, x) => a + x.length, 0);
    if (covered !== cs.length) { missChar += cs.length - covered; if (samples.missChar.length < 4) samples.missChar.push(r.id + '#' + i + ' 只排到 ' + covered + '/' + cs.length + ' 字'); }
    if (slots.length !== notes.length) badSeg++;
    if (!hasAnn && cs.length !== notes.filter(nt => nt[0]).length) { fallback++; if (samples.fallback.length < 4) samples.fallback.push(r.id + '#' + i + ' 字' + cs.length + '/音' + notes.length); }
    if (!hasAnn && cs.length === notes.length) one2one++;
    let sum = 0; for (const nt of notes) sum += (nt[1] == null ? 1 : nt[1]);
    if (Math.abs(sum - Math.round(sum)) > 1e-6) { nonInt++; if (samples.nonInt.length < 6) samples.nonInt.push(r.id + '#' + i + '=' + r4(sum) + '拍'); }
  });
}
chk('A1', `${ALL} 句里 ${annLines} 句写了字音标注：段数=音数、拼出来的字与屏显逐字相等`,
  badSeg === 0 && badSpell === 0,
  `段数不等 ${badSeg} 句 · 拼字不等 ${badSpell} 句${samples.badSpell.join(' ')}`);
chk('A2', '每一个唱得出来的字都分到一个音头（有字必有音，不许有字唱不出来）', missChar === 0,
  `漏字 ${missChar} 个${samples.missChar.join(' ')} · 全库可唱字 ${words} 个`);
chk('A3', '没有任何一句还在按字数线性插值猜（标注或一比一覆盖全部句子）', fallback === 0,
  `靠猜 ${fallback} 句${samples.fallback.join(' ')} · 一比一 ${one2one} 句 · 标注 ${annLines} 句`);
chk('A4', `标点与空格不占音符位、也不进字音对照（全库 ${punct} 个）`, punctInSyl === 0 && punct > 0,
  `标注里混进标点 ${punctInSyl} 处 · 标点/空格 ${punct} 个`);
chk('A5', '拖腔显式：音比字多的句子，多出来的音一律标成续音（空串），不许靠算法分配', melisma > 0 && fallback === 0,
  `续音标注 ${melisma} 个 · 一字两音 ${multi} 处`);
chk('A6', '每一句的时值总和都是整拍（要停就写休止，不靠代码补齐）', nonInt === 0,
  nonInt ? nonInt + ' 句不满整拍：' + samples.nonInt.join(' ') : ALL + ' 句全部凑满整拍');

/* ---------- A7~A9 停顿只能来自谱面 ---------- */
let air = 0, airMs = 0, worstSeam = [0, ''];
for (const r of RS) {
  const beat = r.beat || .48;
  const plan = arrangeReal(r.lines, r.beat ? { beat } : null);
  r.lines.forEach((ln, i) => {
    if (i + 1 >= r.lines.length) return;
    let used = 0; for (const nt of ln.notes) used += (nt[1] == null ? 1 : nt[1]);
    const a = plan.starts[i + 1] - (plan.starts[i] + used * beat);
    if (a > 1e-6) { air++; airMs += a * 1000; if (a * 1000 > worstSeam[0]) worstSeam = [a * 1000, r.id + '#' + i]; }
  });
}
chk('A7', '真 arrange 跑全库：代码自己造出来的句间空档必须一处都没有', air === 0,
  `空档 ${air} 处 / ${Math.round(airMs)}ms（第三十八批改前实测 56 处 / 15385ms / 平均 275ms）· 最大 ${r4(worstSeam[0])}ms ${worstSeam[1]}`);
chk('A8', 'arrange 源码里不许再出现「补齐到整拍」或固定秒数的空档',
  !/Math\.ceil/.test(ARR_SRC) && !/whole\s*\*\s*beat/.test(ARR_SRC) && !/\bgap\b/.test(ARR_SRC) && !/\+= \.\d/.test(ARR_SRC),
  ARR_SRC.split('\n').filter(l => /t \+=|for \(|for\(|if\(nt/.test(l)).map(s => s.trim()).join(' | '));
let played = [];
const arrangeSpy = new Function('beginSong', 'musicbox', ARR_SRC + '\nreturn arrange;')(() => ({}), f => { played.push(f); });
const RESTED = [{ text: '好', notes: [[261.63, 1, '好'], [0, 1, '']] }, { text: '呀', notes: [[293.66, 1, '呀']] }];
const rp = arrangeSpy(RESTED, { beat: .5 });
chk('A9', '休止音（音高写 0）不敲琴、不亮字，但照样占拍——停顿从此只能这么写在谱上',
  played.length === 2 && played.every(f => f) && Math.abs(rp.starts[1] - 1) < 1e-9 && Math.abs(rp.total - 1.5) < 1e-9 &&
    alignReal(RESTED[0]).reduce((a, x) => a + x.length, 0) === 1 && alignReal(RESTED[0])[1].length === 0,
  `敲琴 ${played.length} 次（两个响音该敲、休止不该敲）· starts=${JSON.stringify(rp.starts.map(r4))} total=${r4(rp.total)} 期望[0,1]/1.5`);

/* ---------- A11 两处内容缺陷 ---------- */
/* 第四十五批：carrot 补成四段全本（歌词本每段都以「拔萝卜，拔萝卜」起头，见账本 lyric 维度），
   所以这句**总共**出现 4 次。本判据原本要钉的是同一个缺陷——同一段里把这句连着抄两遍（=一首歌唱四遍），
   故把它按「段」来量：相邻两行不许同字，出现次数 = 段数 = 句数 / 6，每句仍是 6 个音。 */
const carrot = RS.find(x => x.id === 'carrot');
const cIdx = carrot ? carrot.lines.map((l, i) => l.text === '拔萝卜，拔萝卜' ? i : -1).filter(i => i >= 0) : [];
const cbt = cIdx.length;
const cbtAdj = cIdx.filter(i => i > 0 && cIdx.indexOf(i - 1) >= 0).length;
const cbtNote = carrot ? (carrot.lines.find(l => l.text === '拔萝卜，拔萝卜') || { notes: [] }).notes.length : 0;
const cVerses = carrot && carrot.lines.length % 6 === 0 ? carrot.lines.length / 6 : -1;
const nc = RS.find(x => x.id === 'nongchang');
const ncBad = nc ? nc.lines.filter(l => charsOf(l.text).length !== l.notes.length).length : -1;
const ncNotes = nc ? nc.lines.filter(l => l.text.indexOf('叽叽') >= 0 || l.text.indexOf('嘎嘎') >= 0).map(l => l.notes.length).join('/') : '';
chk('A11', '「拔萝卜」每一段只唱一遍那句重复（不许连着抄两遍）；「这里叽叽叽」补齐音符后字音相等',
  cbt === cVerses && cbtAdj === 0 && cbtNote === 6 && ncBad === 0,
  `全本 ${carrot ? carrot.lines.length : 0} 句 = ${cVerses} 段 · 「拔萝卜，拔萝卜」出现 ${cbt} 次（每段一次）× ${cbtNote} 音 · 段内连着抄两遍的 ${cbtAdj} 处（第三十三批改前：首句被抄成两行 = 一首歌唱四遍）· 王老先生字音不等 ${ncBad} 句 · 叽嘎句音数 ${ncNotes}`);

/* ---------- A10 / A12 / A13 真浏览器 ---------- */
const MIME = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.png': 'image/png',
  '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg', '.json': 'application/json', '.svg': 'image/svg+xml' };
const server = http.createServer((rq, res) => {
  const url = decodeURIComponent(rq.url.split('?')[0]);
  const f = path.join(ROOT, url.replace(/^\/+/, '') || 'index.html');
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('404'); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
let pageOut = null;
// 页内一律从「谱面事实」自己算一遍应有时刻表（不调产品的 alignLine），再跟产品排出来的对表
const PAGE = `(function(){
function T1(c){ return /[^\\s\\p{P}\\p{S}]/u.test(c); }
function charsOf2(t){ return [].slice.call(t).filter(T1); }
// 从曲谱直接算每个字该亮的时刻（毫秒，相对按播放键那一瞬）：标注优先，没标注就一比一
function buildExpect(r){
  var beat=r.beat||.48, plan=AudioFX.arrange(r.lines, r.beat?{beat:r.beat}:null), exp={};
  r.lines.forEach(function(ln,i){
    var notes=ln.notes||[], cs=charsOf2(ln.text);
    var syl=notes.map(function(nt){ return typeof nt[2]==='string'?nt[2]:''; });
    var hasAnn=syl.some(function(s){ return s!==''; });
    var t=0, p=0;
    notes.forEach(function(nt,nj){
      var nd=(nt[1]||1)*beat;
      var my = hasAnn ? [].slice.call(syl[nj]) : ((nt[0]&&p<cs.length)?[cs[p]]:[]);
      my.forEach(function(ch,z){ exp[i+'-'+(p+z)]=Math.round((plan.starts[i]+t+nd*z/my.length)*1000)+140; });
      if(hasAnn) p+=my.length; else if(nt[0]) p++;
      t+=nd;
    });
  });
  return {exp:exp, plan:plan};
}
window.__sing=function(){
  var out={errs:[]};
  function err(m){ out.errs.push(String(m&&m.message||m).slice(0,200)); }
  var oL=window.later, oLC=window.lightChar, oStop=window.stopRhyme, oML=window.markLearned,
      oCG=window.completeGame, oPS=window.paintSinging, oPB=window.paintRhymeBtns, oHu=window.hush;
  var sched=[], q=[], curMs=-1;
  try{
    go('rhyme');
    window.stopRhyme=function(){}; window.markLearned=function(){}; window.completeGame=function(){};
    window.paintSinging=function(){}; window.paintRhymeBtns=function(){}; window.hush=function(){};
    window.lightChar=function(line,k){ sched.push({line:line,k:k,ms:curMs}); };
    window.later=function(fn,ms){ q.push({fn:fn,ms:ms}); return 0; };
    RHYMES.forEach(function(r){
      Rhyme.id=r.id; Rhyme.playing=false; Rhyme.mode=''; Rhyme.done=false; Rhyme.seq++;
      sched=[]; q=[];
      try{ renderRhyme(); startRhymePlay(false,0); }catch(e){ err(r.id+' 排期抛错：'+e); }
      q.forEach(function(it){ curMs=it.ms; try{ it.fn(); }catch(e){} });
      var be=buildExpect(r), got={};
      sched.forEach(function(x){ var k=x.line+'-'+x.k; if(got[k]===undefined) got[k]=x.ms; });
      var miss=0, worst=0, extra=0, worstAt='';
      Object.keys(be.exp).forEach(function(k){
        if(got[k]===undefined){ miss++; return; }
        var d=Math.abs(got[k]-be.exp[k]);
        if(d>worst){ worst=d; worstAt=k+' 排'+got[k]+'ms 该'+be.exp[k]+'ms'; }
      });
      Object.keys(got).forEach(function(k){ if(be.exp[k]===undefined) extra++; });
      out[r.id]={words:Object.keys(be.exp).length, lit:sched.length, miss:miss, extra:extra, worst:worst, at:worstAt};
    });
  }catch(e){ err('排期段整体异常：'+e); }
  window.later=oL; window.lightChar=oLC; window.stopRhyme=oStop; window.markLearned=oML;
  window.completeGame=oCG; window.paintSinging=oPS; window.paintRhymeBtns=oPB; window.hush=oHu;
  // A13：真播放一首「带标点」的歌（挑全库最短的一首），量字灯实际到货时刻
  var pick=null, best=1e9;
  RHYMES.forEach(function(r){
    var pc=0; r.lines.forEach(function(l){ pc+=l.text.length-charsOf2(l.text).length; });
    if(pc>0){ var s=0; r.lines.forEach(function(l){ l.notes.forEach(function(n){ s+=(n[1]||1); }); });
      var sec=s*(r.beat||.48); if(sec<best){ best=sec; pick=r.id; } }
  });
  out.pick={id:pick, sec:Math.round(best*1000)};
  if(!pick) return Promise.resolve(JSON.stringify(out));
  var r2=RHYMES.filter(function(x){return x.id===pick;})[0];
  var be2=buildExpect(r2), want=be2.exp, plan2=be2.plan, npunct=0, r2p=0;
  r2.lines.forEach(function(l){ npunct+=l.text.length-charsOf2(l.text).length; });
  var seen={}, punctLit=0, t0=0;
  var st=document.createElement('style');
  st.textContent='*,*::before,*::after{transition:none!important;animation:none!important}';
  document.head.appendChild(st);
  var obs=new MutationObserver(function(ms){
    var now=performance.now()-t0;
    ms.forEach(function(m){
      var el=m.target;
      if(!el.classList||!el.classList.contains('rc')||!el.classList.contains('lit')) return;
      var li=[].slice.call(document.querySelectorAll('#wrap-rhyme .rhyme-line')).indexOf(el.parentNode);
      var dk=el.getAttribute('data-ci');
      if(dk===null){ punctLit++; return; }
      var key=li+'-'+dk;
      if(seen[key]===undefined) seen[key]=now;
    });
  });
  obs.observe(document.querySelector('#wrap-rhyme'), {subtree:true, attributes:true, attributeFilter:['class']});
  Rhyme.id=pick; Rhyme.playing=false; Rhyme.mode=''; Rhyme.done=false; Rhyme.seq++;
  renderRhyme();
  t0=performance.now();
  startRhymePlay(false,0);
  var wait0=Date.now(), CAP=Math.max(4000, plan2.total*1000+4000);
  return new Promise(function(res){
    (function poll(){
      var last=0; Object.keys(seen).forEach(function(k){ if(seen[k]>last) last=seen[k]; });
      var over=Date.now()-wait0;
      if(last<plan2.total*1000+60 && over<CAP) return setTimeout(poll,50);
      obs.disconnect(); st.remove();
      var worst=0, miss=0, prev=-1, mono=true, sd=[];
      Object.keys(want).forEach(function(k){
        if(seen[k]===undefined){ miss++; return; }
        var d=seen[k]-want[k];
        if(Math.abs(d)>Math.abs(worst)) worst=d;
        if(seen[k]<prev-1) mono=false; prev=seen[k]; sd.push(Math.round(d));
      });
      out.play={want:Object.keys(want).length, got:Object.keys(seen).length, miss:miss, worst:Math.round(worst),
        mono:mono, punctLit:punctLit, npunct:npunct, waited:over, sample:sd.slice(0,10)};
      res(JSON.stringify(out));
    })();
  });
};
})()`;

const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'sing-prof-'));
let chrome = null;
function sustainVal() {
  const m = /const MBOX_SUSTAIN = ([.0-9]+);/.exec(SOUND);
  return m ? +m[1] : NaN;
}
try {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + server.address().port + '/';
  chrome = spawn(CHROME_BIN, ['--headless=new', '--disable-gpu', '--no-sandbox', '--no-first-run', '--mute-audio',
    '--user-data-dir=' + prof, '--remote-debugging-port=0', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  let log = '';
  chrome.stderr.on('data', d => { log += d.toString('utf8'); });
  for (let i = 0; i < 250 && !/DevTools listening on ws:/.test(log); i++) await sleep(100);
  const mm = /DevTools listening on (ws:\/\/127\.0\.0\.1:\d+\/\S+)/.exec(log);
  if (!mm) throw new Error('没拿到 CDP 端口：' + log.slice(-200));
  const ws = new WebSocket(mm[1]);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('CDP ws 连不上')); });
  let seq = 0; const pend = new Map();
  ws.onmessage = ev => { const d = JSON.parse(ev.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } };
  const send = (method, params, sessionId) => new Promise((res, rej) => {
    const id = ++seq;
    pend.set(id, d => d.error ? rej(new Error(method + ': ' + JSON.stringify(d.error))) : res(d.result));
    ws.send(JSON.stringify({ id, method, params: params || {}, sessionId }));
    setTimeout(() => { if (pend.has(id)) { pend.delete(id); rej(new Error('CDP 超时 ' + method)); } }, 120000);
  });
  const { targetId } = await send('Target.createTarget', { url: base + 'index.html' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  await send('Runtime.enable', {}, sessionId);
  await send('Page.enable', {}, sessionId);
  let ready = false;
  for (let i = 0; i < 120; i++) {
    const w = await send('Runtime.evaluate', {
      expression: "(typeof RHYMES!=='undefined'&&typeof alignLine==='function'&&typeof AudioFX!=='undefined'&&typeof startRhymePlay==='function')?1:0",
      returnByValue: true
    }, sessionId);
    if (w.result && w.result.value === 1) { ready = true; break; }
    await sleep(250);
  }
  if (!ready) throw new Error('页面里的 RHYMES/alignLine/AudioFX/startRhymePlay 没就绪');
  await send('Runtime.evaluate', { expression: PAGE }, sessionId);
  const t0 = Date.now();
  const rr = await send('Runtime.evaluate', { expression: 'window.__sing()', awaitPromise: true, returnByValue: true }, sessionId);
  if (rr.result.exceptionDetails) throw new Error('页内异常：' + JSON.stringify(rr.result.exceptionDetails.exception || rr.result.exceptionDetails).slice(0, 300));
  pageOut = JSON.parse(rr.result.value);
  const took = Date.now() - t0;

  /* A12 全库逐字排期（对表的是从谱面独立算出来的那张表） */
  const per = RS.map(r => ({ id: r.id, x: pageOut[r.id] })).filter(o => o.x);
  const sumW = per.reduce((a, o) => a + o.x.words, 0);
  const missAll = per.reduce((a, o) => a + o.x.miss, 0), extraAll = per.reduce((a, o) => a + o.x.extra, 0);
  const worstSong = per.reduce((a, o) => (!a || o.x.worst > a.x.worst) ? o : a, null);
  chk('A12', '全库逐字排期实测：产品排出的亮字时刻 = 谱面对照表算出的音头时刻（一字不差、不多排、不漏排）',
    per.length === RS.length && missAll === 0 && extraAll === 0 && worstSong && worstSong.x.worst === 0,
    `${per.length} 首 · 可唱字 ${sumW} 个 · 漏排 ${missAll} · 多排 ${extraAll} · 最大偏差 ${(worstSong || {}).x ? (worstSong.x.worst + 'ms') : '—'}${(worstSong || {}).x ? '（' + worstSong.id + ' ' + worstSong.x.at + '）' : ''} · 取数 ${took}ms`);

  /* A13 真播放 */
  const pl = pageOut.play;
  chk('A13', `真页面播完《${(pageOut.pick || {}).id || '—'}》：字灯到货与音头对表（≤120ms）、标点一次都没亮`,
    !!pl && pl.miss === 0 && Math.abs(pl.worst) <= 120 && pl.punctLit === 0 && pl.mono && pl.npunct > 0,
    pl ? `应亮 ${pl.want} 字 · 实亮 ${pl.got} · 漏 ${pl.miss} · 最大偏差 ${pl.worst}ms · 标点 ${pl.npunct} 个亮了 ${pl.punctLit} 次 · 顺序单调=${pl.mono} · 实际等 ${pl.waited}ms（曲长 ${pageOut.pick.sec}ms）` : '没跑成');

  /* A10 延音地板：接缝谷必须连得上又分得开 */
  const ENV = `(function(){var SR=22050,W=32,SUST=__SUST__;
  var ctx=new OfflineAudioContext(1,Math.ceil(SR*4),SR);
  var m=ctx.createGain();m.gain.value=1;m.connect(ctx.destination);
  function mb(f,at,dur,vol){var t=at,end=t+dur+.15;
    [[1,1],[2,.35],[3,.15]].forEach(function(pt){var o=ctx.createOscillator(),g=ctx.createGain();
      o.type='sine';o.frequency.value=f*pt[0];g.gain.setValueAtTime(.0001,t);
      g.gain.linearRampToValueAtTime(vol*pt[1],t+.003);
      g.gain.exponentialRampToValueAtTime(vol*pt[1]*SUST,t+dur);
      g.gain.exponentialRampToValueAtTime(.0005,end);
      o.connect(g);g.connect(m);o.start(t);o.stop(end+.03);});}
  var B=.5;[523.25,587.33,659.25].forEach(function(f,i){mb(f,i*B,B,.4);});
  return ctx.startRendering().then(function(b){
    var buf=b.getChannelData(0),n=Math.floor(buf.length/W),env=[],i,k,pk=0;
    for(i=0;i<n;i++){var mx=0;for(k=0;k<W;k++){var v=Math.abs(buf[i*W+k]);if(v>mx)mx=v;}env.push(mx);if(mx>pk)pk=mx;}
    var a=Math.round(0.92*B*SR/W),c=Math.round(1.06*B*SR/W),mn=1e9;
    for(i=a;i<=c;i++) if(env[i]<mn) mn=env[i];
    var ip=Math.round(1.02*B*SR/W), off=1;
    for(i=ip;i<n;i++){ if(env[i]<pk*0.10){ off=((i*W/SR)-B)/B; break; } }
    return JSON.stringify({valley:mn/pk, ring:+off.toFixed(3)});});})()`
    .replace('__SUST__', String(sustainVal()));
  const er = await send('Runtime.evaluate', { expression: ENV, awaitPromise: true, returnByValue: true }, sessionId);
  if (er.result.exceptionDetails) throw new Error('包络探针异常：' + JSON.stringify(er.result.exceptionDetails).slice(0, 240));
  const env = JSON.parse(er.result.value);
  chk('A10', '延音地板实测：句内接缝的包络谷要既「连得上」（≥3% 峰值，不再一音一空档）又「分得开」（≤12%，音头才数得出来）',
    env.valley >= 0.03 && env.valley <= 0.12 && sustainVal() > 0 && sustainVal() <= 0.10,
    `接缝谷 ${(env.valley * 100).toFixed(1)}% 峰值 · 音到 ${(env.ring * 100).toFixed(0)}% 时值才掉到 10% · MBOX_SUSTAIN=${sustainVal()}（改前实测 0.7%/55%；.10 时节奏门 R2 只检出 2337/2482 个音头）`);
  if ((pageOut.errs || []).length) chk('A15', '页内零异常', false, pageOut.errs.slice(0, 3).join(' | '));
} catch (e) {
  chk('X0', '浏览器探针本身没崩', false, String(e && e.stack || e).slice(0, 300));
} finally {
  server.close();
  if (chrome && chrome.exitCode === null && chrome.signalCode === null) {
    chrome.kill('SIGTERM');
    await Promise.race([new Promise(res => chrome.once('exit', res)), sleep(5000)]);
    if (chrome.exitCode === null && chrome.signalCode === null) { try { chrome.kill('SIGKILL'); } catch (e) {} }
  }
  try { fs.rmSync(prof, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch (e) {}
}

/* ---------- A14 自我证伪：四种坏法必须当场被抓（只在内存里注入，产品文件一个字节都不动）---------- */
const hits = [];
const ANCHOR1 = "if(syl.some(s=>s!=='')){";
const ANCHOR4 = 't += dur;\n      }\n    }';
// J1 标注不认（退回旧的按字数插值）
if (RHYME.includes(ANCHOR1)) {
  const al = alignOf(RHYME.replace(ANCHOR1, 'if(false){'));
  let moved = 0, diff = 0;
  for (const r of RS) r.lines.forEach(ln => {
    const syl = (ln.notes || []).map(nt => typeof nt[2] === 'string' ? nt[2] : '');
    if (!syl.some(s => s !== '')) return;
    const a = JSON.stringify(al(ln)), b = JSON.stringify(alignReal(ln));
    if (a !== b) diff++;
    const cs = charsOf(ln.text);
    if (al(ln).reduce((x, y) => x + y.length, 0) !== cs.length) moved++;
  });
  hits.push(['J1 把字音标注当没写（退回线性插值）', diff > 0, `A3 会抓到 ${diff} 句排法变了，其中 ${moved} 句字被挤掉`]);
} else hits.push(['J1 注入锚点没找到', false, ANCHOR1]);
// J2 标注里漏写一个字
const ROW = /(\{text:'快来帮我们拔萝卜', notes:\[[^\]]*(?:\[[^\]]*\],?)*\])\}/;
if (ROW.test(RHYME)) {
  const drop = RHYME.replace(ROW, (m0) => m0.replace("'我们'", "'我'"));
  let bad = 0;
  rhymesOf(drop).forEach(r => r.lines.forEach(ln => {
    const syl = (ln.notes || []).map(nt => typeof nt[2] === 'string' ? nt[2] : '');
    if (syl.some(s => s !== '') && syl.join('') !== charsOf(ln.text).join('')) bad++;
  }));
  hits.push(['J2 标注里漏写一个字', bad > 0, `A1 抓到 ${bad} 句拼字不等`]);
} else hits.push(['J2 注入锚点没找到', false, String(ROW)]);
// J3 标点也算一个字
if (RHYME.includes(SING_RE_SRC)) {
  const loose = RHYME.replace(SING_RE_SRC, 'const SING_RE = /\\S/;');
  let bad = 0;
  rhymesOf(loose).forEach(r => r.lines.forEach(ln => {
    const syl = (ln.notes || []).map(nt => typeof nt[2] === 'string' ? nt[2] : '');
    if (!syl.some(s => s !== '')) return;
    if (syl.join('') !== [...ln.text].filter(c => /\S/.test(c)).join('')) bad++;
  }));
  hits.push(['J3 把标点也算成一个字', bad > 0, `A1/A4 抓到 ${bad} 句（带「，」的标注句全数对不上）`]);
} else hits.push(['J3 注入锚点没找到', false, SING_RE_SRC]);
// J4 代码重新自动补停顿
if (ARR_SRC.includes(ANCHOR4)) {
  const ar = arrangeOf(SOUND.replace(ANCHOR4, 't += dur;\n      }\n      const w = Math.ceil(t/beat - 1e-6); if(w*beat > t) t = w*beat;\n    }'));
  const bh = ar([{ text: '一', notes: [[261.63, 1.5]] }, { text: '二', notes: [[293.66, 1]] }], { beat: .4 });
  hits.push(['J4 把「句末自动补到整拍」加回 arrange', Math.abs(bh.starts[1] - .6) > 1e-6 && /Math\.ceil/.test(blockOf(SOUND.replace(ANCHOR4, 't += dur;\n      }\n      const w = Math.ceil(t/beat - 1e-6); if(w*beat > t) t = w*beat;\n    }'), 'function arrange(lines, opt){')),
    `构造用例 starts=${JSON.stringify(bh.starts.map(r4))}（0.6 被撑成 ${r4(bh.starts[1])}）→ A7/A8 双红`]);
} else hits.push(['J4 注入锚点没找到', false, 'arrange 尾部']);
hits.forEach(([nm, ok, det], i) => chk('A14' + 'abcd'[i], nm + ' → 必须被抓', ok, det));

const bad = rows.filter(r => !r.ok);
rows.forEach(r => console.log((r.ok ? '  PASS  ' : '  FAIL  ') + r.id.padEnd(6) + String(r.name).padEnd(58) + r.detail.slice(0, 100)));
console.log('\n跟唱对齐门：' + (bad.length ? 'FAIL ' + bad.length + ' 项' : 'PASS 全部通过（' + rows.length + ' 项）'));
fs.writeFileSync(path.join(ROOT, '_singcheck.txt'), JSON.stringify({
  计数: { ALL, words, annLines, one2one, melisma, multi, punct, 标注: { badSpell, missChar, fallback, nonInt } },
  页面: pageOut, rows
}, null, 1), 'utf8');
process.exit(bad.length ? 1 : 0);
