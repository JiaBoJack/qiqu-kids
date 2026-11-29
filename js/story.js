// 奇趣乐园 · story.js —— 由 index.html 单文件按模块拆出，加载顺序见 index.html 底部的 script 标签
/* ================= 学习通用 ================= */
function markLearned(type, id){
  if(!S.learned[type].includes(id)){ S.learned[type].push(id); save(); }
}
function showQuiz(wrap, quiz, cb){
  wrap.classList.remove('is-list'); wrap.classList.add('is-quiz');
  wrap.innerHTML = promptHTML(quiz.prompt)+(quiz.head||'')+
    '<div class="game-body"><div class="opt-grid">'+shuffle(quiz.opts).map(o=>optHTML(o)).join('')+'</div></div>';
  speak(quiz.speak||quiz.prompt);
  const skillId = wrap.id.replace('wrap-','');
  let attempts=0, locked=false;
  wrap.onclick = e=>{
    if(e.target.closest('[data-action="replay"]')){ AudioFX.click(); speak(quiz.speak||quiz.prompt); return; }
    const b = e.target.closest('[data-correct]');
    if(!b || locked) return;
    if(b.dataset.correct==='1'){
      locked=true; b.classList.add('correct');
      AudioFX.success(); FX.burstAt(b,26,1); award(1,b);
      S.today.correct++; recordSkill(skillId, true); save();
      later(cb, 950);
    }else{
      attempts++; b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong');
      recordSkill(skillId, false); save();
      AudioFX.gentle(); speak(nm(pick(ENCOURAGE)));
      if(attempts>=2){ const r=wrap.querySelector('[data-correct="1"]'); if(r) r.classList.add('hint'); }
    }
  };
}

/* ================= 故事屋 ================= */
// 内容分层：2-3 岁只列简单的，4-5 岁全列（HARD 里登记的都是进阶内容）
const HARD = {
  story:['bridge','brave','water','crow','horse','pigs','race','monkey','catfish','gudong','mousewed','p3','p4','p5'],
  poem:['luzhai','xiangsi','xunyin','jueju','waterfall','baidi','willow','shanxing','wanglun','youzi','leyoub','jingting','niaomin','fengqiao','tianmen','yinhu','huichong','xilin','yuanri','chile','jiangpan','huixiang','qingming','mujiang','dongting','zhulig','farming','ci_huanxisha','ci_linjiangxian','ci_shuidiao','ci_yongmei','ci_xingxiangzi','ci_qingpine2','ci_changxiangsi','ci_lanmei'],
  rhyme:['tigers','ducks','hama','laju','dashu','mouse','carrot','lullaby'],
  hanzi:['xing','he','zhu','shi','li','zhong','zhou','xin','mu2','er','shou','zu','yu2','yun','men','niao','yu','yang','niu','chong']
};
function isHard(kind, id){ return HARD[kind].indexOf(id)>=0; }
function ageList(arr, kind){ return S.age==='small' ? arr.filter(x=>!isHard(kind,x.id)) : arr; }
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
  if(kind==='story'){ const x = randOf(ageList(STORIES,'story'), Story.id); openStory(x.id); }
  if(kind==='poem'){ const x = randOf(poemPool(), Poem.id); openPoem(x.id); }
  if(kind==='rhyme'){ const x = randOf(ageList(RHYMES,'rhyme'), Rhyme.id); openRhyme(x.id); }
  if(kind==='hanzi'){ const x = randOf(ageList(HANZI,'hanzi'), Hanzi.id); openHanzi(x.id); }
}
const STORIES = [
  {id:'rabbit', title:'小兔找萝卜', cover:'rabbit',
   pages:[
     {scene:sceneSVG('day',[{k:'rabbit',x:40,y:58,w:80},{k:'tree',x:190,y:36,w:92}]), text:'小白兔肚子饿了，出门去找吃的。它蹦蹦跳跳，走过一片草地。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:60,y:60,w:76},{k:'carrot',x:178,y:56,w:72}]), text:'草地上有个大萝卜，叶子绿油油。萝卜那么大，它眼睛都亮了。'},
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
     {scene:sceneSVG('water',[{k:'bridge',x:60,y:50,w:150},{k:'bear',x:120,y:52,w:70}]), text:'桥晃呀晃，小熊眼睛看着前方。它一边走，一边数着自己的脚步。'},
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
     {scene:sceneSVG('water',[{k:'cat',x:36,y:52,w:76},{k:'frog',x:180,y:88,w:60}]), text:'青蛙呱呱说：钓鱼要专心。东看看西看看，鱼就不会来。'},
     {scene:sceneSVG('water',[{k:'cat',x:36,y:52,w:76},{k:'frog',x:180,y:88,w:60},{k:'fish',x:244,y:94,w:42}]), text:'小猫点点头，坐回河边，一动不动。它眼睛盯着浮漂，认真极了。'},
     {scene:sceneSVG('water',[{k:'cat',x:48,y:50,w:78},{k:'fish',x:172,y:92,w:58},{k:'star',x:146,y:10,w:44}]), text:'浮漂动了！小猫轻轻一拉，好大一条鱼！它高兴得喵喵叫。'},
     {scene:sceneSVG('day',[{k:'cat',x:36,y:58,w:74},{k:'fish',x:120,y:76,w:56},{k:'frog',x:196,y:86,w:58},{k:'heart',x:150,y:24,w:40}]), text:'小猫明白了：做事情要一心一意。从那以后，它钓鱼又快又多。'}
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
     {scene:sceneSVG('night',[{k:'bear',x:190,y:58,w:72},{k:'bed',x:60,y:72,w:112}]), text:'小熊刷完牙，换上睡衣。它把玩具收好，给妈妈一个抱抱。'},
     {scene:sceneSVG('night',[{k:'bear',x:60,y:66,w:74},{k:'bed',x:190,y:76,w:96}]), text:'它钻进软软的被窝，打了一个哈欠。被子香香的，枕头软软的。'},
     {scene:sceneSVG('night',[{k:'moon',x:180,y:18,w:64},{k:'bear',x:60,y:66,w:74},{k:'heart',x:130,y:28,w:40}]), text:'月亮婆婆轻轻说：晚安，小熊。窗外的风也轻轻吹。'},
     {scene:sceneSVG('night',[{k:'star',x:40,y:20,w:36},{k:'star',x:230,y:28,w:32},{k:'moon',x:140,y:12,w:56}]), text:'星星一闪一闪，好像在对它眨眼睛。远处还有小虫子在唱歌。'},
     {scene:sceneSVG('night',[{k:'bed',x:80,y:74,w:108},{k:'bear',x:206,y:58,w:62}]), text:'小熊闭上眼睛，数着小星星。一颗、两颗，越数越困。'},
     {scene:sceneSVG('night',[{k:'bed',x:80,y:74,w:110},{k:'moon',x:60,y:14,w:52},{k:'star',x:160,y:24,w:32}]), text:'一颗，两颗，三颗……呼噜呼噜。小熊抱着小枕头，睡着了。'},
     {scene:sceneSVG('night',[{k:'moon',x:40,y:14,w:52},{k:'bed',x:120,y:74,w:108},{k:'star',x:240,y:24,w:30}]), text:'月亮和星星守着窗户，大家都睡着啦。明天早上，太阳会来叫醒它。'}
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
     {scene:sceneSVG('day',[{k:'dog',x:40,y:56,w:80},{k:'gift',x:120,y:64,w:60},{k:'star',x:180,y:14,w:42}]), text:'小狗闭上眼睛，许了一个甜甜的愿。它希望好朋友天天开心。'},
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
     {scene:sceneSVG('night',[{k:'lion',x:46,y:60,w:80},{k:'moon',x:200,y:14,w:58}]), text:'天黑关了灯，小狮子缩进被子里。房间里有奇怪的影子，它不敢看。'},
     {scene:sceneSVG('night',[{k:'lion',x:46,y:60,w:76},{k:'star',x:170,y:20,w:40},{k:'star',x:230,y:46,w:30}]), text:'房间黑黑的，它有点怕。它把被子拉到头顶，只露出一点点。'},
     {scene:sceneSVG('night',[{k:'lion',x:30,y:60,w:74},{k:'bear',x:182,y:58,w:76},{k:'heart',x:124,y:30,w:40}]), text:'小熊说：我也在呢，抓紧我的手。你听，窗外只是风在吹。'},
     {scene:sceneSVG('night',[{k:'lion',x:50,y:60,w:74},{k:'bear',x:186,y:58,w:74},{k:'moon',x:120,y:10,w:50}]), text:'月亮婆婆把光洒进房间，暖暖的。墙上的影子，原来是挂着的衣服。'},
     {scene:sceneSVG('night',[{k:'bed',x:70,y:72,w:110},{k:'lion',x:200,y:58,w:64}]), text:'小狮子慢慢松开被子，露出眼睛。它发现，黑黑的房间很安静。'},
     {scene:sceneSVG('night',[{k:'bed',x:80,y:74,w:108},{k:'bear',x:210,y:58,w:62},{k:'star',x:40,y:20,w:34}]), text:'原来黑黑的房间，一点也不可怕。它数了数，星星一共有好多颗。'},
     {scene:sceneSVG('night',[{k:'bed',x:80,y:74,w:110},{k:'moon',x:60,y:14,w:52},{k:'star',x:160,y:24,w:32}]), text:'小狮子打个哈欠，眼睛慢慢闭上。它今天学会了一个小秘密。'},
     {scene:sceneSVG('night',[{k:'moon',x:40,y:14,w:50},{k:'bed',x:120,y:74,w:108},{k:'star',x:240,y:24,w:30}]), text:'它闭上眼睛，甜甜地睡着了。梦里有月亮、星星，还有小熊。'}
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
     {scene:sceneSVG('day',[{k:'bird',x:60,y:28,w:56},{k:'tree',x:196,y:36,w:90}]), text:'树上的鸟窝里，小鸟拍拍翅膀。它想像天上的大鸟一样，自由地飞。'},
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
     {scene:sceneSVG('water',[{k:'cloud',x:100,y:10,w:70},{k:'bird',x:200,y:16,w:44}]), text:'风爷爷吹过来，小水滴纷纷落下。它们手拉手，变成细细的雨丝。'},
     {scene:sceneSVG('water',[{k:'fish',x:80,y:94,w:48},{k:'duck',x:196,y:92,w:52}]), text:'滴答滴答，落进了小河。小水滴在小河里，游得可开心了。'},
     {scene:sceneSVG('water',[{k:'fish',x:56,y:92,w:46},{k:'duck',x:190,y:90,w:54},{k:'frog',x:130,y:88,w:52}]), text:'小鱼摇着尾巴，和小水滴打招呼。小鸭也游过来，嘎嘎地叫。'},
     {scene:sceneSVG('water',[{k:'sun',x:236,y:14,w:46},{k:'fish',x:60,y:94,w:46},{k:'duck',x:200,y:92,w:50}]), text:'太阳出来了，河水被晒得暖暖的。小水滴觉得身子轻轻的。'},
     {scene:sceneSVG('day',[{k:'sun',x:232,y:16,w:50},{k:'cloud',x:100,y:10,w:64},{k:'flower',x:40,y:88,w:48}]), text:'小水滴变成水汽，轻轻往上飘。它越飘越高，越飘越轻。'},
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
     {scene:sceneSVG('night',[{k:'bear',x:40,y:56,w:76},{k:'bed',x:190,y:76,w:96},{k:'moon',x:228,y:12,w:44}]), text:'晚上，小熊吃完点心，嘴巴甜甜的。它打了个哈欠，想睡觉。'},
     {scene:sceneSVG('night',[{k:'bear',x:60,y:56,w:76},{k:'tooth',x:190,y:52,w:54}]), text:'妈妈说：睡前要刷牙，牙齿才不疼。小熊点点头，走进浴室。'},
     {scene:sceneSVG('day',[{k:'bear',x:50,y:56,w:76},{k:'tooth',x:186,y:50,w:56}]), text:'它拿起小牙刷，挤上一点点牙膏。薄荷味凉凉的，真好闻。'},
     {scene:sceneSVG('day',[{k:'bear',x:40,y:56,w:80},{k:'tooth',x:196,y:46,w:52}]), text:'上刷刷，下刷刷，左边右边都刷刷。嘴巴里冒出好多白泡泡。'},
     {scene:sceneSVG('water',[{k:'bear',x:56,y:48,w:72},{k:'fish',x:206,y:98,w:44}]), text:'咕噜咕噜，漱漱口。小熊把泡泡吐进水池，牙齿清清爽爽。'},
     {scene:sceneSVG('night',[{k:'bear',x:60,y:56,w:76},{k:'tooth',x:196,y:50,w:52},{k:'star',x:150,y:12,w:42}]), text:'镜子里的牙齿白白的，亮亮的。小熊咧嘴一笑，像小星星。'},
     {scene:sceneSVG('night',[{k:'bear',x:40,y:56,w:72},{k:'bed',x:186,y:76,w:100}]), text:'它钻进被窝，打了个哈欠。牙齿干净了，睡觉也香香的。'},
     {scene:sceneSVG('night',[{k:'moon',x:56,y:14,w:52},{k:'bed',x:140,y:76,w:100},{k:'star',x:240,y:22,w:32}]), text:'月亮婆婆说：晚安，讲卫生的小熊。它闭上眼睛，很快睡着了。'}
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
     {scene:sceneSVG('day',[{k:'rabbit',x:20,y:60,w:68},{k:'bear',x:96,y:54,w:76},{k:'duck',x:184,y:66,w:58}]), text:'小鸭也来了，摇摇摆摆。三个好朋友围着大萝卜，你一言我一语。'},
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
     {scene:sceneSVG('day',[{k:'frog',x:34,y:86,w:58},{k:'duck',x:120,y:88,w:54},{k:'rainbow',x:182,y:8,w:100}]), text:'青蛙和小鸭跳进水洼，踩得水花四溅。它们笑着闹着，真好玩。'}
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
     {scene:sceneSVG('water',[{k:'duck',x:36,y:46,w:72},{k:'goose',x:178,y:52,w:88}]), text:'鸭妈妈带着小鸭来到小河边。小鸭看着河水，有点害怕。'},
     {scene:sceneSVG('water',[{k:'duck',x:60,y:52,w:68},{k:'goose',x:186,y:54,w:80}]), text:'鸭妈妈说：别怕，妈妈扶着你。先伸一只脚，试试水温。'},
     {scene:sceneSVG('water',[{k:'duck',x:40,y:50,w:66},{k:'goose',x:164,y:50,w:80},{k:'fish',x:246,y:104,w:42}]), text:'小鸭伸脚一碰，水凉凉的。小鱼游过来，摇摇尾巴，好像在说你好。'},
     {scene:sceneSVG('water',[{k:'duck',x:66,y:44,w:68},{k:'goose',x:190,y:52,w:78}]), text:'妈妈托着小鸭，小鸭拍着翅膀。扑腾几下，它慢慢浮起来了。'},
     {scene:sceneSVG('water',[{k:'duck',x:52,y:46,w:70},{k:'frog',x:196,y:90,w:56}]), text:'青蛙在旁边喊：加油，你浮起来啦！小鸭听了，更有劲了。'},
     {scene:sceneSVG('water',[{k:'duck',x:80,y:50,w:70},{k:'fish',x:198,y:100,w:46}]), text:'小鸭学着划水，左一下，右一下。游着游着，它游得稳稳的。'},
     {scene:sceneSVG('water',[{k:'duck',x:44,y:46,w:72},{k:'goose',x:180,y:52,w:84},{k:'heart',x:128,y:10,w:40}]), text:'鸭妈妈笑着说：你真勇敢。小鸭开心地叫：嘎嘎，我会游啦！'},
     {scene:sceneSVG('water',[{k:'duck',x:40,y:48,w:66},{k:'goose',x:146,y:54,w:78},{k:'frog',x:244,y:92,w:48}]), text:'从那天起，小鸭天天和小鱼一起游泳。它再也不怕水了。'}
   ],
   quiz:{prompt:'谁教小鸭游泳？', opts:[
     {key:'goose', correct:true, label:'鸭妈妈', svg:ART.goose()},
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
     {scene:sceneSVG('night',[{k:'dog',x:60,y:50,w:86},{k:'moon',x:196,y:10,w:54}]), text:'豆豆转过身，往后一看。咦，影子后面，还翘着一条毛茸茸的小尾巴。它是谁呀？'},
     {scene:sceneSVG('night',[{k:'dog',x:44,y:56,w:84},{k:'cloud',x:178,y:10,w:76}]), text:'豆豆追着尾巴转圈圈。转呀转，转得晕乎乎的，扑通一下坐在了雪里。'},
     {scene:sceneSVG('night',[{k:'dog',x:36,y:54,w:82},{k:'cat',x:168,y:54,w:74}]), text:'猫姐姐笑着说：那是你自己的尾巴呀。豆豆摸摸尾巴，不好意思地挠挠头。'},
     {scene:sceneSVG('night',[{k:'dog',x:40,y:54,w:84},{k:'heart',x:178,y:14,w:44}]), text:'雪停了，豆豆带着自己的尾巴回家。妈妈说：只要你不转圈，它就乖乖跟着你。'}
   ],
   quiz:{prompt:'雪地上的影子是谁？', opts:[
     {key:'dog', correct:true, label:'豆豆自己的影子', svg:ART.dog()},
     {key:'tiger', correct:false, label:'一只大老虎', svg:ART.tiger()}
   ]},
   quiz2:{prompt:'豆豆追来追去，追的是什么？', opts:[
     {key:'tail', correct:true, label:'自己的小尾巴', svg:ART.worm()},
     {key:'balloon', correct:false, label:'一个气球', svg:ART.balloon('#4CC9F0')}
   ]}},
  {id:'p2', title:'小狗看家', cover:'dog',
   pages:[
     {scene:sceneSVG('day',[{k:'dog',x:60,y:50,w:88},{k:'heart',x:196,y:14,w:42}]), text:'爸爸妈妈要出门，对点点说：今天你来看家，好吗？点点点点头，坐得笔直。'},
     {scene:sceneSVG('day',[{k:'dog',x:48,y:52,w:86},{k:'cloud',x:186,y:10,w:74}]), text:'门关上了，屋子里好安静。点点竖起两只耳朵，仔细听着外面的声音。'},
     {scene:sceneSVG('day',[{k:'dog',x:36,y:52,w:80},{k:'gift',x:164,y:66,w:62}]), text:'咚、咚、咚，有人敲门！点点叫了两声：汪汪！门外是送牛奶的叔叔。'},
     {scene:sceneSVG('day',[{k:'dog',x:56,y:52,w:84},{k:'tree',x:190,y:30,w:80}]), text:'沙沙沙，窗边有响动。点点跑过去一看，原来是风把小树叶吹到了玻璃上。'},
     {scene:sceneSVG('day',[{k:'dog',x:34,y:54,w:80},{k:'person',x:152,y:50,w:72},{k:'heart',x:238,y:12,w:38}]), text:'太阳落山了，爸爸妈妈回来了。屋里整整齐齐，一样东西都没有少。'},
     {scene:sceneSVG('day',[{k:'dog',x:56,y:50,w:88},{k:'heart',x:192,y:16,w:44}]), text:'妈妈摸摸点点的头：你真棒，是我们家的小卫士。点点高兴地摇起了尾巴。'}
   ],
   quiz:{prompt:'咚咚咚敲门的是谁？', opts:[
     {key:'milk', correct:true, label:'送牛奶的叔叔', svg:ART.gift()},
     {key:'tiger', correct:false, label:'一只大老虎', svg:ART.tiger()}
   ]},
   quiz2:{prompt:'点点把家看得怎么样？', opts:[
     {key:'good', correct:true, label:'很好，东西都没少', svg:ART.heart()},
     {key:'bad', correct:false, label:'丢了很多东西', svg:ART.bone()}
   ]}},
  {id:'p3', title:'鸟妈妈找虫', cover:'bird',
   pages:[
     {scene:sceneSVG('day',[{k:'tree',x:30,y:34,w:100},{k:'bird',x:150,y:22,w:44},{k:'bird',x:208,y:30,w:40}]), text:'树上的鸟窝里，三只小鸟张着黄嘴巴，叽叽喳喳地叫：饿，饿，饿！'},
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
     {scene:sceneSVG('water',[{k:'fish',x:44,y:52,w:72},{k:'worm',x:176,y:72,w:60}]), text:'泡泡有点着急，转了一圈又一圈。这时，一只小虾游过来：小鱼，你怎么啦？'},
     {scene:sceneSVG('water',[{k:'fish',x:34,y:56,w:66},{k:'worm',x:150,y:70,w:56},{k:'grass',x:220,y:84,w:52}]), text:'泡泡说：我迷路了。小虾说：别怕，跟我走。它们沿着水草，一个跟着一个游。'},
     {scene:sceneSVG('water',[{k:'fish',x:44,y:50,w:74},{k:'flower',x:188,y:52,w:56}]), text:'游着游着，泡泡看见了熟悉的荷叶，还有那块圆圆的白石头。它到家啦！'},
     {scene:sceneSVG('water',[{k:'fish',x:28,y:56,w:60},{k:'fish',x:158,y:58,w:62},{k:'heart',x:98,y:10,w:40}]), text:'妈妈游过来，用尾巴轻轻碰碰它。泡泡说：以后我再也不乱跑啦。'}
   ],
   quiz:{prompt:'谁带泡泡找到了回家的路？', opts:[
     {key:'shrimp', correct:true, label:'小虾', svg:ART.worm()},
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
     {scene:sceneSVG('field',[{k:'farmer',x:36,y:44,w:80},{k:'horse',x:160,y:44,w:100}]), text:'妈妈让小马把半袋麦子驮到磨坊去。小马甩甩尾巴，高高兴兴上了路。'},
     {scene:sceneSVG('water',[{k:'horse',x:52,y:42,w:96}]), text:'走着走着，一条小河挡住了去路。河水哗哗地响，小马收住了脚步。'},
     {scene:sceneSVG('field',[{k:'cow',x:34,y:44,w:92},{k:'horse',x:170,y:42,w:96}]), text:'牛伯伯在河边吃草。小马跑过去问：牛伯伯，这河里的水深不深呀？'},
     {scene:sceneSVG('field',[{k:'cow',x:40,y:44,w:92},{k:'horse',x:176,y:42,w:94}]), text:'牛伯伯笑着说：浅得很，才到我的小腿，你这么高，走过去没问题。'},
     {scene:sceneSVG('water',[{k:'horse',x:44,y:44,w:90},{k:'rabbit',x:196,y:76,w:56}]), text:'小兔子大声喊：别下去！昨天我的伙伴就掉进去，被水冲走了。'},
     {scene:sceneSVG('field',[{k:'horse',x:52,y:44,w:92},{k:'farmer',x:184,y:40,w:80}]), text:'一个说浅，一个说深。小马分不清，只好掉头回家问妈妈。'},
     {scene:sceneSVG('field',[{k:'farmer',x:40,y:42,w:80},{k:'horse',x:164,y:44,w:96}]), text:'妈妈说：光听别人说有什么用？自己去试一试，就知道了。'},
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
     {scene:sceneSVG('field',[{k:'pig',x:32,y:58,w:76},{k:'woodhouse',x:176,y:44,w:104}]), text:'老二搬来木头，钉了一间小木屋。结实是结实，就是钉子没钉牢。'},
     {scene:sceneSVG('field',[{k:'pig',x:30,y:58,w:74},{k:'brick',x:176,y:44,w:104}]), text:'老三最认真，一块砖一块泥地砌。太阳落山了，它还在抹灰。'},
     {scene:sceneSVG('day',[{k:'tiger',x:24,y:52,w:88},{k:'house',x:186,y:46,w:96}]), text:'大老虎来了，对着稻草房深深一吹。呼——房子散成了一地稻草。'},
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
     {scene:sceneSVG('day',[{k:'rabbit',x:28,y:54,w:78},{k:'turtle',x:176,y:74,w:84},{k:'tree',x:244,y:30,w:60}]), text:'兔子笑乌龟爬得慢。乌龟慢慢抬起头：那咱们比比，看谁先到大树底下。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:18,y:56,w:74},{k:'turtle',x:112,y:76,w:76},{k:'tree',x:228,y:28,w:66}]), text:'一声令下，兔子像风一样冲了出去。乌龟一步一步，还在原地爬。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:56,y:52,w:78},{k:'grass',x:176,y:78,w:64},{k:'tree',x:240,y:26,w:56}]), text:'兔子回头一看，连乌龟的影子都瞧不见。它想：我先在草丛里睡一觉。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:40,y:70,w:82},{k:'turtle',x:186,y:74,w:80}]), text:'兔子呼噜呼噜睡着了。乌龟从它身边爬过去，一声也没有出。'},
     {scene:sceneSVG('day',[{k:'turtle',x:70,y:74,w:84},{k:'sun',x:212,y:4,w:56}]), text:'太阳爬到头顶，乌龟还是不停地爬。腿酸得发抖，它也不肯停下。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:24,y:52,w:76},{k:'turtle',x:196,y:72,w:80},{k:'tree',x:250,y:26,w:52}]), text:'兔子一睁眼，乌龟离大树只有几步了！它一骨碌爬起来，撒腿就追。'},
     {scene:sceneSVG('day',[{k:'rabbit',x:22,y:52,w:72},{k:'turtle',x:140,y:70,w:82},{k:'tree',x:214,y:24,w:70}]), text:'乌龟伸长脖子，先碰到了大树。兔子气喘吁吁地赶到，愣在那儿。'},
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
     {scene:sceneSVG('night',[{k:'monkey',x:60,y:34,w:76},{k:'monkey',x:140,y:62,w:70},{k:'water',x:210,y:100,w:58}]), text:'小猴子把手伸进水里去捞。爪子一碰，月亮碎成了一片影子。'},
     {scene:sceneSVG('night',[{k:'water',x:110,y:92,w:80},{k:'moon',x:34,y:2,w:52},{k:'monkey',x:210,y:52,w:72}]), text:'水面慢慢静下来，月亮又圆圆地躺在里面。猴子们急得直挠脑袋。'},
     {scene:sceneSVG('night',[{k:'monkey',x:56,y:46,w:78},{k:'monkey',x:162,y:52,w:74},{k:'moon',x:244,y:2,w:48}]), text:'老猴子抬起头，忽然笑了：傻孩子，你们往天上看，月亮不是好好的吗？'},
     {scene:sceneSVG('night',[{k:'moon',x:126,y:0,w:64},{k:'monkey',x:34,y:56,w:74},{k:'monkey',x:196,y:58,w:74}]), text:'大家抬头一看，月亮又圆又亮，正稳稳地挂在天上呢。'},
     {scene:sceneSVG('night',[{k:'monkey',x:26,y:58,w:72},{k:'monkey',x:112,y:62,w:70},{k:'moon',x:214,y:2,w:56},{k:'heart',x:186,y:74,w:38}]), text:'猴子们挨着躺下看月亮。原来井里那个，只是月亮的一个影子呀。'}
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
     {scene:sceneSVG('water',[{k:'cat',x:26,y:56,w:76},{k:'fish',x:166,y:86,w:66},{k:'fish',x:238,y:100,w:52}]), text:'小猫把鱼放回小河。看着鱼摆尾巴游走，它想：下次先问清楚再种。'}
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
     {scene:sceneSVG('water',[{k:'frog',x:60,y:74,w:70},{k:'flower',x:180,y:80,w:64}]), text:'青蛙扑通跳进小水塘，躲到荷叶底下，只露出两只大眼睛。'},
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
     {scene:sceneSVG('day',[{k:'rabbit',x:16,y:62,w:66},{k:'monkey',x:82,y:60,w:62},{k:'pig',x:146,y:64,w:64},{k:'bear',x:210,y:56,w:76}]), text:'小猪、小猫、大黑熊，一个跟一个，全都跑起来。林子里噼里啪啦，尘土飞了一片。'},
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
     {scene:sceneSVG('day',[{k:'sun',x:40,y:12,w:64},{k:'cloud',x:140,y:26,w:88},{k:'mouse',x:210,y:80,w:64}]), text:'太阳最厉害，照得满山发亮。鼠爸爸去提亲，云说：不行不行，我一遮就把你遮住啦。'},
     {scene:sceneSVG('day',[{k:'cloud',x:60,y:20,w:96},{k:'wind',x:170,y:56,w:86},{k:'mouse',x:24,y:84,w:60}]), text:'云最厉害，飘过来天就黑了。风说：不行不行，我一吹就把你吹散啦。'},
     {scene:sceneSVG('day',[{k:'wind',x:44,y:44,w:96},{k:'tree',x:160,y:30,w:80},{k:'brick',x:228,y:84,w:56}]), text:'风最厉害，呼呼呼吹得树弯腰。墙说：不行不行，我一站就把你挡住啦。'},
     {scene:sceneSVG('day',[{k:'brick',x:120,y:40,w:96},{k:'mouse',x:36,y:86,w:66},{k:'mouse',x:224,y:92,w:54}]), text:'墙最厉害，又高又厚。老鼠笑嘻嘻：不行不行，我一口一口，在你脚下打了个洞。'},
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
     {scene:sceneSVG('day',[{k:'ant',x:24,y:90,w:52},{k:'ant',x:76,y:90,w:52},{k:'ant',x:128,y:90,w:52},{k:'bread',x:196,y:70,w:84}]), text:'四只、八只、十几只，排成一条长长的线，都来看这个大家伙。'},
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
     {scene:sceneSVG('day',[{k:'cat',x:44,y:64,w:70},{k:'rabbit',x:126,y:64,w:70},{k:'gift',x:206,y:52,w:64}]), text:'小猫递过来一把伞：我看见你家窗户亮着，猜你没带伞。跑过来，就淋成这样了。'},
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
     {scene:sceneSVG('day',[{k:'tree',x:96,y:20,w:116},{k:'rabbit',x:36,y:76,w:62},{k:'rainbow',x:200,y:26,w:80}]), text:'小兔抱抱大树说：谢谢你，一把会撑的大伞。明年下雨，我们还来。'}
   ],
   quiz:{prompt:'谁站在最外面，替大家挡风？', opts:[
     {key:'bear', correct:true, label:'大黑熊', svg:ART.bear()},
     {key:'bird', correct:false, label:'小鸟', svg:ART.bird()}
   ]}}
];
const Story = {id:null, page:0};
function renderStoryList(){
  go('story');
  $('#wrap-story').classList.remove('is-quiz');
  $('#wrap-story').classList.add('is-list');
  const list = ageList(STORIES,'story');
  $('#wrap-story').innerHTML = '<div class="sticker-head">'+icon('book',22)+'选一个故事，跟着画面听'+randBtn('story')+'</div>'+
    '<div class="chart-empty">'+ageNote(list.length)+'</div>'+
    todayBox('story', list, '--grass', '听')+
    list.map(st=>'<button class="learn-card" type="button" data-story="'+st.id+'" style="--c:var(--grass);--cd:var(--grass-d)">'+
      (S.learned.story.includes(st.id)?'<span class="learn-badge">已学</span>':'')+
      '<span class="lc-art">'+ART[st.cover]()+'</span><span class="lc-txt"><b>'+st.title+'</b><i>'+st.pages.length+' 页 · '+(st.quiz2?'听完答两题':'听完答一题')+(isHard('story',st.id)?' · 进阶':'')+'</i></span>'+
      '<span class="lc-go">'+icon('replay',20)+'</span></button>').join('');
  $('#wrap-story').onclick = e=>{
    const rb = e.target.closest('[data-rand]');
    if(rb){ AudioFX.click(); openRandom('story'); return; }
    const b = e.target.closest('[data-story]');
    if(b){ AudioFX.click(); openStory(b.dataset.story); }
  };
  speak(nm('{n}，点一个故事。'));
}
function openStory(id){ Story.id=id; Story.page=0; $('#wrap-story').classList.remove('is-list','is-quiz'); renderStoryPage(); }
function renderStoryPage(){
  const st = STORIES.find(x=>x.id===Story.id);
  const p = st.pages[Story.page];
  const last = Story.page===st.pages.length-1;
  const vkey = 's_'+st.id+'_'+(Story.page+1);
  const wrap = $('#wrap-story');
  wrap.innerHTML =
    '<div class="read-scene">'+p.scene+'</div>'+
    '<div class="read-text">'+p.text+'</div>'+
    '<div class="read-dots">'+st.pages.map((_,i)=>'<i class="'+(i<=Story.page?'on':'')+'"></i>').join('')+'</div>'+
    '<div class="read-btns">'+
      '<button class="m-btn" type="button" data-action="s-replay" style="--c:var(--sky);--cd:var(--sky-d)">'+icon('soundOn',20)+'再听一遍</button>'+
      '<button class="m-btn" type="button" data-action="s-next" style="--c:var(--sunny);--cd:var(--sunny-d)">'+(last?'读完啦':'下一页')+'</button>'+
      '<button class="m-btn" type="button" data-action="s-list" style="--c:var(--sand);--cd:#D9C9AE">'+icon('book',20)+'换故事</button>'+
    '</div>';
  wrap.onclick = e=>{
    const a = e.target.closest('[data-action]');
    if(!a) return;
    AudioFX.click();
    if(a.dataset.action==='s-replay') speak(p.text, vkey);
    if(a.dataset.action==='s-list') renderStoryList();
    if(a.dataset.action==='s-next'){
      if(last){
        const finish = ()=>{ markLearned('story',Story.id); completeGame('story', Story.id); };
        if(st.quiz2) showQuiz(wrap, st.quiz, ()=>showQuiz(wrap, st.quiz2, finish));
        else showQuiz(wrap, st.quiz, finish);
      }
      else{ Story.page++; renderStoryPage(); }
    }
  };
  speak(p.text, vkey);
}
