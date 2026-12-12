// 用法：node tools/_tts-end-check.mjs（要 Chromium，路径靠 CHROME_BIN）
// 「这句真的念完了」那条信号链的验收门（审查第四十三批，第三十三道强制门）。
//
// 为什么现在才有这一道：全站几十处「等念完再往下走」从前只有一个来源——sayMs() 按字数估
// （实测长句偏 8~9%）。估短了下一句压上一句的尾字，估长了就是第四十二批实测那 4~8 秒干等。
// 用户定夺走 TTS 完成回调这条路：网页版听 SpeechSynthesisUtterance 的 onstart/onend/onerror，
// APK 里由 MainActivity 的 UtteranceProgressListener 回抛 window.__ttsNote(号,'s'|'e')。
// 而 **Kotlin 侧此前一道门都没有**（40 个具名步骤全跑 js/css/tools），桥的方法名两边各抄一份、
// 谁改谁红都没人管——所以这道门连带把 JS↔Kotlin 那道接缝（S5/S6/S8）第一次钉住。
//
// headless 没有嗓子，所以页内一律用**可控桩**：桩只负责在指定毫秒派 onstart/onend（或干脆不派），
// 走的全是产品自己的 speakCn / speakThen / sayNext / hush / clearTimers，判据读的是「下一题那一跳
// 落在第几毫秒」与「保险丝那个估时」的先后关系。真机耳验另见 docs/当前状态.md §4.1 第 51 条。
//
// 判据（22 项 = 静态 8 + 页内 14；页内另有 E0，只在探针自己抛错时才落一条红）：
//   静态  S1 号与把手这套东西齐了（speakHandle/ttsWatch/ttsNote/window.__ttsNote）
//         S2 sayNext 收下第四个参数，且保险丝仍是 max(min, sayMs(text))——回调只许提前，不许延后
//         S3 games.js 每一处 sayNext 都真的把号/把手交了出去（逐条现读，不许还有三参数的调用）
//         S4 hush() 与 clearTimers() 都摘登记（被掐掉的那一句、休息屏之后的迟到回报都不许再往前推）
//         S5 JS 用到的 AndroidTts 方法名全部在 MainActivity 的 @JavascriptInterface 里存在
//         S6 Kotlin 侧三条纪律：listener 在 ready=true 之前挂、回抛的号过白名单过滤、destroyed 之后不打
//         S7 「没开过口的结束不算念完」这条挡板的源码形状（onstart 派 's'、ttsNote 里 at<0 直接 return）
//         S8 壳子那个 listener 四个回调全覆盖（**无码 onError 才是抽象的那个**——云端编译器就是这么报的）、
//            且都不调 super（一次错误只回抛一次）
//   页内  E1 网页版 onstart→onend → 提前推进，且提前量对得上桩给的毫秒
//         E2 只 onend 没 onstart → 一律不许提前（没嗓子时某些实现会直接派 onend）
//         E3 一个事件都不派 → 仍按估时自己走完（不停死在一屏）
//         E4 APK 桥：交出去的号形如 t<数字>，回抛 's'+'e' 后当场提前（这就是 Kotlin 要遵守的契约）
//         E5 老壳子（没有 speakCb）→ 照旧调 speak、不提前、不抛（新旧 APK 混装那一档）
//         E6 hush 之后迟到的 onend 不许推进（换题/暂停掐掉的那一句不算念完）
//         E6b E6 那一档的保险丝仍会走到底（摘登记不等于停流程）
//         E7 同一句回报两次结束 → 下一题只跳一次
//         E8 先登记等待、后开口念（动物乐园那种「叫完才夸」）→ 把手接得上
//         E9 speakThen 走 TTS 兜底时同样接真信号；不派事件也照样接力
//         E9b speakThen 拿不到回报时按估时接力（诗词/故事整首不许停死）
//         E10 真页面不挂桩：无引擎时停留与估时同量级（钉住「这条链没接上时行为一字没变」）
//         E11 反恒绿：把 ttsWatch 换成空函数重跑 E1 那一档，提前必须消失
//         E12 全程零脚本错误
//
// 两条踩过的坑（写在这里免得下一个人再踩）：
//   1) 门内 ck 的名字与读数里不许出现尖括号——--dump-dom 会把 <pre> 里的文本转义成 &lt;/&gt;，
//      回读后名字被改写、跨轮对不上（E4 原名「t<数字>」已改成「t 加数字」）。
//   2) E4 的提前量从「回抛那一刻」起算，不从轮询起算：先等 500ms 才报 'e'，若以轮询起点算会把
//      桩自己那段等待算进提前量里，读数假得看不出来。
//
// 改前对照（git archive HEAD 的树 + 本脚本，HEAD=第四十二批收尾）：静态 S1–S8 全红，页内探针死在
// 「ReferenceError: speakHandle is not defined」→ 8 项非 success 8 个 FAIL。落盘产物 _ttsend.txt。
import fs from 'fs';
import path from 'path';
import os from 'os';
import { execFileSync } from 'child_process';

const ROOT = path.join(import.meta.dirname, '..');
const CHROME_BIN = process.env.CHROME_BIN || (typeof process.getBuiltinModule === 'function'
  ? ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/chromium-browser',
     '/usr/bin/chromium', '/usr/bin/google-chrome-stable', '/usr/bin/google-chrome', '/snap/bin/chromium'].find((p) => process.getBuiltinModule('fs').existsSync(p))
  : 'chromium') || 'chromium';
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const nodeChecks = [];
function nk(name, ok, note){ nodeChecks.push({ name, ok: !!ok, note: String(note == null ? '' : note) }); }

/* ===================== 静态侧 ===================== */
const snd = fs.readFileSync(path.join(ROOT, 'js', 'sound.js'), 'utf8');
const gms = fs.readFileSync(path.join(ROOT, 'js', 'games.js'), 'utf8');
const ui = fs.readFileSync(path.join(ROOT, 'js', 'ui.js'), 'utf8');
const kt = fs.readFileSync(path.join(ROOT, 'android/app/src/main/java/com/qiqu/kids/MainActivity.kt'), 'utf8');
const strip = (s) => s.split('\n').map((l) => l.replace(/\/\/.*$/, '')).join('\n');
const SNDS = strip(snd), KT = strip(kt);

const noteBody = (SNDS.match(/function ttsNote\(id, kind\)\{[\s\S]*?\n\}/) || [''])[0];
const sayBody = (SNDS.match(/function sayNext\(next, text, min, sp\)\{[\s\S]*?\n\}/) || [''])[0];
nk('S1 号、把手、回抛入口三样都在 sound.js 里',
  /function speakHandle\(\)\{return \{id:0,fn:null\};\}|function speakHandle\(\)\{ return \{id:0, fn:null\}; \}/.test(SNDS)
  && /function ttsWatch\(sp, fn\)/.test(SNDS) && /function ttsNote\(id, kind\)/.test(SNDS)
  && /window\.__ttsNote = ttsNote/.test(SNDS) && /function ttsVoid\(\)/.test(SNDS),
  'speakHandle ' + (/function speakHandle/.test(SNDS) ? '在' : '缺') + ' · ttsWatch ' + (/function ttsWatch/.test(SNDS) ? '在' : '缺') +
  ' · ttsNote ' + (/function ttsNote/.test(SNDS) ? '在' : '缺') + ' · window.__ttsNote ' + (/window\.__ttsNote = ttsNote/.test(SNDS) ? '在' : '缺'));
nk('S2 sayNext 收下第四个参数，保险丝仍是估时（回调只许提前，不许把它排得更晚）',
  /function sayNext\(next, text, min, sp\)/.test(SNDS) && /ttsWatch\(sp, run\)/.test(sayBody) &&
  /Math\.max\(min\|\|0, sayMs\(text\)\)/.test(sayBody) && /if\(done\) return/.test(sayBody),
  'sayNext 体 ' + sayBody.length + ' 字 · ttsWatch ' + (sayBody.match(/ttsWatch/g) || []).length + ' 处 · max(min,sayMs) ' +
  (/Math\.max\(min\|\|0, sayMs\(text\)\)/.test(sayBody) ? '在' : '缺') + ' · done 挡板 ' + (/if\(done\) return/.test(sayBody) ? '在' : '缺'));

// 每一处 sayNext 的实参个数：从调用点现读到闭合括号，按顶层逗号数（不写死「10 处」这个数）
const sites = [];
{
  const re = /sayNext\(/g;
  let m;
  while ((m = re.exec(gms))) {
    let i = m.index + m[0].length, depth = 1, inQ = '', buf = '';
    for (; i < gms.length && depth > 0; i++) {
      const c = gms[i];
      if (inQ) { if (c === inQ) inQ = ''; buf += c; continue; }
      if (c === "'" || c === '"' || c === '`') { inQ = c; buf += c; continue; }
      if (c === '(' || c === '[' || c === '{') depth++;
      else if (c === ')' || c === ']' || c === '}') { depth--; if (depth === 0) break; }
      buf += c;
    }
    let d = 0, args = 1;
    for (const c of buf) { if (c === '(' || c === '[' || c === '{') d++; else if (c === ')' || c === ']' || c === '}') d--; else if (c === ',' && d === 0) args++; }
    sites.push({ line: gms.slice(0, m.index).split('\n').length, args });
  }
}
const noArg = sites.filter((s) => s.args < 4);
nk('S3 games.js 每一处 sayNext 都把号/把手交了出去',
  sites.length >= 9 && noArg.length === 0,
  '调用点 ' + sites.length + ' 处（行 ' + sites.map((s) => s.line).join(',') + '）· 少一个实参的 ' + noArg.length + ' 处' +
  (noArg.length ? '：' + noArg.map((s) => 'js/games.js:' + s.line).join(' ') : ''));

nk('S4 被掐掉与掐表之后都不许再往前推（hush 与 clearTimers 都摘这份登记）',
  /function hush\(\)\{[\s\S]{0,80}?ttsVoid\(\)/.test(SNDS) && /function clearTimers\(\)[^\n]*ttsVoid/.test(ui),
  'hush 里 ttsVoid ' + (/function hush\(\)\{[\s\S]{0,80}?ttsVoid\(\)/.test(SNDS) ? '在' : '缺') + ' · clearTimers 里 ttsVoid ' +
  (/function clearTimers\(\)[^\n]*ttsVoid/.test(ui) ? '在' : '缺'));

// JS 侧用到的桥方法名，逐条现读，不抄清单：
//   ① 显式的 AndroidTts.xxx(...)      ② ttsSend 里 A[addMode?'enqueueCb':'speakCb'] 与 A.enqueue/A.speak
const jsBridge = new Set();
[/AndroidTts\.([a-zA-Z]\w*)/g].forEach((re) => {
  let m; while ((m = re.exec(SNDS + gms + ui))) jsBridge.add(m[1]);
});
const sendBody = (SNDS.match(/function ttsSend\(text, h, addMode\)\{[\s\S]*?\n\}/) || [''])[0];
[/'(\w+Cb)'/g, /\bA\.([a-zA-Z]\w*)/g].forEach((re) => {
  let m; while ((m = re.exec(sendBody))) jsBridge.add(m[1]);
});
const kotlinFun = new Set([...KT.matchAll(/@JavascriptInterface\s+fun (\w+)\(/g)].map((m) => m[1]));
const orphan = [...jsBridge].filter((x) => !kotlinFun.has(x));
nk('S5 JS 用到的每一个 AndroidTts 方法，MainActivity 里都得真有一个 @JavascriptInterface 对着',
  jsBridge.has('speakCb') && jsBridge.has('enqueueCb') && jsBridge.size >= 4 && orphan.length === 0,
  'JS 用到 ' + [...jsBridge].sort().join('/') + '（ttsSend 体 ' + sendBody.length + ' 字）· 壳子提供 ' +
  [...kotlinFun].sort().join('/') + ' · 对不上的 ' + orphan.length + ' 个' + (orphan.length ? '：' + orphan.join('/') : ''));

const readyAt = KT.indexOf('ready = true');
const listenAt = KT.indexOf('setOnUtteranceProgressListener');
nk('S6 壳子侧三条纪律：listener 在 ready=true 之前挂上、回抛的号过白名单、页面拆了就不许再注入',
  listenAt >= 0 && readyAt >= 0 && listenAt < readyAt &&
  /utteranceId\.filter \{ it\.isLetterOrDigit\(\)/.test(KT) && /if \(!destroyed\) web\.evaluateJavascript/.test(KT) &&
  /if \(utteranceId == null \|\| utteranceId == "qiqu"\) return/.test(KT),
  'listener @' + listenAt + ' · ready=true @' + readyAt + ' · 号过滤 ' +
  (/utteranceId\.filter \{ it\.isLetterOrDigit\(\)/.test(KT) ? '在' : '缺') + ' · destroyed 挡板 ' +
  (/if \(!destroyed\) web\.evaluateJavascript/.test(KT) ? '在' : '缺'));

nk('S7 「没开过口的结束不算念完」这块挡板在源码里（onstart 派 s、ttsNote 里没记到号就 return）',
  /u\.onstart = \(\)=>ttsNote\(id, 's'\)/.test(SNDS) && /if\(at < 0\) return/.test(noteBody) &&
  /kind === 's'/.test(noteBody),
  'ttsNote 体 ' + noteBody.length + ' 字 · onstart 派 s ' + (/u\.onstart = \(\)=>ttsNote\(id, 's'\)/.test(SNDS) ? '在' : '缺') +
  ' · 未开口的结束被挡 ' + (/if\(at < 0\) return/.test(noteBody) ? '在' : '缺'));

// S8：这个签名清单不是抄来的——云端 compileDebugKotlin 就是这么报的（run 48960929185 /
// job 150589702607）："Class '<anonymous>' is not abstract and does not implement abstract base
// class member 'onError'"。抽象的是**无码**那一个，只重写带码的那版编不过；本机没有 Android SDK，
// 这条静态判据就是那台编译器唯一的本地替身。
const pAt = KT.indexOf('private val progress');
const progBody = pAt >= 0 ? KT.slice(pAt, KT.indexOf('\n    }', pAt) + 1) : '';
const progSuper = (progBody.match(/super\./g) || []).length;
nk('S8 壳子那个 listener 四个回调都得覆盖到（无码 onError 才是抽象的那个），且都不调 super 免得一次错误报两遍',
  pAt >= 0 && /override fun onStart\(utteranceId: String\?\)/.test(progBody) &&
  /override fun onDone\(utteranceId: String\?\)/.test(progBody) &&
  /override fun onError\(utteranceId: String\?\) \{/.test(progBody) &&
  /override fun onError\(utteranceId: String\?, errorCode: Int\)/.test(progBody) && progSuper === 0,
  'listener 体 ' + progBody.length + ' 字 · onStart ' + (/override fun onStart/.test(progBody) ? '在' : '缺') +
  ' · onDone ' + (/override fun onDone/.test(progBody) ? '在' : '缺') +
  ' · onError 无码 ' + (/override fun onError\(utteranceId: String\?\) \{/.test(progBody) ? '在' : '缺') +
  ' · onError 带码 ' + (/override fun onError\(utteranceId: String\?, errorCode: Int\)/.test(progBody) ? '在' : '缺') +
  ' · 调 super ' + progSuper + ' 处');

/* ===================== 页内侧 ===================== */
const probe = `<script>
(function(){
  // 页面已有全局 const ST / let timers，探针一律 K 前缀，免得解析期撞名后一项都不跑
  function dump(o){ var p = document.getElementById('geo') || document.createElement('pre'); p.id='geo';
    p.textContent = JSON.stringify(o,null,1); if(!p.parentNode) document.body.appendChild(p); }
  function sleep(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }
  var KE = {checks:{}, notes:[]};
  function ck(name, ok, note){ KE.checks[name]=!!ok; KE.notes.push((ok?'OK ':'NO ')+name+(note!==undefined&&note!==true?' · '+note:'')); }
  // 轮询「下一题那一跳」落在第几毫秒，带上限，打实际毫秒（不用假定的数当读数）
  function until(fn, cap, step){ return new Promise(function(res){ var t0=performance.now();
    (function spin(){ if(fn()) return res(Math.round(performance.now()-t0));
      if(performance.now()-t0>cap) return res(-1); setTimeout(spin, step||20); })(); }); }
  // 网页版朗读引擎的可控桩：只在指定毫秒派事件，别的什么都不做
  function stubWeb(){
    var q = [];
    function FakeU(t){ this.text = t; }
    window.SpeechSynthesisUtterance = FakeU;
    Object.defineProperty(window, 'speechSynthesis', { value: {
      cancel: function(){ q.length = 0; },
      speak: function(u){ q.push(u); },
      getVoices: function(){ return []; }
    }, configurable: true });
    return { q: q };
  }
  function unstubWeb(){ try{ delete window.SpeechSynthesisUtterance; }catch(e){}
    try{ delete window.speechSynthesis; }catch(e){} }

  run().catch(function(e){ ck('E0 探针跑完', false, String(e && e.stack || e).slice(0,200));
    dump({ok:false, verdict:'FAIL 探针自己出错', 读数:KE.notes, 明细:KE.checks}); });

  async function run(){
    S.sound = true; S.age = 'big'; S.limitMin = 0;
    var R = window.__ttsNote || function(){};

    /* ---------- E10 先量真页面（一个桩都不挂）：无引擎时停留必须同改前 ---------- */
    var est = Math.round(sayMs('这里没有朗读引擎'));
    var f0 = speakHandle(); var n0 = 0;
    speakCn('这里没有朗读引擎', f0);
    sayNext(function(){ n0++; }, '这里没有朗读引擎', 120, f0);
    var jump0 = await until(function(){ return n0>0; }, est+4000, 25);
    ck('E10 不挂桩的真页面：引擎一声不出时按估时走完（这条链没接上时行为一字没变）',
      jump0 > 0 && jump0 >= est-250, '估时 ' + est + 'ms · 实际跳在 ' + jump0 + 'ms（提前=否）');
    clearTimers();

    /* ---------- E1 网页版 onstart→onend → 提前推进 ---------- */
    var w = stubWeb();
    var T1 = '这是一句用来量接力的话';
    var e1 = Math.round(sayMs(T1)), n1 = 0;
    var id1 = speakCn(T1, speakHandle());
    sayNext(function(){ n1++; }, T1, 120, id1);            // 用「说话还回来的号」这一形
    var u1 = w.q[0] || null;
    setTimeout(function(){ if(u1 && u1.onstart) u1.onstart(); }, 300);
    setTimeout(function(){ if(u1 && u1.onend) u1.onend(); }, 1100);
    var j1 = await until(function(){ return n1>0; }, e1+3000, 20);
    ck('E1 网页版：真念完（onstart 后 onend）当场提前推进',
      j1 > 0 && j1 < e1-500 && j1 >= 1050 && n1 === 1,
      '估时 ' + e1 + 'ms · 桩给的结束 1100ms · 实测跳在 ' + j1 + 'ms · 提前 ' + (e1-j1) + 'ms · 只跳 ' + n1 + ' 次');

    /* ---------- E2 只 onend 没 onstart → 不许提前 ---------- */
    var T2 = '没开过口的一句';
    var e2 = Math.round(sayMs(T2)), n2 = 0;
    var id2 = speakCn(T2, speakHandle());
    sayNext(function(){ n2++; }, T2, 120, id2);
    var u2 = w.q[w.q.length-1] || null;
    setTimeout(function(){ if(u2 && u2.onend) u2.onend(); }, 200);   // 只派结束
    var j2 = await until(function(){ return n2>0; }, e2+3000, 20);
    ck('E2 只有 onend、没报过 onstart → 一律不许提前（没嗓子时某些实现直接派 onend）',
      j2 > 0 && j2 >= e2-250, '估时 ' + e2 + 'ms · 桩在 200ms 派了 onend · 实测跳在 ' + j2 + 'ms（提前=否）');
    clearTimers();

    /* ---------- E3 一个事件都不派 → 仍按估时走完 ---------- */
    var T3 = '一声都不回报的一句';
    var e3 = Math.round(sayMs(T3)), n3 = 0;
    var id3 = speakCn(T3, speakHandle());
    sayNext(function(){ n3++; }, T3, 120, id3);
    var j3 = await until(function(){ return n3>0; }, e3+3000, 20);
    ck('E3 引擎一个事件都不派 → 保险丝照样把流程走完（绝不停死在一屏）',
      j3 > 0 && j3 >= e3-250 && j3 <= e3+600, '估时 ' + e3 + 'ms · 实测跳在 ' + j3 + 'ms');
    clearTimers();

    /* ---------- E4 APK 桥：号 + 回抛协议 ---------- */
    unstubWeb();
    var got = [];
    window.AndroidTts = {
      speak: function(t){ got.push(['speak', t]); },
      enqueue: function(t){ got.push(['add', t]); },
      speakCb: function(t, id){ got.push(['speakCb', t, id]); },
      cancel: function(){}, setRate: function(){}
    };
    var T4 = '壳子里念的这一句';
    var e4 = Math.round(sayMs(T4)), h4 = speakHandle(), n4 = 0;
    sayNext(function(){ n4++; }, T4, 120, h4);             // 先登记，后开口（动物乐园那一档的形状）
    speakCn(T4, h4);
    var cb = got.filter(function(x){ return x[0]==='speakCb'; })[0] || [];
    var id4 = String(cb[2] || '');
    var t4 = performance.now();
    R(id4, 's'); await sleep(500); R(id4, 'e');
    var p4 = await until(function(){ return n4>0; }, e4+3000, 20);
    var j4 = p4 < 0 ? -1 : Math.round(performance.now()-t4);   // 从回抛那一下起算，不是从轮询起算
    ck('E4 APK 桥：交出去的号形如 t 加数字，回抛 s 再 e 就当场提前（Kotlin 要守的就是这个契约）',
      /^t\\d+$/.test(id4) && j4 > 0 && j4 < e4-500 && j4 >= 480,
      'speakCb 被调 ' + got.filter(function(x){ return x[0]==='speakCb'; }).length + ' 次 · 交出的号 "' + (id4 || '没收到') +
      '" · 估时 ' + e4 + 'ms · 回抛后 ' + j4 + 'ms 跳的（s 之后 500ms 才报 e）· 提前 ' + (e4-j4) + 'ms');
    clearTimers();

    /* ---------- E5 老壳子（没有 speakCb）→ 退回估时，且不许抛 ---------- */
    var oldErr = '';
    window.AndroidTts = { speak: function(t){ got.push(['speak', t]); }, enqueue: function(t){ got.push(['add', t]); },
      cancel: function(){}, setRate: function(){} };
    var T5 = '老壳子念的这一句';
    var e5 = Math.round(sayMs(T5)), n5 = 0, called = 0;
    try{
      var id5 = speakCn(T5, speakHandle());
      sayNext(function(){ n5++; }, T5, 120, id5);
      called = got.filter(function(x){ return x[0]==='speak'; }).length;
    }catch(e){ oldErr = String(e && e.message || e); }
    var j5 = await until(function(){ return n5>0; }, e5+3000, 20);
    ck('E5 老壳子没有 speakCb → 照旧走 speak、不提前、不抛（新旧 APK 混装那一档）',
      !oldErr && called >= 1 && j5 > 0 && j5 >= e5-250,
      '抛错 "' + (oldErr || '无') + '" · speak 被调 ' + called + ' 次 · 估时 ' + e5 + 'ms · 实测跳在 ' + j5 + 'ms');
    clearTimers();

    /* ---------- E6 hush 之后迟到的 onend 不许推进 ---------- */
    window.AndroidTts = { speakCb: function(t, id){ window.__kid = id; }, cancel: function(){}, setRate: function(){} };
    var T6 = '被掐掉的那一句';
    var e6 = Math.round(sayMs(T6)), n6 = 0;
    var id6 = speakCn(T6, speakHandle());
    sayNext(function(){ n6++; }, T6, 120, id6);
    await sleep(120);
    hush();                                     // 换题/暂停把这一句掐了
    var k = await until(function(){ return n6>0; }, 300, 20);
    R(String(id6), 's'); R(String(id6), 'e');   // 迟到的回报（真引擎上 onend 常常还会上来）
    var k2 = await until(function(){ return n6>0; }, 600, 20);
    ck('E6 hush 掐掉的那一句，之后迟到的结束回报不许把流程推走',
      k === -1 && k2 === -1, 'hush 后 300ms 内跳了=' + (k >= 0) + ' · 补发 s/e 后再等 600ms 跳了=' + (k2 >= 0));
    // 收尾：让它自己按估时走完，确认没被这条测试卡死
    var j6 = await until(function(){ return n6>0; }, e6+2500, 25);
    ck('E6b 同一档场景保险丝仍会走到底', j6 > 0, '估时 ' + e6 + 'ms · 实测跳在 ' + j6 + 'ms');
    clearTimers();

    /* ---------- E7 同一句回报两次结束 → 只跳一次 ---------- */
    var T7 = '回报了两次结束的一句';
    var e7 = Math.round(sayMs(T7)), n7 = 0;
    var id7 = speakCn(T7, speakHandle());
    sayNext(function(){ n7++; }, T7, 120, id7);
    R(String(id7), 's'); R(String(id7), 'e'); R(String(id7), 'e');
    await sleep(200);
    var j7 = await until(function(){ return n7 >= 1; }, 400, 20);
    await sleep(Math.max(300, e7 - j7 + 200));   // 再等过保险丝那个点
    ck('E7 同一句回报两次结束 → 下一题只跳一次（估时那根也不许再推第二下）',
      n7 === 1 && j7 >= 0, 'n7=' + n7 + '（应为 1）· 第一次跳在 ' + j7 + 'ms · 估时 ' + e7 + 'ms');
    clearTimers();

    /* ---------- E8 先登记后开口（把手那一形） ---------- */
    var T8 = '等叫完才夸的那一句';
    var e8 = Math.round(sayMs(T8)), h8 = speakHandle(), n8 = 0;
    sayNext(function(){ n8++; }, T8, 120, h8);
    setTimeout(function(){ speakCn(T8, h8); R(String(h8.id), 's'); R(String(h8.id), 'e'); }, 900);
    var j8 = await until(function(){ return n8>0; }, e8+3000, 20);
    ck('E8 先排等待、后开口念（动物乐园「叫完才夸」那一档）→ 把手照样接得上',
      j8 > 0 && j8 < e8-500 && j8 >= 850 && /^t\\d+$/.test(String(h8.id)),
      '把手里的号 "' + h8.id + '" · 估时 ' + e8 + 'ms · 开口在 900ms · 实测跳在 ' + j8 + 'ms');
    clearTimers();

    /* ---------- E9 speakThen 走 TTS 兜底 ---------- */
    try{ delete window.AndroidTts; }catch(e){}
    var w9 = stubWeb();
    var T9 = '没有成品录音的一句';
    var e9 = Math.round(sayMs(T9)), n9 = 0;
    speakThen(T9, '', function(){ n9++; }, 0);
    var u9 = w9.q[0] || null;
    setTimeout(function(){ if(u9 && u9.onstart) u9.onstart(); }, 200);
    setTimeout(function(){ if(u9 && u9.onend) u9.onend(); }, 900);
    var j9 = await until(function(){ return n9>0; }, e9+3000, 20);
    ck('E9 speakThen 的 TTS 兜底也接真信号：念完就接力，不必等估时',
      j9 > 0 && j9 < e9-400 && j9 >= 850, '估时 ' + e9 + 'ms · 桩给的结束 900ms · 实测接力在 ' + j9 + 'ms');
    // 不派事件那一档：仍要接力
    var n9b = 0; speakThen('桩一声不派的那句', '', function(){ n9b++; }, 0);
    var j9b = await until(function(){ return n9b>0; }, e9+3000, 20);
    ck('E9b speakThen 拿不到回报时按估时接力（诗词/故事整首不许停死）', j9b > 0, '估时 ' + e9 + 'ms · 实测 ' + j9b + 'ms');
    clearTimers();
    unstubWeb();

    /* ---------- E11 反恒绿：摘掉 ttsWatch，提前必须消失 ---------- */
    var keep = window.ttsWatch;
    window.ttsWatch = function(){ /* 什么都不接 */ };
    var w11 = stubWeb();
    var T11 = '摘掉接线之后的一句';
    var e11 = Math.round(sayMs(T11)), n11 = 0;
    var id11 = speakCn(T11, speakHandle());
    sayNext(function(){ n11++; }, T11, 120, id11);
    var u11 = w11.q[0] || null;
    setTimeout(function(){ if(u11 && u11.onstart) u11.onstart(); }, 200);
    setTimeout(function(){ if(u11 && u11.onend) u11.onend(); }, 500);
    var j11 = await until(function(){ return n11>0; }, e11+3000, 20);
    ck('E11 反恒绿：把 ttsWatch 换成空函数重跑 E1 那一档，提前必须当场消失',
      j11 > 0 && j11 >= e11-250, '估时 ' + e11 + 'ms · 桩 500ms 就报完 · 摘线后实测跳在 ' + j11 + 'ms（应≈估时）');
    window.ttsWatch = keep;
    unstubWeb();

    var err = (window.__TTSERR || []).slice(0,3);
    ck('E12 全程零脚本错误', err.length === 0, err.length ? err.join(' / ') : '0 条');
    var bad = Object.keys(KE.checks).filter(function(k){ return !KE.checks[k]; });
    dump({ok: bad.length===0, verdict: bad.length ? 'FAIL 没过 ' + bad.length + ' 项：' + bad.join(',')
      : 'PASS 念完就走 ' + Object.keys(KE.checks).length + ' 项全过', 读数:KE.notes, 明细:KE.checks});
  }
})();
</script>`;

const boot = `<script>window.__TTSERR=[];window.addEventListener('error',function(e){window.__TTSERR.push(String(e.message||e.error));});</script>`;
const file = path.join(ROOT, '_tts-end-check.html');
const sentinel = '<pre id="geo"></pre><scr' + 'ipt>document.getElementById("geo").textContent = '
  + 'JSON.stringify({ok:false, verdict:"FAIL 探针没出结论（脚本没执行或解析期就死了）", 已攒读数:[]});</scr' + 'ipt>';
fs.writeFileSync(file, html.replace('</head>', boot + '</head>').replace('</body>', sentinel + probe + '\n</body>'), 'utf8');
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'qiqu-tts-'));
let dom = '', chromeErr = null;
try {
  dom = execFileSync(CHROME_BIN, ['--headless=new', '--disable-gpu', '--no-sandbox', '--mute-audio',
    '--autoplay-policy=no-user-gesture-required', '--allow-file-access-from-files',
    '--user-data-dir=' + profile, '--window-size=900,1000', '--virtual-time-budget=240000', '--dump-dom',
    'file:///' + file.replace(/\\/g, '/')], { maxBuffer: 1e8, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
} catch (e) { chromeErr = e; }
finally {
  try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 3 }); } catch (e) {}
  try { fs.unlinkSync(file); } catch (e) {}
}
if (chromeErr) {
  console.error('Chrome 没跑完（退出码 ' + chromeErr.status + '）：' + String(chromeErr.stderr || chromeErr.message).slice(0, 1200));
  process.exit(1);
}
const m = dom.match(/<pre id="geo">([\s\S]*?)<\/pre>/);
const text = m ? m[1].trim() : 'NO OUTPUT（探针没出结论）';
let parsed = null, pageOk = false;
try { parsed = JSON.parse(text); pageOk = parsed.ok === true; } catch (e) {}
console.log('=== 静态侧（号/把手/估时保险丝/JS↔Kotlin 接缝）===');
nodeChecks.forEach((c) => console.log((c.ok ? 'OK ' : 'NO ') + c.name + ' · ' + c.note));
console.log('\n=== 页内侧（可控桩走产品真函数）===');
if (parsed && parsed.读数) parsed.读数.forEach((x) => console.log(x));
else console.log(text.slice(0, 1200));
const total = nodeChecks.length + (parsed && parsed.明细 ? Object.keys(parsed.明细).length : 0);
const badStatic = nodeChecks.filter((c) => !c.ok).length;
const ok = pageOk && badStatic === 0;
console.log('\n念完就走门：' + total + ' 项（静态 ' + nodeChecks.length + ' + 页内 ' + (total - nodeChecks.length) +
  '），非 success ' + (badStatic + (pageOk ? 0 : 1)) + ' 个 → ' + (ok ? 'PASS' : 'FAIL'));
fs.writeFileSync(path.join(ROOT, '_ttsend.txt'), JSON.stringify({
  结论: ok ? 'PASS' : 'FAIL', verdict: parsed ? parsed.verdict : text.slice(0, 200),
  静态侧: nodeChecks, 页内: parsed || { 原文: text.slice(0, 2000) }
}, null, 1), 'utf8');
process.exit(ok ? 0 : 1);
