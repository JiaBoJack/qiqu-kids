// 奇趣乐园 · story.js —— 由 index.html 单文件按模块拆出，加载顺序见 index.html 底部的 script 标签
/* ================= 学习通用 ================= */
function markLearned(type, id){
  if(!S.learned[type].includes(id)){ S.learned[type].push(id); save(); }
  // 听过/答完就算这一篇了结了：残留的「接着听」指向它只会把孩子拉回半截，
  // 诗词答完题、故事答完题也会走到这里，所以统一在这里清
  if(S.resume && S.resume.kind===type && S.resume.id===id){ S.resume=null; save(); }
}
// 答对之后那 950ms 的接力是定时器，休息屏一清就没了，locked 又把选项全锁死；
// 把待办的那一步留一份在外面，解锁时 resumeAfterRest 补上，孩子那一题不白答
let quizPending = null;
function showQuiz(wrap, quiz, cb){
  wrap.classList.remove('is-list'); wrap.classList.add('is-quiz');
  paintBackBtn();
  wrap.innerHTML = promptHTML(quiz.prompt)+(quiz.head||'')+
    '<div class="game-body"><div class="opt-grid">'+shuffle(quiz.opts).map(o=>optHTML(o)).join('')+'</div></div>';
  speak(quiz.speak||quiz.prompt);
  const skillId = wrap.id.replace('wrap-','');
  let attempts=0, locked=false, wrong={};
  quizPending = null;
  wrap.onclick = e=>{
    if(e.target.closest('[data-action="replay"]')){ AudioFX.click(); speak(quiz.speak||quiz.prompt); return; }
    const b = e.target.closest('[data-correct]');
    if(!b || locked) return;
    if(b.dataset.correct==='1'){
      locked=true; b.classList.add('correct');
      AudioFX.success(); FX.burstAt(b,26,1); rightAnswer(skillId, b);
      recordSkill(skillId, true); save();
      quizPending = ()=>{ locked=false; cb(); };
      later(()=>{ quizPending=null; cb(); }, 950);
    }else{
      const talk = noteWrong(wrong, skillId);
      attempts++; b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong');
      AudioFX.gentle(); if(talk) speak(nm(pick(ENCOURAGE)));
      if(attempts>=2){ const r=wrap.querySelector('[data-correct="1"]'); if(r) r.classList.add('hint'); }
    }
  };
}

/* ================= 故事屋 ================= */
// 内容分层：2-3 岁只列简单的，4-5 岁全列（HARD 里登记的都是进阶内容）。
// 诗词的分层规则（第二十一批）：词牌一律进阶，诗按长度登记
const HARD = {
  story:['bridge','brave','water','crow','horse','pigs','race','monkey','catfish','gudong','mousewed','p3','p4','p5','waitpot','nightlight','tapwater','path','medicine','seed','blockfight','maze','skills','pushcart'],
  poem:['luzhai','xiangsi','xunyin','jueju','waterfall','baidi','willow','shanxing','wanglun','youzi','leyoub','jingting','niaomin','fengqiao','tianmen','yinhu','huichong','xilin','yuanri','chile','jiangpan','huixiang','qingming','mujiang','dongting','zhulig','farming','ci_huanxisha','ci_linjiangxian','ci_shuidiao','ci_yongmei','ci_xingxiangzi','ci_qingpine2','ci_changxiangsi','ci_lanmei','jiangkou','shanseng','duojingmen','biedongda','liangzhou','mashi','qibu','chusai','shange','jinling','jiuri','ci_yujiaao','ci_manjianghong','ci_niannujiao','ci_yongyule','ci_moyuer','ci_zhuyingtai','ci_pozhen','ci_nanxizi','ci_suzhongqing','ci_nanggezi','ci_jianzi','ci_yjn','ci_yug','ci_cunju','ci_rumeng','ci_xijiangyue','ci_chounuer','ci_busuano','ci_xiachun','ci_rulangui'],
  rhyme:['tigers','ducks','hama','laju','dashu','mouse','carrot','lullaby','maibao','molihua','chongerfei'],
  hanzi:['xing','he','zhu','shi','li','zhong','zhou','xin','mu2','er','shou','zu','yu2','yun','men','niao','yu','yang','niu','chong','ma','hu','xiang','lu','yan','gui','shu','quan','shi2','ge','ding','gong','yu3','bei','che','hong','lin','chi','zi']
};
function isHard(kind, id){ return HARD[kind].indexOf(id)>=0; }
function ageList(arr, kind){ return S.age==='small' ? arr.filter(x=>!isHard(kind,x.id)) : arr; }
// 「这一档真能看到几篇」「其中已经学完几篇」唯一一把尺子：首页角标、成就封顶章、家长中心那四行
// 都要从这里取（第二十八批）。从前这三处各数各的 —— 首页拿全库已学数当角标（实测 2-3 岁档汉字卡写
// 「已学 39」，点进去统共 15 个字、一个都没标已学），封顶章拿全库已学数去比适龄总数
// （实测一篇适龄诗词都没读、光靠大档读过的 66 首进阶就点亮「学完适龄的全部古诗词」）
function ageProgress(kind){
  const pool = ({story:STORIES, poem:POEMS, rhyme:RHYMES, hanzi:HANZI})[kind] || [];
  const list = ageList(pool, kind);
  const seen = S.learned[kind] || [];
  const inAge = list.filter(x=>seen.includes(x.id));
  return {inAge, all:list.length, got:inAge.length, off:seen.length-inAge.length, total:pool.length};
}
function randOf(arr, not){
  if(arr.length<2) return arr[0];
  let x; do{ x = arr[Math.floor(Math.random()*arr.length)]; }while(x.id===not);
  return x;
}
function randBtn(kind){ return '<button class="head-rand" type="button" data-rand="'+kind+'">'+icon('dice',16)+'随机</button>'; }
function ageNote(n){
  return S.age==='small' ? '2-3 岁 · 先给简单的 '+n+' 个，进阶的等大了再学'
    : '4-5 岁 · 一共 '+n+' 个，标了「进阶」的更难一点';
}
function openRandom(kind){
  saveListScroll(kind);   // 随机打开一篇也是从这里离开列表，回来时接上原来的位置
  if(kind==='story'){ const x = randOf(ageList(STORIES,'story'), Story.id); openStory(x.id); }
  if(kind==='poem'){ const x = randOf(poemPool(), Poem.id); openPoem(x.id); }
  if(kind==='rhyme'){ const x = randOf(ageList(RHYMES,'rhyme'), Rhyme.id); openRhyme(x.id); }
  if(kind==='hanzi'){ const x = randOf(ageList(HANZI,'hanzi'), Hanzi.id); openHanzi(x.id); }
}
const STORIES = [
  {id:'rabbit', title:'小兔找萝卜', cover:'rabbit',
   pages:[
     {scene:sceneSVG('day',[{k:'rabbit',x:40,y:58,w:80},{k:'tree',x:190,y:36,w:92}]), text:'小白兔肚子饿了，出门去找吃的。它蹦蹦跳跳，走过一片草地。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:60,y:60,w:76},{k:'carrot',x:178,y:56,w:72}]), text:'草地上有个大萝卜，叶子绿油油。萝卜好大呀，小白兔眼睛都亮了。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:28,y:58,w:72},{k:'carrot',x:120,y:66,w:62},{k:'bird',x:206,y:24,w:48}]), text:'小白兔抓住叶子，拔呀拔，拔不动。它累得直喘气，萝卜还在土里。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:22,y:58,w:68},{k:'bear',x:118,y:54,w:84},{k:'carrot',x:214,y:70,w:52}]), text:'小熊看见了，跑来一起拔。两个好朋友喊着号子，还是拔不动。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:16,y:60,w:64},{k:'bear',x:94,y:54,w:80},{k:'duck',x:168,y:66,w:60},{k:'carrot',x:236,y:72,w:46}]), text:'小鸭摇摇摆摆，也来帮忙。它咬住小熊的衣角，使劲往后拉。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:20,y:60,w:64},{k:'bear',x:96,y:54,w:80},{k:'duck',x:172,y:66,w:60},{k:'carrot',x:238,y:72,w:44},{k:'heart',x:130,y:8,w:38}]), text:'嘿呦嘿呦，大家一起用力拔。拔呀拔，泥土松了，萝卜晃了晃。'},
     {scene:sceneSVG('day',[{k:'carrot',x:120,y:50,w:100},{k:'rabbit',x:24,y:62,w:64},{k:'bear',x:196,y:54,w:76},{k:'star',x:78,y:8,w:40}]), text:'扑通！大萝卜拔出来了，大家笑成一团。小白兔翻了个跟头，真开心。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:24,y:62,w:66},{k:'bear',x:102,y:54,w:78},{k:'duck',x:188,y:66,w:58},{k:'carrot',x:136,y:66,w:50},{k:'heart',x:70,y:6,w:36}]), text:'小白兔把萝卜分给大家，一起吃，真香！吃完萝卜，它们手拉手回家了。'}
   ],
   quiz:{prompt:'谁帮小兔一起拔萝卜？', opts:[
     {key:'bear', correct:true, label:'小熊', svg:ART.bear()},
     {key:'cat', correct:false, label:'小猫', svg:ART.cat()}
   ]},
   quiz2:{prompt:'大家是怎么拔出萝卜的？', opts:[
     {key:'heart', correct:true, label:'一起用力', svg:ART.heart()},
     {key:'star', correct:false, label:'一个人拔', svg:ART.star()}
   ]}},
  {id:'bridge', title:'小熊过桥', cover:'bear',
   pages:[
     {scene:sceneSVG('water',[{k:'bear',x:36,y:44,w:80},{k:'bridge',x:150,y:54,w:112}]), text:'小河上有一座小桥，小熊要去对岸。桥又窄又晃，它心里有点慌。'},
     {scene:sceneSVG('water',[{k:'bear',x:58,y:46,w:76},{k:'fish',x:184,y:92,w:56}]), text:'河水哗哗地流，小熊往下一看，有点怕。它紧紧抓住桥边的绳子。'},
     {scene:sceneSVG('water',[{k:'bear',x:44,y:46,w:74},{k:'duck',x:196,y:90,w:56}]), text:'小鸭游过来说：别看水，慢慢走。看前面，一步一步走。'},
     {scene:sceneSVG('water',[{k:'bear',x:36,y:44,w:74},{k:'bird',x:120,y:18,w:46},{k:'bridge',x:208,y:52,w:88}]), text:'小鸟飞来说：加油，你能行！我们都在这里陪着你。'},
     {scene:sceneSVG('water',[{k:'bear',x:50,y:46,w:74},{k:'bird',x:56,y:20,w:46},{k:'bridge',x:150,y:52,w:112}]), text:'小熊深吸一口气，迈出第一步。桥板咯吱响，它的心怦怦跳。'},
     {scene:sceneSVG('water',[{k:'bridge',x:60,y:20,w:150},{k:'bear',x:120,y:52,w:70}]), text:'桥晃呀晃，小熊眼睛看着前方。它一边走，一边数着自己的脚步。'},
     {scene:sceneSVG('day',[{k:'bear',x:56,y:58,w:80},{k:'duck',x:170,y:70,w:62},{k:'star',x:146,y:10,w:44}]), text:'一步，两步，三步……走到对岸啦！小熊高兴得跳了起来。'},
     {scene:sceneSVG('day',[{k:'bear',x:30,y:58,w:72},{k:'duck',x:112,y:70,w:62},{k:'fish',x:196,y:84,w:52},{k:'heart',x:150,y:26,w:42}]), text:'小熊回头看看小桥，原来自己这么勇敢。下次，它还想自己走一遍。'}
   ],
   quiz:{prompt:'谁鼓励小熊过桥？', opts:[
     {key:'duck', correct:true, label:'小鸭', svg:ART.duck()},
     {key:'lion', correct:false, label:'狮子', svg:ART.lion()}
   ]},
   quiz2:{prompt:'小熊最后过桥了吗？', opts:[
     {key:'bear', correct:true, label:'过去了', svg:ART.bear()},
     {key:'fish', correct:false, label:'掉水里了', svg:ART.fish()}
   ]}},
  {id:'fish', title:'小猫钓鱼', cover:'cat',
   pages:[
     {scene:sceneSVG('water',[{k:'cat',x:40,y:50,w:80},{k:'fish',x:186,y:94,w:56}]), text:'小猫扛着鱼竿，来到小河边。它找了个草地，坐下来准备钓鱼。'},
     {scene:sceneSVG('water',[{k:'cat',x:44,y:50,w:78},{k:'fish',x:186,y:94,w:52}]), text:'它把鱼钩甩进水里，安静地等。水面平平的，一点动静也没有。'},
     {scene:sceneSVG('water',[{k:'cat',x:44,y:50,w:78},{k:'bird',x:180,y:24,w:54}]), text:'一只小鸟飞过来，小猫忍不住去追。它跑哇跑，把鱼竿忘在一边。'},
     {scene:sceneSVG('water',[{k:'cat',x:40,y:50,w:76},{k:'bird',x:196,y:18,w:48}]), text:'追完小鸟，鱼早跑光了。小猫回到河边，鱼篓还是空的。'},
     {scene:sceneSVG('water',[{k:'cat',x:36,y:52,w:76},{k:'frog',x:180,y:88,w:60}]), text:'青蛙呱呱叫着说：钓鱼要专心。东看看西看看，鱼就不来了。'},
     {scene:sceneSVG('water',[{k:'cat',x:36,y:52,w:76},{k:'frog',x:180,y:88,w:60},{k:'fish',x:244,y:94,w:42}]), text:'小猫点点头，坐回河边，一动不动。它眼睛盯着浮漂，认真极了。'},
     {scene:sceneSVG('water',[{k:'cat',x:48,y:50,w:78},{k:'fish',x:172,y:92,w:58},{k:'star',x:146,y:10,w:44}]), text:'浮漂动了！小猫轻轻一拉，好大一条鱼！它高兴得喵喵叫。'},
     {scene:sceneSVG('day',[{k:'cat',x:36,y:58,w:74},{k:'fish',x:120,y:76,w:56},{k:'frog',x:196,y:86,w:58},{k:'heart',x:150,y:24,w:40}]), text:'小猫明白了：钓鱼要专心，不能东跑西跑。从那以后，它钓的鱼越来越多。'}
   ],
   quiz:{prompt:'谁告诉小猫要专心？', opts:[
     {key:'frog', correct:true, label:'青蛙', svg:ART.frog()},
     {key:'lion', correct:false, label:'狮子', svg:ART.lion()}
   ]},
   quiz2:{prompt:'小猫后来钓到鱼了吗？', opts:[
     {key:'cat', correct:true, label:'钓到了', svg:ART.cat()},
     {key:'bird', correct:false, label:'没有', svg:ART.bird()}
   ]}},
  {id:'goodnight', title:'月亮晚安', cover:'moon',
   pages:[
     {scene:sceneSVG('night',[{k:'moon',x:196,y:16,w:62},{k:'star',x:60,y:26,w:38}]), text:'太阳下山了，月亮婆婆爬上树梢。天慢慢变成了深蓝色。'},
     {scene:sceneSVG('night',[{k:'bear',x:190,y:58,w:72},{k:'bed',x:60,y:58,w:112}]), text:'小熊刷完牙，换上睡衣。它把玩具收好，给妈妈一个抱抱。'},
     {scene:sceneSVG('night',[{k:'bear',x:60,y:66,w:74},{k:'bed',x:190,y:74,w:96}]), text:'它钻进软软的被窝，打了一个哈欠。被子香香的，枕头软软的。'},
     {scene:sceneSVG('night',[{k:'moon',x:180,y:18,w:64},{k:'bear',x:60,y:66,w:74},{k:'heart',x:130,y:28,w:40}]), text:'月亮婆婆轻轻说：晚安，小熊。窗外的风也轻轻吹。'},
     {scene:sceneSVG('night',[{k:'star',x:40,y:20,w:36},{k:'star',x:230,y:28,w:32},{k:'moon',x:140,y:12,w:56}]), text:'星星一闪一闪，好像在对它眨眼睛。远处还有小虫子在唱歌。'},
     {scene:sceneSVG('night',[{k:'bed',x:80,y:62,w:108},{k:'bear',x:206,y:58,w:62}]), text:'小熊闭上眼睛，数着小星星。一颗、两颗，越数越困。'},
     {scene:sceneSVG('night',[{k:'bed',x:80,y:60,w:110},{k:'moon',x:60,y:14,w:52},{k:'star',x:160,y:24,w:32}]), text:'一颗，两颗，三颗……呼噜呼噜。小熊抱着小枕头，睡着了。'},
     {scene:sceneSVG('night',[{k:'moon',x:40,y:14,w:52},{k:'bed',x:120,y:62,w:108},{k:'star',x:240,y:24,w:30}]), text:'月亮和星星守着窗户，大家都睡着啦。明天早上，太阳会来叫醒它。'}
   ],
   quiz:{prompt:'谁对小熊说晚安？', opts:[
     {key:'moon', correct:true, label:'月亮', svg:ART.moon()},
     {key:'sun', correct:false, label:'太阳', svg:ART.sun()}
   ]},
   quiz2:{prompt:'小熊睡觉前做了什么？', opts:[
     {key:'tooth', correct:true, label:'刷牙', svg:ART.tooth()},
     {key:'gift', correct:false, label:'收礼物', svg:ART.gift()}
   ]}},
  {id:'birthday', title:'小狗的生日', cover:'gift',
   pages:[
     {scene:sceneSVG('day',[{k:'dog',x:50,y:56,w:80},{k:'gift',x:176,y:64,w:66}]), text:'今天是小狗的生日，它早早摆好小桌子。桌上放着蛋糕和果汁。'},
     {scene:sceneSVG('day',[{k:'dog',x:30,y:58,w:74},{k:'cat',x:184,y:56,w:76},{k:'flower',x:118,y:64,w:52}]), text:'小猫送来一朵香香的花。小狗闻了闻，笑着说：真香呀！'},
     {scene:sceneSVG('day',[{k:'dog',x:30,y:58,w:74},{k:'duck',x:188,y:66,w:64},{k:'heart',x:122,y:32,w:44}]), text:'小鸭给小狗一个大大的拥抱。它们抱在一起，转了个圈。'},
     {scene:sceneSVG('day',[{k:'dog',x:36,y:56,w:76},{k:'bear',x:188,y:54,w:76},{k:'gift',x:110,y:64,w:58}]), text:'小熊拎着礼物盒，跑得满头大汗。它说：生日快乐，快打开看看！'},
     {scene:sceneSVG('day',[{k:'dog',x:60,y:56,w:76},{k:'bird',x:180,y:22,w:48},{k:'note',x:120,y:30,w:40}]), text:'小鸟站在窗边，唱起生日歌。大家都在拍手，跟着一起唱。'},
     {scene:sceneSVG('day',[{k:'cat',x:20,y:62,w:66},{k:'dog',x:104,y:56,w:78},{k:'duck',x:208,y:70,w:56},{k:'gift',x:150,y:78,w:44}]), text:'大家一起吹蜡烛，分蛋糕。每人一块，上面还有甜甜的奶油。'},
     {scene:sceneSVG('day',[{k:'dog',x:40,y:56,w:80},{k:'gift',x:120,y:64,w:60},{k:'star',x:180,y:14,w:42}]), text:'小狗闭上眼睛，许了一个愿望。它希望好朋友天天都开心。'},
     {scene:sceneSVG('day',[{k:'dog',x:30,y:58,w:72},{k:'cat',x:112,y:62,w:64},{k:'duck',x:196,y:68,w:56},{k:'star',x:140,y:6,w:38},{k:'heart',x:72,y:16,w:34}]), text:'小狗说：有你们，天天都像过生日！大家都笑了，抱成一团。'}
   ],
   quiz:{prompt:'小猫送了什么？', opts:[
     {key:'flower', correct:true, label:'小花', svg:ART.flower()},
     {key:'fish', correct:false, label:'小鱼', svg:ART.fish()}
   ]},
   quiz2:{prompt:'今天是谁的生日？', opts:[
     {key:'dog', correct:true, label:'小狗', svg:ART.dog()},
     {key:'cat', correct:false, label:'小猫', svg:ART.cat()}
   ]}},
  {id:'brave', title:'小狮子不怕黑', cover:'lion',
   pages:[
     {scene:sceneSVG('night',[{k:'lion',x:46,y:60,w:80},{k:'moon',x:200,y:14,w:58}]), text:'天黑了，关了灯，小狮子缩进被子里。房间里有奇怪的影子，它不敢看。'},
     {scene:sceneSVG('night',[{k:'lion',x:46,y:60,w:76},{k:'star',x:170,y:20,w:40},{k:'star',x:230,y:46,w:30}]), text:'房间黑黑的，它有点怕。它把被子拉到头顶，只露出两只小耳朵。'},
     {scene:sceneSVG('night',[{k:'lion',x:30,y:60,w:74},{k:'bear',x:182,y:58,w:76},{k:'heart',x:124,y:30,w:40}]), text:'小熊说：我也在呢，抓紧我的手。你听，窗外只是风在吹。'},
     {scene:sceneSVG('night',[{k:'lion',x:50,y:60,w:74},{k:'bear',x:186,y:58,w:74},{k:'moon',x:120,y:10,w:50}]), text:'月亮婆婆把光洒进房间，暖暖的。墙上的影子，原来是挂着的衣服。'},
     {scene:sceneSVG('night',[{k:'bed',x:70,y:60,w:110},{k:'lion',x:200,y:58,w:64}]), text:'小狮子慢慢松开被子，露出眼睛。它发现，黑黑的房间很安静。'},
     {scene:sceneSVG('night',[{k:'bed',x:80,y:62,w:108},{k:'bear',x:210,y:58,w:62},{k:'star',x:40,y:20,w:34}]), text:'原来黑黑的房间，一点也不可怕。窗外的星星，一颗一颗亮晶晶。'},
     {scene:sceneSVG('night',[{k:'bed',x:80,y:60,w:110},{k:'moon',x:60,y:14,w:52},{k:'star',x:160,y:24,w:32}]), text:'小狮子打个哈欠，眼睛慢慢闭上。它不怕黑了，小熊还陪着它。'},
     {scene:sceneSVG('night',[{k:'moon',x:40,y:14,w:50},{k:'bed',x:120,y:62,w:108},{k:'star',x:240,y:24,w:30}]), text:'它闭上眼睛，安安静静地睡着了。梦里有月亮、星星，还有小熊。'}
   ],
   quiz:{prompt:'谁在窗外眨眼睛？', opts:[
     {key:'star', correct:true, label:'星星', svg:ART.star()},
     {key:'sun', correct:false, label:'太阳', svg:ART.sun()}
   ]},
   quiz2:{prompt:'小狮子为什么不害怕了？', opts:[
     {key:'heart', correct:true, label:'小熊陪着它', svg:ART.heart()},
     {key:'moon', correct:false, label:'月亮走了', svg:ART.moon()}
   ]}},
  {id:'bird', title:'小鸟学飞', cover:'bird',
   pages:[
     {scene:sceneSVG('day',[{k:'bird',x:60,y:28,w:56},{k:'tree',x:196,y:36,w:90}]), text:'树上的鸟窝里，小鸟拍拍翅膀。它想像大鸟一样，飞到天上去。'},
     {scene:sceneSVG('day',[{k:'bird',x:96,y:22,w:54},{k:'cloud',x:190,y:16,w:78}]), text:'它看见远处的白云，想飞过去看看。于是它站到窝边，鼓起勇气。'},
     {scene:sceneSVG('day',[{k:'bird',x:70,y:42,w:52},{k:'tree',x:204,y:38,w:82}]), text:'第一次飞，它扑通掉在草地上。它拍拍翅膀，心里有点难过。'},
     {scene:sceneSVG('day',[{k:'bird',x:80,y:58,w:52},{k:'bear',x:200,y:54,w:78}]), text:'小熊说：别急，再来一次。你看，我学走路也摔过跤呢。'},
     {scene:sceneSVG('day',[{k:'bird',x:96,y:30,w:54},{k:'sun',x:232,y:14,w:50},{k:'tree',x:150,y:44,w:74}]), text:'小鸟站起来，张开翅膀，再试一次。这次它跑几步，用力一蹬。'},
     {scene:sceneSVG('day',[{k:'bird',x:130,y:20,w:52},{k:'cloud',x:36,y:16,w:66},{k:'tree',x:228,y:44,w:68}]), text:'风托着它，飞过了树顶。小鸟开心地叫：呀，我真的飞起来了！'},
     {scene:sceneSVG('day',[{k:'bird',x:168,y:12,w:54},{k:'cloud',x:226,y:24,w:60},{k:'star',x:60,y:18,w:38}]), text:'白云越来越近，小鸟越飞越高。它看见小河、草地和自己的家。'},
     {scene:sceneSVG('day',[{k:'bird',x:70,y:24,w:56},{k:'bird',x:160,y:40,w:44},{k:'heart',x:116,y:6,w:36}]), text:'小鸟回头喊：我会飞啦！树下的朋友们，都朝它挥挥手。'}
   ],
   quiz:{prompt:'谁让小鸟再试一次？', opts:[
     {key:'bear', correct:true, label:'小熊', svg:ART.bear()},
     {key:'rabbit', correct:false, label:'小兔', svg:ART.rabbit()}
   ]},
   quiz2:{prompt:'小鸟是怎么学会飞的？', opts:[
     {key:'star', correct:true, label:'多试几次', svg:ART.star()},
     {key:'sun', correct:false, label:'一次就会', svg:ART.sun()}
   ]}},
  {id:'water', title:'小水滴旅行', cover:'rainbow',
   pages:[
     {scene:sceneSVG('water',[{k:'cloud',x:60,y:10,w:66},{k:'sun',x:240,y:14,w:46}]), text:'一朵白云里，住着许多小水滴。它们挤在一起，像一团白棉花。'},
     {scene:sceneSVG('water',[{k:'cloud',x:100,y:10,w:70},{k:'bird',x:200,y:16,w:44}]), text:'风爷爷吹过来，小水滴一颗一颗落下来。它们手拉手，变成细细的雨丝。'},
     {scene:sceneSVG('water',[{k:'fish',x:80,y:94,w:48},{k:'duck',x:196,y:92,w:52}]), text:'滴答滴答，落进了小河。小水滴在小河里，游得可开心了。'},
     {scene:sceneSVG('water',[{k:'fish',x:56,y:92,w:46},{k:'duck',x:190,y:90,w:54},{k:'frog',x:130,y:88,w:52}]), text:'小鱼摇着尾巴，和小水滴打招呼。小鸭也游过来，嘎嘎地叫。'},
     {scene:sceneSVG('water',[{k:'sun',x:236,y:14,w:46},{k:'fish',x:60,y:94,w:46},{k:'duck',x:200,y:92,w:50}]), text:'太阳出来了，河水被晒得暖暖的。小水滴觉得身子轻轻的。'},
     {scene:sceneSVG('day',[{k:'sun',x:232,y:16,w:50},{k:'cloud',x:100,y:10,w:64},{k:'flower',x:40,y:88,w:48}]), text:'小水滴变成水汽，慢慢往上飘。它越飘越高，飘到云朵旁边。'},
     {scene:sceneSVG('day',[{k:'cloud',x:80,y:10,w:68},{k:'sun',x:230,y:16,w:48},{k:'bird',x:180,y:26,w:44}]), text:'飘呀飘，又回到天上的云里。小水滴说：我又回家啦！'},
     {scene:sceneSVG('day',[{k:'rainbow',x:80,y:6,w:140},{k:'flower',x:20,y:86,w:48},{k:'bird',x:220,y:40,w:40}]), text:'雨过天晴，天边挂起一道彩虹。小水滴在天上，看着大家笑。'}
   ],
   quiz:{prompt:'最后天上出现了什么？', opts:[
     {key:'rainbow', correct:true, label:'彩虹', svg:ART.rainbow()},
     {key:'star', correct:false, label:'星星', svg:ART.star()}
   ]},
   quiz2:{prompt:'小水滴最后回到了哪里？', opts:[
     {key:'cloud', correct:true, label:'云里', svg:ART.cloud()},
     {key:'moon', correct:false, label:'月亮上', svg:ART.moon()}
   ]}},
  {id:'brush', title:'小熊刷牙', cover:'bear',
   pages:[
     {scene:sceneSVG('night',[{k:'bear',x:40,y:56,w:76},{k:'bed',x:190,y:74,w:96},{k:'moon',x:228,y:12,w:44}]), text:'晚上，小熊吃完点心，嘴巴甜甜的。它打了个哈欠，想睡觉。'},
     {scene:sceneSVG('night',[{k:'bear',x:60,y:56,w:76},{k:'tooth',x:190,y:60,w:54}]), text:'妈妈说：睡前要刷牙，牙齿才不疼。小熊点点头，走进浴室。'},
     {scene:sceneSVG('day',[{k:'bear',x:50,y:56,w:76},{k:'tooth',x:186,y:50,w:56}]), text:'它拿起小牙刷，挤上一点点牙膏。薄荷味凉凉的，真好闻。'},
     {scene:sceneSVG('day',[{k:'bear',x:40,y:56,w:80},{k:'tooth',x:196,y:54,w:52}]), text:'上刷刷，下刷刷，左边右边都刷刷。嘴巴里冒出好多白泡泡。'},
     {scene:sceneSVG('water',[{k:'bear',x:56,y:48,w:72},{k:'fish',x:206,y:98,w:44}]), text:'咕噜咕噜，漱漱口。小熊把泡泡吐进水池，牙齿清清爽爽。'},
     {scene:sceneSVG('night',[{k:'bear',x:60,y:56,w:76},{k:'tooth',x:196,y:62,w:52},{k:'star',x:150,y:12,w:42}]), text:'镜子里的牙齿白白的，亮亮的。小熊咧嘴一笑，像小星星。'},
     {scene:sceneSVG('night',[{k:'bear',x:40,y:56,w:72},{k:'bed',x:186,y:70,w:100}]), text:'它钻进被窝，打了个哈欠。牙齿干净了，睡觉也香香的。'},
     {scene:sceneSVG('night',[{k:'moon',x:56,y:14,w:52},{k:'bed',x:140,y:70,w:100},{k:'star',x:240,y:22,w:32}]), text:'月亮婆婆说：晚安，讲卫生的小熊。它闭上眼睛，很快睡着了。'}
   ],
   quiz:{prompt:'睡前小熊把什么刷干净了？', opts:[
     {key:'tooth', correct:true, label:'牙齿', svg:ART.tooth()},
     {key:'carrot', correct:false, label:'胡萝卜', svg:ART.carrot()}
   ]},
   quiz2:{prompt:'为什么睡前要刷牙？', opts:[
     {key:'tooth', correct:true, label:'牙齿干净不疼', svg:ART.tooth()},
     {key:'gift', correct:false, label:'为了吃糖', svg:ART.gift()}
   ]}},
  {id:'share', title:'一起分享', cover:'rabbit',
   pages:[
     {scene:sceneSVG('day',[{k:'rabbit',x:40,y:58,w:80},{k:'carrot',x:190,y:54,w:74}]), text:'小兔在草地上找到一根大胡萝卜。它高兴地跳了起来，耳朵晃呀晃。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:50,y:58,w:78},{k:'carrot',x:186,y:56,w:70}]), text:'胡萝卜又大又沉，小兔一个人吃不完。它抱着萝卜，坐了下来。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:30,y:58,w:74},{k:'bear',x:184,y:54,w:78}]), text:'小熊走来了，肚子饿得咕咕叫。小兔把萝卜举得高高的，朝它招手。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:20,y:60,w:68},{k:'bear',x:96,y:54,w:76},{k:'duck',x:184,y:66,w:58}]), text:'小鸭也来了，摇摇摆摆。三个好朋友围着大萝卜，说呀笑呀。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:18,y:60,w:66},{k:'bear',x:88,y:54,w:74},{k:'duck',x:170,y:66,w:56},{k:'carrot',x:240,y:74,w:44}]), text:'小兔把萝卜分成三份，一人一份。大家捧着萝卜，都笑了。'},
     {scene:sceneSVG('day',[{k:'bear',x:46,y:54,w:78},{k:'duck',x:176,y:66,w:60},{k:'heart',x:128,y:20,w:44}]), text:'小熊说：谢谢你，小兔。分享的萝卜，吃起来真甜。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:30,y:58,w:72},{k:'duck',x:180,y:66,w:58},{k:'heart',x:116,y:18,w:42},{k:'star',x:234,y:16,w:34}]), text:'小鸭说：明天我找到好吃的，也分给你们。大家用力点头。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:22,y:60,w:68},{k:'bear',x:104,y:54,w:74},{k:'duck',x:198,y:66,w:56},{k:'heart',x:148,y:6,w:38}]), text:'好朋友一起分享，肚子饱饱，心里也暖暖的。它们手拉手回家啦。'}
   ],
   quiz:{prompt:'小兔把胡萝卜分给了谁？', opts:[
     {key:'bear', correct:true, label:'小熊和小鸭', svg:ART.bear()},
     {key:'fish', correct:false, label:'小鱼', svg:ART.fish()}
   ]},
   quiz2:{prompt:'为什么大家心里暖暖的？', opts:[
     {key:'heart', correct:true, label:'一起分享', svg:ART.heart()},
     {key:'star', correct:false, label:'自己吃', svg:ART.star()}
   ]}},
  {id:'rain', title:'下雨了', cover:'cloud',
   pages:[
     {scene:sceneSVG('day',[{k:'cloud',x:60,y:8,w:86},{k:'sun',x:232,y:12,w:46}]), text:'天空飘来一朵乌云，把太阳遮住了。风也大了起来，呼呼地吹。'},
     {scene:sceneSVG('day',[{k:'cloud',x:70,y:8,w:94},{k:'bird',x:196,y:18,w:48}]), text:'燕子飞得低低的，说：要下雨啦，快回家。'}, 
     {scene:sceneSVG('water',[{k:'cloud',x:80,y:6,w:90},{k:'frog',x:180,y:88,w:56}]), text:'滴答，滴答，雨点落下来了。池塘里泛起一个个小圆圈。'},
     {scene:sceneSVG('water',[{k:'frog',x:44,y:86,w:58},{k:'duck',x:180,y:88,w:54}]), text:'青蛙呱呱叫：下雨真好，我最喜欢洗澡。小鸭也嘎嘎地笑。'},
     {scene:sceneSVG('water',[{k:'fish',x:94,y:98,w:52},{k:'cloud',x:180,y:6,w:74}]), text:'小鱼躲到荷叶下，看着雨点打在水面上，一个接一个。'},
     {scene:sceneSVG('day',[{k:'sun',x:228,y:12,w:50},{k:'cloud',x:66,y:8,w:80},{k:'flower',x:40,y:88,w:48}]), text:'雨停了，太阳出来了。空气湿湿的，花儿喝饱了水，抬起头。'},
     {scene:sceneSVG('day',[{k:'rainbow',x:70,y:8,w:160},{k:'bird',x:226,y:48,w:42}]), text:'天边挂起一道彩虹，红橙黄绿，真好看。燕子也飞回来啦。'},
     {scene:sceneSVG('day',[{k:'frog',x:34,y:86,w:58},{k:'duck',x:120,y:88,w:54},{k:'rainbow',x:182,y:8,w:100}]), text:'青蛙和小鸭跳进水洼，溅起好大的水花。它们笑着闹着，真好玩。'}
   ],
   quiz:{prompt:'雨停了，天边出现了什么？', opts:[
     {key:'rainbow', correct:true, label:'彩虹', svg:ART.rainbow()},
     {key:'star', correct:false, label:'星星', svg:ART.star()}
   ]},
   quiz2:{prompt:'雨停后谁出来玩了？', opts:[
     {key:'frog', correct:true, label:'青蛙和小鸭', svg:ART.frog()},
     {key:'tiger', correct:false, label:'大老虎', svg:ART.tiger()}
   ]}},
  {id:'swim', title:'小鸭学游泳', cover:'duck',
   pages:[
     {scene:sceneSVG('water',[{k:'duck',x:36,y:46,w:72},{k:'duckMama',x:178,y:52,w:88}]), text:'鸭妈妈带着小鸭来到小河边。小鸭看着河水，有点害怕。'},
     {scene:sceneSVG('water',[{k:'duck',x:60,y:52,w:68},{k:'duckMama',x:186,y:54,w:80}]), text:'鸭妈妈说：别怕，妈妈扶着你。先伸一只脚，试试水温。'},
     {scene:sceneSVG('water',[{k:'duck',x:40,y:50,w:66},{k:'duckMama',x:164,y:50,w:80},{k:'fish',x:246,y:104,w:42}]), text:'小鸭伸脚一碰，水凉凉的。小鱼游过来，摇摇尾巴，好像在说你好。'},
     {scene:sceneSVG('water',[{k:'duck',x:66,y:44,w:68},{k:'duckMama',x:190,y:52,w:78}]), text:'妈妈托着小鸭，小鸭拍着翅膀。扑腾几下，它慢慢浮起来了。'},
     {scene:sceneSVG('water',[{k:'duck',x:52,y:46,w:70},{k:'frog',x:196,y:90,w:56}]), text:'青蛙在旁边喊：加油，你浮起来啦！小鸭听了，更有劲了。'},
     {scene:sceneSVG('water',[{k:'duck',x:80,y:50,w:70},{k:'fish',x:198,y:100,w:46}]), text:'小鸭学着划水，左一下，右一下。游着游着，它游得稳稳的。'},
     {scene:sceneSVG('water',[{k:'duck',x:44,y:46,w:72},{k:'duckMama',x:180,y:52,w:84},{k:'heart',x:128,y:10,w:40}]), text:'鸭妈妈笑着说：你真勇敢。小鸭开心地叫：嘎嘎，我会游啦！'},
     {scene:sceneSVG('water',[{k:'duck',x:40,y:48,w:66},{k:'duckMama',x:146,y:54,w:78},{k:'frog',x:244,y:92,w:48}]), text:'从那天起，小鸭天天和小鱼一起游泳。它再也不怕水了。'}
   ],
   quiz:{prompt:'谁教小鸭游泳？', opts:[
     {key:'duckMama', correct:true, label:'鸭妈妈', svg:ART.duckMama()},
     {key:'tiger', correct:false, label:'大老虎', svg:ART.tiger()}
   ]},
   quiz2:{prompt:'小鸭为什么不怕水了？', opts:[
     {key:'heart', correct:true, label:'妈妈扶着它', svg:ART.heart()},
     {key:'fish', correct:false, label:'小鱼推着它', svg:ART.fish()}
   ]}},
  {id:'p1', title:'雪地里追尾巴', cover:'dog',
   pages:[
     {scene:sceneSVG('night',[{k:'moon',x:64,y:8,w:56},{k:'cloud',x:176,y:12,w:78},{k:'tree',x:38,y:58,w:88}]), text:'一夜大雪，院子全白了。小狗豆豆跑出来，在雪地上踩出一串小梅花。'},
     {scene:sceneSVG('night',[{k:'dog',x:52,y:52,w:88},{k:'star',x:214,y:20,w:42}]), text:'豆豆往前跑，看见雪地上有个影子跟着它。它停，影子也停；它跑，影子也跑。'},
     {scene:sceneSVG('night',[{k:'dog',x:60,y:50,w:86},{k:'moon',x:196,y:10,w:54}]), text:'豆豆转过身，往后一看。咦，身后翘着一条毛茸茸的小尾巴。那是谁呀？'},
     {scene:sceneSVG('night',[{k:'dog',x:44,y:56,w:84},{k:'cloud',x:178,y:10,w:76}]), text:'豆豆追着尾巴转圈圈。转呀转，转得晕乎乎的，扑通一下坐在了雪里。'},
     {scene:sceneSVG('night',[{k:'dog',x:36,y:54,w:82},{k:'cat',x:168,y:54,w:74}]), text:'猫姐姐笑着说：那是你自己的尾巴呀。豆豆摸摸尾巴，不好意思地挠挠头。'},
     {scene:sceneSVG('night',[{k:'dog',x:40,y:54,w:84},{k:'heart',x:178,y:14,w:44}]), text:'雪停了，豆豆带着自己的尾巴回家。妈妈说：只要你不转圈，它就乖乖跟着你。'}
   ],
   quiz:{prompt:'雪地上的影子是谁？', opts:[
     {key:'dog', correct:true, label:'豆豆自己的影子', svg:ART.dog()},
     {key:'tiger', correct:false, label:'一只大老虎', svg:ART.tiger()}
   ]},
   quiz2:{prompt:'豆豆追来追去，追的是什么？', opts:[
     {key:'tail', correct:true, label:'自己的小尾巴', svg:ART.dog()},
     {key:'balloon', correct:false, label:'一个气球', svg:ART.balloon('#4CC9F0')}
   ]}},
  {id:'p2', title:'小狗看家', cover:'dog',
   pages:[
     {scene:sceneSVG('day',[{k:'dog',x:60,y:50,w:88},{k:'heart',x:196,y:14,w:42}]), text:'爸爸妈妈要出门，对点点说：今天你来看家，好吗？点点点点头，坐得笔直。'},
     {scene:sceneSVG('day',[{k:'dog',x:48,y:52,w:86},{k:'cloud',x:186,y:10,w:74}]), text:'门关上了，屋子里好安静。点点竖起两只耳朵，仔细听着外面的声音。'},
     {scene:sceneSVG('day',[{k:'dog',x:36,y:52,w:80},{k:'person',x:166,y:50,w:68}]), text:'咚、咚、咚，有人敲门！点点叫了两声：汪汪！门外是送牛奶的叔叔。'},
     {scene:sceneSVG('day',[{k:'dog',x:56,y:52,w:84},{k:'tree',x:190,y:30,w:80}]), text:'沙沙沙，窗边有响动。点点跑过去一看，原来是风把小树叶吹到了玻璃上。'},
     {scene:sceneSVG('day',[{k:'dog',x:34,y:54,w:80},{k:'person',x:152,y:50,w:72},{k:'heart',x:238,y:12,w:38}]), text:'太阳落山了，爸爸妈妈回来了。屋里整整齐齐，一样东西都没有少。'},
     {scene:sceneSVG('day',[{k:'dog',x:56,y:50,w:88},{k:'heart',x:192,y:16,w:44}]), text:'妈妈摸摸点点的头：你真棒，是我们家的小卫士。点点高兴地摇起了尾巴。'}
   ],
   quiz:{prompt:'咚咚咚敲门的是谁？', opts:[
     {key:'milk', correct:true, label:'送牛奶的叔叔', svg:ART.person()},
     {key:'tiger', correct:false, label:'一只大老虎', svg:ART.tiger()}
   ]},
   quiz2:{prompt:'点点把家看得怎么样？', opts:[
     {key:'good', correct:true, label:'很好，东西都没少', svg:ART.heart()},
     {key:'bad', correct:false, label:'丢了很多东西', svg:ART.bone()}
   ]}},
  {id:'p3', title:'鸟妈妈找虫', cover:'bird',
   pages:[
     {scene:sceneSVG('day',[{k:'tree',x:30,y:34,w:100},{k:'bird',x:104,y:14,w:42},{k:'bird',x:156,y:24,w:44},{k:'bird',x:210,y:30,w:40}]), text:'树上的鸟窝里，三只小鸟张着黄嘴巴，叽叽喳喳地叫：饿，饿，饿！'},
     {scene:sceneSVG('day',[{k:'bird',x:36,y:34,w:60},{k:'cloud',x:150,y:8,w:96}]), text:'鸟妈妈拍拍翅膀：别急，妈妈去给你们找虫子。它飞呀飞，飞到了草地上。'},
     {scene:sceneSVG('field',[{k:'grass',x:26,y:52,w:70},{k:'grass',x:120,y:50,w:70},{k:'worm',x:214,y:76,w:58}]), text:'草地上虫子真多，可是都藏在草叶下面。鸟妈妈低下头，仔细地看，慢慢地找。'},
     {scene:sceneSVG('field',[{k:'bird',x:36,y:44,w:66},{k:'worm',x:176,y:72,w:60}]), text:'找到了！一条扭来扭去的小虫。鸟妈妈轻轻叼起小虫，拍拍翅膀飞回树上。'},
     {scene:sceneSVG('day',[{k:'bird',x:30,y:26,w:48},{k:'bird',x:96,y:32,w:44},{k:'bird',x:158,y:28,w:44}]), text:'小虫有点大，三只小鸟分着吃。你一口，我一口，吃得香喷喷。'},
     {scene:sceneSVG('day',[{k:'tree',x:26,y:30,w:100},{k:'bird',x:152,y:24,w:48},{k:'note',x:214,y:44,w:48}]), text:'小鸟们吃饱了，缩进窝里打起了盹。鸟妈妈守在窝边，轻轻地唱起了歌。'}
   ],
   quiz:{prompt:'鸟妈妈去哪儿找虫子？', opts:[
     {key:'grass', correct:true, label:'草地上', svg:ART.grass()},
     {key:'water', correct:false, label:'河水里', svg:ART.fish()}
   ]},
   quiz2:{prompt:'小鸟们吃饱以后做什么？', opts:[
     {key:'sleep', correct:true, label:'打盹睡觉', svg:ART.bed()},
     {key:'swim', correct:false, label:'下水游泳', svg:ART.duck()}
   ]}},
  {id:'p4', title:'迷路的小鱼', cover:'fish',
   pages:[
     {scene:sceneSVG('water',[{k:'fish',x:52,y:60,w:76},{k:'flower',x:172,y:56,w:58}]), text:'池塘里有一条小鱼，叫泡泡。它最喜欢游到荷叶底下，看亮亮的光。'},
     {scene:sceneSVG('water',[{k:'fish',x:60,y:54,w:74},{k:'grass',x:26,y:82,w:62},{k:'grass',x:196,y:84,w:60}]), text:'一天，泡泡追着一个水泡游呀游，游进了一片陌生的水草里。它找不到回家的路了。'},
     {scene:sceneSVG('water',[{k:'fish',x:44,y:52,w:72},{k:'shrimp',x:176,y:72,w:60}]), text:'泡泡有点着急，转了一圈又一圈。这时，一只小虾游过来：小鱼，你怎么啦？'},
     {scene:sceneSVG('water',[{k:'fish',x:34,y:56,w:66},{k:'shrimp',x:150,y:70,w:56},{k:'grass',x:220,y:84,w:52}]), text:'泡泡说：我迷路了。小虾说：别怕，跟我走。它们沿着水草，一个跟着一个游。'},
     {scene:sceneSVG('water',[{k:'fish',x:44,y:50,w:74},{k:'flower',x:188,y:52,w:56}]), text:'游着游着，泡泡看见了那片荷叶，还有荷叶下的白石头。它到家啦！'},
     {scene:sceneSVG('water',[{k:'fish',x:28,y:56,w:60},{k:'fish',x:158,y:58,w:62},{k:'heart',x:98,y:10,w:40}]), text:'妈妈游过来，用尾巴轻轻碰碰它。泡泡说：以后我再也不乱跑啦。'}
   ],
   quiz:{prompt:'谁带泡泡找到了回家的路？', opts:[
     {key:'shrimp', correct:true, label:'小虾', svg:ART.shrimp()},
     {key:'tiger', correct:false, label:'大老虎', svg:ART.tiger()}
   ]},
   quiz2:{prompt:'泡泡看到什么，知道快到家了？', opts:[
     {key:'lotus', correct:true, label:'荷叶和白石头', svg:ART.flower()},
     {key:'rainbow', correct:false, label:'天上挂着彩虹', svg:ART.rainbow()}
   ]}},
  {id:'p5', title:'一颗豆子', cover:'grass',
   pages:[
     {scene:sceneSVG('field',[{k:'person',x:44,y:48,w:76},{k:'grass',x:170,y:64,w:66}]), text:'小朋友吃完豆子，把一颗小豆子落在了土里。小豆子躺在泥巴里，一动也不动。'},
     {scene:sceneSVG('field',[{k:'cloud',x:46,y:8,w:96},{k:'grass',x:176,y:66,w:62}]), text:'夜里下了一场小雨，小豆子咕嘟咕嘟喝饱了水，肚子胀得圆滚滚。'},
     {scene:sceneSVG('field',[{k:'grass',x:56,y:52,w:66}]), text:'过了几天，小豆子钻出一根白白的芽，用力往上一顶，顶得小土块都翻开了。'},
     {scene:sceneSVG('field',[{k:'sun',x:196,y:6,w:54},{k:'grass',x:58,y:54,w:70}]), text:'太阳出来了，嫩芽长出了两片小叶子，绿绿的，像两只小手在打招呼。'},
     {scene:sceneSVG('field',[{k:'person',x:36,y:46,w:72},{k:'grass',x:150,y:54,w:70}]), text:'小朋友来看它：咦，是我丢掉的那颗豆子吗？它已经长成一棵小苗啦！'},
     {scene:sceneSVG('field',[{k:'grass',x:32,y:56,w:66},{k:'grass',x:124,y:54,w:66},{k:'flower',x:210,y:56,w:52}]), text:'小苗一天天长大，还结出了好多新豆子。小朋友说：原来一颗豆子，能长出这么多。'}
   ],
   quiz:{prompt:'小豆子喝饱了什么，才发芽？', opts:[
     {key:'rain', correct:true, label:'雨水', svg:ART.cloud()},
     {key:'milk', correct:false, label:'甜甜的牛奶', svg:ART.honey()}
   ]},
   quiz2:{prompt:'小苗长大以后，结出了什么？', opts:[
     {key:'beans', correct:true, label:'好多新豆子', svg:ART.grass()},
     {key:'melon', correct:false, label:'一个大西瓜', svg:ART.balloon('#6BCB3D')}
   ]}},
  {id:'p6', title:'月亮跟着我', cover:'moon',
   pages:[
     {scene:sceneSVG('night',[{k:'moon',x:58,y:8,w:56},{k:'person',x:156,y:50,w:74}]), text:'晚上，妈妈牵着我散步。天上的月亮圆圆的，亮亮的，像一盏小灯。'},
     {scene:sceneSVG('night',[{k:'moon',x:60,y:8,w:54},{k:'person',x:150,y:52,w:70}]), text:'我走一步，月亮也走一步。我停下来，月亮也停下来。真奇怪呀！'},
     {scene:sceneSVG('night',[{k:'moon',x:46,y:8,w:54},{k:'cloud',x:170,y:10,w:76},{k:'person',x:96,y:52,w:66}]), text:'我快跑几步，回过头看，月亮还在我头顶上。它是不是悄悄跟着我？'},
     {scene:sceneSVG('night',[{k:'moon',x:56,y:8,w:56},{k:'person',x:150,y:50,w:72}]), text:'我问妈妈：月亮为什么老跟着我？妈妈笑笑说：因为它喜欢你呀。'},
     {scene:sceneSVG('night',[{k:'moon',x:60,y:8,w:54},{k:'person',x:68,y:52,w:68},{k:'tree',x:190,y:36,w:76}]), text:'我对着月亮挥挥手，月亮好像也笑了笑。路边的树影，轻轻地摇啊摇。'},
     {scene:sceneSVG('night',[{k:'moon',x:56,y:6,w:54},{k:'star',x:160,y:18,w:40},{k:'bed',x:170,y:66,w:62}]), text:'回到家，我从窗口往外看，月亮还挂在天上。我轻轻说：晚安，月亮。'}
   ],
   quiz:{prompt:'月亮为什么老跟着我？', opts:[
     {key:'like', correct:true, label:'因为它喜欢我', svg:ART.heart()},
     {key:'home', correct:false, label:'因为它想回家', svg:ART.moon()}
   ]},
   quiz2:{prompt:'睡觉前，我对月亮说了什么？', opts:[
     {key:'goodnight', correct:true, label:'晚安，月亮', svg:ART.moon()},
     {key:'morning', correct:false, label:'早上好，月亮', svg:ART.sun()}
   ]}},
  {id:'crow', title:'乌鸦喝水', cover:'crow',
   pages:[
     {scene:sceneSVG('day',[{k:'sun',x:200,y:4,w:56},{k:'crow',x:60,y:52,w:74}]), text:'夏天太阳火辣辣地晒着，乌鸦渴得嗓子发干。它飞呀飞，到处找水喝。'},
     {scene:sceneSVG('day',[{k:'crow',x:36,y:52,w:70},{k:'jarlow',x:170,y:44,w:88}]), text:'墙角立着一个瓶子，里面装着半瓶水。乌鸦高兴地落下去，趴在瓶口看。'},
     {scene:sceneSVG('day',[{k:'crow',x:40,y:56,w:72},{k:'jarlow',x:172,y:42,w:92}]), text:'可是瓶口那么小，水那么浅，嘴巴伸不进去。乌鸦急得喳喳叫。'},
     {scene:sceneSVG('day',[{k:'crow',x:36,y:50,w:66},{k:'jarlow',x:166,y:46,w:86}]), text:'它想用爪子把瓶子推倒。推呀推，瓶子太重了，一动也不动。'},
     {scene:sceneSVG('day',[{k:'stones',x:34,y:84,w:64},{k:'crow',x:126,y:44,w:66},{k:'jarlow',x:214,y:48,w:78}]), text:'乌鸦看见地上有许多小石子，歪着脑袋想了想，忽然有了主意。'},
     {scene:sceneSVG('day',[{k:'crow',x:36,y:46,w:68},{k:'jar',x:172,y:42,w:92}]), text:'它叼起石子，一颗一颗放进瓶子里。石子沉下去，水慢慢往上升。'},
     {scene:sceneSVG('day',[{k:'crow',x:34,y:46,w:70},{k:'jar',x:176,y:42,w:94},{k:'heart',x:250,y:6,w:38}]), text:'水升到瓶口啦！乌鸦把嘴巴伸进去，咕嘟咕嘟喝了个痛快。'},
     {scene:sceneSVG('day',[{k:'crow',x:52,y:40,w:74},{k:'jar',x:180,y:52,w:80},{k:'star',x:130,y:6,w:42}]), text:'乌鸦拍拍翅膀，开开心心地飞走了。遇到困难想一想，总会有办法。'}
   ],
   quiz:{prompt:'水太少够不着，乌鸦怎么办？', opts:[
     {key:'stones', correct:true, label:'往瓶里丢石子', svg:ART.stones()},
     {key:'wing', correct:false, label:'用翅膀捧水喝', svg:ART.crow()}
   ]},
   quiz2:{prompt:'这个故事告诉我们什么？', opts:[
     {key:'think', correct:true, label:'动脑筋就有办法', svg:ART.star()},
     {key:'fly', correct:false, label:'飞得高就有水喝', svg:ART.sun()}
   ]}},
  {id:'horse', title:'小马过河', cover:'horse',
   pages:[
     {scene:sceneSVG('field',[{k:'horse',x:26,y:34,w:108},{k:'horse',x:172,y:56,w:78}]), text:'妈妈让小马把半袋麦子驮到磨坊去。小马甩甩尾巴，高高兴兴上了路。'},
     {scene:sceneSVG('water',[{k:'horse',x:52,y:42,w:96}]), text:'走着走着，一条小河挡住了去路。河水哗哗地响，小马收住了脚步。'},
     {scene:sceneSVG('field',[{k:'cow',x:34,y:44,w:92},{k:'horse',x:170,y:42,w:96}]), text:'牛伯伯在河边吃草。小马跑过去问：牛伯伯，这河里的水深不深呀？'},
     {scene:sceneSVG('field',[{k:'cow',x:40,y:44,w:92},{k:'horse',x:176,y:42,w:94}]), text:'牛伯伯笑着说：浅得很，才到我的小腿，你这么高，走过去没问题。'},
     {scene:sceneSVG('water',[{k:'horse',x:44,y:44,w:90},{k:'rabbit',x:196,y:76,w:56}]), text:'小兔子大声喊：别下河！昨天我的伙伴掉进去，让水冲走了。'},
     {scene:sceneSVG('field',[{k:'horse',x:44,y:56,w:78},{k:'horse',x:172,y:34,w:108}]), text:'牛伯伯说水浅，小兔子说水深。小马分不清，跑回家去问妈妈。'},
     {scene:sceneSVG('field',[{k:'horse',x:28,y:34,w:108},{k:'horse',x:176,y:56,w:78}]), text:'妈妈说：光听别人说有什么用？自己去试一试，就知道了。'},
     {scene:sceneSVG('water',[{k:'horse',x:60,y:40,w:96},{k:'duck',x:200,y:82,w:54}]), text:'小马小心地蹚进水里。水不深也不浅，刚打湿它的小腿。过河啦！'}
   ],
   quiz:{prompt:'谁说河水很浅？', opts:[
     {key:'cow', correct:true, label:'牛伯伯', svg:ART.cow()},
     {key:'rabbit', correct:false, label:'小兔子', svg:ART.rabbit()}
   ]},
   quiz2:{prompt:'小马怎么知道水到底深不深？', opts:[
     {key:'try', correct:true, label:'自己下河试试', svg:ART.horse()},
     {key:'ask', correct:false, label:'再问一次牛伯伯', svg:ART.cow()}
   ]}},
  {id:'pigs', title:'三只小猪', cover:'pig',
   pages:[
     {scene:sceneSVG('day',[{k:'pig',x:22,y:56,w:76},{k:'pig',x:112,y:52,w:80},{k:'pig',x:204,y:58,w:74}]), text:'猪妈妈让三只小猪出去盖自己的房子。小猪背上工具，各自走了。'},
     {scene:sceneSVG('field',[{k:'pig',x:32,y:58,w:76},{k:'house',x:176,y:44,w:104}]), text:'老大最贪玩，抱来稻草搭了一间屋子。一会儿就盖好了，它钻进屋就睡。'},
     {scene:sceneSVG('field',[{k:'pig',x:32,y:58,w:76},{k:'woodhouse',x:176,y:44,w:104}]), text:'老二搬来木头，钉了一间小木屋。钉子没钉牢，木屋有点晃。'},
     {scene:sceneSVG('field',[{k:'pig',x:30,y:58,w:74},{k:'brick',x:176,y:44,w:104}]), text:'老三最认真，一块砖一块泥地砌。太阳落山了，它还在砌呀砌。'},
     {scene:sceneSVG('day',[{k:'tiger',x:24,y:52,w:88},{k:'house',x:186,y:46,w:96}]), text:'大老虎来了，对着稻草房用力一吹。呼——房子散了，稻草飞得到处都是。'},
     {scene:sceneSVG('day',[{k:'tiger',x:22,y:52,w:88},{k:'woodhouse',x:186,y:46,w:96}]), text:'老虎又吹小木屋。木屋晃了几晃，哗啦也塌了。两只小猪拼命跑。'},
     {scene:sceneSVG('day',[{k:'tiger',x:18,y:54,w:84},{k:'brick',x:182,y:44,w:100}]), text:'砖房一动不动。老虎撞呀撞，撞得头上鼓起一个大包，房子还好好的。'},
     {scene:sceneSVG('night',[{k:'brick',x:26,y:44,w:104},{k:'pig',x:150,y:60,w:72},{k:'pig',x:222,y:62,w:66},{k:'moon',x:236,y:2,w:44}]), text:'三只小猪在砖房里睡得又香又甜。做事认真，才最靠得住。'}
   ],
   quiz:{prompt:'哪个房子最结实？', opts:[
     {key:'brick', correct:true, label:'砖头房', svg:ART.brick()},
     {key:'straw', correct:false, label:'稻草房', svg:ART.house()}
   ]},
   quiz2:{prompt:'老虎一吹就倒的是哪间？', opts:[
     {key:'straw2', correct:true, label:'稻草房', svg:ART.house()},
     {key:'wood2', correct:false, label:'小木屋', svg:ART.woodhouse()}
   ]}},
  {id:'race', title:'龟兔赛跑', cover:'turtle',
   pages:[
     {scene:sceneSVG('day',[{k:'rabbit',x:28,y:54,w:78},{k:'turtle',x:176,y:74,w:84},{k:'tree',x:240,y:62,w:60}]), text:'兔子笑乌龟爬得慢。乌龟慢慢抬起头：那咱们比比，看谁先到大树底下。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:18,y:56,w:74},{k:'turtle',x:112,y:76,w:76},{k:'tree',x:228,y:56,w:66}]), text:'一声令下，兔子像风一样冲了出去。乌龟一步一步，还在原地爬。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:56,y:52,w:78},{k:'grass',x:176,y:78,w:64},{k:'tree',x:240,y:66,w:56}]), text:'兔子回头一看，连乌龟的影子都瞧不见。它想：我先在草丛里睡一觉。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:40,y:70,w:82},{k:'turtle',x:186,y:74,w:80}]), text:'兔子呼噜呼噜睡着了。乌龟从它身边爬过去，一声也没有出。'},
     {scene:sceneSVG('day',[{k:'turtle',x:70,y:74,w:84},{k:'sun',x:212,y:4,w:56}]), text:'太阳爬到头顶，乌龟还是不停地爬。腿酸得发抖，它也不肯停下。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:24,y:52,w:76},{k:'turtle',x:196,y:72,w:80},{k:'tree',x:248,y:70,w:52}]), text:'兔子一睁眼，乌龟离大树只有几步了！它一骨碌爬起来，撒腿就追。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:22,y:52,w:72},{k:'turtle',x:140,y:70,w:82},{k:'tree',x:214,y:52,w:70}]), text:'乌龟伸长脖子，先碰到了大树。兔子气喘吁吁地赶到，愣在那儿。'},
     {scene:sceneSVG('day',[{k:'turtle',x:44,y:76,w:84},{k:'rabbit',x:150,y:52,w:76},{k:'heart',x:240,y:20,w:44}]), text:'大家都替乌龟鼓掌。慢慢坚持，也能赢过睡大觉的快手。'}
   ],
   quiz:{prompt:'谁先到大树底下？', opts:[
     {key:'turtle', correct:true, label:'小乌龟', svg:ART.turtle()},
     {key:'rabbit', correct:false, label:'小兔子', svg:ART.rabbit()}
   ]},
   quiz2:{prompt:'兔子为什么输了？', opts:[
     {key:'sleep', correct:true, label:'半路睡大觉', svg:ART.bed()},
     {key:'hurt', correct:false, label:'腿受伤跑不动', svg:ART.rabbit()}
   ]}},
  {id:'monkey', title:'猴子捞月亮', cover:'monkey',
   pages:[
     {scene:sceneSVG('night',[{k:'moon',x:226,y:2,w:52},{k:'monkey',x:44,y:48,w:82},{k:'water',x:160,y:96,w:64}]), text:'夜里，小猴子在井边玩。它往井里一看，大叫起来：不好啦，月亮掉进井里啦！'},
     {scene:sceneSVG('night',[{k:'monkey',x:26,y:48,w:78},{k:'monkey',x:126,y:52,w:74},{k:'moon',x:230,y:2,w:50}]), text:'猴子妈妈跑来看，也急了：真的掉下去了，快想办法把它捞上来。'},
     {scene:sceneSVG('night',[{k:'monkey',x:20,y:44,w:74},{k:'monkey',x:96,y:60,w:70},{k:'monkey',x:170,y:74,w:66},{k:'moon',x:240,y:4,w:48}]), text:'大猴子来了，老猴子也来了。大家一个接一个，倒挂在树枝上。'},
     {scene:sceneSVG('night',[{k:'monkey',x:60,y:56,w:76},{k:'monkey',x:140,y:62,w:70},{k:'water',x:210,y:100,w:58}]), text:'小猴子把手伸进水里去捞。爪子一碰，月亮碎成了一片影子。'},
     {scene:sceneSVG('night',[{k:'water',x:110,y:90,w:80},{k:'moon',x:34,y:2,w:52},{k:'monkey',x:210,y:52,w:72}]), text:'水面慢慢静下来，月亮又圆圆地躺在里面。猴子们急得直挠脑袋。'},
     {scene:sceneSVG('night',[{k:'monkey',x:56,y:46,w:78},{k:'monkey',x:162,y:52,w:74},{k:'moon',x:244,y:2,w:48}]), text:'老猴子抬起头，忽然笑了：傻孩子，你们往天上看，月亮不是好好的吗？'},
     {scene:sceneSVG('night',[{k:'moon',x:126,y:0,w:64},{k:'monkey',x:34,y:56,w:74},{k:'monkey',x:196,y:58,w:74}]), text:'大家抬头一看，月亮又圆又亮，正稳稳地挂在天上呢。'},
     {scene:sceneSVG('night',[{k:'monkey',x:26,y:58,w:72},{k:'monkey',x:112,y:62,w:70},{k:'moon',x:214,y:2,w:56},{k:'heart',x:186,y:74,w:38}]), text:'猴子们挨着坐好，抬头看月亮。原来井里那个，只是月亮的影子呀。'}
   ],
   quiz:{prompt:'井里的月亮是什么？', opts:[
     {key:'shadow', correct:true, label:'月亮的影子', svg:ART.moon()},
     {key:'real', correct:false, label:'真的月亮掉进去了', svg:ART.water()}
   ]},
   quiz2:{prompt:'月亮到底挂在哪儿？', opts:[
     {key:'sky', correct:true, label:'天上', svg:ART.moon()},
     {key:'well', correct:false, label:'井水里', svg:ART.water()}
   ]}},
  {id:'catfish', title:'小猫种鱼', cover:'cat',
   pages:[
     {scene:sceneSVG('field',[{k:'farmer',x:44,y:40,w:84},{k:'carrot',x:180,y:70,w:64}]), text:'农民伯伯把萝卜种进地里。到了秋天，拔出一大堆，筐都装不下了。'},
     {scene:sceneSVG('field',[{k:'cat',x:34,y:56,w:78},{k:'farmer',x:176,y:40,w:82}]), text:'小猫蹲在一旁看得清清楚楚：原来种下一个，能长出好多好多呀！'},
     {scene:sceneSVG('field',[{k:'cat',x:40,y:54,w:80},{k:'fish',x:184,y:78,w:62}]), text:'小猫最爱吃鱼。它想：把鱼种进地里，秋天不就有一百条鱼了吗？'},
     {scene:sceneSVG('field',[{k:'cat',x:52,y:54,w:80},{k:'grass',x:186,y:72,w:62}]), text:'它挖了个小坑，把鱼放进去，盖上土，还用爪子拍得平平的。'},
     {scene:sceneSVG('field',[{k:'sun',x:214,y:4,w:54},{k:'cat',x:56,y:56,w:78},{k:'water',x:180,y:86,w:50}]), text:'小猫天天去看它，浇浇水，蹲在旁边等小鱼发芽。'},
     {scene:sceneSVG('field',[{k:'cat',x:48,y:54,w:80},{k:'grass',x:176,y:74,w:66},{k:'grass',x:236,y:80,w:52}]), text:'过了好多天，地里一点动静也没有。小猫急得喵喵直叫。'},
     {scene:sceneSVG('field',[{k:'cat',x:30,y:56,w:76},{k:'farmer',x:166,y:40,w:84}]), text:'伯伯摸摸它的头说：鱼要住在水里，种在土里是长不出来的。'},
     {scene:sceneSVG('water',[{k:'cat',x:26,y:56,w:76},{k:'fish',x:166,y:86,w:66},{k:'fish',x:238,y:100,w:52}]), text:'小猫把鱼挖出来放回小河。看着鱼摆摆尾巴游走，它想：做事要先问清楚呀。'}
   ],
   quiz:{prompt:'小猫把什么种进了土里？', opts:[
     {key:'fish', correct:true, label:'小鱼', svg:ART.fish()},
     {key:'carrot', correct:false, label:'萝卜', svg:ART.carrot()}
   ]},
   quiz2:{prompt:'鱼为什么长不出来？', opts:[
     {key:'water', correct:true, label:'鱼要住在水里', svg:ART.water()},
     {key:'sleep', correct:false, label:'它还在睡懒觉', svg:ART.bed()}
   ]}},
  {id:'hide', title:'捉迷藏', cover:'rabbit',
   pages:[
     {scene:sceneSVG('day',[{k:'rabbit',x:26,y:56,w:78},{k:'bird',x:120,y:24,w:50},{k:'frog',x:186,y:78,w:62},{k:'duck',x:244,y:64,w:54}]), text:'草地上，小动物在玩捉迷藏。小兔蒙住眼睛，开始数：一、二、三……'},
     {scene:sceneSVG('day',[{k:'tree',x:80,y:20,w:110},{k:'bird',x:130,y:26,w:52}]), text:'小鸟扑棱棱飞上树枝，把脑袋埋进翅膀里，一动也不动。'},
     {scene:sceneSVG('water',[{k:'frog',x:60,y:74,w:70},{k:'flower',x:180,y:80,w:64}]), text:'青蛙扑通跳进小水塘，躲到荷叶底下，一声也不敢出。'},
     {scene:sceneSVG('field',[{k:'duck',x:120,y:60,w:66},{k:'grass',x:36,y:76,w:70},{k:'grass',x:210,y:78,w:66}]), text:'小鸭钻进芦苇丛，摇摇摆摆走不稳，只露出一截小尾巴。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:30,y:56,w:78},{k:'carrot',x:186,y:74,w:60}]), text:'小兔数完睁开眼。它找呀找，先在地洞边发现了一根大萝卜。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:24,y:58,w:74},{k:'tree',x:112,y:16,w:112},{k:'bird',x:166,y:24,w:50}]), text:'树枝一晃，掉下来几片叶子。哈！原来小鸟把尾巴露在外面啦。'},
     {scene:sceneSVG('water',[{k:'flower',x:60,y:76,w:62},{k:'frog',x:176,y:72,w:72}]), text:'水塘里冒出一串小泡泡。青蛙憋不住笑，一下子游出了水面。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:22,y:58,w:72},{k:'duck',x:100,y:64,w:62},{k:'frog',x:170,y:78,w:64},{k:'bird',x:236,y:20,w:48},{k:'heart',x:140,y:12,w:40}]), text:'大家笑成一团，太阳落山了还不肯回家。轮到小兔藏，谁也没找着它。'}
   ],
   quiz:{prompt:'小鸟藏在什么地方？', opts:[
     {key:'tree', correct:true, label:'树枝上', svg:ART.tree()},
     {key:'pond', correct:false, label:'水塘里', svg:ART.fish()}
   ]},
   quiz2:{prompt:'青蛙是怎么被找到的？', opts:[
     {key:'bubble', correct:true, label:'水里冒了泡泡', svg:ART.frog()},
     {key:'sing', correct:false, label:'它唱起了歌', svg:ART.note()}
   ]}},
  {id:'gudong', title:'咕咚来了', cover:'rabbit',
   pages:[
     {scene:sceneSVG('water',[{k:'tree',x:36,y:20,w:104},{k:'peach',x:96,y:52,w:40},{k:'rabbit',x:196,y:80,w:74}]), text:'湖边有一棵大木瓜树，果子熟透了。风一吹，叶子晃呀晃。'},
     {scene:sceneSVG('water',[{k:'peach',x:150,y:96,w:48},{k:'rabbit',x:44,y:78,w:78},{k:'water',x:200,y:110,w:60}]), text:'咕咚！一个大木瓜掉进湖里，水花溅起老高。小兔吓了一跳，耳朵竖得直直的。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:30,y:60,w:76},{k:'monkey',x:150,y:40,w:70},{k:'tree',x:222,y:26,w:76}]), text:'小兔转身就跑，一边跑一边喊：咕咚来了，快跑呀！树上的小猴看见了，跟着一起跑。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:16,y:62,w:66},{k:'monkey',x:82,y:60,w:62},{k:'pig',x:146,y:64,w:64},{k:'bear',x:210,y:56,w:76}]), text:'小猪、大黑熊，一个跟一个，全都跑起来。林子里咚咚咚咚，尘土扬了一路。'},
     {scene:sceneSVG('day',[{k:'cow',x:112,y:44,w:96},{k:'rabbit',x:24,y:64,w:66},{k:'bear',x:206,y:56,w:74}]), text:'老野牛站在路中间，拦住大家：咕咚长什么样，谁见过？大家你看看我，我看看你。'},
     {scene:sceneSVG('day',[{k:'cow',x:36,y:46,w:92},{k:'rabbit',x:220,y:66,w:64},{k:'monkey',x:150,y:62,w:60}]), text:'谁也没见过。老野牛说：走，回湖边去看一看。小兔躲到最后面，腿还有点软。'},
     {scene:sceneSVG('water',[{k:'peach',x:140,y:98,w:46},{k:'cow',x:40,y:52,w:88},{k:'rabbit',x:212,y:70,w:64}]), text:'湖边安安静静的。忽然，又一个熟透的木瓜掉下去——咕咚！水面荡起一圈圈波纹。'},
     {scene:sceneSVG('water',[{k:'cow',x:26,y:52,w:84},{k:'rabbit',x:112,y:66,w:66},{k:'monkey',x:180,y:64,w:62},{k:'peach',x:236,y:96,w:44}]), text:'大家哈哈大笑。原来咕咚只是木瓜落水的声音，一点儿也不吓人。'}
   ],
   quiz:{prompt:'咕咚到底是什么声音？', opts:[
     {key:'peach', correct:true, label:'木瓜掉进水里', svg:ART.peach()},
     {key:'lion', correct:false, label:'大怪兽在叫', svg:ART.lion()}
   ]},
   quiz2:{prompt:'谁让大家回去看清楚？', opts:[
     {key:'cow', correct:true, label:'老野牛', svg:ART.cow()},
     {key:'rabbit', correct:false, label:'小灰兔', svg:ART.rabbit()}
   ]}},
  {id:'mousewed', title:'老鼠嫁女', cover:'mouse',
   pages:[
     {scene:sceneSVG('day',[{k:'house',x:36,y:60,w:96},{k:'mouse',x:150,y:82,w:70},{k:'mouse',x:216,y:86,w:56}]), text:'鼠妈妈要把女儿嫁出去。她说：得嫁给最厉害的人，女儿才有福气。'},
     {scene:sceneSVG('day',[{k:'sun',x:40,y:12,w:64},{k:'cloud',x:140,y:26,w:88},{k:'mouse',x:210,y:80,w:64}]), text:'太阳最厉害，照得满山发亮。鼠爸爸去提亲，云说：不行不行，我一来就把太阳遮住啦。'},
     {scene:sceneSVG('day',[{k:'cloud',x:60,y:20,w:96},{k:'wind',x:170,y:56,w:86},{k:'mouse',x:24,y:84,w:60}]), text:'云最厉害，飘过来天就黑了。风说：不行不行，我一吹就把你吹散啦。'},
     {scene:sceneSVG('day',[{k:'wind',x:44,y:44,w:96},{k:'tree',x:160,y:30,w:80},{k:'brick',x:228,y:84,w:56}]), text:'风最厉害，呼呼呼吹得树弯腰。墙说：不行不行，我一站就把你挡住啦。'},
     {scene:sceneSVG('day',[{k:'brick',x:120,y:40,w:96},{k:'mouse',x:36,y:86,w:66},{k:'mouse',x:224,y:92,w:54}]), text:'墙最厉害，又高又厚。老鼠笑嘻嘻：不行不行，我一口一口，在你脚下咬出个大洞。'},
     {scene:sceneSVG('day',[{k:'mouse',x:52,y:70,w:74},{k:'mouse',x:140,y:70,w:74},{k:'heart',x:220,y:26,w:48}]), text:'鼠爸爸看傻了眼：原来老鼠这么厉害！他说，那就嫁给我们家的小老鼠吧。'},
     {scene:sceneSVG('day',[{k:'house',x:24,y:56,w:88},{k:'mouse',x:126,y:74,w:66},{k:'mouse',x:196,y:74,w:66},{k:'star',x:96,y:16,w:38}]), text:'婚礼那天，老鼠们抬着花轿走街串巷，敲锣打鼓，热闹极了。'},
     {scene:sceneSVG('day',[{k:'mouse',x:60,y:66,w:76},{k:'mouse',x:160,y:66,w:76},{k:'flower',x:236,y:96,w:48}]), text:'新娘子就是那只小老鼠。她低着头笑：最厉害的人，原来就在自己家里呀。'}
   ],
   quiz:{prompt:'风最厉害，谁能挡住风？', opts:[
     {key:'brick', correct:true, label:'墙', svg:ART.brick()},
     {key:'cloud', correct:false, label:'云', svg:ART.cloud()}
   ]},
   quiz2:{prompt:'最后女儿嫁给了谁？', opts:[
     {key:'mouse', correct:true, label:'小老鼠', svg:ART.mouse()},
     {key:'sun', correct:false, label:'太阳', svg:ART.sun()}
   ]}},
  {id:'antbread', title:'小蚂蚁搬面包', cover:'ant',
   pages:[
     {scene:sceneSVG('day',[{k:'ant',x:44,y:82,w:72},{k:'bread',x:170,y:70,w:92}]), text:'小蚂蚁出门找吃的。草地上有半块面包，香得它转了两圈。'},
     {scene:sceneSVG('day',[{k:'ant',x:96,y:84,w:70},{k:'bread',x:168,y:70,w:96}]), text:'它上前一抬，面包纹丝不动。它推呀推，面包还是躺在那里。'},
     {scene:sceneSVG('day',[{k:'ant',x:36,y:86,w:62},{k:'ant',x:104,y:86,w:62},{k:'bread',x:190,y:72,w:88}]), text:'小蚂蚁回家叫伙伴。两只蚂蚁一起来，还是抬不动。'},
     {scene:sceneSVG('day',[{k:'ant',x:24,y:90,w:52},{k:'ant',x:76,y:90,w:52},{k:'ant',x:128,y:90,w:52},{k:'bread',x:196,y:70,w:84}]), text:'四只、八只、十几只，排成一条长长的线，都来抬这个大家伙。'},
     {scene:sceneSVG('day',[{k:'ant',x:52,y:88,w:56},{k:'ant',x:112,y:88,w:56},{k:'bread',x:150,y:44,w:96}]), text:'一、二、三，起！面包晃晃悠悠抬起来了，像一顶黄色的小帐篷。'},
     {scene:sceneSVG('day',[{k:'house',x:36,y:64,w:88},{k:'ant',x:130,y:84,w:56},{k:'ant',x:178,y:84,w:56},{k:'bread',x:226,y:88,w:56}]), text:'面包搬进洞里，大家一起吃。小蚂蚁说：一个人搬不动，大家一起就行啦。'}
   ],
   quiz:{prompt:'面包最后是怎么搬回洞里的？', opts:[
     {key:'ant', correct:true, label:'许多蚂蚁一起抬', svg:ART.ant()},
     {key:'bread', correct:false, label:'小蚂蚁一个人抬', svg:ART.bread()}
   ]}},
  {id:'knock', title:'谁在敲门', cover:'door',
   pages:[
     {scene:sceneSVG('day',[{k:'house',x:44,y:40,w:108},{k:'rain',x:180,y:20,w:72},{k:'rabbit',x:222,y:70,w:60}]), text:'外面下大雨，小兔在家里画画。咚咚咚，有人敲门。'},
     {scene:sceneSVG('day',[{k:'door',x:52,y:36,w:88},{k:'rabbit',x:150,y:64,w:66},{k:'cat',x:216,y:66,w:62}]), text:'小兔搬来小凳子，踩着开门。门外站着小猫，浑身都湿透了。'},
     {scene:sceneSVG('day',[{k:'cat',x:44,y:64,w:70},{k:'rabbit',x:126,y:64,w:70},{k:'gift',x:206,y:52,w:64}]), text:'小猫把伞递过来：下雨了，怕你出门没带伞，我就送来啦。跑得太急，淋成这样了。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:52,y:62,w:72},{k:'cat',x:136,y:62,w:72},{k:'bread',x:216,y:88,w:56}]), text:'小兔请小猫进屋，先给它擦擦头，又端来热热的汤。'},
     {scene:sceneSVG('day',[{k:'house',x:36,y:44,w:96},{k:'rabbit',x:150,y:70,w:64},{k:'cat',x:212,y:70,w:60}]), text:'两个好朋友一起喝汤，听着外面的雨声。小伞挂在门后，慢慢就干了。'},
     {scene:sceneSVG('day',[{k:'cat',x:60,y:64,w:70},{k:'rabbit',x:146,y:64,w:70},{k:'sun',x:228,y:14,w:52}]), text:'雨停了，小猫回家。小兔说：下次你敲门，我也给你开门。'}
   ],
   quiz:{prompt:'小猫为什么来敲门？', opts:[
     {key:'rain', correct:true, label:'给小兔送伞', svg:ART.rain()},
     {key:'toy', correct:false, label:'来借玩具玩', svg:ART.gift()}
   ]}},
  {id:'bigtree', title:'大树伞', cover:'tree',
   pages:[
     {scene:sceneSVG('day',[{k:'tree',x:104,y:24,w:112},{k:'rabbit',x:40,y:70,w:70},{k:'rain',x:222,y:20,w:64}]), text:'天阴了，哗啦啦下起大雨。小兔抱着脑袋，跑到一棵大树下。'},
     {scene:sceneSVG('day',[{k:'tree',x:96,y:22,w:116},{k:'bird',x:36,y:44,w:52},{k:'monkey',x:196,y:76,w:60}]), text:'小鸟飞来了，小猴也钻来了。树叶密密的，一个雨点也落不下来。'},
     {scene:sceneSVG('day',[{k:'tree',x:90,y:20,w:120},{k:'rabbit',x:34,y:74,w:62},{k:'bear',x:196,y:60,w:76}]), text:'大家都往树中间挤。小熊个子大，站在最外面，替大家挡着风。'},
     {scene:sceneSVG('day',[{k:'tree',x:96,y:22,w:112},{k:'rabbit',x:40,y:76,w:58},{k:'monkey',x:104,y:78,w:54},{k:'bird',x:180,y:40,w:48}]), text:'雨点打在树叶上，滴滴答答，像有人在敲小鼓。大家在树下笑出了声。'},
     {scene:sceneSVG('day',[{k:'sun',x:224,y:12,w:56},{k:'tree',x:80,y:24,w:112},{k:'bear',x:200,y:70,w:66}]), text:'雨停了，太阳出来了。树叶上的水珠亮晶晶的，一颗一颗往下掉。'},
     {scene:sceneSVG('day',[{k:'tree',x:96,y:20,w:116},{k:'rabbit',x:36,y:76,w:62},{k:'rainbow',x:200,y:26,w:80}]), text:'小兔抱抱大树说：谢谢你，一把撑开的大伞。明年下雨，我们还来。'}
   ],
   quiz:{prompt:'谁站在最外面，替大家挡风？', opts:[
     {key:'bear', correct:true, label:'大黑熊', svg:ART.bear()},
     {key:'bird', correct:false, label:'小鸟', svg:ART.bird()}
   ]}},
  {id:'rainboot', title:'小鸭的雨鞋', cover:'duck',
   pages:[
     {scene:sceneSVG('day',[{k:'rain',x:14,y:2,w:96},{k:'duck',x:120,y:52,w:88},{k:'grass',x:214,y:62,w:60}]), text:'天空哗啦啦下大雨，地上积起一个小水洼。小鸭穿上红雨鞋，噔噔噔出门啦。'},
     {scene:sceneSVG('day',[{k:'duck',x:14,y:50,w:90},{k:'water',x:120,y:58,w:76},{k:'grass',x:214,y:62,w:60}]), text:'水洼亮亮的，像一面小镜子。小鸭踩一脚，啪嗒，水花跳起来了。'},
     {scene:sceneSVG('day',[{k:'duck',x:16,y:50,w:86},{k:'bird',x:126,y:18,w:64},{k:'rain',x:212,y:2,w:72}]), text:'小鸭踢呀踢，水花一朵一朵飞。小鸟站在屋檐下，看得眼睛圆圆的。'},
     {scene:sceneSVG('day',[{k:'duck',x:16,y:52,w:84},{k:'bird',x:128,y:20,w:66},{k:'grass',x:214,y:64,w:60}]), text:'小鸭喊：小鸟也来玩呀！小鸟摇摇翅膀：不行不行，羽毛湿了会冷。'},
     {scene:sceneSVG('day',[{k:'duck',x:14,y:50,w:84},{k:'tree',x:112,y:16,w:96},{k:'bird',x:216,y:52,w:58}]), text:'小鸭抬头一看，水里有一片大荷叶。它用力举起来，挡到小鸟头顶。'},
     {scene:sceneSVG('day',[{k:'duck',x:14,y:50,w:88},{k:'bird',x:124,y:22,w:64},{k:'water',x:206,y:62,w:68}]), text:'啪嗒啪嗒，两个好朋友一起踢水。荷叶伞下咯咯笑，笑声比雨点还响。'},
     {scene:sceneSVG('day',[{k:'duck',x:16,y:52,w:82},{k:'house',x:120,y:30,w:92},{k:'sun',x:220,y:4,w:52}]), text:'雨停了，太阳出来了。小鸭和小鸟回家擦干脚，换上干衣服，真舒服。'}],
   quiz:{prompt:'小鸭在什么地方踢水？', opts:[{key:'water', correct:true, label:'水洼', svg:ART.water()},{key:'grass', correct:false, label:'草地', svg:ART.grass()},{key:'bed', correct:false, label:'床上', svg:ART.bed()}]},
   quiz2:{prompt:'小鸟为什么不下水？', opts:[{key:'bird', correct:true, label:'怕羽毛湿', svg:ART.bird()},{key:'rain', correct:false, label:'不喜欢', svg:ART.rain()},{key:'dog', correct:false, label:'不会踢水', svg:ART.dog()}]}},
  {id:'peaches', title:'三个大桃子', cover:'monkey',
   pages:[
     {scene:sceneSVG('day',[{k:'monkey',x:12,y:48,w:86},{k:'tree',x:108,y:12,w:96},{k:'peach',x:222,y:58,w:52}]), text:'小猴子在树上摘下三个大桃子，一个个白里透红。它抱着桃子往下走。'},
     {scene:sceneSVG('day',[{k:'monkey',x:14,y:50,w:84},{k:'dog',x:126,y:52,w:80},{k:'grass',x:218,y:64,w:58}]), text:'走到半路，小狗坐在草丛边，肚子咕咕咕地叫。小猴子停下来问：饿了吗？'},
     {scene:sceneSVG('day',[{k:'monkey',x:12,y:48,w:84},{k:'peach',x:116,y:58,w:62},{k:'dog',x:200,y:54,w:80}]), text:'小猴子把一个大桃子递给小狗。小狗摇摇尾巴，说好香呀，谢谢你。'},
     {scene:sceneSVG('day',[{k:'monkey',x:12,y:48,w:82},{k:'duck',x:116,y:54,w:76},{k:'peach',x:206,y:60,w:62}]), text:'小鸭子也走来了，嘴巴扁扁，眼巴巴看着桃子。小猴子又递过去一个。'},
     {scene:sceneSVG('day',[{k:'monkey',x:16,y:50,w:84},{k:'peach',x:128,y:60,w:60},{k:'grass',x:210,y:66,w:58}]), text:'现在小猴子手里只剩一个桃子了，小小一个。它舔舔嘴唇，咽了一口口水。'},
     {scene:sceneSVG('day',[{k:'monkey',x:10,y:46,w:80},{k:'dog',x:112,y:50,w:76},{k:'duck',x:196,y:54,w:72}]), text:'它把最后一个桃子切成三块，摆在地上。三个朋友一起坐下，啊呜啊呜。'},
     {scene:sceneSVG('day',[{k:'monkey',x:10,y:46,w:78},{k:'dog',x:110,y:50,w:74},{k:'heart',x:196,y:8,w:56}]), text:'桃子吃完了，小猴子一点也不心疼。它拍拍肚子说，明天我们一起去摘桃吧。'}],
   quiz:{prompt:'小猴子一共摘了几个桃？', opts:[{key:'peach', correct:true, label:'三个', svg:ART.peach()},{key:'peach_2', correct:false, label:'六个', svg:ART.peach()},{key:'apple', correct:false, label:'五个', svg:ART.apple()}]},
   quiz2:{prompt:'最后一个桃子怎么样？', opts:[{key:'shape', correct:true, label:'分成三份', svg:ART.share()},{key:'gift', correct:false, label:'自己吃了', svg:ART.gift()},{key:'jar', correct:false, label:'带回了家', svg:ART.jar()}]}},
  {id:'queue', title:'排好队玩滑梯', cover:'cat',
   pages:[
     {scene:sceneSVG('day',[{k:'cat',x:12,y:48,w:82},{k:'dog',x:118,y:52,w:76},{k:'rabbit',x:200,y:54,w:72}]), text:'游乐场里有一个大红滑梯。小猫、小狗、小白兔，三个都跑来玩。'},
     {scene:sceneSVG('day',[{k:'cat',x:10,y:46,w:82},{k:'hills',x:112,y:20,w:96},{k:'dog',x:214,y:50,w:70}]), text:'小猫一步冲上去，挤在梯子口。后面的小伙伴挤成一团，谁也上不去。'},
     {scene:sceneSVG('day',[{k:'dog',x:12,y:48,w:84},{k:'cat',x:120,y:50,w:78},{k:'note',x:212,y:10,w:62}]), text:'小狗大声说：别挤别挤，我们排成小火车！一个跟在一个后面，慢慢走。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:10,y:50,w:78},{k:'cat',x:108,y:52,w:72},{k:'dog',x:196,y:54,w:74}]), text:'排好队，不着急。小白兔第一个，小猫第二个，小狗排在第三个。'},
     {scene:sceneSVG('day',[{k:'hills',x:12,y:14,w:100},{k:'stand',x:124,y:46,w:80},{k:'star',x:214,y:6,w:54}]), text:'哧溜！一个滑下来，再爬上去，再哧溜。队伍不挤也不乱，一个接一个玩得欢。'},
     {scene:sceneSVG('day',[{k:'duck',x:12,y:52,w:78},{k:'dog',x:112,y:52,w:76},{k:'cat',x:202,y:54,w:70}]), text:'小鸭摇摇摆摆赶来，站在队尾笑。没有人插队，大家都不着急。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:10,y:50,w:76},{k:'cat',x:106,y:52,w:72},{k:'sun',x:196,y:4,w:72}]), text:'太阳落山了，四个都滑了好多次。排队呀排队，好玩又不挤，真开心。'}],
   quiz:{prompt:'谁第一个玩滑梯？', opts:[{key:'rabbit', correct:true, label:'小白兔', svg:ART.rabbit()},{key:'cat', correct:false, label:'小猫', svg:ART.cat()},{key:'dog', correct:false, label:'小狗', svg:ART.dog()}]},
   quiz2:{prompt:'排队以后玩滑梯怎样？', opts:[{key:'star', correct:true, label:'好玩不挤', svg:ART.star()},{key:'cloud', correct:false, label:'玩不上', svg:ART.cloud()},{key:'note', correct:false, label:'更乱了', svg:ART.note()}]}},
  {id:'toothbrush', title:'小猫刷牙', cover:'cat',
   pages:[
     {scene:sceneSVG('night',[{k:'cat',x:12,y:48,w:84},{k:'moon',x:120,y:6,w:60},{k:'tooth',x:212,y:56,w:64}]), text:'晚上洗完脸，小猫抱着小杯子，站在镜子前面，嘴巴闭得紧紧的。'},
     {scene:sceneSVG('night',[{k:'cat',x:14,y:46,w:86},{k:'tooth',x:122,y:58,w:62},{k:'mouth',x:214,y:52,w:66}]), text:'牙刷上挤了黄豆大的牙膏。小猫张开嘴，刷刷刷，从上刷到下。'},
     {scene:sceneSVG('night',[{k:'cat',x:12,y:48,w:82},{k:'tooth',x:118,y:56,w:60},{k:'mouth',x:202,y:54,w:70}]), text:'里面的大牙也要刷，里面的小牙也要刷。刷刷刷，白色泡泡跑出来。'},
     {scene:sceneSVG('night',[{k:'cat',x:16,y:48,w:80},{k:'bread',x:122,y:58,w:60},{k:'tooth',x:206,y:56,w:64}]), text:'小猫想：昨天吃的饼干渣渣，还在牙缝里睡觉呢。刷呀刷，请它出来。'},
     {scene:sceneSVG('night',[{k:'cat',x:14,y:46,w:84},{k:'water',x:120,y:56,w:64},{k:'tooth',x:208,y:58,w:62}]), text:'刷完，小猫含一口清水，咕噜咕噜，噗地吐进水池里。来回漱了三遍。'},
     {scene:sceneSVG('day',[{k:'cat',x:12,y:46,w:84},{k:'sun',x:120,y:4,w:58},{k:'tooth',x:206,y:56,w:66}]), text:'小猫张开嘴给妈妈看：小白牙亮亮的，舌头舔一舔，滑滑的，真清爽。'},
     {scene:sceneSVG('day',[{k:'cat',x:14,y:48,w:82},{k:'tooth',x:120,y:56,w:62},{k:'star',x:204,y:8,w:58}]), text:'现在小猫每天早上刷一次，晚上刷一次。牙刷说：谢谢你呀，天天带我一起玩。'}],
   quiz:{prompt:'小猫什么时候刷牙？', opts:[{key:'moon', correct:true, label:'晚上', svg:ART.moon()},{key:'sun', correct:false, label:'中午', svg:ART.sun()},{key:'rain', correct:false, label:'下雨时', svg:ART.rain()}]},
   quiz2:{prompt:'小猫为什么要刷牙？', opts:[{key:'tooth', correct:true, label:'牙干净', svg:ART.tooth()},{key:'worm', correct:false, label:'因为嘴馋', svg:ART.worm()},{key:'bone', correct:false, label:'因为好玩', svg:ART.bone()}]}},
  {id:'toysbox', title:'送玩具回家', cover:'bear',
   pages:[
     {scene:sceneSVG('day',[{k:'bear',x:12,y:46,w:86},{k:'brick',x:120,y:60,w:62},{k:'duck',x:206,y:56,w:66}]), text:'小熊的房间地上全是玩具。积木一块一块，汽车一辆一辆，小鸭子躺在中间。'},
     {scene:sceneSVG('day',[{k:'bear',x:14,y:48,w:82},{k:'jar',x:120,y:54,w:68},{k:'brick',x:212,y:62,w:58}]), text:'妈妈抱进一个大大的收纳筐，说：小熊，送玩具回家好不好？'},
     {scene:sceneSVG('day',[{k:'bear',x:12,y:46,w:84},{k:'jar',x:118,y:54,w:68},{k:'brick',x:210,y:62,w:60}]), text:'先收积木。一块、两块、三块，咚咚咚，轻轻放进筐里，像排队上床。'},
     {scene:sceneSVG('day',[{k:'bear',x:14,y:48,w:80},{k:'duck',x:118,y:58,w:60},{k:'jar',x:200,y:52,w:74}]), text:'再收小鸭子。小熊把它擦一擦，说：对不起呀，我们明天再玩。'},
     {scene:sceneSVG('day',[{k:'bear',x:12,y:46,w:82},{k:'jar',x:118,y:50,w:78},{k:'door',x:206,y:50,w:72}]), text:'筐子装满了，小熊又抱起它，走到柜子旁边，蹲下，把筐放好。'},
     {scene:sceneSVG('day',[{k:'bear',x:14,y:50,w:80},{k:'bed',x:120,y:38,w:86},{k:'star',x:216,y:4,w:52}]), text:'地板干干净净，像一片小白云。小熊在地板上打了个滚，笑得好大声。'},
     {scene:sceneSVG('day',[{k:'bear',x:12,y:48,w:82},{k:'jar',x:118,y:54,w:66},{k:'heart',x:206,y:8,w:58}]), text:'第二天，小熊一下子就找到了玩具。原来记住位置，下次玩起来更快呀。'}],
   quiz:{prompt:'玩具最后收进哪里？', opts:[{key:'jar', correct:true, label:'收纳筐', svg:ART.jar()},{key:'bed', correct:false, label:'被窝里', svg:ART.bed()},{key:'water', correct:false, label:'水池里', svg:ART.water()}]},
   quiz2:{prompt:'记住位置有什么用？', opts:[{key:'star', correct:true, label:'下次好找', svg:ART.star()},{key:'wind', correct:false, label:'跑得更快', svg:ART.wind()},{key:'cloud', correct:false, label:'不用玩了', svg:ART.cloud()}]}},
  {id:'hello', title:'一句早上好', cover:'rabbit',
   pages:[
     {scene:sceneSVG('day',[{k:'rabbit',x:12,y:48,w:84},{k:'sun',x:120,y:4,w:64},{k:'hills',x:200,y:42,w:80}]), text:'早上，太阳刚刚爬上山。小白兔出门，耳朵竖得高高的，心情真好。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:12,y:48,w:82},{k:'duck',x:118,y:52,w:78},{k:'grass',x:206,y:64,w:64}]), text:'草地上遇到小鸭。小白兔把耳朵往前一探，喊：小鸭，早上好！'},
     {scene:sceneSVG('day',[{k:'duck',x:12,y:50,w:78},{k:'rabbit',x:116,y:48,w:82},{k:'note',x:212,y:6,w:56}]), text:'小鸭听见了，拍拍翅膀回一句：早上好呀！两个都笑了，眼睛弯弯。'},
     {scene:sceneSVG('day',[{k:'mouse',x:12,y:58,w:64},{k:'tree',x:106,y:10,w:92},{k:'rabbit',x:206,y:48,w:74}]), text:'树后面钻出小老鼠。它想说话，声音小小的，没人听见。小白兔先向它打招呼。'},
     {scene:sceneSVG('day',[{k:'mouse',x:14,y:56,w:66},{k:'rabbit',x:110,y:46,w:82},{k:'heart',x:206,y:6,w:60}]), text:'小老鼠的脸红了，它大声说：小白兔早上好！这一次声音像小铃铛。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:12,y:46,w:80},{k:'bird',x:118,y:10,w:60},{k:'flower',x:206,y:54,w:66}]), text:'一路上，它们一边走一边打招呼，跟小鸟打招呼，跟花儿打招呼，谁也不落下。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:12,y:48,w:80},{k:'sun',x:114,y:4,w:64},{k:'duck',x:204,y:52,w:72}]), text:'打招呼只要一句话，却让一早上都暖暖的。明天出门，还要大声说。'}],
   quiz:{prompt:'小白兔对小老鼠做什么？', opts:[{key:'mouth', correct:true, label:'打招呼', svg:ART.mouth()},{key:'dog', correct:false, label:'抢东西', svg:ART.dog()},{key:'wind', correct:false, label:'走开了', svg:ART.wind()}]},
   quiz2:{prompt:'大声打招呼会怎样？', opts:[{key:'heart', correct:true, label:'暖暖的', svg:ART.heart()},{key:'cloud', correct:false, label:'更困了', svg:ART.cloud()},{key:'wind', correct:false, label:'更冷了', svg:ART.wind()}]}},
  {id:'sorry', title:'说声对不起', cover:'dog',
   pages:[
     {scene:sceneSVG('day',[{k:'dog',x:12,y:48,w:82},{k:'cat',x:118,y:50,w:78},{k:'ball',x:212,y:62,w:56}]), text:'小狗和小猫在院子里拍皮球。啪，啪，啪，球弹得高高的，两个都笑。'},
     {scene:sceneSVG('day',[{k:'dog',x:12,y:48,w:80},{k:'ball',x:116,y:60,w:58},{k:'cat',x:202,y:52,w:74}]), text:'小狗用力一拍，皮球咕噜噜滚走，压到小猫刚画的大太阳。'},
     {scene:sceneSVG('day',[{k:'cat',x:12,y:46,w:84},{k:'ball',x:120,y:60,w:56},{k:'dog',x:200,y:50,w:76}]), text:'小猫的脸一下子涨红，眉毛竖起来：你怎么把我的画弄脏了！'},
     {scene:sceneSVG('day',[{k:'dog',x:12,y:46,w:84},{k:'cat',x:120,y:50,w:76},{k:'mouth',x:210,y:58,w:62}]), text:'小狗停住了。它没有跑掉，也没有喊回去，只是低头说：对不起，我不是故意的。'},
     {scene:sceneSVG('day',[{k:'cat',x:12,y:48,w:80},{k:'mouth',x:118,y:58,w:60},{k:'dog',x:200,y:52,w:76}]), text:'小猫看着自己的画，也小声说：我刚才太凶了，也不对。我们和好吧。'},
     {scene:sceneSVG('day',[{k:'cat',x:10,y:48,w:78},{k:'dog',x:112,y:50,w:76},{k:'flower',x:202,y:56,w:66}]), text:'小猫在脏的地方加了一笔，画成一朵小花。小狗看着看着，咯咯笑出来。'},
     {scene:sceneSVG('day',[{k:'dog',x:12,y:48,w:80},{k:'cat',x:116,y:50,w:76},{k:'ball',x:208,y:60,w:58}]), text:'啪，啪，啪，两个又开始拍皮球。说了对不起，游戏马上接着玩。'}],
   quiz:{prompt:'是谁把皮球拍到画上？', opts:[{key:'dog', correct:true, label:'小狗', svg:ART.dog()},{key:'cat', correct:false, label:'小猫', svg:ART.cat()},{key:'bird', correct:false, label:'小鸟', svg:ART.bird()}]},
   quiz2:{prompt:'弄脏别人的画怎么办？', opts:[{key:'mouth', correct:true, label:'说对不起', svg:ART.mouth()},{key:'wind', correct:false, label:'跑掉', svg:ART.wind()},{key:'cloud', correct:false, label:'哭一场', svg:ART.cloud()}]}},
  {id:'waitpot', title:'等一等才好吃', cover:'monkey',
   pages:[
     {scene:sceneSVG('day',[{k:'monkey',x:12,y:48,w:82},{k:'fire',x:118,y:56,w:62},{k:'jar',x:202,y:50,w:72}]), text:'小猴把两个面团放进大锅，盖上锅盖，锅底下点起小小的火。'},
     {scene:sceneSVG('day',[{k:'monkey',x:14,y:46,w:84},{k:'fire',x:120,y:58,w:58},{k:'bear',x:200,y:48,w:78}]), text:'小猴趴在锅边，鼻子闻呀闻：熟了吗？熊奶奶说，还要等一等。'},
     {scene:sceneSVG('day',[{k:'monkey',x:12,y:46,w:82},{k:'jar',x:118,y:58,w:60},{k:'grass',x:202,y:66,w:62}]), text:'等一等做什么呢？小猴把桌子擦了，碗摆好，还洗了三根小葱。'},
     {scene:sceneSVG('day',[{k:'monkey',x:14,y:48,w:80},{k:'fire',x:118,y:56,w:60},{k:'note',x:204,y:8,w:60}]), text:'小猴唱了一首歌，又拍了一段手。锅里的水咕噜咕噜，声音越来越大。'},
     {scene:sceneSVG('day',[{k:'bear',x:12,y:46,w:84},{k:'fire',x:118,y:58,w:58},{k:'jar',x:200,y:52,w:72}]), text:'熊奶奶数到三十，把锅端下火。她说：急不得，火太小不熟，火太大要糊。'},
     {scene:sceneSVG('day',[{k:'monkey',x:12,y:48,w:82},{k:'bread',x:118,y:56,w:64},{k:'star',x:206,y:8,w:58}]), text:'揭开锅盖，白汽呼地涌上来，两个小馒头胖胖地躺着，香得小猴咽口水。'},
     {scene:sceneSVG('day',[{k:'monkey',x:12,y:48,w:78},{k:'bread',x:116,y:56,w:60},{k:'bear',x:200,y:48,w:78}]), text:'小猴咬一口，甜甜软软。它说：等来的东西最好吃，下次我还帮忙摆碗。'}],
   quiz:{prompt:'锅里煮的是什么？', opts:[{key:'bread', correct:true, label:'小馒头', svg:ART.bread()},{key:'peach', correct:false, label:'桃子', svg:ART.peach()},{key:'corn', correct:false, label:'玉米', svg:ART.corn()}]},
   quiz2:{prompt:'等的时候小猴做了什么？', opts:[{key:'grass', correct:true, label:'摆碗擦桌', svg:ART.grass()},{key:'bed', correct:false, label:'睡了一觉', svg:ART.bed()},{key:'bone', correct:false, label:'跑出去玩', svg:ART.bone()}]}},
  {id:'nightlight', title:'不怕黑的小灯', cover:'rabbit',
   pages:[
     {scene:sceneSVG('night',[{k:'rabbit',x:14,y:48,w:84},{k:'moon',x:118,y:4,w:60},{k:'star',x:206,y:12,w:52}]), text:'天黑了，风在窗缝里呜呜。小白兔的房间黑黑的，连拖鞋也看不见。'},
     {scene:sceneSVG('night',[{k:'rabbit',x:14,y:46,w:82},{k:'star',x:118,y:8,w:54},{k:'moon',x:204,y:4,w:58}]), text:'小白兔把被子拉高，只露出两只耳朵。它在被窝里，一动也不敢动。'},
     {scene:sceneSVG('night',[{k:'rabbit',x:12,y:46,w:82},{k:'lamp',x:118,y:68,w:64},{k:'star',x:208,y:10,w:54}]), text:'妈妈拿来一盏小夜灯，按下开关，房间亮起一圈橘色的光。'},
     {scene:sceneSVG('night',[{k:'rabbit',x:12,y:48,w:80},{k:'lamp',x:118,y:70,w:62},{k:'house',x:204,y:52,w:80}]), text:'光一点点铺开。影子还在，可影子变小了，缩到墙角，一动不动。'},
     {scene:sceneSVG('night',[{k:'rabbit',x:12,y:46,w:80},{k:'eye',x:118,y:56,w:64},{k:'hand',x:208,y:56,w:62}]), text:'小白兔睁开眼，看清了椅子、小筐，还有掉在地上的那只红袜子。'},
     {scene:sceneSVG('night',[{k:'rabbit',x:14,y:46,w:80},{k:'water',x:120,y:56,w:62},{k:'moon',x:206,y:4,w:58}]), text:'它下床去喝水，一步一步走得很稳。原来黑房间一直都在，只是刚才没看清。'},
     {scene:sceneSVG('night',[{k:'rabbit',x:14,y:48,w:82},{k:'lamp',x:120,y:72,w:60},{k:'moon',x:206,y:6,w:56}]), text:'小夜灯亮着，小白兔抱着被子睡着了。明天晚上，它想自己按开关。'}],
   quiz:{prompt:'妈妈拿来了一盏什么？', opts:[{key:'shape', correct:true, label:'小夜灯', svg:ART.lamp()},{key:'sun', correct:false, label:'大太阳', svg:ART.sun()},{key:'balloon', correct:false, label:'小气球', svg:ART.balloon()}]},
   quiz2:{prompt:'看清房间以后怎么样？', opts:[{key:'star', correct:true, label:'不怕了', svg:ART.star()},{key:'cloud', correct:false, label:'更害怕', svg:ART.cloud()},{key:'wind', correct:false, label:'哭了', svg:ART.water()}]}},
  {id:'tapwater', title:'水龙头的话', cover:'duck',
   pages:[
     {scene:sceneSVG('day',[{k:'duck',x:14,y:48,w:82},{k:'water',x:120,y:40,w:72},{k:'rain',x:208,y:4,w:66}]), text:'小鸭子洗完手，忘了关水龙头。水哗哗哗地流，流了好多好多水。'},
     {scene:sceneSVG('day',[{k:'mouse',x:14,y:56,w:68},{k:'water',x:118,y:40,w:76},{k:'duck',x:208,y:50,w:72}]), text:'小老鼠路过，踮着脚也够不到把手。它着急地喊：小鸭，水还在流呀！'},
     {scene:sceneSVG('day',[{k:'duck',x:14,y:48,w:80},{k:'water',x:120,y:42,w:72},{k:'grass',x:208,y:60,w:62}]), text:'小鸭跑回来，拧呀拧，可是把手太紧，拧不动。它急得直拍翅膀。'},
     {scene:sceneSVG('day',[{k:'bear',x:12,y:44,w:86},{k:'water',x:122,y:46,w:74},{k:'duck',x:208,y:52,w:70}]), text:'小熊走过来，两只手包住把手，轻轻一拧，咔哒，水流停住了。'},
     {scene:sceneSVG('day',[{k:'duck',x:14,y:48,w:80},{k:'water',x:120,y:60,w:60},{k:'grass',x:204,y:62,w:64}]), text:'小鸭看着地上的水洼，有点难过：那么多水，白白跑掉了，一滴也没留下。'},
     {scene:sceneSVG('day',[{k:'duck',x:12,y:46,w:78},{k:'flower',x:118,y:52,w:66},{k:'bear',x:200,y:44,w:78}]), text:'三个小伙伴想出一个办法。在水龙头旁边贴一朵小红花，关了水才准走。'},
     {scene:sceneSVG('day',[{k:'duck',x:14,y:48,w:80},{k:'water',x:120,y:44,w:70},{k:'flower',x:204,y:54,w:64}]), text:'洗手的时候，抹肥皂要先把水关掉。小小一个动作，留住好多好多水。'}],
   quiz:{prompt:'是谁拧住了水龙头？', opts:[{key:'bear', correct:true, label:'小熊', svg:ART.bear()},{key:'duck', correct:false, label:'小鸭', svg:ART.duck()},{key:'mouse', correct:false, label:'老鼠', svg:ART.mouse()}]},
   quiz2:{prompt:'抹肥皂的时候水要怎样？', opts:[{key:'shape', correct:true, label:'先关掉', svg:ART.tap(true)},{key:'water', correct:false, label:'一直开', svg:ART.water()},{key:'rain', correct:false, label:'开最大', svg:ART.rain()}]}},
  {id:'path', title:'记住那棵歪歪树', cover:'ant',
   pages:[
     {scene:sceneSVG('day',[{k:'ant',x:14,y:60,w:64},{k:'water',x:112,y:44,w:74},{k:'tree',x:200,y:38,w:84}]), text:'小蚂蚁要到河那边去送一颗米。草地好大，走几步就看不见家门了。'},
     {scene:sceneSVG('day',[{k:'ant',x:16,y:58,w:64},{k:'tree',x:112,y:8,w:96},{k:'grass',x:214,y:64,w:58}]), text:'走到一棵歪歪树前面，小蚂蚁停下来，用触角摸了摸树皮上的小白疤。'},
     {scene:sceneSVG('day',[{k:'ant',x:14,y:58,w:64},{k:'grass',x:110,y:58,w:66},{k:'bridge',x:196,y:40,w:84}]), text:'它记住：先过大草丛，再过小石子，最后过一座小小的桥。'},
     {scene:sceneSVG('day',[{k:'ant',x:16,y:58,w:66},{k:'grass',x:112,y:56,w:70},{k:'stones',x:208,y:64,w:64}]), text:'送完米，往回走。咦，前面两个草丛长得一模一样，小蚂蚁转了两圈。'},
     {scene:sceneSVG('day',[{k:'ant',x:16,y:58,w:64},{k:'grass',x:110,y:58,w:68},{k:'stones',x:202,y:66,w:62}]), text:'有点着急，可是它没有乱跑。它站住，回想那棵歪歪树的样子。'},
     {scene:sceneSVG('day',[{k:'ant',x:16,y:56,w:66},{k:'tree',x:108,y:6,w:100},{k:'hills',x:212,y:40,w:74}]), text:'往左边一看，树皮上那个小白疤还在！歪歪树在这里等着呢。'},
     {scene:sceneSVG('day',[{k:'ant',x:14,y:58,w:64},{k:'tree',x:110,y:32,w:90},{k:'house',x:206,y:28,w:80}]), text:'顺着歪歪树走，过草丛，过石子，过小桥，家就在前面。小蚂蚁挥挥手。'}],
   quiz:{prompt:'小蚂蚁要到哪里去送米？', opts:[{key:'bridge', correct:true, label:'河那边', svg:ART.bridge()},{key:'bed', correct:false, label:'回家睡', svg:ART.bed()},{key:'well', correct:false, label:'水井边', svg:ART.well()}]},
   quiz2:{prompt:'找不到路时小蚂蚁怎么做？', opts:[{key:'tree', correct:true, label:'想记号', svg:ART.tree()},{key:'wind', correct:false, label:'一直跑', svg:ART.wind()},{key:'cloud', correct:false, label:'哭一场', svg:ART.cloud()}]}},
  {id:'mouseparty', title:'小老鼠的生日会', cover:'mouse',
   pages:[
     {scene:sceneSVG('day',[{k:'mouse',x:14,y:52,w:78},{k:'house',x:114,y:20,w:92},{k:'flag',x:212,y:40,w:72}]), text:'今天是小老鼠的生日。它把小房子扫了一遍，又在门上插了一面小旗。'},
     {scene:sceneSVG('day',[{k:'mouse',x:14,y:48,w:80},{k:'bread',x:118,y:56,w:66},{k:'gift',x:206,y:50,w:70}]), text:'桌上摆着一个大面包，边上放着两份小礼物。小老鼠围着桌子转了三圈。'},
     {scene:sceneSVG('day',[{k:'duck',x:12,y:52,w:76},{k:'mouse',x:112,y:54,w:74},{k:'door',x:202,y:46,w:76}]), text:'咚，门响了。小鸭第一个到，嘴里唱着：祝你生日快乐，祝你生日快乐。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:12,y:48,w:80},{k:'mouse',x:116,y:52,w:76},{k:'carrot',x:206,y:60,w:62}]), text:'小白兔也来了，捧着一根小胡萝卜。小老鼠说：我不吃胡萝卜呀。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:10,y:48,w:78},{k:'mouse',x:112,y:52,w:74},{k:'heart',x:202,y:6,w:60}]), text:'大家笑成一团。小兔改口：那就插在窗台上，当一束花，天天看得见。'},
     {scene:sceneSVG('day',[{k:'duck',x:10,y:52,w:74},{k:'rabbit',x:110,y:48,w:78},{k:'mouse',x:200,y:52,w:76}]), text:'三个好朋友一起拍手，拍呀拍，唱呀唱。小老鼠在中间转圈圈。'},
     {scene:sceneSVG('day',[{k:'mouse',x:14,y:50,w:78},{k:'fire',x:120,y:56,w:60},{k:'star',x:206,y:8,w:56}]), text:'小老鼠闭上眼睛，双手合起来，许了一个小小的愿望，谁也没告诉。'},
     {scene:sceneSVG('day',[{k:'mouse',x:12,y:48,w:78},{k:'bread',x:118,y:56,w:62},{k:'duck',x:202,y:52,w:74}]), text:'面包分成四块，一人一块，剩下的一块留给明天。这是最好的一天。'}],
   quiz:{prompt:'第一个到的客人是谁？', opts:[{key:'duck', correct:true, label:'小鸭', svg:ART.duck()},{key:'rabbit', correct:false, label:'小兔', svg:ART.rabbit()},{key:'cat', correct:false, label:'小猫', svg:ART.cat()}]},
   quiz2:{prompt:'胡萝卜最后放哪里？', opts:[{key:'flower', correct:true, label:'当花插', svg:ART.flower()},{key:'grass', correct:false, label:'种地里', svg:ART.grass()},{key:'bed', correct:false, label:'收起来', svg:ART.bed()}]}},
  {id:'medicine', title:'小熊喝苦药', cover:'bear',
   pages:[
     {scene:sceneSVG('day',[{k:'bear',x:14,y:46,w:84},{k:'bed',x:118,y:32,w:86},{k:'brick',x:214,y:62,w:58}]), text:'小熊的鼻子不通气，喉咙也哑了，窝在床上，一点也不想玩积木。'},
     {scene:sceneSVG('day',[{k:'bear',x:14,y:48,w:80},{k:'jar',x:118,y:54,w:68},{k:'jarlow',x:208,y:56,w:62}]), text:'熊奶奶端来一小碗深褐色的药，说：喝了它，苦是苦一点，可是管用。'},
     {scene:sceneSVG('day',[{k:'bear',x:14,y:46,w:82},{k:'jar',x:120,y:54,w:64},{k:'mouth',x:208,y:58,w:60}]), text:'小熊抿紧嘴巴，摇脑袋：不要不要，太苦啦。舌头伸出来一点点又缩回去。'},
     {scene:sceneSVG('day',[{k:'bear',x:12,y:46,w:82},{k:'honey',x:118,y:54,w:66},{k:'peach',x:202,y:56,w:64}]), text:'熊奶奶在药里加了一小勺蜂蜜，又说，喝完马上吃一瓣甜甜的大橘子。'},
     {scene:sceneSVG('day',[{k:'bear',x:14,y:46,w:80},{k:'jar',x:118,y:52,w:66},{k:'peach',x:206,y:56,w:62}]), text:'小熊闭上眼，端起碗，咕咚咕咚，一口喝到底。舌头马上伸出去找橘子。'},
     {scene:sceneSVG('day',[{k:'bear',x:12,y:48,w:80},{k:'peach',x:118,y:54,w:66},{k:'star',x:204,y:8,w:56}]), text:'橘子甜甜的，汁水一直甜到心里。小熊舔舔嘴唇说，原来没有想象中那么苦。'},
     {scene:sceneSVG('day',[{k:'bear',x:14,y:48,w:80},{k:'brick',x:118,y:62,w:60},{k:'sun',x:200,y:4,w:66}]), text:'过了两天，小熊又能玩积木了。它把小碗洗干净，摆回柜子，说了声谢谢。'}],
   quiz:{prompt:'是谁给小熊端药来？', opts:[{key:'bear', correct:true, label:'熊奶奶', svg:ART.bear()},{key:'cat', correct:false, label:'小猫', svg:ART.cat()},{key:'dog', correct:false, label:'小狗', svg:ART.dog()}]},
   quiz2:{prompt:'小熊喝完药觉得怎样？', opts:[{key:'peach', correct:true, label:'没有很苦', svg:ART.peach()},{key:'water', correct:false, label:'更难看', svg:ART.water()},{key:'bone', correct:false, label:'更难受', svg:ART.bone()}]}},
  {id:'seed', title:'小小的一颗籽', cover:'rabbit',
   pages:[
     {scene:sceneSVG('day',[{k:'rabbit',x:14,y:48,w:82},{k:'grass',x:118,y:60,w:62},{k:'grains',x:206,y:62,w:56}]), text:'小白兔捡到一颗小小的种子，黑黑的，硬硬的，像一粒小沙子。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:14,y:48,w:80},{k:'grass',x:118,y:56,w:66},{k:'grains',x:208,y:62,w:54}]), text:'它在花盆里挖了一个小坑，把种子放进去，再盖上土，用爪子轻轻拍平。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:12,y:48,w:80},{k:'water',x:118,y:42,w:72},{k:'grass',x:204,y:60,w:64}]), text:'每天早上一杯水，慢慢浇下去。土变成深色，闻起来有一点点香。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:14,y:48,w:80},{k:'grass',x:118,y:58,w:64},{k:'sun',x:204,y:4,w:62}]), text:'一天，两天，三天，土里什么也没有。小白兔趴着看：种子是不是睡着了？'},
     {scene:sceneSVG('day',[{k:'rabbit',x:12,y:46,w:78},{k:'bear',x:114,y:44,w:80},{k:'grass',x:206,y:60,w:64}]), text:'熊奶奶说：别着急，种子在土底下悄悄长根呢。你看不见，不代表没有长。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:14,y:48,w:80},{k:'grass',x:118,y:56,w:64},{k:'grains',x:206,y:62,w:56}]), text:'第四天早上，土裂开一条小缝，两片小小的绿叶钻出来，嫩得发亮。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:14,y:48,w:80},{k:'grass',x:118,y:58,w:62},{k:'sun',x:204,y:4,w:60}]), text:'叶子越长越高，中间冒出一个小小的花苞，包得紧紧的，像一个小拳头。'},
     {scene:sceneSVG('day',[{k:'flower',x:12,y:36,w:84},{k:'rabbit',x:118,y:48,w:78},{k:'sun',x:206,y:4,w:62}]), text:'后来花开了，是橘色的小花，风一吹就点头。小白兔每天跟它说一句话。'}],
   quiz:{prompt:'小白兔把种子放在哪里？', opts:[{key:'grass', correct:true, label:'花盆里', svg:ART.grass()},{key:'jar', correct:false, label:'小碗里', svg:ART.jar()},{key:'bed', correct:false, label:'枕头下', svg:ART.bed()}]},
   quiz2:{prompt:'三天没发芽为什么别急？', opts:[{key:'grass', correct:true, label:'土里长根', svg:ART.grass()},{key:'moon', correct:false, label:'它在睡觉', svg:ART.moon()},{key:'wind', correct:false, label:'种子坏了', svg:ART.wind()}]}},
  {id:'blockfight', title:'积木和好了', cover:'cat',
   pages:[
     {scene:sceneSVG('day',[{k:'cat',x:12,y:46,w:82},{k:'dog',x:116,y:48,w:80},{k:'brick',x:208,y:60,w:62}]), text:'小猫和小狗一起搭城堡。一块红，一块蓝，垒得比自己的耳朵还高。'},
     {scene:sceneSVG('day',[{k:'dog',x:12,y:46,w:82},{k:'brick',x:118,y:52,w:70},{k:'cat',x:202,y:48,w:76}]), text:'小狗伸手去拿最后一块，胳膊一撞，哗啦，城堡塌了一半。'},
     {scene:sceneSVG('day',[{k:'cat',x:12,y:46,w:82},{k:'dog',x:118,y:48,w:78},{k:'mouth',x:206,y:58,w:62}]), text:'小猫气得胡子都翘起来：我再也不跟你玩了！小狗低着头，爪子抠地板。'},
     {scene:sceneSVG('day',[{k:'cat',x:12,y:48,w:78},{k:'brick',x:114,y:52,w:60},{k:'dog',x:200,y:50,w:76}]), text:'两个小伙伴背对背，谁也不说话。屋里安静得能听见挂钟滴答滴答。'},
     {scene:sceneSVG('day',[{k:'dog',x:12,y:48,w:80},{k:'brick',x:118,y:58,w:62},{k:'cat',x:204,y:48,w:74}]), text:'小狗把塌下来的积木一块一块摆好，回头小声说：我们重新搭，搭个大城门。'},
     {scene:sceneSVG('day',[{k:'cat',x:12,y:48,w:78},{k:'dog',x:114,y:50,w:76},{k:'brick',x:208,y:58,w:60}]), text:'小猫的胡子慢慢放下来。它接过一块蓝积木，轻轻放在最上面。'},
     {scene:sceneSVG('day',[{k:'cat',x:10,y:46,w:78},{k:'dog',x:110,y:48,w:76},{k:'brick',x:200,y:56,w:66}]), text:'新城堡比原来的还高。两个好朋友说：塌了不要紧，再搭一次就好。'}],
   quiz:{prompt:'城堡为什么塌了？', opts:[{key:'dog', correct:true, label:'被撞倒', svg:ART.dog()},{key:'cat', correct:false, label:'风吹走', svg:ART.cat()},{key:'rain', correct:false, label:'下雨了', svg:ART.rain()}]},
   quiz2:{prompt:'吵架以后它们做了什么？', opts:[{key:'brick', correct:true, label:'重新搭', svg:ART.brick()},{key:'wind', correct:false, label:'各玩各的', svg:ART.wind()},{key:'water', correct:false, label:'打一架', svg:ART.water()}]}},
  {id:'bigbasket', title:'帮妈妈搬萝卜', cover:'rabbit',
   pages:[
     {scene:sceneSVG('day',[{k:'rabbit',x:12,y:48,w:80},{k:'house',x:118,y:16,w:96},{k:'carrot',x:218,y:58,w:52}]), text:'院子里拔了一筐萝卜。兔妈妈手上全是东西，小白兔跑过来：我来搬！'},
     {scene:sceneSVG('day',[{k:'rabbit',x:14,y:46,w:84},{k:'carrot',x:120,y:58,w:64},{k:'grass',x:206,y:64,w:60}]), text:'筐比它的肚子还宽。小白兔两只手抱住，走了三步，晃了一下。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:12,y:46,w:82},{k:'carrot',x:118,y:58,w:62},{k:'ant',x:202,y:64,w:56}]), text:'小蚂蚁看见了，喊：我来给你擦汗，你走慢一点，不要着急。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:12,y:48,w:80},{k:'tree',x:116,y:10,w:92},{k:'carrot',x:214,y:58,w:62}]), text:'走到歪歪树旁边，筐底卡住了一根小树枝。小白兔蹲下来，轻轻抽掉树枝。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:14,y:46,w:82},{k:'carrot',x:120,y:58,w:62},{k:'sun',x:206,y:4,w:62}]), text:'一步，一步，一步。耳朵上的汗滴下来，筐终于搬到了兔妈妈身边。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:12,y:48,w:78},{k:'carrot',x:118,y:58,w:62},{k:'grass',x:206,y:62,w:60}]), text:'兔妈妈把萝卜一个一个拿出来，笑着说：我的小白兔真有力气。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:14,y:48,w:80},{k:'carrot',x:120,y:58,w:60},{k:'heart',x:204,y:8,w:58}]), text:'晚上小白兔的胳膊有点酸，可是心里甜甜的。帮大人拿东西，明天还要帮。'}],
   quiz:{prompt:'小白兔帮妈妈搬什么？', opts:[{key:'carrot', correct:true, label:'一筐萝卜', svg:ART.carrot()},{key:'brick', correct:false, label:'一筐积木', svg:ART.brick()},{key:'peach', correct:false, label:'一筐桃子', svg:ART.peach()}]},
   quiz2:{prompt:'筐在路上为什么停了？', opts:[{key:'tree', correct:true, label:'树枝卡住', svg:ART.tree()},{key:'water', correct:false, label:'下雨了', svg:ART.water()},{key:'ant', correct:false, label:'蚂蚁挡路', svg:ART.ant()}]}},
  {id:'maze', title:'草丛迷宫', cover:'mouse',
   pages:[
     {scene:sceneSVG('day',[{k:'mouse',x:14,y:54,w:74},{k:'grass',x:114,y:46,w:74},{k:'hills',x:204,y:46,w:76}]), text:'草地上有一大片高高的草丛，左一条右一条，像一只大大的迷宫。'},
     {scene:sceneSVG('day',[{k:'mouse',x:14,y:54,w:74},{k:'honey',x:116,y:40,w:76},{k:'grass',x:204,y:50,w:70}]), text:'小老鼠听说蜂蜜罐藏在迷宫中间。它摸摸自己的胡须，决定走进去。'},
     {scene:sceneSVG('day',[{k:'mouse',x:14,y:56,w:72},{k:'grass',x:112,y:48,w:76},{k:'tree',x:204,y:44,w:78}]), text:'第一条路走到头，是死路。小老鼠转身再走第二条，哎，还是不通。'},
     {scene:sceneSVG('day',[{k:'mouse',x:16,y:54,w:74},{k:'grass',x:116,y:46,w:74},{k:'eye',x:206,y:58,w:62}]), text:'它有点想哭，可是它告诉自己：别急，先站高一点，看看路在哪里。'},
     {scene:sceneSVG('day',[{k:'hills',x:12,y:10,w:96},{k:'mouse',x:114,y:52,w:74},{k:'grass',x:200,y:54,w:70}]), text:'爬上小土坡一看，原来有一条路是通的，弯弯曲曲往右边去。'},
     {scene:sceneSVG('day',[{k:'mouse',x:14,y:54,w:72},{k:'grass',x:112,y:48,w:74},{k:'honey',x:202,y:52,w:72}]), text:'走呀走，拐了三个弯，草丛一下子打开了，蜂蜜罐就摆在太阳下面。'},
     {scene:sceneSVG('day',[{k:'mouse',x:12,y:52,w:74},{k:'honey',x:118,y:44,w:74},{k:'ant',x:206,y:60,w:64}]), text:'小老鼠把蜂蜜分给小蚂蚁，一起顺着原来的路回家。它现在认得每一个弯了。'}],
   quiz:{prompt:'小老鼠在迷宫里找什么？', opts:[{key:'honey', correct:true, label:'蜂蜜罐', svg:ART.honey()},{key:'bone', correct:false, label:'骨头', svg:ART.bone()},{key:'peach', correct:false, label:'大桃子', svg:ART.peach()}]},
   quiz2:{prompt:'走不通的时候它怎么做？', opts:[{key:'hills', correct:true, label:'站高看看', svg:ART.hills()},{key:'wind', correct:false, label:'乱跑', svg:ART.wind()},{key:'cloud', correct:false, label:'哭一场', svg:ART.cloud()}]}},
  {id:'starnum', title:'数星星数到几', cover:'cat',
   pages:[
     {scene:sceneSVG('night',[{k:'cat',x:14,y:50,w:82},{k:'moon',x:118,y:6,w:60},{k:'star',x:206,y:12,w:54}]), text:'晚饭后，小猫躺在院子里的小垫子上。天上一颗星星，两颗星星。'},
     {scene:sceneSVG('night',[{k:'cat',x:14,y:50,w:80},{k:'star',x:118,y:6,w:54},{k:'star',x:200,y:16,w:52}]), text:'三颗，四颗，五颗。星星实在太多了，小猫数到八就忘了数到几。'},
     {scene:sceneSVG('night',[{k:'cat',x:14,y:48,w:80},{k:'moon',x:118,y:4,w:62},{k:'star',x:206,y:14,w:52}]), text:'月亮笑它：你可以用爪子指着一颗一颗数呀，指一颗，数一颗。'},
     {scene:sceneSVG('night',[{k:'cat',x:14,y:48,w:82},{k:'hand',x:118,y:56,w:62},{k:'star',x:206,y:8,w:56}]), text:'小猫举起小爪子，指一颗，数一颗：一、二、三！爪子在天上慢慢走。'},
     {scene:sceneSVG('night',[{k:'cat',x:14,y:50,w:80},{k:'hand',x:118,y:58,w:60},{k:'star',x:204,y:6,w:58}]), text:'从三数到十，一二三四五六七八九十。小猫喘了一口气，爪子都酸了。'},
     {scene:sceneSVG('night',[{k:'cat',x:14,y:48,w:80},{k:'cloud',x:118,y:6,w:66},{k:'moon',x:206,y:14,w:58}]), text:'一朵云飘过来，遮住了几颗星星。小猫急了：哎呀，我的星星藏起来了。'},
     {scene:sceneSVG('night',[{k:'cat',x:14,y:48,w:82},{k:'star',x:120,y:6,w:56},{k:'moon',x:208,y:12,w:56}]), text:'云走掉了，星星又一颗一颗露出来。小猫从头再数，数到二十才打呵欠。'}],
   quiz:{prompt:'小猫在数什么东西？', opts:[{key:'star', correct:true, label:'星星', svg:ART.star()},{key:'duck', correct:false, label:'小鸭', svg:ART.duck()},{key:'fish', correct:false, label:'小鱼', svg:ART.fish()}]},
   quiz2:{prompt:'看不见星星时怎么办？', opts:[{key:'note', correct:true, label:'从头再数', svg:ART.note()},{key:'cloud', correct:false, label:'哭着找', svg:ART.cloud()},{key:'bed', correct:false, label:'回家睡', svg:ART.bed()}]}},
  {id:'skills', title:'尾巴的本领', cover:'monkey',
   pages:[
     {scene:sceneSVG('day',[{k:'monkey',x:14,y:48,w:80},{k:'bird',x:118,y:10,w:62},{k:'fish',x:206,y:58,w:66}]), text:'小猴子、小鸟、小鱼在河边比本领。三个都说自己的尾巴最厉害。'},
     {scene:sceneSVG('day',[{k:'monkey',x:12,y:46,w:84},{k:'tree',x:118,y:10,w:92}]), text:'小猴子把长尾巴往树枝上一勾，倒挂下来，荡了一个大秋千。'},
     {scene:sceneSVG('day',[{k:'bird',x:14,y:20,w:70},{k:'wind',x:112,y:50,w:74},{k:'hills',x:200,y:26,w:76}]), text:'小鸟抖抖尾巴，尾巴像一把小扇子，一扇就往左拐，一扇就往右拐。'},
     {scene:sceneSVG('water',[{k:'fish',x:14,y:40,w:84},{k:'water',x:120,y:40,w:74},{k:'grass',x:206,y:60,w:62}]), text:'小鱼摆摆尾巴，扑通一声钻进水里，只留下一圈圈水纹，游得真快。'},
     {scene:sceneSVG('day',[{k:'monkey',x:12,y:46,w:78},{k:'bird',x:112,y:10,w:60},{k:'fish',x:196,y:58,w:68}]), text:'比了半天，谁也服不了谁。三个小伙伴坐在石头上，谁也不说话。'},
     {scene:sceneSVG('day',[{k:'duck',x:14,y:54,w:76},{k:'grass',x:112,y:48,w:72},{k:'water',x:200,y:56,w:70}]), text:'这时候，一只小鸭子踩进水草，脚被缠住了，站在浅水里走不动。'},
     {scene:sceneSVG('water',[{k:'monkey',x:12,y:40,w:78},{k:'duck',x:112,y:54,w:70},{k:'bird',x:200,y:10,w:62}]), text:'小猴子用尾巴勾开芦苇，小鸟啄断水草，小鱼在旁边顶住小鸭。'},
     {scene:sceneSVG('day',[{k:'monkey',x:12,y:46,w:78},{k:'duck',x:112,y:54,w:70},{k:'bird',x:198,y:10,w:62}]), text:'小鸭游出来了，三个好朋友都笑了。原来大家的尾巴不一样，各有各的本领。'}],
   quiz:{prompt:'谁的尾巴能倒挂起来？', opts:[{key:'monkey', correct:true, label:'小猴子', svg:ART.monkey()},{key:'bird', correct:false, label:'小鸟', svg:ART.bird()},{key:'fish', correct:false, label:'小鱼', svg:ART.fish()}]},
   quiz2:{prompt:'为什么三个一起救小鸭？', opts:[{key:'heart', correct:true, label:'各有本领', svg:ART.heart()},{key:'water', correct:false, label:'水太深', svg:ART.water()},{key:'grass', correct:false, label:'草太多', svg:ART.grass()}]}},
  {id:'pushcart', title:'帮山羊爷爷推车', cover:'goat',
   pages:[
     {scene:sceneSVG('day',[{k:'goat',x:14,y:46,w:78},{k:'hills',x:116,y:16,w:92},{k:'grass',x:214,y:60,w:62}]), text:'山羊爷爷的小车装满了青草，走到半路，坡太高，怎么也推不动。'},
     {scene:sceneSVG('day',[{k:'dog',x:12,y:48,w:82},{k:'goat',x:116,y:46,w:78},{k:'grass',x:206,y:62,w:60}]), text:'小狗正好路过，跑过来：爷爷，我在后面推，你在前面拉，好不好？'},
     {scene:sceneSVG('day',[{k:'goat',x:12,y:44,w:80},{k:'dog',x:116,y:48,w:76},{k:'hills',x:204,y:42,w:80}]), text:'两个一起用力，车轮转了一圈，又转了一圈。吱呀，吱呀，上坡了。'},
     {scene:sceneSVG('day',[{k:'duck',x:14,y:54,w:74},{k:'dog',x:114,y:48,w:76},{k:'goat',x:200,y:46,w:78}]), text:'小鸭看见，也把小翅膀贴在车尾。三个一起推，车走得更稳了。'},
     {scene:sceneSVG('day',[{k:'goat',x:12,y:44,w:78},{k:'dog',x:112,y:48,w:76},{k:'duck',x:200,y:54,w:74}]), text:'上坡路有点滑，小狗的脚往后退。山羊爷爷喊：一、二、三，一起使劲！'},
     {scene:sceneSVG('day',[{k:'hills',x:12,y:10,w:100},{k:'goat',x:118,y:46,w:78},{k:'dog',x:204,y:50,w:72}]), text:'呼！小车爬上了坡顶，停在平地上。三个一起坐下来，喘气，然后笑了。'},
     {scene:sceneSVG('day',[{k:'goat',x:12,y:46,w:78},{k:'dog',x:114,y:50,w:74},{k:'grass',x:206,y:60,w:64}]), text:'山羊爷爷从车里挑出一大把青草，送给两个小帮手。叶子又嫩又香。'}],
   quiz:{prompt:'小车上装的是什么？', opts:[{key:'grass', correct:true, label:'青草', svg:ART.grass()},{key:'corn', correct:false, label:'玉米', svg:ART.corn()},{key:'brick', correct:false, label:'石头', svg:ART.brick()}]},
   quiz2:{prompt:'小车为什么上了坡？', opts:[{key:'heart', correct:true, label:'一起用力', svg:ART.heart()},{key:'wind', correct:false, label:'风吹的', svg:ART.wind()},{key:'sun', correct:false, label:'太阳晒的', svg:ART.sun()}]}},
  {id:'snowwhite', title:'白雪公主', cover:'princess',
   pages:[
     {scene:sceneSVG('day',[{k:'tree',x:14,y:52,w:70},{k:'castle',x:104,y:32,w:90},{k:'snow',x:214,y:96,w:56}]), text:'冬天，王后坐在窗边缝衣服。针扎破了手指，一滴血落在白雪上，她许愿想要一个皮肤白、嘴唇红的孩子。'},
     {scene:sceneSVG('day',[{k:'princess',x:24,y:42,w:80},{k:'woman',x:122,y:42,w:80}]), text:'小公主出生了，皮肤像雪一样白，大家叫她白雪公主。可王后病逝了，国王又娶了一位新王后。'},
     {scene:sceneSVG('night',[{k:'queen',x:26,y:52,w:80},{k:'mirror',x:172,y:42,w:90}]), text:'新王后有一面魔镜，每天都要问：谁是世界上最美的人？魔镜说：白雪公主最美。'},
     {scene:sceneSVG('day',[{k:'hunter',x:16,y:42,w:80},{k:'princess',x:116,y:42,w:80},{k:'tree',x:212,y:52,w:70}]), text:'王后嫉妒得发疯，叫猎人不许留情。猎人把白雪公主带到森林，却悄悄放她走：快跑，别再回来。'},
     {scene:sceneSVG('day',[{k:'princess',x:30,y:42,w:80},{k:'tree',x:120,y:52,w:70},{k:'woodhouse',x:206,y:52,w:70}]), text:'白雪公主在森林里跑了一天，看见一间小木屋。屋里有七张小床，她累得躺下就睡着了。'},
     {scene:sceneSVG('day',[{k:'dwarf',x:14,y:58,w:64},{k:'dwarf',x:84,y:58,w:64},{k:'princess',x:154,y:58,w:64},{k:'woodhouse',x:224,y:52,w:70}]), text:'七个小矮人回家，发现床上睡着一位小姑娘。听她说完，他们说：留下吧，我们一起保护你。'},
     {scene:sceneSVG('day',[{k:'queen',x:22,y:42,w:80},{k:'princess',x:126,y:42,w:80},{k:'apple',x:230,y:92,w:40}]), text:'魔镜又说话了：白雪公主还活着，就躲在小矮人家里。王后扮成卖苹果的老婆婆，来到门前。'},
     {scene:sceneSVG('night',[{k:'apple',x:16,y:102,w:40},{k:'princess',x:86,y:52,w:80},{k:'dwarf',x:190,y:52,w:80}]), text:'白雪公主咬了一口红苹果，就倒下了。小矮人怎么叫，她都不醒，只能把她放进水晶棺。'},
     {scene:sceneSVG('day',[{k:'prince',x:18,y:52,w:70},{k:'princess',x:100,y:52,w:70},{k:'dwarf',x:184,y:52,w:70}]), text:'小矮人天天守着水晶棺。有一天，一位王子路过，看见白雪公主，轻轻唤她的名字。'},
     {scene:sceneSVG('day',[{k:'prince',x:16,y:52,w:70},{k:'princess',x:98,y:52,w:70},{k:'castle',x:186,y:32,w:90},{k:'heart',x:140,y:4,w:36}]), text:'苹果渣从她喉咙里滑出来，白雪公主睁开了眼睛。王子和她回到城堡，从此快乐地生活。'}],
   quiz:{prompt:'最后是谁唤醒了白雪公主？', opts:[{key:'prince', correct:true, label:'王子', svg:ART.prince()},{key:'hunter', correct:false, label:'猎人', svg:ART.hunter()}]},
   quiz2:{prompt:'白雪公主为什么会倒下？', opts:[{key:'apple', correct:true, label:'吃了毒苹果', svg:ART.apple()},{key:'bed', correct:false, label:'太困睡着了', svg:ART.bed()}]}},
  {id:'cinderella', title:'灰姑娘', cover:'cinderella',
   pages:[
     {scene:sceneSVG('day',[{k:'maid',x:22,y:42,w:80},{k:'woman',x:118,y:42,w:80},{k:'house',x:206,y:52,w:70}]), text:'从前有个小姑娘，妈妈去世了，爸爸娶了新妈妈。新妈妈还带来两个姐姐，让她睡在厨房的灰堆旁。'},
     {scene:sceneSVG('day',[{k:'maid',x:22,y:42,w:80},{k:'woman',x:112,y:42,w:80},{k:'house',x:210,y:52,w:70}]), text:'大家叫她灰姑娘。她每天洗衣、扫地、做饭，两个姐姐却打扮得漂漂亮亮，去王宫参加舞会。'},
     {scene:sceneSVG('day',[{k:'fairy',x:22,y:42,w:80},{k:'maid',x:122,y:42,w:80},{k:'pumpkin',x:220,y:92,w:50}]), text:'灰姑娘也想去，可她没有漂亮的裙子。她坐在院子里哭，忽然一位仙女出现在她面前。'},
     {scene:sceneSVG('night',[{k:'fairy',x:14,y:52,w:80},{k:'carriage',x:112,y:52,w:80},{k:'cinderella',x:204,y:52,w:80},{k:'mouse',x:60,y:118,w:26}]), text:'仙女用南瓜变出马车，又让两只小老鼠拉起车，把她的旧衣服变成闪光的裙子。记住，十二点前一定要回来。'},
     {scene:sceneSVG('night',[{k:'prince',x:22,y:52,w:70},{k:'cinderella',x:104,y:52,w:70},{k:'castle',x:186,y:42,w:90}]), text:'王宫里灯火通明。王子一眼就看见了灰姑娘，请她跳舞。她跳得又轻又美，像踩在云朵上。'},
     {scene:sceneSVG('night',[{k:'cinderella',x:30,y:52,w:70},{k:'slipper',x:112,y:94,w:44},{k:'castle',x:196,y:42,w:90}]), text:'钟敲了十二下，灰姑娘急忙往外跑。跑下台阶时，一只水晶鞋掉了，她顾不上捡，钻进马车就走了。'},
     {scene:sceneSVG('day',[{k:'prince',x:20,y:42,w:80},{k:'slipper',x:122,y:84,w:40},{k:'castle',x:196,y:32,w:90}]), text:'王子捡起水晶鞋，发誓要找到鞋的主人。他走遍全城，请姑娘们一个一个来试穿。'},
     {scene:sceneSVG('day',[{k:'prince',x:14,y:42,w:80},{k:'slipper',x:100,y:84,w:40},{k:'maid',x:150,y:42,w:80},{k:'woman',x:236,y:62,w:60}]), text:'两个姐姐抢着试，脚怎么也塞不进去。王子来到灰姑娘家，她把脚轻轻一伸，正好合适。'},
     {scene:sceneSVG('day',[{k:'fairy',x:14,y:42,w:80},{k:'cinderella',x:106,y:42,w:80},{k:'carriage',x:196,y:42,w:80}]), text:'王子认出了她。仙女再次出现，把南瓜变成马车，把灰姑娘打扮成最美的样子。'},
     {scene:sceneSVG('day',[{k:'prince',x:16,y:52,w:70},{k:'cinderella',x:98,y:52,w:70},{k:'castle',x:186,y:32,w:90},{k:'heart',x:140,y:4,w:36}]), text:'他们回到王宫，从此幸福地生活。灰姑娘也常回去看两个姐姐，劝她们对别人好一点。'}],
   quiz:{prompt:'灰姑娘必须在几点前回家？', opts:[{key:'moon', correct:true, label:'十二点', svg:ART.moon()},{key:'sun', correct:false, label:'天亮以前', svg:ART.sun()}]},
   quiz2:{prompt:'王子靠什么找到灰姑娘？', opts:[{key:'slipper', correct:true, label:'水晶鞋', svg:ART.slipper()},{key:'pumpkin', correct:false, label:'大南瓜', svg:ART.pumpkin()}]}},
  {id:'redhood', title:'小红帽', cover:'redhood',
   pages:[
     {scene:sceneSVG('day',[{k:'redhood',x:24,y:42,w:80},{k:'tree',x:118,y:52,w:70},{k:'house',x:206,y:52,w:70}]), text:'小红帽住在村子边上。妈妈给她做了一顶红帽子，她天天戴着，大家都叫她小红帽。'},
     {scene:sceneSVG('day',[{k:'redhood',x:24,y:42,w:80},{k:'basket',x:128,y:92,w:40},{k:'tree',x:200,y:52,w:70}]), text:'一天，妈妈说：外婆病了，把这篮点心送过去。走大路，别和陌生人说话。'},
     {scene:sceneSVG('day',[{k:'wolf',x:22,y:42,w:80},{k:'redhood',x:130,y:42,w:80},{k:'tree',x:232,y:52,w:60}]), text:'小红帽走进森林，遇见一只大灰狼。狼笑眯眯地问：小姑娘，你这么早，是要去哪儿呀？'},
     {scene:sceneSVG('day',[{k:'wolf',x:16,y:42,w:80},{k:'redhood',x:114,y:42,w:80},{k:'woodhouse',x:208,y:52,w:70}]), text:'小红帽忘了妈妈的话，把外婆家的地址说了出来。狼先跑一步，朝外婆家去了。'},
     {scene:sceneSVG('night',[{k:'wolf',x:20,y:52,w:80},{k:'grandma',x:120,y:52,w:80},{k:'bed',x:216,y:62,w:70}]), text:'狼敲开门，一口吞下了外婆，然后穿上她的衣服，戴上她的帽子，躺进被窝里等着。'},
     {scene:sceneSVG('day',[{k:'redhood',x:22,y:42,w:80},{k:'bed',x:122,y:52,w:70},{k:'wolf',x:206,y:42,w:80}]), text:'小红帽到了，觉得外婆今天怪怪的。外婆，你的耳朵怎么这么大？狼说：好听得清你说话呀。'},
     {scene:sceneSVG('day',[{k:'wolf',x:16,y:42,w:80},{k:'redhood',x:126,y:42,w:80},{k:'bed',x:214,y:52,w:70}]), text:'外婆，你的嘴巴怎么这么大？狼一下子跳起来：好让我一口吃掉你！小红帽吓得大叫。'},
     {scene:sceneSVG('day',[{k:'hunter',x:12,y:42,w:80},{k:'wolf',x:104,y:42,w:80},{k:'redhood',x:196,y:42,w:80}]), text:'一个猎人正好路过，冲进屋里，把大灰狼赶跑了。小红帽躲在他身后，心还在怦怦跳。'},
     {scene:sceneSVG('day',[{k:'hunter',x:12,y:42,w:80},{k:'grandma',x:104,y:42,w:80},{k:'redhood',x:196,y:42,w:80}]), text:'猎人剪开狼的肚子，外婆从里面出来了。小红帽抱着外婆，眼泪都笑出来了。'},
     {scene:sceneSVG('day',[{k:'redhood',x:16,y:42,w:80},{k:'grandma',x:110,y:42,w:80},{k:'tree',x:206,y:52,w:70},{k:'heart',x:74,y:4,w:36}]), text:'从那以后，小红帽记住了：陌生人的话不能信，走路要走大路。她每个星期都去看外婆。'}],
   quiz:{prompt:'谁救了小红帽和外婆？', opts:[{key:'hunter', correct:true, label:'猎人', svg:ART.hunter()},{key:'prince', correct:false, label:'王子', svg:ART.prince()}]},
   quiz2:{prompt:'小红帽做错了什么？', opts:[{key:'wolf', correct:true, label:'把地址告诉狼', svg:ART.wolf()},{key:'basket', correct:false, label:'忘了带篮子', svg:ART.basket()}]}},
  {id:'alibaba', title:'阿里巴巴和四十大盗', cover:'cave',
   pages:[
     {scene:sceneSVG('field',[{k:'person',x:22,y:24,w:80},{k:'cart',x:122,y:24,w:80},{k:'mountain',x:216,y:34,w:70}]), text:'很久以前，阿拉伯有个穷苦的樵夫，叫阿里巴巴。他每天赶着小毛驴上山砍柴，日子过得很清苦。'},
     {scene:sceneSVG('field',[{k:'bandit',x:20,y:24,w:80},{k:'bandit',x:108,y:24,w:70},{k:'cave',x:192,y:34,w:70}]), text:'一天，他躲在石头后面，看见四十个强盗来到山崖前。为首的喊：芝麻，开门！一块大石头缓缓移开。'},
     {scene:sceneSVG('field',[{k:'bandit',x:20,y:24,w:80},{k:'cave',x:118,y:34,w:70},{k:'chest',x:206,y:44,w:60}]), text:'强盗把抢来的金银搬进洞里，又喊：芝麻，关门！石门合上了，他们骑着马走远了。'},
     {scene:sceneSVG('night',[{k:'cave',x:176,y:42,w:90},{k:'chest',x:22,y:62,w:70},{k:'jar',x:108,y:62,w:70}]), text:'阿里巴巴学着喊：芝麻，开门！石门真的开了。洞里堆满了金币、宝石和绸缎，亮得睁不开眼。'},
     {scene:sceneSVG('day',[{k:'person',x:20,y:42,w:80},{k:'chest',x:130,y:72,w:50},{k:'jar',x:200,y:62,w:60}]), text:'他没有多拿，只装了一小袋金币就赶回家。他对哥哥说：这钱不能一个人花，要分给穷人。'},
     {scene:sceneSVG('night',[{k:'bandit',x:20,y:52,w:80},{k:'chest',x:116,y:62,w:70},{k:'cave',x:192,y:42,w:90}]), text:'哥哥贪心，赶着十头骡子进洞，装满一袋又一袋。可他太高兴，忘了关门的口令，被关在了洞里。'},
     {scene:sceneSVG('night',[{k:'jar',x:22,y:62,w:70},{k:'jar',x:100,y:62,w:70},{k:'jar',x:178,y:62,w:70},{k:'bandit',x:246,y:82,w:48}]), text:'强盗发现有人来过，顺着脚印找到阿里巴巴家。他们藏在油罐里，打算半夜动手。'},
     {scene:sceneSVG('night',[{k:'maid',x:22,y:52,w:80},{k:'jar',x:122,y:62,w:70},{k:'fire',x:206,y:62,w:70}]), text:'聪明的女仆发现了罐子里的动静。她烧开一锅油，悄悄倒进每个罐子，强盗再也不能动了。'},
     {scene:sceneSVG('night',[{k:'maid',x:16,y:52,w:80},{k:'bandit',x:108,y:52,w:80},{k:'person',x:200,y:52,w:80}]), text:'强盗头子来敲门，女仆早有准备。她和阿里巴巴一起，把剩下的强盗全都抓住了。'},
     {scene:sceneSVG('day',[{k:'person',x:14,y:42,w:80},{k:'chest',x:110,y:72,w:60},{k:'jar',x:188,y:62,w:60},{k:'heart',x:70,y:4,w:36}]), text:'阿里巴巴把洞里的财宝分给全村的穷人。大家不再挨饿，都说：善良的人，运气不会差。'}],
   quiz:{prompt:'打开山洞的口令是什么？', opts:[{key:'cave', correct:true, label:'芝麻开门', svg:ART.cave()},{key:'chest', correct:false, label:'金币开门', svg:ART.chest()}]},
   quiz2:{prompt:'谁发现了罐子里的强盗？', opts:[{key:'maid', correct:true, label:'女仆', svg:ART.maid()},{key:'person', correct:false, label:'哥哥', svg:ART.person()}]}},
  {id:'uglyduck', title:'丑小鸭', cover:'duck',
   pages:[
     {scene:sceneSVG('field',[{k:'duckMama',x:24,y:24,w:80},{k:'house',x:190,y:34,w:70},{k:'grass',x:120,y:44,w:60}]), text:'鸭妈妈蹲在窝里孵蛋。一只只小鸭子破壳而出，只有最后一个最大的蛋，还一点动静也没有。'},
     {scene:sceneSVG('field',[{k:'duck',x:20,y:44,w:60},{k:'duck',x:90,y:44,w:60},{k:'duck',x:160,y:24,w:80},{k:'grass',x:228,y:44,w:60}]), text:'过了好几天，大蛋裂开了，钻出来一只又大又灰的小鸭子。哥哥姐姐围着它，都觉得它好难看。'},
     {scene:sceneSVG('water',[{k:'duck',x:20,y:34,w:70},{k:'duck',x:110,y:44,w:60},{k:'duck',x:190,y:34,w:70},{k:'duck',x:236,y:44,w:60}]), text:'别的鸭子啄它、笑话它：你真丑，快走开！丑小鸭低着头躲到一边，难过得想哭。'},
     {scene:sceneSVG('field',[{k:'duck',x:40,y:24,w:80},{k:'house',x:160,y:34,w:70},{k:'grass',x:232,y:44,w:56}]), text:'丑小鸭离开了家。它走过田野，游过小河，没有谁肯收留它，也没有谁愿意和它做朋友。'},
     {scene:sceneSVG('water',[{k:'goose',x:40,y:24,w:80},{k:'goose',x:150,y:34,w:70},{k:'duck',x:230,y:44,w:60},{k:'cloud',x:120,y:2,w:60}]), text:'秋天到了，一群雪白的天鹅从头顶飞过。丑小鸭看得出了神：真美呀，我要是能像它们一样就好了。'},
     {scene:sceneSVG('water',[{k:'duck',x:60,y:44,w:60},{k:'person',x:170,y:24,w:80},{k:'snow',x:30,y:6,w:60},{k:'snow',x:210,y:10,w:50}]), text:'冬天来了，河面结了冰，丑小鸭又冷又饿。好心的农夫把它抱回家，喂它吃、帮它取暖。'},
     {scene:sceneSVG('water',[{k:'duck',x:80,y:24,w:80},{k:'sun',x:220,y:2,w:50},{k:'flower',x:40,y:44,w:56}]), text:'春天回来了。丑小鸭拍拍翅膀，忽然飞了起来，一直飞到熟悉的小湖边。'},
     {scene:sceneSVG('water',[{k:'goose',x:40,y:24,w:80},{k:'goose',x:160,y:34,w:70},{k:'duck',x:230,y:44,w:60},{k:'heart',x:120,y:4,w:36}]), text:'湖水里，它看见自己的影子：原来它已经变成一只美丽的白天鹅！大家都围着它，夸个不停。'}],
   quiz:{prompt:'丑小鸭长大以后变成了什么？', opts:[{key:'goose', correct:true, label:'白天鹅', svg:ART.goose()},{key:'crow', correct:false, label:'大乌鸦', svg:ART.crow()}]},
   quiz2:{prompt:'别的鸭子为什么笑话它？', opts:[{key:'duck', correct:true, label:'长得不一样', svg:ART.duck()},{key:'star', correct:false, label:'唱歌太好听', svg:ART.star()}]}},
  {id:'matchgirl', title:'卖火柴的小女孩', cover:'fire',
   pages:[
     {scene:sceneSVG('night',[{k:'person',x:60,y:52,w:80},{k:'snow',x:150,y:8,w:60},{k:'house',x:210,y:62,w:70}]), text:'除夕的晚上，天上下着大雪。街上有个小姑娘，光着脚在卖火柴，一盒也没有卖掉。'},
     {scene:sceneSVG('night',[{k:'person',x:70,y:52,w:80},{k:'snow',x:160,y:8,w:60},{k:'house',x:200,y:62,w:70}]), text:'她又冷又饿，缩在墙角。街上的窗户透出暖暖的光，还飘出烤鹅的香味。'},
     {scene:sceneSVG('night',[{k:'person',x:80,y:52,w:80},{k:'fire',x:180,y:62,w:60}]), text:'她擦亮一根火柴。火光里，好像有一炉暖烘烘的火，她伸出冻僵的小手去烤。'},
     {scene:sceneSVG('night',[{k:'person',x:80,y:52,w:80},{k:'bread',x:180,y:72,w:56},{k:'fire',x:30,y:70,w:50}]), text:'她又擦亮一根，火光里出现一桌丰盛的饭菜。她刚想伸手，火柴灭了，一切又不见了。'},
     {scene:sceneSVG('night',[{k:'person',x:60,y:52,w:80},{k:'tree',x:180,y:62,w:70},{k:'star',x:60,y:8,w:36},{k:'gift',x:230,y:16,w:40}]), text:'再擦一根，她看见一棵漂亮的圣诞树，树上挂满亮晶晶的小灯。她开心地笑了。'},
     {scene:sceneSVG('night',[{k:'grandma',x:60,y:52,w:80},{k:'person',x:170,y:52,w:80},{k:'fire',x:230,y:70,w:46}]), text:'最亮的火光里，慈祥的外婆出现了。小姑娘扑上去喊：外婆，别走，带带我！'},
     {scene:sceneSVG('night',[{k:'grandma',x:80,y:52,w:80},{k:'person',x:180,y:52,w:80},{k:'star',x:60,y:6,w:36}]), text:'她擦亮所有的火柴。外婆抱起她，两个人在又亮又暖的光里，越飞越高，越飞越远。'},
     {scene:sceneSVG('night',[{k:'grandma',x:70,y:52,w:80},{k:'person',x:180,y:52,w:80},{k:'sun',x:130,y:4,w:50},{k:'heart',x:120,y:20,w:36}]), text:'第二天，太阳升起来了。人们说，小女孩跟着外婆去了没有寒冷、没有饥饿的地方。'}],
   quiz:{prompt:'小女孩划亮火柴，看见了谁？', opts:[{key:'grandma', correct:true, label:'外婆', svg:ART.grandma()},{key:'queen', correct:false, label:'王后', svg:ART.queen()}]},
   quiz2:{prompt:'故事发生在哪个晚上？', opts:[{key:'snow', correct:true, label:'下雪的除夕', svg:ART.snow()},{key:'sun', correct:false, label:'大太阳的夏天', svg:ART.sun()}]}},
  {id:'newclothes', title:'皇帝的新装', cover:'mirror',
   pages:[
     {scene:sceneSVG('day',[{k:'prince',x:60,y:42,w:80},{k:'mirror',x:170,y:42,w:90}]), text:'从前有个皇帝，特别喜欢穿新衣服。他一天到晚换衣裳，别的什么事都不放在心上。'},
     {scene:sceneSVG('day',[{k:'bandit',x:50,y:42,w:80},{k:'bandit',x:160,y:42,w:80}]), text:'两个骗子说：我们织的布，只有聪明人看得见，笨蛋和失职的人什么也看不见。皇帝心动了。'},
     {scene:sceneSVG('day',[{k:'bandit',x:60,y:42,w:80},{k:'person',x:170,y:42,w:80}]), text:'骗子装模作样地织布，其实织布机上什么也没有。他们却催皇帝多给金线和好料子。'},
     {scene:sceneSVG('day',[{k:'person',x:60,y:42,w:80},{k:'prince',x:170,y:42,w:80},{k:'mirror',x:110,y:42,w:70}]), text:'大臣去看，什么也没看见，可又怕别人说自己是笨蛋，只好夸：多美的布呀！'},
     {scene:sceneSVG('day',[{k:'prince',x:60,y:42,w:80},{k:'bandit',x:170,y:42,w:80}]), text:'皇帝自己去看，也什么都没看见。他愣住了，却装出满意的样子，还赏了骗子。'},
     {scene:sceneSVG('day',[{k:'prince',x:70,y:42,w:80},{k:'person',x:180,y:42,w:80},{k:'flag',x:30,y:54,w:50}]), text:'大游行的日子，骗子装模作样给皇帝穿上“新衣”。皇帝就这么走到了大街上。'},
     {scene:sceneSVG('day',[{k:'person',x:40,y:42,w:80},{k:'person',x:140,y:42,w:80},{k:'mouth',x:230,y:60,w:60}]), text:'大人们都不敢说真话，只管夸衣服漂亮。只有一个小孩子喊出来：他什么衣服也没穿呀！'},
     {scene:sceneSVG('day',[{k:'person',x:60,y:42,w:80},{k:'prince',x:170,y:42,w:80},{k:'heart',x:120,y:4,w:36}]), text:'大家都笑了，皇帝这才明白自己上了当。做人要诚实，不能因为怕丢面子就说假话。'}],
   quiz:{prompt:'只有谁看出皇帝没穿衣服？', opts:[{key:'person', correct:true, label:'小孩子', svg:ART.person()},{key:'queen', correct:false, label:'王后', svg:ART.queen()}]},
   quiz2:{prompt:'这则故事教我们什么？', opts:[{key:'heart', correct:true, label:'要讲真话', svg:ART.heart()},{key:'gift', correct:false, label:'多收礼物', svg:ART.gift()}]}},
  {id:'frogprince', title:'青蛙王子', cover:'frog',
   pages:[
     {scene:sceneSVG('day',[{k:'princess',x:40,y:42,w:80},{k:'well',x:170,y:42,w:80},{k:'ball',x:110,y:92,w:40}]), text:'小公主在井边玩金球。她抛得太高，金球咕咚一声，掉进了井里。'},
     {scene:sceneSVG('water',[{k:'princess',x:40,y:24,w:80},{k:'frog',x:170,y:44,w:60},{k:'well',x:210,y:14,w:80}]), text:'公主急得直哭。一只青蛙浮上来说：别哭，我帮你捞上来，不过你要让我做你的朋友。'},
     {scene:sceneSVG('water',[{k:'frog',x:80,y:44,w:60},{k:'princess',x:180,y:24,w:80},{k:'ball',x:120,y:96,w:36}]), text:'公主随口答应了。青蛙扎进井里，把金球顶了上来。公主抱起金球就跑回了家。'},
     {scene:sceneSVG('day',[{k:'castle',x:40,y:32,w:90},{k:'frog',x:160,y:62,w:56},{k:'princess',x:220,y:42,w:80}]), text:'第二天，青蛙来敲王宫的门。公主不想开门，国王说：答应了别人的事，就要做到。'},
     {scene:sceneSVG('day',[{k:'princess',x:40,y:42,w:80},{k:'frog',x:150,y:62,w:56},{k:'bread',x:220,y:72,w:56}]), text:'青蛙和公主同桌吃饭，还用了她的小金盘子。公主觉得有点委屈，但还是照做了。'},
     {scene:sceneSVG('night',[{k:'bed',x:40,y:62,w:90},{k:'frog',x:150,y:82,w:50},{k:'princess',x:210,y:52,w:80},{k:'moon',x:120,y:8,w:50}]), text:'晚上，青蛙跳上枕头想睡觉。公主说：你太凉了。她轻轻把青蛙放到被子里。'},
     {scene:sceneSVG('night',[{k:'princess',x:70,y:52,w:80},{k:'frog',x:170,y:82,w:50},{k:'star',x:50,y:8,w:36}]), text:'第二天清晨，公主睁开眼，床边站着的不是青蛙，而是一位英俊的王子。'},
     {scene:sceneSVG('day',[{k:'princess',x:40,y:42,w:80},{k:'prince',x:150,y:42,w:80},{k:'castle',x:220,y:32,w:80},{k:'heart',x:110,y:4,w:36}]), text:'王子说，他被施了魔法，只有真心待他的朋友才能解开。后来，他们幸福地生活在城堡里。'}],
   quiz:{prompt:'青蛙是怎么变成王子的？', opts:[{key:'heart', correct:true, label:'有人真心待它', svg:ART.heart()},{key:'star', correct:false, label:'吃了金球', svg:ART.star()}]},
   quiz2:{prompt:'公主掉进井里的是什么？', opts:[{key:'ball', correct:true, label:'金球', svg:ART.ball()},{key:'jar', correct:false, label:'水罐', svg:ART.jar()}]}},
  {id:'wolflied', title:'狼来了', cover:'wolf',
   pages:[
     {scene:sceneSVG('field',[{k:'person',x:50,y:24,w:80},{k:'sheep',x:160,y:24,w:80},{k:'hills',x:230,y:34,w:70}]), text:'有个放羊的孩子，每天赶着羊群上山。他觉得日子太没意思了，总想找点乐子。'},
     {scene:sceneSVG('field',[{k:'person',x:60,y:24,w:80},{k:'sheep',x:170,y:24,w:80},{k:'grass',x:120,y:44,w:56}]), text:'他忽然朝山下大喊：狼来了，狼来了！大家快来呀！'},
     {scene:sceneSVG('field',[{k:'person',x:30,y:24,w:80},{k:'person',x:120,y:24,w:80},{k:'person',x:210,y:24,w:80}]), text:'山下的人们扛着锄头冲上山，却连狼的影子都没有。孩子哈哈大笑，大家摇摇头走了。'},
     {scene:sceneSVG('field',[{k:'person',x:60,y:24,w:80},{k:'sheep',x:160,y:24,w:80},{k:'hills',x:240,y:44,w:60}]), text:'过了几天，孩子又喊：狼来了！人们又跑上来，还是没有狼。'},
     {scene:sceneSVG('field',[{k:'wolf',x:60,y:24,w:80},{k:'sheep',x:160,y:24,w:80},{k:'person',x:210,y:24,w:80}]), text:'有一天，狼真的来了。它扑向羊群，孩子吓得大声喊：狼来了，狼来了！'},
     {scene:sceneSVG('field',[{k:'person',x:120,y:24,w:80},{k:'house',x:220,y:34,w:70}]), text:'可是山下的人想：这孩子又在骗人。没有一个人上山来。'},
     {scene:sceneSVG('field',[{k:'wolf',x:40,y:24,w:80},{k:'sheep',x:160,y:24,w:80},{k:'person',x:210,y:24,w:80}]), text:'狼咬伤了好几只羊。孩子哭喊着，追着狼跑，心里又后悔又害怕。'},
     {scene:sceneSVG('field',[{k:'person',x:80,y:24,w:80},{k:'sheep',x:190,y:24,w:80},{k:'heart',x:140,y:4,w:36}]), text:'从那以后，孩子再也不敢撒谎了。说真话，别人才会相信你。'}],
   quiz:{prompt:'孩子喊了几次狼来了？', opts:[{key:'sheep', correct:true, label:'喊了好几次', svg:ART.sheep()},{key:'wolf', correct:false, label:'只喊一次', svg:ART.wolf()}]},
   quiz2:{prompt:'为什么后来没人来帮忙？', opts:[{key:'person', correct:true, label:'总撒谎没人信', svg:ART.person()},{key:'hills', correct:false, label:'山太高上不来', svg:ART.hills()}]}},
  {id:'tadpole', title:'小蝌蚪找妈妈', cover:'frog',
   pages:[
     {scene:sceneSVG('water',[{k:'fish',x:60,y:44,w:56},{k:'fish',x:140,y:44,w:56},{k:'fish',x:220,y:44,w:56}]), text:'池塘里，一群小蝌蚪摇着尾巴游来游去。它们有大大的脑袋，黑黑的身子。'},
     {scene:sceneSVG('water',[{k:'duckMama',x:80,y:24,w:80},{k:'fish',x:200,y:44,w:56},{k:'fish',x:240,y:60,w:48}]), text:'小蝌蚪看见鸭妈妈带着小鸭，就游过去喊：妈妈，妈妈！鸭妈妈说：我不是你们的妈妈。'},
     {scene:sceneSVG('water',[{k:'fish',x:60,y:44,w:56},{k:'fish',x:140,y:44,w:56},{k:'fish',x:220,y:60,w:48},{k:'duckMama',x:230,y:24,w:70}]), text:'鸭妈妈告诉它们：你们的妈妈有两只大眼睛，嘴巴又宽又大。你们到前面去找找吧。'},
     {scene:sceneSVG('water',[{k:'fish',x:60,y:44,w:56},{k:'fish',x:150,y:60,w:48},{k:'fish',x:230,y:44,w:56}]), text:'小蝌蚪游啊游，看见一条大鱼，就喊：妈妈，妈妈！大鱼说：你们的妈妈有四条腿。'},
     {scene:sceneSVG('water',[{k:'turtle',x:90,y:24,w:80},{k:'fish',x:200,y:44,w:56},{k:'fish',x:240,y:60,w:48}]), text:'它们看见乌龟，又喊：妈妈！乌龟笑着说：你们的妈妈穿着绿衣裳，唱起歌来呱呱呱。'},
     {scene:sceneSVG('water',[{k:'frog',x:90,y:24,w:80},{k:'fish',x:210,y:44,w:56},{k:'fish',x:240,y:60,w:48}]), text:'游到荷叶旁，一只大眼睛、绿衣裳的青蛙跳出来。小蝌蚪围上去，小声地喊：妈妈！'},
     {scene:sceneSVG('water',[{k:'frog',x:80,y:24,w:80},{k:'fish',x:180,y:44,w:56},{k:'lotus',x:240,y:44,w:56}]), text:'青蛙妈妈说：好孩子，你们就是我！妈妈天天都想你们呢。小蝌蚪开心得直打转。'},
     {scene:sceneSVG('water',[{k:'frog',x:60,y:24,w:80},{k:'frog',x:150,y:34,w:70},{k:'lotus',x:230,y:44,w:56},{k:'heart',x:120,y:4,w:36}]), text:'后来，小蝌蚪长出了后腿，又长出前腿，尾巴慢慢不见了，变成了会唱歌的小青蛙。'}],
   quiz:{prompt:'小蝌蚪的妈妈是谁？', opts:[{key:'frog', correct:true, label:'青蛙', svg:ART.frog()},{key:'duckMama', correct:false, label:'鸭妈妈', svg:ART.duckMama()}]},
   quiz2:{prompt:'青蛙妈妈有什么本事？', opts:[{key:'mouth', correct:true, label:'呱呱地唱歌', svg:ART.mouth()},{key:'fish', correct:false, label:'在水底吐泡泡', svg:ART.fish()}]}},
  {id:'simaguang', title:'司马光砸缸', cover:'jar',
   pages:[
     {scene:sceneSVG('day',[{k:'person',x:40,y:42,w:80},{k:'person',x:150,y:42,w:80},{k:'tree',x:230,y:52,w:70}]), text:'古时候，有个聪明的孩子叫司马光。他和小伙伴们在院子里玩捉迷藏。'},
     {scene:sceneSVG('day',[{k:'jar',x:120,y:42,w:90},{k:'person',x:30,y:42,w:80},{k:'person',x:220,y:42,w:80}]), text:'院子里有一口大水缸，装满了水。一个孩子爬上去玩，脚下一滑，扑通掉了进去。'},
     {scene:sceneSVG('day',[{k:'jar',x:120,y:42,w:90},{k:'person',x:30,y:42,w:80},{k:'person',x:220,y:42,w:80}]), text:'水没过了他的头顶。他拼命扑腾，水花四溅，眼看就要沉下去了。'},
     {scene:sceneSVG('day',[{k:'person',x:40,y:42,w:80},{k:'person',x:150,y:42,w:80},{k:'jar',x:210,y:42,w:80}]), text:'别的孩子都吓哭了，有的跑去喊大人，有的呆呆站着不知道怎么办。'},
     {scene:sceneSVG('day',[{k:'person',x:60,y:42,w:80},{k:'stones',x:170,y:52,w:60},{k:'jar',x:230,y:42,w:70}]), text:'只有司马光不慌。他看见墙边有块大石头，飞快地搬起来，朝着水缸砸过去。'},
     {scene:sceneSVG('day',[{k:'jar',x:110,y:42,w:90},{k:'stones',x:210,y:52,w:60},{k:'person',x:40,y:42,w:80}]), text:'哗啦！水缸被砸出一个大洞，水哗哗地流了出来。'},
     {scene:sceneSVG('day',[{k:'person',x:40,y:42,w:80},{k:'jar',x:150,y:42,w:90},{k:'water',x:230,y:52,w:60}]), text:'掉进水缸的孩子顺着水流爬了出来。他呛了几口水，但总算得救了。'},
     {scene:sceneSVG('day',[{k:'person',x:40,y:42,w:80},{k:'person',x:140,y:42,w:80},{k:'heart',x:230,y:10,w:44}]), text:'大人们赶来，都夸司马光又聪明又勇敢。遇到危险，不慌不忙才能想出好办法。'}],
   quiz:{prompt:'司马光用什么砸破了水缸？', opts:[{key:'stones', correct:true, label:'大石头', svg:ART.stones()},{key:'bread', correct:false, label:'大面包', svg:ART.bread()}]},
   quiz2:{prompt:'孩子掉进了哪里？', opts:[{key:'jar', correct:true, label:'大水缸', svg:ART.jar()},{key:'well', correct:false, label:'水井', svg:ART.well()}]}},
  {id:'caochong', title:'曹冲称象', cover:'elephant',
   pages:[
     {scene:sceneSVG('day',[{k:'elephant',x:60,y:42,w:110},{k:'person',x:210,y:42,w:80}]), text:'古时候，有人送给曹操一头大象。这头大象又高又大，谁也没见过这么大的动物。'},
     {scene:sceneSVG('day',[{k:'elephant',x:60,y:42,w:110},{k:'person',x:210,y:42,w:80}]), text:'曹操问：这头大象有多重呀？大臣们你看看我，我看看你，谁也想不出办法。'},
     {scene:sceneSVG('day',[{k:'person',x:60,y:42,w:80},{k:'elephant',x:180,y:42,w:100}]), text:'有人说，得造一把能称大象的大秤；有人说，除非把大象切成一块一块来称。'},
     {scene:sceneSVG('water',[{k:'boat',x:60,y:24,w:90},{k:'elephant',x:170,y:24,w:90},{k:'person',x:30,y:24,w:70}]), text:'这时，曹操的小儿子曹冲说：把大象牵到船上，看船沉下去多少，在船边刻个记号。'},
     {scene:sceneSVG('water',[{k:'boat',x:60,y:24,w:90},{k:'elephant',x:180,y:24,w:90},{k:'person',x:30,y:24,w:70}]), text:'大象上了船，船往下沉。曹冲在船舷上，齐着水面刻下一道线。'},
     {scene:sceneSVG('water',[{k:'boat',x:60,y:24,w:90},{k:'stones',x:180,y:52,w:60},{k:'person',x:30,y:24,w:70}]), text:'再把大象牵上岸，往船里装石头，装一块就看看水。一直装到水面又齐着那道刻线。'},
     {scene:sceneSVG('water',[{k:'boat',x:80,y:24,w:90},{k:'stones',x:190,y:52,w:60},{k:'person',x:30,y:24,w:70}]), text:'石头都称一称，加起来就是大象的重量。大家听了，都佩服得直点头。'},
     {scene:sceneSVG('day',[{k:'elephant',x:40,y:42,w:100},{k:'person',x:160,y:42,w:80},{k:'star',x:230,y:10,w:44}]), text:'曹冲小小年纪，就懂得动脑筋解决问题。曹操高兴地说：好孩子，真聪明！'}],
   quiz:{prompt:'曹冲用什么代替大象来称？', opts:[{key:'stones', correct:true, label:'石头', svg:ART.stones()},{key:'grass', correct:false, label:'青草', svg:ART.grass()}]},
   quiz2:{prompt:'曹冲先把大象牵到哪里？', opts:[{key:'boat', correct:true, label:'船上', svg:ART.boat()},{key:'tree', correct:false, label:'树下', svg:ART.tree()}]}},
  {id:'kongrong', title:'孔融让梨', cover:'peach',
   pages:[
     {scene:sceneSVG('day',[{k:'person',x:50,y:42,w:80},{k:'person',x:150,y:42,w:80},{k:'house',x:230,y:52,w:70}]), text:'东汉时，有个叫孔融的孩子，家里兄弟好几个。他从小就懂得谦让。'},
     {scene:sceneSVG('day',[{k:'person',x:80,y:42,w:80},{k:'peach',x:190,y:62,w:60},{k:'peach',x:230,y:62,w:60}]), text:'一天，父亲端来一盘梨，让孩子们自己挑。梨有大有小，香喷喷的。'},
     {scene:sceneSVG('day',[{k:'person',x:50,y:42,w:80},{k:'person',x:160,y:42,w:80},{k:'peach',x:230,y:62,w:56}]), text:'孔融没有挑大的，只拿了一个最小的梨，安静地坐在一边。'},
     {scene:sceneSVG('day',[{k:'person',x:80,y:42,w:80},{k:'peach',x:180,y:62,w:56}]), text:'父亲觉得奇怪，就问他：那么多大梨，你为什么不拿大的呀？'},
     {scene:sceneSVG('day',[{k:'person',x:60,y:42,w:80},{k:'person',x:160,y:42,w:80},{k:'peach',x:230,y:62,w:56}]), text:'孔融说：我年纪小，应该吃小的，大的留给哥哥们。'},
     {scene:sceneSVG('day',[{k:'person',x:60,y:42,w:80},{k:'person',x:160,y:42,w:80}]), text:'父亲又问：那弟弟比你还小，他是不是更应该吃小的呀？'},
     {scene:sceneSVG('day',[{k:'person',x:60,y:42,w:80},{k:'person',x:170,y:42,w:80},{k:'peach',x:230,y:62,w:56}]), text:'孔融回答：弟弟比我小，我应该让着他，大的梨给弟弟吃。'},
     {scene:sceneSVG('day',[{k:'person',x:60,y:42,w:80},{k:'person',x:170,y:42,w:80},{k:'heart',x:120,y:4,w:36}]), text:'全家人都夸孔融懂事。谦让是美德，懂得为别人着想，大家都喜欢你。'}],
   quiz:{prompt:'孔融为什么拿最小的梨？', opts:[{key:'heart', correct:true, label:'让给哥哥弟弟', svg:ART.heart()},{key:'star', correct:false, label:'不喜欢吃梨', svg:ART.star()}]},
   quiz2:{prompt:'孔融把自己的梨让给了谁？', opts:[{key:'person', correct:true, label:'哥哥和弟弟', svg:ART.person()},{key:'cat', correct:false, label:'小猫和小狗', svg:ART.cat()}]}},
  {id:'threemonks', title:'三个和尚', cover:'person',
   pages:[
     {scene:sceneSVG('day',[{k:'person',x:60,y:42,w:80},{k:'well',x:170,y:42,w:80},{k:'house',x:230,y:52,w:70}]), text:'山上有座小庙，庙里有个小和尚。他每天下山挑水，把水缸装得满满的。'},
     {scene:sceneSVG('day',[{k:'person',x:40,y:42,w:80},{k:'person',x:150,y:42,w:80},{k:'house',x:230,y:52,w:70}]), text:'后来来了个瘦和尚，两个人一起抬水喝，一人抬一边，倒也公平。'},
     {scene:sceneSVG('day',[{k:'person',x:30,y:42,w:80},{k:'person',x:120,y:42,w:80},{k:'person',x:210,y:42,w:80}]), text:'又来了个胖和尚。人一多，谁也不想多出力，大家都想：为什么非要我去挑水？'},
     {scene:sceneSVG('day',[{k:'person',x:40,y:42,w:80},{k:'person',x:150,y:42,w:80},{k:'jar',x:230,y:42,w:70}]), text:'三个和尚你推我，我推你，谁也不肯下山。水缸里的水越来越少。'},
     {scene:sceneSVG('day',[{k:'person',x:60,y:42,w:80},{k:'person',x:170,y:42,w:80},{k:'jar',x:230,y:52,w:60}]), text:'没人挑水，大家渴得嗓子冒烟，连做饭的水都没有了。'},
     {scene:sceneSVG('night',[{k:'person',x:40,y:52,w:80},{k:'person',x:140,y:52,w:80},{k:'mouse',x:180,y:80,w:52},{k:'fire',x:230,y:72,w:60}]), text:'夜里，一只老鼠打翻了油灯，火苗蹿上房梁。庙里没有一滴水可以救火。'},
     {scene:sceneSVG('night',[{k:'person',x:40,y:52,w:80},{k:'person',x:140,y:52,w:80},{k:'person',x:210,y:52,w:80},{k:'jar',x:110,y:72,w:60}]), text:'三个和尚吓坏了，抢着水桶一起往山下跑，你一桶我一桶地挑水，才把大火扑灭。'},
     {scene:sceneSVG('day',[{k:'person',x:30,y:42,w:80},{k:'person',x:120,y:42,w:80},{k:'person',x:210,y:42,w:80},{k:'heart',x:150,y:2,w:36}]), text:'从那以后，他们再也不偷懒了。大家排好班，轮流挑水，水缸天天都是满的。'}],
   quiz:{prompt:'三个和尚为什么没水喝？', opts:[{key:'person', correct:true, label:'都偷懒不挑水', svg:ART.person()},{key:'well', correct:false, label:'水井干涸了', svg:ART.well()}]},
   quiz2:{prompt:'后来他们怎么解决了喝水问题？', opts:[{key:'heart', correct:true, label:'轮流挑水', svg:ART.heart()},{key:'jar', correct:false, label:'不喝水了', svg:ART.jar()}]}}
];
const Story = {id:null, page:0, playing:false, done:false, seq:0};
function renderStoryList(){
  go('story');
  Story.seq++; Story.playing=false; Story.done=false; hush();
  $('#wrap-story').classList.remove('is-quiz');
  $('#wrap-story').classList.add('is-list');
  paintBackBtn();
  const list = ageList(STORIES,'story');
  const card = st=>'<button class="learn-card" type="button" data-story="'+st.id+'" style="--c:var(--grass);--cd:var(--grass-d)">'+
      (S.learned.story.includes(st.id)?'<span class="learn-badge">已学</span>':'')+
      '<span class="lc-art">'+ART[st.cover]()+'</span><span class="lc-txt"><b>'+esc(st.title)+'</b><i>'+st.pages.length+' 段 · '+(st.quiz2?'听完答两题':'听完答一题')+(isHard('story',st.id)?' · 进阶':'')+'</i></span>'+
      '<span class="lc-go">'+icon('replay',20)+'</span></button>';
  // 长篇经典放最前：孩子大了先给他听白雪公主这些，短故事往下翻
  const longs = list.filter(st=>st.pages.length>=10), shorts = list.filter(st=>st.pages.length<10);
  $('#wrap-story').innerHTML = '<div class="sticker-head">'+icon('book',22)+'选一个故事，一路听到答问题'+randBtn('story')+'</div>'+
    '<div class="chart-empty">'+(S.age==='small'?'2-3 岁 · 共 '+list.length+' 个，经典长篇放最上面，进阶的等大了再学':ageNote(list.length))+'</div>'+
    todayBox('story', list, '--grass', '听')+
    (longs.length?'<div class="list-sep">经典长篇 · 每篇 '+longs[0].pages.length+' 段</div>'+longs.map(card).join(''):'')+
    (shorts.length?'<div class="list-sep">短故事 · 一小段一小段</div>'+shorts.map(card).join(''):'');
  $('#wrap-story').onclick = e=>{
    const rb = e.target.closest('[data-rand]');
    if(rb){ AudioFX.click(); openRandom('story'); return; }
    const b = e.target.closest('[data-story]');
    if(b){ AudioFX.click(); saveListScroll('story'); openStory(b.dataset.story); }
  };
  speak(nm('{n}，点一个故事。'));
  restoreListScroll('story');
}
function openStory(id, page){
  const st = STORIES.find(x=>x.id===id);
  const at = Number.isFinite(page) ? Math.max(0, Math.floor(page)) : 0;
  // 从第一页开始听就是新的一次：旧书签（哪怕指向另一篇）先放下，
  // 否则孩子换了故事，首页还挂着「接着听」上一篇
  if(at===0 && S.resume){ S.resume=null; save(); }
  Story.id=id;
  Story.page = st ? Math.min(at, st.pages.length-1) : 0;
  Story.done=false; Story.playing=false;
  $('#wrap-story').classList.remove('is-list','is-quiz'); renderStory();
}
// 大按钮跟着状态走：正在念就是暂停，停下来了就是继续，整篇念完才变成读完啦
function storyBtn(){
  return Story.playing ? icon('pause',24)+'暂停'
    : Story.done ? icon('star',24)+'答题啦'
    : icon('next',24)+'继续';
}
function paintStoryBtn(){
  const b = $('#wrap-story [data-action="s-next"]');
  if(b) b.innerHTML = storyBtn();
}
// 整篇摊开在屏幕上，念到哪段亮哪段：一页一页翻，孩子的手小老按空，也看不出故事还剩几段
function renderStory(){
  const st = STORIES.find(x=>x.id===Story.id);
  const wrap = $('#wrap-story');
  paintBackBtn();
  wrap.innerHTML =
    '<div class="read-title">'+esc(st.title)+'</div>'+
    '<div class="read-scene" id="storyScene">'+st.pages[0].scene+'</div>'+
    '<div class="story-lines">'+st.pages.map((p,i)=>'<button class="story-line" type="button" data-sline="'+i+'">'+p.text+'</button>').join('')+'</div>'+
    '<div class="read-btns pri-btns">'+
      '<button class="m-btn pri-btn" type="button" data-action="s-next" style="--c:var(--sunny);--cd:var(--sunny-d)">'+storyBtn()+'</button>'+
      '<div class="pri-sub">'+
        '<button class="m-btn" type="button" data-action="s-replay" style="--c:var(--sky);--cd:var(--sky-d)">'+icon('refresh',20)+'从头听</button>'+
        '<button class="m-btn" type="button" data-action="s-list" style="--c:var(--sand);--cd:#D9C9AE">'+icon('book',20)+'换故事</button>'+
      '</div>'+
    '</div>';
  wrap.onclick = e=>{
    // 插图先给反应：孩子戳画不是为了操作，就是想看看「它会不会动」
    const sc = e.target.closest('.read-scene');
    if(sc){ scenePop(sc); return; }
    const a = e.target.closest('[data-action]');
    if(a){
      AudioFX.click();
      if(a.dataset.action==='s-replay'){ if(S.resume){ S.resume=null; save(); } Story.page=0; storySpeak(); return; }
      if(a.dataset.action==='s-list'){ renderStoryList(); return; }
      if(a.dataset.action==='s-next'){
        if(Story.playing){ Story.seq++; hush(); Story.playing=false; paintStoryBtn(); return; }
        if(Story.done){
          Story.seq++;
          const finish = ()=>{ markLearned('story',Story.id); completeGame('story', Story.id); };
          if(st.quiz2) showQuiz(wrap, st.quiz, ()=>showQuiz(wrap, st.quiz2, finish));
          else showQuiz(wrap, st.quiz, finish);
          return;
        }
        storySpeak();
      }
      return;
    }
    // 想重听哪段就点哪段：点完链条停在这儿，按继续从这段接着往下念
    const ln = e.target.closest('[data-sline]');
    if(ln){
      AudioFX.click();
      const i = +ln.dataset.sline;
      Story.seq++; hush();
      Story.playing = false; Story.done = false; Story.page = i;
      if(i===0 && S.resume){ S.resume=null; save(); }   // 回到第一段听=从头，不再挂着旧位置
      paintStoryBtn(); paintStory();
      speak(st.pages[i].text, 's_'+st.id+'_'+(i+1));
    }
  };
  storySpeak();
}
// 高亮当前段 + 把画面换成这一段的那张图，只改这两处，不整屏重渲染
function paintStory(){
  const st = STORIES.find(x=>x.id===Story.id);
  const i = Math.min(Story.page, st.pages.length-1);
  const lines = document.querySelectorAll('#wrap-story .story-line');
  lines.forEach((el,j)=>{ el.classList.toggle('on', j===i); el.classList.toggle('done', j<i); });
  const sc = $('#storyScene');
  if(sc && st.pages[i]) sc.innerHTML = st.pages[i].scene;
  // 首页「接着听」：停在第一页之前不记，正文开始后才值得续
  if(i>0 && !Story.done){ S.resume={kind:'story', id:st.id, at:i}; save(); }
  revealNextLine(lines[i], $('#wrap-story .story-lines'));
}
// 念完一段自己接下一段，整篇一路念到底，中间不用点
// 不给 speakThen 传估算时长，它会用音频元数据里的真实长度接力，估错也不会把句子拦腰掐断
// 标题那声「故事，小鸭学游泳」只在第一页前念：屏幕上那行字孩子还不认识，光听见正文第一句，
// 不知道自己正在听哪一个故事（诗词堂那句「咏鹅，唐，骆宾王」是同一个路子）
function storyIntro(st){ return '故事，'+st.title+'。'; }
function storySpeak(){
  const st = STORIES.find(x=>x.id===Story.id);
  const seq = ++Story.seq;
  Story.playing = true; Story.done = false; paintStoryBtn(); paintStory();
  if(Story.page > 0){ storyLine(seq, st); return; }
  speakThen(storyIntro(st), 's_'+st.id+'_0', ()=>{
    if(seq!==Story.seq) return;
    later(()=>{ if(seq!==Story.seq) return; storyLine(seq, st); }, 450);
  });
}
function storyLine(seq, st){
  const last = Story.page >= st.pages.length-1;
  speakThen(st.pages[Story.page].text, 's_'+st.id+'_'+(Story.page+1), ()=>{
    if(seq!==Story.seq) return;
    // 整篇念完就算「听过」：答对题才给星星，但「今天听这 3 个」那排得马上变成听过，
    // 不然听完了还挂着「没听过」，明天的一批也换不掉这几个
    if(last){ Story.playing = false; Story.done = true; S.resume=null; save(); markLearned('story', st.id); paintStoryBtn(); speak('听完了，点答题啦。'); return; }
    // 段间那一拍还算「正在念」：这时候按钮还是暂停，不然孩子会以为已经停了
    // 700 是老值——那时音频尾巴近一秒的静音没刨掉，两段之间实际空了一秒八
    // paintStory 必须跟着页码走：它同时管高亮、换那张场景图、把当前句滚到正中，
    // 漏掉就是"声音念到第八段，屏幕上还亮着第一段、画着第一张图"
    later(()=>{ if(seq!==Story.seq) return; Story.page++; paintStory(); storyLine(seq, st); }, 450);
  });
}
