// 第二十六批新增的强制门：家长中心「最近 7 天」这一屏 + 连续打卡那把尺子（W1–W9）
// 用法：node tools/_week-check.mjs（要 Chromium，路径靠 CHROME_BIN）；全过退出 0，有不过退出 1。
//
// 为什么要这一道：第二十一批把打卡口径收紧成「当天累计满 STREAK_MIN 秒才算玩过一天」，
// 但只改了实时打卡路（normalize 里那句 streakMark），漏了两处，本批实测都复现过：
//   ① legacyStreak()（老存档、手改的码、导入码进来的那一路）仍按 sec>0 数日子 ——
//      实测「每天点开玩 3 秒、连玩 5 天」的老存档补出 streak=5，和「每天玩满 61 秒」同分；
//   ② 家长中心那句写给家长的话还写着「连续天数按有游戏记录的日子算」，
//      等于把 ① 那个洞当成设计讲给家长听。
// 本批实测都复现过：
//   ③ 趋势图取 history 末尾 6 格再无条件追加今天，而归档里本来就可能残留今天那一格
//      （改过系统时间、跨时区）—— 实测同一屏画出「12/10 7分0秒」和「12/10 5分0秒」两根同日柱子，
//      家长看到的「今天」是归档里那条陈旧数，而屏幕上当前的今天是 5 分钟。
//   ④ 顶部那张卡写着「游戏时长」，可它显的是 t.seconds —— js/app.js 的 tick 对所有界面都累加
//      （首页、家长中心、小铺都算），只有 per[current] 限 GAME_IDS：家长在这屏读报告 3 分钟，
//      这张卡就多 3 分钟「游戏时长」；同一屏下面那句 pUsageNote 本来就叫它「今日已用」，一个数两个名字。
// 本批修的是 js/core.js 的 legacyStreak 与 js/meta.js 的 recent / 那句 note / 那张卡的标签，这道门把它们钉住。
//
// 证伪方式（本批实测过，读数记在 docs/当前状态.md §3.27）：
//   1) 整份退回改前的 js/core.js（sha 3bced6b0…，legacyStreak 数 sec>0）→ W2/W3 红；
//   2) 整份退回改前的 js/meta.js（sha fb755e87…，同日两根柱 + 那句旧 note + 那张卡叫「游戏时长」）→ W1/W5/W6 红；
//   3) 只把 recent 的同日合并摘掉（`<` 改回 `<=` 并去掉 mergeHistory）→ 只 W5/W6 红；
//   4) 把屏上那句的数字写死成「1 分钟」并把 core.js 的 STREAK_MIN 改成 120 → 只 W1 红
//      （读数「屏上写「1 分钟」(应 2 分钟)」，证明判据从常量算、没有写死数字）；
//   5) 只把那张卡改回「游戏时长」→ 只 W8 红。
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

// 文件里的 STREAK_MIN：W1 用它做「代码 ↔ 页面常量 ↔ 写给家长的话」三方对账（读不到就直接 exit 1）
const core = fs.readFileSync(path.join(ROOT, 'js/core.js'), 'utf8');
const cm = core.match(/const\s+STREAK_MIN\s*=\s*(\d+)/);
if (!cm) {
  console.log('UNKNOWN：js/core.js 里那句 `const STREAK_MIN = …` 没找到——W1 靠它做三方对账');
  process.exit(1);
}
const STREAK_MIN_FILE = +cm[1];
if (STREAK_MIN_FILE <= 0) { console.log('UNKNOWN：STREAK_MIN=' + STREAK_MIN_FILE + '，不是正数秒'); process.exit(1); }

// 今日那张时长卡量的到底是什么：js/app.js 的 tick 里 S.today.seconds 无条件累加，
// 而 per[current] 只在 GAME_IDS 里才加 —— 所以那个数不能叫「游戏时长」（W9 用它判标签）
const appSrc = fs.readFileSync(path.join(ROOT, 'js/app.js'), 'utf8');
const ALL_SCREEN = /S\.today\.seconds\s*\+=\s*add/.test(appSrc) &&
  /if\s*\(\s*GAME_IDS\.includes\(\s*current\s*\)\s*\)\s*S\.today\.per\[\s*current\s*\]\.sec\s*\+=\s*add/.test(appSrc);

const probe = `<script>
window.__err = [];
window.addEventListener('error', function(e){ __err.push(String(e.message || e.error)); });
function dump(o){ var p = document.createElement('pre'); p.id='geo'; p.textContent=JSON.stringify(o,null,1); document.body.appendChild(p); }
function txt2(e){ return e ? (e.textContent||'').replace(/\\s+/g,' ').trim() : ''; }
function ymdOf(d){ return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function ymdOff(n){ var d = new Date(); d.setDate(d.getDate()+n); return ymdOf(d); }
function secList(days){ return days.map(function(sec,k){ return {date:ymdOff(-(k+1)), sec:sec, correct:1, done:1}; }); }
function wkSec(){ var s = secBy(/最近 7 天/); return s || null; }
function secBy(re){
  return Array.prototype.slice.call(document.querySelectorAll('#wrap-parent .parent-sec'))
    .filter(function(x){ var h = x.querySelector('h3'); return h && re.test(h.textContent); })[0];
}
function rows(){
  var sec = wkSec(); if(!sec) return [];
  return Array.prototype.slice.call(sec.querySelectorAll('.chart-row')).map(function(r){
    var b = r.querySelector('.bar');
    return { label: txt2(r.querySelector('.cl')), cv: txt2(r.querySelector('.cv')),
             w: b ? (b.style.width||'') : '' };
  });
}
function note(){ var sec = wkSec(); if(!sec) return 'NOSEC'; var n = sec.querySelector('.usage-note'); return n ? txt2(n) : 'NONOTE'; }
function title(){ var sec = wkSec(); return sec ? txt2(sec.querySelector('h3')) : 'NOSEC'; }
function titleN(){ var m = /已连续\\s*(\\d+)\\s*天/.exec(title()); return m ? +m[1] : -1; }
function boot(){ S = defaults(); normalize(); S.age='small'; S.stars=0; S.earned=0; return S; }
async function run(){
  var out = { checks:{}, notes:[], info:{} };
  function ck(name, ok, nd){ out.checks[name] = !!ok; out.notes.push((ok?'OK ':'NO  ')+name+' · '+nd); }
  await new Promise(function(r){ setTimeout(r, 200); });
  if(typeof S === 'undefined' || typeof renderParent !== 'function' || typeof legacyStreak !== 'function' || typeof STREAK_MIN === 'undefined'){
    out.checks['探针起得来'] = false; out.notes.push('NO  探针起得来 · 产品函数/常量没拿到');
    out.ok = false; out.n = 1; out.bad = ['探针起得来']; dump(out); return;
  }
  var MIN = STREAK_MIN, FILEMIN = ${STREAK_MIN_FILE}, ALL_SCREEN = ${ALL_SCREEN};
  var S0 = JSON.parse(JSON.stringify(S));
  try{
    /* W1 代码 ↔ 页面常量 ↔ 写给家长那句话，三方同一个数；句子必须说清「点开一眼不算」 */
    boot(); S.history=[]; S.streak={day:ymdOff(0), n:3}; S.today.seconds=300; saveNow(); go('parent'); renderParent();
    var n1 = note(), t1 = title();
    var want1 = (MIN % 60 === 0 ? (MIN/60)+' 分钟' : MIN+' 秒');
    var numIn = /当天累计玩满\\s*([\\d.]+)\\s*(分钟|秒)/.exec(n1);
    var got1 = numIn ? numIn[1]+' '+numIn[2] : '没读到';
    ck('W1 家长那句打卡口径=代码里的 STREAK_MIN',
      MIN === FILEMIN && /最近 7 天/.test(t1) && numIn && got1 === want1 &&
      n1.indexOf('只点开看一眼不算一天') >= 0,
      'core.js 文件 STREAK_MIN='+FILEMIN+' 页面常量='+MIN+' 屏上写「'+got1+'」(应 '+want1+') '+
      '标题="'+t1+'" 句中含「点开一眼不算」='+(n1.indexOf('只点开看一眼不算一天')>=0));

    /* W2 老存档 / 导入码那一路必须用同一把尺子：3 秒的日子一天都不算，61 秒才算 */
    function legacy(sec){
      S = defaults(); normalize();
      S.history = secList(sec); S.today = freshToday(); S.today.seconds = 0;
      S.streak = null; normalize();
      return { n: streakDays(), raw: JSON.stringify(S.streak) };
    }
    var short = new Array(5).fill(MIN-1), long_ = new Array(5).fill(MIN+1);
    var w2a = legacy(short), w2b = legacy(long_);
    var w2c = legacy([MIN+1, 3, MIN+1, 3, MIN+1]);
    boot(); go('parent'); renderParent();
    ck('W2 补基数那路和实时打卡路同一把尺子',
      w2a.n === 0 && w2b.n === 5 && w2c.n === 1,
      '每天'+(MIN-1)+'秒×5 天 → streak='+w2a.n+'(应0) 每天'+(MIN+1)+'秒×5 天 → '+w2b.n+'(应5) '+
      '冷热交替('+[MIN+1,3,MIN+1,3,MIN+1].join(',')+') → '+w2c.n+'(应1) 补出的 streak='+w2a.raw);

    /* W3 边界：恰好满 STREAK_MIN 算一天，差 1 秒不算（legacy 路） */
    var w3a = legacy([MIN]), w3b = legacy([MIN-1]);
    ck('W3 打卡边界差 1 秒就不算这一天', w3a.n === 1 && w3b.n === 0,
      '归档 1 天 sec='+MIN+' → streak='+w3a.n+'(应1)；sec='+(MIN-1)+' → '+w3b.n+'(应0)');

    /* W4 实时路（normalize 里那句 streakMark）：今天没满就不许把今天算进连击 */
    function liveToday(sec){
      S = defaults(); normalize();
      S.today = freshToday(); S.today.seconds = sec;
      S.streak = {day: ymdOff(-1), n: 2};
      S.history = secList([MIN, MIN]);
      normalize(); saveNow(); go('parent'); renderParent();
      return { st: JSON.stringify(S.streak), sd: streakDays(), tt: titleN(), tp: title() };
    }
    var w4a = liveToday(MIN-1), w4b = liveToday(MIN);
    ck('W4 今天差 1 秒没满时标题不许含今天',
      w4a.sd === 2 && w4a.tt === 2 && w4b.sd === 3 && w4b.tt === 3,
      '今天 '+(MIN-1)+' 秒：streakDays='+w4a.sd+' 标题="'+w4a.tp+'"（应 2 天，streak='+w4a.st+'） | '+
      '今天 '+MIN+' 秒：streakDays='+w4b.sd+' 标题="'+w4b.tp+'"（应 3 天，streak='+w4b.st+'）');

    /* W5 归档里残留「今天」那一格时不许画出同日两根柱，且今天必须显实时值 */
    boot();
    S.history = secList([600,540,480,420,360,300]);
    S.history.push({date:ymdOff(0), sec:420, correct:1, done:1});   // 改过系统时间留下的今天
    S.today = freshToday(); S.today.seconds = 300; S.streak = {day:ymdOff(0), n:3};
    saveNow(); go('parent'); renderParent();
    var r5 = rows(), lab5 = r5.map(function(x){ return x.label; });
    var dup5 = lab5.filter(function(v,k,a){ return a.indexOf(v) !== k; });
    var todayLab = ymdOff(0).slice(5).replace('-','/');
    var todayBars = r5.filter(function(x){ return x.label === todayLab; });
    var expToday = fmtTime(S.today.seconds);
    ck('W5 同一日期只许一根柱子且显示今天的实时时长',
      dup5.length === 0 && todayBars.length === 1 && todayBars[0].cv === expToday,
      '根数='+r5.length+' 重复标签='+(JSON.stringify(dup5)||'[]')+' 今天那几根='+
      JSON.stringify(todayBars.map(function(x){ return x.label+':'+x.cv; }))+' 实时值应='+expToday+
      '（归档残留那格是 7分0秒）');

    /* W6 未来日期不画；根数 ≤ 7 且至少含今天；日期不许往回走 */
    boot();
    S.history = secList([600,540,480,420,360,300]);
    S.history.push({date:ymdOff(2), sec:900, correct:1, done:1});
    S.history.push({date:ymdOff(1), sec:120, correct:1, done:1});
    S.today = freshToday(); S.today.seconds = 240; S.streak = {day:ymdOff(0), n:3};
    saveNow(); go('parent'); renderParent();
    var r6 = rows(), lab6 = r6.map(function(x){ return x.label; });
    var fut = [];
    for(var f=1; f<=5; f++){ var d = new Date(); d.setDate(d.getDate()+f); fut.push(ymdOf(d).slice(5).replace('-','/')); }
    var hasFut = lab6.filter(function(x){ return fut.indexOf(x) >= 0; });
    var asc = lab6.every(function(x,k){ return k === 0 || x > lab6[k-1]; });
    ck('W6 趋势图不画未来日期且日期只往前走',
      hasFut.length === 0 && r6.length <= 7 && r6.length >= 1 && asc && lab6[lab6.length-1] === todayLab,
      '根数='+r6.length+'(应1..7) 未来日期='+(JSON.stringify(hasFut)||'[]')+' 升序='+asc+
      ' 末根='+lab6[lab6.length-1]+'(应'+todayLab+') 标签='+lab6.join(','));

    /* W7 首页那颗火焰、家长中心标题、状态里的数，三处必须同一个 */
    var w7 = [];
    [2, 0].forEach(function(n7){
      boot(); S.streak = n7 ? {day:ymdOff(-1), n:n7} : {day:'', n:0};
      S.today = freshToday(); S.today.seconds = 10; saveNow(); go('home'); renderHome();
      var chips = Array.prototype.slice.call(document.querySelectorAll('#homeChips .hchip')).map(function(e){ return txt2(e); });
      go('parent'); renderParent();
      w7.push({ n:n7, chip:(chips[0]||''), title:title(), tN:titleN(), sd:streakDays() });
    });
    var bad7 = w7.filter(function(x){
      var m = /连续\\s*(\\d+)\\s*天/.exec(x.chip);
      return (m ? +m[1] !== x.sd : x.sd !== 0) || x.tN !== x.sd;
    });
    ck('W7 首页火焰与家长中心标题、状态值同数', bad7.length===0 && w7.length===2,
      w7.map(function(x){ return '状态 '+x.n+' 天时：chip="'+x.chip+'" 标题="'+x.title+
        '" streakDays='+x.sd+'(标题里 '+x.tN+')'; }).join(' | '));

    /* W8 今日那张时长卡的标签，必须和它量的那个数一致：t.seconds 在所有界面都累加（首页/家长中心/
       小铺都算），只有 per[] 限 GAME_IDS —— 所以它不是「游戏时长」，同屏下面那句 pUsageNote 也叫它「今日已用」 */
    boot(); S.today = freshToday(); S.today.seconds = 330; S.streak = {day:ymdOff(0), n:1};
    Object.keys(S.today.per).forEach(function(k,i){ if(i<3) S.today.per[k].sec = 60; });
    saveNow(); go('parent'); renderParent();
    var pt8 = document.querySelector('#pTime');
    var lab8 = pt8 ? txt2(pt8.parentNode.querySelector('.k')) : 'NOCARD';
    var sum8 = Object.keys(S.today.per).reduce(function(a,k){ return a + S.today.per[k].sec; }, 0);
    ck('W8 那张时长卡的标签不许把它说成玩游戏的时间',
      !!pt8 && /时长/.test(lab8) && lab8.indexOf('游戏') < 0 && txt2(pt8) === fmtTime(S.today.seconds) &&
      ALL_SCREEN && S.today.seconds !== sum8,
      '卡标签="'+lab8+'" 卡值="'+txt2(pt8)+'" 状态 t.seconds='+S.today.seconds+' 各游戏 per 之和='+sum8+
      '（app.js 里 seconds 无条件累加而 per 限 GAME_IDS：'+ALL_SCREEN+'）');

    /* W9 全程零脚本错误 */
    ck('W9 页面无脚本错误', (window.__err||[]).length === 0, (window.__err||[]).slice(0,2).join(' / '));

    go('home');
  }catch(e){
    ck('W0 探针没抛异常', false, e.message + ' @ ' + String(e.stack||'').split('\\n')[1]);
  }finally{
    S = S0; saveNow();
  }
  out.info.STREAK_MIN = MIN;
  var bad = Object.keys(out.checks).filter(function(k){ return !out.checks[k]; });
  out.ok = bad.length === 0;
  out.n = Object.keys(out.checks).length;
  out.bad = bad;
  dump(out);
}
run().then(function(){ var p=document.getElementById('geo'); if(!p) dump({ok:false,n:1,bad:['探针没写出结果'],notes:['NO 探针没写出结果']}); })
    .catch(function(e){ dump({ok:false,n:1,bad:['探针 rejected'],notes:['NO 探针 rejected: '+e.message]}); });
</script>`;

const file = path.join(ROOT, '_week.html');
fs.writeFileSync(file, html.replace('</body>', probe + '\n</body>'), 'utf8');
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'qiqu-week-'));
let dom = '', chromeErr = null;
try {
  dom = execFileSync(CHROME_BIN, ['--headless=new', '--disable-gpu', '--no-sandbox', '--allow-file-access-from-files',
    '--user-data-dir=' + profile, '--window-size=900,1400', '--virtual-time-budget=150000', '--dump-dom',
    'file:///' + file.replace(/\\/g, '/')], { maxBuffer: 1e8, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
} catch (e) { chromeErr = e; } finally {
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) {}
  try { fs.unlinkSync(file); } catch (e) {}
}
if (chromeErr) {
  console.error('Chrome 没跑完（退出码 ' + chromeErr.status + '）：' + String(chromeErr.stderr || chromeErr.message).slice(0, 1200));
  process.exit(1);
}
const m = dom.match(/<pre id="geo">([\s\S]*?)<\/pre>/);
let res = null;
try { res = JSON.parse((m ? m[1] : '').trim()); } catch (e) { res = null; }
if (!res) { console.log('UNKNOWN：探针没输出（页面可能崩了）\n' + dom.slice(0, 400)); process.exit(1); }
console.log('文件里的 STREAK_MIN=' + STREAK_MIN_FILE + ' 页面常量=' + (res.info || {}).STREAK_MIN);
(res.notes || []).forEach(x => console.log(x));
console.log('最近 7 天门：' + res.n + ' 项，非 success ' + (res.bad || []).length + ' 个' +
            (res.bad && res.bad.length ? '：' + res.bad.join(' | ') : '') + ' → ' + (res.ok ? 'PASS' : 'FAIL'));
process.exit(res.ok ? 0 : 1);
