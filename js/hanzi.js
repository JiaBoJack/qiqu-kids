// 奇趣乐园 · hanzi.js —— 由 index.html 单文件按模块拆出，加载顺序见 index.html 底部的 script 标签
/* ================= 汉字岛 ================= */
const HANZI = [
  {id:'ri',   char:'日', py:'rì',   mean:'太阳', art:'sun',      words:['日出','生日']},
  {id:'yue',  char:'月', py:'yuè',  mean:'月亮', art:'moon',     words:['月光','月牙']},
  {id:'xing', char:'星', py:'xīng', mean:'星星', art:'star',     words:['星光','火星']},
  {id:'shan', char:'山', py:'shān', mean:'高山', art:'mountain', words:['大山','上山']},
  {id:'shui', char:'水', py:'shuǐ', mean:'河水', art:'water',    words:['喝水','水果']},
  {id:'huo',  char:'火', py:'huǒ',  mean:'火苗', art:'fire',     words:['火车','火红']},
  {id:'mu',   char:'木', py:'mù',   mean:'树木', art:'tree',     words:['木头','树木']},
  {id:'mi',   char:'米', py:'mǐ',   mean:'大米', art:'grains',   words:['米饭','大米']},
  {id:'he',   char:'禾', py:'hé',   mean:'禾苗', art:'corn',     words:['禾苗','锄禾']},
  {id:'zhu',  char:'竹', py:'zhú',  mean:'竹子', art:'bamboo',   words:['竹子','竹篮']},
  {id:'shi',  char:'石', py:'shí',  mean:'石头', art:'stones',   words:['石头','山石']},
  {id:'li',   char:'立', py:'lì',   mean:'站直', art:'stand',    words:['立正','站立']},
  {id:'jing', char:'井', py:'jǐng', mean:'水井', art:'well',     words:['水井','井口']},
  {id:'zhong',char:'中', py:'zhōng',mean:'中间', art:'flag',     words:['中间','水中']},
  {id:'zhou', char:'舟', py:'zhōu', mean:'小船', art:'boat',     words:['小舟','龙舟']},
  {id:'da',   char:'大', py:'dà',   mean:'大人', art:'spread',   words:['大人','大小']},
  {id:'xiao', char:'小', py:'xiǎo', mean:'小小的', art:'specks', words:['小心','小宝宝']},
  {id:'ren',  char:'人', py:'rén',  mean:'人们', art:'person',   words:['大人','好人']},
  {id:'xin',  char:'心', py:'xīn',  mean:'爱心', art:'heart',    words:['开心','爱心']},
  {id:'kou',  char:'口', py:'kǒu',  mean:'嘴巴', art:'mouth',    words:['人口','出口']},
  {id:'mu2',  char:'目', py:'mù',   mean:'眼睛', art:'eye',      words:['目光','题目']},
  {id:'er',   char:'耳', py:'ěr',   mean:'耳朵', art:'ear',      words:['耳朵','木耳']},
  {id:'shou', char:'手', py:'shǒu', mean:'小手', art:'hand',     words:['手心','拍手']},
  {id:'zu',   char:'足', py:'zú',   mean:'小脚', art:'foot',     words:['足球','足迹']},
  {id:'yu2',  char:'雨', py:'yǔ',   mean:'下雨', art:'rain',     words:['下雨','雨伞']},
  {id:'yun',  char:'云', py:'yún',  mean:'白云', art:'cloud',    words:['白云','云朵']},
  {id:'tian', char:'田', py:'tián', mean:'田地', art:'paddy',    words:['水田','田野']},
  {id:'men',  char:'门', py:'mén',  mean:'大门', art:'door',     words:['门口','大门']},
  {id:'niao', char:'鸟', py:'niǎo', mean:'小鸟', art:'bird',     words:['飞鸟','鸟儿']},
  {id:'yu',   char:'鱼', py:'yú',   mean:'小鱼', art:'fish',     words:['金鱼','鱼儿']},
  {id:'yang', char:'羊', py:'yáng', mean:'小羊', art:'sheep',    words:['山羊','绵羊']},
  {id:'niu',  char:'牛', py:'niú',  mean:'水牛', art:'cow',      words:['牛奶','小牛']},
  {id:'chong',char:'虫', py:'chóng',mean:'小虫', art:'worm',     words:['虫子','小虫']},
  {id:'tu',   char:'兔', py:'tù',   mean:'白兔', art:'rabbit',   words:['兔子','白兔']},
  {id:'guo',  char:'果', py:'guǒ',  mean:'水果', art:'apple',    words:['水果','苹果']},
  // 第二批：甲骨文本来就画得像、今字骨架也对得上的动物字，全部标进阶（2-3 岁先不给）
  {id:'ma',   char:'马', py:'mǎ',   mean:'小马', art:'horse',    words:['小马','马上']},
  {id:'hu',   char:'虎', py:'hǔ',   mean:'老虎', art:'tiger',    words:['老虎','虎头']},
  {id:'xiang',char:'象', py:'xiàng',mean:'大象', art:'elephant', words:['大象','象牙']},
  {id:'lu',   char:'鹿', py:'lù',   mean:'小鹿', art:'deer',     words:['小鹿','鹿角']},
  {id:'yan',  char:'燕', py:'yàn',  mean:'小燕子', art:'swallow', words:['燕子','春燕']},
  {id:'gui',  char:'龟', py:'guī',  mean:'乌龟', art:'turtle',   words:['乌龟','海龟']},
  {id:'shu',  char:'鼠', py:'shǔ',  mean:'小老鼠', art:'mouse',  words:['老鼠','鼠洞']},
  // 第三批：甲骨文里真有这么画的物件字，动物两只、器物三件、羽毛一对
  {id:'quan', char:'犬', py:'quǎn', mean:'小狗', art:'dog',      words:['警犬','猎犬']},
  {id:'shi2', char:'豕', py:'shǐ',  mean:'猪', art:'pig',       words:['野猪','小猪']},
  {id:'ge',   char:'戈', py:'gē',   mean:'古代兵器', art:'ge',  words:['长戈','戈矛']},
  {id:'ding', char:'鼎', py:'dǐng', mean:'古代大锅', art:'ding', words:['铜鼎','大鼎']},
  // 「弹弓」要念 dàn，可表里没有弹（音乐游戏那边全是 tán），换不成对的词就别留歧义
  {id:'gong', char:'弓', py:'gōng', mean:'射箭的弓', art:'bow', words:['拉弓','弓箭']},
  {id:'yu3',  char:'羽', py:'yǔ',   mean:'鸟的羽毛', art:'feather', words:['羽毛','羽毛球']},
  // 第四批：贝和车是「照着物件描」的老字，林是两棵树叠出来的，齿子还是那副身体部位的路子
  {id:'bei',  char:'贝', py:'bèi',  mean:'贝壳', art:'shell', words:['贝壳','贝币']},
  {id:'che',  char:'车', py:'chē',  mean:'小车', art:'cart',  words:['马车','车轮']},
  {id:'hong', char:'虹', py:'hóng', mean:'天上的彩虹', art:'rainbow', words:['彩虹','虹桥']},
  {id:'lin',  char:'林', py:'lín',  mean:'一片树林', art:'tree',  words:['树林','森林']},
  {id:'chi',  char:'齿', py:'chǐ',  mean:'牙齿', art:'tooth', words:['牙齿','齿轮']},
  {id:'zi',   char:'子', py:'zǐ',   mean:'小宝宝', art:'baby',  words:['孩子','儿子']}
];
const Hanzi = {id:null, playing:false};
function renderHanziList(){
  go('hanzi');
  clearTimers(); Hanzi.playing=false;   // 从详情按返回时 go() 同屏不停，演变动画的定时器要自己收
  const wrap = $('#wrap-hanzi');
  wrap.classList.remove('is-quiz');
  wrap.classList.add('is-list');
  paintBackBtn();
  const list = ageList(HANZI,'hanzi');
  const doneN = ageProgress('hanzi').got;   // 别在这再数一遍：和首页角标、家长中心那行必须是同一个数（第二十八批）
  wrap.innerHTML = '<div class="sticker-head">'+icon('book',22)+'认一认，图画变汉字'+randBtn('hanzi')+'</div>'+
    '<div class="hanzi-grid">'+list.map(h=>
      '<button class="hanzi-cell'+(S.learned.hanzi.includes(h.id)?' done':'')+(isHard('hanzi',h.id)?' hard':'')+'" type="button" data-hanzi="'+h.id+'" aria-label="'+h.char+'，'+h.mean+'">'+
      '<span class="hz">'+h.char+'</span><span class="py">'+h.py+'</span><span class="thumb">'+ART[h.art]()+'</span></button>').join('')+'</div>'+
    '<div class="chart-empty">已认识 '+doneN+' / '+list.length+' 个字 · '+(S.age==='small'?'先给简单的，进阶字大了再学':'标了点的字是进阶')+'</div>';
  wrap.onclick = e=>{
    const rb = e.target.closest('[data-rand]');
    if(rb){ AudioFX.click(); openRandom('hanzi'); return; }
    const b = e.target.closest('[data-hanzi]');
    if(b){ AudioFX.click(); saveListScroll('hanzi'); openHanzi(b.dataset.hanzi); }
  };
  speak(nm('{n}，点一个字。'));
  restoreListScroll('hanzi');
}
function openHanzi(id){ Hanzi.id=id; Hanzi.playing=false; $('#wrap-hanzi').classList.remove('is-list','is-quiz'); renderHanzi(); }
function hzStage(i){
  document.querySelectorAll('#wrap-hanzi .hz-stage').forEach((el,j)=>{
    el.classList.toggle('now', j===i);
    if(j!==i) el.classList.remove('morph-a');
  });
  document.querySelectorAll('#wrap-hanzi .hz-arrow').forEach((el,j)=>el.classList.toggle('lit', j<i));
}
function renderHanzi(){
  const h = HANZI.find(x=>x.id===Hanzi.id);
  const wrap = $('#wrap-hanzi');
  paintBackBtn();
  wrap.innerHTML =
    '<div class="hz-stages">'+
      '<button class="hz-stage" type="button" data-hzstage="0" aria-label="图画">'+ART[h.art]()+'<span class="cap">图画</span></button>'+
      '<span class="hz-arrow">→</span>'+
      '<button class="hz-stage old" type="button" data-hzstage="1" aria-label="古文字">'+ART.glyph(h.char)+'<span class="cap">古文字</span></button>'+
      '<span class="hz-arrow">→</span>'+
      '<button class="hz-stage" type="button" data-hzstage="2" aria-label="现在的字"><span class="hz-morph"><span class="g-anc">'+ART.glyph(h.char)+'</span><span class="big">'+h.char+'</span></span><span class="cap">'+h.py+'</span></button>'+
    '</div>'+
    '<div class="hz-mean">'+h.mean+' · 点上面的方块听一听</div>'+
    '<div class="hz-word-row">'+h.words.map(w=>'<button class="hz-word" type="button" data-hzword="'+w+'">'+w+'</button>').join('')+'</div>'+
    '<div class="read-btns pri-btns">'+
      '<button class="m-btn pri-btn" type="button" data-action="h-evolve" style="--c:var(--sunny);--cd:var(--sunny-d)">'+icon('refresh',20)+'变一变</button>'+
      '<div class="pri-sub">'+
      '<button class="m-btn" type="button" data-action="h-quiz" style="--c:var(--grass);--cd:var(--grass-d)">'+icon('star',20)+'考考我</button>'+
      '<button class="m-btn" type="button" data-action="h-list" style="--c:var(--sand);--cd:#D9C9AE">'+icon('book',20)+'换一个字</button>'+
      '</div>'+
    '</div>';
  wrap.onclick = e=>{
    const st = e.target.closest('[data-hzstage]');
    if(st){
      AudioFX.click(); clearTimers(); Hanzi.playing=false;
      const i = +st.dataset.hzstage;
      wrap.querySelectorAll('.hz-stage').forEach(el=>el.classList.remove('morph-a'));
      hzStage(i);
      speak(i===0 ? h.mean+'的图画。'
        : i===1 ? '古人照着'+h.mean+'画的。'
        : h.char+'，'+h.mean+'。');
      return;
    }
    const w = e.target.closest('[data-hzword]');
    if(w){ AudioFX.click(); speak(w.dataset.hzword); return; }
    const a = e.target.closest('[data-action]');
    if(!a) return;
    AudioFX.click();
    if(a.dataset.action==='h-list'){ clearTimers(); Hanzi.playing=false; renderHanziList(); return; }
    if(a.dataset.action==='h-quiz'){ clearTimers(); Hanzi.playing=false; hanziQuiz(h); return; }
    if(a.dataset.action==='h-evolve'){
      if(Hanzi.playing) return;
      Hanzi.playing=true;
      const st3 = wrap.querySelector('[data-hzstage="2"]');
      // 每一步都接着上一句念完，而不是写死毫秒：speak 是 QUEUE_FLUSH，「这是太阳。」按
      // sayMs 要念 2 秒（安卓侧还压到 0.85 倍速只会更长），原来 1900ms 就开口第二句，
      // 第一句的尾巴必然被自己掐掉
      const t1='这是'+h.mean+'。', t2='古人这样画。', t3=h.char+'，'+h.words[0]+'！';
      const a1=sayMs(t1), a2=a1+sayMs(t2), a3=a2+1700;
      hzStage(0); speak(t1);
      later(()=>{ hzStage(1); speak(t2); }, a1);
      // 古文字先飘到最后一格，再化开变成现在的字，中间不断
      later(()=>{ st3.classList.add('morph-a'); }, a2);
      later(()=>{ st3.classList.remove('morph-a'); }, a2+1300);
      later(()=>{ hzStage(2); AudioFX.success(); FX.burstAt(st3,20,.9); speak(t3); }, a3);
      later(()=>{ Hanzi.playing=false; }, a3+sayMs(t3));
    }
  };
  hzStage(2);
  speak(h.char+'，'+h.mean+'。');
}
// 幼儿分不清的近形字：外框一样、只差一两笔的，其中一个当答案时另一个不能进选项。
// 按 id 记（id 比字形稳，换字体也不会漂）；判定时两个方向都查，表写漏一边也不失效。
const HANZI_NEAR = {
  ri:'mu2 kou tian', mu2:'ri yue', kou:'ri tian', tian:'ri kou', yue:'mu2',
  mu:'mi he', mi:'mu he', he:'mu mi',
  da:'ren quan', ren:'da quan', quan:'da ren',
  niu:'yang', yang:'niu'
};
function hanziNear(a,b){
  return (HANZI_NEAR[a]||'').split(' ').indexOf(b) >= 0 || (HANZI_NEAR[b]||'').split(' ').indexOf(a) >= 0;
}
function hanziQuiz(h){
  const n = adapt('hanzi').opts;
  const pool = ageList(HANZI,'hanzi');
  // 只差一两笔的字不许同框：颜色题有 COLOR_NEAR、剪影题有 SHADOW_SAME，字题此前没有——
  // 「日」旁边站一个「田」，孩子蒙对也不算认得，蒙错反而是冤枉他。
  // 注意是**选项两两**都不行，不是只跟答案比：光把「田」从「日」的旁边赶跑，
  // 剩下两个干扰项「木」和「米」照样能站一块儿（_games-check 的 C1 就是这么被抓到的）。
  const cand = shuffle(pool.filter(x=>x.id!==h.id && !hanziNear(h.id,x.id)));
  const others = [];
  cand.forEach(x=>{ if(others.length<n-1 && !others.some(o=>hanziNear(o.id,x.id))) others.push(x); });
  if(others.length < n-1) cand.forEach(x=>{ if(others.length<n-1 && others.indexOf(x)<0) others.push(x); });   // 池子太小也不能出成只剩一两个选项
  if(others.length < n-1){ const back = shuffle(pool.filter(x=>x.id!==h.id && others.indexOf(x)<0));
    back.forEach(x=>{ if(others.length<n-1) others.push(x); }); }                          // 兜底：宁可近形同框，也不能选项数不够
  const cols = ['#FFC53D','#4CC9F0','#FF70A6','#6BCB3D'];
  const opts = shuffle([h,...others]).map((x,i)=>({key:x.id, correct:x.id===h.id, label:x.py, svg:ART.char(x.char, cols[i%cols.length])}));
  showQuiz($('#wrap-hanzi'), {
    prompt:'「'+h.mean+'」是哪个字？',
    speak:'哪个是「'+h.char+'」？',
    head:'<div class="hz-quiz-pic">'+ART[h.art]()+'</div>',
    opts
  }, ()=>{ markLearned('hanzi',h.id); completeGame('hanzi', h.id); });
}
