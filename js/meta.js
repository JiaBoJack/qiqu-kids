// 奇趣乐园 · meta.js —— 由 index.html 单文件按模块拆出，加载顺序见 index.html 底部的 script 标签
/* ================= 成就徽章 ================= */
function totalDone(){ return S.today.completions + S.history.reduce((n,h)=>n+(h.done||0),0); }
// 存档里的「已学」可能来自删掉的内容，或老版本写重过；成就是按数组长度算的，
// 不清理就会虚高（删一个故事，读过 9 个也能点亮「读完 10 个」）。启动和导入时各清一次。
function reconcileLearned(){
  const pools = {story:STORIES, poem:POEMS, rhyme:RHYMES, hanzi:HANZI};
  let changed = false;
  Object.keys(pools).forEach(k=>{
    if(!Array.isArray(S.learned[k])) S.learned[k] = [];
    const valid = new Set(pools[k].map(x=>x.id));
    const clean = [];
    S.learned[k].forEach(id=>{ if(valid.has(id) && !clean.includes(id)) clean.push(id); });
    if(clean.length !== S.learned[k].length){ S.learned[k] = clean; changed = true; }
  });
  // 贴纸同理：导入码里塞 14 个不存在的 key 就能白拿「贴纸全收集」，
  // 收集册还会显示 14/14 却全是问号；只留真实贴纸并去重
  if(!Array.isArray(S.stickers)) S.stickers = [];
  const validSt = new Set(STICKERS.map(s=>s.key));
  const cleanSt = [];
  S.stickers.forEach(k=>{ if(validSt.has(k) && !cleanSt.includes(k)) cleanSt.push(k); });
  if(cleanSt.length !== S.stickers.length){ S.stickers = cleanSt; changed = true; }
  if(changed) save();
  return changed;
}
// 「适龄的全部读完了」这句话唯一的判法：只数这一档真能看到的篇目。
// 从前写成「全库已学数 >= 适龄总数」——大档读过 66 首进阶诗词、一首适龄都没读，切回 2-3 岁
// 照样点亮「学完适龄的全部古诗词」，而同一屏的学习进度那行写着 0/51（第二十八批实测）
function doneAllAge(kind){ const p = ageProgress(kind); return p.all>0 && p.got>=p.all; }
const ACH = [
  {id:'first',   name:'初次探险',   desc:'完成 1 个游戏',        icon:'rocket', c:'var(--coral)', test:()=>totalDone()>=1},
  // 里程碑章：内容涨到 64 故事 / 117 诗 / 48 儿歌之后，「全学完」那几枚一年也点不亮，
  // 所以每类都在封顶章前面补一枚半路就能拿到的，孩子中途有反馈，家长也看得出进度。
  // 封顶章按「当前年龄能看到的全部」算：2-3 岁模式本来就隐掉进阶内容，
  // 再拿全库总数当门槛，小龄孩子的徽章墙会永远差一截。
  {id:'story10', name:'故事小书虫', desc:'读完 10 个故事',       icon:'book',  c:'var(--sky)',   test:()=>S.learned.story.length>=10},
  {id:'story',   name:'故事小学者', desc:'读完适龄的全部故事',   icon:'book', c:'var(--grass)', test:()=>doneAllAge('story')},
  {id:'poem10',  name:'诗词小书童', desc:'学完 10 首古诗词',     icon:'book',  c:'var(--grape)', test:()=>S.learned.poem.length>=10},
  {id:'poem',    name:'诗词小达人', desc:'学完适龄的全部古诗词', icon:'book', c:'var(--sky)',   test:()=>doneAllAge('poem')},
  {id:'rhyme10', name:'儿歌小百灵', desc:'唱完 10 首儿歌',       icon:'music', c:'var(--orange)',test:()=>S.learned.rhyme.length>=10},
  {id:'rhyme',   name:'小小歌唱家', desc:'唱完适龄的全部儿歌',   icon:'music',c:'var(--pink)',  test:()=>doneAllAge('rhyme')},
  {id:'hanzi',   name:'汉字小启蒙', desc:'认识 6 个汉字',        icon:'star',   c:'var(--grape)', test:()=>S.learned.hanzi.length>=6},
  {id:'hanzi20', name:'汉字小博士', desc:'认识 20 个汉字',       icon:'star',   c:'var(--coral)', test:()=>S.learned.hanzi.length>=20},
  {id:'star50',  name:'星星收藏家', desc:'累计 50 颗星星',       icon:'star',   c:'var(--sunny)', test:()=>S.earned>=50},
  {id:'star300', name:'星星大富翁', desc:'累计 300 颗星星',      icon:'star',   c:'var(--orange)',test:()=>S.earned>=300},
  {id:'streak3', name:'三天好习惯', desc:'连续玩 3 天',          icon:'sprout', c:'var(--grass)', test:()=>streakDays()>=3},
  {id:'streak7', name:'七天小坚持', desc:'连续玩 7 天',          icon:'sprout', c:'var(--teal)',  test:()=>streakDays()>=7},
  {id:'streak21',name:'三周小习惯', desc:'连续玩 21 天',         icon:'sprout', c:'var(--grass)', test:()=>streakDays()>=21},
  {id:'stickers',name:'贴纸全收集', desc:'集齐 '+STICKERS.length+' 张贴纸', icon:'heart', c:'var(--orange)', test:()=>S.stickers.length>=STICKERS.length},
  {id:'master3', name:'三项小高手', desc:'3 项达到已掌握',       icon:'shield', c:'var(--info)',  test:()=>GAME_IDS.filter(id=>levelOf(id)===2).length>=3},
  {id:'master8', name:'全能小高手', desc:'8 项达到已掌握',       icon:'shield', c:'var(--teal)',  test:()=>GAME_IDS.filter(id=>levelOf(id)===2).length>=8},
  {id:'theme2',  name:'小小设计师', desc:'拥有 2 个主题',        icon:'refresh',c:'var(--grape)', test:()=>S.themes.length>=2},
  // 小铺的四类收藏各给一枚：星星涨价后单靠内容收集不够有动力，孩子要有一个「攒下去」的长目标
  {id:'themeAll',name:'乐园收藏家', desc:'集齐全部 '+THEMES.length+' 个主题', icon:'shield', c:'var(--sunny)', test:()=>S.themes.length>=THEMES.length},
  {id:'frame2',  name:'相框小画家', desc:'拥有 2 个相框',        icon:'frame',   c:'var(--pink)',  test:()=>S.frames.length-1>=2},
  {id:'dress3',  name:'装扮小能手', desc:'拥有 3 件装扮',        icon:'sparkle', c:'var(--sky)',   test:()=>S.decors.length-1>=3},
  {id:'pat2',    name:'花纹小裁缝', desc:'拥有 2 种花纹',        icon:'gear',    c:'var(--teal)',  test:()=>S.patterns.length-1>=2}
];
function checkAch(){
  const got = [];
  ACH.forEach(a=>{ if(!S.ach[a.id] && a.test()){ S.ach[a.id]=todayStr(); got.push(a); } });
  if(got.length) save();
  return got;
}
function achCount(){ return ACH.filter(a=>S.ach[a.id]).length; }

/* ================= 星星小铺 ================= */
// 一次只看一类：主题 8 张卡已经要滚一屏，再并排相框和挂饰，孩子找不到自己想换的那个
let shopTab = 'theme';
function shopTabBtn(id, name, own, total){
  return '<button type="button" data-tab="'+id+'" class="'+(shopTab===id?'on':'')+'">'+name+' '+own+'/'+total+'</button>';
}
function frameCard(f){
  const owned = S.frames.includes(f.id), on = S.frame===f.id;
  const btn = on
    ? '<button class="theme-btn using" type="button" data-frame="'+f.id+'">'+icon('check',16)+'在用</button>'
    : owned
      ? '<button class="theme-btn deep" type="button" data-frame="'+f.id+'" style="--cta:var(--pink-cta)">换上</button>'
      : '<button class="theme-btn locked" type="button" data-buy-frame="'+f.id+'" aria-label="花 '+f.cost+' 颗星星解锁'+f.name+'">'+icon('star',16)+f.cost+'</button>';
  return '<div class="theme-card'+(on?' on':'')+'" style="--cd:var(--pink)">'+
    '<span class="frame-prev frame-'+f.id+'">'+ART.star()+'</span>'+
    '<span class="theme-txt"><b>'+f.name+'</b><span>'+(owned?f.desc:'需要 '+f.cost+' 颗星星 · '+f.desc)+'</span></span>'+btn+'</div>';
}
function decorCard(d){
  const owned = S.decors.includes(d.id), on = S.decor===d.id;
  const btn = on
    ? '<button class="theme-btn using" type="button" data-decor="'+d.id+'">'+icon('check',16)+'在用</button>'
    : owned
      ? '<button class="theme-btn" type="button" data-decor="'+d.id+'" style="--c:var(--sky);--cd:var(--sky-d)">换上</button>'
      : '<button class="theme-btn locked" type="button" data-buy-decor="'+d.id+'" aria-label="花 '+d.cost+' 颗星星解锁'+d.name+'">'+icon('star',16)+d.cost+'</button>';
  const prev = d.kind==='hat'
    ? '<span class="decor-prev hat-prev"><span class="pv-bear">'+ART.bear('happy')+'</span><span class="pv-hat">'+ART[d.id]()+'</span></span>'
    : '<span class="decor-prev">'+(d.id==='none'?ART.bear('happy'):ART[d.id]())+'</span>';
  return '<div class="theme-card'+(on?' on':'')+'" style="--cd:var(--sky)">'+
    prev+
    '<span class="theme-txt"><b>'+d.name+'</b><span>'+(owned?d.desc:'需要 '+d.cost+' 颗星星 · '+d.desc)+'</span></span>'+btn+'</div>';
}
function patternCard(p){
  const owned = S.patterns.includes(p.id), on = S.pattern===p.id;
  const btn = on
    ? '<button class="theme-btn using" type="button" data-pattern-use="'+p.id+'">'+icon('check',16)+'在用</button>'
    : owned
      ? '<button class="theme-btn" type="button" data-pattern-use="'+p.id+'" style="--c:var(--teal);--cd:var(--teal-d)">换上</button>'
      : '<button class="theme-btn locked" type="button" data-buy-pattern="'+p.id+'" aria-label="花 '+p.cost+' 颗星星解锁'+p.name+'">'+icon('star',16)+p.cost+'</button>';
  return '<div class="theme-card'+(on?' on':'')+'" style="--cd:var(--teal)">'+
    '<span class="pat-prev pat-'+p.id+'"></span>'+
    '<span class="theme-txt"><b>'+p.name+'</b><span>'+(owned?p.desc:'需要 '+p.cost+' 颗星星 · '+p.desc)+'</span></span>'+btn+'</div>';
}
function renderShop(){
  const wrap = $('#wrap-shop');
  const ownFrames = S.frames.filter(id=>id!=='none').length;
  const ownDecors = S.decors.filter(id=>id!=='none').length;
  const ownPatterns = S.patterns.filter(id=>id!=='none').length;
  let cards = '';
  if(shopTab==='frame') cards = FRAMES.map(frameCard).join('');
  else if(shopTab==='decor') cards = DECORS.map(decorCard).join('');
  else if(shopTab==='pattern') cards = PATTERNS.map(patternCard).join('');
  else cards = THEMES.map(t=>{
    const owned = S.themes.includes(t.id), on = S.theme===t.id;
    const btn = on
      ? '<button class="theme-btn using" type="button" data-theme="'+t.id+'">'+icon('check',16)+'在用</button>'
      : owned
        ? '<button class="theme-btn'+(t.cta?' deep':'')+'" type="button" data-theme="'+t.id+'" style="'+(t.cta?'--cta:'+t.cta:'--c:'+t.c+';--cd:'+t.cd)+'">换上</button>'
        : '<button class="theme-btn locked" type="button" data-buy="'+t.id+'" aria-label="花 '+t.cost+' 颗星星解锁'+t.name+'">'+icon('star',16)+t.cost+'</button>';
    return '<div class="theme-card'+(on?' on':'')+'" style="--cd:'+t.cd+'">'+
      '<span class="theme-swatch">'+t.sw.map(c=>'<i style="background:'+c+'"></i>').join('')+'</span>'+
      '<span class="theme-txt"><b>'+t.name+'</b><span>'+(owned?t.desc:'需要 '+t.cost+' 颗星星 · '+t.desc)+'</span></span>'+btn+'</div>';
  }).join('');
  wrap.innerHTML =
    '<div class="shop-balance">'+icon('star',24)+'我的星星：<b>'+S.stars+'</b> 颗</div>'+
    '<div class="shop-tabs">'+
      shopTabBtn('theme','主题',S.themes.length,THEMES.length)+
      shopTabBtn('frame','相框',ownFrames,FRAMES.length-1)+
      shopTabBtn('decor','装扮',ownDecors,DECORS.length-1)+
      shopTabBtn('pattern','花纹',ownPatterns,PATTERNS.length-1)+
    '</div>'+
    // 相框只画在「已解锁」的贴纸上（css/app.css 的 .sticker-cell:not(.locked).frame-*），
    // 贴纸册空着时买完相框整屏一个像素都不变——小铺页脚原先只讲星星怎么攒，没讲这件事。
    (shopTab==='frame' ? '<div class="chart-empty shop-hint">'+icon('heart',16)+
      (S.stickers.length
        ? '相框是贴纸的衣裳：册里现在有 '+S.stickers.length+'/'+STICKERS.length+' 张，换相框这 '+S.stickers.length+' 张一起变；还没集到的那些照旧是灰底问号。'
        : '相框是贴纸的衣裳：册里现在 0/'+STICKERS.length+' 张，一张都还没有时买相框屏幕上看不见变化 —— 先去玩几局领贴纸，再回来换上。')+'</div>' : '')+
    cards+
    '<div class="chart-empty">答对一题 1 颗、完成一局 3 颗（一天里第 3 局达成每日目标、给 5 颗），同一天重复玩同一个只给 1 颗；一天最多攒 '+DAILY_STAR_CAP+' 颗，今天还能攒 '+starRoom()+' 颗。主题、相框、装扮、花纹都只买一次，买过的随时换上。</div>';
  wrap.onclick = e=>{
    const tab = e.target.closest('#wrap-shop [data-tab]');
    if(tab){ AudioFX.click(); shopTab = tab.dataset.tab; renderShop(); return; }
    const use = e.target.closest('#wrap-shop [data-theme]');
    if(use){ setTheme(use.dataset.theme); return; }
    const buy = e.target.closest('[data-buy]');
    if(buy){ buyTheme(buy.dataset.buy); return; }
    const useFrame = e.target.closest('#wrap-shop [data-frame]');
    if(useFrame){ setFrame(useFrame.dataset.frame); return; }
    const buyFrameBtn = e.target.closest('[data-buy-frame]');
    if(buyFrameBtn){ buyFrame(buyFrameBtn.dataset.buyFrame); return; }
    const useDecor = e.target.closest('#wrap-shop [data-decor]');
    if(useDecor){ setDecor(useDecor.dataset.decor); return; }
    const buyDecorBtn = e.target.closest('[data-buy-decor]');
    if(buyDecorBtn){ buyDecor(buyDecorBtn.dataset.buyDecor); return; }
    const usePat = e.target.closest('#wrap-shop [data-pattern-use]');
    if(usePat){ setPattern(usePat.dataset.patternUse); return; }
    const buyPatBtn = e.target.closest('[data-buy-pattern]');
    if(buyPatBtn){ buyPattern(buyPatBtn.dataset.buyPattern); return; }
  };
}
function setTheme(id){
  if(!S.themes.includes(id)) return;
  if(S.theme===id){ AudioFX.click(); toast('已经在用这个乐园啦'); return; }
  S.theme=id; save(); applyTheme(); AudioFX.pop();
  const t = THEMES.find(x=>x.id===id);
  toast('已换上「'+t.name+'」'); speak('变'+t.name+'啦！');
  if(current==='shop') renderShop();
}
function buyTheme(id){
  const t = THEMES.find(x=>x.id===id);
  if(!t || S.themes.includes(id)) return;
  if(S.stars < t.cost){
    AudioFX.gentle();
    toast('还差 '+(t.cost-S.stars)+' 颗星星');
    speak('还差 '+(t.cost-S.stars)+' 颗星。');
    return;
  }
  S.stars -= t.cost; S.themes.push(id); S.theme = id;
  updateStars(true); applyTheme();
  AudioFX.fanfare();
  FX.burst(app.clientWidth/2, app.clientHeight*.35, 46, 1.4);
  const got = checkAch();
  // 扣星和随之解锁的成就必须同一次写盘。以前 saveNow() 在 checkAch() 之前：盘上先记下
  // 「星星已经扣了」，新成就还压在 checkAch 的 200ms 防抖里 —— 这 200ms 里安卓把进程杀掉
  // （pagehide 不一定跑）就是钱花了、章没盖上；下次开机 app.js 的 checkAch 会补点亮，
  // 但盖章日期记成补的那天了。同文件导入那条（backupImport）本来就是 checkAch 在前 saveNow 在后
  saveNow();
  renderShop();
  toast('解锁「'+t.name+'」！');
  speak(nm('{n}换到')+t.name+'啦！'+(got.length?'新成就，'+got[0].name+'。':''));
}
function setFrame(id){
  if(!S.frames.includes(id)) return;
  if(S.frame===id){ AudioFX.click(); toast('已经在用这个相框啦'); return; }
  S.frame=id; save(); AudioFX.pop();
  const f=FRAMES.find(x=>x.id===id);
  toast('相框换成「'+f.name+'」'); speak(f.id==='none'?'相框收起来啦。':'换'+f.name+'啦！');
  renderShop();
  if(current==='stickers') renderStickers();
}
function buyFrame(id){
  const f = FRAMES.find(x=>x.id===id);
  if(!f || S.frames.includes(id)) return;
  if(S.stars < f.cost){
    AudioFX.gentle();
    toast('还差 '+(f.cost-S.stars)+' 颗星星');
    speak('还差 '+(f.cost-S.stars)+' 颗星。');
    return;
  }
  S.stars -= f.cost; S.frames.push(id); S.frame = id;
  updateStars(true);
  AudioFX.fanfare();
  FX.burst(app.clientWidth/2, app.clientHeight*.35, 46, 1.4);
  const got = checkAch();
  saveNow();          // 同 buyTheme：成就章跟着这笔一起落盘，别留给防抖
  renderShop();
  if(current==='stickers') renderStickers();
  toast('解锁「'+f.name+'」！');
  speak(nm('{n}换上')+f.name+'啦！'+(got.length?'新成就，'+got[0].name+'。':''));
}
function setDecor(id){
  if(!S.decors.includes(id)) return;
  if(S.decor===id){ AudioFX.click(); toast('已经在用这个啦'); return; }
  S.decor=id; save(); AudioFX.pop();
  const d=DECORS.find(x=>x.id===id);
  const isHat = d.kind==='hat';
  toast((isHat?'戴上「':'挂上「')+d.name+'」');
  speak(d.id==='none'?'装扮收起来啦！':(isHat?'戴上':'挂上')+d.name+'啦！');
  renderShop(); renderHomeDecor();
}
function buyDecor(id){
  const d = DECORS.find(x=>x.id===id);
  if(!d || S.decors.includes(id)) return;
  if(S.stars < d.cost){
    AudioFX.gentle();
    toast('还差 '+(d.cost-S.stars)+' 颗星星');
    speak('还差 '+(d.cost-S.stars)+' 颗星。');
    return;
  }
  S.stars -= d.cost; S.decors.push(id); S.decor = id;
  updateStars(true);
  AudioFX.fanfare();
  FX.burst(app.clientWidth/2, app.clientHeight*.35, 46, 1.4);
  const got = checkAch();
  saveNow();          // 同 buyTheme：成就章跟着这笔一起落盘，别留给防抖
  renderShop(); renderHomeDecor();
  toast('解锁「'+d.name+'」！');
  speak(nm('{n}换上')+d.name+'啦！'+(got.length?'新成就，'+got[0].name+'。':''));
}
function setPattern(id){
  if(!S.patterns.includes(id)) return;
  if(S.pattern===id){ AudioFX.click(); toast('已经在用这个花纹啦'); return; }
  S.pattern=id; save(); applyPattern(); AudioFX.pop();
  const p=PATTERNS.find(x=>x.id===id);
  toast('花纹换成「'+p.name+'」');
  speak(p.id==='none'?'花纹收起来啦。':'换上'+p.name+'啦！');
  renderShop();
}
function buyPattern(id){
  const p = PATTERNS.find(x=>x.id===id);
  if(!p || S.patterns.includes(id)) return;
  if(S.stars < p.cost){
    AudioFX.gentle();
    toast('还差 '+(p.cost-S.stars)+' 颗星星');
    speak('还差 '+(p.cost-S.stars)+' 颗星。');
    return;
  }
  S.stars -= p.cost; S.patterns.push(id); S.pattern = id;
  updateStars(true); applyPattern();
  AudioFX.fanfare();
  FX.burst(app.clientWidth/2, app.clientHeight*.35, 46, 1.4);
  const got = checkAch();
  saveNow();          // 同 buyTheme：成就章跟着这笔一起落盘，别留给防抖
  renderShop();
  toast('解锁「'+p.name+'」！');
  speak(nm('{n}换上')+p.name+'啦！'+(got.length?'新成就，'+got[0].name+'。':''));
}

/* ================= 完成庆祝 ================= */
let celebrateGame = null;
// item：故事/诗/歌/字的编号。同一天重复只给 1 颗星、不发贴纸、不计入今日目标，防止刷奖励：
// 听读内容按 id:item 判重，小游戏按「当天已玩过一局」判重
function completeGame(id, item){
  celebrateGame = id;
  // 音乐和儿歌没有对错题，平时走不到 recordSkill：原先家长中心的掌握度永远停在 60%，
  // 练了十遍也还是「练习中」。完成一局本身就是一次成功，记进去
  if(id==='music'||id==='rhyme') recordSkill(id, true);
  const key = item ? id+':'+item : '';
  const repeat = !!key ? S.today.items.includes(key) : S.today.per[id].done > 0;
  if(key && !repeat) S.today.items.push(key);
  if(!repeat){ S.today.per[id].done++; S.today.completions++; }
  const bonus = !repeat && S.today.completions>=3 && !S.today.bonus;
  if(bonus) S.today.bonus = true;
  const st = repeat ? null : unlockSticker();
  const gain = repeat ? 1 : (bonus ? 5 : 3);
  const got = award(gain, null);   // 先入账，这一局的星星才算得进「累计 50 颗」那类成就；got 是撞上限后的真到账数
  const newAch = checkAch();
  AudioFX.fanfare();
  $('#celebrateMascot').innerHTML = ART.bear('cheer');
  $('#celebrateSub').textContent = nm(repeat ? '{n}又复习了一遍「'+TITLES[id]+'」，换个新的试试吧' : '{n}完成了「'+TITLES[id]+'」的全部挑战');
  $('#earnRow').innerHTML = icon('star',28)+(got>0 ? '+'+got+' 颗星星' : '今天的星星攒够啦')+(bonus?' · 今日目标达成！':'');
  const reveal = $('#stickerReveal');
  if(repeat){
    reveal.style.display='none';
  }else if(st){
    reveal.style.display='flex';
    reveal.innerHTML = stickerArt(st.key)+'<div class="rt"><b>新贴纸：'+st.name+'</b><span>已放进'+esc(nick())+'的贴纸册</span></div>';
  }else{
    reveal.style.display='flex';
    reveal.innerHTML = ART.rainbow()+'<div class="rt"><b>贴纸全收集！</b><span>你是超级小玩家</span></div>';
  }
  $('#achReveal').innerHTML = newAch.length
    ? '<div class="ach-reveal">'+icon('shield',20)+'新成就：'+newAch.map(a=>a.name).join('、')+'</div>'
    : '';
  $('#celebrate').classList.add('show');
  // 儿歌听完不用先回乐园再重进：弹窗里直接给「下一首」，孩子可以一首接一首听下去
  const nb = $('#modalNext');
  if(nb) nb.hidden = id!=='rhyme';
  FX.burst(app.clientWidth/2, app.clientHeight*.3, 60, 1.6);
  later(()=>FX.burst(app.clientWidth*.25, app.clientHeight*.45, 30, 1.2), 350);
  later(()=>FX.burst(app.clientWidth*.75, app.clientHeight*.45, 30, 1.2), 600);
  // 星星和贴纸说两句就够了，成就那句只写在面板上：连着三句孩子分不清哪句是哪句。
  // 数字一律念**实际到账**的颗数，别撞了上限还喊「三颗星」
  let say = got<=0 ? nm('{n}真棒！今天的星星已经攒够啦，明天再来。')
    : nm(repeat ? '{n}又一遍，'+got+'颗星。' : '{n}太棒了！'+got+'颗星！');
  if(st) say += '新贴纸，'+st.name+'。';
  speak(say);
  later(()=>{ const more = checkAch(); if(more.length) toast('新成就：'+more[0].name); }, 2000);
  save();
}
$('#replayBtn').addEventListener('click', ()=>{
  AudioFX.click(); $('#celebrate').classList.remove('show');
  if(celebrateGame==='music'){ go('music'); renderMusic(); }
  else if(celebrateGame==='memory'){ enterMemory(); }
  else if(celebrateGame==='feed'){ enterFeed(); }
  else if(celebrateGame==='puzzle'){ enterPuzzle(); }
  else if(celebrateGame==='story'){ openStory(Story.id); }
  else if(celebrateGame==='poem'){ openPoem(Poem.id); }
  else if(celebrateGame==='rhyme'){ go('rhyme'); openRhyme(Rhyme.id); }
  else if(celebrateGame==='hanzi'){ openHanzi(Hanzi.id); }
  else enterGame(celebrateGame);
});
const modalNextBtn = $('#modalNext');
if(modalNextBtn) modalNextBtn.addEventListener('click', ()=>{
  AudioFX.click(); $('#celebrate').classList.remove('show');
  // 从弹窗直接续下一首：openRhyme 会自动唱，中间不回列表
  if(current==='rhyme' && Rhyme.id) openRhyme(nextRhymeId());
  else go('home');
});
$('#celebrateHome').addEventListener('click', ()=>{
  AudioFX.click(); $('#celebrate').classList.remove('show'); go('home');
});

/* ================= 家长门 ================= */
// 两位数乘法 + 手动输入：宝宝乱按命中率约 1%，答错冷却 2 秒。
// 冷却必须走 performance.now()（第九批）：改前用 Date.now()，把系统时间往前调 30 秒，
// 锁定期内键盘立刻恢复能按（2 秒防爆破没了）；往回调一小时，换题定时器早就走了、
// 键盘却一直判成「还在锁」，家长一小时打不开家长中心
let gateCb = null, gateAns = '', gateIn = '', gateLockUntil = 0, gateTimer = 0;
function gateQuestion(){
  const a = 4+Math.floor(Math.random()*6), b = 4+Math.floor(Math.random()*6);
  gateAns = String(a*b); gateIn = '';
  $('#gateQ').textContent = a+' × '+b+' = ?';
  renderGateIn();
}
function renderGateIn(wrong){
  const el = $('#gateIn');
  el.textContent = gateIn.padEnd(gateAns.length, '_');
  el.classList.toggle('wrong', !!wrong);
}
function openGate(cb){
  gateCb = cb; gateLockUntil = 0; clearTimeout(gateTimer);
  gateQuestion();
  $('#gateHint').textContent = '输入答案即可进入';
  $('#gate').classList.add('show');
}
function closeGate(){ $('#gate').classList.remove('show'); clearTimeout(gateTimer); gateCb = null; }
$('#gatePad').innerHTML = ['1','2','3','4','5','6','7','8','9','C','0','←'].map(k=>
  '<button type="button" data-k="'+k+'"'+(k==='C'||k==='←'?' class="fn"':'')+'>'+(k==='C'?'清除':k)+'</button>').join('');
$('#gatePad').addEventListener('click', e=>{
  const b = e.target.closest('[data-k]'); if(!b || perfMs()<gateLockUntil) return;
  const k = b.dataset.k;
  AudioFX.click();
  if(k==='C') gateIn = '';
  else if(k==='←') gateIn = gateIn.slice(0,-1);
  else if(gateIn.length<gateAns.length) gateIn += k;
  renderGateIn();
  if(gateIn.length<gateAns.length) return;
  if(gateIn===gateAns){
    AudioFX.success();
    const cb = gateCb; closeGate();
    if(cb) cb();
  }else{
    AudioFX.gentle();
    renderGateIn(true);
    gateLockUntil = perfMs()+2000;
    $('#gateHint').textContent = '不对哦，2 秒后换一道题';
    gateTimer = setTimeout(()=>{ gateQuestion(); $('#gateHint').textContent = '输入答案即可进入'; }, 2000);
  }
});
$('#gateCancel').addEventListener('click', ()=>{ AudioFX.click(); closeGate(); });

/* ================= 休息屏 ================= */
let restActive = false, restFrom = '', restCeleb = false;
function showRest(){
  if(restActive) return;
  restActive = true;
  restFrom = current;
  restCeleb = $('#celebrate').classList.contains('show');
  $('#celebrate').classList.remove('show');   // 庆祝屏压在休息屏上面，先收起来，解锁再放回去
  // 赏析卡是 z50 的覆盖层，休息屏 z55 能压住它，但解锁后它会留在原地把诗词屏盖死，
  // 后台的「接着念」还会在卡片后面出声；到点休息时一并收掉
  $('#poemTalk').classList.remove('show');
  clearTimers();
  Poem.seq++; Poem.playing=false; Story.seq++; Story.playing=false;
  Hanzi.playing = false;   // 「变一变」那条 7.6s 的定时器也掐了，不清掉这个标记按钮就再也按不动
  // 化字渐变的 morph-a 是挂在元素上的，定时器一掐就没人把它摘掉：解锁回来第三格
  // 会永远停在古文字、汉字不显影。切后台那条路已经这么收了，到点休息也得收
  document.querySelectorAll('#wrap-hanzi .hz-stage.morph-a').forEach(el=>el.classList.remove('morph-a'));
  if(current==='music') stopAuto(true);   // 自动弹那串定时器同理，顺手把按钮退回「自动弹」，半截进度条也别留着
  if(current==='rhyme') stopRhyme(); else { Rhyme.playing = false; Rhyme.mode = ''; }
  // 跟读的麦克风不归 later 管，clearTimers 掐不到：不在这里收，休息屏期间还在录，
  // 解锁后旧采样窗口还会把新一次的录音当场关掉，孩子怎么读都没星
  repeatStop();
  // 拖拽的 ghost 挂在 body 上、形状飞回家的 clone 和奖励星星挂在 app 上，
  // 都不随各屏重建消失，z-index 还高过休息屏。到点那一刻正好在拖食物或看星星飞，
  // 光掐定时器会把它留在夜空中
  feedDrag = null;
  document.querySelectorAll('.feed-ghost,.fly-clone,.fly-star').forEach(n=>n.remove());
  document.querySelectorAll('#wrap-feed .feed-food.taken').forEach(n=>n.classList.remove('taken'));
  const hotDrop = $('#feedDrop'); if(hotDrop) hotDrop.classList.remove('hot');
  hush();
  paintPoemBtn(); paintStoryBtn();
  $('#rest').classList.add('show');
  speak(nm('{n}，该休息啦。'));
}
function hideRest(){ restActive=false; $('#rest').classList.remove('show'); }
// 从家长中心退回乐园时，如果今天已经到点，至少再给 5 分钟——家长刚验过身份，
// 不该一出门就把孩子按回休息屏。家长可能顺手把限额调到比已用时间还小，
// 所以按「从现在起再玩 5 分钟」反算 extraMin，而不是简单 +5（那样下一秒还会弹）。
function leaveParent(){
  const limit = limitSec();
  if(limit>0 && S.today.seconds>=limit){
    // 硬顶（第二十一批）：限额+延长合计不许越过 LIMIT_MAX，反算 LIMIT_STEP 分钟时先掐到「还能延长多少」
    const room = LIMIT_MAX - S.limitMin;
    const need = Math.min(Math.ceil((S.today.seconds+LIMIT_STEP*60)/60) - S.limitMin, room);
    // 报的是真的加上去几分钟：家长把限额往下拨过（30→25 而她已经玩了 30 分钟）时，need 会比 LIMIT_STEP 大得多，
    // 而家长中心那行紧跟着就写「含延长 need 分钟」——从前这两处一个说 5、一个说 25（第二十九批实测）
    const add = need - S.extraMin;
    if(add>0){ S.extraMin=need; save(); toast('已延长 '+add+' 分钟，从现在起还能玩约 '+LIMIT_STEP+' 分钟'); }
    else if(S.extraMin>=room) toast('今日 '+limitMaxLabel()+'已用完');   // 已封顶：回乐园下一拍就弹休息屏，跟家长说清楚
  }
  go('home');
}
// 到点休息时 clearTimers 把「下一题 / 下一段 / 翻回那两张牌」全掐了，locked 标记却留在原地，
// 解锁回到那一屏就是满屏按钮按什么都没反应。这里按屏型把断掉的那一步补完，让娃接着玩下去。
function resumeAfterRest(){
  if(restCeleb){ $('#celebrate').classList.add('show'); return; }   // 星星已经入账，只把庆祝屏重新亮出来
  if(restFrom!==current) return;                                    // 家长已经把孩子带回首页了
  // 正在答题或还停在列表页时别插嘴：那两态各自有按钮，念回正文会把孩子刚看的题目盖掉
  const reading = w => { const el=$(w); return el && !el.classList.contains('is-list') && !el.classList.contains('is-quiz'); };
  if(quizPending){ const f=quizPending; quizPending=null; f(); return; }
  // 音乐弹完那一笔：等旁白的定时器被 clearTimers 掐了，休息屏又不走 go()，没人补就永久丢星星
  if(musicPending){ const f=musicPending; musicPending=null; f(); return; }
  if(current==='story'){
    if(Story.id && !Story.done && !Story.playing && reading('#wrap-story')) storySpeak();
    return;
  }
  if(current==='poem'){
    const p = POEMS.find(x=>x.id===Poem.id);
    if(p && !Poem.done && !Poem.playing && reading('#wrap-poem')) poemRead(p, Poem.at);   // 接着被掐断那一句念，不从头再来
    return;
  }
  if(current==='memory'){
    if(!Memory.pairs || !Memory.cards.length) return;   // 没真正开局就别重画，否则 matched(0)>=pairs(0) 会白送一次完成
    if(Memory.open.length===2){
      const a=Memory.open[0], b=Memory.open[1];
      if(a.k===b.k){ a.done=b.done=true; Memory.matched++; recordSkill('memory',true); rightAnswer('memory',null); }
      a.up=b.up=false; Memory.open=[];
    }
    // 休息把「先看一眼」的倒计时掐了：回来时若还在看牌阶段，牌得先全翻起来，
    // 锁也得留着——不然孩子能趁倒计时把牌一张张点开，等于提前偷看
    if(Memory.peeking) Memory.cards.forEach(c=>c.up=true);
    Memory.lock = !!Memory.peeking;
    renderMemory();   // 顺手把「先看一眼」的倒计时接上（peeking 时它自己会重跑）
    if(Memory.matched>=Memory.pairs) later(()=>completeGame('memory'), 700);
    save();
    return;
  }
  if(current==='feed'){
    feedDrag = null;
    if(Feed.locked){ Feed.round++; if(Feed.round>=Feed.total) completeGame('feed'); else feedRound(); }
    return;
  }
  if(current==='puzzle'){
    if(Puzzle.locked){ Puzzle.round++; if(Puzzle.round>=Puzzle.total) completeGame('puzzle'); else puzzleRound(); }
    return;
  }
  if(GAME_IDS.includes(current) && Round.game===current && Round.locked && Round.i<Round.total) nextRound();
}
$('#restUnlock').addEventListener('click', ()=>{
  AudioFX.click();
  openGate(()=>{
    // 只有真的到点才记这 5 分钟：家长中心的「立即休息」只是提前锁屏，
    // 孩子本来还有时间，解锁后不该把当天的限额悄悄加长。
    // 硬顶（第二十一批）：到顶就不再解锁——不然孩子刚回屋，下一拍 tick 又把他按回休息屏，来回闪
    const limit = limitSec();
    const room = LIMIT_MAX - S.limitMin;
    const atLimit = limit>0 && S.today.seconds>=limit;
    if(atLimit && S.extraMin>=room){ toast('今天最多 '+limitMaxLabel()+'，明天再来'); return; }
    const beforeExtra = S.extraMin;
    if(atLimit) S.extraMin = Math.min(S.extraMin + LIMIT_STEP, room);
    hideRest();
    save();
    resumeAfterRest();
    // 不再另外播「再继续玩 5 分钟吧」：接回去的那一屏自己会开口，两句叠在一起孩子分不清在听哪个
    // 「已延长 N 分钟」报的是盘上真加上去的那个数：顶格前一格（limitMin=118）只能再给 2 分钟，
    // 从前这里照样说「已延长 5 分钟」——答应 5 只给 2（第二十九批实测）
    toast(atLimit?'已延长 '+(S.extraMin-beforeExtra)+' 分钟，回到刚才的内容':'已解锁，回到刚才的内容');
  });
});
$('#restParent').addEventListener('click', ()=>{
  AudioFX.click();
  openGate(()=>{ hideRest(); go('parent'); });
});
(function makeNightStars(){
  const rest = $('#rest');
  for(let i=0;i<22;i++){
    const s = document.createElement('span');
    s.className='night-star';
    const sz = rnd(2,5);
    s.style.cssText = 'width:'+sz+'px;height:'+sz+'px;left:'+rnd(3,97)+'%;top:'+rnd(3,90)+'%;animation-delay:'+rnd(0,2.4)+'s';
    rest.appendChild(s);
  }
})();

/* ================= 家长中心 ================= */
// 家长中心「掌握度」那 20 行按能力分成几组。这份表既渲染家长屏那张卡，也是设计理念卡 4
// 那句「按能力分组」的数字来源（_design-check T14 逐组核对真的上了屏、20 个游戏一个不多一个不少）
const GROUPS = [
  ['认知基础',['animals','colors','counting','shapes','pattern','compare','sort','math']],
  ['观察与思维',['shadow','mix','order','puzzle']],
  ['听记与自理',['listen','feed','memory','music']],
  ['听读学堂',['story','poem','rhyme','hanzi']]
];
const DESIGN = [
  {c:'var(--sunny)', i:'sprout', t:'分龄适配（2-3 / 4-5 岁）', p:'2-3岁：'+adaptSpan('small','opts')+'选1、数到'+adaptSpan('small','countMax')+'、'+adaptSpan('small','shapePool')+'个形状，朗读压到 '+TTS_RATE.small+' 倍速；4-5岁：'+adaptSpan('big','opts')+'选1、数到'+adaptSpan('big','countMax')+'、'+adaptSpan('big','shapePool')+'个形状，朗读 '+TTS_RATE.big+' 倍速。同一套内容，两种难度。音乐琴键不分年龄档：两档进来的琴键、能选的歌、跟弹全都一样。'},
  {c:'var(--sky)', i:'soundOn', t:'语音优先，不识字也能玩', p:'每个指令都有语音朗读 + 图形提示，'+REPLAY_SCREENS.length+'/'+GAME_IDS.length+' 个内容屏自带「再听一遍」键（'+Object.keys(GAME_CFG).length+' 个选择题屏、喂一喂、拼一拼、记忆翻牌）。音乐和诗词/儿歌/汉字/故事四个列表页只在进去时念一句，屏上没有重听键，想再听只能退出去，再进一次。文字只是辅助，界面靠图标和颜色即可导航。'},
  {c:'var(--coral)', i:'hand', t:'大目标 · 容错交互', p:'可点目标的短边不小于 '+TAP_FLOOR+'px，全站只有 '+TAP_EXCEPTIONS.length+' 条例外：'+TAP_EXCEPTIONS.map(e=>e.name+'—'+e.why).join('；')+'。喂一喂同时支持拖拽和点选（点食物再点动物），不让精细动作成为障碍。答错没有惩罚，只有鼓励；错 '+HINT_AFTER+' 次后自动高亮提示。'},
  {c:'var(--sky)', i:'eye', t:'不只是选择题 · 六种新玩法', p:'找影子（图形恒常）、看仔细（颜色+形状双条件）、排排队（大小排序）、听指令（两步/三步听觉记忆）、喂一喂（常识配对+拖拽）、拼一拼（2×2 / 3×3 空间拼图）。每种玩法锻炼的能力不同，家长中心把 '+GAME_IDS.length+' 个游戏按 '+GROUPS.length+' 组能力分开看掌握度（'+GROUPS.map(function(g){return g[0];}).join('、')+'）。'},
  {c:'var(--grass)', i:'star', t:'即时正向反馈', p:'每答对一题：星星飞入计数器 + 彩带 + 音效 + 语音夸奖。一局做几轮按掌握度自动加减：选择题 '+quizSpan()+' 题、喂一喂 '+feedSpan()+' 口、拼一拼 '+spanOf(['small','big'].map(puzzleTotal))+' 幅。完成有庆祝页、贴纸奖励，攒下的星星还能在星星小铺换主题，形成「玩→奖→再玩」循环。'},
  {c:'var(--grape)', i:'lock', t:'家长门 + 时间管理', p:'进入家长区要算一道两位数乘法，孩子无法模仿。默认'+defaults().limitMin+'分钟屏幕时间，到点进入温和的休息屏（夜空+睡觉小熊），家长解锁可延长'+LIMIT_STEP+'分钟；从家长中心退回乐园时若已到点，也会补'+LIMIT_STEP+'分钟。'},
  {c:'var(--orange)', i:'shield', t:'无广告 · 无外链 · 无内购', p:'幼儿界面没有任何跳转、外部链接和真实付费；星星只在本地记账、只能换主题/相框/装扮/花纹，没有真实付费。所有出口都经过家长门，孩子不可能误触到浏览器或商店。'},
  {c:'var(--pink)', i:'wifiOff', t:'离线优先 · 隐私本地', p:'资源全部本地化，无网络也能玩；学习数据只存本机，不收集任何个人信息，符合《未成年人网络保护条例》与 GDPR-K 精神。'},
  {c:'var(--info)', i:'music', t:'声音与内容安全', p:'柔和音效与真实动物录音（来自 Wikimedia Commons，已逐条署名），一键全局静音。内容只含动物、颜色、数字、形状、音乐等安全主题，无任何恐怖/暴力元素。'}
];
function fmtTime(sec){
  const m = Math.floor(sec/60), s = sec%60;
  return m>0 ? m+'分'+s+'秒' : s+'秒';
}
// 屏幕时间的显示口径：0＝不限、LIMIT_MAX＝整小时报「N 小时」，中间用分钟（第十六批，加减号 ±LIMIT_STEP）
// 那个「2 小时」从前是写死在五句话里的（第二十九批）：改 LIMIT_MAX 就等于全线说谎，同第二十七批「12/18 个百分点」那一形状
function limitMaxLabel(){ return LIMIT_MAX%60===0 ? (LIMIT_MAX/60)+' 小时' : LIMIT_MAX+' 分钟'; }
function limitLabel(m){ return m===0?'不限':(m>=LIMIT_MAX?limitMaxLabel():m+' 分钟'); }
// 生效上限（秒）＝限额＋延长。这一句原先抄在五处（meta.js 的 leaveParent/restUnlock/renderParent/
// updateParentLive 加 app.js 的 tick）——第二十九批「一个数两个名字」那个形状的前半段，收成一个函数
function limitSec(){ return S.limitMin>0 ? (S.limitMin+S.extraMin)*60 : 0; }
// 家长中心进度条下面那句「今日已用 …」。**这句曾经有两个写主**：renderParent() 的模板带最后那句
// 「安卓手机建议在系统设置里开启「屏幕固定」…」，而每秒一次的 updateParentLive() 抄的是不带的那份。
// 于是家长每点一下加减号——整屏重渲把那句补回来（320 宽实测 83 字 / 3.9 行），下一拍实时刷新又把它
// 删掉（实测点完后 701~807ms，掉到 52 字 / 2.9 行），屏幕上看到的就是「多出来一行、一闪就没有了」。
// 更要命的是这条建议本身是家长**唯一**能读到「怎么让孩子退不出应用」的地方，被删掉之后就再也回不来。
// 从此只有一个来源，并且只在真的变了的时候才写 DOM（不再每秒拆一次文本节点）
function usageNoteText(){
  const lms = limitSec();
  // 「限额」那个数在同一屏上还出现在读数窗、上一行说明和点完的提示条里，都走 limitLabel。
  // 延长一发生总数就会越过档位口径（120＋15＝135 分钟，limitLabel 会把它报成「2 小时」），
  // 所以只有 extraMin=0 时才跟读数窗共用同一个标签，有延长就老实报分钟数
  return '今日已用 '+fmtTime(S.today.seconds)+(lms>0
    ? ' / 限额 '+(S.extraMin===0 ? limitLabel(S.limitMin) : (S.limitMin+S.extraMin)+' 分钟')+'（含延长 '+S.extraMin+' 分钟）'
    : '（未设限额）')+'。到点后自动进入休息屏，宝宝无法自行跳过。安卓手机建议在系统设置里开启「屏幕固定」，宝宝就退不出本应用。';
}
// 家长中心改称呼：只留汉字/字母/数字，空着退回默认名
function applyName(){
  const el = $('#nameInput');
  if(!el) return S.name;
  const v = clipName(el.value.replace(/[^一-龥A-Za-z0-9·]/g,''));
  S.name = v || '柠檬';
  saveNow();
  return S.name;
}

/* ================= 存档导出 / 导入（零网络） =================
   手机之间只传这一串码，不上传、不请求任何地址。
   格式：QK1:<base64url(原始 deflate)>.<8位校验>  或  QK0:<base64url(JSON)>.<8位校验>
   老包没有导出功能时，手写的纯 JSON（字段名不变）也认。字段名是跨版本契约，别改。
   导出只带下面这些键；导入先整串校验，任何一步不对都不碰现有存档。 */
const SAVE_KEYS = ['stars','earned','stickers','age','sound','limitMin','extraMin','orient','repeatOn','name','learned','skill','history','streak','themes','theme','frames','frame','decors','decor','patterns','pattern','ach','today','resume'];
function fnv1a(u8){
  let h = 0x811c9dc5;
  for(let i=0;i<u8.length;i++){ h ^= u8[i]; h = Math.imul(h, 0x01000193) >>> 0; }
  return ('00000000'+h.toString(16)).slice(-8);
}
function bytesToB64url(u8){
  let bin = '';
  for(let i=0;i<u8.length;i+=0x8000) bin += String.fromCharCode.apply(null, u8.subarray(i, i+0x8000));
  return btoa(bin).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
function b64urlToBytes(s){
  if(!/^[A-Za-z0-9_-]+$/.test(s)) throw new Error('存档码里有不认识的字符');
  let t = s.replace(/-/g,'+').replace(/_/g,'/');
  if(t.length % 4 === 1) throw new Error('存档码长度不对，可能少粘了一段');
  while(t.length % 4) t += '=';
  let bin;
  try{ bin = atob(t); }catch(e){ throw new Error('存档码不是有效的 base64'); }
  const u8 = new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++) u8[i] = bin.charCodeAt(i);
  return u8;
}
async function deflateRaw(u8){
  if(typeof CompressionStream!=='function') return null;   // 基线豁免：这一行本身就是检测，没有原生实现直接退回 QK0
  const st = new Blob([u8]).stream().pipeThrough(new CompressionStream('deflate-raw'));   // 基线豁免：上一行已确认存在，缺了只是码变长，不会报错
  return new Uint8Array(await new Response(st).arrayBuffer());
}
// 纯 JS 的 raw deflate 解压（RFC1951，无 zlib 头），只给老引擎兜底：
// DecompressionStream 要 Chrome 80 / Safari 16.4，而 iOS 14.1–16.3 压根没有——
// 那台设备上「导入另一台手机导出的存档码」会整条路断掉，而这正是本应用唯一的换机途径。
// 手写而不是退回 QK0：QK0 是 base64 裸 JSON，实测一份 90 天存档要 9 千多字符，家长粘不进微信。
// 只走「一位一位走哈夫曼树」的朴素解法，代码短、不容易错；存档最多几十 KB，慢一点无所谓。
const INFL_LEN_BASE = [3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258];
const INFL_LEN_EXTRA = [0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0];
const INFL_DIST_BASE = [1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577];
const INFL_DIST_EXTRA = [0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];
const INFL_CLORDER = [16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
const INFL_MAX_OUT = 4 << 20;      // 4MB 上限：存档码没有签名，防止一串坏码把内存撑爆
function inflateRawJS(inp){
  let ip = 0, buf = 0, cnt = 0, op = 0;
  let out = new Uint8Array(Math.min(INFL_MAX_OUT, Math.max(1024, inp.length * 8)));
  function bits(n){
    while(cnt < n){
      if(ip >= inp.length) throw new Error('存档码到这儿就断了');
      buf |= inp[ip++] << cnt; cnt += 8;
    }
    const v = n === 0 ? 0 : (buf & ((1 << n) - 1));
    buf >>>= n; cnt -= n; return v;
  }
  function room(k){
    if(op + k <= out.length) return;
    if(op + k > INFL_MAX_OUT) throw new Error('存档码解出来的内容过大（超过 4MB），拒绝');
    const nb = new Uint8Array(Math.min(INFL_MAX_OUT, Math.max(out.length * 2, op + k)));
    nb.set(out.subarray(0, op)); out = nb;
  }
  // 规范哈夫曼（RFC1951 3.2.2）：按码长排好，同一长度的码连续递增
  function table(lens){
    const max = lens.reduce((a,b)=>Math.max(a,b), 0);
    if(!max) return ()=>{ throw new Error('存档码里的哈夫曼表是空的'); };
    const cnt2 = new Int32Array(max + 1);
    for(let i=0;i<lens.length;i++) if(lens[i]) cnt2[lens[i]]++;
    const next = new Int32Array(max + 2);
    for(let l=1;l<=max;l++) next[l+1] = (next[l] + cnt2[l]) << 1;
    const map = {};
    for(let i=0;i<lens.length;i++){
      const L = lens[i]; if(!L) continue;
      map[(L << 16) | next[L]] = i; next[L]++;
    }
    return function(){
      let code = 0;
      for(let l=1;l<=max;l++){
        code = (code << 1) | bits(1);
        const v = map[(l << 16) | code];
        if(v !== undefined) return v;
      }
      throw new Error('存档码里的哈夫曼码坏了');
    };
  }
  function copyBack(len, dist){
    if(dist > op) throw new Error('存档码里的回指距离超出已解出的数据');
    room(len);
    for(let k=0;k<len;k++) out[op] = out[op - dist], op++;   // 允许 len > dist（重叠拷贝）
  }
  function blocks(lit, dist){
    for(;;){
      const sym = lit();
      if(sym === 256) return;
      if(sym < 256){ room(1); out[op++] = sym; continue; }
      const i = sym - 257;
      if(i < 0 || i >= INFL_LEN_BASE.length) throw new Error('存档码里的长度码越界');
      const len = INFL_LEN_BASE[i] + bits(INFL_LEN_EXTRA[i]);
      const di = dist();
      if(di < 0 || di >= INFL_DIST_BASE.length) throw new Error('存档码里的距离码越界');
      copyBack(len, INFL_DIST_BASE[di] + bits(INFL_DIST_EXTRA[di]));
    }
  }
  const LIT_FIXED = (()=>{ const a = new Array(288).fill(0);
    for(let i=0;i<144;i++) a[i]=8; for(let i=144;i<256;i++) a[i]=9;
    for(let i=256;i<280;i++) a[i]=7; for(let i=280;i<288;i++) a[i]=8; return a; })();
  const DIST_FIXED = (()=>{ const a = new Array(30).fill(5); return a; })();
  let last = 0;
  do{
    last = bits(1);
    const type = bits(2);
    if(type === 0){
      bits(cnt & 7);                                  // 字节对齐：丢掉本字节剩下的位
      const len = bits(16), nlen = bits(16);
      if(((len ^ 0xFFFF) & 0xFFFF) !== nlen) throw new Error('存档码里的存储块长度校验不对');
      room(len);
      for(let k=0;k<len;k++) out[op++] = bits(8);
    } else if(type === 1) blocks(table(LIT_FIXED), table(DIST_FIXED));
    else if(type === 2){
      const hlit = bits(5) + 257, hdist = bits(5) + 1, hclen = bits(4) + 4;
      if(hlit > 288 || hdist > 30) throw new Error('存档码里的码表过大');
      const cl = new Array(19).fill(0);
      for(let i=0;i<hclen;i++) cl[INFL_CLORDER[i]] = bits(3);
      const read = table(cl), lens = [];
      while(lens.length < hlit + hdist){
        const s = read();
        if(s < 16) lens.push(s);
        else if(s === 16){ if(!lens.length) throw new Error('存档码里的码表开头就是重复码');
          const prev = lens[lens.length-1]; for(let k=0,r=3+bits(2);k<r;k++) lens.push(prev); }
        else if(s === 17){ for(let k=0,r=3+bits(3);k<r;k++) lens.push(0); }
        else if(s === 18){ for(let k=0,r=11+bits(7);k<r;k++) lens.push(0); }
        else throw new Error('存档码里的码表符号越界');
      }
      blocks(table(lens.slice(0, hlit)), table(lens.slice(hlit, hlit + hdist)));
    } else throw new Error('存档码里的压缩块类型不认识');
  } while(!last);
  return out.subarray(0, op);
}
async function inflateRaw(u8){
  if(typeof DecompressionStream === 'function'){   // 基线豁免：DecompressionStream（Safari 16.4+）——下面有纯 JS 兜底
    const st = new Blob([u8]).stream().pipeThrough(new DecompressionStream('deflate-raw'));   // 基线豁免：同上，新引擎走原生更快
    return new Uint8Array(await new Response(st).arrayBuffer());
  }
  return inflateRawJS(u8);
}
function pickSaveKeys(o){
  if(!o || typeof o!=='object' || Array.isArray(o)) throw new Error('存档码不是对象');
  const out = {}; let hit = 0;
  SAVE_KEYS.forEach(k=>{ if(Object.prototype.hasOwnProperty.call(o,k)){ out[k] = o[k]; hit++; } });
  if(!hit) throw new Error('这不是奇趣乐园的存档码（一个已知字段都没有）');
  if('stars' in out && (typeof out.stars!=='number' || !isFinite(out.stars))) throw new Error('存档里的星星数不是数字');
  return out;
}
async function encodeSaveCode(){
  saveNow();
  const data = {};
  SAVE_KEYS.forEach(k=>{ if(S[k]!==undefined) data[k] = S[k]; });
  const raw = new TextEncoder().encode(JSON.stringify(data));
  let body = raw, ver = 'QK0';
  try{ const z = await deflateRaw(raw); if(z && z.length < raw.length){ body = z; ver = 'QK1'; } }catch(e){}
  return ver + ':' + bytesToB64url(body) + '.' + fnv1a(body);
}
async function decodeSaveCode(text){
  const t = String(text||'').replace(/\s+/g,'');
  if(!t) throw new Error('存档码是空的');
  if(t.charAt(0) === '{'){
    let o;
    try{ o = JSON.parse(t); }catch(e){ throw new Error('存档码不是完整的 JSON，可能少粘了一段'); }
    return pickSaveKeys(o);
  }
  const m = t.match(/^QK([01]):([A-Za-z0-9_-]+)\.([0-9a-fA-F]{8})$/);
  if(!m) throw new Error('存档码格式不对（应以 QK1: 或 QK0: 开头）');
  const body = b64urlToBytes(m[2]);
  if(bytesToB64url(body) !== m[2]) throw new Error('存档码校验不过，可能少粘或改动了字符');
  if(fnv1a(body) !== m[3].toLowerCase()) throw new Error('存档码校验不过，可能少粘或改动了字符');
  let raw = body;
  if(m[1] === '1'){
    // 报错要说清是「码坏了」还是「这台设备解不了」：原来的文案把两者混成「可能没粘完整」，
    // 家长会在两串完全正确的码之间反复重粘 4000 个字符
    try{ raw = await inflateRaw(body); }
    catch(e){ throw new Error('存档码解不开：' + (String((e && e.message) || e).slice(0, 40))); }
  }
  let o;
  try{ o = JSON.parse(new TextDecoder().decode(raw)); }catch(e){ throw new Error('存档码内容不是合法 JSON'); }
  return pickSaveKeys(o);
}
// 先整串解出来、验过，再替换内存与存档；中途任何异常都把 S 换回原对象
function applySaveData(data){
  const prev = S;
  S = Object.assign(defaults(), data);
  try{ normalize(); reconcileLearned(); }
  catch(e){ S = prev; throw new Error('存档内容读不懂，已保持原样'); }
  // 家长明说要换成这一份：别让第九批的多窗口接管把它当成「别的窗口写的」退回去
  syncDiskBaseline();
  saveNow();
  applyTheme(); applyPattern(); applyOrient(); renderSoundBtn(); updateStars();
  // 导进来的存档可能把年龄档换了：安卓壳的系统语音倍速是原生侧的一次性设置，
  // 不在这里重推，恢复完还按旧档的语速念（2-3 岁会偏快）
  syncTtsRate();
  checkAch(); saveNow();
  if(current === 'parent') renderParent();
}
let backupSeq = 0, msgSeq = 0;
// 提示框只有一个，迟到的话不许盖掉更新的那句：backupExport 要 `await` 编码、还要 `await` 剪贴板，
// 真机 WebView 上这几百毫秒到几秒很正常（审查第二十三批在 CI 上就撞到 clipboard 被拒得晚：
// 家长点了「从存档码恢复」，屏上挂着的还是随后才落地的「已导出 2308 个字符，没自动复制成…」，
// 刚写的「已恢复：星星 9 …」整条被冲掉）。所以每次家长动作领一个号，写提示时号已经不是最新就闭嘴。
function backupSay(msg, ok, m){
  if(m !== undefined && m !== msgSeq) return;
  const el = $('#backupMsg');
  if(!el) return;
  el.textContent = msg;
  el.style.color = ok ? 'var(--ink-soft)' : 'var(--danger-d)';
}
async function backupExport(){
  AudioFX.click();
  const m = ++msgSeq;
  try{
    const code = await encodeSaveCode();
    const out = $('#backupOut');
    // 码照样摊给家长（早退会让他拿不到东西），但不再抢焦点：这中间他可能正在输入框里粘存档码
    if(out){ out.hidden = false; out.value = code; if(m === msgSeq){ out.focus(); out.select(); } }
    let copied = false;
    try{
      if(navigator.clipboard && navigator.clipboard.writeText){ await navigator.clipboard.writeText(code); copied = true; }
    }catch(e){}
    if(m !== msgSeq) return;
    if(!copied){ try{ copied = document.execCommand('copy'); }catch(e){} }
    backupSay('已导出 '+code.length+' 个字符，'+(copied?'已复制到剪贴板':'没自动复制成，请长按上面的码手动复制')+'。用微信发给自己，别只存截图。', true, m);
  }catch(e){
    backupSay('导出失败：'+((e && e.message) || e), false, m);
  }
}
// 导入是「整份覆盖」的破坏性操作，以前一次点击就生效（审查第七批）：实测把一串三个月前的旧码
// 粘进来点一下，本机 800 颗星 / 90 天归档 / 14 张贴纸当场换成 12 星 / 3 天，提示还只写「已恢复」，
// 家长根本看不出来出事了，而且没有任何反悔路 —— 同一页的「清空演示数据」尚且要按两次。
// 现在：本机有东西可丢时先要一次确认，真覆盖了再把被覆盖的那份留在内存里供换回。
// 新机器（空档）不弹确认，换机恢复这条主路径不能白添一次点击。
let importArmed = false, undoRaw = '', undoPrev = null;
function hasProgress(){ return S.stars>0 || S.history.length>0 || S.stickers.length>0 || S.today.seconds>0; }
function snapProgress(){ return {stars:S.stars, stickers:S.stickers.length, history:S.history.length}; }
function disarmImport(){
  importArmed = false;
  const b = document.querySelector('[data-action="backup-import"]');
  if(b) b.innerHTML = icon('check',18)+'从存档码恢复';
}
async function backupImport(){
  AudioFX.click();
  const seq = ++backupSeq, m = ++msgSeq;
  const inp = $('#backupIn');
  const btn = document.querySelector('[data-action="backup-import"]');
  const code = inp ? inp.value : '';
  // 确认状态跟着屏幕走：renderParent 会把这个按钮重建一遍，光看标记会出现在
  // 「按钮写着从存档码恢复、点一下就生效」的窗口（和 wipeArmed 那个坑同一类）
  if(hasProgress() && (!importArmed || !btn || btn.textContent.indexOf('确认')<0)){
    importArmed = true;
    if(btn) btn.innerHTML = icon('check',18)+'再点一次确认覆盖';
    backupSay('本机现在有进度：星星 '+S.stars+' · 贴纸 '+S.stickers.length+' · 归档 '+S.history.length
      +' 天。恢复会整份覆盖掉它。确定要用这串码就再点一次；想先留住现在的，点上面的「导出存档码」。', false, m);
    setTimeout(()=>{ if(seq===backupSeq) disarmImport(); }, 15000);
    return;
  }
  disarmImport();
  const hadProgress = hasProgress();
  try{
    const data = await decodeSaveCode(code);
    if(seq !== backupSeq) return;
    // 只在真有可能丢东西时留这一份；换机到新手机上本机本来就是空的，留个「换回空白档」只会看都看不懂
    undoRaw = hadProgress ? JSON.stringify(S) : ''; undoPrev = hadProgress ? snapProgress() : null;
    applySaveData(data);
    if(inp) inp.value = '';
    backupSay('已恢复：星星 '+S.stars+' · 贴纸 '+S.stickers.length+' · 成就 '+achCount()+' · 连续 '+streakDays()
      +' 天。' + (undoPrev ? '原来那份（星星 '+undoPrev.stars+' · 归档 '+undoPrev.history+' 天）还能换回，见上面那条。' : ''), true, m);
  }catch(e){
    if(seq !== backupSeq) return;
    undoRaw = ''; undoPrev = null;
    backupSay('没有导入：'+((e && e.message) || e)+'。现有存档没动。', false, m);
  }
}
// 换回被覆盖的那份：两份互换，所以家长可以来回比对，不会一按就把自己绕进去
function backupUndo(){
  AudioFX.click();
  if(!undoRaw) return;
  const seq = ++backupSeq, m = ++msgSeq;
  let prev;
  try{ prev = JSON.parse(undoRaw); }
  catch(e){ undoRaw=''; undoPrev=null; if(current==='parent') renderParent(); return; }
  const cur = JSON.stringify(S);
  disarmImport();
  applySaveData(prev);
  undoRaw = cur; undoPrev = snapProgress();
  if(seq !== backupSeq) return;
  backupSay('已换回：星星 '+S.stars+' · 贴纸 '+S.stickers.length+' · 归档 '+S.history.length
    +' 天。要再换回刚才那份，点上面那个按钮。', true, m);
}


// 每条真实录音的原文件与作者——CC BY / CC BY-SA 的许可要求署名，这份清单就是署的地方。
// 第一列是动物键：从前只有四列，靠「数组顺序 == js/sound.js 的 CALL_FILE 键顺序」对齐磁盘文件，
// 谁调一次顺序就会把作者署到别的动物名下，屏上看不出来、也没有任何体检发现得了（审查第三十批）。
// 现在逐条带键，由 tools/_sound-credit-check.mjs V2/V3 拿键对账 audio/z_<键>.mp3 与 README 那张表。
const SOUND_CREDITS = [
  ['cat','猫','Meow of a pleading cat.oga','Heismark','公有领域'],
  ['dog','狗','Dog barking.webm','Dr. Nono YesMaybe','CC BY-SA 4.0'],
  ['duck','鸭','Pekin duck &amp; mallard.ogg','WaderClub','CC BY-SA 4.0'],
  ['cow','牛','Cow in Vezo.ogg','Gasybeaugosse2020','CC0'],
  ['frog','青蛙','Single Frog Croak.oga','MichaeltheFox8621','CC BY-SA 4.0'],
  ['lion','狮子','Lion sound effect.wav','Zagzav12','CC0'],
  ['bear','熊','Bear growl.ogg','Shizhao','CC BY 3.0'],
  ['rabbit','兔子','Rabbit oinks and squeaks.wav','kessir','CC0'],
  ['tiger','老虎','Tiger sound effect.wav','Zagzav12','CC0'],
  ['bird','小鸟','Birdsong mild sunny day.ogg','stephan','公有领域'],
  ['goose','鹅','Greylag Goose (Anser anser) - Bærum, Norway 2021-04-03.mp3','Ryan Hodnett','CC BY-SA 4.0'],
  ['monkey','猴子','Vervet Monkey (Chlorocebus pygerythrus) (W CERCOPITHECUS AETHIOPS R2 C2).ogg','British Library','CC BY 4.0'],
  ['horse','马','Wiehern.ogg','Hü.','公有领域'],
  ['pig','猪','Pig grunt - Erdie.ogg','erdie','CC BY 3.0']
];
// 下面三个数是「声音来源」那句要报给家长的，全部从 js/sound.js 的两张表现算（审查第三十批）：
// 从前写的是「剪到 2 秒上下、峰值统一到 −4dBFS」，而逐条解码实测最短 0.67 秒（小猪）、最长 2.29 秒（马），
// 峰值最响 −3.47dBFS（还是小猪）、14 条之间散开 1.27dB——家长照着「2 秒 / −4」核，条都对不上。
function callSpanLabel(){
  const s = Object.keys(AudioFX.callStats().seconds).map(k=>AudioFX.callStats().seconds[k]);
  return Math.min.apply(null,s).toFixed(1)+'~'+Math.max.apply(null,s).toFixed(1);
}
// 峰值上限往「响」的方向取整（−3.47 → −3），屏上说的是「不高于」，取反方向就成了假话
function callPeakLabel(){
  const p = Object.keys(AudioFX.callStats().peakDb).map(k=>AudioFX.callStats().peakDb[k]);
  return '−'+Math.abs(Math.ceil(Math.max.apply(null,p)));
}
// 「哪几样动物还没有现成录音」：拿游戏里那些带叫声的动物与 CALL_SECONDS 对差，不写死名字
function callMissingSay(){
  const s = AudioFX.callStats().seconds;
  const miss = [];
  ANIMALS.concat(FEED_PAIRS).forEach(a=>{ if(a.sound && !(a.sound in s) && miss.indexOf(a.name)<0) miss.push(a.name); });
  return miss.length ? '只有'+miss.join('、')+'没有现成录音，仍用现场合成的叫声兜底' : '每一种动物都有现成录音';
}

function renderParent(){
  importArmed = false;   // 这一屏整块重建，「再点一次确认覆盖」的按钮文字会回到默认，标记必须跟着清
  const t = S.today;
  const limit = limitSec();
  const pct = limit>0 ? Math.min(100, t.seconds/limit*100) : 0;
  const chart = GAME_IDS.map((id,i)=>{
    const g = GAMES.find(x=>x.id===id);
    const sec = t.per[id].sec;
    return {id, name:g.name, sec, c:g.c};
  });
  const maxSec = Math.max(1, ...chart.map(x=>x.sec));
  const chartHTML = chart.every(x=>x.sec===0)
    ? '<div class="chart-empty">今天还没有游戏记录，先去玩一局吧！</div>'
    : chart.map(x=>'<div class="chart-row" data-chart="'+x.id+'"><span class="cl">'+x.name+'</span><span class="track"><span class="bar" style="--c:'+x.c+';width:'+Math.max(x.sec>0?6:0, x.sec/maxSec*100)+'%"></span></span><span class="cv">'+fmtTime(x.sec)+'</span></div>').join('');
  // 今日完成清单：只认四类听读内容，游戏记录在下面的时长条里
  const itemPools = {story:STORIES, poem:POEMS, rhyme:RHYMES, hanzi:HANZI};
  const doneToday = S.today.items.map(k=>{
    const cut = k.indexOf(':');
    if(cut < 1) return null;
    const kind = k.slice(0,cut), id = k.slice(cut+1);
    // 导入码里的 items 是自由字符串：kind 写成 constructor / __proto__ 时，
    // 用对象字面量取池子会拿到 Object 的原型函数，再 .find 就是白屏（2026-12-08）
    const pool = Object.prototype.hasOwnProperty.call(itemPools, kind) ? itemPools[kind] : null;
    const x = pool && pool.find(y=>y.id===id);
    return x ? ({label:{story:'故事',poem:'诗词',rhyme:'儿歌',hanzi:'汉字'}[kind], title:x.title||x.char}) : null;
  }).filter(Boolean);
  const doneHTML = '<div class="usage-note">'+(doneToday.length
    ? '今天完成：'+doneToday.map(x=>x.label+'《'+esc(x.title)+'》').join('、')
    : '今天还没有完成新的听读内容；听完一篇并答对题，就会记在这里。')+'</div>';
  // 比今天还晚的日子不画（设备改过时间时会留下这种归档），否则末尾 6 格里会出现「未来那天」；
  // 等于今天的那格也不画，下面另挂今天的实时值 —— 归档里残留的今天（改过系统时间会留下）
  // 和屏幕上当前的今天是两个数，两个都画就出现同一日期两根柱子（第二十六批实测：12/10 7分0秒 + 12/10 5分0秒）
  const recent = mergeHistory(S.history.filter(h=>h.date < S.today.date)).slice(-6)
    .concat([{date:S.today.date, sec:S.today.seconds}]);
  const maxR = Math.max(1, ...recent.map(d=>d.sec));
  const trendHTML = recent.map(d=>'<div class="chart-row"><span class="cl">'+esc(String(d.date||'').slice(5).replace('-','/'))+'</span><span class="track"><span class="bar" style="--c:var(--sky);width:'+Math.max(d.sec>0?6:0, d.sec/maxR*100)+'%"></span></span><span class="cv">'+fmtTime(d.sec)+'</span></div>').join('');
  // 存不上 / 读坏了必须说出来（审查第六批）。以前 writeSave 的 catch 是空的，家长只会觉得
  // 「应用把数据弄丢了」，而真实原因常常是 Safari 无痕模式或浏览器禁用了本地存储
  const saveWarnHTML = (saveFail>0 || brokenSave)
    ? '<div class="save-warn">'+
        (saveFail>0 ? '<b>这台设备现在存不住存档</b>（写本地存储已经失败 '+saveFail+' 次）。Safari 无痕模式、浏览器禁用本地存储、存储被清满都会这样。'
          + '现在屏幕上的星星和成就只在内存里，一退出就没了 —— 要留住就立刻点下面的「导出存档码」。<br>' : '')+
        (brokenSave ? '<b>上次读到的存档是坏的</b>，这次是从头开始玩的。坏的那份没有删，原样留在本机（键名 qiqu-v1-broken）。' : '')+
      '</div>'
    : '';
  // 时钟被拧过时告诉家长一声（审查第八批）。不写「已拦截」这种大话，只说清今天怎么处理
  const clockHTML = S.clockJump>0
    ? '<div class="clock-note">'+icon('clock',16)+'今天检测到设备时间被改过 <b>'+S.clockJump+' 次</b>（日期跳到了没走到的那天，'
      +'或往回退过）。为防「改日期就能多玩一会儿、多攒 60 颗星」，<b>今日已用时长、星星上限和延长分钟都按原来那份继续算</b>，'
      +'没有重新开始，也没有为那些凭空多出来的一天打卡。如果只是出国换了时区或系统自动校时，这条忽略即可。</div>'
    : '';
  // 两个窗口同时开过一次也写明白（第九批）。接管是静默的，家长只看见数字跳了一下会以为是 bug
  const tabHTML = multiTab>0
    ? '<div class="clock-note">'+icon('refresh',16)+'这台浏览器上有 <b>另一个窗口</b>也在用这份存档，本窗口已跟随那一份进度'
      +'（共 <b>'+multiTab+' 次</b>）。同一个存档同时开两处，进度会互相盖掉 —— <b>一次只留一个窗口</b>，'
      +'用完就关掉；换设备请用「导出存档码」，不要靠两个窗口来回切。</div>'
    : '';
  // 被覆盖的那份进度还能取回（审查第七批）。只在内存里，落第二条 localStorage 会把存档体积翻倍
  const undoHTML = undoRaw
    ? '<div class="undo-row">'+icon('back',16)+'屏幕上这份是刚恢复进来的。本机原来的进度（星星 '+undoPrev.stars
      +' · 贴纸 '+undoPrev.stickers+' · 归档 '+undoPrev.history+' 天）还留在这一个页面里，点一下就能换回去；'
      +'关掉这一屏或重开应用就没了，要长期留着请点上面的「导出存档码」复制走。'+
      '<button class="undo-btn" type="button" data-action="backup-undo">换回原来那份</button></div>'
    : '';
  // 清空的那一份也留一次退路（审查第二十二批）。清空要 reload，内存那份活不下来，
  // 所以只能单独落一个键 —— 第七批「不落第二条 localStorage」那条权衡在这里要让一步：
  // 副本只在「清掉之后、换回或再清一次之前」存在（实测一份 3.4KB，_wipe-check 当场打出字符数），换到的是一次误清能救回来
  const wipeUndoHTML = (()=>{
    let raw = ''; try{ raw = localStorage.getItem(WIPE_UNDO_KEY) || ''; }catch(e){ return ''; }
    if(!raw) return '';
    let d = null; try{ d = JSON.parse(raw); }catch(e){ return ''; }
    if(!d || typeof d !== 'object' || !(d.stars>0 || (d.history||[]).length || (d.stickers||[]).length)) return '';
    return '<div class="undo-row">'+icon('back',16)+'刚才清掉的进度还留在这台手机上（星星 '+Math.floor(num(d.stars))
      +' · 贴纸 '+(d.stickers||[]).length+' · 归档 '+(d.history||[]).length+' 天）。点一下整份换回；'
      +'副本只留这一份，换回后即删除，清空之后又新玩的那一点会被盖掉。'+
      '<button class="undo-btn" type="button" data-action="wipe-undo">换回刚才清掉的进度</button></div>';
  })();
  $('#wrap-parent').innerHTML =
    '<div class="parent-sec"><h3>'+icon('heart',22)+'宝宝的名字</h3>'+
      '<div class="name-row">'+
        '<input class="name-input" id="nameInput" type="text" maxlength="6" autocomplete="off" inputmode="text" value="'+esc(S.name)+'" aria-label="宝宝的名字">'+
        '<button class="p-btn" type="button" data-action="save-name" style="--c:var(--sunny);--cd:var(--sunny-d)">'+icon('check',18)+'改好了</button>'+
      '</div>'+
      '<div class="usage-note">语音里会直接叫她：「'+esc(nick())+'，今天推荐玩什么」。最多 6 个字（汉字、字母都行），只存在本机；空着或写歪了符号就退回「柠檬」。改完小熊立刻用新名字打招呼。</div>'+
    '</div>'+
    '<div class="parent-sec"><h3>'+icon('sprout',22)+'年龄模式</h3>'+
      '<div class="age-pill" id="agePill">'+
        '<button type="button" data-age="small" class="'+(S.age==='small'?'on':'')+'">'+icon('sprout',16)+'2-3岁</button>'+
        '<button type="button" data-age="big" class="'+(S.age==='big'?'on':'')+'">'+icon('rocket',16)+'4-5岁</button>'+
      '</div>'+
      '<div class="usage-note">这一档决定给孩子的内容：2-3 岁只给简单的、语音放慢，长篇和进阶汉字先收起来；4-5 岁全给。开关原来挂在首页，孩子随手就能切，现在收进家长中心 —— 这是大人定的事。换档后今天的推荐、「接着听」和语音速度都跟着新档走。</div>'+
    '</div>'+
    // 这张卡显的是 t.seconds —— `js/app.js:162` 对**所有**界面累加（首页、家长中心、小铺都算），
    // 只有 per[current] 那一行限 GAME_IDS。所以它不能叫「游戏时长」：家长在这屏读报告 3 分钟，
    // 屏上就多 3 分钟「游戏时长」（第二十六批）。同一屏下面那句 pUsageNote 本来就叫它「今日已用」，
    // 一个数两个名字，改成同一个
    '<div class="parent-sec"><h3>'+icon('chart',22)+'今日陪伴报告</h3>'+
      '<div class="stat-grid">'+
        '<div class="stat-card" style="--c:#FFE9B8"><div class="v" id="pTime">'+fmtTime(t.seconds)+'</div><div class="k">今日使用时长</div></div>'+
        '<div class="stat-card" style="--c:#FFD9D9"><div class="v">'+S.earned+'</div><div class="k">累计星星</div></div>'+
        '<div class="stat-card" style="--c:#D9F2FF"><div class="v">'+t.correct+'</div><div class="k">今日答对</div></div>'+
        '<div class="stat-card" style="--c:#E2F5D3"><div class="v">'+t.completions+'</div><div class="k">完成挑战</div></div>'+
      '</div>'+
      '<div style="height:12px"></div>'+chartHTML+doneHTML+
    '</div>'+
    '<div class="parent-sec"><h3>'+icon('clock',22)+'屏幕时间管理</h3>'+
      '<div class="limit-step">'+
        '<button type="button" data-limit-step="-1" aria-label="减少 '+LIMIT_STEP+' 分钟">−</button>'+
        '<span class="limit-val">'+limitLabel(S.limitMin)+'</span>'+
        '<button type="button" data-limit-step="1" aria-label="增加 '+LIMIT_STEP+' 分钟">＋</button>'+
        '<span class="limit-hint">加减号每次调 '+LIMIT_STEP+' 分钟 · 0 分钟＝不限 · 最多 '+limitMaxLabel()+'</span>'+
      '</div>'+
      '<div class="usage-track"><div class="usage-bar" id="pUsageBar" style="width:'+pct+'%"></div></div>'+
      '<div class="usage-note" id="pUsageNote">'+usageNoteText()+'</div>'+
      clockHTML+tabHTML+
      '<div class="parent-actions">'+
        '<button class="p-btn deep" type="button" data-action="rest-now" style="--cta:var(--grape-d)">'+icon('moonI',18)+'立即休息</button>'+
        '<button class="p-btn" type="button" data-action="back-home" style="--c:var(--sunny);--cd:var(--sunny-d)">'+icon('home',18)+'返回乐园</button>'+
      '</div>'+
    '</div>'+
    '<div class="parent-sec"><h3>'+icon('refresh',22)+'屏幕方向</h3>'+
      '<div class="limit-chips">'+ORIENTS.map(o=>'<button type="button" data-orient="'+o.id+'" class="'+(S.orient===o.id?'on':'')+'">'+o.name+'</button>').join('')+'</div>'+
      '<div class="usage-note">'+(ORIENTS.find(o=>o.id===S.orient)||ORIENTS[0]).hint+' 横屏版式是单独排过的，固定一种方向就不会在玩到一半时突然重排。用浏览器打开时这项由系统控制，装了安卓包才生效。</div>'+
    '</div>'+
    '<div class="parent-sec"><h3>'+icon('mic',22)+'跟读打分（麦克风）</h3>'+
      '<label class="chk-row" for="repeatChk">'+
        '<input type="checkbox" id="repeatChk"'+(S.repeatOn?' checked':'')+'>'+
        '<span class="chk-txt"><b>允许宝宝跟读打分</b><i>勾上后，诗词堂里才会出现「跟我读」：念完一句停下来等宝宝读，按读多长给 1-3 颗星。默认关，不勾就完全听不到麦克风。</i></span>'+
      '</label>'+
      '<div class="usage-note">麦克风只在本机开着，声音不录音、不落盘、不上传，离线只判节奏和有没有出声，不评价发音准不准。退出诗词页、点暂停或静音都会立刻松开。安卓第一次用会弹一次录音授权。</div>'+
    '</div>'+
    '<div class="parent-sec"><h3>'+icon('book',22)+'学习进度（听过的内容）</h3>'+
      // 分母跟着当前年龄档走：从前这里用全库当分母，实测小龄档把适龄 40 个故事全听完、章已点亮，
      // 这一行却写「40/64 · 62.5%」——同一屏自相矛盾，那 24 个还是这一档根本不显示的进阶内容。
      // 第二十八批：分子、分母、档位外那几个，全都改从 ageProgress() 取，和首页角标、封顶章同一把尺子
      [{t:'story',label:'故事'},{t:'poem',label:'诗词'},{t:'rhyme',label:'儿歌'},{t:'hanzi',label:'汉字'}].map(row=>{
        const p = ageProgress(row.t);
        const inAge = p.inAge;
        const pct = p.all ? Math.round(p.got/p.all*100) : 0;
        return '<div class="chart-row"><span class="cl">'+row.label+'</span><span class="track"><span class="bar" style="--c:var(--grass);width:'+pct+'%"></span></span><span class="cv">'+p.got+'/'+p.all+'</span></div>'+
          // 只列这一档真能找到的标题：从前把档位外的也念出来，家长照名字去列表里翻，翻不到
          '<div class="usage-note" style="margin:-2px 0 8px 73px">'+(inAge.length?inAge.map(x=>x.title||x.char).join('、'):'还没有完整听过')+'</div>'+
            (p.off>0?'<div class="usage-note" style="margin:-2px 0 8px 73px">另有 '+p.off+' 个是 4-5 岁档的内容，这一档不显示（切回 4-5 岁 就能看到）；含它们一共听过 '+S.learned[row.t].length+'/'+p.total+'。</div>':'')+
          '';
      }).join('')+
    '</div>'+
    '<div class="parent-sec"><h3>'+icon('star',22)+'星星与奖励</h3>'+
      '<div class="stat-grid">'+
        '<div class="stat-card" style="--c:#E2F5D3"><div class="v">'+S.stars+'</div><div class="k">现在能花的星星</div></div>'+
        '<div class="stat-card" style="--c:#FFE9B8"><div class="v">'+(S.earned-S.stars)+'</div><div class="k">已经花掉的星星</div></div>'+
      '</div>'+
      // 上限要看得见：家长疑惑「今天怎么玩完不涨星了」时，这一行就是答案
      '<div class="chart-row"><span class="cl">今日攒星</span><span class="track"><span class="bar" style="--c:var(--sunny);width:'+Math.min(100,Math.round(S.today.earnedStars/DAILY_STAR_CAP*100))+'%"></span></span><span class="cv">'+S.today.earnedStars+'/'+DAILY_STAR_CAP+'</span></div>'+
      '<div class="usage-note" style="margin:-2px 0 8px 73px">星星有两个来源：答对一题 1 颗、完成一局 3 颗（当天第 3 局达成每日目标给 5 颗，同一个内容当天重复只给 1 颗）。一天最多攒 '+DAILY_STAR_CAP+' 颗，到顶后照旧庆祝、照旧给贴纸，只是不再涨星，第二天重新计算。</div>'+
      '<div style="height:12px"></div>'+
      [['贴纸',S.stickers.length,STICKERS.length,'var(--sunny)'],['成就',achCount(),ACH.length,'var(--grass)'],['乐园主题',S.themes.length,THEMES.length,'var(--teal)'],['贴纸相框',S.frames.length-1,FRAMES.length-1,'var(--pink)'],['小熊装扮',S.decors.length-1,DECORS.length-1,'var(--sky)'],['乐园花纹',S.patterns.length-1,PATTERNS.length-1,'var(--orange)']].map(r=>
        '<div class="chart-row"><span class="cl">'+r[0]+'</span><span class="track"><span class="bar" style="--c:'+r[3]+';width:'+Math.round(r[1]/r[2]*100)+'%"></span></span><span class="cv">'+r[1]+'/'+r[2]+'</span></div>').join('')+
      '<div class="usage-note">星星只存在本机，不能充值、没有真实货币；买主题、相框、装扮、花纹会扣星星，但不会丢贴纸和成就，买过的可以随时换着用。数星星本身就是给 2-5 岁孩子的口算素材。</div>'+
    '</div>'+
    '<div class="parent-sec"><h3>'+icon('chart',22)+'掌握度 · 难度自适应</h3>'+
      GROUPS.map(grp=>
        '<div class="usage-note" style="margin:10px 0 4px;font-weight:900;color:var(--ink)">'+grp[0]+'</div>'+
        grp[1].map(id=>{
          const g = GAMES.find(x=>x.id===id);
          // 没玩过的游戏在存档里根本没有键，skillOf() 给的 0.6 只是「算难度用的起点」，
          // 不是「孩子已经会了 60%」。从前这里把起点直接画给家长（第二十七批实测：全新存档
          // 20 行全是「60% · 练习中」，一条记录都没有），改成显「还没玩」+ 空条
          const played = Object.prototype.hasOwnProperty.call(S.skill, id);
          const v = skillOf(id), lv = levelOf(id);
          const tag = !played ? '还没玩' : (lv===2?'已掌握':(lv===0?'需陪伴':'练习中'));
          return '<div class="chart-row"><span class="cl">'+g.name+'</span><span class="track"><span class="bar" style="--c:'+g.c+';width:'+(played?Math.round(v*100):0)+'%"></span></span><span class="cv">'+tag+'</span></div>';
        }).join('')
      ).join('')+
      // 「自动放慢」「不会因一次失误骤降」是写没了的：语速只跟年龄档走（js/sound.js 的 u.rate），
      // 一次答错实测从 60% 掉到 42%、标签当场翻一档。现在这句里的两个数从常量算
      '<div class="usage-note">掌握度看的是最近表现：答对一次约涨 '+SKILL_UP_PP+' 个百分点，答错一次约降 '+SKILL_DOWN_PP+
        ' 个（降得比涨得快，要连着答对几遍才回得来）；一局里连点好几下只算第一次答错。答得顺会自动加选项、加数量，'+
        '答错会减掉干扰项、把该点的亮起来提示。没玩过的标「还没玩」，不算进掌握度。</div>'+
    '</div>'+
    '<div class="parent-sec"><h3>'+icon('chart',22)+'最近 7 天 · 已连续 '+streakDays()+' 天</h3>'+
      trendHTML+
      '<div class="usage-note">跨天自动把当日记录存档（最多 90 天），这里能看到时长趋势；连续天数按「当天累计玩满 '+
        (STREAK_MIN % 60 === 0 ? (STREAK_MIN/60)+' 分钟' : STREAK_MIN+' 秒')+'」算，只点开看一眼不算一天。图里只画有记录的日期，最多 7 根。</div>'+
    '</div>'+
    '<div class="parent-sec"><h3>'+icon('book',22)+'设计理念（本原型即规范）</h3>'+
      DESIGN.map(d=>'<div class="design-card"><span class="di" style="--c:'+d.c+';'+accentFg(d.c)+'">'+icon(d.i,22)+'</span><div><b>'+d.t+'</b><p>'+d.p+'</p></div></div>').join('')+
    '</div>'+
    '<div class="parent-sec"><h3>'+icon('rocket',22)+'落地路线（自家宝宝用）</h3>'+
      '<div class="roadmap">'+
        '<div class="step"><span class="n">1</span><div><b>内容层：</b>index.html + js/ 若干模块，画面、合成音效、语音引导、游戏与朗读逻辑全部内置，离线可玩。</div></div>'+
        '<div class="step"><span class="n">2</span><div><b>安卓套壳：</b>android/ 是零第三方依赖的 WebView 工程，通过 AndroidTts 桥调用系统中文语音。仓库没带 gradle wrapper，本机也不装开发环境，所以安装包由 GitHub Actions 在云端构建。</div></div>'+
        '<div class="step"><span class="n">3</span><div><b>自用分发：</b>打出 APK 拷到手机安装，或把网页用手机浏览器「添加到主屏幕」（PWA）。不上架，不需要商店合规材料。</div></div>'+
        '<div class="step"><span class="n">4</span><div><b>后续可选：</b>真实录音替换合成音、继续加故事/诗词/儿歌、按孩子实际表现微调难度曲线。</div></div>'+
        // 曲谱核实账本（第四十四批）：数字从 MELODY_COUNT 现算，不写死——上一批我把手抄的调子当原曲交付，
        // 这里必须把「哪些核过、哪些没核过」摆在家长看得见的地方。
        '<div class="step"><span class="n">5</span><div><b>儿歌曲谱：</b>'+(typeof MELODY_COUNT!=='undefined'&&typeof RHYMES!=='undefined'?
          (RHYMES.length+' 首里 '+MELODY_COUNT.v2+' 首已对两个以上互不隶属的谱站逐音核实、'+MELODY_COUNT.v1+' 首只有单一谱源、'+
           MELODY_COUNT.rhyme+' 首是本无固定曲谱的童谣、'+MELODY_COUNT.u+' 首待核对')
          :'账本缺失')+'。这四个数就是全部的底：核到什么程度说什么样话，不装作都是原曲。第五十五批起，'
          +'歌名下面那一行说明按家长裁决从歌曲页撤掉了（孩子的屏幕上不再出现这种文字），披露只写在这里；'
          +'逐句出处记在仓库的账本文件里，应用包里不带这份账本。</div></div>'+
      '</div>'+
    '</div>'+
    '<div class="parent-sec"><h3>'+icon('shield',22)+'存档备份（换手机 / 重装前）</h3>'+
      saveWarnHTML+undoHTML+
      '<div class="usage-note">进度只存本机，卸载、换签名安装或换手机就会清空。导出这串码，用微信发给自己；在新手机上粘回来恢复。码只在本机生成，不经过网络，也没有设备号之类的隐私字段。<b>恢复是整份覆盖</b>：本机已有进度时会先请你确认一次，覆盖后在这一屏内还能换回来。</div>'+
      '<div class="parent-actions">'+
        '<button class="p-btn" type="button" data-action="backup-export" style="--c:var(--sky);--cd:var(--sky-d)">'+icon('next',18)+'导出存档码</button>'+
      '</div>'+
      '<textarea class="backup-box" id="backupOut" readonly hidden aria-label="导出的存档码"></textarea>'+
      '<textarea class="backup-box" id="backupIn" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="粘贴存档码" placeholder="把导出的存档码粘贴到这里，再点下面的按钮"></textarea>'+
      '<div class="parent-actions">'+
        '<button class="p-btn" type="button" data-action="backup-import" style="--c:var(--grass);--cd:var(--grass-d)">'+icon('check',18)+'从存档码恢复</button>'+
      '</div>'+
      '<div class="usage-note" id="backupMsg" role="status" style="min-height:20px"></div>'+
    '</div>'+
    '<div class="parent-sec"><h3>'+icon('music',22)+'声音来源与许可</h3>'+
      // 第四十一批把这一声改成「人声优先、录音兜底」之后，这句开头半句就成了假话（四处实测 z_*.mp3 播放 0 次），
      // 第四十三批（用户点头）重写：谁优先由 js/sound.js 的 call() 说了算，tools/_sound-credit-check.mjs V16
      // 拿 call() 源码里 chant 与 animal 的先后对账这句 —— 改代码不改这句、或改这句不改代码，都当场红。
      '<div class="usage-note">动物叫声优先由系统语音念出人声（喵喵、汪汪这类），孩子嗓子跟得上；Wikimedia Commons 上的真实录音只在设备没有中文朗读引擎时兜底播放，兜底的那几条剪到 '+callSpanLabel()+' 秒、峰值不高于 '+callPeakLabel()+'dBFS，随包离线播放；'+callMissingSay()+'。下列录音按各自许可署名（CC0 / 公有领域 / CC BY / CC BY-SA），改造方式为剪裁、高通滤波、淡入淡出和峰值归一化。</div>'+
      '<details class="sound-credit"><summary>展开 '+SOUND_CREDITS.length+' 条录音的原文件与作者</summary>'+
        SOUND_CREDITS.map(x=>'<div class="usage-note" style="margin:2px 0 6px">'+x[1]+' · 《'+x[2]+'》 · '+x[3]+' · '+x[4]+'</div>').join('')+
        '<div class="usage-note">以上文件均可在 commons.wikimedia.org 用文件名检索到原始页面。</div>'+
      '</details>'+
    '</div>'+
    wipeUndoHTML+
    // 这颗按钮以前叫「清空演示数据」（审查第二十二批改名）：全站没有任何造演示数据的代码，
    // 它清的是孩子攒下的全部进度，实测两下点完星星 800→0、成就 7→0、连击 23→0、归档 30 天→0
    '<div class="usage-note" style="text-align:center">下面这行清的是<b>孩子在本机攒下的全部进度</b>：星星、贴纸、成就徽章、连续天数、已学内容与装扮，连家长中心的设置（名字、年龄档、限额）也一起回到出厂。离线内容（故事 '+STORIES.length+' · 诗词 '+POEMS.length+' · 儿歌 '+RHYMES.length+' · 汉字 '+HANZI.length+'）是随包带的，删不掉 —— 这里没有「演示数据」这回事。清掉的那一份单独留在这台手机上，回到这一屏能换回一次；要长期备份请点上面的「导出存档码」。</div>'+
    '<div style="text-align:center;padding:2px 0 8px"><button class="danger-link" type="button" data-action="wipe" id="wipeBtn">'+WIPE_LABEL+'</button></div>'+
    '<div class="ver-line">奇趣乐园 v'+APP_VER+' · 离线内容：故事 '+STORIES.length+' · 诗词 '+POEMS.length+' · 儿歌 '+RHYMES.length+' · 汉字 '+HANZI.length+' · 游戏 '+GAMES.length+'</div>';
}
function updateParentLive(){
  const t = S.today;
  const pt = $('#pTime'); if(!pt) return;
  const limit = limitSec();
  // 每秒这一拍只做「真的变了才写」：pTime/pUsageNote 从前每拍都重建文本节点，
  // 加上文案抄了两份，就变成家长看到的「多一行、一闪就没」（见 usageNoteText 上方注释）
  const tv = fmtTime(t.seconds);
  if(pt.textContent!==tv) pt.textContent = tv;
  const bw = (limit>0 ? Math.min(100, t.seconds/limit*100) : 0)+'%';
  const bar = $('#pUsageBar'); if(bar && bar.style.width!==bw) bar.style.width = bw;
  const note = $('#pUsageNote'); const nv = usageNoteText();
  if(note && note.textContent!==nv) note.textContent = nv;
  const maxSec = Math.max(1, ...GAME_IDS.map(id=>t.per[id].sec));
  GAME_IDS.forEach(id=>{
    const row = document.querySelector('#wrap-parent [data-chart="'+id+'"]'); if(!row) return;
    const sec = t.per[id].sec;
    const bar = row.querySelector('.bar'), w = Math.max(sec>0?6:0, sec/maxSec*100)+'%';
    if(bar && bar.style.width!==w) bar.style.width = w;
    const cv = row.querySelector('.cv'), sv = fmtTime(sec);
    if(cv && cv.textContent!==sv) cv.textContent = sv;
  });
  if($('#wrap-parent .chart-empty') && GAME_IDS.some(id=>t.per[id].sec>0)) renderParent();
}
// 清空这颗按钮的两段话只写在这里一处：模板要显示它、2.5 秒后复位也要还原成它，
// 抄两遍迟早脱钩（第十二批音频键名那个坑同一个形状）。第二十二批：旧文案「清空演示数据」骗人
const WIPE_UNDO_KEY = 'qiqu-v1-undo', WIPE_LABEL = '清空全部进度', WIPE_ARMED = '再点一次确认清空';
let wipeArmed = false;
$('#wrap-parent').addEventListener('click', e=>{
  const ageBtn = e.target.closest('#wrap-parent [data-age]');
  if(ageBtn){
    if(ageBtn.dataset.age!==S.age){
      // 换年龄档后，今天那批推荐（故事/诗/歌/字）是按旧档挑的，清掉等下次进列表重抽。
      // 开关从首页挪进家长中心（第十五批）：切档是大人定的事，孩子不再能一键切
      S.age = ageBtn.dataset.age; S.today.picks = {}; save();
      AudioFX.click(); renderParent(); renderHomeChips(); syncTtsRate();
      toast(S.age==='small'?'已切换：2-3岁 宝宝模式':'已切换：4-5岁 挑战模式');
    }
    return;
  }
  const stepBtn = e.target.closest('#wrap-parent [data-limit-step]');
  if(stepBtn){
    // 加减号每次 ±5 分钟，0（不限）与 2 小时两头按住不动（第十六批）
    const dir = +stepBtn.dataset.limitStep;
    const next = Math.min(LIMIT_MAX, Math.max(0, S.limitMin + dir*LIMIT_STEP));
    if(next===S.limitMin){
      AudioFX.click();
      toast(next===0?'已经是「不限」了':'最多 '+limitMaxLabel());
      return;
    }
    S.limitMin = next; S.extraMin=0; save();
    AudioFX.click(); renderParent();
    toast(next>0?'限额：'+limitLabel(next):'已取消时间限额');
    return;
  }
  const oriBtn = e.target.closest('#wrap-parent [data-orient]');
  if(oriBtn){
    S.orient = oriBtn.dataset.orient; save(); applyOrient();
    AudioFX.click(); renderParent();
    toast('屏幕方向：'+(ORIENTS.find(o=>o.id===S.orient)||{name:'自动'}).name);
    return;
  }
  const act = e.target.closest('[data-action]');
  if(!act) return;
  const a = act.dataset.action;
  if(a==='rest-now'){ AudioFX.click(); showRest(); }
  if(a==='save-name'){
    const n = applyName();
    AudioFX.click(); renderParent(); toast('以后叫她：'+n); speak(nm('{n}，我记住啦！'));
  }
  if(a==='back-home'){ AudioFX.click(); leaveParent(); }
  if(a==='backup-export'){ backupExport(); }
  if(a==='backup-import'){ backupImport(); }
  if(a==='backup-undo'){ backupUndo(); }
  if(a==='wipe'){
    // 不能只看 wipeArmed：第一次点完再改个限额，renderParent 会把按钮文字和页面一起重建，
    // 而标记还留着，下一次点就跳过「再点一次确认」直接清空。按钮自己没写确认字样就重新武装
    if(!wipeArmed || act.textContent.indexOf('确认')<0){ wipeArmed=true; act.textContent=WIPE_ARMED; setTimeout(()=>{wipeArmed=false; const b=$('#wipeBtn'); if(b)b.textContent=WIPE_LABEL;},2500); }
    else{
      saveBlocked=true; clearTimeout(saveTimer); saveTimer=0;
      // 清掉的那一份先单独留一份（第二十二批）：清空接着就 reload，第七批那种「留在内存里」的
      // 反悔份活不下来。取内存这份而不是盘上那份 —— 防抖还没落盘的几十秒也在里面
      let raw = ''; try{ raw = JSON.stringify(S); }catch(err){ raw = ''; }
      if(!raw){ try{ raw = localStorage.getItem('qiqu-v1') || ''; }catch(err){} }
      try{ if(raw && hasProgress()) localStorage.setItem(WIPE_UNDO_KEY, raw); else localStorage.removeItem(WIPE_UNDO_KEY); }catch(err){}
      try{ localStorage.removeItem('qiqu-v1'); }catch(err){}
      wipeArmed = false;
      location.reload();
    }
  }
  if(a==='wipe-undo'){
    AudioFX.click();
    let raw = ''; try{ raw = localStorage.getItem(WIPE_UNDO_KEY) || ''; }catch(e){}
    if(!raw){ toast('这台手机上没有留下刚才清掉的那一份'); return; }
    let d = null;
    try{ d = JSON.parse(raw); }catch(e){}
    try{ localStorage.removeItem(WIPE_UNDO_KEY); }catch(e){}
    if(!d || typeof d!=='object'){ toast('留下那份副本读不出来了，请改用存档码恢复'); renderParent(); return; }
    // 整份换回走第七批那条路（applySaveData 里已经带上 syncDiskBaseline，
    // 免得第九批的多窗口接管把刚换回来的这份当成「别的窗口写的旧份」退回去）
    try{ applySaveData(d); }
    catch(e){ toast('换回失败：'+((e && e.message) || e)); renderParent(); return; }
    toast('已换回：星星 '+S.stars+' · 贴纸 '+S.stickers.length+' · 归档 '+S.history.length+' 天');
    renderParent();
  }
});
$('#wrap-parent').addEventListener('keydown', e=>{
  // 名字框里按回车＝确认改名
  if(e.target && e.target.id==='nameInput' && e.key==='Enter'){
    e.preventDefault(); e.target.blur();
    const n = applyName(); renderParent(); toast('以后叫她：'+n); speak(nm('{n}，我记住啦！'));
  }
});
// 跟读打分的总开关：必须家长亲手勾，默认关；关掉时顺手把正在用的麦克风松开
$('#wrap-parent').addEventListener('change', e=>{
  if(!e.target || e.target.id!=='repeatChk') return;
  S.repeatOn = !!e.target.checked; save();
  AudioFX.click();
  if(!S.repeatOn){ Poem.repeat=false; repeatStop(); }
  toast(S.repeatOn?'跟读打分已开启':'跟读打分已关闭');
});
