// 奇趣乐园 · ui.js —— 由 index.html 单文件按模块拆出，加载顺序见 index.html 底部的 script 标签
/* ================= 通用 UI ================= */
let current = 'start';
let timers = [];
// 列表页的滚动位置：点进详情后详情内容短，浏览器会把同一个 .screen 的 scrollTop 夹回 0，
// 回来时就又站在 64 个故事的最上面。进详情前记一份，列表重画完接上；从首页重新进来不算
const listRestore = {story:-1, poem:-1, rhyme:-1, hanzi:-1};
function saveListScroll(kind){
  const el = document.querySelector('.screen[data-screen="'+kind+'"]');
  if(el && el.scrollTop>0) listRestore[kind] = el.scrollTop;
}
function restoreListScroll(kind){
  const v = listRestore[kind];
  listRestore[kind] = -1;
  const el = document.querySelector('.screen[data-screen="'+kind+'"]');
  if(!el) return;
  void el.scrollHeight;   // 先让新列表排好版，否则 scrollTop 会被还没更新的高度夹回 0
  el.scrollTop = v>0 ? v : 0;   // 没有可接的位置（从首页新进、换筛选）就从顶部开始
}
function later(fn,ms){ const t=setTimeout(fn,ms); timers.push(t); return t; }
// 掐表要连「等这一句念完」的那份登记一起摘掉：休息屏 clearTimers 之后 run 还活着的话，
// 迟到的 onend 会替旧那一题多推一次（和第四十二批那条「残留登记多推一题」同一形状）
function clearTimers(){ timers.forEach(clearTimeout); timers=[]; dropWait(); if(typeof ttsVoid==='function') ttsVoid(); }
// 「等语音念完才往下走」那一截（sayNext / finishCustom 排的下一题）登记在这儿。
// 第四十二批实测（同一道题连量两趟）：答对到下一题之间 small 档要干等 animals 8287/7039ms、
// shapes 7037/6778、colors 6281/6288、counting 7531/4773、math 4018/4022，期间连点屏幕 16~33 下
// 全无反应——孩子只会以为程序卡住了。
// 现在戳一下（不含带 data-action 的按钮）就收掉语音立刻往下走；到点自己走完也要把登记摘掉，
// 不然残留的那根会让下一题的任意一次点击多推进一题。clearTimers 里一并摘：休息屏掐表之后
// resumeAfterRest 会自己补那一题，不能让旧登记再补一次。
let waitSkip = null;
function setWait(t, fn){ waitSkip = {t:t, fn:fn}; }
function dropWait(){ waitSkip = null; }
function skipWait(){
  const w = waitSkip;
  if(!w) return false;
  waitSkip = null;
  clearTimeout(w.t);
  if(typeof hush === 'function') hush();
  w.fn();
  return true;
}
// 孩子最先戳的总是那张画：点故事/诗词/儿歌的插图要有当场回弹，不然画面像死的
function scenePop(el){
  if(!el) return;
  AudioFX.pop();
  el.classList.remove('tapped'); void el.offsetWidth; el.classList.add('tapped');
  later(()=>el.classList.remove('tapped'), 460);
}
let toastTimer = 0;
// 提示条停留时长（第三十五批）：改前不管几个字一律 1800ms，实测最长那句
// 「已换回：星星 999 · 贴纸 14 · 归档 365 天」31 字也只有 1.8 秒（≈17 字/秒，比成人朗读还快），
// 而且提示条一收就再也回不来。现在按时长随字数走：每字 TOAST_MS_PER_CHAR，
// 短句仍保留 TOAST_MS_MIN 的地板，最长不超过 TOAST_MS_MAX（不许一条提示赖在屏上挡视线）。
const TOAST_MS_MIN = 1800, TOAST_MS_PER_CHAR = 150, TOAST_MS_MAX = 4000;
function toastMs(msg){
  const len = String(msg == null ? '' : msg).length;
  return Math.min(TOAST_MS_MAX, Math.max(TOAST_MS_MIN, Math.round(len * TOAST_MS_PER_CHAR)));
}
function toast(msg){
  const s = String(msg == null ? '' : msg);
  const t = $('#toast'); t.textContent = s; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(()=>t.classList.remove('show'), toastMs(s));
}
const TITLES = {start:'奇趣乐园',home:'奇趣乐园',animals:'动物乐园',colors:'颜色派对',counting:'数字泡泡',shapes:'形状拼图',pattern:'找规律',compare:'比一比',sort:'分一分',math:'算一算',shadow:'找影子',mix:'看仔细',order:'排排队',listen:'听指令',feed:'喂一喂',puzzle:'拼一拼',music:'音乐琴键',stickers:'我的收集册',memory:'记忆翻牌',story:'故事屋',poem:'诗词堂',rhyme:'儿歌园',hanzi:'汉字岛',shop:'星星小铺',parent:'家长中心'};
const SCREENS = Array.prototype.slice.call(document.querySelectorAll('.screen'));
// 详情页的「返回」回它自己的列表，不该一路退回乐园：找一个故事要重新点两层，
// 孩子按了左上角以为能回去，结果被送回首页。列表页仍然回首页（图标是房子）。
function detailScreen(){
  if(current==='story' && !$('#wrap-story').classList.contains('is-list')) return 'story';
  if(current==='poem' && !$('#wrap-poem').classList.contains('is-list')) return 'poem';
  if(current==='rhyme' && !$('#wrap-rhyme').classList.contains('is-list')) return 'rhyme';
  if(current==='hanzi' && !$('#wrap-hanzi').classList.contains('is-list')) return 'hanzi';
  return '';
}
function paintBackBtn(){
  const d = detailScreen(), b = $('#backBtn');
  b.innerHTML = icon(d ? 'back' : 'home', 26);
  b.setAttribute('aria-label', d ? '返回列表' : '回首页');
}
function backStep(){
  const d = detailScreen();
  if(d==='story'){ renderStoryList(); return true; }
  if(d==='poem'){ renderPoemList(); return true; }
  if(d==='rhyme'){ renderRhymeList(); return true; }
  if(d==='hanzi'){ renderHanziList(); return true; }
  if(current==='home' || current==='start') return false;
  if(current==='parent'){ leaveParent(); return true; }
  go('home'); return true;
}
function go(id){
  clearTimers();
  // 飞行层的东西是贴在 app/body 上的，不属于任何一屏：定时器一掐就没人收，会盖在新页面上。
  // 拖拽的 ghost 挂在 body 上，重进喂食时只重建 #wrap-feed，碰不到它，漏一次就永久焊在屏幕上
  document.querySelectorAll('.fly-clone,.feed-ghost,.fly-star').forEach(n=>n.remove());
  // 这个槽的命是 clearTimers 上面那行掐掉的，所以置空也必须无条件跑：
  // renderStoryList/renderPoemList 第一句就是同屏 go()，只清定时器不清槽的话，
  // 残留的旧回调会在下一次休息解锁时替「另一本没读完的书」记账
  quizPending = null;
  // 从首页重新点进故事屋/诗词堂，就是重新逛：不接上次半截的滚动位置，
  // 否则孩子明明刚回到首页再进来，列表却还停在上次走到的第 20 篇
  if(id==='home'){ listRestore.story=listRestore.poem=listRestore.rhyme=listRestore.hanzi=-1; }
  // 换页就是换话题：上一屏没念完的话、正在唱的歌、跟唱的伴奏都当场停掉，
  // 否则回到首页还能听见刚才那道题在讲，孩子以为程序卡住了
  if(current!==id){
    if(current==='rhyme') stopRhyme();   // 先把播放按钮和亮词复原，再统一收声
    if(current==='music') stopAuto(true);    // 自动弹那串定时器同样会被下面掐掉，不先停按钮就停在「停止」上
    hush();
    if(current==='story'||current==='poem'||current==='rhyme'){
      Story.seq++; Story.playing=false;
      Poem.seq++; Poem.playing=false;
      Rhyme.playing=false; Rhyme.mode='';
      paintStoryBtn(); paintPoemBtn();
    }
    // 「变一变」那串演变动画也全靠定时器，中途离开就没人把 playing 放回 false，
    // 按钮会一直按不动，直到回列表重进这一篇才活
    if(current==='hanzi') Hanzi.playing=false;
  }
  current = id;
  app.dataset.screen = id;
  SCREENS.forEach(s=>s.classList.toggle('active', s.dataset.screen===id));
  $('#topTitle').textContent = TITLES[id]||'';
  $('#backBtn').style.visibility = (id==='home'||id==='start') ? 'hidden' : 'visible';
  paintBackBtn();
  // 回首页必须整块重建卡片：贴纸数、已学角标、小铺余额、今日推荐权重都在里面，
  // 只刷时间和芯片会让首页永远停在开机那一刻的快照
  if(id==='home'){ renderHome(); renderHomeTime(); }
  if(id==='parent'){ renderParent(); }
  if(id==='stickers'){ renderStickers(); }
  if(id==='shop'){ renderShop(); }
  // 弹完整首曲子的奖励是「已经做到的事」，不该因为孩子在旁白念完前跳走就吞掉；
  // 放在新屏站稳之后补发，否则庆祝面板会盖在一次换屏中间
  if(musicPending){
    const f=musicPending; musicPending=null; f();
    // 但补发就落在上面那几行渲染之后了：首页的「今日目标 x/3」、家长中心的完成数
    // 全是发奖前的旧账，孩子明明拿到第三颗星，屏幕上还写着 2。刚落地这屏重画一次
    if(id==='home'){ renderHome(); renderHomeTime(); }
    else if(id==='parent'){ renderParent(); }
    else if(id==='stickers'){ renderStickers(); }
    else if(id==='shop'){ renderShop(); }
  }
}
function updateStars(bump){
  $('#starCount').textContent = S.stars;
  if(bump){ const p=$('#starPill'); p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump'); }
}
function flyStar(fromEl, last){
  const a = app.getBoundingClientRect();
  const r1 = fromEl ? fromEl.getBoundingClientRect() : {left:a.left+a.width/2, top:a.top+a.height/2, width:0, height:0};
  const r2 = $('#starPill').getBoundingClientRect();
  const el = document.createElement('div');
  el.className='fly-star'; el.innerHTML = icon('star',34);
  el.style.left = (r1.left-a.left+r1.width/2-17)+'px';
  el.style.top = (r1.top-a.top+r1.height/2-17)+'px';
  app.appendChild(el);
  const dx = (r2.left-a.left+r2.width/2) - (r1.left-a.left+r1.width/2);
  const dy = (r2.top-a.top+r2.height/2) - (r1.top-a.top+r1.height/2);
  // 换屏/到点休息会把飞在半路的星星直接摘掉；动画的 onfinish 和下面那根保险丝
  // 不一定跟着取消，落地时得先看它还在不在——否则休息屏里还会突然「叮」一声
  const land = ()=>{ if(!el.parentNode) return; el.remove(); AudioFX.star(); if(last) updateStars(true); };
  // 动画只是彩头：锁屏、切页、旧 WebView 都可能让它不结束，星星不能靠它入账
  if(!el.animate){ land(); return; }
  const an = el.animate([
    {transform:'translate(0,0) scale(1)',opacity:1},
    {transform:'translate('+dx*.5+'px,'+(dy*.5-60)+'px) scale(1.35)',opacity:1,offset:.55},
    {transform:'translate('+dx+'px,'+dy+'px) scale(.4)',opacity:.9}
  ],{duration:650,easing:'cubic-bezier(.3,.7,.4,1)'});
  an.onfinish = land;
  an.oncancel = ()=>el.remove();
  setTimeout(()=>{ if(el.parentNode) land(); }, 1400);
}
// 先记账再飞：家长中心「已经花掉的星星」= 累计-余额，漏记一次就对不上账。
// 但要账的是**真到账的颗数**：撞到 DAILY_STAR_CAP 后不再加分，也不再放飞星（放一颗没入账的
// 假星星，孩子回头在余额里找不到，比不给更难解释）。返回实际入账数给调用方写文案。
function award(n, fromEl){
  if(!(n > 0)) return 0;
  const got = Math.min(n, Math.max(0, DAILY_STAR_CAP - S.today.earnedStars));
  if(got > 0){ S.today.earnedStars += got; S.stars += got; S.earned += got; updateStars(); save(); }
  // 到顶当天只提醒一次，否则每答对一题都要念一遍「没星了」，比没星更烦
  if(got < n && !S.today.capSaid){
    S.today.capSaid = true; save();
    later(()=>toast('今天已经攒够 '+DAILY_STAR_CAP+' 颗星啦，明天还有新的'), 400);
  }
  for(let i=0;i<got;i++) later(()=>flyStar(fromEl, i===got-1), i*140);   // 排队也用 later：换屏/休息时 clearTimers 能一起收掉
  return got;
}
// 今天还剩多少星可攒，给家长中心和小铺页脚用
function starRoom(){ return Math.max(0, DAILY_STAR_CAP - S.today.earnedStars); }
// 「答对一题」是一件事实，不是一串要各自记得写的赋值：总数 +1、这一项的分项 +1、再给 1 颗星。
// 第二十七批实测之前它散在 7 个答题点各写各的 —— 7 处 award(1 给星、其中只有 5 处顺手写
// S.today.correct、只有 4 处写分项（per[Round.game]、per[id]、per.feed、per.puzzle）：
// 记忆翻牌那两处配成一对只给星（实测配 3 对 → 星星 +3、家长屏「今日答对」还是 0），
// 故事屋/诗词堂/汉字那处只写总数不写分项（家长看到的各游戏分项之和永远比「今日答对」少）。
// 全部收成这一个入口，_skill-check 的 S3/S4 就按「Σ分项 === 总数、award(1) 只此一处」钉住
function rightAnswer(id, el){
  S.today.correct++;
  if(S.today.per[id]) S.today.per[id].correct++;
  return award(1, el);
}
