// 奇趣乐园 · ui.js —— 由 index.html 单文件按模块拆出，加载顺序见 index.html 底部的 script 标签
/* ================= 通用 UI ================= */
let current = 'start';
let timers = [];
function later(fn,ms){ const t=setTimeout(fn,ms); timers.push(t); return t; }
function clearTimers(){ timers.forEach(clearTimeout); timers=[]; }
let toastTimer = 0;
function toast(msg){
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(()=>t.classList.remove('show'), 1800);
}
const TITLES = {start:'奇趣乐园',home:'奇趣乐园',animals:'动物乐园',colors:'颜色派对',counting:'数字泡泡',shapes:'形状拼图',pattern:'找规律',compare:'比一比',shadow:'找影子',mix:'看仔细',order:'排排队',listen:'听指令',feed:'喂一喂',puzzle:'拼一拼',music:'音乐琴键',stickers:'我的收集册',memory:'记忆翻牌',story:'故事屋',poem:'诗词堂',rhyme:'儿歌园',hanzi:'汉字岛',shop:'星星小铺',parent:'家长中心'};
const SCREENS = Array.prototype.slice.call(document.querySelectorAll('.screen'));
function go(id){
  clearTimers();
  // 换页就是换话题：上一屏没念完的话、正在唱的歌、跟唱的伴奏都当场停掉，
  // 否则回到首页还能听见刚才那道题在讲，孩子以为程序卡住了
  if(current!==id){
    if(current==='rhyme') stopRhyme();   // 先把播放按钮和亮词复原，再统一收声
    hush();
    if(current==='story'||current==='poem'||current==='rhyme'){
      Story.seq++; Story.playing=false;
      Poem.seq++; Poem.playing=false;
      Rhyme.playing=false;
      paintStoryBtn(); paintPoemBtn();
    }
  }
  current = id;
  app.dataset.screen = id;
  SCREENS.forEach(s=>s.classList.toggle('active', s.dataset.screen===id));
  $('#topTitle').textContent = TITLES[id]||'';
  $('#backBtn').style.visibility = (id==='home'||id==='start') ? 'hidden' : 'visible';
  if(id==='home'){ renderHomeTime(); renderHomeChips(); }
  if(id==='parent'){ renderParent(); }
  if(id==='stickers'){ renderStickers(); }
  if(id==='shop'){ renderShop(); }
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
  const land = ()=>{ el.remove(); AudioFX.star(); if(last) updateStars(true); };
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
// 先记账再飞：家长中心「已经花掉的星星」= 累计-余额，漏记一次就对不上账
function award(n, fromEl){
  S.stars += n; S.earned += n; updateStars(); save();
  for(let i=0;i<n;i++) setTimeout(()=>flyStar(fromEl, i===n-1), i*140);
}
