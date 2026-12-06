// 用法：node tools/_math-check.mjs —— 新增游戏「算一算」的行为验证
// 规矩同 _sort-check：临时 html 落在仓库根（js/… 相对路径才不 404）、走产品真实入口、
// 判据写死在这里、退出码不经过管道
import fs from 'fs';
import path from 'path';
import {execFileSync} from 'child_process';
const ROOT = path.join(import.meta.dirname, '..');
const CHROME = (process.env.CHROME_BIN || (typeof process.getBuiltinModule === "function" ? ["C:/Program Files/Google/Chrome/Application/chrome.exe","C:/Program Files (x86)/Google/Chrome/Application/chrome.exe","/usr/bin/chromium-browser","/usr/bin/chromium","/usr/bin/google-chrome","/snap/bin/chromium","/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((p) => process.getBuiltinModule("fs").existsSync(p)) : "chrome") || "chrome");
const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

const js = `
const out = [];
const say = (...a) => out.push(a.join(' '));
const sleep = ms => new Promise(r=>setTimeout(r,ms));
// 页面里的未捕获异常不会冒到探针的 try 里（点击回调是另一段栈），必须自己接住：
// 「答对拿星但再也不换题」这种真 bug，只有这条判据抓得到
const errs = [];
window.onerror = (m, s, l, c) => { errs.push(m + ' @' + l + ':' + c); };
const waitUntil = async (fn, ms) => { const t0=Date.now(); while(Date.now()-t0<ms){ if(fn()) return Date.now()-t0; await sleep(120); } return -1; };
const W = () => document.querySelector('#wrap-math');
const optBtns = () => Array.from(W().querySelectorAll('.math-opt'));
const groups = () => Array.from(W().querySelectorAll('.math-group'));
const acct = () => ({st:S.stars, c:S.today.correct, sc:S.today.per.math.correct, sd:S.today.per.math.done, cp:S.today.completions});
// 从「画面上真正摆了几个」反推答案，不信 Round.data 自己写的数——算错题就是教坏孩子
function readBoard(){
  const gs = groups();
  const n1 = gs[0] ? gs[0].querySelectorAll('span').length : -1;
  const n2 = gs[1] ? gs[1].querySelectorAll('span').length : -1;
  const gone = W().querySelectorAll('.math-group span.gone').length;
  const ops = Array.from(W().querySelectorAll('.math-op')).map(o=>o.textContent);
  const right = optBtns().filter(b=>b.dataset.correct==='1');
  return {n1, n2, gone, ops, ansNum: right.length===1 ? +right[0].querySelector('b').textContent : -1,
          nums: optBtns().map(b=>+b.querySelector('b').textContent)};
}
let save0, now0, keepSkill, keepLearned, keepToday, keepAge;
(async function(){
try{
  save0 = save; now0 = saveNow; keepSkill = JSON.parse(JSON.stringify(S.skill));
  keepLearned = JSON.parse(JSON.stringify(S.learned)); keepToday = JSON.parse(JSON.stringify(S.today)); keepAge = S.age;
  save = ()=>{}; saveNow = ()=>{};
  S.sound = false;

  // ===== M1/M2/M3 出题：画面数得出来的答案，必须就是唯一正确项；范围按档位收紧
  let bad = [], kinds = {add:0, sub:0}, maxSeen = {};
  for(const [age, lv] of [['small',0],['small',2],['big',0],['big',1],['big',2]]){
    S.age = age; S.skill.math = lv===0 ? 0 : lv===2 ? .95 : .5;
    const key = age+'-lv'+lv; maxSeen[key] = 0;
    for(let k=0;k<40;k++){
      go('home'); renderHome(); enterGame('math');
      const r = Round.data, b = readBoard();
      const want = r.sub ? r.a - r.b : r.a + r.b;
      if(want !== r.ans) bad.push(key+' 题干自相矛盾 '+r.a+(r.sub?'-':'+')+r.b+'!='+r.ans);
      if(r.sub){
        kinds.sub++;
        if(age==='small') bad.push('宝宝档出了减法');
        if(lv<1) bad.push('lv'+lv+' 就出减法');
        if(b.n1!==r.a) bad.push(key+' 画面摆 '+b.n1+' 个，题干写 '+r.a+' 个');
        if(b.gone!==r.b) bad.push(key+' 画面划掉 '+b.gone+' 个，题干拿走 '+r.b+' 个');
        if(b.ops.join('')!=='=') bad.push(key+' 减法题中间不是等号：'+b.ops.join(''));
      }else{
        kinds.add++;
        if(b.n1!==r.a || b.n2!==r.b) bad.push(key+' 画面两组 '+b.n1+'/'+b.n2+'，题干 '+r.a+'/'+r.b);
        if(b.ops.join('')!=='+=') bad.push(key+' 加法题符号不是 + =：'+b.ops.join(''));
      }
      if(b.ansNum!==want) bad.push(key+' 正确项标的是 '+b.ansNum+'，画面数出来是 '+want);
      if(b.nums.length!==adapt('math').opts) bad.push(key+' 选项 '+b.nums.length+' 个，自适应要 '+adapt('math').opts);
      if(new Set(b.nums).size!==b.nums.length) bad.push(key+' 选项数字重复：'+b.nums.join(','));
      if(b.nums.some(v=>v<1||v>10)) bad.push(key+' 选项越界：'+b.nums.join(','));
      if(optBtns().filter(x=>x.dataset.correct==='1').length!==1) bad.push(key+' 正确项不是恰好 1 个');
      if(want>10) bad.push(key+' 答案 '+want+' 超 10');
      maxSeen[key] = Math.max(maxSeen[key], want);
      if(!r.prompt || !r.speak) bad.push(key+' 题干或念白空');
    }
  }
  say('M1 出题 5 档 x40 局  问题=' + (bad.length?bad.slice(0,6).join('/'):'0') + ' 加法'+kinds.add+'题 减法'+kinds.sub+'题');
  say('M3 档位上限  ' + Object.keys(maxSeen).map(k=>k+' 最大答案='+maxSeen[k]).join(' ') +
      '（宝宝档应<=3、大档 lv0 应<=5、lv2 应<=8）');

  // ===== M2b 念白：进引擎的句子不许留阿拉伯数字，减法题不许念成「一共」
  let dirty = [], wrongWord = [];
  const sp0 = speak;
  for(const [age, sub] of [['big',true],['big',false],['small',false]]){
    S.age=age; S.skill.math = sub ? .95 : 0;
    for(let k=0;k<30 && !(Round.data && Round.data.sub===sub);k++){ go('home'); renderHome(); enterGame('math'); }
    speak = t=>{ const got = cnText(t); if(/[0-9]/.test(got)) dirty.push(got);
      if(Round.data.sub && /一共/.test(got)) wrongWord.push(got);
      if(!Round.data.sub && /还剩/.test(got)) wrongWord.push(got); };
    speak(Round.data.speak);
  }
  speak = sp0;
  say('M2b 念白  带数字的=' + (dirty.length?dirty.slice(0,2).join('/'):'0') + ' 加减说反=' + (wrongWord.length?wrongWord.slice(0,2).join('/'):'0'));

  // ===== M4 答对：只入账一次，念完换题，不许重复算
  S.age='big'; S.sound=false; go('home'); renderHome(); enterGame('math');
  const a0 = acct();
  optBtns().find(b=>b.dataset.correct==='1').click();
  const aMid = acct();
  const changed = await waitUntil(()=>W().querySelector('.math-opt') && readBoard().ansNum!==Round.data.ans || Round.i!==0, 12000);
  const a1 = acct();
  say('M4 答对  星星+'+(aMid.st-a0.st)+' 答题+'+(aMid.c-a0.c)+' 本游戏+'+(aMid.sc-a0.sc)+
      ' 换题等了='+changed+'ms 换题后又加(星星/答题/本游戏)='+(a1.st-aMid.st)+'/'+(a1.c-aMid.c)+'/'+(a1.sc-aMid.sc)+
      ' 掌握度='+S.skill.math.toFixed(2));

  // ===== M5 答错：不许入账，连错两次要给提示，还能接着做
  go('home'); renderHome(); enterGame('math');
  const e0 = acct();
  const wrongBtn = optBtns().find(b=>b.dataset.correct!=='1');
  wrongBtn.click();
  const lockedAfterWrong = Round.locked;
  const w2 = optBtns().find(b=>b.dataset.correct!=='1' && b.dataset.key!==wrongBtn.dataset.key) || wrongBtn;
  w2.click();
  const hinted = !!W().querySelector('.math-opt.hint');
  const e1 = acct();
  optBtns().find(b=>b.dataset.correct==='1').click();
  const e2 = acct();
  say('M5 答错  答错后锁定='+lockedAfterWrong+'(应false) 星星+'+(e1.st-e0.st)+' 答题+'+(e1.c-e0.c)+
      ' 连错两次给了提示='+hinted+' 之后答对星星+'+(e2.st-e1.st));

  // ===== M6 一局打完：只有最后一题算「完成」，完成数 +1 且庆祝屏出来
  go('home'); renderHome(); enterGame('math');
  const total = Round.total, f0 = acct();
  let rounds = 0;
  while(Round.game==='math' && rounds<total+3 && S.today.completions===f0.cp){
    const btn = W().querySelector('.math-opt[data-correct="1"]');
    if(btn){ btn.click(); rounds++; }
    const ok = await waitUntil(()=>Round.locked===false || S.today.completions>f0.cp, 12000);
    if(ok<0) break;
    if(S.today.completions>f0.cp) break;
  }
  const f1 = acct();
  const celebrate = !!document.querySelector('.celebrate, #celebrate, .pop-card');
  await sleep(400);
  say('M6 一局  局数='+total+' 实际做了='+rounds+' 题 完成数+'+(f1.cp-f0.cp)+' 本游戏完成+'+(f1.sd-f0.sd)+
      ' 星星+'+(f1.st-f0.st)+' 结算标记='+(Round.game||'已离开'));

  // ===== M7 休息屏打断：答对锁屏那一下弹休息，解锁后必须补出下一题
  // 前置要铺干净：上一局打完的庆祝屏还压在上面时，showRest 会把 restCeleb 记成真，
  // resumeAfterRest 只补庆祝不补题——那是 M6 的残留，不是产品问题，先按真的「继续」按钮收掉
  if(document.querySelector('#celebrate').classList.contains('show')) document.querySelector('#replayBtn').click();
  await sleep(200);
  go('home'); renderHome(); enterGame('math');
  const celebUp = document.querySelector('#celebrate').classList.contains('show');
  const beforeI = Round.i;
  W().querySelector('.math-opt[data-correct="1"]').click();
  const m0 = acct();   // 账在点完这一下之后就结清了，后面再涨才算重复入账
  showRest();
  const restOn = document.querySelector('.screen.active').dataset.screen;
  hideRest(); resumeAfterRest();
  const wentNext = await waitUntil(()=>Round.i>beforeI || Round.game!=='math', 12000);
  const stillPlayable = !!W().querySelector('.math-opt');
  const m1 = acct();
  say('M7 休息打断  进屏时庆祝屏还压着='+celebUp+' 弹屏时所在='+restOn+' 解锁后换题等了='+wentNext+'ms 屏上还有选项='+stillPlayable+
      ' 锁定残留='+Round.locked+' 补题后星星/答题多算='+(m1.st-m0.st)+'/'+(m1.c-m0.c));

  // ===== M8 首页卡片与家长中心：新游戏要露得出、点得进、算得进统计
  // 顺带扫全仓：每个 data-screen 都得在 TITLES 里有名字——漏一个，庆祝屏就念「undefined 完成了…」
  S.age='big'; go('home'); renderHome();
  const card = document.querySelector('#gameGrid [data-game="math"]');
  const cardTxt = card ? card.textContent.replace(/\\s+/g,'').slice(0,12) : '无';
  const noTitle = Array.prototype.map.call(document.querySelectorAll('[data-screen]'), s=>s.dataset.screen)
    .filter(id=>!TITLES[id]);
  // 卡片挂在 #gameGrid（不是 #wrap-home）：锚错容器会把「找不到」当成缺陷报出来
  const noCard = GAME_IDS.filter(id=>!document.querySelector('#gameGrid [data-game="'+id+'"]')).map(id=>id);
  let openedErr = '';
  try{ go('math'); }catch(e){ openedErr = e.message; }
  go('parent'); renderParent();
  const rows = Array.from(document.querySelectorAll('#wrap-parent .chart-row .cl')).map(n=>n.textContent);
  say('M8 入口  首页卡片='+cardTxt+' 进屏抛错='+(openedErr||'无')+' 家长列出算一算='+(rows.indexOf('算一算')>=0)+
      ' 家长行数='+rows.length+' GAME_IDS 含 math='+(GAME_IDS.indexOf('math')>=0)+
      ' 没名字的屏='+(noTitle.join(',')||'0')+' 首页缺卡='+(noCard.join(',')||'0'));

  // ===== M8b 结算文案：算一算打完一整局，庆祝屏不许出现 undefined
  const cp0 = S.today.completions;
  go('home'); renderHome(); enterGame('math');
  if(document.querySelector('#celebrate').classList.contains('show')) document.querySelector('#replayBtn').click();
  await sleep(150);
  for(let k=0;k<12;k++){
    const btn = W().querySelector('.math-opt[data-correct="1"]');
    if(!btn) break;
    btn.click();
    const ok = await waitUntil(()=>S.today.completions>cp0 || Round.locked===false, 12000);
    if(ok<0) break;
    if(S.today.completions>cp0) break;
  }
  await sleep(300);
  const cTxt = ((document.querySelector('#celebrateSub')||{}).textContent||'').replace(/\\s+/g,'');
  say('M8b 结算文案  「'+cTxt+'」 带 undefined=' + (/undefined|null|NaN/.test(cTxt)));

  // ===== M9 老存档：normalize 要给 math 补上 per 栏，不能崩
  let err9 = '';
  S.today = {date:todayStr(), seconds:0, correct:0, completions:0, items:[], per:{}, picks:{}, rec:''};
  delete S.skill.math;
  try{ normalize(); }catch(e){ err9 = e.message; }
  say('M9 老存档  抛错='+(err9||'无')+' per.math='+JSON.stringify(S.today.per.math)+' skill.math='+S.skill.math);

  // ===== M10 画面几何：题面不许出屏，选项按钮不许小到按不准（竖屏 + 横屏各量一遍）
  S.age='big'; S.sound=false; go('home'); renderHome(); enterGame('math');
  const scr = document.querySelector('.screen.active');
  scr.style.animation = 'none';   // 入场动画 scale(.94) 会让矩形数字每次都不一样，先按住
  await sleep(150);
  const sr = scr.getBoundingClientRect();
  let geo = [];
  const minSide = {};
  W().querySelectorAll('.math-row *, .math-opt, .math-group').forEach(el=>{
    const q = el.className && typeof el.className==='string' ? el.className.split(' ')[0] : el.tagName;
    const b = el.getBoundingClientRect();
    if(b.width<1 && b.height<1) return;
    if(b.left < sr.left-1 || b.right > sr.right+1 || b.top < sr.top-1 || b.bottom > sr.bottom+1)
      geo.push(q+' 出屏 ['+Math.round(b.left)+','+Math.round(b.top)+','+Math.round(b.right)+','+Math.round(b.bottom)+']');
    if(el.classList.contains('math-opt')) minSide[q] = Math.min(minSide[q]||999, Math.round(Math.min(b.width,b.height)));
    if(el.classList.contains('math-group')){
      if(el.scrollWidth > el.clientWidth+1) geo.push('math-group 内容横向溢出 '+el.scrollWidth+'>'+el.clientWidth);
    }
  });
  const g0 = groups();
  const gSpan = g0[0] ? Math.round(g0[0].getBoundingClientRect().width) : 0;
  say('M10 几何  出屏/溢出=' + (geo.length?geo.slice(0,5).join(' ; '):'0') + ' 选项最小边=' +
      Object.keys(minSide).map(k=>k+':'+minSide[k]).join(',') + ' 题面盒宽='+gSpan+' 屏宽='+Math.round(sr.width));

  say('M0 整段跑完的未捕获异常  条数=' + errs.length + (errs.length ? ' 首条=' + errs[0] : '（无）'));

  // 还原这局玩出来的账，别把判据用的存档写回 localStorage
  S.skill = keepSkill; S.learned = keepLearned; S.today = keepToday; S.age = keepAge;
  go('home');
  save = save0; saveNow = now0;
}catch(e){ say('探针异常：' + e.message + ' @ ' + (e.stack||'').split('\\n')[1]); }
finally{ if(save0){ save = save0; saveNow = now0; } }
document.getElementById('geo').textContent = out.join('\\n');
})();
`;

const file = path.join(ROOT, '_mathcheck.tmp.html');
fs.writeFileSync(file, src.replace('</body>', '<pre id="geo">…</pre>\n<script>' + js + '<\/script>\n</body>'), 'utf8');
const dom = execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--allow-file-access-from-files',
  '--autoplay-policy=no-user-gesture-required', '--virtual-time-budget=400000', '--window-size=500,800',
  '--dump-dom', 'file:///' + file.replace(/\\/g, '/')], {maxBuffer: 1e8}).toString();
const m = dom.match(/<pre id="geo"[^>]*>([\s\S]*?)<\/pre>/);
console.log(m ? m[1].replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"') : 'UNKNOWN：探针没输出（页面可能崩了）');
fs.unlinkSync(file);
