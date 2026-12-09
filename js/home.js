// 奇趣乐园 · home.js —— 由 index.html 单文件按模块拆出，加载顺序见 index.html 底部的 script 标签
/* ================= 首页 ================= */
const GAMES = [
  {id:'animals', type:'game', name:'动物乐园', c:'var(--coral)', cd:'var(--coral-d)', art:()=>ART.cat()},
  {id:'colors',  type:'game', name:'颜色派对', c:'var(--grape)', cd:'var(--grape-d)', art:()=>ART.balloon('#FF70A6')},
  {id:'counting',type:'game', name:'数字泡泡', c:'var(--sky)',   cd:'var(--sky-d)',   art:()=>ART.fish()},
  {id:'shapes',  type:'game', name:'形状拼图', c:'var(--grass)', cd:'var(--grass-d)', art:()=>ART.shape('star','#FFC53D')},
  {id:'pattern', type:'game', name:'找规律',   c:'var(--pink)',  cd:'var(--pink-d)',  art:()=>ART.shape('triangle','#6BCB3D')},
  {id:'compare', type:'game', name:'比一比',   c:'var(--teal)',  cd:'var(--teal-d)',  art:()=>ART.water()},
  {id:'sort',    type:'game', name:'分一分',   c:'var(--orange)',cd:'var(--orange-d)',art:()=>ART.basket('#FFC53D')},
  {id:'math',    type:'game', name:'算一算',   c:'var(--sky)',   cd:'var(--sky-d)',   art:()=>ART.apple()},
  {id:'shadow',  type:'game', name:'找影子',   c:'var(--sky)',   cd:'var(--sky-d)',   art:()=>ART.tree()},
  {id:'mix',     type:'game', name:'看仔细',   c:'var(--pink)',  cd:'var(--pink-d)',  art:()=>ART.shape('circle','#FF6B6B')},
  {id:'order',   type:'game', name:'排排队',   c:'var(--coral)', cd:'var(--coral-d)', art:()=>ART.carrot()},
  {id:'listen',  type:'game', name:'听指令',   c:'var(--info)',  cd:'#2F49C9',        art:()=>ART.bear()},
  {id:'feed',    type:'game', name:'喂一喂',   c:'var(--orange)',cd:'var(--orange-d)',art:()=>ART.honey()},
  {id:'puzzle',  type:'game', name:'拼一拼',   c:'var(--grass)', cd:'var(--grass-d)', art:()=>ART.shape('square','#9B5DE5')},
  {id:'memory',  type:'game', name:'记忆翻牌', c:'var(--info)',  cd:'#2F49C9',        art:()=>ART.shape('square','#9B5DE5')},
  {id:'music',   type:'game', name:'音乐琴键', c:'var(--orange)',cd:'var(--orange-d)',art:()=>ART.note()},
  {id:'story',   type:'learn',name:'故事屋',   c:'var(--grass)', cd:'var(--grass-d)', art:()=>ART.rabbit(), desc:'跟着画面听故事，读完答两题'},
  {id:'poem',    type:'learn',name:'诗词堂',   c:'var(--sky)',   cd:'var(--sky-d)',   art:()=>ART.goose(),  desc:'听一遍古诗词，再听赏析'},
  {id:'rhyme',   type:'learn',name:'儿歌园',   c:'var(--pink)',  cd:'var(--pink-d)',  art:()=>ART.tiger(),  desc:'儿歌卡拉OK，跟着亮词唱'},
  {id:'hanzi',   type:'learn',name:'汉字岛',   c:'var(--grape)', cd:'var(--grape-d)', art:()=>ART.char('山','#8FD45F'), desc:'象形字启蒙，看图画变汉字'}
];
function learnBadge(g){
  const n = (S.learned[g.id]||[]).length;
  return n>0 ? '<span class="learn-badge">已学 '+n+'</span>' : '';
}
function dailyPick(){
  // 当天锁死：回首页现在会整块重建卡片，而权重是跟着进度变的，不锁的话每打一局
  // 「今天推荐」就换一个，孩子眼里就是那个「推荐」角标自己在屏幕上乱跳
  const keep = S.today.rec && GAMES.filter(g=>g.id===S.today.rec)[0];
  if(keep) return keep;
  const day = S.today.date||'';
  let h = 7; for(let i=0;i<day.length;i++) h = (h*31 + day.charCodeAt(i))>>>0;
  const scored = GAMES.map(g=>({g, w:((S.today.per[g.id]&&S.today.per[g.id].done)||0)*2 + skillOf(g.id)}));
  const min = Math.min(...scored.map(x=>x.w));
  const pool = scored.filter(x=>x.w<=min+.001);
  const hit = pool[h%pool.length].g;
  S.today.rec = hit.id; save();
  return hit;
}
// 池子大了不能天天只听那几个：按日期固定挑三个，优先没听过的，第二天自己换一批
function todayPicks(pool, kind){
  if(!S.today.picks) S.today.picks = {};
  const kept = (S.today.picks[kind]||[]).map(id=>pool.filter(x=>x.id===id)[0]).filter(Boolean);
  if(kept.length >= 2) return kept;   // 今天已经定过这批就一直是这批，听过的那个不会当场被顶替掉
  const day = S.today.date || '';
  let h = 13;
  for(let i=0;i<day.length;i++) h = (h*131 + day.charCodeAt(i))>>>0;
  for(let i=0;i<kind.length;i++) h = (h*37 + kind.charCodeAt(i))>>>0;
  const seen = S.learned[kind] || [];
  const fresh = pool.filter(x=>!seen.includes(x.id));
  const base = fresh.length >= 3 ? fresh : pool;
  if(base.length < 2) return [];
  const from = h % base.length;
  const tp = base.slice(from).concat(base.slice(0, from)).slice(0, 3);
  S.today.picks[kind] = tp.map(x=>x.id); save();
  return tp;
}
function todayBox(kind, list, cvar, verb){
  const tp = todayPicks(list, kind);
  if(tp.length < 2) return '';
  const seen = S.learned[kind] || [];
  return '<div class="today-box"><div class="today-label">'+icon('star',16)+'今天'+verb+'这 '+tp.length+' 个，明天换一批</div><div class="today-strip">'+
    tp.map(x=>'<button class="today-chip" type="button" data-'+kind+'="'+x.id+'" style="--c:var('+cvar+');--cd:var('+cvar+'-d)">'+
      '<span class="tc-art">'+ART[x.cover]()+'</span><span class="tc-name">'+esc(x.title)+'</span>'+
      '<span class="tc-seen">'+(seen.includes(x.id)?'听过':'没听过')+'</span></button>').join('')+'</div></div>';
}
function renderHome(){
  const squares = GAMES.filter(g=>g.type==='game');
  const learns = GAMES.filter(g=>g.type==='learn');
  const rec = dailyPick();
  $('#heroBubble').innerHTML = esc(nm('{n}，今天推荐：')+rec.name+'！')+'<span class="hero-go">去玩</span>';
  renderHomeChips();
  $('#gameGrid').innerHTML =
    '<div class="sec-label">'+icon('gear',19)+'认知 · 益智小游戏</div>'+
    '<div class="game-grid">'+squares.map(g =>
      '<button class="game-card'+(g.id===rec.id?' is-rec':'')+'" type="button" data-game="'+g.id+'" style="--c:'+g.c+';--cd:'+g.cd+'" aria-label="'+g.name+'">'+
      (g.id===rec.id?'<span class="rec-badge">推荐</span>':'')+
      '<span class="art">'+g.art()+'</span><span class="name">'+g.name+'</span></button>'
    ).join('')+'</div>'+
    '<div class="sec-label">'+icon('book',19)+'听读学堂 · 故事 诗词 儿歌 汉字</div>'+
    learns.map(g =>
      '<button class="learn-card'+(g.id===rec.id?' is-rec':'')+'" type="button" data-game="'+g.id+'" style="--c:'+g.c+';--cd:'+g.cd+'">'+
      (g.id===rec.id?'<span class="rec-badge">推荐</span>':'')+learnBadge(g)+
      '<span class="lc-art">'+g.art()+'</span><span class="lc-txt"><b>'+g.name+'</b><i>'+g.desc+'</i></span>'+
      '<span class="lc-go" style="'+accentFg(g.c)+'">'+icon('replay',20)+'</span></button>'
    ).join('')+
    '<button class="learn-card" type="button" data-game="stickers" style="--c:var(--sunny);--cd:var(--sunny-d)">'+
    '<span class="lc-art">'+ART.gift()+'</span><span class="lc-txt"><b>'+esc(nick())+'的收集册</b><i>贴纸 '+S.stickers.length+'/'+STICKERS.length+' 张 · 成就 '+achCount()+'/'+ACH.length+' 枚</i></span>'+
    '<span class="lc-go">'+icon('star',20)+'</span></button>'+
    '<button class="learn-card" type="button" data-game="shop" style="--c:var(--teal);--cd:var(--teal-d)">'+
    '<span class="lc-art">'+ART.rainbow()+'</span><span class="lc-txt"><b>星星小铺</b><i>'+esc(nick())+'有 '+S.stars+' 颗星星，换主题、装扮和花纹</i></span>'+
    '<span class="lc-go">'+icon('gear',20)+'</span></button>';
  renderAgePill();
  renderHomeDecor();
}
// 首页「接着听」：只认当前年龄档里还在的内容，内容和位置对不上就当没有
function resumeTarget(){
  const r = S.resume;
  if(!r) return null;
  if(r.kind==='story'){
    const x = ageList(STORIES,'story').find(s=>s.id===r.id);
    if(x && r.at>0 && r.at<x.pages.length) return {kind:'story', id:x.id, title:x.title};
  }
  if(r.kind==='poem'){
    const x = ageList(POEMS,'poem').find(p=>p.id===r.id);
    if(x && r.at>0 && r.at<=x.lines.length) return {kind:'poem', id:x.id, title:x.title};
  }
  return null;
}
function renderHomeChips(){
  const st = streakDays(), goal = Math.min(3, S.today.completions), rt = resumeTarget();
  $('#homeChips').innerHTML =
    '<span class="hchip">'+icon('sprout',15)+(st>0?'连续 '+st+' 天':'今天开玩')+'</span>'+
    '<span class="hchip'+(goal>=3?' done':'')+'">'+icon('star',15)+'今日目标 '+goal+'/3'+(goal>=3?' 达成':'')+'</span>'+
    (rt?'<button class="hchip hchip-resume" type="button" data-resume="'+rt.kind+':'+rt.id+'">'+icon('replay',15)+'接着听《'+esc(rt.title)+'》</button>':'');
}
function renderAgePill(){
  $('#agePill').innerHTML =
    '<button type="button" data-age="small" class="'+(S.age==='small'?'on':'')+'">'+icon('sprout',16)+'2-3岁</button>'+
    '<button type="button" data-age="big" class="'+(S.age==='big'?'on':'')+'">'+icon('rocket',16)+'4-5岁</button>';
}
// 小铺买来的挂饰挂在小熊头顶、帽子直接戴在头上；都在小熊外层，点小熊换表情时不会被 innerHTML 一起清掉
function renderHomeDecor(){
  const el = $('#homeDecor'), hatEl = $('#homeHat');
  const d = DECORS.find(x=>x.id===S.decor);
  const isHat = !!d && d.kind==='hat';
  if(el) el.innerHTML = (!d || d.id==='none' || isHat) ? '' : ART[d.id]();
  if(hatEl) hatEl.innerHTML = isHat ? ART[d.id]() : '';
}
function renderHomeTime(){
  const txt = '今日已玩 '+Math.floor(S.today.seconds/60)+' 分钟';
  const el = $('#homeTime');
  if(el.textContent!==txt) el.textContent = txt;
}
let welcomed = false;
