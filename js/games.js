// 奇趣乐园 · games.js —— 由 index.html 单文件按模块拆出，加载顺序见 index.html 底部的 script 标签
/* ================= 回合制游戏框架 ================= */
const Round = { game:null, i:0, total:5, data:null, locked:false, attempts:0, wrongSkill:false, wrongAt:0, token:0 };
const ANIMALS = [
  {key:'cat', name:'小猫', sound:'cat', fact:'喵喵叫，最爱吃小鱼。'},
  {key:'dog', name:'小狗', sound:'dog', fact:'汪汪叫，骨头是它的最爱。'},
  {key:'duck',name:'小鸭', sound:'duck', fact:'嘎嘎叫，走路摇摇摆摆，会游泳。'},
  {key:'cow', name:'奶牛', sound:'cow', fact:'哞哞叫，给我们送来牛奶。'},
  {key:'frog',name:'青蛙', sound:'frog', fact:'呱呱叫，一跳好远，专吃害虫。'},
  {key:'lion',name:'狮子', sound:'lion', fact:'脖子上有一圈长长的鬃毛。'},
  {key:'bear',name:'小熊', sound:'bear', fact:'最爱吃蜂蜜，走路慢吞吞。'},
  {key:'rabbit',name:'小兔', sound:'rabbit', fact:'耳朵长长的，爱吃胡萝卜。'},
  {key:'tiger',name:'老虎', sound:'tiger', fact:'身上有一条条黑花纹，跑得飞快。'},
  {key:'bird',name:'小鸟', sound:'bird', fact:'会飞会唱歌，爱吃小虫。'},
  {key:'goose',name:'大白鹅', sound:'goose', fact:'脖子长长的，水上游得稳，还会看家。'},
  {key:'fish',name:'小鱼', sound:'fish', fact:'住在水里，用尾巴游来游去。'}
];
const COLORS = [
  {key:'red',   name:'红色', hex:'#FF6B6B', life:'苹果和草莓都是这个颜色。'},
  {key:'orange',name:'橙色', hex:'#FF9F1C', life:'橘子和胡萝卜都是这个颜色。'},
  {key:'yellow',name:'黄色', hex:'#FFC53D', life:'太阳和小鸭子都是这个颜色。'},
  {key:'green', name:'绿色', hex:'#6BCB3D', life:'小草和树叶都是这个颜色。'},
  {key:'blue',  name:'蓝色', hex:'#4CC9F0', life:'天空和海水都是这个颜色。'},
  {key:'purple',name:'紫色', hex:'#9B5DE5', life:'葡萄和茄子是这个颜色。'},
  {key:'pink',  name:'粉色', hex:'#FF70A6', life:'桃花和小猪是这个颜色。'}
];
// 幼儿分不清的相近色：其中一个当答案时，另一个不能同时出现在选项里，否则等于出了两个都对的答案
const COLOR_NEAR = {red:'orange pink', orange:'red yellow', yellow:'orange', pink:'red'};
function nearColor(a,b){ return (COLOR_NEAR[a]||'').split(' ').indexOf(b) >= 0; }
const SHAPES = [
  {key:'circle',  name:'圆形',   hex:'#FF6B6B', hint:'圆圆的没有尖角，推着能滚。'},
  {key:'square',  name:'方形',   hex:'#4CC9F0', hint:'四个角四条边，方方正正。'},
  {key:'triangle',name:'三角形', hex:'#6BCB3D', hint:'三个角三条边，像座小山。'},
  {key:'star',    name:'星形',   hex:'#FFC53D', hint:'五个尖尖，像天上的星星。'},
  {key:'heart',   name:'爱心',   hex:'#FF70A6', hint:'上面两个圆，下面一个尖。'}
];
// 小鱼怎么摆：以前是从一组合成的坐标里随机抽几个，抽到相邻的两条会叠在一起
// （22,40 和 26,56 圆心只差 40px，泡泡却有 66px），孩子分不清是几条，没法数。
// 现在按数量分行、行内均分：竖屏一行最多 5 条、1-10 条都在两行以内，
// 横屏够宽时一行从左到右排开。圆心间距永远大于泡泡直径。
// 9 条以上改用小一号的泡泡（.many），横屏再多缩一档
function bubbleLayout(n){
  // 横屏很宽、池子又矮：排成一行最像「从左往右数」，也不会上下挤
  const wide = !!(window.matchMedia && matchMedia('(orientation: landscape)').matches && window.innerWidth >= 640);
  let cols;
  if(wide) cols = n;
  else if(n<=3) cols = n;
  else if(n===4) cols = 2;   // 2+2 比一行 4 个更好数
  else if(n<=6) cols = 3;
  else if(n<=8) cols = 4;
  else cols = 5;
  const rows = Math.ceil(n/cols), out = [];
  for(let r=0;r<rows;r++){
    const k = Math.min(cols, n-r*cols);
    const y = rows===1 ? 50 : (r ? 78 : 22);
    for(let c=0;c<k;c++) out.push({x: Math.round((c+.5)/k*1000)/10, y});
  }
  return out;
}

function pipsHTML(done, total){
  let h = '<div class="progress">';
  for(let i=0;i<total;i++){
    h += '<span class="pip '+(i<done?'done':(i===done?'now':''))+'"></span>';
  }
  return h+'</div>';
}
function progressHTML(){ return pipsHTML(Round.i, Round.total); }
function promptHTML(text){
  return '<div class="prompt-row"><div class="prompt-mascot">'+ART.bear('happy')+'</div>'+
    '<div class="prompt-bubble">'+text+'</div>'+
    '<button class="replay-btn" type="button" data-action="replay" aria-label="再听一遍">'+icon('soundOn',28)+'</button></div>';
}
function optHTML(o, extraClass){
  return '<button class="opt '+(extraClass||'')+'" type="button" data-correct="'+(o.correct?1:0)+'" data-key="'+o.key+'" aria-label="'+o.label+'">'+
    o.svg+'<span class="opt-label">'+o.label+'</span></button>';
}
function trainHTML(n){
  let h = '<span class="cmp-car engine" style="--c:#FF6B6B"></span>';
  for(let i=1;i<n;i++) h += '<span class="cmp-car" style="--c:'+PALETTE[(i+1)%PALETTE.length]+'"></span>';
  return h;
}
function countPairs(max, gap){
  const out = [];
  for(let x=1;x<=max;x++) for(let y=1;y<=max;y++) if(Math.abs(x-y)>=gap) out.push([x,y]);
  return out;
}
const EXTRA_ITEMS = [
  {key:'carrot', name:'胡萝卜', art:()=>ART.carrot(), fact:'橙色的，咬起来脆脆的，小兔爱吃。'},
  {key:'tree', name:'小树', art:()=>ART.tree(), fact:'高高的，春天发芽秋天落叶。'},
  {key:'flower', name:'小花', art:()=>ART.flower(), fact:'香香的，蝴蝶爱停在上面。'},
  {key:'gift', name:'礼物', art:()=>ART.gift(), fact:'包着彩纸，过生日时送人。'},
  {key:'balloon', name:'气球', art:()=>ART.balloon('#FF70A6'), fact:'一吹就鼓起来，松手就飞走。'}
];
function itemArt(it){ return it.art ? it.art() : ART[it.key](); }
/* 「分一分」的素材池。只收孩子已经叫得出名字、且**只属于一个筐**的东西：
   骨头、竹子、羽毛这类「给谁吃的/算什么」两头都说得通的没收进来——放哪边都对，
   判错就是冤枉孩子。全部复用别处画好的图，没有新画。
   fly 是给「会飞的」那一档属性题用的：y 会飞、n 不会飞、不写=说不清（鸭和鹅真能扑腾一段，
   气球风筝扔上去也会飘），说不清的一律不进属性题。 */
const SORT_CATS = [
  {key:'animal', name:'小动物', hex:'#6BCB3D', items:[
    {key:'cat',name:'小猫',fly:'n'},{key:'dog',name:'小狗',fly:'n'},{key:'duck',name:'小鸭'},{key:'cow',name:'奶牛',fly:'n'},
    {key:'frog',name:'青蛙',fly:'n'},{key:'lion',name:'狮子',fly:'n'},{key:'bear',name:'小熊',fly:'n'},{key:'rabbit',name:'小兔',fly:'n'},
    {key:'tiger',name:'老虎',fly:'n'},{key:'bird',name:'小鸟',fly:'y'},{key:'goose',name:'大白鹅'},{key:'fish',name:'小鱼',fly:'n'},
    {key:'horse',name:'小马',fly:'n'},{key:'sheep',name:'绵羊',fly:'n'},{key:'pig',name:'小猪',fly:'n'},{key:'monkey',name:'猴子',fly:'n'},
    {key:'turtle',name:'乌龟',fly:'n'},{key:'butterfly',name:'蝴蝶',fly:'y'},{key:'bee',name:'蜜蜂',fly:'y'},
    {key:'dragonfly',name:'蜻蜓',fly:'y'},{key:'firefly',name:'萤火虫',fly:'y'},{key:'swallow',name:'小燕子',fly:'y'},
    {key:'oriole',name:'黄鹂',fly:'y'},{key:'crane',name:'白鹤',fly:'y'},{key:'crow',name:'乌鸦',fly:'y'},{key:'cicada',name:'蝉',fly:'y'},
    {key:'goat',name:'山羊',fly:'n'},{key:'deer',name:'小鹿',fly:'n'},{key:'mouse',name:'小老鼠',fly:'n'},
    {key:'ant',name:'蚂蚁',fly:'n'},{key:'worm',name:'蚯蚓',fly:'n'},{key:'shrimp',name:'小虾',fly:'n'}]},
  {key:'food', name:'好吃的', hex:'#FF9F1C', items:[
    {key:'apple',name:'苹果',fly:'n'},{key:'peach',name:'桃子',fly:'n'},{key:'carrot',name:'胡萝卜',fly:'n'},{key:'corn',name:'玉米',fly:'n'},
    {key:'pumpkin',name:'南瓜',fly:'n'},{key:'bread',name:'面包',fly:'n'},{key:'honey',name:'蜂蜜',fly:'n'}]},
  {key:'toy', name:'玩具', hex:'#9B5DE5', items:[
    {key:'ball',name:'皮球'},{key:'balloon',name:'气球'},{key:'kite',name:'风筝'},{key:'boat',name:'小船'}]},
  // 属性筐不另立门户：东西从前三个池子里按 fly 挑，下面两行填好 items/away
  {key:'fly', name:'会飞的', hex:'#4CC9F0', attr:'y', neg:'不会飞', tail:'会飞', items:[], away:[]}
];
// 摊平一遍：属性题要跨池子取，答错时还得说清这东西原本归哪个筐
const SORT_FLAT = [];
SORT_CATS.forEach(c=>{ if(c.items) c.items.forEach(x=>SORT_FLAT.push({key:x.key, name:x.name, fly:x.fly, cat:c.name})); });
SORT_CATS[3].items = SORT_FLAT.filter(x=>x.fly==='y');
SORT_CATS[3].away = SORT_FLAT.filter(x=>x.fly==='n');
const SORT_POOL = SORT_CATS.filter(c=>!c.attr);   // 宝宝档只出具体筐，属性题留给 4-5 岁
// 不用 bagPick：玩具一筐只有 4 样，一局要连挑 3 样，袋子见底重排会连着出同一件。
// 改成按偏移轮转，一局内不重复，两局之间也不回头
const SORT_CUR = {};
function sortDraw(cat, n){
  const cur = SORT_CUR[cat.key] || 0, out = [];
  for(let i=0;i<n;i++) out.push(cat.items[(cur+i)%cat.items.length]);
  SORT_CUR[cat.key] = (cur+n)%cat.items.length;
  return out;
}
// 「算一算」的道具：只挑画得圆滚滚、一颗一颗数得清的，全部复用现成图，没有新画
const MATH_ITEMS = [
  {key:'apple',name:'苹果'},{key:'fish',name:'小鱼'},{key:'duck',name:'小鸭'},{key:'carrot',name:'胡萝卜'},
  {key:'balloon',name:'气球'},{key:'star',name:'星星'},{key:'bird',name:'小鸟'},{key:'butterfly',name:'蝴蝶'}
];
// 剪影相似度是实测出来的（把每个图标压成黑块渲染 60x60，逐对算像素重合率），不是手写猜的：
// SAME = 重合 >70%，一起出题等于给两个一样大的影子，永不同框；NEAR = 55-70%，最高难度才当考点。
// 这张表是手抄的，图一改就会漂，所以 tools/_games-check.mjs 每次体检都当场重渲一遍 17x17 复核：
// 实测越过 70% 却没进 SAME 的，门直接红（上一版就是小鸭/大白鹅 0.7009 漏在 NEAR 里）。
const SHADOW_SAME = {
  cat:'dog frog lion bear rabbit tiger gift', dog:'cat lion bear tiger gift',
  frog:'cat lion bear rabbit tiger gift', lion:'cat dog frog bear rabbit tiger gift',
  bear:'cat dog frog lion rabbit tiger gift', rabbit:'cat frog lion bear tiger gift',
  tiger:'cat dog frog lion bear rabbit gift', gift:'cat dog frog lion bear rabbit tiger',
  tree:'flower balloon', flower:'tree balloon', balloon:'tree flower',
  // 小鸭/大白鹅 实测 0.7009，正好压过 70% 那条线：同一个「长脖子水鸟」的轮廓，
  // 放一屏就是给两张一样的影子，所以按规则进 SAME（原来只在 NEAR 里，最高难度会同框）
  duck:'goose', goose:'duck'
};
const SHADOW_NEAR = {
  cat:'duck cow tree flower', dog:'duck cow frog rabbit bird tree flower',
  duck:'cat dog cow frog lion bear rabbit tiger goose gift',
  cow:'cat dog duck frog lion bear rabbit tiger bird tree flower gift balloon',
  frog:'dog duck cow goose tree flower', lion:'duck cow bird tree flower balloon',
  bear:'duck cow tree flower', rabbit:'dog duck cow goose tree flower balloon',
  tiger:'duck cow bird goose tree flower balloon', bird:'dog cow lion tiger fish balloon',
  goose:'duck frog rabbit tiger', fish:'bird',
  tree:'cat dog cow frog lion bear rabbit tiger gift',
  flower:'cat dog cow frog lion bear rabbit tiger gift', gift:'duck cow tree flower',
  balloon:'cow lion rabbit tiger bird'
};
// 点阵照骰子摆：1-5 一眼看得出几个（不用数），6-10 摆成「一整组 5 + 剩下的」，等于从小教五个五个地数
const PIPS = {0:[], 1:[4], 2:[0,8], 3:[0,4,8], 4:[0,2,6,8], 5:[0,2,4,6,8]};
function dotGroup(k){
  const on = PIPS[k] || [];
  let h = '<span class="dot-g">';
  for(let i=0;i<9;i++) h += on.indexOf(i)>=0 ? '<i></i>' : '<i class="o"></i>';
  return h+'</span>';
}
function dotsHTML(n){ return n<=5 ? dotGroup(n) : dotGroup(5)+dotGroup(n-5); }
const GAME_CFG = {
  animals:{
    make(){
      const n = adapt('animals').opts;
      const target = bagPick('animals', ANIMALS);
      const others = shuffle(ANIMALS.filter(a=>a.key!==target.key)).slice(0,n-1);
      const opts = shuffle([target,...others]).map(a=>({key:a.key, correct:a.key===target.key, label:a.name, svg:ART[a.key]()}));
      return {prompt:'找一找，'+target.name+'在哪里？', speak:target.name+'在哪里？', target, opts};
    },
    body(r){ return '<div class="opt-grid">'+r.opts.map(o=>optHTML(o)).join('')+'</div>'; },
    onCorrect(el, r, next){
      // 先叫完再夸：叫声和句子同时开口时，「狮子」的头两个字整个埋在吼声里，
      // 听起来像音效本身坏了。AudioFX.call 返回这一声占多久（毫秒），拿它当开口的延迟
      // （第四十一批：这一声改成**人声仿声**，真录音先去掉——狮子 125Hz、小鸟 727Hz 孩子够不到）
      const howl = AudioFX.call(r.target.sound, 0);
      FX.burstAt(el, 30, 1.1);
      const say = r.target.name+'！'+r.target.fact;
      // 下一题的定时器从按键这一瞬起算，而夸奖要等叫声放完才开口。只按 sayMs(say)
      // 排就会从叫声那两秒里扣时间，后半句「它爱吃什么」还没念完就被下一题切掉
      const wait = howl + 60, praise = speakHandle();
      // 夸奖要等叫声放完才开口，所以先把把手交给 sayNext 挂着，念的时候再把号填进去
      later(()=>speakCn(say, praise), wait);
      sayNext(next, say, wait + sayMs(say) + 220, praise);
    }
  },
  colors:{
    make(){
      const pool = S.age==='small' ? COLORS.filter(c=>['red','yellow','blue','green'].includes(c.key)) : COLORS;
      const n = adapt('colors').opts;
      const target = bagPick('colors', pool);
      const others = shuffle(pool.filter(c=>c.key!==target.key && !nearColor(target.key,c.key))).slice(0,n-1);
      const opts = shuffle([target,...others]).map(c=>({key:c.key, correct:c.key===target.key, label:c.name, svg:ART.balloon(c.hex)}));
      return {prompt:'找一找，'+target.name+'的气球！', speak:target.name+'的气球呢？', target, opts};
    },
    body(r){
      return '<div class="opt-grid">'+r.opts.map(o=>optHTML(o,'balloon-opt')).join('')+'</div>';
    },
    onCorrect(el, r, next){
      AudioFX.success();
      FX.burstAt(el, 34, 1.2);
      const say = '这是'+r.target.name+'。'+r.target.life;
      const sid = speakCn(say);
      el.animate([{transform:'scale(1)'},{transform:'scale(1.25)',offset:.4},{transform:'scale(1)'}],{duration:450});
      sayNext(next, say, 1100, sid);
    }
  },
  counting:{
    make(){
      const max = adapt('counting').countMax;
      const small = S.age==='small';
      const answer = small ? 1+Math.floor(Math.random()*max) : 2+Math.floor(Math.random()*(max-1));
      // 数字盘固定 1-10 按顺序排，每局位置都一样，孩子才会去找"是 3 还是 4"，而不是在乱序里蒙
      const nums = [1,2,3,4,5,6,7,8,9,10];
      const slots = bubbleLayout(answer);
      return {prompt:'数一数，有几条小鱼？', speak:'数一数，几条小鱼？', answer, nums, slots};
    },
    body(r){
      const bubbles = r.slots.map((s,i)=>'<div class="bubble-slot" style="left:'+s.x+'%;top:'+s.y+'%"><div class="bubble-float" style="animation-delay:'+(i*.35)+'s">'+ART.fish()+'</div></div>').join('');
      const nums = r.nums.map(n=>
        '<button class="num-btn" type="button" data-correct="'+(n===r.answer?1:0)+'" data-key="'+n+'" aria-label="数字'+n+'"><b>'+n+'</b><span class="dots">'+dotsHTML(n)+'</span></button>'
      ).join('');
      // CSS 按池子宽度与列数算泡泡大小：小屏一行 5 个时自动收窄，不会挤成一片
      const cols = r.slots.filter(s=>s.y===r.slots[0].y).length;
      return '<div class="pond'+(r.slots.length>=9?' many':'')+'" style="--cols:'+cols+'">'+bubbles+'<svg class="wave" viewBox="0 0 400 26" preserveAspectRatio="none"><path d="M0 14 Q50 4 100 14 T200 14 T300 14 T400 14 L400 26 L0 26 Z" fill="#fff"/></svg></div>'+
        '<div class="num-row">'+nums+'</div>';
    },
    onCorrect(el, r, next){
      const slots = [...document.querySelectorAll('#wrap-counting .bubble-slot')];
      // 一个泡泡一声、一声念完再破下一个：原来固定 820ms 就点一个，而「三条」要念 1.4 秒，
      // 语音才数到 2，5 条鱼已经全没了——孩子听到的数跟看到的对不上。
      // 现在由上一声的结束时间接力，画面永远不跑到声音前面
      let i = 0;
      const step = ()=>{
        if(i >= slots.length){
          const say = '一共 '+r.answer+' 条。';
          teach(say);   // 声音说「一共 N 条」时，气泡里也写着同一句，听和看对得上
          AudioFX.success();
          speakThen(say, '', ()=>later(next, 500), 0);
          return;
        }
        const b = slots[i]; i++;
        b.classList.add('pop'); AudioFX.pop(); FX.burstAt(b, 10, .7);
        if(!S.sound){ later(step, 520); return; }
        speakThen(i+'条', '', step, 0);
      };
      step();
    }
  },
  shapes:{
    make(){
      const pool = SHAPES.slice(0, adapt('shapes').shapePool);
      const n = adapt('shapes').opts;
      const target = bagPick('shapes', pool);
      const others = shuffle(pool.filter(s=>s.key!==target.key)).slice(0,n-1);
      const opts = shuffle([target,...others]).map(s=>({key:s.key, correct:s.key===target.key, label:s.name, svg:ART.shape(s.key,s.hex)}));
      return {prompt:'把 '+target.name+' 送回家！', speak:target.name+'，送回家。', target, opts};
    },
    body(r){
      return '<div class="shape-board"><div class="shape-hole" id="shapeHole">'+ART.shape(r.target.key,r.target.hex,true)+'</div></div>'+
        '<div class="pieces-row">'+r.opts.map(o=>'<button class="piece" type="button" data-correct="'+(o.correct?1:0)+'" data-key="'+o.key+'" aria-label="'+o.label+'">'+o.svg+'</button>').join('')+'</div>';
    },
    onCorrect(el, r, next){
      const hole = $('#shapeHole');
      const a = app.getBoundingClientRect();
      const r1 = el.getBoundingClientRect(), r2 = hole.getBoundingClientRect();
      const clone = document.createElement('div');
      clone.className='fly-clone';
      clone.innerHTML = ART.shape(r.target.key, r.target.hex);
      clone.style.left = (r1.left-a.left)+'px'; clone.style.top = (r1.top-a.top)+'px';
      clone.style.width = r1.width+'px'; clone.style.height = r1.height+'px';
      clone.querySelector('svg').style.width='100%'; clone.querySelector('svg').style.height='100%';
      app.appendChild(clone);
      el.style.visibility='hidden';
      const dx = (r2.left-a.left+r2.width/2)-(r1.left-a.left+r1.width/2);
      const dy = (r2.top-a.top+r2.height/2)-(r1.top-a.top+r1.height/2);
      const sc = r2.width/r1.width;
      clone.animate([
        {transform:'translate(0,0) scale(1) rotate(0deg)'},
        {transform:'translate('+dx+'px,'+dy+'px) scale('+sc+') rotate(360deg)'}
      ],{duration:600,easing:'cubic-bezier(.34,1.3,.64,1)'});
      // 动画只负责「飞」，落位和下一题交给定时器：锁屏、切页、旧 WebView 都可能让
      // onfinish 永远不来，挂在那上面就是 Round.locked 一直锁着，屏幕只剩「重听」能按
      const fin = ()=>{
        clone.remove();
        hole.classList.add('filled');
        hole.innerHTML = ART.shape(r.target.key, r.target.hex);
        AudioFX.success(); FX.burstAt(hole, 32, 1.1);
        const say = r.target.name+'回家啦！'+r.target.hint;
        const sid = speakCn(say);
        el.classList.add('correct');
        sayNext(next, say, 1150, sid);
      };
      later(fin, 620);
    }
  },
  pattern:{
    make(){
      const small = S.age==='small', lv = levelOf('pattern'), n = adapt('pattern').opts;
      let pool, seq, answer, talk;
      if(small){
        pool = shuffle(SHAPES.slice(0, adapt('pattern').shapePool)).map(s=>({key:s.key, label:s.name, svg:ART.shape(s.key,s.hex)}));
        seq = [pool[0],pool[1],pool[0],pool[1]]; answer = pool[0];
      }else{
        pool = shuffle(ANIMALS).slice(0,4).map(a=>({key:a.key, label:a.name, svg:ART[a.key]()}));
        if(lv===0){ seq=[pool[0],pool[1],pool[0],pool[1]]; answer=pool[0]; }
        else if(lv===2){ seq=[pool[0],pool[1],pool[2],pool[0],pool[1],pool[2]]; answer=pool[0]; }
        else{ seq=[pool[0],pool[0],pool[1],pool[1],pool[0],pool[0]]; answer=pool[1]; }
      }
      const distract = shuffle(pool.filter(x=>x.key!==answer.key)).slice(0,n-1);
      const opts = shuffle([answer,...distract]).map(o=>({key:o.key, correct:o.key===answer.key, label:o.label, svg:o.svg}));
      // 把重复的那一组念出来，孩子才知道规律是什么
      talk = '看规律：'+seq.map(x=>x.label).join('、')+'，接下来是哪个？';
      const names = seq.map(x=>x.label);
      // 找真正的循环单元：前两个块相等不够（AABBA A 会被看成「A」），要每一项都能对得上
      let unit = names.length;
      for(let u=1;u<=names.length;u++){ let ok=true; for(let i=0;i<names.length;i++){ if(names[i]!==names[i%u]){ ok=false; break; } } if(ok){ unit=u; break; } }
      const grp = [];
      for(let i=0;i<unit;i++){ const j = grp.findIndex(g=>g.item===names[i]); if(j<0) grp.push({item:names[i],n:1}); else grp[j].n++; }
      const g = grp.map(x=>x.n>1 ? x.item+' '+x.n+'个' : x.item).join('、');
      return {prompt:'接下来是哪一个？', speak:talk, seq, answer, opts, group:g};
    },
    body(r){
      return '<div class="pattern-row">'+r.seq.map(it=>'<div class="pat-slot">'+it.svg+'</div>').join('')+
        '<div class="pat-slot q" id="patQ">?</div></div>'+
        '<div class="opt-grid">'+r.opts.map(o=>optHTML(o)).join('')+'</div>';
    },
    onCorrect(el, r, next){
      const q = $('#patQ');
      if(q){ q.classList.remove('q'); q.classList.add('filled'); q.innerHTML = r.answer.svg; }
      AudioFX.success(); FX.burstAt(el,26,1);
      const say = '一组是「'+r.group+'」，一直这样重复，所以接下来是'+r.answer.label+'。';
      const sid = speakCn(say);
      sayNext(next, say, 1150, sid);
    }
  },
  compare:{
    make(){
      const lv = levelOf('compare'), small = S.age==='small';
      const mode = bagPick('cmpMode', ['more','big','long']);
      const answer = Math.random()<.5 ? 'left' : 'right';
      if(mode==='big'){
        const a = bagPick('cmpBig', ANIMALS);
        const bigPx = 108, smallPx = lv===2 ? 78 : 58;
        const left = answer==='left' ? bigPx : smallPx;
        const side = answer==='left' ? '左边' : '右边', other = answer==='left' ? '右边' : '左边';
        return {mode, answer, prompt:'哪一个大？', speak:'哪边大？',
          art:ART[a.key](), left:{px:left}, right:{px:answer==='left'?smallPx:bigPx},
          say:'两边都是'+a.name+'，'+side+'的大！'};
      }
      const max = small ? (lv===2?4:3) : (lv===0?4:6);
      const gap = (small || lv===0) ? 2 : 1;
      const pair = pick(countPairs(max, gap));
      const win = Math.max(pair[0],pair[1]), lose = Math.min(pair[0],pair[1]);
      const L = answer==='left' ? win : lose, R = answer==='left' ? lose : win;
      const side = answer==='left' ? '左边' : '右边', other = answer==='left' ? '右边' : '左边';
      if(mode==='more'){
        const it = pick([{k:'fish',n:'小鱼'},{k:'star',n:'星星'},{k:'flower',n:'小花'},{k:'heart',n:'爱心'}]);
        return {mode, answer, prompt:'哪边更多？', speak:'哪边多？',
          art:ART[it.k](), left:{n:L}, right:{n:R},
          say:side+'有 '+win+' 个，'+other+'只有 '+lose+' 个，'+side+'更多！'};
      }
      return {mode, answer, prompt:'哪列火车更长？', speak:'哪列更长？',
        left:{n:L}, right:{n:R}, say:side+'的火车 '+win+' 节，'+other+' '+lose+' 节，'+side+'更长！'};
    },
    body(r){
      const card = side=>{
        const d = r[side];
        const inner = r.mode==='more'
          ? '<div class="cmp-items">'+Array.apply(null,Array(d.n)).map(()=>r.art).join('')+'</div>'
          : r.mode==='big'
            ? '<div class="cmp-big" style="width:'+d.px+'px;height:'+d.px+'px">'+r.art+'</div>'
            : '<div class="cmp-train">'+trainHTML(d.n)+'</div>';
        return '<button class="cmp-card" type="button" data-correct="'+(r.answer===side?1:0)+'" data-key="'+side+'" aria-label="'+(side==='left'?'左边':'右边')+'">'+inner+'</button>';
      };
      return '<div class="cmp-row">'+card('left')+card('right')+'</div>';
    },
    onCorrect(el, r, next){
      AudioFX.success(); FX.burstAt(el,28,1.1);
      const sid = speakCn(r.say);
      sayNext(next, r.say, 1350, sid);
    },
    onWrong(el, r){
      const side = el.dataset.key==='right' ? '右边' : '左边';
      speak('这是'+side+'，再找找。');
    }
  },
  shadow:{
    make(){
      const small = S.age==='small', lv = levelOf('shadow');
      const pool = small ? ANIMALS : ANIMALS.concat(EXTRA_ITEMS);
      const n = small ? (lv===2?3:2) : (lv===2?5:4);
      const target = bagPick('shadow', pool);
      const isNear = k => (SHADOW_NEAR[target.key]||'').split(' ').indexOf(k) >= 0;
      const clash = (a,b) => ((SHADOW_SAME[a]||'').split(' ').indexOf(b) >= 0) || ((SHADOW_SAME[b]||'').split(' ').indexOf(a) >= 0);
      const cand = shuffle(pool.filter(x=>x.key!==target.key && !clash(x.key, target.key)));
      const degree = k => (SHADOW_SAME[k]||'').split(' ').filter(s=>s).length;
      const mid = lv===2 ? cand.filter(x=>isNear(x.key)).slice(0,1) : [];
      const rest = cand.filter(x=>mid.indexOf(x)<0).sort((a,b)=>degree(a.key)-degree(b.key));
      // 低档位优先用轮廓差别大的，差别大的不够才补"要看仔细"的
      const order = lv===2 ? rest : rest.filter(x=>!isNear(x.key)).concat(rest.filter(x=>isNear(x.key)));
      // 逐个挑干扰项：任何两个剪影重合超阈值的都不允许同框，否则孩子看到两个一样的影子
      const others = [];
      mid.concat(order).forEach(x=>{
        if(others.length >= n-1) return;
        if(others.some(y=>clash(x.key, y.key))) return;
        others.push(x);
      });
      const opts = shuffle([target,...others]).map(x=>({
        key:x.key, correct:x.key===target.key, label:x.name, svg:itemArt(x)
      }));
      return {prompt:'谁的影子？', speak:'找一找，谁的影子？', target, opts};
    },
    body(r){
      return '<div class="shadow-row"><div class="shadow-target">'+itemArt(r.target)+'</div></div>'+
        '<div class="opt-grid">'+r.opts.map(o=>
          '<button class="opt shadow-opt" type="button" data-correct="'+(o.correct?1:0)+'" data-key="'+o.key+'" aria-label="'+o.label+'">'+o.svg+'</button>'
        ).join('')+'</div>';
    },
    onCorrect(el, r, next){
      el.classList.add('correct');
      AudioFX.success(); FX.burstAt(el, 26, 1);
      const say = '和'+r.target.name+'一模一样。'+(r.target.fact||'');
      const sid = speakCn(say);
      sayNext(next, say, 1050, sid);
    }
  },
  mix:{
    make(){
      const small = S.age==='small', lv = levelOf('mix');
      const colors = small ? COLORS.slice(0,4) : COLORS.slice(0,5);
      const shapes = small ? SHAPES.slice(0,3) : SHAPES.slice(0,4);
      const tC = bagPick('mixC', colors), tS = bagPick('mixS', shapes);
      const n = small ? (lv===2?3:2) : (lv===0?3 : lv===2?5:4);
      // 和答案颜色太接近的（黄/橙、红/粉…）一律不进选项，孩子只会看着两个都对
      const far = colors.filter(c=>c.key!==tC.key && !nearColor(tC.key,c.key));
      const sameShape = shuffle(far).map(c=>({c, s:tS}));
      const sameColor = shuffle(shapes.filter(s=>s.key!==tS.key)).map(s=>({c:tC, s}));
      const rest = [];
      far.forEach(c=>shapes.forEach(s=>{ if(s.key!==tS.key) rest.push({c,s}); }));
      const cands = shuffle(sameShape.slice(0,1).concat(sameColor.slice(0,1))).concat(shuffle(rest));
      const picked = [], seen = new Set();
      const add = x => { const k = x.c.key+'|'+x.s.key; if(seen.has(k)) return; seen.add(k); picked.push(x); };
      cands.forEach(x=>{ if(picked.length < n-1 && !picked.some(y=>nearColor(x.c.key, y.c.key))) add(x); });
      cands.forEach(x=>{ if(picked.length < n-1) add(x); });   // 颜色实在不够时宁可放宽，也不能出成空题
      // 不用 {...x}：对象展开是 Chrome 60 才有的语法，而 minSdk 26 的出厂 WebView 是 58——
      // 一个展开符号会让整个 games.js 解析失败，12 个选择题游戏全部打不开（见 _baseline-check）
      const opts = shuffle([{c:tC, s:tS, correct:true}].concat(picked.map(x=>Object.assign({}, x, {correct:false})))).map(x=>({
        key:x.c.key+'-'+x.s.key, correct:x.correct, label:x.c.name+'的'+x.s.name,
        svg:ART.shape(x.s.key, x.c.hex)
      }));
      return {prompt:'找一找，'+tC.name+'的'+tS.name+'。', speak:tC.name+'的'+tS.name+'。', color:tC, shape:tS, opts};
    },
    body(r){
      return '<div class="opt-grid">'+r.opts.map(o=>
        '<button class="opt mix-opt" type="button" data-correct="'+(o.correct?1:0)+'" data-key="'+o.key+'" aria-label="'+o.label+'">'+o.svg+'</button>'
      ).join('')+'</div>';
    },
    onCorrect(el, r, next){
      AudioFX.success(); FX.burstAt(el, 28, 1.1);
      const say = r.color.name+'的'+r.shape.name+'！颜色对，形状也要对，两个都对才算。';
      const sid = speakCn(say);
      sayNext(next, say, 1150, sid);
    },
    onWrong(el, r){
      // 只说"是红色的"会让孩子以为颜色选错了，得说清楚错的是形状还是颜色
      const parts = (el.dataset.key||'').split('-');
      const pickC = COLORS.find(c=>c.key===parts[0]) || {};
      const pickS = SHAPES.find(s=>s.key===parts[1]) || {};
      const badC = parts[0]!==r.color.key, badS = parts[1]!==r.shape.key;
      speak(badC && badS ? '再看一眼，要'+r.color.name+'的'+r.shape.name+'。'
        : badS ? '这是'+pickS.name+'，要'+r.shape.name+'。'
        : '这是'+pickC.name+'，要'+r.color.name+'。');
    }
  },
  order:{
    make(){
      const small = S.age==='small', lv = levelOf('order');
      const n = small ? 3 : (lv===2?4:3);
      const descending = !small && lv>=1 && Math.random()<.5;
      const target = bagPick('order', ANIMALS.concat(EXTRA_ITEMS));
      const base = small ? 58 : (n===4?50:60);
      const top = small ? 108 : (n===4?92:108);
      const sizes = [];
      for(let i=0;i<n;i++) sizes.push(Math.round(base + i*(top-base)/(n-1)));
      const order = sizes.map((_,i)=>i).sort((a,b)=> descending ? b-a : a-b);
      let slots = [];
      do{ slots = shuffle(sizes.map((_,i)=>i)); }while(slots.every((rank,pos)=>rank===order[pos]));
      return {
        prompt: descending?'从大到小，点一点。':'从小到大，点一点。',
        speak: descending?'从大到小，点一点。':'从小到大，点一点。',
        n, descending, sizes, slots, order, step:0,
        art:itemArt(target), name:target.name
      };
    },
    body(r){
      return '<div class="order-row">'+r.slots.map((rank,pos)=>
        '<button class="order-item" type="button" data-slot="'+pos+'" data-rank="'+rank+'" aria-label="第'+(pos+1)+'个" style="width:'+r.sizes[rank]+'px;height:'+r.sizes[rank]+'px">'+r.art+'</button>'
      ).join('')+'</div>';
    }
  },
  listen:{
    make(){
      const small = S.age==='small', lv = levelOf('listen');
      const steps = small ? 2 : (lv===2?3:2);
      const n = small ? (lv===0?3:4) : (lv===0?4 : lv===2?8:6);
      const items = shuffle(small ? ANIMALS.slice(0,8) : ANIMALS.concat(EXTRA_ITEMS)).slice(0,n).map(x=>({
        key:x.key, label:x.name, svg:itemArt(x)
      }));
      const seq = shuffle(items).slice(0,steps).map(x=>x.key);
      const labels = seq.map(k=>items.find(x=>x.key===k).label);
      const prompt = '先点'+labels[0]+'，再点'+labels[1]+(steps===3?'，最后点'+labels[2]:'')+'。';
      return {prompt, speak:prompt, steps, seq, labels, opts:items, step:0, done:{}};
    },
    body(r){
      return '<div class="opt-grid">'+r.opts.map(o=>
        '<button class="opt listen-opt" type="button" data-listen="'+o.key+'" aria-label="'+o.label+'">'+o.svg+'<span class="opt-label">'+o.label+'</span></button>'
      ).join('')+'</div>';
    }
  },
  sort:{
    make(){
      const small = S.age==='small', lv = levelOf('sort');
      // 属性题（会飞的）只在 4-5 岁且练到第二档以后才掺进来，宝宝档永远按「是什么」分
      const cats = (!small && lv>=1) ? SORT_CATS : SORT_POOL;
      const cat = bagPick('sortCat', cats);
      const need = small ? 2 : (lv===2?3:2);
      const n = small ? (lv===2?4:3) : (lv===0?4 : lv===2?6:5);
      const belongs = sortDraw(cat, need).map(x=>({key:x.key, name:x.name, cat:x.cat, fly:x.fly, belong:true}));
      // 具体筐的干扰项=别的筐全收；属性筐的干扰项=只收写明「不会飞」的，说不清的不许上屏
      const away = (cat.away||[]).slice();
      if(!cat.attr) SORT_POOL.forEach(c=>{ if(c.key!==cat.key) c.items.forEach(x=>away.push({key:x.key, name:x.name, cat:c.name, fly:x.fly})); });
      const picks = shuffle(away.filter(x=>!belongs.some(b=>b.key===x.key))).slice(0, Math.max(1, n-need));
      return {
        prompt:'把'+cat.name+'放进筐里。', speak:'找一找，把'+cat.name+'放进筐里。',
        cat, belongN:need, step:0, got:{},
        items:shuffle(belongs.concat(picks)).map(x=>({
          key:x.key, name:x.name, cat:x.cat, fly:x.fly, belong:!!x.belong, svg:itemArt(x)
        }))
      };
    },
    body(r){
      return '<div class="sort-row"><div class="sort-basket" id="sortBasket">'+
          '<div class="sort-hold"></div>'+ART.basket(r.cat.hex)+
          '<span class="sort-cat">'+r.cat.name+'</span></div></div>'+
        '<div class="opt-grid">'+r.items.map(x=>
          '<button class="opt sort-opt" type="button" data-sort="'+x.key+'" aria-label="'+x.name+'">'+
            x.svg+'<span class="opt-label">'+x.name+'</span></button>').join('')+'</div>';
    }
  },
  math:{
    make(){
      const small = S.age==='small', lv = levelOf('math');
      // 宝宝档只算「合起来」，和不超过 3；减法要看得懂「划掉」，等大档练到第二档再掺
      const sub = !small && lv>=1 && Math.random()<0.4;
      const cap = small ? 3 : (lv===0 ? 5 : 8);
      const it = bagPick('mathItem', MATH_ITEMS);
      const n = adapt('math').opts;
      let a, b, ans, prompt, ask, tell;
      if(sub){
        ans = 1 + Math.floor(Math.random()*(cap-2));
        b   = 1 + Math.floor(Math.random()*Math.min(3, cap-ans));
        a   = ans + b;
        prompt = '还剩几个？';
        ask = '原来有 '+a+' 个'+it.name+'，拿走了 '+b+' 个，还剩几个？';
        tell = a+' 减 '+b+' 等于 '+ans+'！';
      }else{
        a = 1 + Math.floor(Math.random()*(small ? 1 : Math.min(4, cap-2)));
        b = 1 + Math.floor(Math.random()*Math.min(3, cap-a));
        ans = a + b;
        prompt = '一共几个？';
        ask = '这边有 '+a+' 个'+it.name+'，这边有 '+b+' 个，一共几个？';
        tell = a+' 加 '+b+' 等于 '+ans+'！';
      }
      // 干扰项就取相邻的数：这个游戏的考点是数量，不是认字，选项离答案太远就成了瞎蒙
      const wrongs = [];
      [ans+1, ans-1, ans+2, ans-2].forEach(v=>{
        if(v>0 && v<=10 && wrongs.indexOf(v)<0 && wrongs.length<n-1) wrongs.push(v);
      });
      while(wrongs.length<n-1){ const v = 1+Math.floor(Math.random()*cap); if(v!==ans && wrongs.indexOf(v)<0) wrongs.push(v); }
      const opts = shuffle([ans].concat(wrongs)).map(v=>({
        v, key:String(v), correct:v===ans, label:v+' 个'
      }));
      return {prompt, speak:ask, it, a, b, ans, sub, tell, opts};
    },
    body(r){
      const row = (n, goneFrom) => '<div class="math-group">'+Array.apply(null,Array(n)).map((x,i)=>
        '<span'+(goneFrom!=null && i>=goneFrom ? ' class="gone"' : '')+'>'+itemArt(r.it)+'</span>').join('')+'</div>';
      const left = r.sub ? row(r.a, r.a-r.b)
                         : row(r.a)+'<div class="math-op">+</div>'+row(r.b);
      return '<div class="math-row">'+left+'<div class="math-op">=</div><div class="math-ask">?</div></div>'+
        '<div class="opt-grid">'+r.opts.map(o=>
          '<button class="opt math-opt" type="button" data-correct="'+(o.correct?1:0)+'" data-key="'+o.key+'" aria-label="'+o.label+'">'+
            '<b>'+o.v+'</b><span class="dots">'+dotsHTML(o.v)+'</span></button>').join('')+'</div>';
    },
    onCorrect(el, r, next){
      AudioFX.success(); FX.burstAt(el,28,1.1);
      const say = teach(r.tell);
      const sid = speakCn(say);
      sayNext(next, say, 1300, sid);
    },
    onWrong(el, r){
      speak(r.sub ? '数数划掉的还剩几个。' : '把两边的个数合起来数一数。');
    }
  }
};
// 一局做几轮，三处各有算法，全部收在这三个函数里：家长中心「一局 4-7 题」那句由它们现算
// （_design-check T8 对账）。原先那串数字是手抄的，改这里不改文案就等于骗家长。
function quizTotal(id, lv){
  // 分一分只有三个筐，局数排太多就是同一筐反复，孩子会开始乱点
  return (id==='order'||id==='listen'||id==='sort') ? (lv===0?4:5) : (lv===0?5:(lv===2?7:6));
}
function feedTotal(ageKey, lv){ return ageKey==='small' ? 4 : (lv===2?6:5); }
function puzzleTotal(ageKey){ return ageKey==='small' ? 2 : 3; }
// 拼一拼的格子边长：卡 4 那句「2×2 / 3×3」由它现算（_design-check T14）
function puzzleGrid(ageKey, lv){ return (ageKey!=='small' && lv===2) ? 3 : 2; }
function puzzleGridSet(){ const a=[]; ['small','big'].forEach(k=>[0,1,2].forEach(lv=>a.push(puzzleGrid(k,lv)))); return [...new Set(a)].sort(); }
function spanOf(arr){ return Math.min.apply(null,arr)+'-'+Math.max.apply(null,arr); }
// 选择题屏（GAME_CFG 里那 12 个）在三个掌握度档下的题数区间
function quizSpan(){
  const a=[]; Object.keys(GAME_CFG).forEach(id=>[0,1,2].forEach(lv=>a.push(quizTotal(id,lv))));
  return spanOf(a);
}
function feedSpan(){ const a=[]; ['small','big'].forEach(k=>[0,1,2].forEach(lv=>a.push(feedTotal(k,lv)))); return spanOf(a); }
function enterGame(id){
  const lv = levelOf(id);
  Round.game=id; Round.i=0;
  Round.total = quizTotal(id, lv);
  Round.locked=false; Round.attempts=0; Round.wrongSkill=false; Round.wrongAt=0;
  go(id);
  renderRound();
}
function renderRound(){
  const cfg = GAME_CFG[Round.game];
  Round.data = cfg.make();
  Round.locked=false; Round.attempts=0; Round.wrongSkill=false; Round.wrongAt=0;
  const wrap = $('#wrap-'+Round.game);
  wrap.innerHTML = progressHTML()+promptHTML(Round.data.prompt)+'<div class="game-body">'+cfg.body(Round.data)+'</div>';
  speak(Round.data.speak);
  // 孩子有时不是不想玩，是没听懂、或者还在看：几秒没动静就把该点的亮起来并再说一遍。
  // 只认本轮这一根定时器（token 每轮换），否则上一轮的帮忙会跑到下一轮提前泄题
  const tok = ++Round.token;
  later(()=>{ if(tok===Round.token) autoHelp(); }, 8500);
}
// 卡住时的帮手：标准题亮正确项；排队/听指令/分一分各有各的「下一步」。只提示不代答
function autoHelp(){
  if(Round.locked || !Round.data || !GAME_CFG[Round.game]) return;
  const wrap = $('#wrap-'+Round.game);
  if(!wrap) return;
  const r = Round.data;
  let el = null, say = r.speak;
  if(Round.game==='order'){
    el = [...wrap.querySelectorAll('.order-item')].find(b=>!b.classList.contains('done') && +b.dataset.rank===r.order[r.step]);
    say = r.descending ? '选小一点的。' : '选大一点的。';
  }else if(Round.game==='listen'){
    el = wrap.querySelector('[data-listen="'+r.seq[r.step]+'"]');
    say = '再点'+r.labels[r.step]+'。';
  }else if(Round.game==='sort'){
    const it = r.items.find(x=>x.belong && !r.got[x.key]);
    if(it) el = wrap.querySelector('[data-sort="'+it.key+'"]');
  }else{
    el = wrap.querySelector('[data-correct="1"]');
  }
  if(el){ el.classList.add('hint'); AudioFX.pop(); }
  speak(say);
}
function nextRound(){
  Round.i++;
  if(Round.i>=Round.total){ completeGame(Round.game); }
  else renderRound();
}
function handleAnswer(btn){
  if(Round.locked || !Round.data) return;
  const correct = btn.dataset.correct==='1';
  if(correct){
    Round.locked=true;
    btn.classList.add('correct');
    recordSkill(Round.game, true);
    rightAnswer(Round.game, btn);
    const cfg = GAME_CFG[Round.game];
    if(cfg.onCorrect) cfg.onCorrect(btn, Round.data, nextRound);
    else{ AudioFX.success(); FX.burstAt(btn,26,1); const w = nm(pick(PRAISE)); const sid = speak(w); sayNext(nextRound, w, 950, sid); }
    save();
  }else{
    const talk = noteWrong(Round, Round.game);
    Round.attempts++;
    btn.classList.remove('wrong'); void btn.offsetWidth; btn.classList.add('wrong');
    AudioFX.gentle();
    const cfg = GAME_CFG[Round.game];
    if(cfg && cfg.onWrong){ if(talk) cfg.onWrong(btn, Round.data); }
    else if(talk) speak(nm(pick(ENCOURAGE)));
    if(Round.attempts>=HINT_AFTER){
      const wrap = $('#wrap-'+Round.game);
      const right = wrap.querySelector('[data-correct="1"]');
      if(right) right.classList.add('hint');
    }
  }
}
function bindGameWrap(id){
  const wrap = $('#wrap-'+id);
  wrap.addEventListener('click', e=>{
    // 答对以后到下一题之间那 4~8 秒（第四十二批实测），改前点什么都是空的。现在戳一下屏幕
    // 就收掉夸奖直接下一题。带 data-action 的那排按钮（再听一遍、交卷）各自有事，不许被吃掉。
    // 顺序也必须排在答题之前：夸奖期间正确答案还挂在屏幕上，孩子连点它就该是"往下走"，
    // 不能让它再走一遍 handleAnswer
    if(!e.target.closest('[data-action]') && skipWait()) return;
    const replay = e.target.closest('[data-action="replay"]');
    if(replay){
      AudioFX.click();
      if(Round.data && Round.game===id){
        // 「动物乐园」的题面是**一声叫**，不是那行字：原来按「再听一遍」只把「小猫在哪里？」重念
        // 一遍，孩子没听清那声叫就再也听不到第二遍。这一屏在未答对时必须先把那声叫放回去，
        // 叫完再念题干——同时开口时题干的头两个字会整个埋在吼声里（与答对后那两处同一形状）
        const tgt = !Round.locked && id==='animals' ? Round.data.target : null;
        if(tgt && tgt.sound){
          const howl = AudioFX.call(tgt.sound, 0);
          // 只在这一轮还没答、还没换题时才补念题干：孩子按完重听马上点选项的话，
          // 这条排着的句子会带着 hush() 把正在放的叫声掐掉，还压在吼声上念（同 autoHelp 那个 token）
          const tok = Round.token;
          later(()=>{ if(tok===Round.token && !Round.locked) speak(Round.data.speak); }, howl+60);
          return;
        }
        // 答对后气泡已经被 teach() 换成"为什么对"，这时再听一遍应该念气泡上的话；
        // 还念原来的题干就是嘴上说一套、耳朵听一套
        const b = wrap.querySelector('.prompt-bubble');
        const shown = Round.locked && b ? b.textContent.trim() : '';
        speak(shown || Round.data.speak);
      }
      return;
    }
    const btn = e.target.closest('[data-correct]');
    if(btn && Round.game===id) handleAnswer(btn);
  });
}
GAME_IDS.filter(id=>GAME_CFG[id]).forEach(bindGameWrap);
function finishCustom(id, el, say){
  Round.locked = true;
  recordSkill(id, true); rightAnswer(id, el); save();
  AudioFX.success(); FX.burstAt(el, 30, 1.1);
  const sid = say ? speakCn(say) : 0;
  sayNext(nextRound, say||'', 1250, sid);
}
function orderTap(btn){
  if(Round.game!=='order' || !Round.data || Round.locked) return;
  if(btn.classList.contains('done')) return;
  const r = Round.data, rank = +btn.dataset.rank;
  if(rank === r.order[r.step]){
    btn.classList.add('done'); AudioFX.pop(); FX.burstAt(btn, 12, .8);
    r.step++;
    if(r.step >= r.n){ finishCustom('order', btn, teach(r.descending?'排好啦，'+r.n+' 个从大到小。':'排好啦，'+r.n+' 个从小到大。')); }
    else speak(r.descending ? '选小一点的。' : '选大一点的。');
  }else{
    const talk = noteWrong(Round, 'order');
    Round.attempts++;
    btn.classList.remove('wrong'); void btn.offsetWidth; btn.classList.add('wrong');
    AudioFX.gentle();
    // 已经点掉几个后说"先找最小的"会被当成"刚点的那个错了"，改成指方向
    if(talk) speak(rank > r.order[r.step] ? '要小一点的。' : '要大一点的。');
    if(Round.attempts >= HINT_AFTER){
      $('#wrap-order').querySelectorAll('.order-item').forEach(b=>{
        if(!b.classList.contains('done') && +b.dataset.rank === r.order[r.step]) b.classList.add('hint');
      });
    }
  }
}
function listenTap(btn){
  if(Round.game!=='listen' || !Round.data || Round.locked) return;
  const r = Round.data, key = btn.dataset.listen;
  if(r.done[key]) return;
  if(key === r.seq[r.step]){
    r.done[key] = 1; btn.classList.add('done');
    AudioFX.pop(); FX.burstAt(btn, 12, .8);
    r.step++;
    if(r.step >= r.steps){ finishCustom('listen', btn, teach('全对啦！先点'+r.labels[0]+'，再点'+r.labels[1]+(r.steps===3?'，最后点'+r.labels[2]:'')+'。')); }
    else speak('再点'+r.labels[r.step]+'。');
  }else{
    const talk = noteWrong(Round, 'listen');
    Round.attempts++;
    btn.classList.remove('wrong'); void btn.offsetWidth; btn.classList.add('wrong');
    AudioFX.gentle();
    if(talk) speak((r.step?'再点':'先点')+r.labels[r.step]+'。');
    if(Round.attempts >= HINT_AFTER){
      const right = $('#wrap-listen').querySelector('[data-listen="'+r.seq[r.step]+'"]');
      if(right) right.classList.add('hint');
    }
  }
}
['order','listen','sort'].forEach(id=>{
  $('#wrap-'+id).addEventListener('click', e=>{
    if(Round.game !== id) return;
    if(e.target.closest('[data-action="replay"]')) return;
    if(id==='order'){
      const b = e.target.closest('[data-slot]');
      if(b) orderTap(b);
    }else if(id==='listen'){
      const b = e.target.closest('[data-listen]');
      if(b) listenTap(b);
    }else{
      const b = e.target.closest('[data-sort]');
      if(b) sortTap(b);
    }
  });
});
function sortTap(btn){
  if(Round.game!=='sort' || !Round.data || Round.locked) return;
  const r = Round.data, it = r.items.find(x=>x.key===btn.dataset.sort);
  // 同一件点两下不算两个：不挡的话连点三次就能骗完整一局
  if(!it || r.got[it.key]) return;
  if(it.belong){
    r.got[it.key] = 1; r.step++;
    btn.classList.add('done');
    AudioFX.pop(); FX.burstAt(btn, 12, .8);
    // 缩略图塞进筐（画在筐沿后面，看着像掉进去了）。整块在换局时随 wrap 重建，
    // 不挂 app/body，所以不会像拖拽 ghost 那样漏在屏幕上
    const hold = document.querySelector('#sortBasket .sort-hold');
    if(hold) hold.insertAdjacentHTML('beforeend', '<span class="sort-in">'+it.svg+'</span>');
    const bask = $('#sortBasket');
    if(bask){ bask.classList.remove('drop'); void bask.offsetWidth; bask.classList.add('drop'); }
    if(r.step >= r.belongN){
      const names = r.items.filter(x=>x.belong).map(x=>x.name);
      // 属性筐说「都会飞」，说「都是会飞的」像在念筐名，孩子听不出这是在讲什么
      finishCustom('sort', btn, teach('都进筐啦！'+names.join('、')+(r.cat.tail ? '都'+r.cat.tail+'。' : '都是'+r.cat.name+'。')));
    }else{
      speakCn(it.name+(r.cat.tail ? '，'+r.cat.tail : '，是'+r.cat.name)+'！还有 '+(r.belongN-r.step)+' 个。');
    }
  }else{
    const talk = noteWrong(Round, 'sort');
    Round.attempts++;
    btn.classList.remove('wrong'); void btn.offsetWidth; btn.classList.add('wrong');
    AudioFX.gentle();
    // 光说「不对」孩子不知道错在哪，得说清这东西真正的归属
    if(talk) speak(r.cat.neg ? it.name+r.cat.neg+'，筐里要放'+r.cat.name+'。'
                    : it.name+'是'+it.cat+'，筐里要放'+r.cat.name+'。');
    if(Round.attempts >= HINT_AFTER){
      $('#wrap-sort').querySelectorAll('.sort-opt').forEach(b=>{
        const x = r.items.find(i=>i.key===b.dataset.sort);
        if(x && x.belong && !r.got[x.key]) b.classList.add('hint');
      });
    }
  }
}

/* ================= 音乐琴键 ================= */
const KEYS = [
  {n:'do',  s:'哆',    f:261.63, c:'#FF6B6B', cd:'#D94848', art:'cat'},
  {n:'re',  s:'来',    f:293.66, c:'#FF9F1C', cd:'#D97F06', art:'dog'},
  {n:'mi',  s:'咪',    f:329.63, c:'#FFC53D', cd:'#D99E1B', art:'duck'},
  {n:'fa',  s:'发',    f:349.23, c:'#6BCB3D', cd:'#4E9C28', art:'frog'},
  {n:'sol', s:'索',    f:392.00, c:'#4CC9F0', cd:'#2BA3C9', art:'fish'},
  {n:'la',  s:'拉',    f:440.00, c:'#4361EE', cd:'#2F49C9', art:'cow'},
  {n:'si',  s:'西',    f:493.88, c:'#9B5DE5', cd:'#7A3FC2', art:'lion'},
  {n:'do↑', s:'高音哆', f:523.25, c:'#FF70A6', cd:'#D94E82', art:'star'}
];
/* 琴键的歌不再手写：直接取儿歌园那 48 首的旋律，孩子在这儿按的就是刚在那儿听过的调。
   琴键只有 do~高音哆 八个，所以低一个八度的 sol la si 折上来，超出这个范围的音跳过。
   取前两句（约 20 个音）就够唱完一段，再长宝宝按不完；短的排前面好挑 */
const DEG = {};
KEYS.forEach((k,i)=>{ DEG[Math.round(k.f)] = i; });
function keyOf(f){
  let x = f;
  while(x < 250) x *= 2;
  while(x > 540) x /= 2;
  const i = DEG[Math.round(x)];
  return i==null ? -1 : i;
}
function songOf(r){
  const seq = [], beat = [];
  for(const ln of r.lines){
    if(seq.length >= 8 && seq.length + ln.notes.length > 20) break;
    for(const nt of ln.notes){
      if(!nt[0]) continue;   // 谱面上的休止：跟弹只弹响音，休止不能进序列（0 音高在 keyOf 里会出不来）
      const i = keyOf(nt[0]);
      if(i >= 0){ seq.push(i); beat.push(nt[1] || 1); }
    }
    if(seq.length >= 20) break;
  }
  return {name:r.title, seq, beat};
}
const SONGS = RHYMES.map(songOf).filter(s=>s.seq.length >= 8).sort((a,b)=>a.seq.length-b.seq.length);
const Music = { songMode:false, step:0, song:SONGS[0] };
// 开始跟弹时把开头几个音念出来，孩子心里有旋律，不是在瞎点。
// 句子里"弹"后面必须带补语或宾语：光秃秃一个"亮键弹"，手机语音会念成 dàn
function songSay(){ const s=Music.song; return '《'+s.name+'》，跟着亮键弹下去。开头是 '+s.seq.slice(0,3).map(i=>KEYS[i].s).join('、')+'。'; }
function songPips(){
  return '<div class="song-progress" id="songProg" style="display:none">'+
    Music.song.seq.map(()=>'<i></i>').join('')+'</div>';
}
function renderMusic(){
  Music.songMode=false; Music.step=0; autoOn=false;
  const wrap = $('#wrap-music');
  wrap.innerHTML =
    '<div class="music-banner"><div class="txt" id="musicTxt">点琴键，自由弹。</div>'+
    '<button class="song-btn" type="button" data-action="pick" id="pickBtn">选歌</button>'+
    '<button class="song-btn" type="button" data-action="auto" id="autoBtn">自动弹</button>'+
    '<button class="song-btn" type="button" data-action="song" id="songBtn">跟弹</button></div>'+
    '<div class="song-pick" id="songPick" style="display:none">'+SONGS.map((s,i)=>
      '<button type="button" data-song="'+i+'">'+s.name+'</button>').join('')+'</div>'+
    songPips()+
    '<div class="keys">'+KEYS.map((k,i)=>
      '<button class="key" type="button" data-key-idx="'+i+'" style="--c:'+k.c+';--cd:'+k.cd+'" aria-label="琴键 '+k.n+'">'+
      ART[k.art]()+'<span class="sol">'+k.n+'</span></button>'
    ).join('')+'</div>';
  speak(nm('{n}，点一点琴键。'));
}
function updateSongUI(){
  const keys = document.querySelectorAll('#wrap-music .key');
  keys.forEach(k=>k.classList.remove('hint','dim'));
  const pips = document.querySelectorAll('#songProg i');
  pips.forEach((p,i)=>p.classList.toggle('done', i<Music.step));
  if(Music.songMode && Music.step<Music.song.seq.length){
    const target = keys[Music.song.seq[Music.step]];
    if(target){
      target.classList.add('hint');
      keys.forEach(k=>{ if(k!==target) k.classList.add('dim'); });
    }
  }
}
/* 自动弹：把这首曲子从头放一遍，亮哪个键就是哪个音，孩子先看一遍再自己上手。
   用 later 排队，所以离开这一页时 go() 里的 clearTimers 会一起停掉 */
let autoOn = false;
// 自动弹自己那串定时器单独记着：stopAuto 原来图省事调 clearTimers()，会把同一个槽里
// 「刚弹完一首、等旁白念完再发星星」的 musicPending 一起清掉——孩子按一下琴键，
// 明明弹完了却什么都没拿到。现在只掐自动弹这一根链，别的待办不受影响
let autoTimer = 0;
// 弹完整首曲子的「发星星」那一笔：只挂在定时器上的话，中途到点休息或换屏都会被 clearTimers 掐掉，
// 孩子明明弹对了却什么都没得到，进度条还永久停在满格。留个槽，休息解锁和换屏时补跑
let musicPending = null;
const AUTO_BEAT = 480;
function stopAuto(clear){
  if(!autoOn) return;
  autoOn = false;
  clearTimeout(autoTimer); autoTimer = 0;
  document.querySelectorAll('#wrap-music .key').forEach(k=>k.classList.remove('hint','pressed','dim'));
  const b = $('#autoBtn');
  if(b) b.classList.remove('on');
  // 手动停（按琴键接管、再点一下「自动弹」、去选歌/切跟弹）时，这一遍还没听完：
  // 进度条留在半格不动，看着像卡住了。收起并且清空，下次再放从头亮。
  // 放完整首那条路不传 clear，由 autoStep 自己把最后一格补满
  if(clear){
    const prog = $('#songProg');
    if(prog){
      prog.querySelectorAll('i').forEach(p=>p.classList.remove('done'));
      prog.style.display = 'none';
    }
  }
}
function autoStep(i){
  if(!autoOn) return;
  const keys = document.querySelectorAll('#wrap-music .key');
  keys.forEach(k=>k.classList.remove('hint','pressed','dim'));
  if(i >= Music.song.seq.length){
    stopAuto();
    // 最后一个音播完就收工，进度条还差最后一格没点亮，看着像少弹了一个音
    document.querySelectorAll('#songProg i').forEach(p=>p.classList.add('done'));
    const txt = $('#musicTxt');
    if(txt) txt.textContent = '听完了，轮到你按《'+Music.song.name+'》。';
    return;
  }
  const idx = Music.song.seq[i], el = keys[idx];
  if(el){ el.classList.add('hint','pressed'); FX.burstAt(el, 6, .5); }
  keys.forEach(k=>{ if(k!==el) k.classList.add('dim'); });
  document.querySelectorAll('#songProg i').forEach((p,j)=>p.classList.toggle('done', j<i));
  AudioFX.piano(KEYS[idx].f);
  autoTimer = later(()=>autoStep(i+1), Math.round((Music.song.beat[i]||1)*AUTO_BEAT));
}
function pressKey(idx){
  stopAuto(true);   // 孩子一上手就自动停，让给他弹；半截进度条也收起来
  const k = KEYS[idx];
  AudioFX.piano(k.f);
  const el = document.querySelector('#wrap-music .key[data-key-idx="'+idx+'"]');
  if(el){
    el.classList.add('pressed'); later(()=>el.classList.remove('pressed'), 160);
    FX.burstAt(el, 8, .6);
  }
  if(Music.songMode){
    const want = Music.song.seq[Music.step];
    if(idx===want){
      Music.step++;
      updateSongUI();
      if(Music.step>=Music.song.seq.length){
        Music.songMode=false;
        // 弹完要把「跟弹」那套 UI 收回去：原来只把 songMode 置 false，按钮还写着「退出」、
        // 进度条还满格，孩子按下去是从第一个音重弹，不是退出
        const sb = $('#songBtn');
        if(sb){ sb.classList.remove('on'); sb.textContent='跟弹'; }
        const prog = $('#songProg');
        if(prog) prog.style.display='none';
        updateSongUI();
        // 完成句后面隔着一段干等才进结算（语音串行，later 按 sayMs 调度），句长就是等待时长；
        // 曲名要念（孩子刚完成的是哪首），音数进度条满格已经看得见，不念第二遍把等待拉长
        const nm = Music.song.name;
        const done = '《'+nm+'》弹完啦！';
        const txt = $('#musicTxt');
        if(txt) txt.textContent = done;
        speakCn(done);
        musicPending = ()=>{ musicPending=null; completeGame('music'); };
        later(musicPending, sayMs(done));
      }
    }else if(el){
      el.classList.remove('wrong'); void el.offsetWidth; el.classList.add('wrong');
      speak('这是'+KEYS[idx].s+'，要按'+KEYS[want].s+'。');
    }
  }
}
$('#wrap-music').addEventListener('click', e=>{
  const pickBtn = e.target.closest('[data-action="pick"]');
  if(pickBtn){
    AudioFX.click();
    stopAuto(true);
    const box = $('#songPick');
    box.style.display = box.style.display==='none'?'flex':'none';
    return;
  }
  const chip = e.target.closest('[data-song]');
  if(chip){
    AudioFX.click();
    stopAuto(true);
    Music.song = SONGS[+chip.dataset.song];
    Music.step = 0; Music.songMode = true;
    document.querySelectorAll('#songPick button').forEach(b=>b.classList.toggle('on', b===chip));
    $('#songPick').style.display = 'none';
    $('#songBtn').classList.add('on');
    $('#songBtn').textContent = '退出';
    const prog = $('#songProg');
    prog.outerHTML = songPips();
    $('#songProg').style.display = 'flex';
    $('#musicTxt').textContent = '跟着亮键，弹《'+Music.song.name+'》。';
    updateSongUI();
    speak(songSay());
    return;
  }
  const autoBtn = e.target.closest('[data-action="auto"]');
  if(autoBtn){
    AudioFX.click();
    if(autoOn){ stopAuto(true); return; }
    Music.songMode = false; Music.step = 0;
    const sb = $('#songBtn');
    sb.classList.remove('on'); sb.textContent = '跟弹';
    const prog = $('#songProg');
    prog.outerHTML = songPips();
    $('#songProg').style.display = 'flex';
    updateSongUI();
    autoOn = true;
    autoBtn.classList.add('on');
    $('#musicTxt').textContent = '听一遍，《'+Music.song.name+'》。亮哪个键，就弹哪个音。';
    speak('听一遍，《'+Music.song.name+'》。');
    // 这颗 900ms 的启动定时器也得记进 autoTimer：孩子按了又关又开时，关的那一下
    // 只清 autoTimer（当时是 0）清不到它，旧链和新链就会各弹一遍，成了差半拍的二重奏
    autoTimer = later(()=>autoStep(0), 900);
    return;
  }
  const songBtn = e.target.closest('[data-action="song"]');
  if(songBtn){
    AudioFX.click();
    stopAuto(true);
    Music.songMode = !Music.songMode; Music.step=0;
    songBtn.classList.toggle('on', Music.songMode);
    songBtn.textContent = Music.songMode?'退出':'跟弹';
    $('#songProg').style.display = Music.songMode?'flex':'none';
    $('#musicTxt').textContent = Music.songMode?'跟着亮键，弹《'+Music.song.name+'》。':'点琴键，自由弹。';
    updateSongUI();
    if(Music.songMode) speak(songSay());
    return;
  }
  const key = e.target.closest('[data-key-idx]');
  if(key) pressKey(+key.dataset.keyIdx);
});

/* ================= 贴纸册 ================= */
const STICKERS = [
  {key:'cat',name:'小猫'},{key:'dog',name:'小狗'},{key:'duck',name:'小鸭'},
  {key:'cow',name:'奶牛'},{key:'frog',name:'青蛙'},{key:'lion',name:'狮子'},
  {key:'fish',name:'小鱼'},{key:'star',name:'星星'},{key:'heart',name:'爱心'},
  {key:'rainbow',name:'彩虹'},{key:'note',name:'音符'},{key:'flower',name:'小花'},
  {key:'bird',name:'小鸟'},{key:'goose',name:'大白鹅'}
];
function stickerArt(key){
  if(ART[key]) return ART[key]();
  return ART.star();
}
function renderStickers(){
  const wrap = $('#wrap-stickers');
  const got = S.stickers.length;
  wrap.innerHTML =
    '<div class="sticker-head">'+icon('star',22)+'贴纸 '+got+' / '+STICKERS.length+' 张</div>'+
    '<div class="sticker-grid">'+STICKERS.map(s=>{
      const has = S.stickers.includes(s.key);
      return '<button class="sticker-cell '+(has?'':'locked')+(has&&S.frame&&S.frame!=='none'?' frame-'+S.frame:'')+'" type="button" data-sticker="'+s.key+'" aria-label="'+s.name+(has?'':'（未解锁）')+'">'+
        stickerArt(s.key)+'<span class="sname">'+(has?s.name:'???')+'</span></button>';
    }).join('')+'</div>'+
    '<div class="chart-empty" style="margin-top:10px">'+(function(){
      const next = STICKERS.find(s=>!S.stickers.includes(s.key));
      return next ? '再完成一个游戏，就能解锁「'+next.name+'」！' : '全部收集完成，你是超级小玩家！';
    })()+'</div>'+
    '<div class="sec-label">'+icon('shield',19)+'成就徽章 '+achCount()+' / '+ACH.length+'</div>'+
    '<div class="ach-grid">'+ACH.map(a=>{
      const has = !!S.ach[a.id];
      return '<button class="ach-cell '+(has?'got':'locked')+'" type="button" data-ach="'+a.id+'" aria-label="'+a.name+(has?'，已获得':'，未获得')+'">'+
        '<span class="ach-medal" style="--c:'+a.c+'">'+icon(has?a.icon:'lock',24)+'</span><b>'+a.name+'</b><span>'+a.desc+'</span></button>';
    }).join('')+'</div>';
}
$('#wrap-stickers').addEventListener('click', e=>{
  const badge = e.target.closest('[data-ach]');
  if(badge){
    const a = ACH.find(x=>x.id===badge.dataset.ach);
    if(S.ach[a.id]){
      AudioFX.pop(); badge.classList.remove('boing'); void badge.offsetWidth; badge.classList.add('boing');
      FX.burstAt(badge, 12, .7);
      speak(a.name+'！做到啦！');
    }else{
      AudioFX.click();
      speak(a.name+'：'+a.desc);
    }
    return;
  }
  const cell = e.target.closest('[data-sticker]');
  if(!cell) return;
  const key = cell.dataset.sticker;
  const s = STICKERS.find(x=>x.key===key);
  if(S.stickers.includes(key)){
    AudioFX.pop(); cell.classList.remove('boing'); void cell.offsetWidth; cell.classList.add('boing');
    FX.burstAt(cell, 12, .7);
    speak(s.name+'！');
  }else{
    AudioFX.gentle();
    speak('还没解锁，去玩游戏吧。');
  }
});
function unlockSticker(){
  const next = STICKERS.find(s=>!S.stickers.includes(s.key));
  if(next){ S.stickers.push(next.key); save(); return next; }
  return null;
}

/* ================= 记忆翻牌 ================= */
const MEM_POOL = ['cat','dog','duck','frog','lion','cow','fish','star','bear','rabbit','goose','tiger'];
const MEM_NAMES = {cat:'小猫',dog:'小狗',duck:'小鸭',frog:'青蛙',lion:'狮子',cow:'奶牛',fish:'小鱼',star:'星星',bear:'小熊',rabbit:'小兔',goose:'大白鹅',tiger:'老虎'};
const Memory = {cards:[], open:[], matched:0, lock:false, pairs:0, peeking:false, left:0};
function enterMemory(){
  go('memory');
  Memory.pairs = adapt('memory').pairs;
  const keys = shuffle(MEM_POOL).slice(0, Memory.pairs);
  Memory.cards = shuffle([...keys,...keys]).map((k,i)=>({k,i,up:false,done:false}));
  Memory.open=[]; Memory.matched=0; Memory.lock=true;
  // 原来不管几对都只给 1.1 秒，大人在旁边都来不及看完。改成按对数给时间，还能自己点着提前开始
  Memory.left = (S.age==='small'?8:6) + Memory.pairs;
  Memory.peeking = true;
  renderMemory();
  requestAnimationFrame(()=>{
    Memory.cards.forEach(c=>c.up=true);
    document.querySelectorAll('#wrap-memory .mcard').forEach(el=>el.classList.add('up'));
  });
  speak('先记住位置。');
}
function memPeekTick(){
  if(!Memory.peeking) return;
  const bar = $('#wrap-memory .mem-peek');
  if(bar) bar.innerHTML = '<button class="big-btn" type="button" data-action="peek-go">开始翻牌</button>'+
    '<span class="peek-cd">'+Memory.left+'</span>';
  later(()=>{
    if(!Memory.peeking) return;
    Memory.left--;
    if(Memory.left<=0) memPeekEnd(); else memPeekTick();
  }, 1000);
}
function memPeekEnd(){
  if(!Memory.peeking) return;
  Memory.peeking=false; Memory.left=0;
  Memory.cards.forEach(c=>c.up=false);
  document.querySelectorAll('#wrap-memory .mcard').forEach(el=>el.classList.remove('up'));
  const bar = $('#wrap-memory .mem-peek'); if(bar) bar.innerHTML='';
  Memory.lock=false;
  speak('找一样的。');
}
function renderMemory(){
  const cols = Memory.pairs===3?3:4;
  $('#wrap-memory').innerHTML = promptHTML('找出两个一样的')+
    '<div class="game-body"><div class="mem-grid c'+cols+'">'+Memory.cards.map(c=>
      '<button class="mcard '+(c.up||c.done?'up':'')+' '+(c.done?'done':'')+'" type="button" data-midx="'+c.i+'" aria-label="卡片'+(c.i+1)+'">'+
      '<span class="m-inner"><span class="mface back">?</span><span class="mface front">'+ART[c.k]()+'</span></span></button>'
    ).join('')+'</div><div class="mem-peek"></div></div>';
  if(Memory.peeking) memPeekTick();
}
function memClick(idx){
  const c = Memory.cards[idx];
  if(Memory.lock || c.up || c.done) return;
  c.up = true; AudioFX.pop();
  const el = document.querySelector('#wrap-memory [data-midx="'+idx+'"]');
  el.classList.add('up');
  Memory.open.push(c);
  if(Memory.open.length===2){
    Memory.lock = true;
    const a = Memory.open[0], b = Memory.open[1];
    if(a.k===b.k){
      later(()=>{
        a.done=b.done=true;
        document.querySelector('#wrap-memory [data-midx="'+a.i+'"]').classList.add('done');
        document.querySelector('#wrap-memory [data-midx="'+b.i+'"]').classList.add('done');
        Memory.matched++; Memory.open=[]; Memory.lock=false;
        recordSkill('memory', true); save();
        rightAnswer('memory', el); AudioFX.success(); FX.burstAt(el,18,1);
        speak('这两张都是'+(MEM_NAMES[a.k]||a.k)+'，配成一对。');
        if(Memory.matched>=Memory.pairs) later(()=>completeGame('memory'), 800);
      }, 380);
    }else{
      const ea = document.querySelector('#wrap-memory [data-midx="'+a.i+'"]');
      const eb = document.querySelector('#wrap-memory [data-midx="'+b.i+'"]');
      if(ea) ea.classList.add('nope');
      if(eb) eb.classList.add('nope');
      later(()=>{
        a.up=b.up=false;
        document.querySelector('#wrap-memory [data-midx="'+a.i+'"]').classList.remove('up','nope');
        document.querySelector('#wrap-memory [data-midx="'+b.i+'"]').classList.remove('up','nope');
        Memory.open=[]; Memory.lock=false; AudioFX.gentle();
        recordSkill('memory', false); save();
      }, 950);
    }
  }
}
$('#wrap-memory').addEventListener('click', e=>{
  if(e.target.closest('[data-action="replay"]')){ AudioFX.click(); speak('找一样的。'); return; }
  if(e.target.closest('[data-action="peek-go"]')){ AudioFX.click(); memPeekEnd(); return; }
  const b = e.target.closest('[data-midx]');
  if(b) memClick(+b.dataset.midx);
});

/* ================= 喂一喂 ================= */
const FOODS = {
  fish:{name:'小鱼', art:()=>ART.fish()},
  carrot:{name:'胡萝卜', art:()=>ART.carrot()},
  bone:{name:'骨头', art:()=>ART.bone()},
  honey:{name:'蜂蜜', art:()=>ART.honey()},
  bread:{name:'面包', art:()=>ART.bread()},
  grass:{name:'青草', art:()=>ART.grass()},
  worm:{name:'小虫', art:()=>ART.worm()},
  peach:{name:'桃子', art:()=>ART.peach()},
  corn:{name:'玉米', art:()=>ART.corn()},
  pumpkin:{name:'南瓜', art:()=>ART.pumpkin()},
  balloon:{name:'气球', art:()=>ART.balloon('#FF70A6'), notFood:true}
};
// eats = 这个动物"确实也会吃"的其它食物：它们绝不能当干扰项，否则一题里会出现两个都说得通的答案
const FEED_PAIRS = [
  {animal:'cat',    name:'小猫', food:'fish',    sound:'cat',    eats:['fish'], why:'腥味重，它最爱。'},
  {animal:'dog',    name:'小狗', food:'bone',    sound:'dog',    eats:['bone','fish'], why:'啃骨头能让牙齿更结实。'},
  {animal:'bear',   name:'小熊', food:'honey',   sound:'bear',   eats:['honey','fish','grass','peach','corn'], why:'它顺着味道就能找到蜂窝。'},
  {animal:'rabbit', name:'小兔', food:'carrot',  sound:'rabbit', eats:['carrot','grass','peach','pumpkin','corn'], why:'胡萝卜脆脆的，正好磨门牙。'},
  {animal:'duck',   name:'小鸭', food:'fish',    sound:'duck',   eats:['fish','worm','grass','corn','bread','pumpkin'], why:'它在水里游，捉得到小鱼小虾。'},
  {animal:'cow',    name:'奶牛', food:'grass',   sound:'cow',    eats:['grass','corn','carrot','pumpkin'], why:'吃草的牛才能挤出牛奶。'},
  {animal:'bird',   name:'小鸟', food:'worm',    sound:'bird',   eats:['worm','fish','corn','peach','bread'], why:'虫子身上全是营养。'},
  {animal:'monkey', name:'小猴', food:'peach',   sound:'monkey', eats:['peach','corn','carrot','pumpkin'], why:'它剥皮的本事很灵巧。'},
  {animal:'horse',  name:'小马', food:'grass',   sound:'horse',   eats:['grass','carrot','pumpkin'], why:'马的牙适合慢慢嚼草。'},
  {animal:'pig',    name:'小猪', food:'pumpkin', sound:'pig',    eats:['pumpkin','corn','carrot','grass','bread'], why:'南瓜又甜又软，拱起来方便。'},
  {animal:'goose',  name:'大鹅', food:'corn',    sound:'goose',  eats:['corn','grass','carrot','pumpkin'], why:'扁扁的嘴正好夹住谷粒。'},
  {animal:'frog',   name:'青蛙', food:'worm',    sound:'frog',   eats:['worm'], why:'舌头一翻就把虫子粘住。'}
];
const Feed = {round:0, total:4, pair:null, foods:[], locked:true, sel:null, wrongSkill:false, wrongAt:0};
function enterFeed(){
  Feed.round = 0;
  Feed.total = feedTotal(S.age, levelOf('feed'));
  go('feed');
  feedRound();
}
function feedRound(){
  const lv = levelOf('feed'), small = S.age==='small';
  const n = small ? (lv===2?3:2) : (lv===0?3:4);
  const pair = bagPick('feed', FEED_PAIRS);
  const distract = shuffle(Object.keys(FOODS).filter(f => pair.food!==f && !pair.eats.includes(f) && !FOODS[f].notFood)).slice(0,n-1);
  if(lv===2 && n>=3) distract[0] = 'balloon';
  Feed.pair = pair;
  Feed.foods = shuffle([pair.food].concat(distract));
  // ghost 挂在 body 上，重建 #wrap-feed 清不掉它；先把引用用完就摘掉，别等 feedDrag 置空后再也找不到
  document.querySelectorAll('.feed-ghost').forEach(n=>n.remove());
  Feed.locked = false; Feed.sel = null; feedDrag = null;
  Feed.wrongSkill = false; Feed.wrongAt = 0;
  $('#wrap-feed').innerHTML = pipsHTML(Feed.round, Feed.total)+
    promptHTML('喂一喂，'+pair.name+'吃什么？')+
    '<div class="game-body"><div class="feed-board">'+
      '<div class="feed-animal" id="feedDrop" role="button" aria-label="'+pair.name+'">'+ART[pair.animal]()+'<span class="feed-mouth">喂我</span></div>'+
      '<div class="feed-tray">'+Feed.foods.map(f=>
        '<button class="feed-food" type="button" data-food="'+f+'" aria-label="'+FOODS[f].name+'">'+FOODS[f].art()+'<span>'+FOODS[f].name+'</span></button>'
      ).join('')+'</div>'+
    '</div></div>';
  $('#wrap-feed').querySelectorAll('.feed-food').forEach(b=>b.addEventListener('pointerdown', feedDown));
  speak(pair.name+'吃什么？');
}
let feedDrag = null;
function feedDown(e){
  if(Feed.locked || feedDrag) return;
  e.preventDefault();
  const btn = e.currentTarget;
  feedDrag = {key:btn.dataset.food, btn, x0:e.clientX, y0:e.clientY, moved:false, ghost:null};
  try{ btn.setPointerCapture(e.pointerId); }catch(err){}
  btn.addEventListener('pointermove', feedMove);
  btn.addEventListener('pointerup', feedUp);
  btn.addEventListener('pointercancel', feedUp);
}
function feedMove(e){
  const d = feedDrag;
  if(!d) return;
  const dx = e.clientX-d.x0, dy = e.clientY-d.y0;
  if(!d.moved && Math.hypot(dx,dy) > 10){
    d.moved = true;
    const g = document.createElement('div');
    g.className = 'feed-ghost';
    g.innerHTML = FOODS[d.key].art();
    document.body.appendChild(g);
    d.ghost = g;
    d.btn.classList.add('taken');
  }
  if(!d.moved) return;
  d.ghost.style.left = e.clientX+'px';
  d.ghost.style.top = e.clientY+'px';
  const drop = $('#feedDrop');
  if(drop){
    const r = drop.getBoundingClientRect();
    drop.classList.toggle('hot', e.clientX>=r.left-26 && e.clientX<=r.right+26 && e.clientY>=r.top-26 && e.clientY<=r.bottom+26);
  }
}
function feedUp(e){
  const d = feedDrag;
  if(!d) return;
  d.btn.removeEventListener('pointermove', feedMove);
  d.btn.removeEventListener('pointerup', feedUp);
  d.btn.removeEventListener('pointercancel', feedUp);
  if(d.ghost) d.ghost.remove();
  d.btn.classList.remove('taken');
  const drop = $('#feedDrop');
  if(drop) drop.classList.remove('hot');
  feedDrag = null;
  if(d.moved){
    const r = drop ? drop.getBoundingClientRect() : null;
    if(r && e.clientX>=r.left-26 && e.clientX<=r.right+26 && e.clientY>=r.top-26 && e.clientY<=r.bottom+26) feedTry(d.key);
  }else{
    feedSelect(d.key, d.btn);
  }
}
function feedSelect(key, btn){
  if(Feed.sel === key){
    Feed.sel = null; btn.classList.remove('sel'); return;
  }
  Feed.sel = key;
  $('#wrap-feed').querySelectorAll('.feed-food').forEach(b=>b.classList.toggle('sel', b===btn));
  AudioFX.click(); speak(FOODS[key].name);
}
function feedTry(key){
  if(Feed.locked || !Feed.pair) return;
  const drop = $('#feedDrop');
  if(key === Feed.pair.food){
    Feed.locked = true; Feed.sel = null;
    if(drop) drop.classList.add('nom');
    // 这一声动物叫走人声仿声（第四十一批按用户定夺：录音先去掉）；没有仿声登记的（比如小鱼）
    // 放统一成功音，不再退回合成的仿叫声——那种「像又不太像」的怪声孩子不爱听。
    const howl = AudioFX.call(Feed.pair.sound, 0);
    if(!howl) AudioFX.success();
    FX.burstAt(drop || $('#wrap-feed'), 26, 1.1);
    const say = Feed.pair.name+'吃'+FOODS[key].name+'。'+Feed.pair.why;
    const wait = howl ? howl+60 : 520;
    later(()=>speakCn(say), wait);
    recordSkill('feed', true); rightAnswer('feed', drop); save();
    later(()=>{
      Feed.round++;
      if(Feed.round >= Feed.total) completeGame('feed');
      else feedRound();
    }, Math.max(1400, wait + sayMs(say) + 220));
  }else{
    const talk = noteWrong(Feed, 'feed');
    AudioFX.gentle();
    if(talk) speak(FOODS[key].notFood ? '气球不能吃。' : Feed.pair.name+'不吃'+FOODS[key].name+'。');
    const btn = $('#wrap-feed').querySelector('.feed-food[data-food="'+key+'"]');
    if(btn){ btn.classList.remove('wrong'); void btn.offsetWidth; btn.classList.add('wrong'); }
  }
}
$('#wrap-feed').addEventListener('click', e=>{
  if(e.target.closest('[data-action="replay"]')){
    AudioFX.click();
    if(Feed.pair){
      // 和动物乐园那一处同一形状：「再听一遍」从前只重念「大鹅吃什么？」，孩子没听清的那声叫
      // 再也听不到第二遍。先把这一声放回去，叫完再念题干（同时开口时题干头两个字会被埋住）
      const howl = AudioFX.call(Feed.pair.sound, 0);
      const tok = Feed.round;
      later(()=>{ if(tok===Feed.round && !Feed.locked) speak(Feed.pair.name+'吃什么？'); }, howl+60);
    }
    return;
  }
  if(!e.target.closest('#feedDrop')) return;
  // 两岁孩子的第一反应是去点那张大动物脸。没有选食物时原来什么都不发生也不出声，
  // 他会以为程序坏了；这里改成告诉他先拿一个吃的
  if(!Feed.sel){ AudioFX.gentle(); speak(Feed.pair ? '先点一个吃的，再喂给'+Feed.pair.name+'。' : '先点一个吃的。'); return; }
  feedTry(Feed.sel);
});

/* ================= 拼一拼 ================= */
const Puzzle = {kind:'house', n:2, slots:[], sel:-1, round:0, total:2, locked:false};
function enterPuzzle(){
  Puzzle.round = 0;
  Puzzle.total = puzzleTotal(S.age);
  go('puzzle');
  puzzleRound();
}
function puzzleRound(){
  Puzzle.n = puzzleGrid(S.age, levelOf('puzzle'));
  const kinds = Object.keys(PUZZLE_PICS).filter(k=>k!==Puzzle.kind);
  Puzzle.kind = bagPick('puzzle', kinds.length ? kinds : Object.keys(PUZZLE_PICS));
  const total = Puzzle.n*Puzzle.n;
  let tries = 0;
  do{
    Puzzle.slots = shuffle([...Array(total).keys()]);
    tries++;
  }while(Puzzle.slots.every((v,i)=>v===i) && tries<30);
  Puzzle.sel = -1; Puzzle.locked = false;
  renderPuzzle(false);
}
function renderPuzzle(quiet){
  const wrap = $('#wrap-puzzle'), n = Puzzle.n;
  wrap.innerHTML = pipsHTML(Puzzle.round, Puzzle.total)+
    promptHTML('拼一拼，拼出'+PUZZLE_PICS[Puzzle.kind].name+'。')+
    '<div class="game-body"><div class="puzzle-wrap">'+
      '<div class="puzzle-ref">'+icon('eye',18)+'<span>原图</span>'+puzzlePieceArt(Puzzle.kind, null, n)+'</div>'+
      '<div class="puzzle-grid n'+n+'" id="puzzleGrid">'+Puzzle.slots.map((part,pos)=>
        '<button class="puzzle-piece" type="button" data-pos="'+pos+'" aria-label="方块 '+(pos+1)+'">'+puzzlePieceArt(Puzzle.kind, part, n)+'</button>'
      ).join('')+'</div>'+
      '<div class="puzzle-hint" style="font-size:13px;font-weight:900;color:var(--ink-soft)">点两块，换位置</div>'+
    '</div></div>';
  $('#puzzleGrid').addEventListener('click', puzzleClick);
  if(!quiet) speak('把图画拼好。');
}
function puzzleClick(e){
  if(Puzzle.locked) return;
  const b = e.target.closest('[data-pos]');
  if(!b) return;
  const pos = +b.dataset.pos;
  if(Puzzle.sel < 0){
    Puzzle.sel = pos; b.classList.add('sel'); AudioFX.click();
    speak('再点一块。');
    return;
  }
  if(Puzzle.sel === pos){
    b.classList.remove('sel'); Puzzle.sel = -1; return;
  }
  const a = Puzzle.sel; Puzzle.sel = -1;
  const tmp = Puzzle.slots[a]; Puzzle.slots[a] = Puzzle.slots[pos]; Puzzle.slots[pos] = tmp;
  AudioFX.pop(); FX.burstAt(b, 10, .7);
  const solved = Puzzle.slots.every((v,i)=>v===i);
  renderPuzzle(true);
  if(solved){
    Puzzle.locked = true;
    const grid = $('#puzzleGrid');
    if(grid) grid.classList.add('solved');
    AudioFX.success(); FX.burstAt(grid || $('#wrap-puzzle'), 34, 1.2);
    const say = '拼好啦！'+(Puzzle.n*Puzzle.n)+' 块拼成'+PUZZLE_PICS[Puzzle.kind].name+'！';
    speakCn(say);
    recordSkill('puzzle', true); rightAnswer('puzzle', grid); save();
    later(()=>{
      Puzzle.round++;
      if(Puzzle.round >= Puzzle.total) completeGame('puzzle');
      else puzzleRound();
    }, Math.max(1400, sayMs(say)));
  }
}
$('#wrap-puzzle').addEventListener('click', e=>{
  if(e.target.closest('[data-action="replay"]')){ AudioFX.click(); speak('点两块，换位置。'); }
});
