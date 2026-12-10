// 第二十五批新增的强制门：家长中心写给家长的每一个数字，都必须能在产品里找到同一个口径（P1–P9）
// 用法：node tools/_parent-check.mjs（要 Chromium，路径靠 CHROME_BIN）；全过退出 0，有不过退出 1。
//
// 为什么要这一道：家长中心是大人唯一核对进度的地方，可它此前只在别的门里被顺带读过几行文本
// （_wipe-check 读清空副本、_shop-check 读星星那句来路、_multitab 读接管提示），
// **没有任何一道门管过「这一屏写的数是不是孩子当前能看到的那批」**。本批实测揪出的就是它：
//   「学习进度（听过的内容）」四行的分母原先是**全库**（故事 64 / 诗词 117 / 儿歌 48 / 汉字 54），
//   而同一屏那三枚封顶章（「读完适龄的全部故事」）按 ageList 判、内容页自己也按 ageList 显示
//   （故事屋页顶「2-3 岁 · 共 40 个」、汉字岛「已认识 x / 15」、诗词堂 chips「全部 51」）。
//   实测小龄档把适龄 40 个故事全听完：徽章已点亮，家长中心那行却写「40/64 · 62.5%」——
//   同一屏一边说「适龄全部读完」，一边说「才 62.5%」，差的 24 个还是这一档根本不显示的进阶内容。
//   另一条：在大档学过 45 个故事再切回小档，那行下面列的 45 个标题里有 **21 个在当前档位列表页搜不到**，
//   家长照名字去故事屋翻，翻不到一半。
// 本批修的是分母与那份标题清单（`js/meta.js` 的 renderParent），这道门把它钉住。
//
// 证伪方式（本批实测过，读数记在 docs/当前状态.md §3.26）：
//   1) 整份退回改前的 js/meta.js（sha 887518d6…，分母=全库、标题串含档位外）→ P1/P2/P3/P4/P5 一起红；
//   2) 只把「档位外说明」那条 note 摘掉 → 只 P4 红；
//   3) 只把封顶章的 test 从 ageList 换成全库 → P2 红（章不再点亮，行仍是 100%）；
//   4) 把 README 那句的 40 改成 41 → P5 红（README ↔ ageList ↔ 家长中心 三方对账断在任何一环都红）。
// 写探针时注意：整段判据是塞在 JS 模板字符串里的，正则里的 \d \s 必须写成 \\d \\s，
//   否则转义在模板里就被吞掉（P8 首跑报「那行没读到」正是这个原因，不是产品读不到）。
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

// README 那句写给家长的适龄数量：P5 要用它做第三方对账（读不到就直接 exit 1，不许默默放行）
const readme = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
const rm = readme.match(/2-3\s*岁只列简单的那部分（故事\s*(\d+)\s*\/\s*诗词\s*(\d+)\s*\/\s*儿歌\s*(\d+)\s*\/\s*字\s*(\d+)/);
if (!rm) {
  console.log('UNKNOWN：README.md 里那句「2-3 岁只列简单的那部分（故事 … / 诗词 … / 儿歌 … / 字 …）」没找到' +
              '——P5 靠它做三方对账');
  process.exit(1);
}
const README_N = { story: +rm[1], poem: +rm[2], rhyme: +rm[3], hanzi: +rm[4] };

const probe = `<script>
window.__err = [];
window.addEventListener('error', function(e){ __err.push(String(e.message || e.error)); });
function dump(o){ var p = document.createElement('pre'); p.id='geo'; p.textContent=JSON.stringify(o,null,1); document.body.appendChild(p); }
function txt2(e){ return e ? (e.textContent||'').replace(/\\s+/g,' ').trim() : ''; }
function q(s){ return document.querySelector(s); }
var README_N = ${JSON.stringify(README_N)};
var ROWS = [['story','故事'],['poem','诗词'],['rhyme','儿歌'],['hanzi','汉字']];
function secBy(re){
  return Array.prototype.slice.call(document.querySelectorAll('#wrap-parent .parent-sec'))
    .filter(function(s){ var h = s.querySelector('h3'); return h && re.test(h.textContent); })[0];
}
// 家长中心「学习进度」：每行取 label / 屏上 x\\/y / bar 宽度 / 紧随其后的说明条（可能不止一条）
function progRows(){
  var sec = secBy(/学习进度/);
  if(!sec) return [];
  return Array.prototype.slice.call(sec.querySelectorAll('.chart-row')).map(function(r){
    var notes = [], el = r.nextElementSibling;
    while(el && el.classList.contains('usage-note')){ notes.push(txt2(el)); el = el.nextElementSibling; }
    var bar = r.querySelector('.bar');
    return { label: txt2(r.querySelector('.cl')), cv: txt2(r.querySelector('.cv')),
             w: bar ? (bar.style.width||'') : '', notes: notes };
  });
}
function parseCV(s){ var m = /^(\\d+)\\/(\\d+)$/.exec(s||''); return m ? { n:+m[1], d:+m[2] } : null; }
// 各内容页当前档位**真渲染出来**的标题集合（不读 ageList，避免与产品共用同一个口径自证自）
function visibleTitles(kind){
  var sel, host;
  if(kind==='story'){ go('story'); renderStoryList(); sel='#wrap-story .learn-card .lc-txt b'; host='#wrap-story'; }
  else if(kind==='poem'){ go('poem'); renderPoemList(); sel='#wrap-poem .learn-card .lc-txt b'; host='#wrap-poem'; }
  else if(kind==='rhyme'){ go('rhyme'); renderRhymeList(); sel='#wrap-rhyme .learn-card .lc-txt b'; host='#wrap-rhyme'; }
  else { go('hanzi'); renderHanziList(); sel='#wrap-hanzi .hanzi-cell .hz'; host='#wrap-hanzi'; }
  var out = [];
  Array.prototype.slice.call(document.querySelectorAll(sel)).forEach(function(e){ var t = txt2(e); if(t) out.push(t); });
  return { host: host, n: out.length, titles: out };
}
function inVisible(title, list){
  return list.some(function(t){ return t === title || t.indexOf(title) === 0; });
}
async function run(){
  var out = { checks:{}, notes:[], info:{} };
  function ck(name, ok, note){ out.checks[name] = !!ok; out.notes.push((ok?'OK ':'NO  ')+name+' · '+note); }
  await new Promise(function(r){ setTimeout(r, 200); });
  if(typeof S === 'undefined' || typeof renderParent !== 'function' || typeof ageList !== 'function'){
    out.checks['探针起得来'] = false; out.notes.push('NO  探针起得来 · 产品函数没拿到');
    out.ok = false; out.n = 1; out.bad = ['探针起得来']; dump(out); return;
  }
  var S0 = JSON.parse(JSON.stringify(S));
  var A0 = S0.age;
  function fresh(age){
    S = defaults(); normalize(); S.age = age; S.sound = false;
    S.stars = 500; S.earned = 500; S.today.earnedStars = 0;
    saveNow(); go('parent'); renderParent();
  }
  try{
    /* P1 小龄档：四行分母 = 该档清单条数，bar 宽度 = 分子/分母 */
    fresh('small');
    var r1 = progRows();
    var exp1 = {}, bad1 = [], det1 = [];
    ROWS.forEach(function(kv, i){
      exp1[kv[0]] = ageList({story:STORIES,poem:POEMS,rhyme:RHYMES,hanzi:HANZI}[kv[0]], kv[0]).length;
      var row = r1[i] || {}, cv = parseCV(row.cv);
      var okRow = cv && cv.d === exp1[kv[0]] && cv.n === 0 &&
                  parseFloat(row.w) === Math.round(cv.n / cv.d * 100);
      if(!okRow) bad1.push(kv[1]);
      det1.push(kv[1]+'='+row.cv+'(应/'+exp1[kv[0]]+') 条宽='+(row.w||'') );
    });
    ck('P1 小龄档四行分母=该档清单条数', r1.length===4 && bad1.length===0,
      '行数='+r1.length+'(应4) 不合格='+(bad1.join(',')||'无')+' || '+det1.join(' | '));

    /* P2 适龄全部学完 → 封顶章点亮，同一行必须 100%（同屏不许自相矛盾） */
    fresh('small');
    var poolS = ageList(STORIES,'story').map(function(x){ return x.id; });
    S.learned.story = poolS.slice(); saveNow(); checkAch(); renderParent();
    var row2 = (progRows()[0]||{}), cv2 = parseCV(row2.cv);
    var lit = !!S.ach.story;
    var descStory = (ACH.filter(function(a){ return a.id==='story'; })[0]||{}).desc||'';
    ck('P2 适龄全部学完时章与进度条同一口径',
      lit && cv2 && cv2.n === cv2.d && parseFloat(row2.w) === 100 && /适龄/.test(descStory),
      '章点亮='+lit+' 章文案="'+descStory+'" 那行='+row2.cv+' 条宽='+(row2.w||'')+
      ' 适龄条数='+poolS.length);

    /* P3 那串标题每条都在当前档位列表页里真能找到 —— 故意用「大档学过再切回小档」这份状态，
       里面掺着档位外内容（改前这份状态会列出 45 条、其中 21 条在故事屋里翻不到） */
    fresh('big');
    S.learned.story = STORIES.slice(0,45).map(function(x){ return x.id; });
    S.learned.poem  = POEMS.slice(0,60).map(function(x){ return x.id; });
    S.learned.rhyme = RHYMES.slice(0,40).map(function(x){ return x.id; });
    S.learned.hanzi = HANZI.slice(0,30).map(function(x){ return x.id; });
    saveNow();
    S.age = 'small'; normalize(); go('parent'); renderParent();
    var bad3 = [], det3 = [];
    ROWS.forEach(function(kv, i){
      var row = progRows()[i] || {};
      var first = (row.notes||[])[0] || '';
      var listed = first.split('、').filter(function(t){ return t && t!=='还没有完整听过'; });
      var vis = visibleTitles(kv[0]);
      var miss = listed.filter(function(t){ return !inVisible(t, vis.titles); });
      if(miss.length) bad3.push(kv[1]+'('+miss.length+'/'+listed.length+')');
      det3.push(kv[1]+' 列出='+listed.length+' 列表页可见='+vis.n+' 搜不到='+(miss.length?miss.slice(0,2).join('/'):'0'));
      go('parent'); renderParent();
    });
    ck('P3 家长中心列出的标题这一档真能找到', bad3.length===0,
      '不合格='+(bad3.join(',')||'无')+' || '+det3.join(' | '));

    /* P4 档位外学过的内容：必须写明，不许静默吞掉 */
    var r4 = progRows();
    var off = S.learned.story.length - ageList(STORIES,'story').filter(function(x){ return S.learned.story.includes(x.id); }).length;
    var note4 = (r4[0].notes||[])[1] || '';
    var cv4 = parseCV(r4[0].cv);
    var expectN = ageList(STORIES,'story').filter(function(x){ return S.learned.story.includes(x.id); }).length;
    ck('P4 档位外学过的写明数量与全库数', off === 21 && !!note4 &&
        note4.indexOf('另有 '+off+' 个') >= 0 && note4.indexOf(S.learned.story.length+'/'+STORIES.length) >= 0 &&
        cv4 && cv4.n === expectN,
      '档位外='+off+'(应21) 那行='+r4[0].cv+'(应'+expectN+'/'+cv4.d+') 说明条数='+(r4[0].notes||[]).length+
      ' 说明="'+note4.slice(0,46)+'…"');

    /* P5 三方对账：README 文案 ↔ 产品 ageList ↔ 家长中心分母 */
    var pool3 = { story: ageList(STORIES,'story').length, poem: ageList(POEMS,'poem').length,
                  rhyme: ageList(RHYMES,'rhyme').length, hanzi: ageList(HANZI,'hanzi').length };
    fresh('small');
    var r5 = progRows(), den5 = {};
    ROWS.forEach(function(kv,i){ var cv = parseCV((r5[i]||{}).cv); den5[kv[0]] = cv ? cv.d : -1; });
    var mism = Object.keys(README_N).filter(function(k){ return !(README_N[k] === pool3[k] && pool3[k] === den5[k]); });
    ck('P5 README ↔ ageList ↔ 家长中心 三方同一个数', mism.length===0,
      '不合格='+(mism.join(',')||'无')+' || '+Object.keys(README_N).map(function(k){
        return k+' README='+README_N[k]+' ageList='+pool3[k]+' 家长中心='+den5[k]; }).join(' · ')+
      ' 全库='+STORIES.length+'/'+POEMS.length+'/'+RHYMES.length+'/'+HANZI.length);

    /* P6 大龄档：分母回到全库（README 那句「4-5 岁全列」） */
    fresh('big');
    var r6 = progRows();
    var ALL = { story: STORIES.length, poem: POEMS.length, rhyme: RHYMES.length, hanzi: HANZI.length };
    var bad6 = Object.keys(ALL).filter(function(k,i){ var cv = parseCV((r6[i]||{}).cv); return !cv || cv.d !== ALL[k]; });
    ck('P6 大龄档分母=全库条数', bad6.length===0,
      '不合格='+(bad6.join(',')||'无')+' || '+r6.map(function(x){ return x.label+'='+x.cv; }).join(' ') +
      ' 全库应='+Object.keys(ALL).map(function(k){ return ALL[k]; }).join('/'));

    /* P7 星星两本账：卡面数字 = 状态，且买一件之后「花掉」正好涨这笔 */
    fresh('small'); S.stars = 500; S.earned = 500; saveNow(); go('parent'); renderParent();
    function cards(){
      var sec = secBy(/星星与奖励/); if(!sec) return {};
      var o = {};
      Array.prototype.slice.call(sec.querySelectorAll('.stat-card')).forEach(function(c){
        o[txt2(c.querySelector('.k'))] = txt2(c.querySelector('.v'));
      });
      return o;
    }
    var c7a = cards();
    var buy7 = (function(){
      go('shop'); shopTab = 'theme'; renderShop();
      var b = document.querySelector('#wrap-shop [data-buy="ocean"]');
      if(!b) return 'NOBTN'; b.dispatchEvent(new MouseEvent('click',{bubbles:true})); return 'ok';
    })();
    go('parent'); renderParent();
    var c7b = cards();
    var costOcean = (THEMES.filter(function(t){ return t.id==='ocean'; })[0]||{}).cost||0;
    ck('P7 星星两本账买前买后都对得上',
      c7a['现在能花的星星'] === '500' && c7a['已经花掉的星星'] === '0' &&
      buy7 === 'ok' && c7b['现在能花的星星'] === String(500-costOcean) &&
      c7b['已经花掉的星星'] === String(costOcean) && S.earned >= S.stars,
      '买前 能花='+c7a['现在能花的星星']+' 花掉='+c7a['已经花掉的星星']+' 点击='+buy7+
      ' 标价='+costOcean+' → 买后 能花='+c7b['现在能花的星星']+' 花掉='+c7b['已经花掉的星星']+
      ' 累计 earned='+S.earned+' 内存 stars='+S.stars);

    /* P8 屏幕时间：步进器显示基础限额，那行总分钟 = 基础 + 延长，「含延长」= 状态 extraMin。
       延长不手改状态，走休息屏那颗真「家长解锁」（要过家长门） */
    fresh('small'); S.limitMin = 25; S.extraMin = 0; S.today.seconds = 25*60; saveNow(); go('parent'); renderParent();
    function limLine(){
      var sec = secBy(/屏幕时间管理/);
      var t = sec ? (sec.textContent||'').replace(/\\s+/g,'') : '';
      var m = /限额\\d+分钟（含延长\\d+分钟）/.exec(t);
      return m ? m[0] : '没读到';
    }
    function cl8(sel){
      var b = document.querySelector(sel);
      if(!b) return 'NOBTN';
      b.dispatchEvent(new MouseEvent('click',{bubbles:true})); return 'ok';
    }
    var l8a = limLine(), v8a = txt2(document.querySelector('#wrap-parent .limit-val'));
    var rest8 = cl8('#wrap-parent [data-action="rest-now"]');
    var unl8 = cl8('#restUnlock');
    var ans8 = gateAns, dig8 = [];
    String(ans8||'').split('').forEach(function(d){
      var b = document.querySelector('#gatePad [data-k="'+d+'"]');
      if(!b){ dig8.push('NOKEY'); return; }
      b.dispatchEvent(new MouseEvent('click',{bubbles:true})); dig8.push(d);
    });
    go('parent'); renderParent();
    var l8b = limLine(), v8b = txt2(document.querySelector('#wrap-parent .limit-val'));
    ck('P8 屏幕时间那行的分钟数=状态',
      rest8==='ok' && unl8==='ok' && !!ans8 && dig8.join('')===String(ans8) &&
      S.limitMin===25 && S.extraMin===5 &&
      l8a==='限额25分钟（含延长0分钟）' && v8a.indexOf('25')>=0 &&
      l8b==='限额30分钟（含延长5分钟）' && v8b.indexOf('25')>=0,
      '点「立即休息」='+rest8+' 点「家长解锁」='+unl8+' 门题='+ans8+' 按了='+dig8.join('')+
      ' | 解锁前 那行="'+l8a+'" 步进器="'+v8a+'" | 解锁后 那行="'+l8b+'" 步进器="'+v8b+
      '"（应 30 / 含延长 5，步进器仍显基础 25）· 状态 limitMin='+S.limitMin+' extraMin='+S.extraMin);

    /* P9 全程零脚本错误 */
    ck('P9 页面无脚本错误', (window.__err||[]).length === 0, (window.__err||[]).slice(0,2).join(' / '));

    go('home');
  }catch(e){
    ck('P0 探针没抛异常', false, e.message + ' @ ' + String(e.stack||'').split('\\n')[1]);
  }finally{
    S = S0; S.age = A0; saveNow();
  }
  var bad = Object.keys(out.checks).filter(function(k){ return !out.checks[k]; });
  out.ok = bad.length === 0;
  out.n = Object.keys(out.checks).length;
  out.bad = bad;
  dump(out);
}
run().then(function(){ var p=document.getElementById('geo'); if(!p) dump({ok:false,n:1,bad:['探针没写出结果'],notes:['NO 探针没写出结果']}); })
    .catch(function(e){ dump({ok:false,n:1,bad:['探针 rejected'],notes:['NO 探针 rejected: '+e.message]}); });
</script>`;

const file = path.join(ROOT, '_parent.html');
fs.writeFileSync(file, html.replace('</body>', probe + '\n</body>'), 'utf8');
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'qiqu-parent-'));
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
console.log('P5 读到的 README 文案  故事=' + README_N.story + ' 诗词=' + README_N.poem + ' 儿歌=' + README_N.rhyme + ' 字=' + README_N.hanzi);
(res.notes || []).forEach(x => console.log(x));
console.log('家长中心门：' + res.n + ' 项，非 success ' + (res.bad || []).length + ' 个' +
            (res.bad && res.bad.length ? '：' + res.bad.join(' | ') : '') + ' → ' + (res.ok ? 'PASS' : 'FAIL'));
process.exit(res.ok ? 0 : 1);
