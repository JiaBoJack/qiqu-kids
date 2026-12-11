// 用法：node tools/_skip-check.mjs（要 Chromium，路径靠 CHROME_BIN）
// 答对以后那段「干等」的验收门（审查第四十二批）。
// 改前实测（同一道题连量两趟）：small 档答对到下一题要干等 animals 8287/7039ms、shapes 7037/6778、
// colors 6281/6288、counting 7531/4773、math 4018/4022ms，期间往屏幕上连点 16~33 下**没有一下有反应**
// （Round.locked 把答题和推进全拦了）——
// 孩子站在屏幕前空点，以为程序死了。现在 sayNext/finishCustom 排的那根等待会登记到 ui.js 的
// waitSkip，戳屏幕任意一处（带 data-action 的按钮除外）就收掉语音立刻往下走。
// 本门钉八件事：提前推进只推进一题、记账不多算、再听一遍按钮不被吃掉、不戳时默认停留不变、
// 自动走完登记要摘干净（否则下一题的点击会多推一题）、整轮走完能结算、静音档同样能提前、
// 休息屏 clearTimers 之后不留旧钩子。
import fs from 'fs';
import path from 'path';
import os from 'os';
import { execFileSync } from 'child_process';

const ROOT = path.join(import.meta.dirname, '..');
const CHROME_BIN = process.env.CHROME_BIN || (typeof process.getBuiltinModule === 'function'
  ? ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/chromium-browser',
     '/usr/bin/chromium', '/usr/bin/google-chrome', '/snap/bin/chromium'].find((p) => process.getBuiltinModule('fs').existsSync(p))
  : 'chromium') || 'chromium';
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

/* ---------------- node 侧：登记只有一根入口，钩子排在答题之前 ---------------- */
const ui = fs.readFileSync(path.join(ROOT, 'js', 'ui.js'), 'utf8');
const snd = fs.readFileSync(path.join(ROOT, 'js', 'sound.js'), 'utf8');
const gms = fs.readFileSync(path.join(ROOT, 'js', 'games.js'), 'utf8');
const nodeChecks = [];
function nk(name, ok, note){ nodeChecks.push({ name, ok: !!ok, note }); }

const sayNextBody = (snd.match(/function sayNext\([\s\S]{0,400}?\n\}/) || [''])[0];
nk('N1 sayNext 把等待登记给 waitSkip，并且 run 自己摘登记', /setWait\(/.test(sayNextBody) && /dropWait\(\)/.test(sayNextBody),
  'sayNext 体内 setWait ' + (sayNextBody.match(/setWait\(/g) || []).length + ' 处 · dropWait ' + (sayNextBody.match(/dropWait\(\)/g) || []).length + ' 处');
const bareNext = (gms.match(/later\(\s*nextRound/g) || []).length;
const sayNexts = (gms.match(/sayNext\(/g) || []).length;
nk('N2 下一题的排期只剩 sayNext 一个入口（不再裸调 later(nextRound,...)）',
  bareNext === 0 && sayNexts >= 9,
  '裸排 nextRound ' + bareNext + ' 处 · sayNext 调用 ' + sayNexts + ' 处');

const gLines = gms.split('\n');
const bindLine = gLines.findIndex(l => /function bindGameWrap/.test(l));
const after = i => { for(let j=bindLine;j<gLines.length;j++) if(i(gLines[j])) return j; return -1; };
const hookLine = after(l => /skipWait\(\)/.test(l));
const answerLine = after(l => /handleAnswer\(btn\)/.test(l));
const replayLine = after(l => /data-action="replay"/.test(l));
nk('N3 点击钩子在答题之前，且排在 replay 分支之前', hookLine >= 0 && hookLine < answerLine && hookLine < replayLine,
  '钩子 js/games.js:' + (hookLine + 1) + ' · bindGameWrap 起 :' + (bindLine + 1) + ' · replay 分支 :' + (replayLine + 1) + ' · handleAnswer 调用 :' + (answerLine + 1));
nk('N4 带 data-action 的按钮被排除（再听一遍/交卷不能被吃掉）', /\[data-action\]/.test(gms.split('\n')[hookLine] || ''),
  (gms.split('\n')[hookLine] || '').trim().slice(0, 70));
nk('N5 clearTimers 一并摘登记（休息屏之后不许留旧钩子）', /function clearTimers\(\)[^\n]*dropWait\(\)/.test(ui),
  (ui.match(/function clearTimers\(\)[^\n]*/) || [''])[0].trim().slice(0, 70));
nk('N6 skipWait 提前推进前先 hush（旧夸奖不许压在新题面上）', /skipWait[\s\S]{0,220}hush\(/.test(ui), '登记命中后先收声再走 fn');

/* -------------------------------- 页内侧 -------------------------------- */
const probe = `<script>
(function(){
  // js/art.js 已有全局 const ST，探针一律 K 前缀，免得解析期撞名后一个断言都不跑
  function dump(o){ var p = document.getElementById('geo') || document.createElement('pre'); p.id='geo';
    p.textContent = JSON.stringify(o,null,1); if(!p.parentNode) document.body.appendChild(p); }
  function sleep(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }
  var KR = {checks:{}, notes:[]};
  function ck(name, ok, note){ KR.checks[name]=!!ok; KR.notes.push((ok?'OK ':'NO ')+name+(note!==undefined&&note!==true?' · '+note:'')); }
  function wrapOf(g){ return document.getElementById('wrap-'+g); }
  // 往屏幕空白处戳一下：落在 #wrap 自己身上（不带 data-action、不是选项）
  function tapBlank(g){ var w=wrapOf(g); var r=w.getBoundingClientRect();
    w.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:Math.round(r.left+8),clientY:Math.round(r.top+8)})); }
  function correctBtn(g){ var a=[].slice.call(wrapOf(g).querySelectorAll('[data-correct]'));
    return a.filter(function(x){ return x.dataset.correct==='1'; })[0]; }
  function waitI(g, target, cap, step){ return new Promise(function(res){ var t0=performance.now();
    (function spin(){ if(Round.i>=target) return res(Math.round(performance.now()-t0));
      if(performance.now()-t0>cap) return res(-1); setTimeout(spin, step||20); })(); }); }
  function freshGame(g){ clearTimers(); go('home'); Round.game=''; Round.i=0; Round.locked=false; enterGame(g); }

  run().catch(function(e){ ck('Z0 探针跑完', false, String(e && e.stack || e).slice(0,160));
    dump({ok:false, verdict:'FAIL 探针自己出错', 读数:KR.notes, 明细:KR.checks}); });

  async function run(){
    S.sound = true; S.age = 'small'; S.limitMin = 0;
    var G = 'colors';
    // ---------- P1 答对后戳空白 → 立刻下一题，且只推进一题 ----------
    freshGame(G); await sleep(120);
    var c1 = correctBtn(G);
    if(!c1){ ck('P1 提前推进', false, '没找到正确项'); }
    else{
      var q0 = S.today.correct, st0 = S.stars;
      c1.click();
      var lockedNow = Round.locked, i0 = Round.i;
      await sleep(160);
      var t0 = performance.now();
      tapBlank(G);
      var dt = Math.round(performance.now()-t0);
      var adv = Round.i > i0;
      await sleep(600);
      ck('P1 答对后戳空白立刻推进', adv && Round.i === i0+1,
        'locked=' + lockedNow + ' · 戳下去 ' + dt + 'ms 后 Round.i ' + i0 + '→' + Round.i + '（应为 ' + (i0+1) + '）');
      // ---------- P2 记账不多算：这一下只算一题一星 ----------
      var dq = S.today.correct - q0, ds = S.stars - st0;
      ck('P2 提前推进不多算答对数/星星', dq === 1 && ds === 1,
        '答对一题戳一下走：correct+' + dq + ' 星星+' + ds + '（都该正好 1，多算就是答了两遍）');
      // ---------- P3 再听一遍按钮不被吃掉，钩子还在 ----------
      var iB = Round.i;
      var rp = wrapOf(G).querySelector('[data-action="replay"]');
      if(!rp){ ck('P3 再听一遍不被吃掉', false, '这一屏没有 replay 按钮'); }
      else{
        rp.click();
        var afterReplay = Round.i;
        ck('P3 再听一遍不被吃掉', afterReplay === iB, '点 replay 后 Round.i=' + afterReplay + '（应仍为 ' + iB + '）');
      }
      // ---------- P4 不戳时默认停留不变：答对 → 等满语音才走 ----------
      freshGame(G); await sleep(120);
      var c2 = correctBtn(G);
      var iC = Round.i;
      c2.click();
      var noAdv = Round.i === iC;                        // 点下去那一瞬不能已经换题
      var auto = await waitI(G, iC+1, 12000, 50);
      ck('P4 不戳时仍等语音念完才推进', noAdv && auto > 0,
        '答对那一瞬未换题=' + noAdv + ' · 自己走完用了 ' + auto + 'ms（改前同类屏 4.0~8.3 秒）');
      // ---------- P5 自动走完后登记摘干净：再戳不许多推一题 ----------
      var iD = Round.i;
      tapBlank(G); await sleep(120); tapBlank(G); await sleep(260);
      ck('P5 自动推进后不留旧钩子', Round.i === iD, '再戳两下 Round.i=' + Round.i + '（应仍为 ' + iD + '）');
      // ---------- P6 最后一题答对后戳一下 → 当场结算，不多发星 ----------
      var st1 = S.stars, cp1 = S.today.completions;
      var guard = 0;
      while(Round.i < Round.total && guard++ < 12){
        var cb = correctBtn(G);
        if(!cb){ ck('P6 一轮走完能结算', false, '第 ' + (Round.i+1) + ' 题没找到正确项'); break; }
        cb.click();
        await sleep(120);
        tapBlank(G);            // 每一题都戳着走
        await sleep(200);
      }
      var done = current !== G || Round.i >= Round.total;
      var dsx = S.today.stars - st1, dcp = S.today.completions - cp1;
      ck('P6 一路戳着走完一轮，正常结算', done && dcp <= 1, '走完 ' + guard + ' 题 · 结算+' + dcp + ' 星星 ' + st1 + '→' + S.stars);
      ck('P7 结算只结一次、星星不倒扣', dcp === 1 && typeof S.stars === 'number' && S.stars >= st1,
      'completions+' + dcp + ' · 星星 ' + st1 + '→' + S.stars + ' typeof=' + (typeof S.stars) + '（这一轮答对 ' + guard + ' 题，结算不多算、星星不许倒扣）');
    }
    // ---------- P8 静音档同样能提前（sayMs 走不带倍速的那个数） ----------
    S.sound = false;
    freshGame(G); await sleep(120);
    var mc = correctBtn(G);
    if(!mc){ ck('P8 静音档也能提前', false, '这一屏没找到正确项'); }
    else{
      var iE = Round.i; mc.click(); await sleep(120); tapBlank(G); await sleep(200);
      ck('P8 静音档也能提前', Round.i > iE, '静音档 Round.i ' + iE + '→' + Round.i);
    }
    S.sound = true;
    // ---------- P9 休息屏 clearTimers 之后不留旧钩子 ----------
    freshGame(G); await sleep(120);
    var c3 = correctBtn(G);
    if(!c3){ ck('P9 休息屏后不留旧钩子', false, '没找到正确项'); }
    else{
      c3.click(); await sleep(80);
      var iF = Round.i;
      clearTimers();                       // 休息屏掐表就是这一句
      tapBlank(G); await sleep(150);
      ck('P9 clearTimers 之后戳空白不多推', Round.i === iF, '掐表后戳一下 Round.i=' + Round.i + '（应仍为 ' + iF + '）');
      go('home'); clearTimers();
    }
    var bad = Object.keys(KR.checks).filter(function(k){ return !KR.checks[k]; });
    dump({ok: bad.length===0, verdict: bad.length ? 'FAIL 没过 ' + bad.length + ' 项：' + bad.join(',') : 'PASS 干等推进 ' + Object.keys(KR.checks).length + ' 项全过',
      读数: KR.notes, 明细: KR.checks});
  }
})();
</script>`;

const file = path.join(ROOT, '_skip-check.html');
const sentinel = '<pre id="geo"></pre><scr' + 'ipt>document.getElementById("geo").textContent = '
  + 'JSON.stringify({ok:false, verdict:"FAIL 探针没出结论（脚本没执行或解析期就死了）", 已攒读数:[]});</scr' + 'ipt>';
fs.writeFileSync(file, html.replace('</body>', sentinel + probe + '\n</body>'), 'utf8');
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'qiqu-skip-'));
let dom = '', chromeErr = null;
try {
  dom = execFileSync(CHROME_BIN, ['--headless=new', '--disable-gpu', '--no-sandbox', '--mute-audio',
    '--autoplay-policy=no-user-gesture-required', '--allow-file-access-from-files',
    '--user-data-dir=' + profile, '--window-size=900,1000', '--virtual-time-budget=180000', '--dump-dom',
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
console.log('=== 静态侧（登记入口与钩子顺序）===');
nodeChecks.forEach(c => console.log((c.ok ? 'OK ' : 'NO ') + c.name + ' · ' + c.note));
console.log('\n=== 页内真链路（答对→戳一下）===');
console.log(text);
let ok = false, parsed = null;
try { parsed = JSON.parse(text); ok = parsed.ok === true && nodeChecks.every(c => c.ok); } catch (e) { ok = false; }
fs.writeFileSync(path.join(ROOT, '_skipcheck.txt'), JSON.stringify({
  结论: ok ? 'PASS' : 'FAIL', verdict: parsed ? parsed.verdict : text.slice(0, 200),
  静态侧: nodeChecks.map(c => (c.ok ? 'OK ' : 'NO ') + c.name + ' · ' + c.note),
  页内: parsed || {原文: text.slice(0, 2000)}
}, null, 1), 'utf8');
process.exit(ok ? 0 : 1);
