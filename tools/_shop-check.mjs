// 第二十四批新增的强制门：星星小铺的购买路径 + 「星星来路」文案（W1–W11）
// 用法：node tools/_shop-check.mjs（要 Chromium，路径靠 CHROME_BIN）；全过退出 0，有不过退出 1。
//
// 为什么要有这一道：小铺是全站唯一会把星星**扣掉**的地方，而此前十三道强制门里没有任何一道
// 走这条路（_ach-check 管徽章表、_star-cap-check 管上限与庆祝面板，都不碰 buy 那四个函数）。
// 本批实测在这条路上揪出两个真问题，都由这道门钉死：
//   W4 买当瞬间的落盘。扣星原先走 saveNow()（同步写盘），随之解锁的成就却走 checkAch() 里的
//      save()（200ms 防抖）。这 200ms 里安卓把进程杀掉（pagehide 不保证跑）盘上就是
//      「星已扣、章没盖」——改前实测：盘上星星 100、花纹 ["none","plaid"]，盘上 ach 却是 {}。
//      修法：把 saveNow() 挪到 checkAch() 之后，与同文件 backupImport 那条（checkAch(); saveNow();）同口径。
//   W2/W3 「换一条没听过的内容 +3」这颗星星来源根本不存在：全站 award() 只有 7 处 award(1)
//      （答对一题）加 completeGame 的 1/3/5（完成一局），没有第三路。家长中心那句从前写
//      「星星有三个来源」，家长照三条去对账永远对不上；小铺页脚自己都只写了两条。
//
// 证伪方式（第二十四批实测过，读数记在 docs/当前状态.md §3.25）：
//   1) 把四个 buy 函数的 saveNow() 挪回 checkAch() 之前 → 只有 W4 红，别的全绿；
//   2) 把家长中心那句改回「三个来源…换一条没听过的内容 3 颗」→ W2 红（且量词「三」≠ 来路数 2）；
//   3) 把小铺页脚那句里的「答对一题」删掉 → W3 红；
//   4) 往 js/ 里再加一处 award(3,…)（真去做「换内容 +3」）→ W1 数到的金额集合多出 3，
//      文案条数与来路条数不再相等 → W1/W2 一起红；
//   5) 把 buyTheme 的 S.themes.push(id) 去掉 → W5 红；把余额判定写成 <= → W7 红。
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

/* ===== W1 静态：不靠浏览器，直接数产品源码里真实的给星口径 ===== */
const amounts = {};          // 每次 award() 的字面量金额 -> 处数
let gainLine = '';
for (const f of fs.readdirSync(path.join(ROOT, 'js')).filter(x => x.endsWith('.js'))) {
  const t = fs.readFileSync(path.join(ROOT, 'js', f), 'utf8');
  t.split('\n').forEach((line, i) => {
    // 注释里写的「全站 7 处 award(1)」不能算一处调用点，整行注释直接跳过
    const code = line.replace(/\/\/.*$/, '');
    const m = code.match(/\baward\s*\(\s*(\d+)/);
    if (m && !/function award/.test(code)) amounts[m[1]] = (amounts[m[1]] || 0) + 1;
    const g = code.match(/const gain\s*=\s*(.+)$/);
    if (g) gainLine = g[1].trim();
  });
}
// 答对一题 = award(1) 的那些处；完成一局 = completeGame 里 gain 展开出的 1/3/5
const hasQ = !!amounts['1'];
const hasRound = /bonus\s*\?\s*5\s*:\s*3/.test(gainLine) && /repeat\s*\?\s*1/.test(gainLine);
const REAL_PATHS = (hasQ ? 1 : 0) + (hasRound ? 1 : 0);
const amountList = Object.keys(amounts).sort().map(k => k + '×' + amounts[k]).join(' ');

const probe = `<script>
window.__err = [];
window.addEventListener('error', function(e){ __err.push(String(e.message || e.error)); });
function dump(o){ var p = document.createElement('pre'); p.id='geo'; p.textContent = JSON.stringify(o,null,1); document.body.appendChild(p); }
function sleep(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }
var REAL_PATHS = ${REAL_PATHS};

async function run(){
  var out = {checks:{}, notes:[], w1:{}};
  function ck(name, ok, note){ out.checks[name] = !!ok; if(note !== undefined) out.notes.push((ok?'OK ':'NO  ')+name+' · '+note); }
  await sleep(200);
  if(typeof S === 'undefined' || typeof renderShop !== 'function' || typeof THEMES === 'undefined'){
    out.checks['探针起得来'] = false; out.notes.push('NO  探针起得来 · 产品函数没拿到');
    out.ok = false; dump(out); return;
  }
  out.checks['探针起得来'] = true;
  var save0 = save, now0 = saveNow, S0 = JSON.parse(JSON.stringify(S));
  var writeCalls = [];
  function disk(){ try{ return JSON.parse(localStorage.getItem('qiqu-v1')||'{}'); }catch(e){ return {}; } }
  var A = "'";
  function qs(attr,id){ return '#wrap-shop ['+attr+'='+A+id+A+']'; }
  function qone(sel){ return document.querySelector(sel); }
  function tap(attr,id){ var b = qone(qs(attr,id)); if(!b) return 'NOBTN';
    b.dispatchEvent(new MouseEvent('click',{bubbles:true})); return 'ok'; }
  function fresh(stars){
    S = defaults(); normalize();
    S.stars = stars; S.earned = stars; S.today.earnedStars = stars;
    writeCalls = [];
  }
  var BUY = {theme:'data-buy', frame:'data-buy-frame', decor:'data-buy-decor', pattern:'data-buy-pattern'};
  var USE = {theme:'data-theme', frame:'data-frame', decor:'data-decor', pattern:'data-pattern-use'};
  var OWN = {theme:'themes', frame:'frames', decor:'decors', pattern:'patterns'};
  var CAT = {theme:THEMES, frame:FRAMES, decor:DECORS, pattern:PATTERNS};
  function costOf(cat,id){ var x = CAT[cat].filter(function(y){return y.id===id;})[0]; return x ? x.cost : -1; }
  function state(){ return JSON.stringify([S.stars,S.themes,S.frames,S.decors,S.patterns,S.ach,S.theme,S.frame,S.decor,S.pattern]); }
  function onTab(cat){ go('shop'); shopTab = cat; renderShop(); }
  try{
    S.sound = false;
    save = function(){ writeCalls.push('save'); return save0(); };
    saveNow = function(){ writeCalls.push('saveNow'); return now0(); };

    /* W1 静态口径（数值由 node 侧算好写在头注释里，这里只回显给日志） */
    out.w1.realPaths = REAL_PATHS;

    /* W2 家长中心那句「星星来路」 */
    fresh(300); now0();
    go('parent'); renderParent();
    var ptxt = ((qone('#wrap-parent')||{}).textContent||'').replace(/\\s+/g,'');
    var claim = (ptxt.match(/星星有[一二两三四]个来源[^。]*。/)||[''])[0];
    var pathsInClaim = ((claim.match(/答对一题/g)||[]).length ? 1 : 0) + ((claim.match(/完成一局/g)||[]).length ? 1 : 0);
    var numeral = ({'一':1,'二':2,'两':2,'三':3,'四':4})[ (claim.match(/星星有([一二两三四])个来源/)||[])[1] ] || 0;
    var phantom = /换一条|没听过的内容/.test(claim);
    ck('W2 家长中心来路文案',
      claim.length > 0 && pathsInClaim === REAL_PATHS && numeral === pathsInClaim && !phantom,
      '句子="'+claim.slice(0,26)+'…" 数到的来路='+pathsInClaim+' 声明的量词='+numeral+
      ' 代码真来路='+REAL_PATHS+' 幻影字样='+phantom+'(应false) 今日攒星行在='+/今日攒星/.test(ptxt));

    /* W3 小铺页脚那句 */
    fresh(300); now0();
    onTab('theme');
    var foot = ((qone('#wrap-shop .chart-empty')||{}).textContent||'').replace(/\\s+/g,'');
    var fPaths = ((foot.match(/答对一题/g)||[]).length ? 1 : 0) + ((foot.match(/完成一局/g)||[]).length ? 1 : 0);
    var mm = foot.match(/一天最多攒(\\d+)颗，今天还能攒(\\d+)颗/);
    ck('W3 小铺页脚文案',
      fPaths === REAL_PATHS && !!mm && +mm[1] === DAILY_STAR_CAP && +mm[2] === starRoom() && !/换一条|没听过的内容/.test(foot),
      '来路='+fPaths+'(应'+REAL_PATHS+') 上限写的='+(mm?mm[1]:'无')+' DAILY_STAR_CAP='+DAILY_STAR_CAP+
      ' 还能攒写的='+(mm?mm[2]:'无')+' starRoom()='+starRoom()+' 幻影字样='+/换一条|没听过的内容/.test(foot));

    /* W4 买当瞬间的落盘：扣星与随之解锁的成就必须同一次写盘就齐 */
    fresh(200);
    try{ localStorage.removeItem('qiqu-v1'); }catch(e){}
    now0();
    onTab('pattern');
    writeCalls = [];
    var r4 = tap('data-buy-pattern','plaid');
    var d4 = disk();
    var memAch = Object.keys(S.ach), diskAch = Object.keys(d4.ach || {});
    var miss = memAch.filter(function(k){ return diskAch.indexOf(k) < 0; });
    ck('W4 买当瞬间落盘齐',
      r4 === 'ok' && miss.length === 0 && d4.stars === S.stars && (d4.patterns||[]).indexOf('plaid') >= 0,
      '点击='+r4+' 写盘调用='+writeCalls.join('+')+' 盘上星星='+d4.stars+' 内存='+S.stars+
      ' 盘上花纹='+JSON.stringify(d4.patterns)+' 内存新亮成就='+JSON.stringify(memAch)+
      ' 盘上成就='+JSON.stringify(diskAch)+' 盘上缺='+JSON.stringify(miss)+'(应[])');

    /* W5 四类各买一件：扣星=标价、拥有+1、在用=新买的那件、屏上两处读数=余额 */
    fresh(5000); now0();
    var plans = {theme:'ocean', frame:'rainbow', decor:'balloon', pattern:'dots'};
    var bad5 = [], det5 = [];
    Object.keys(plans).forEach(function(cat){
      var id = plans[cat], c = costOf(cat,id), before = S.stars;
      onTab(cat);
      var rr = tap(BUY[cat], id);
      var owned = S[OWN[cat]];
      var shown = ((qone('.shop-balance b')||{}).textContent||'').trim();
      var pill = ((qone('#starCount')||{}).textContent||'').trim();
      var ok = rr==='ok' && before-S.stars===c && owned.indexOf(id)>=0 &&
               owned.length === new Set(owned).size && S[cat]===id &&
               shown === String(S.stars) && pill === String(S.stars) && S.stars >= 0;
      if(!ok) bad5.push(cat);
      det5.push(cat+'/'+id+' 价'+c+' 扣'+(before-S.stars)+' 在用'+S[cat]+' 页'+shown+' 药丸'+pill);
    });
    ck('W5 四类各买一件',
      bad5.length === 0 && (S.earned - S.stars) === 210,
      '不合格='+bad5.join(',')+'(应无) 已花掉='+(S.earned-S.stars)+'(应210) || '+det5.join(' | '));

    /* W6 连点两次同一张卡（第二下打在已被换掉的旧节点上） */
    fresh(3000); now0();
    onTab('theme');
    var btn6 = qone(qs('data-buy','sakura'));
    var b1 = S.stars;
    btn6.dispatchEvent(new MouseEvent('click',{bubbles:true}));
    var b2 = S.stars;
    btn6.dispatchEvent(new MouseEvent('click',{bubbles:true}));
    var b3 = S.stars;
    ck('W6 连点两次只扣一次',
      b1-b2 === 80 && b2-b3 === 0 && S.themes.length === new Set(S.themes).size && S.stars === 2920,
      '第一下扣='+(b1-b2)+'(应80) 第二下再扣='+(b2-b3)+'(应0) 主题='+S.themes.join(',')+
      ' 余额='+S.stars+'(应2920)');

    /* W7 余额不足：状态与盘上一个字节都不许变，差数要念对，按钮还得是锁定 */
    fresh(10); now0();
    var s7 = state(), d7 = JSON.stringify(disk());
    writeCalls = [];
    var bad7 = [], det7 = [];
    ['theme:ocean','frame:rainbow','decor:balloon','pattern:dots'].forEach(function(x){
      var p = x.split(':');
      onTab(p[0]);
      tap(BUY[p[0]], p[1]);
      var t = ((qone('#toast')||{}).textContent||'').trim();
      var need = costOf(p[0],p[1]) - 10;
      var stillLocked = !!qone(qs(BUY[p[0]], p[1]));
      if(state() !== s7 || t.indexOf(String(need)) < 0 || !stillLocked) bad7.push(p[0]);
      det7.push(p[0]+' toast="'+t+'" 应差'+need+' 仍锁定='+stillLocked);
    });
    ck('W7 余额不足不动账',
      bad7.length === 0 && state() === s7 && JSON.stringify(disk()) === d7 && writeCalls.length === 0,
      '不合格='+bad7.join(',')+'(应无) 状态没变='+(state()===s7)+' 盘上没变='+(JSON.stringify(disk())===d7)+
      ' 写盘调用='+writeCalls.length+'(应0) || '+det7.join(' | '));

    /* W8 家长中心那两本账 */
    fresh(5000); now0();
    onTab('theme'); tap('data-buy','ocean');
    onTab('decor'); tap('data-buy-decor','bow');
    go('parent'); renderParent();
    var pv = Array.prototype.map.call(document.querySelectorAll('#wrap-parent .stat-card .v'),
        function(e){ return e.textContent.trim(); });
    var pk = Array.prototype.map.call(document.querySelectorAll('#wrap-parent .stat-card .k'),
        function(e){ return e.textContent.trim(); });
    function cardV(re){ var i = -1; pk.forEach(function(k,j){ if(i<0 && re.test(k)) i = j; }); return i<0 ? '无卡片' : pv[i]; }
    ck('W8 家长中心对账',
      cardV(/现在能花/) === String(5000-130) && cardV(/已经花掉/) === '130' && S.stars >= 0,
      '能花='+cardV(/现在能花/)+'(应4870) 花掉='+cardV(/已经花掉/)+'(应130) earned-stars='+(S.earned-S.stars));

    /* W9 买光四类 */
    fresh(99999); now0();
    ['theme','frame','decor','pattern'].forEach(function(cat){
      CAT[cat].forEach(function(x){ if(x.cost > 0){ onTab(cat); tap(BUY[cat], x.id); } });
    });
    var allCost = THEMES.concat(FRAMES,DECORS,PATTERNS).reduce(function(a,x){ return a + (x.cost>0 ? x.cost : 0); }, 0);
    var locked9 = document.querySelectorAll('[data-buy],[data-buy-frame],[data-buy-decor],[data-buy-pattern]').length;
    var achMiss = ['theme2','themeAll','frame2','dress3','pat2'].filter(function(k){ return !S.ach[k]; });
    var len9 = [S.themes,S.frames,S.decors,S.patterns].map(function(a){ return a.length; }).join('/');
    var dup9 = [S.themes,S.frames,S.decors,S.patterns].some(function(a){ return a.length !== new Set(a).size; });
    ck('W9 买光四类',
      (S.earned - S.stars) === allCost && S.stars === 99999 - allCost && len9 === '8/4/7/4' &&
      !dup9 && locked9 === 0 && achMiss.length === 0,
      '表价合计='+allCost+' 实扣='+(S.earned-S.stars)+' 余额='+S.stars+'(应'+(99999-allCost)+')'+
      ' 拥有='+len9+'(应8/4/7/4) 列表重复='+dup9+' 还能点的锁定按钮='+locked9+'(应0) 没亮的收藏成就='+achMiss.join(',')+'(应无)');

    /* W10 页签 own/total 与拥有列表一致（'none' 不计入相框/装扮/花纹） */
    go('shop'); renderShop();
    var tabTxt = {};
    Array.prototype.forEach.call(document.querySelectorAll('#wrap-shop [data-tab]'), function(b){
      var m = b.textContent.match(/(\\d+)\\/(\\d+)/); tabTxt[b.dataset.tab] = m ? [+m[1], +m[2]] : null;
    });
    var exp10 = {theme:[S.themes.length, THEMES.length],
                 frame:[S.frames.filter(function(i){return i!=='none';}).length, FRAMES.length-1],
                 decor:[S.decors.filter(function(i){return i!=='none';}).length, DECORS.length-1],
                 pattern:[S.patterns.filter(function(i){return i!=='none';}).length, PATTERNS.length-1]};
    var bad10 = Object.keys(exp10).filter(function(k){
      return !tabTxt[k] || tabTxt[k][0] !== exp10[k][0] || tabTxt[k][1] !== exp10[k][1]; });
    ck('W10 页签计数', bad10.length === 0,
      '屏上='+Object.keys(tabTxt).map(function(k){ return k+'='+(tabTxt[k]||'读不出').join('/'); }).join(' ')+
      ' 列表算出='+Object.keys(exp10).map(function(k){ return k+'='+exp10[k].join('/'); }).join(' ')+
      ' 不符='+bad10.join(',')+'(应无)');

    /* W11 买过就永远能换上：已拥有的卡不许再出现锁定按钮，换上不扣星 */
    fresh(5000);
    S.themes = ['cream','snow','ocean']; S.theme = 'cream';
    S.frames = ['none','heart']; S.frame = 'none';
    S.decors = ['none','crown']; S.decor = 'none';
    S.patterns = ['none','stripe']; S.pattern = 'none';
    now0();
    var bad11 = [], det11 = [];
    ['theme','frame','decor','pattern'].forEach(function(cat){
      onTab(cat);
      var lockedOwned = S[OWN[cat]].filter(function(id){ return !!qone(qs(BUY[cat], id)); });
      var before = S.stars;
      CAT[cat].forEach(function(x){ if(S[OWN[cat]].indexOf(x.id) >= 0 && S[cat] !== x.id) tap(USE[cat], x.id); });
      if(lockedOwned.length || before !== S.stars) bad11.push(cat);
      det11.push(cat+' 仍锁定='+lockedOwned.join(',')+' 换过之后扣星='+(before-S.stars)+' 在用='+S[cat]);
    });
    ck('W11 买过随时换不扣星', bad11.length === 0,
      '不合格='+bad11.join(',')+'(应无) || '+det11.join(' | '));

    go('home');
  }catch(e){
    ck('探针没抛异常', false, e.message + ' @ ' + String(e.stack||'').split('\\n')[1]);
  }finally{
    save = save0; saveNow = now0; S = S0;
  }
  out.ok = Object.keys(out.checks).every(function(k){ return out.checks[k]; });
  out.n = Object.keys(out.checks).length;
  out.bad = Object.keys(out.checks).filter(function(k){ return !out.checks[k]; });
  dump(out);
}
run().then(function(){ var p=document.getElementById('geo'); if(!p) dump({ok:false,notes:['NO  探针没写出结果']}); })
    .catch(function(e){ dump({ok:false, notes:['NO  探针 rejected: '+e.message]}); });
</script>`;

const file = path.join(ROOT, '_shop.html');
fs.writeFileSync(file, html.replace('</body>', probe + '\n</body>'), 'utf8');
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'qiqu-shop-'));
let dom = '', chromeErr = null;
try {
  dom = execFileSync(CHROME_BIN, ['--headless=new', '--disable-gpu', '--no-sandbox', '--allow-file-access-from-files',
    '--user-data-dir=' + profile, '--window-size=900,1000', '--virtual-time-budget=120000', '--dump-dom',
    'file:///' + file.replace(/\\/g, '/')], { maxBuffer: 1e8, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
} catch (e) { chromeErr = e; }
finally {
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) {}
  try { fs.unlinkSync(file); } catch (e) {}
}
if (chromeErr) {
  console.error('Chrome 没跑完（退出码 ' + chromeErr.status + '）：' + String(chromeErr.stderr || chromeErr.message).slice(0, 1200));
  process.exit(1);
}
console.log('W1 静态给星口径  award(数字) 调用点=' + amountList + ' 完成一局 gain=' + gainLine.slice(0, 60) +
            ' → 真来路条数=' + REAL_PATHS + '（答对一题 ' + hasQ + ' / 完成一局 ' + hasRound + '）');
const m = dom.match(/<pre id="geo">([\s\S]*?)<\/pre>/);
let res = null;
try { res = JSON.parse((m ? m[1] : '').trim()); } catch (e) { res = null; }
if (!res) { console.log('UNKNOWN：探针没输出（页面可能崩了）\n' + dom.slice(0, 400)); process.exit(1); }
(res.notes || []).forEach(x => console.log(x));
console.log('小铺门：' + res.n + ' 项，非 success ' + (res.bad || []).length + ' 个' + (res.bad.length ? '：' + res.bad.join(' | ') : '') + ' → ' + (res.ok ? 'PASS' : 'FAIL'));
process.exit(res.ok ? 0 : 1);
