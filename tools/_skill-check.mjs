// 第二十七批新增的强制门：家长中心「掌握度 · 难度自适应」那一屏 + 「今日答对」这个数（S1–S10）
// 用法：node tools/_skill-check.mjs（要 Chromium，路径靠 CHROME_BIN）；全过退出 0，有不过退出 1。
//
// 为什么要这一道（本批全都实测复现过，改前读数记在 docs/当前状态.md §3.28）：
//   ① 「答对一题」这件事散在 7 个答题点各写各的：7 处给星（award(1)、其中只有 5 处顺手写
//      S.today.correct、只有 4 处写分项（per[Round.game]、per[id]、per.feed、per.puzzle）。
//      实测在家长中心真进「找一找记忆」配成 3 对 →
//      星星 +3、「今日攒星 3/60」、可那张「今日答对」卡照旧 0、per.memory.correct 也没动；
//      故事屋/诗词堂/汉字的答题（js/story.js 的 showQuiz）只写总数不写分项，
//      家长看到的各游戏分项之和永远比「今日答对」少一截。
//   ② 从没玩过的游戏在家长中心显「60% · 练习中」：skillOf() 的 .6 是**算难度用的起点**，
//      不是孩子的成绩，可这一屏把它直接画给家长（实测全新存档 S.skill 一条记录都没有、20 行全 60%）。
//   ③ 那一句写给家长的话里有两条站不住：「连续答错会自动放慢」——全站语速只跟年龄档走
//      （js/sound.js 的 u.rate 只有 S.age 一个变量），掌握度不改变任何延时；
//      「不会因一次失误骤降」——实测一次答错 0.6→0.42（降 18 个百分点），屏上标签当场从
//      「练习中」翻成「需陪伴」；0.85（刚过「已掌握」线）一次答错掉到 0.595，要连对 2 次才回得来。
//   ④ 那一屏的 20 行是手写死在 js/meta.js 的四组 id 里，与 GAME_IDS / 首页 GAMES 目前一致，
//      但没有任何东西钉着 —— 和第二十四批「星星有三个来源」、第二十六批「打卡有两条路」同一形状。
//
// 本批修的是：js/ui.js 新增 rightAnswer()（总数 + 分项 + 一颗星，全站唯一写入口）、
// js/core.js 把掌握度四个数提成 SKILL_BASE/SKILL_STEP/SKILL_HI/SKILL_LO 并算出屏上要打的两个百分点数、
// js/games.js（5 处）/ js/meta.js（1 处）/ js/story.js（1 处）改走 rightAnswer、
// js/meta.js 掌握度行按「有没有这个键」区分「还没玩」，那句 note 改成从常量拼。
//
// 证伪方式（读数见 /tmp/_r27_falsify_all.log，逐组注入→跑门→python 逐字节还原并核 sha256，7 组全部命中）：
//   1) 整份退回改前的 js/ui.js（没有 rightAnswer）→ 红「探针起得来」：写入口一少，整屏探针直接起不来（1 项，非 success 1 个）；
//   2) 整份退回改前的 js/meta.js（起点画成 60%、那句旧话、分项不写）→ 红 S1/S2/S4/S9（10 项，非 success 4 个）；
//   3) 只把 memory 那两处改回 award(1 → 红 S3 + S4：读数「今日答对 +0、per.memory.correct +0、卡显 0、Σ分项=0 vs 总数=0」；
//   4) 只把屏上那句的百分点数写死成 20（不动常量）→ 只红 S1：屏上写「涨 20 / 降 18」(应 12 / 18)；
//   5) 只在 meta.js 那 20 行里漏登记一个游戏（去 compare）→ 红 S2 + S8：行数 19、漏登记 ["compare"]；
//   6) 只把那句改回带「放慢」→ 只红 S9：含「放慢」=true；
//   7) 只把 js/story.js 那条答题路退回「只写总数 + 给星」→ 红 S5 + S4：per.hanzi.correct +0(应1)。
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

/* ===== 静态：直接从产品源码读常量与写入口（读不到就直接 exit 1，不许退化成「拿页面常量自己算」） ===== */
const srcOf = (f) => fs.readFileSync(path.join(ROOT, 'js', f), 'utf8');
const coreSrc = srcOf('core.js'), soundSrc = srcOf('sound.js');
const jsFiles = fs.readdirSync(path.join(ROOT, 'js')).filter(x => x.endsWith('.js'));

// 掌握度那四个数必须写成一行的常量声明，S1 好对账；改形状就红（红得比静默漏过好）
const skm = coreSrc.match(/const\s+SKILL_BASE\s*=\s*([\d.]+)\s*,\s*SKILL_STEP\s*=\s*([\d.]+)\s*,\s*SKILL_HI\s*=\s*([\d.]+)\s*,\s*SKILL_LO\s*=\s*([\d.]+)/);
if (!skm) {
  console.log('UNKNOWN：js/core.js 里那行 `const SKILL_BASE = …, SKILL_STEP = …, SKILL_HI = …, SKILL_LO = …` 没找到——S1 靠它做三方对账');
  process.exit(1);
}
const FILE_CONST = { BASE: +skm[1], STEP: +skm[2], HI: +skm[3], LO: +skm[4] };
if (!(FILE_CONST.BASE > 0 && FILE_CONST.BASE < 1 && FILE_CONST.STEP > 0 && FILE_CONST.STEP < 1
  && FILE_CONST.HI > FILE_CONST.LO && FILE_CONST.HI < 1 && FILE_CONST.LO > 0)) {
  console.log('UNKNOWN：掌握度常量不像话 BASE=' + FILE_CONST.BASE + ' STEP=' + FILE_CONST.STEP +
              ' HI=' + FILE_CONST.HI + ' LO=' + FILE_CONST.LO + '（要 0<LO<HI<1、0<BASE/STEP<1）');
  process.exit(1);
}
// 屏上那句要打的两个数，代码里也必须由这四个常量算出来（不许有人把 18 写死在文案里）
const ppLine = coreSrc.match(/const\s+SKILL_UP_PP\s*=\s*([^;]+);/);
if (!ppLine) { console.log('UNKNOWN：js/core.js 里的 SKILL_UP_PP 没找到——S1 对账要读它'); process.exit(1); }

// 整行注释不算调用点（和 _shop-check 同一个口径）
const codeOf = (f) => srcOf(f).split('\n').map(l => l.replace(/\/\/.*$/, '')).join('\n');
const count = (text, re) => (text.match(re) || []).length;
const AWARD_SITES = {}, CORRECT_SITES = {}, PER_SITES = {}, CALL_SITES = {}, CALL_FILES = {};
for (const f of jsFiles) {
  const t = codeOf(f);
  AWARD_SITES[f] = count(t, /\baward\s*\(\s*1\b/g);
  CORRECT_SITES[f] = count(t, /S\.today\.correct\s*\+\+/g);
  PER_SITES[f] = count(t, /per\s*\[[^\]]+\]\.correct\s*\+\+/g);
  CALL_SITES[f] = count(t, /\brightAnswer\s*\(/g);
  if (CALL_SITES[f]) CALL_FILES[f] = CALL_SITES[f];
}
const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);
const AWARDS = sum(AWARD_SITES), CORRECTS = sum(CORRECT_SITES), PERS = sum(PER_SITES);
const CALLS = sum(CALL_SITES) - 1;                     // 减掉 ui.js 里那行定义
const awardFiles = Object.keys(AWARD_SITES).filter(f => AWARD_SITES[f]);
const callFiles = Object.keys(CALL_FILES).sort().join(',');
// 语速那几行只能在 Node 侧读产品源码，整行注释不算；注进探针和屏上那句话对账（S9）
const RATE_LINES = soundSrc.split('\n').map(l => l.replace(/\/\/.*$/, '')).filter(l => /u\.rate\s*=/.test(l));
const STATIC_INJ = { AWARDS, CORRECTS, PERS, CALLS, CALL_SITES, AWARD_FILES: awardFiles, CALL_FILES: callFiles, RATE_LINES };

const probe = `<script>
window.__err = [];
window.addEventListener('error', function(e){ __err.push(String(e.message || e.error)); });
function dump(o){ var p = document.createElement('pre'); p.id='geo'; p.textContent=JSON.stringify(o,null,1); document.body.appendChild(p); }
function txt2(e){ return e ? (e.textContent||'').replace(/\\s+/g,' ').trim() : ''; }
function boot(){ S = defaults(); normalize(); return S; }
function secBy(re){
  return Array.prototype.slice.call(document.querySelectorAll('#wrap-parent .parent-sec'))
    .filter(function(x){ var h = x.querySelector('h3'); return h && re.test(h.textContent); })[0] || null;
}
function rows(){
  var sec = secBy(/掌握度/); if(!sec) return [];
  return Array.prototype.slice.call(sec.querySelectorAll('.chart-row')).map(function(r){
    var b = r.querySelector('.bar');
    return { label: txt2(r.querySelector('.cl')), cv: txt2(r.querySelector('.cv')), w: b ? (b.style.width||'') : '' };
  });
}
function lastNote(){ var sec = secBy(/掌握度/); if(!sec) return 'NOSEC';
  var n = sec.querySelectorAll('.usage-note'); return n.length ? txt2(n[n.length-1]) : 'NONOTE'; }
function card(k){
  var c = Array.prototype.slice.call(document.querySelectorAll('#wrap-parent .stat-card'))
    .filter(function(x){ return txt2(x.querySelector('.k')) === k; })[0];
  return c ? txt2(c.querySelector('.v')) : 'NOCARD';
}
async function tick(ms){ await new Promise(function(r){ setTimeout(r, ms); }); }
async function run(){
  var out = { checks:{}, notes:[], info:{} };
  function ck(name, ok, nd){ out.checks[name] = !!ok; out.notes.push((ok?'OK ':'NO  ')+name+' · '+nd); }
  await tick(200);
  if(typeof S === 'undefined' || typeof renderParent !== 'function' || typeof launchGame !== 'function' ||
     typeof rightAnswer !== 'function' || typeof SKILL_BASE === 'undefined' || typeof showQuiz !== 'function'){
    out.checks['探针起得来'] = false; out.notes.push('NO  探针起得来 · 产品函数/常量没拿到');
    out.ok = false; out.n = 1; out.bad = ['探针起得来']; dump(out); return;
  }
  var C = { BASE: SKILL_BASE, STEP: SKILL_STEP, HI: SKILL_HI, LO: SKILL_LO };
  var UP = SKILL_UP_PP, DOWN = SKILL_DOWN_PP;
  var FC = ${JSON.stringify(FILE_CONST)};
  var ST = ${JSON.stringify(STATIC_INJ)};
  var S0 = JSON.parse(JSON.stringify(S));
  try{
    /* S1 代码里的四个常量 ↔ 页面常量 ↔ 屏上那句里的两个百分点数，三方同一个来源 */
    boot(); S.age='big'; saveNow(); go('parent'); renderParent();
    var n1 = lastNote();
    var up1 = /答对一次约涨\\s*(\\d+)\\s*个百分点/.exec(n1), dn1 = /答错一次约降\\s*(\\d+)/.exec(n1);
    ck('S1 屏上那两个百分点数=代码常量算出来的',
      C.BASE===FC.BASE && C.STEP===FC.STEP && C.HI===FC.HI && C.LO===FC.LO &&
      UP === Math.round(C.STEP*(1-C.BASE)*100) && DOWN === Math.round(C.STEP*C.BASE*100) &&
      !!up1 && !!dn1 && +up1[1]===UP && +dn1[1]===DOWN,
      'core.js 文件 BASE='+FC.BASE+'/STEP='+FC.STEP+'/HI='+FC.HI+'/LO='+FC.LO+
      ' 页面同数='+(C.BASE===FC.BASE && C.STEP===FC.STEP && C.HI===FC.HI && C.LO===FC.LO)+
      ' 屏上写「涨 '+(up1?up1[1]:'没读到')+' / 降 '+(dn1?dn1[1]:'没读到')+'」(应 '+UP+' / '+DOWN+')');

    /* S2 没玩过的不许拿难度起点当成绩：显「还没玩」+ 空条；记过一条就显百分比与三档标签 */
    boot(); S.age='big'; saveNow(); go('parent'); renderParent();
    var r2 = rows(), keys2 = Object.keys(S.skill).length;
    var emptyBad = r2.filter(function(x){ return x.cv !== '还没玩' || x.w !== '0%'; });
    boot(); S.age='big'; S.skill = { animals: .9, colors: .2, counting: .55 }; saveNow(); go('parent'); renderParent();
    var r2b = rows().slice(0,3);
    ck('S2 没玩过的标「还没玩」+空条，记过的才显百分比',
      r2.length===20 && keys2===0 && emptyBad.length===0 &&
      r2b[0].cv==='已掌握' && r2b[0].w==='90%' && r2b[1].cv==='需陪伴' && r2b[1].w==='20%' &&
      r2b[2].cv==='练习中' && r2b[2].w==='55%' && rows()[3].cv==='还没玩',
      '空存档 S.skill 键数='+keys2+' 行数='+r2.length+' 不合格='+(emptyBad.length?JSON.stringify(emptyBad[0]):'无')+
      ' || 记过三条 动物='+r2b[0].cv+'/'+r2b[0].w+' 颜色='+r2b[1].cv+'/'+r2b[1].w+' 数字='+r2b[2].cv+'/'+r2b[2].w+
      ' 第四条='+rows()[3].cv+'/'+rows()[3].w);

    /* S3 记忆翻牌配成一对 = 答对一题：给星、总数、分项三处必须一起动，家长那张卡跟着变 */
    boot(); S.age='big'; S.today.seconds=10; saveNow();
    go('home'); launchGame('memory');
    await tick(400);
    async function ready(){ for(var w=0; w<90; w++){ if(!Memory.peeking && !Memory.lock){
      // 虚拟时钟下 rAF 可能整段延后，「先看一眼」那批牌会一直翻着（memClick 直接早退）；
      // 这里照产品 memPeekEnd 自己的两行把牌扣回去，点击路径仍是真的
      if(Memory.cards.some(function(c){ return c.up; })){
        Memory.cards.forEach(function(c){ c.up=false; });
        document.querySelectorAll('#wrap-memory .mcard.up').forEach(function(el){ el.classList.remove('up'); });
      }
      return true; }
      var pg = document.querySelector('#wrap-memory [data-action="peek-go"]'); if(pg) pg.click();
      await tick(120); } return false; }
    var b3 = { t: S.today.correct, p: S.today.per.memory.correct, st: S.stars, got: S.today.earnedStars };
    var matched = 0, guard = 0;
    while(matched < 3 && guard++ < 20){
      if(!await ready()) break;
      var open = Memory.cards.filter(function(c){ return !c.done; }), byK = {}, pair = null;
      for(var q=0; q<open.length; q++){
        if(byK[open[q].k] !== undefined){ pair = [byK[open[q].k], open[q].i]; break; }
        byK[open[q].k] = open[q].i;
      }
      if(!pair) break;
      document.querySelector('#wrap-memory [data-midx="'+pair[0]+'"]').click();
      document.querySelector('#wrap-memory [data-midx="'+pair[1]+'"]').click();
      for(var w2=0; w2<50; w2++){ await tick(120); if(Memory.matched>matched){ matched = Memory.matched; break; } }
    }
    var sumPer = Object.keys(S.today.per).reduce(function(a,k){ return a + S.today.per[k].correct; }, 0);
    go('parent'); renderParent();
    var d3 = { t: S.today.correct - b3.t, p: S.today.per.memory.correct - b3.p, st: S.stars - b3.st, got: S.today.earnedStars - b3.got };
    ck('S3 配成一对就是答对一题：星、今日答对、分项三处一起动',
      matched === 3 && d3.st === 3 && d3.t === 3 && d3.p === 3 && card('今日答对') === '3' &&
      sumPer === S.today.correct,
      '配成 '+matched+' 对(应3) → 星星 +'+d3.st+' 今日攒星 +'+d3.got+'  今日答对 +'+d3.t+
      '  per.memory.correct +'+d3.p+'  卡显="'+card('今日答对')+'"  Σ分项='+sumPer+' vs 总数='+S.today.correct);

    /* S4 「答对一题」只有一个写入口：award(1) / 总数 / 分项 三件事都只在 rightAnswer 里，调用点铺回各游戏 */
    var defsOnly = ST.AWARDS === 1 && ST.CORRECTS === 1 && ST.PERS === 1 && ST.AWARD_FILES.length === 1 && ST.AWARD_FILES[0] === 'ui.js';
    ck('S4 答对一题全站只有一个写入口（ui.js 的 rightAnswer）',
      defsOnly && ST.CALLS >= 7 && ['games.js','meta.js','story.js'].every(function(f){ return ST.CALL_SITES[f] > 0; }),
      'award(1 共 '+ST.AWARDS+' 处(应1，且在 '+ST.AWARD_FILES.join('/')+') · today.correct++ 共 '+ST.CORRECTS+' 处(应1) · '+
      'per[..].correct++ 共 '+ST.PERS+' 处(应1) · rightAnswer 调用 '+ST.CALLS+' 处(应≥7) 分布在 '+ST.CALL_FILES);

    /* S5 故事屋/诗词堂/汉字那张题卡走真路：点正确项 → 总数 + 分项 + 一颗星（改前只写总数） */
    boot(); S.age='big'; saveNow();
    var wrap5 = document.querySelector('#wrap-hanzi');
    var b5 = { t: S.today.correct, p: S.today.per.hanzi.correct, st: S.stars };
    showQuiz(wrap5, { prompt:'选对的', speak:'', opts: [
      { label:'甲', key:'a', correct:true, svg:'<span>x</span>' },
      { label:'乙', key:'b', correct:false, svg:'<span>y</span>' } ] }, function(){});
    await tick(60);
    var okBtn = wrap5.querySelector('[data-correct="1"]');
    if(okBtn) okBtn.click();
    await tick(200);
    var d5 = { t: S.today.correct - b5.t, p: S.today.per.hanzi.correct - b5.p, st: S.stars - b5.st };
    ck('S5 答题真路：总数与分项一起动',
      !!okBtn && d5.t === 1 && d5.p === 1 && d5.st === 1,
      '点正确项='+!!okBtn+' → 今日答对 +'+d5.t+'(应1) per.hanzi.correct +'+d5.p+'(应1) 星星 +'+d5.st+'(应1)');

    /* S6 一次失误的天花板：最多翻一档、最多降 STEP×100 个百分点（扫 0..1 整条值域） */
    var maxBand = 0, maxDrop = 0, bandCase = null;
    for(var v = 0; v <= 1.0001; v += 0.005){
      boot(); S.skill = { x: Math.round(v*1000)/1000 };
      var l0 = levelOf('x'), v0 = skillOf('x');
      recordSkill('x', false);
      var l1 = levelOf('x'), drop = v0 - S.skill.x;
      if(drop > maxDrop) maxDrop = drop;
      if(Math.abs(l1-l0) > maxBand){ maxBand = Math.abs(l1-l0); bandCase = { from: v0, to: S.skill.x, l0: l0, l1: l1 }; }
    }
    var capPP = Math.round(C.STEP*100);
    boot(); S.age='big'; S.skill = { animals: C.BASE }; saveNow(); go('parent'); renderParent();
    var before6 = rows().filter(function(x){ return x.label === (GAMES.find(function(g){ return g.id==='animals'; }).name); })[0];
    recordSkill('animals', false); saveNow(); go('parent'); renderParent();
    var after6 = rows().filter(function(x){ return x.label === before6.label; })[0];
    ck('S6 一次失误最多降 '+capPP+' 个百分点、最多翻一档',
      maxBand === 1 && Math.round(maxDrop*1000)/1000 <= C.STEP + 1e-9 && DOWN === Math.round(C.STEP*C.BASE*100) &&
      before6.w === Math.round(C.BASE*100)+'%' && after6.w === Math.round(skillOf('animals')*100)+'%',
      '扫描最大降幅='+Math.round(maxDrop*1000)/1000+'(上限 '+C.STEP+') 最大翻档='+maxBand+
      '(应1) 例 '+JSON.stringify(bandCase)+' || 屏上起点 '+before6.cv+' '+before6.w+' → 一次答错后 '+after6.cv+' '+after6.w);

    /* S7 三档标签的边界必须就是那两个常量（从屏上读标签，不从代码算） */
    var edge = [[C.HI, '已掌握'], [C.HI-0.001, '练习中'], [C.LO+0.001, '练习中'], [C.LO, '需陪伴']];
    var e7 = [];
    for(var i7=0; i7<edge.length; i7++){
      boot(); S.age='big'; S.skill = { animals: edge[i7][0] }; saveNow(); go('parent'); renderParent();
      var row7 = rows().filter(function(x){ return x.label === (GAMES.find(function(g){ return g.id==='animals'; }).name); })[0];
      e7.push({ v: edge[i7][0], want: edge[i7][1], got: row7 ? row7.cv : 'NOROW', w: row7 ? row7.w : '' });
    }
    var bad7 = e7.filter(function(x){ return x.got !== x.want; });
    ck('S7 三档标签的边界=SKILL_HI/SKILL_LO',
      bad7.length === 0 && C.HI===FC.HI && C.LO===FC.LO,
      '不合格='+(bad7.length?JSON.stringify(bad7):'无')+' 逐条 '+e7.map(function(x){
        return x.v+'→'+x.got+'(应'+x.want+') 条宽'+x.w; }).join(' | '));

    /* S8 那一屏登记的 20 行必须就是 GAME_IDS / 首页 GAMES（少一个游戏=家长看不到它的掌握度，多一个=白屏） */
    boot(); S.age='big'; saveNow(); go('parent'); renderParent();
    var names8 = rows().map(function(x){ return x.label; });
    var gnames8 = GAMES.map(function(g){ return g.name; });
    var missing8 = GAME_IDS.filter(function(id){ var g = GAMES.find(function(x){ return x.id===id; }); return g && names8.indexOf(g.name) < 0; });
    var extra8 = names8.filter(function(n){ return gnames8.indexOf(n) < 0; });
    ck('S8 掌握度那几行与 GAME_IDS、首页 GAMES 一一对齐',
      names8.length === GAME_IDS.length && GAME_IDS.length === GAMES.length &&
      missing8.length === 0 && extra8.length === 0,
      '行数='+names8.length+' GAME_IDS='+GAME_IDS.length+' 首页 GAMES='+GAMES.length+
      ' 漏登记='+JSON.stringify(missing8)+' 多出='+JSON.stringify(extra8));

    /* S9 那句不许承诺产品里没有的机制：语速只跟年龄走；句子要写清「只算第一次」「还没玩」 */
    var rateLines = ST.RATE_LINES;
    // 第三十一批：语速那四处字面量收成 ttsRate()（_design-check T9 从此禁止再散写），
    // 所以这一条不再要求 u.rate 那一行里出现 S.age 字样，改查三件更硬的事实：
    // ① 每一行 u.rate 都是 ttsRate()；② ttsRate() 自己只读 S.age，不碰 levelOf/skillOf/adapt；
    // ③ TTS_RATE 只有 small/big 两档。谁再往语速里塞掌握度，这一样照样红。
    var ttsDef = (typeof ttsRate==='function') ? String(ttsRate) : '';
    var rateKeys = (typeof TTS_RATE!=='undefined') ? Object.keys(TTS_RATE).slice().sort().join(',') : '(没有 TTS_RATE)';
    var rateAllTts = rateLines.length > 0 && rateLines.every(function(l){ return /ttsRate\\(\\)/.test(l); });
    var defAge = !!ttsDef && /S\\.age/.test(ttsDef) && !/levelOf|skillOf|adapt\\(/.test(ttsDef);
    var rateOnlyAge = rateAllTts && defAge && rateKeys === 'big,small';
    var n9 = lastNote();
    ck('S9 屏上那句话不承诺没有的机制（放慢），并写明「还没玩」「只算第一次」',
      rateOnlyAge && n9.indexOf('放慢') < 0 && n9.indexOf('还没玩') >= 0 &&
      n9.indexOf('只算第一次') >= 0 && n9.indexOf('骤降') < 0,
      'sound.js 里 u.rate 共 '+rateLines.length+' 行、全走 ttsRate()='+rateAllTts+
      ' · ttsRate 只读 S.age 不碰掌握度='+defAge+' · TTS_RATE 键=['+rateKeys+'] 值='+
      ((typeof TTS_RATE!=='undefined')?(TTS_RATE.small+'/'+TTS_RATE.big):'(没有)')+
      ' 屏上那句含「放慢」='+(n9.indexOf('放慢')>=0)+' 含「还没玩」='+(n9.indexOf('还没玩')>=0)+
      ' 含「只算第一次」='+(n9.indexOf('只算第一次')>=0)+' 含「骤降」='+(n9.indexOf('骤降')>=0));

    /* S10 全程零脚本错误 */
    ck('S10 页面无脚本错误', (window.__err||[]).length === 0, (window.__err||[]).slice(0,2).join(' / '));

    go('home');
  }catch(e){
    ck('S0 探针没抛异常', false, e.message + ' @ ' + String(e.stack||'').split('\\n')[1]);
  }finally{
    S = S0; saveNow();
  }
  out.info.FILE = FC;
  out.info.PAGE = { BASE: SKILL_BASE, STEP: SKILL_STEP, HI: SKILL_HI, LO: SKILL_LO, UP: SKILL_UP_PP, DOWN: SKILL_DOWN_PP };
  out.info.STATIC = { AWARDS: ST.AWARDS, CORRECTS: ST.CORRECTS, PERS: ST.PERS, CALLS: ST.CALLS, CALL_FILES: ST.CALL_FILES, RATE: ST.RATE_LINES.length };
  var bad = Object.keys(out.checks).filter(function(k){ return !out.checks[k]; });
  out.ok = bad.length === 0;
  out.n = Object.keys(out.checks).length;
  out.bad = bad;
  dump(out);
}
run().then(function(){ var p=document.getElementById('geo'); if(!p) dump({ok:false,n:1,bad:['探针没写出结果'],notes:['NO 探针没写出结果']}); })
    .catch(function(e){ dump({ok:false,n:1,bad:['探针 rejected'],notes:['NO 探针 rejected: '+e.message]}); });
</script>`;

const file = path.join(ROOT, '_skill.html');
fs.writeFileSync(file, html.replace('</body>', probe + '\n</body>'), 'utf8');
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'qiqu-skill-'));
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
try { res = JSON.parse((m ? m[1] : '').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim()); } catch (e) { res = null; }
if (!res) { console.log('UNKNOWN：探针没输出（页面可能崩了）\n' + dom.slice(0, 400)); process.exit(1); }
const info = res.info || {};
const st = info.STATIC || {};
console.log('静态写入口：award(1)=' + st.AWARDS + ' today.correct++=' + st.CORRECTS + ' per[..].correct++=' + st.PERS +
            ' rightAnswer 调用=' + st.CALLS + ' 处（' + st.CALL_FILES + '） · sound.js 里 u.rate=' + st.RATE + ' 行');
console.log('常量对账：文件 BASE=' + (info.FILE || {}).BASE + '/STEP=' + (info.FILE || {}).STEP + '/HI=' + (info.FILE || {}).HI + '/LO=' + (info.FILE || {}).LO +
            ' 页面 UP=' + ((info.PAGE || {}).UP) + ' DOWN=' + ((info.PAGE || {}).DOWN));
(res.notes || []).forEach(x => console.log(x));
console.log('掌握度门：' + res.n + ' 项，非 success ' + (res.bad || []).length + ' 个' +
            (res.bad && res.bad.length ? '：' + res.bad.join(' | ') : '') + ' → ' + (res.ok ? 'PASS' : 'FAIL'));
process.exit(res.ok ? 0 : 1);
