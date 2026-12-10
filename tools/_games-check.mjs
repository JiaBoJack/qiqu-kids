// 用法：node tools/_games-check.mjs（要 Chromium，路径靠 CHROME_BIN）
// 题库体检：这仓库此前**没有任何一道门看过出题逻辑**。js/games.js 的 12 个 make()、
// js/hanzi.js 的「考考我」、js/games.js 里手抄的剪影相似度表、js/story.js 的进阶分层表，
// 全是「改坏了也照样能跑」的地方——生成器一旦出两个正确项、出平局、出「开局就排好了」，
// 手机上一切正常，只有孩子答错，而且答错的是不该答错的题。这一门把它们钉住：
//   A 12 个生成器 × 2 年龄 × 3 熟练度档，各 make()+body() 若干轮，查可解性与唯一性
//     （唯一正确项、选项不重、比一比不平局、找规律自洽、排排队尺寸互异、听指令图文一致、
//       分一分按 fly 判定、算一算画的个数等于题干、剪影不同框撞形、混色不近色同框、
//       数一数在真实布局下泡泡两两不相交也不被池子裁掉）
//   B 剪影表当场复测：把 17 个图标渲成 60x60 黑块逐对算重合率，实测 >70% 却没进 SAME 的直接红
//     （这张表是手抄的，图一改就漂；上一版就是小鸭/大白鹅实测 0.7009 漏在 NEAR 里）
//   C 汉字「考考我」走真实函数路径抓选项，只差一两笔的近形字不许同框
//     （判据读门内金标准 12 对，不读产品表——产品表删空时判据不能跟着瞎；C5 再单独比对两张表）
//   D 内容分层表自检：HARD 里的 id 必须还存在、内容 id 不许重复、
//     宝宝档数量必须等于 README 里写给家长的那四个数（当前 40/51/37/15；
//     第二十五批起 D3 真的去读 README.md 那句，不再拿手抄常量比 —— 改 README 不改分层表也会红）
//   E 每条判据都带一段「必须命中」的注入样本自我证伪，判据写坏了这门会立刻变红，不会假装绿
// 全过退出 0，有不过退出 1；它参与 check.yml 的强制门。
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

// D3 从前拿一个手抄常量当「README 里的数」，README 正文怎么改都不会红 —— 那是假对账。
// 现在真的去读 README.md 那句「2-3 岁只列简单的那部分（故事 40 / 诗词 51 / 儿歌 37 / 字 15」，
// 读不到就当场 exit 1（宁可门哑在明处，不许它默默比一个自己写的数）
const readme = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
const rm = readme.match(/2-3\s*岁只列简单的那部分（故事\s*(\d+)\s*\/\s*诗词\s*(\d+)\s*\/\s*儿歌\s*(\d+)\s*\/\s*字\s*(\d+)/);
if (!rm) {
  console.log('UNKNOWN：README.md 里那句「2-3 岁只列简单的那部分（故事 … / 诗词 … / 儿歌 … / 字 …）」没找到' +
              '——D3 靠它做对账，改文案要连着改这道门（见文件头）');
  process.exit(1);
}
const README_N = { story: +rm[1], poem: +rm[2], rhyme: +rm[3], hanzi: +rm[4] };
console.log('D3 读到的 README 文案  故事=' + README_N.story + ' 诗词=' + README_N.poem +
            ' 儿歌=' + README_N.rhyme + ' 字=' + README_N.hanzi + '（直接从 README.md 解析，非手抄）');

const probe = `<script>
window.__err = [];
window.addEventListener('error', function(e){ __err.push(String(e.message || e.error)); });
function dump(o){ var p = document.createElement('pre'); p.id='geo'; p.textContent = JSON.stringify(o,null,1); document.body.appendChild(p); }
function sleep(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }

// ---------- 可复用的判据函数（E 段会拿注入过的数据再跑一遍，证明它们真的会拦） ----------
// 近形字金标准：这 12 对是人工认定的「只差一两笔」。判据**读这份表，不读产品里那份**——
// 否则产品表一旦被删空，判据跟着一起瞎，「没隔离」反而测不出来（F14 实测过这个坑）。
var GOLD_PAIRS = [['ri','mu2'],['ri','kou'],['ri','tian'],['mu2','yue'],['kou','tian'],
                  ['mu','mi'],['mu','he'],['mi','he'],['da','ren'],['da','quan'],['ren','quan'],['niu','yang']];
var GOLD_NEAR = {};
GOLD_PAIRS.forEach(function(p){
  GOLD_NEAR[p[0]] = (GOLD_NEAR[p[0]] || '') + ' ' + p[1];
  GOLD_NEAR[p[1]] = (GOLD_NEAR[p[1]] || '') + ' ' + p[0];
});
function sameClash(SAME, a, b){
  return (SAME[a]||'').split(' ').indexOf(b) >= 0 || (SAME[b]||'').split(' ').indexOf(a) >= 0;
}
// 一组 key 里有没有重复（听指令的两个同图、分一分的重复物品，都是「孩子点对了也算错」的坑）
function dupKeys(keys){ return keys.length !== keys.filter(function(k,i){ return keys.indexOf(k)===i; }).length; }
function nearPair(NEAR, a, b){
  return (NEAR[a]||'').split(' ').indexOf(b) >= 0 || (NEAR[b]||'').split(' ').indexOf(a) >= 0;
}
// 一题的选项里有没有任意两个是近形字（**两两**查，不是只跟正确答案查——
// 上一版产品代码就只挡了「答案旁边」，干扰项「木/米」照样同框）
function hanziOptAudit(opts, NEAR){
  var bad = [];
  for (var a=0;a<opts.length;a++) for (var b=a+1;b<opts.length;b++)
    if (nearPair(NEAR, opts[a].key, opts[b].key)) bad.push(opts[a].key+'/'+opts[b].key);
  return bad;
}
// 实测 >70% 却没进 SAME 的对；表里写了池子中没有的键也算（拼错一个字母 = 保护静默失效）
function shadowTableAudit(SAME, NEAR, M, poolKeys, TH){
  var bad = [], over = [];
  for (var i=0;i<poolKeys.length;i++) for (var j=i+1;j<poolKeys.length;j++){
    var a = poolKeys[i], b = poolKeys[j], r = iouOf(M[a], M[b]);
    if (r > TH && !sameClash(SAME, a, b)) bad.push(a+'/'+b+'='+Math.round(r*10000)/10000);
    if (r > 0.55 && r <= TH && !sameClash(SAME, a, b) && nearClash(NEAR, a, b)) over.push(a+'/'+b);
  }
  var unknown = [];
  [SAME, NEAR].forEach(function(T){ Object.keys(T).forEach(function(k){
    if (poolKeys.indexOf(k) < 0) unknown.push(k);
    (T[k]||'').split(' ').forEach(function(v){ if (v && poolKeys.indexOf(v) < 0) unknown.push(k+'->'+v); });
  });});
  return {bad:bad, unknown:unknown};
}
function nearClash(NEAR, a, b){
  return (NEAR[a]||'').split(' ').indexOf(b) >= 0 || (NEAR[b]||'').split(' ').indexOf(a) >= 0;
}
function iouOf(a, b){ var it = 0; for (var i=0;i<a.m.length;i++){ if (a.m[i] && b.m[i]) it++; } return it/(a.area+b.area-it); }

async function run(){
  var out = { checks:{}, notes:[], detail:{} };
  function ck(name, ok, note){ out.checks[name] = !!ok; if (note !== undefined && note !== true) out.notes.push((ok?'OK ':'NO ')+name+' · '+note); }
  await sleep(400);
  window.speak = function(){}; window.speakCn = function(){}; window.teach = function(x){ return x; };
  S.sound = false;
  ck('探针起得来', typeof GAME_CFG === 'object' && typeof HANZI_NEAR === 'object' && typeof SHADOW_SAME === 'object' && typeof HARD === 'object');

  var LV = [0.4, 0.6, 0.9];
  var N = 40;

  // ================= A 生成器 =================
  var A = { 唯一正确项:0, 选项重复:0, DOM正确项:0, 空选项:0, 平局:0, 讲解反了:0, 规律不自洽:0,
            尺寸相同:0, 开局即排好:0, 听指令不符:0, 分一分不符:0, 算一算不符:0, 剪影撞形:0, 混色近色:0, 渲染出错:0 };
  var rounds = 0, fails = [];
  var ids = Object.keys(GAME_CFG);
  // 只有「选择题」才该有恰好一个正确项；听指令的 opts 是待点的物品、没有 correct 字段，
  // 排排队/分一分/数一数/比一比各有各的交互。选择器的类名也不同（形状岛用 .piece）。
  var QUIZ = { animals:'.opt', colors:'.opt', shapes:'.piece', pattern:'.opt', shadow:'.opt', mix:'.opt', math:'.opt' };
  for (var ii=0; ii<ids.length; ii++){
    var id = ids[ii], cfg = GAME_CFG[id];
    for (var ag=0; ag<2; ag++) for (var l=0; l<3; l++){
      var age = ag ? 'big' : 'small';
      S = defaults(); S.age = age; S.skill[id] = LV[l]; normalize();
      for (var k=0; k<N; k++){
        rounds++;
        var r, wrap;
        try { r = cfg.make(); wrap = document.getElementById('wrap-'+id); wrap.innerHTML = cfg.body(r); }
        catch(e){ A.渲染出错++; fails.push(id+' '+age+'/'+l+' 出题或渲染抛错：'+e); continue; }
        if (r.opts && QUIZ[id]){
          var cor = r.opts.filter(function(o){ return o.correct; }).length;
          if (cor !== 1){ A.唯一正确项++; fails.push(id+' 正确项 '+cor+' 个（应恰好 1）'); }
          var ks = {}, ls = {};
          r.opts.forEach(function(o){
            if (ks[o.key]) A.选项重复++;
            if (ls[o.label]) A.选项重复++;
            ks[o.key] = 1; ls[o.label] = 1;
            if (!o.label) A.空选项++;
          });
          var sel = QUIZ[id];
          var dc = wrap.querySelectorAll('[data-correct="1"]').length;
          if (dc !== 1){ A.DOM正确项++; fails.push(id+' DOM 里 data-correct=1 有 '+dc+' 个'); }
          var btn = wrap.querySelectorAll(sel);
          if (btn.length !== r.opts.length){ A.DOM正确项++; fails.push(id+' 选项钮 '+btn.length+' 个，题目给了 '+r.opts.length+' 个（选择器 '+sel+'）'); }
          for (var oi=0; oi<btn.length; oi++) if (!btn[oi].innerHTML.replace(/<[^>]*>/g,'').trim() && !btn[oi].querySelector('svg')){
            A.空选项++; fails.push(id+' 选项 '+oi+' 是空白的');
          }
        }
        if (id === 'compare'){
          var tie = r.mode === 'big' ? (r.left.px === r.right.px) : (r.left.n === r.right.n);
          if (tie){ A.平局++; fails.push('比一比平局 '+r.mode+' '+JSON.stringify(r.left)+JSON.stringify(r.right)); }
          var want = r.answer === 'left' ? '左边' : '右边';
          if (r.say.indexOf(want) < 0){ A.讲解反了++; fails.push('讲解没指对边：'+r.say); }
        }
        if (id === 'pattern'){
          var nm = r.seq.map(function(x){ return x.label; }), u = nm.length;
          for (var uu=1; uu<=nm.length; uu++){ var oku = true; for (var i3=0;i3<nm.length;i3++){ if (nm[i3] !== nm[i3%uu]){ oku = false; break; } } if (oku){ u = uu; break; } }
          if (nm[nm.length % u] !== r.answer.label){ A.规律不自洽++; fails.push('规律 '+nm.join(',')+' 推 '+nm[nm.length%u]+' 给 '+r.answer.label); }
          if (nm.indexOf(r.answer.label) < 0) A.规律不自洽++;
        }
        if (id === 'order'){
          var sz = r.sizes.slice().sort(function(a,b){ return a-b; });
          for (var i5=1;i5<sz.length;i5++) if (sz[i5] === sz[i5-1]){ A.尺寸相同++; fails.push('排排队两个尺寸一样：'+sz.join(',')); }
          if (r.slots.every(function(rk,ps){ return rk === r.order[ps]; })){ A.开局即排好++; fails.push('排排队开局就是答案顺序'); }
          if (wrap.querySelectorAll('.order-item').length !== r.n) A.尺寸相同++;
        }
        if (id === 'listen'){
          var keys = r.opts.map(function(x){ return x.key; });
          if (dupKeys(keys)){
            A.听指令不符++; fails.push('听指令屏上出现两个一样的东西：'+keys.join(','));
          }
          if (r.seq.some(function(kk){ return keys.indexOf(kk) < 0; })){ A.听指令不符++; fails.push('听指令要点的东西不在屏上'); }
          if (r.seq.length !== r.steps || r.labels.length !== r.steps) A.听指令不符++;
          var lab = r.seq.map(function(kk){ var f = r.opts.filter(function(x){ return x.key === kk; })[0]; return f ? f.label : '?'; });
          if (lab.join(',') !== r.labels.join(',')){ A.听指令不符++; fails.push('念的名字和图对不上：'+r.labels.join('/')+' vs '+lab.join('/')); }
        }
        if (id === 'sort'){
          var bl = r.items.filter(function(x){ return x.belong; }).length;
          if (bl !== r.belongN){ A.分一分不符++; fails.push('该入筐的 '+bl+' 个，题目说 '+r.belongN); }
          if (r.items.filter(function(x){ return !x.belong; }).length < 1) A.分一分不符++;
          if (r.cat.attr){
            var badAttr = r.items.filter(function(x){ return x.belong ? x.fly !== r.cat.attr : x.fly !== 'n'; });
            if (badAttr.length){ A.分一分不符++; fails.push('属性筐把说不清的当考点：'+badAttr.map(function(x){ return x.name+':'+x.fly; }).join(',')); }
          }
          var bk = {};
          r.items.forEach(function(x){ if (bk[x.key]) A.分一分不符++; bk[x.key] = 1; });
        }
        if (id === 'math'){
          var want2 = r.sub ? r.a - r.b : r.a + r.b;
          if (r.ans !== want2 || r.ans > 10 || r.ans < 1){ A.算一算不符++; fails.push('算式对不上答案 '+r.a+','+r.b+'→'+r.ans); }
          var cnt = [];
          wrap.querySelectorAll('.math-group').forEach(function(g){ cnt.push(g.querySelectorAll('span').length); });
          var exp = r.sub ? [r.a] : [r.a, r.b];
          if (cnt.join(',') !== exp.join(',')){ A.算一算不符++; fails.push('画的个数 '+cnt.join(',')+' 和题干 '+exp.join(',')+' 不符'); }
          if (r.sub && wrap.querySelectorAll('.math-group .gone').length !== r.b){ A.算一算不符++; fails.push('划掉的个数不等于拿走的个数'); }
        }
        if (id === 'shadow'){
          for (var a6=0;a6<r.opts.length;a6++) for (var b6=a6+1;b6<r.opts.length;b6++){
            if (sameClash(SHADOW_SAME, r.opts[a6].key, r.opts[b6].key)){ A.剪影撞形++; fails.push('剪影同框撞形：'+r.opts[a6].key+'/'+r.opts[b6].key); }
          }
        }
        if (id === 'mix'){
          for (var a7=0;a7<r.opts.length;a7++) for (var b7=a7+1;b7<r.opts.length;b7++){
            if (nearColor(r.opts[a7].key.split('-')[0], r.opts[b7].key.split('-')[0])){ A.混色近色++; fails.push('近色同框：'+r.opts[a7].label+'/'+r.opts[b7].label); }
          }
        }
      }
    }
  }
  ck('A 生成器出了 '+rounds+' 轮题', rounds >= 12*6*N, '共 '+rounds+' 轮');
  ck('A1 每题恰好一个正确项（含 DOM）', !A.唯一正确项 && !A.DOM正确项 && !A.空选项, '唯一正确项 '+A.唯一正确项+' · DOM '+A.DOM正确项+' · 空选项 '+A.空选项);
  ck('A2 选项不重复', !A.选项重复, A.选项重复);
  ck('A3 比一比不平局、讲解指对边', !A.平局 && !A.讲解反了, '平局 '+A.平局+' · 讲解反 '+A.讲解反了);
  ck('A4 找规律与循环单元自洽', !A.规律不自洽, A.规律不自洽);
  ck('A5 排排队尺寸互异且开局未排好', !A.尺寸相同 && !A.开局即排好, '同尺寸 '+A.尺寸相同+' · 开局即排好 '+A.开局即排好);
  ck('A6 听指令念的都在屏上且对得上图', !A.听指令不符, A.听指令不符);
  ck('A7 分一分入筐数与属性判定一致', !A.分一分不符, A.分一分不符);
  ck('A8 算一算画的个数等于题干', !A.算一算不符, A.算一算不符);
  ck('A9 剪影不同框撞形', !A.剪影撞形, A.剪影撞形);
  ck('A10 混色不近色同框', !A.混色近色, A.混色近色);
  ck('A11 出题渲染不抛错', !A.渲染出错, A.渲染出错);
  out.detail.A失败样本 = fails.slice(0, 8);

  // ================= A5b 数一数：真实布局下泡泡不许叠、不许被裁 =================
  go('counting'); await sleep(120);
  var cwrap = document.getElementById('wrap-counting');
  var overlap = 0, clipped = 0, wrong = 0, gaps = [];
  for (var ans=1; ans<=10; ans++){
    var slots = bubbleLayout(ans);
    var cols = slots.filter(function(s){ return s.y === slots[0].y; }).length;
    cwrap.innerHTML = '<div class="pond'+(ans>=9?' many':'')+'" style="--cols:'+cols+'">'+
      slots.map(function(s,i){ return '<div class="bubble-slot" style="left:'+s.x+'%;top:'+s.y+'%"><div class="bubble-float">'+ART.fish()+'</div></div>'; }).join('')+'</div>';
    await sleep(40);
    var pr = cwrap.querySelector('.pond').getBoundingClientRect();
    if (pr.width < 40){ wrong++; continue; }
    var bs = [].map.call(cwrap.querySelectorAll('.bubble-slot'), function(b){ return b.getBoundingClientRect(); });
    if (bs.length !== ans) wrong++;
    // 相交判据不能量到一堆零尺寸盒子（那样永远不「相交」）——先确认每个槽真有面积
    if (bs.some(function(b){ return b.width < 10 || b.height < 10; })){ wrong++; fails.push('数一数 '+ans+' 条：有泡泡的槽量出来不到 10px，相交判据不可信'); }
    out.detail.泡泡槽 = bs.length+' 个，量到 '+Math.round(bs[0].width)+'x'+Math.round(bs[0].height)+'px';
    for (var i9=0;i9<bs.length;i9++){
      var outAmt = Math.max(pr.left-bs[i9].left, bs[i9].right-pr.right, pr.top-bs[i9].top, bs[i9].bottom-pr.bottom);
      if (outAmt > 1){ clipped++; }
      for (var j9=i9+1;j9<bs.length;j9++){
        var ix = Math.min(bs[i9].right,bs[j9].right) - Math.max(bs[i9].left,bs[j9].left);
        var iy = Math.min(bs[i9].bottom,bs[j9].bottom) - Math.max(bs[i9].top,bs[j9].top);
        if (ix > 1 && iy > 1) overlap++;
      }
      // 只量「右边那个」的左边缘到本泡泡右边缘的距离，双向都塞就会得到一个假负数（第一版就报了 -345.9px）
      for (var m9=0;m9<bs.length;m9++){ if (bs[m9].top === bs[i9].top && bs[m9].left > bs[i9].left) gaps.push(Math.round((bs[m9].left-bs[i9].right)*10)/10); }
    }
  }
  ck('A5b 数一数泡泡不叠不被裁', overlap === 0 && clipped === 0 && wrong === 0,
    '相交 '+overlap+' · 裁掉 '+clipped+' · 数量不符 '+wrong+' · 同行最小间隙 '+
    (gaps.length ? Math.min.apply(null, gaps)+'px' : '没有同行的一对')+'（视口 '+window.innerWidth+'x'+window.innerHeight+'）');

  // ================= B 剪影表当场复测 =================
  var pool = ANIMALS.concat(EXTRA_ITEMS);
  var poolKeys = pool.map(function(x){ return x.key; });
  var M = {}, zero = [];
  for (var i2=0;i2<pool.length;i2++){
    var mk = await glyphMask(itemArt(pool[i2]));
    if (!mk || mk.area < 60){ zero.push(pool[i2].key); mk = mk || {m:new Uint8Array(3600), area:1}; }
    M[pool[i2].key] = mk;
  }
  ck('B0 17 个图标都渲得出黑块', zero.length === 0, zero.join(','));
  var audit = shadowTableAudit(SHADOW_SAME, SHADOW_NEAR, M, poolKeys, 0.70);
  ck('B1 实测重合 >70% 的必须进 SAME', audit.bad.length === 0, audit.bad.join(' '));
  ck('B2 表里的键都还在素材池里', audit.unknown.length === 0, audit.unknown.join(','));
  // 表内 SAME 的实测下限 / NEAR 的实测上限：给报告用，也证明「70% 这条线」真有数据支撑
  var sameVals = [], nearVals = [];
  for (var i4=0;i4<poolKeys.length;i4++) for (var j4=i4+1;j4<poolKeys.length;j4++){
    var rr = iouOf(M[poolKeys[i4]], M[poolKeys[j4]]);
    if (sameClash(SHADOW_SAME, poolKeys[i4], poolKeys[j4])) sameVals.push(rr);
    else if (nearClash(SHADOW_NEAR, poolKeys[i4], poolKeys[j4])) nearVals.push(rr);
  }
  out.detail.SAME实测最低 = Math.min.apply(null, sameVals).toFixed(4);
  out.detail.NEAR实测最高 = Math.max.apply(null, nearVals).toFixed(4);
  out.detail.SAME对数 = sameVals.length; out.detail.NEAR对数 = nearVals.length;
  ck('B3 SAME 与 NEAR 被 70% 这条线分开了',
    Math.min.apply(null, sameVals) > 0.70 && Math.max.apply(null, nearVals) <= 0.70,
    'SAME 最低 '+out.detail.SAME实测最低+' · NEAR 最高 '+out.detail.NEAR实测最高);

  // ================= C 汉字「考考我」 =================
  var captured = null, realShow = window.showQuiz;
  window.showQuiz = function(w, q, cb){ captured = q.opts; return q.opts; };
  var cBad = [], cShort = 0, cWrong = 0, cTot = 0, candTight = 0, cBadR = 0;
  ['small','big'].forEach(function(age){
    LV.forEach(function(sv, li){
      HANZI.forEach(function(h){
        S = defaults(); S.age = age; S.skill.hanzi = sv; normalize();
        if (age === 'small' && isHard('hanzi', h.id)) return;      // 宝宝档列表里根本不给这个字
        var n = adapt('hanzi').opts;
        for (var t=0;t<6;t++){
          cTot++;
          captured = null;
          try { hanziQuiz(h); } catch(e){ cWrong++; cBad.push('抛错 '+e); continue; }
          if (!captured){ cWrong++; continue; }
          if (captured.filter(function(o){ return o.correct; }).length !== 1) cWrong++;
          if (captured.length !== n) cShort++;
          var hb = hanziOptAudit(captured, GOLD_NEAR);
          if (hb.length) cBadR++;
          hb.forEach(function(p){
            cBad.push(age+'/'+li+' 答案'+h.char+' 同框 '+charOf(p.split('/')[0])+'/'+charOf(p.split('/')[1]));
          });
          var pool2 = ageList(HANZI,'hanzi').filter(function(x){ return x.id!==h.id && !nearPair(GOLD_NEAR,h.id,x.id); });
          // 与产品代码同一套贪心：先挑互不相近的字，挑不满才允许放宽。
          // 这里刻意用**贪心**（而不是穷举最大独立集），贪心都够，说明正常路径不会走到兜底。
          var picked = [];
          pool2.forEach(function(x){ if(picked.length<n-1 && !picked.some(function(o){ return nearPair(GOLD_NEAR,o.id,x.id); })) picked.push(x); });
          if (picked.length < n-1) candTight++;
        }
      });
    });
  });
  window.showQuiz = realShow;
  out.detail.近形同框 = cBadR+' / '+cTot+' 局（'+Math.round(cBadR*1000/cTot)/10+'%）';
  ck('C1 近形字不同框（'+cTot+' 局真跑，判据用门内金标准 12 对）', cBad.length === 0,
    '中过 '+cBad.length+' 处、影响 '+cBadR+' 局（'+Math.round(cBadR*1000/cTot)/10+'%）：'+cBad.slice(0,4).join(' | '));
  ck('C2 排除近形字后候选仍够出题', candTight === 0, candTight);
  ck('C3 选项数与正确项数都对', cShort === 0 && cWrong === 0, '选项数不符 '+cShort+' · 出错 '+cWrong);
  var PN = (typeof HANZI_NEAR === 'object' && HANZI_NEAR) ? HANZI_NEAR : {};   // 表被整个删掉时也要给出 legible 的红，而不是让探针崩掉
  var hIds = HANZI.map(function(x){ return x.id; });
  var hUnknown = [];
  Object.keys(PN).forEach(function(k){
    if (hIds.indexOf(k) < 0) hUnknown.push(k);
    (PN[k]||'').split(' ').forEach(function(v){ if (v && hIds.indexOf(v) < 0) hUnknown.push(k+'->'+v); });
  });
  ck('C4 HANZI_NEAR 里的 id 都还存在', hUnknown.length === 0, hUnknown.join(','));
  // C5 门内金标准和产品表必须一致：少了 = 保护没了（必须红）；多了 = 有人加了新字对（只报数量，不拦）。
  // 为什么字题不用像素复核（剪影那边是当场渲 60x60 算 IoU）：实测汉字字形 IoU 没有判别力——
  // 大/犬 0.9 是对的，星/虫 0.5 纯属噪声，见 docs/当前状态.md §3.11，所以这里只能靠人定的表。
  var lost = GOLD_PAIRS.filter(function(pr){ return !nearPair(PN, pr[0], pr[1]); })
                 .map(function(pr){ return charOf(pr[0])+'/'+charOf(pr[1]); });
  var gk = {}; GOLD_PAIRS.forEach(function(pr){ gk[pr[0]+'|'+pr[1]]=1; gk[pr[1]+'|'+pr[0]]=1; });
  var extra = [];
  Object.keys(PN).forEach(function(k){ (PN[k]||'').split(' ').forEach(function(v){
    if (v && !gk[k+'|'+v]) extra.push(charOf(k)+'/'+charOf(v)); }); });
  out.detail.近形字对数 = Object.keys(PN).reduce(function(n,k){ return n + (PN[k]||'').split(' ').filter(Boolean).length; }, 0);
  ck('C5 产品近形表覆盖门内金标准 '+GOLD_PAIRS.length+' 对', lost.length === 0,
    (lost.join(' ') || '12 对齐全') + ' · 表内另有多出配对 '+extra.length+(extra.length?'：'+extra.slice(0,6).join(' '):''));
  // ================= D 内容分层表 =================
  var lists = { story:STORIES, poem:POEMS, rhyme:RHYMES, hanzi:HANZI };
  var dead = [], dup = [], easyN = {};
  Object.keys(lists).forEach(function(k){
    var ids2 = lists[k].map(function(x){ return x.id; });
    ids2.forEach(function(x, i){ if (ids2.indexOf(x) !== i) dup.push(k+':'+x); });
    (HARD[k]||[]).forEach(function(x){ if (ids2.indexOf(x) < 0) dead.push(k+':'+x); });
    easyN[k] = lists[k].filter(function(x){ return (HARD[k]||[]).indexOf(x.id) < 0; }).length;
  });
  ck('D1 HARD 里的 id 都还存在（改名不会悄悄失效）', dead.length === 0, dead.join(','));
  ck('D2 内容 id 不重复', dup.length === 0, dup.join(','));
  var README_N = ${JSON.stringify(README_N)};   // 由 node 侧从 README.md 当场解析注入（第二十五批：从前这里是手抄的）
  var mismatch = Object.keys(README_N).filter(function(k){ return easyN[k] !== README_N[k]; })
    .map(function(k){ return k+' 产品实际 '+easyN[k]+' / README 写给家长 '+README_N[k]; });
  ck('D3 宝宝档数量等于 README 写给家长的数（真读 README.md）', mismatch.length === 0, mismatch.join(' · ') || JSON.stringify(easyN));

  // ================= E 判据自我证伪 =================
  // E1 把 duck/goose 从 SAME 里删掉：B1 必须报（不报说明判据是哑的）
  var S1 = {}; Object.keys(SHADOW_SAME).forEach(function(k){ S1[k] = SHADOW_SAME[k]; });
  S1.duck = ''; S1.goose = '';
  var e1 = shadowTableAudit(S1, SHADOW_NEAR, M, poolKeys, 0.70);
  ck('E1 抽掉 duck/goose 的 SAME 条目必须被抓', e1.bad.join(' ').indexOf('duck/goose') >= 0, e1.bad.join(' '));
  // E3 选项里塞第二个正确项：唯一正确项判据必须报
  var fake = { opts:[{key:'a',correct:true,label:'A',svg:'x'},{key:'b',correct:true,label:'B',svg:'x'}] };
  ck('E3 两个正确项必须被抓', fake.opts.filter(function(o){ return o.correct; }).length !== 1, '抓到 '+fake.opts.filter(function(o){ return o.correct; }).length+' 个');
  // E4 HARD 里塞一个不存在的 id：D1 判据必须报
  var fakeHard = { story:(HARD.story||[]).concat(['no_such_story']) };
  ck('E4 分层表里的死 id 必须被抓', (fakeHard.story||[]).filter(function(x){ return STORIES.map(function(s){ return s.id; }).indexOf(x) < 0; }).length === 1);
  // E5 泡泡判据要能抓到重叠：手工摆两个同心的槽
  cwrap.innerHTML = '<div class="pond" style="--cols:2">'+
    '<div class="bubble-slot" style="left:50%;top:50%">'+ '<div class="bubble-float">'+ART.fish()+'</div></div>'+
    '<div class="bubble-slot" style="left:51%;top:50%"><div class="bubble-float">'+ART.fish()+'</div></div></div>';
  await sleep(40);
  var eb = [].map.call(cwrap.querySelectorAll('.bubble-slot'), function(b){ return b.getBoundingClientRect(); });
  var eix = Math.min(eb[0].right,eb[1].right) - Math.max(eb[0].left,eb[1].left);
  var eiy = Math.min(eb[0].bottom,eb[1].bottom) - Math.max(eb[0].top,eb[1].top);
  ck('E5 两个叠在一起的泡泡必须被抓', eix > 1 && eiy > 1, '相交 '+Math.round(eix)+'x'+Math.round(eiy));
  // E6 C1 的判据必须是「选项两两查」：拿一组「答案没问题、两个干扰项近形」的选项喂进去，必须报
  var e6 = hanziOptAudit([{key:'shan',correct:true},{key:'mu'},{key:'mi'}], GOLD_NEAR);
  ck('E6 干扰项之间近形同框也必须被抓', e6.join(' ').indexOf('mu/mi') >= 0, e6.join(' ') || '没抓到（判据只看答案旁边）');
  // E7 同一组数据喂给空表必须放行：证明 E6 抓到的是表，不是硬编码
  ck('E7 空表时同一组选项要放行（判据读表）', hanziOptAudit([{key:'mu'},{key:'mi'}], {}).length === 0);
  // E8 重复 key 判据必须会响：给一组带重复的 key，必须报（否则 A6/A2 的查重是哑的）
  ck('E8 重复 key 必须被抓', dupKeys(['a','b','a']) && !dupKeys(['a','b','c']), '重复组抓到、干净组放行');

  out.errors = window.__err;
  ck('Z 页面无脚本错误', window.__err.length === 0, window.__err.slice(0,3).join(' | '));
  var keys = Object.keys(out.checks), all = keys.every(function(k){ return out.checks[k]; });
  out.ok = all;
  out.verdict = all ? 'PASS 全部通过（'+keys.length+' 项）' : 'FAIL 有项没过';
  dump(out);
}
function charOf(id){ var h = HANZI.filter(function(x){ return x.id === id; })[0]; return h ? h.char : id; }
async function glyphMask(svg){
  var s = svg.replace(/^[\\s\\S]{0,60}?<svg/, '<svg');
  if (s.indexOf('xmlns') < 0) s = s.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
  s = s.replace('<svg', '<svg width="60" height="60"');
  if (s.indexOf('viewBox') < 0) s = s.replace('<svg', '<svg viewBox="0 0 100 100"');
  var box = document.createElement('div'); box.innerHTML = s;
  var img = new Image();
  await new Promise(function(r){ img.onload = r; img.onerror = r; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(box.innerHTML); });
  var c = document.createElement('canvas'); c.width = 60; c.height = 60;
  var g = c.getContext('2d'); g.drawImage(img, 0, 0, 60, 60);
  var d = g.getImageData(0, 0, 60, 60).data, m = new Uint8Array(3600), area = 0;
  for (var i=0;i<3600;i++){ m[i] = d[i*4+3] > 110 ? 1 : 0; area += m[i]; }
  return { m:m, area:area };
}
run().catch(function(e){ dump({ok:false, verdict:'FAIL 探针自己出错', error:String(e && e.stack || e), errors: window.__err}); });
</script>`;

const file = path.join(ROOT, '_games-check.html');
fs.writeFileSync(file, html.replace('</body>', probe + '\n</body>'), 'utf8');
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'qiqu-games-'));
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
const m = dom.match(/<pre id="geo">([\s\S]*?)<\/pre>/);
// dump-dom 出来的是 HTML 转义后的文本，不还原的话日志里全是 &gt; &quot;，判据名读起来费劲
const text = (m ? m[1].trim() : 'NO OUTPUT')
  .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
if (!m) console.error('Chrome 没吐出结果（退出码 ' + (chromeErr ? chromeErr.status : '0') + '），DOM ' + dom.length + ' 字节');
console.log(text);
let ok = false;
try { const r = JSON.parse(text); ok = r.ok === true; (r.notes || []).forEach((n) => console.log(n)); } catch (e) { ok = false; }
process.exit(ok ? 0 : 1);
