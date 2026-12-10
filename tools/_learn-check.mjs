// 第二十八批新增的强制门：「这一档适龄的学完了几个」这把尺子，全站只能有一把（L1–L10）
// 用法：node tools/_learn-check.mjs（要 Chromium，路径靠 CHROME_BIN）；全过退出 0，有不过退出 1。
//
// 为什么要这一道（本批全都实测复现过，改前读数记在 docs/当前状态.md §3.29）：
//   第二十五批把家长中心「学习进度」那四行的**分母**改成跟着年龄档走，并在注释里写下
//   「这一屏那几枚『学完适龄全部』的章就是按 ageList 判的」——可那句话当时就是错的：
//   章的 test 写的是 `S.learned.story.length >= ageList(STORIES,'story').length`，
//   **分子数的是全库已读篇数**。同一件事被拆成两把尺子，于是：
//   ① 首页四张听读卡的「已学 n」角标（js/home.js 的 learnBadge）直接取 `S.learned[g.id].length`，
//      实测小档汉字卡写「已学 39」，点进去统共只有 15 个字、一个都没标已学，家长中心那行写「0/15」；
//      诗词卡写「已学 66」，而这一档一共 51 首。
//   ② 三枚封顶章可以一篇适龄内容都没读就点亮：实测小档「诗词小达人 · 学完适龄的全部古诗词」
//      已点亮=true，而适龄已读 0/51；混读构造（24 个进阶故事 + 16 个简单故事，适龄差 24 篇）
//      同样点亮 story。家长照徽章去翻故事屋，翻到的是「16/40」。
//   两处都是「屏上的数比孩子在这档里真做到的多」，且都不是靠改存档才出现的。
//
// 本批修的是：js/story.js 新增 ageProgress(kind)（唯一一把尺子，返回 inAge/all/got/off/total）、
// js/home.js 的 learnBadge、js/meta.js 的 doneAllAge + 家长中心那四行、js/hanzi.js 页头那句改走它。
// 三枚里程碑章（读完 10 个故事 / 学完 10 首 / 唱完 10 首 / 认识 6 个、20 个字）**故意仍按全库算**：
// 它们的文案说的就是总数，不是「这一档的全部」——L3/L4 只钉那三枚写着「适龄的全部」的章。
//
// 证伪方式（读数见 /tmp/_r28_falsify_all.log，五组注入→跑门→python 逐字节还原并核 sha256，5/5 命中、还原 mismatch=无）：
//   1) 只把首页角标退回改前的全库计数（js/home.js 那一行）→ 红 L1/L2/L4/L6/L9 共 5 项；
//   2) 只把 story 那枚封顶章的 test 退回 `S.learned.story.length>=ageList(STORIES,'story').length` → 红 L3 + L8；
//   3) 只把汉字岛页头退回自己数一遍（数字照旧对，只是出现第二把尺子）→ 只红 L9（1 项）；
//   4) 只把 ageProgress 里的 got 换成全库计数 → 红 L1/L2/L3/L4/L7 共 5 项；
//   5) 在 js/meta.js 再定义一个 ageProgress（全站出现第二把尺子）→ 门直接报 UNKNOWN、退出 1（不进浏览器就拦下）。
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

/* ===== 静态：尺子只有一把，四个读数点都必须从它取 ===== */
const jsDir = path.join(ROOT, 'js');
const src = (f) => fs.readFileSync(path.join(jsDir, f), 'utf8');
// 计数前先去掉行注释：注释里出现「ageProgress()」是给人看的，不该算成一个读数点
const code = (f) => src(f).split('\n').map((l) => l.replace(/\/\/.*$/, '')).join('\n');
const count = (s, re) => (s.match(re) || []).length;

const STATIC = {};
// ageProgress 只许定义一次，且定义在内容分层那一处（ageList 旁边）——尺子和刻度必须在同一个文件里
const defFiles = fs.readdirSync(jsDir).filter((f) => f.endsWith('.js') && count(code(f), /function ageProgress\s*\(/g) > 0);
STATIC.DEF = defFiles.join(',');
STATIC.DEFN = fs.readdirSync(jsDir).filter((f) => f.endsWith('.js'))
  .reduce((n, f) => n + count(code(f), /function ageProgress\s*\(/g), 0);
// 四个读数点：首页角标 / 封顶章 + 家长中心那四行 / 汉字岛页头
STATIC.HOME = count(code('home.js'), /ageProgress\s*\(/g);
STATIC.META = count(code('meta.js'), /ageProgress\s*\(/g);
STATIC.HANZI = count(code('hanzi.js'), /ageProgress\s*\(/g);
// 封顶章不许再自己写「全库已读 >= 适龄总数」这种两把尺子的比较
STATIC.HANDTEST = count(code('meta.js'), /test\s*:\s*\(\)\s*=>\s*S\.learned\.\w+\.length\s*>=\s*ageList\s*\(/g);
STATIC.CAPS = ['story', 'poem', 'rhyme'].filter((k) => new RegExp("id:'" + k + "',[^\\n]*test:\\(\\)=>doneAllAge\\('" + k + "'\\)").test(src('meta.js')));
// 只数徽章文案：注释里出现「适龄的全部」是给人看的，不能算进对账
STATIC.CAPDESC = count(src('meta.js'), /desc:'[^']*适龄的全部/g);
// 首页/汉字岛这两处不许再出现「自己数一遍已学条数」的写法（membership 判断不算，只抓 .length 计数）
STATIC.HOMEHAND = count(code('home.js'), /S\.learned[.\[][^\n]*\.length/g);
STATIC.HANZIHAND = count(code('hanzi.js'), /S\.learned[.\[][^\n]*\.length/g);
if (STATIC.DEFN !== 1 || STATIC.DEF !== 'story.js') {
  console.log('UNKNOWN：适龄尺子 ageProgress 定义处数=' + STATIC.DEFN + '（应在且仅在 js/story.js 定义 1 处，实到 ' + STATIC.DEF + '）');
  process.exit(1);
}

const probe = `<script>
// 整段包在 IIFE 里：产品全局已有 ST / S / ART 这类名字，裸 var 声明会和 const 全局撞车（当场 SyntaxError）
!function(){
window.__err = [];
window.addEventListener('error', function(e){ __err.push(String(e.message || e.error)); });
function dump(o){ var p = document.createElement('pre'); p.id='geo'; p.textContent=JSON.stringify(o,null,1); document.body.appendChild(p); }
function txt(e){ return e ? (e.textContent||'').replace(/\\s+/g,' ').trim() : ''; }
var POOL = {story:STORIES, poem:POEMS, rhyme:RHYMES, hanzi:HANZI};
var LABEL = {story:'故事', poem:'诗词', rhyme:'儿歌', hanzi:'汉字'};
var KINDS = ['story','poem','rhyme','hanzi'];
var CAPS = ['story','poem','rhyme'];        // 文案里写着「适龄的全部」的那三枚封顶章
var out = {checks:{}, notes:[]};
function ck(name, ok, note){ out.checks[name] = !!ok; out.notes.push((ok?'OK  ':'FAIL') + ' ' + name + '：' + note); }
function listSel(k){ return k==='story' ? '#wrap-story [data-story]' : k==='poem' ? '#wrap-poem [data-poem]'
  : k==='rhyme' ? '#wrap-rhyme [data-rhyme]' : '#wrap-hanzi [data-hanzi]'; }
function markSel(k){ return k==='hanzi' ? '#wrap-hanzi .hanzi-cell.done' : ({story:'#wrap-story',poem:'#wrap-poem',rhyme:'#wrap-rhyme'})[k] + ' .learn-badge'; }
function openList(k){ if(k==='story') renderStoryList(); else if(k==='poem') renderPoemList();
  else if(k==='rhyme') renderRhymeList(); else renderHanziList(); }
// 首页角标屏上的数字（没有角标就是 0）
function badgeNum(k){
  go('home'); renderHome();
  var t = txt(document.querySelector('#gameGrid .learn-card[data-game="'+k+'"] .learn-badge'));
  var m = t.match(/(\\d+)/);
  return m ? +m[1] : 0;
}
// 家长中心「学习进度」那一行的分子/分母
function parentRow(k){
  go('parent'); renderParent();
  var hit = null;
  Array.prototype.forEach.call(document.querySelectorAll('#wrap-parent .chart-row'), function(r){
    if(hit || txt(r.querySelector('.cl')) !== LABEL[k]) return;
    var m = txt(r.querySelector('.cv')).match(/(\\d+)\\s*\\/\\s*(\\d+)/);
    hit = m ? {got:+m[1], all:+m[2], raw:txt(r.querySelector('.cv')), w:(r.querySelector('.bar').style.width||'')} : null;
  });
  return hit;
}
// 把内容灌成「全库已读数 >= 这一档适龄总数，可这一档并没读满」——正是老代码会出错的那个形状
function mix(k, ageWant, extraInAge){
  var all = ageList(POOL[k], k).map(function(x){ return x.id; });
  var hard = (HARD[k]||[]).filter(function(id){ return POOL[k].some(function(x){ return x.id===id; }); });
  // 进阶那批全算读过，再用适龄里的一小部分补齐到「适龄总数」：
  // 这样 全库已读数 >= 适龄总数（老代码一定判「读完了」），而这一档并没读满；
  // 诗词（66>51）、汉字（39>15）还顺手让全库数**大过**这一档总数——角标写「已学 66」而一共只有 51 首
  var takeHard = hard.length;
  var takeSoft = Math.max(0, ageWant - takeHard);
  takeSoft = Math.min(takeSoft + (extraInAge||0), all.length);
  return hard.slice(0,takeHard).concat(all.slice(0,takeSoft));
}
try{
  var save0 = save, now0 = saveNow;
  save = function(){}; saveNow = function(){};
  var S0 = JSON.parse(JSON.stringify({s:S, age:S.age}));
  S.sound = false;
  out.info = {};

  /* ===== 小档（2-3 岁）：混读构造，屏上三处必须报同一个数 ===== */
  S.age = 'small'; S.ach = {}; S.learned = {story:[],poem:[],rhyme:[],hanzi:[]};
  var mixN = {}, full = {};
  KINDS.forEach(function(k){
    var p = ageProgress(k);
    S.learned[k] = mix(k, p.all);
    full[k] = (HARD[k]||[]).filter(function(id){ return POOL[k].some(function(x){ return x.id===id; }); }).concat(ageList(POOL[k],k).map(function(x){ return x.id; }));
    mixN[k] = S.learned[k].length;
  });
  var lit = checkAch();

  var e1 = [];
  KINDS.forEach(function(k){
    var p = ageProgress(k), b = badgeNum(k);
    openList(k);
    var marks = document.querySelectorAll(markSel(k)).length;
    var row = parentRow(k);
    var cards = document.querySelectorAll(listSel(k)).length;
    e1.push({k:k, badge:b, marks:marks, row:row?row.got:'NOROW', got:p.got, all:p.all,
             total:POOL[k].length, seen:(S.learned[k]||[]).length, cards:cards});
    if(b !== marks || !row || row.got !== marks || p.got !== marks) e1.push({BAD:k});
  });
  ck('L1 首页角标 = 页内已学标记 = 家长中心分子（四处同一个数）',
    e1.filter(function(x){ return x.BAD; }).length === 0 && e1.length === KINDS.length,
    e1.filter(function(x){ return !x.BAD; }).map(function(x){
      return x.k+' 角标'+x.badge+' 页内'+x.marks+' 家长'+x.row+'（适龄'+x.got+'/'+x.all+'，全库已读'+x.seen+'）'; }).join(' | '));

  var e2 = KINDS.filter(function(k){ var p = ageProgress(k); return badgeNum(k) > p.all; });
  ck('L2 角标数不会大过这一档真能看到的总数（「已学 39」出现在只有 15 个字的一页上=骗人）',
    e2.length === 0,
    '越界的=['+e2.map(function(k){ return k+':'+badgeNum(k)+'>'+ageProgress(k).all; }).join(',')+'] 逐档 ' +
    KINDS.map(function(k){ var p = ageProgress(k); return k+' 角标'+badgeNum(k)+' ≤ 适龄'+p.all+'（全库'+p.total+'、已读'+(S.learned[k]||[]).length+'）'; }).join(' | '));

  var e3 = CAPS.filter(function(k){ return !!S.ach[k]; });
  ck('L3 一篇适龄都没读满时，那三枚「适龄的全部」封顶章不许点亮',
    e3.length === 0 && CAPS.every(function(k){ return ageProgress(k).got < ageProgress(k).all; }),
    '不该亮却亮了=['+e3.join(',')+'] 逐枚 '+CAPS.map(function(k){ var p = ageProgress(k);
      return k+' 适龄'+p.got+'/'+p.all+' 全库已读'+(S.learned[k]||[]).length+' 点亮='+(!!S.ach[k]); }).join(' | '));

  var e7 = KINDS.filter(function(k){
    var p = ageProgress(k);
    return p.all !== ageList(POOL[k],k).length || p.total !== POOL[k].length || p.got !== ageList(POOL[k],k).filter(function(x){ return (S.learned[k]||[]).includes(x.id); }).length;
  });
  ck('L7 ageProgress 的 all/total/got 与 ageList、内容表、已学表三方一致',
    e7.length === 0, '不一致=['+e7.join(',')+'] 逐档 '+KINDS.map(function(k){ var p = ageProgress(k);
      return k+' all='+p.all+' total='+p.total+' got='+p.got; }).join(' | '));

  /* ===== 读满这一档：章必须点亮，屏上三处仍是同一个数 ===== */
  KINDS.forEach(function(k){ S.learned[k] = full[k]; });
  S.ach = {};
  var lit2 = checkAch();
  var e4 = [];
  CAPS.forEach(function(k){
    var p = ageProgress(k), b = badgeNum(k);
    openList(k);
    var marks = document.querySelectorAll(markSel(k)).length;
    var row = parentRow(k);
    if(!S.ach[k] || b !== p.all || marks !== p.all || !row || row.got !== row.all) e4.push(k);
    out.info[k] = {got:p.got, all:p.all, badge:b, marks:marks, row:row?row.raw:'NOROW', lit:!!S.ach[k]};
  });
  ck('L4 这一档真读满了，三枚封顶章点亮、家长中心那行到 x/x',
    e4.length === 0 && lit2.filter(function(a){ return CAPS.indexOf(a.id)>=0; }).length === CAPS.length,
    '不合格=['+(e4.length?e4.join(','):'无')+'] 逐枚 '+CAPS.map(function(k){ var i = out.info[k];
      return k+' '+i.row+' 角标'+i.badge+' 页内'+i.marks+' 点亮='+i.lit; }).join(' | '));

  /* ===== 大档（4-5 岁）：适龄=全库，只读小档那批不够 ===== */
  S.age = 'big'; S.ach = {};
  var smallIds = {};
  S.age = 'small'; KINDS.forEach(function(k){ smallIds[k] = ageList(POOL[k],k).map(function(x){ return x.id; }); });
  S.age = 'big';
  KINDS.forEach(function(k){ S.learned[k] = smallIds[k]; });
  var e5a = CAPS.filter(function(k){ return !!doneAllAge(k); });
  checkAch();
  var litBig = CAPS.filter(function(k){ return !!S.ach[k]; });
  KINDS.forEach(function(k){ S.learned[k] = POOL[k].map(function(x){ return x.id; }); });
  checkAch();
  var e5b = [];
  KINDS.forEach(function(k){
    var p = ageProgress(k), b = badgeNum(k), row = parentRow(k);
    if(p.all !== POOL[k].length || p.got !== POOL[k].length || b !== p.all || !row || row.all !== POOL[k].length) e5b.push(k+' 角标'+b+' 尺子'+p.got+'/'+p.all+' 家长'+(row?row.raw:'NOROW'));
  });
  ck('L5 大档分母仍是全库：只读完小档那批不够，读满全库才亮、屏上数=全库数',
    e5a.length === 0 && litBig.length === 0 && e5b.length === 0,
    '小档那批就算读满也判完成的=['+(e5a.join(',')||'无')+'] 点亮=['+(litBig.join(',')||'无')+'] 读满全库后不合格=['+(e5b.join(' / ')||'无')+']');

  /* ===== 汉字岛页头那句「已认识 x / y」与首页角标、家长中心同一个数 ===== */
  S.age = 'small'; S.ach = {};
  var hzHard = (HARD.hanzi||[]).filter(function(id){ return HANZI.some(function(x){ return x.id===id; }); });
  var hzAge = ageList(HANZI,'hanzi').map(function(x){ return x.id; });
  // 故意让「全库已读数」远大于「这一档真读到的字数」：老代码角标写 10、页头写 4/15
  S.learned.hanzi = hzHard.slice(0,6).concat(hzAge.slice(0,4));
  renderHanziList();
  var hz = txt(document.querySelector('#wrap-hanzi .chart-empty')).match(/已认识\\s*(\\d+)\\s*\\/\\s*(\\d+)/);
  var hzb = badgeNum('hanzi'), hzp = ageProgress('hanzi');
  ck('L6 汉字岛页头「已认识 x / y」的 x = 首页角标 = 尺子的 got',
    !!hz && +hz[1] === hzb && +hz[1] === hzp.got && +hz[2] === hzp.all,
    '页头="'+ (hz ? hz[0] : txt(document.querySelector('#wrap-hanzi .chart-empty')).slice(0,40)) + '" 首页角标='+hzb+' 尺子='+hzp.got+'/'+hzp.all);

  /* ===== 静态：尺子只有一把，四个读数点都从它取 ===== */
  var ST = ${JSON.stringify(STATIC)};
  ck('L8 封顶章不再自己写「全库已读 >= 适龄总数」，三枚都走 doneAllAge',
    ST.HANDTEST === 0 && ST.CAPS.length === 3 && ST.CAPDESC === 3,
    '两把尺子的写法命中='+ST.HANDTEST+' 走 doneAllAge 的封顶章='+JSON.stringify(ST.CAPS)+
    ' 文案含「适龄的全部」='+ST.CAPDESC+' 处');
  ck('L9 首页/汉字岛不再自己数 S.learned，四个读数点各调 ageProgress 一次',
    ST.HOMEHAND === 0 && ST.HANZIHAND === 0 && ST.HOME === 1 && ST.HANZI === 1 && ST.META === 2,
    '定义处='+ST.DEFN+'（'+ST.DEF+'） 首页调用='+ST.HOME+' 家长中心/封顶章='+ST.META+' 汉字岛='+ST.HANZI+
    ' 首页自己数='+ST.HOMEHAND+' 汉字岛自己数='+ST.HANZIHAND);

  /* L10 全程零脚本错误 */
  ck('L10 页面无脚本错误', (window.__err||[]).length === 0, (window.__err||[]).slice(0,2).join(' / '));

  S = S0.s; save = save0; saveNow = now0; saveNow();
}catch(e){
  ck('L0 探针没抛异常', false, e.message + ' @ ' + String(e.stack||'').split('\\n')[1]);
  out.info = out.info || {};
}
out.n = Object.keys(out.checks).length;
out.bad = Object.keys(out.checks).filter(function(k){ return !out.checks[k]; });
out.ok = out.bad.length === 0;
dump(out);
}();
</script>`;

const file = path.join(ROOT, '_learn.html');
fs.writeFileSync(file, html.replace('</body>', probe + '\n</body>'), 'utf8');
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'qiqu-learn-'));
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
console.log('静态：ageProgress 定义 ' + STATIC.DEFN + ' 处（' + STATIC.DEF + '） · 调用点 首页 ' + STATIC.HOME +
            ' / 家长中心+封顶章 ' + STATIC.META + ' / 汉字岛 ' + STATIC.HANZI +
            ' · 两把尺子的写法 ' + STATIC.HANDTEST + ' 处 · 封顶章走 doneAllAge ' + STATIC.CAPS.length + ' 枚');
const readout = Object.keys(info).map((k) => k + ' ' + JSON.stringify(info[k])).join(' · ');
if (readout) console.log('读满适龄后屏上读数：' + readout);
(res.notes || []).forEach((x) => console.log(x));
console.log('适龄口径门：' + res.n + ' 项，非 success ' + (res.bad || []).length + ' 个' +
            (res.bad && res.bad.length ? '：' + res.bad.join(' | ') : '') + ' → ' + (res.ok ? 'PASS' : 'FAIL'));
process.exit(res.ok ? 0 : 1);
