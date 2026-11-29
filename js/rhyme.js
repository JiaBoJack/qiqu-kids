// 奇趣乐园 · rhyme.js —— 由 index.html 单文件按模块拆出，加载顺序见 index.html 底部的 script 标签
/* ================= 儿歌园 ================= */
const N = {C:261.63,D:293.66,E:329.63,F:349.23,G:392,A:440,B:493.88,C5:523.25,G3:196,A3:220,B3:246.94};
const RHYMES = [
  {id:'tigers', title:'两只老虎', cover:'tiger',
   scene:sceneSVG('day',[{k:'tiger',x:48,y:54,w:86},{k:'tiger',x:172,y:60,w:76}]),
   lines:[
     {text:'两只老虎', notes:[[N.C,1],[N.D,1],[N.E,1],[N.C,1]]},
     {text:'两只老虎', notes:[[N.C,1],[N.D,1],[N.E,1],[N.C,1]]},
     {text:'跑得快', notes:[[N.E,1],[N.F,1],[N.G,2]]},
     {text:'跑得快', notes:[[N.E,1],[N.F,1],[N.G,2]]},
     {text:'一只没有耳朵', notes:[[N.G,.5],[N.A,.5],[N.G,.5],[N.F,.5],[N.E,1],[N.C,1]]},
     {text:'一只没有尾巴', notes:[[N.G,.5],[N.A,.5],[N.G,.5],[N.F,.5],[N.E,1],[N.C,1]]},
     {text:'真奇怪', notes:[[N.D,1],[N.G3,1],[N.C,2]]},
     {text:'真奇怪', notes:[[N.D,1],[N.G3,1],[N.C,2]]}
   ]},
  {id:'stars', title:'小星星', cover:'star',
   scene:sceneSVG('night',[{k:'star',x:56,y:26,w:62},{k:'star',x:148,y:52,w:46},{k:'star',x:220,y:22,w:54}]),
   lines:[
     {text:'一闪一闪亮晶晶', notes:[[N.C,1],[N.C,1],[N.G,1],[N.G,1],[N.A,1],[N.A,1],[N.G,2]]},
     {text:'满天都是小星星', notes:[[N.F,1],[N.F,1],[N.E,1],[N.E,1],[N.D,1],[N.D,1],[N.C,2]]},
     {text:'挂在天空放光明', notes:[[N.G,1],[N.G,1],[N.F,1],[N.F,1],[N.E,1],[N.E,1],[N.D,2]]},
     {text:'好像许多小眼睛', notes:[[N.G,1],[N.G,1],[N.F,1],[N.F,1],[N.E,1],[N.E,1],[N.D,2]]}
   ]},
  {id:'carrot', title:'拔萝卜', cover:'carrot',
   scene:sceneSVG('field',[{k:'rabbit',x:36,y:54,w:76},{k:'carrot',x:128,y:58,w:64},{k:'bear',x:198,y:50,w:82}]),
   lines:[
     {text:'拔萝卜', notes:[[N.G,1],[N.G,1],[N.E,1],[N.G,1]]},
     {text:'拔萝卜', notes:[[N.G,1],[N.G,1],[N.E,1],[N.G,1]]},
     {text:'嘿呦嘿呦拔萝卜', notes:[[N.G,.5],[N.A,.5],[N.G,.5],[N.E,.5],[N.D,.5],[N.E,.5],[N.C,2]]},
     {text:'嘿呦嘿呦拔不动', notes:[[N.G,.5],[N.A,.5],[N.G,.5],[N.E,.5],[N.D,.5],[N.E,.5],[N.C,2]]},
     {text:'老婆婆', notes:[[N.G,1],[N.G,1],[N.E,1]]},
     {text:'快快来', notes:[[N.D,1],[N.E,1],[N.G,2]]},
     {text:'快来帮我们拔萝卜', notes:[[N.E,.5],[N.G,.5],[N.A,.5],[N.G,.5],[N.E,.5],[N.D,.5],[N.C,2]]}
   ]},
  {id:'friends', title:'找朋友', cover:'bear',
   scene:sceneSVG('day',[{k:'bear',x:44,y:54,w:82},{k:'duck',x:176,y:66,w:66},{k:'heart',x:126,y:14,w:44}]),
   lines:[
     {text:'找呀找呀找朋友', notes:[[N.G,1],[N.G,1],[N.E,1],[N.G,1],[N.A,1],[N.G,1],[N.E,2]]},
     {text:'找到一个好朋友', notes:[[N.E,1],[N.D,1],[N.C,1],[N.D,1],[N.E,1],[N.E,1],[N.E,2]]},
     {text:'敬个礼呀握握手', notes:[[N.G,1],[N.G,1],[N.A,1],[N.G,1],[N.E,1],[N.D,1],[N.C,2]]},
     {text:'你是我的好朋友', notes:[[N.D,1],[N.E,1],[N.D,1],[N.C,1],[N.D,1],[N.E,1],[N.C,2]]}
   ]},
  {id:'ducks', title:'数鸭子', cover:'duck',
   scene:sceneSVG('water',[{k:'bridge',x:30,y:52,w:104},{k:'duck',x:150,y:88,w:60},{k:'duck',x:224,y:96,w:52}]),
   lines:[
     {text:'门前大桥下', notes:[[N.E,1],[N.E,1],[N.C,1],[N.E,1],[N.G,2]]},
     {text:'游过一群鸭', notes:[[N.G,1],[N.G,1],[N.E,1],[N.D,1],[N.C,2]]},
     {text:'快来快来数一数', notes:[[N.E,1],[N.E,1],[N.D,1],[N.E,1],[N.G,1],[N.E,1],[N.D,2]]},
     {text:'二四六七八', notes:[[N.C,1],[N.D,1],[N.E,1],[N.G,1],[N.C5,2]]},
     {text:'嘎嘎嘎嘎', notes:[[N.G,.5],[N.G,.5],[N.G,.5],[N.G,.5]]},
     {text:'真呀真多呀', notes:[[N.E,1],[N.D,1],[N.C,1],[N.D,1],[N.E,2]]},
     {text:'数不清到底多少鸭', notes:[[N.E,.5],[N.E,.5],[N.D,.5],[N.E,.5],[N.G,.5],[N.E,.5],[N.D,2]]},
     {text:'数不清到底多少鸭', notes:[[N.E,.5],[N.E,.5],[N.D,.5],[N.E,.5],[N.G,.5],[N.E,.5],[N.D,2]]}
   ]},
  {id:'painter', title:'粉刷匠', cover:'person',
   scene:sceneSVG('day',[{k:'person',x:50,y:40,w:86},{k:'rainbow',x:166,y:34,w:100}]),
   lines:[
     {text:'我是一个粉刷匠', notes:[[N.G,.5],[N.E,.5],[N.G,.5],[N.E,.5],[N.G,.5],[N.E,.5],[N.C,1]]},
     {text:'粉刷本领强', notes:[[N.D,.5],[N.F,.5],[N.E,.5],[N.D,.5],[N.G,2]]},
     {text:'我要把那新房子', notes:[[N.G,.5],[N.E,.5],[N.G,.5],[N.E,.5],[N.G,.5],[N.E,.5],[N.C,1]]},
     {text:'刷得很漂亮', notes:[[N.D,.5],[N.F,.5],[N.E,.5],[N.D,.5],[N.C,2]]}
   ]},
  {id:'bday', title:'生日快乐', cover:'gift',
   scene:sceneSVG('day',[{k:'bear',x:36,y:54,w:82},{k:'gift',x:134,y:64,w:64},{k:'heart',x:222,y:36,w:48}]),
   lines:[
     {text:'祝你生日快乐', notes:[[N.G3,.75],[N.G3,.25],[N.A3,1],[N.G3,1],[N.C,1],[N.B3,2]]},
     {text:'祝你生日快乐', notes:[[N.G3,.75],[N.G3,.25],[N.A3,1],[N.G3,1],[N.D,1],[N.C,2]]},
     {text:'祝你生日快乐', notes:[[N.G3,.75],[N.G3,.25],[N.G,1],[N.E,1],[N.C,1],[N.B3,1],[N.A3,2]]},
     {text:'祝你生日快乐', notes:[[N.F,.75],[N.F,.25],[N.E,1],[N.C,1],[N.D,1],[N.C,2]]}
   ]},
  {id:'mouse', title:'小老鼠上灯台', cover:'cat',
   scene:sceneSVG('night',[{k:'cat',x:60,y:66,w:74},{k:'star',x:200,y:24,w:40},{k:'moon',x:246,y:12,w:40}]),
   lines:[
     {text:'小老鼠', notes:[[N.G,.5],[N.G,.5],[N.G,1]]},
     {text:'上灯台', notes:[[N.E,.5],[N.G,.5],[N.G,1]]},
     {text:'偷油吃', notes:[[N.A,.5],[N.A,.5],[N.G,1]]},
     {text:'下不来', notes:[[N.E,1],[N.D,1],[N.C,2]]},
     {text:'叫妈妈', notes:[[N.G,1],[N.E,1],[N.G,1]]},
     {text:'妈不来', notes:[[N.D,1],[N.C,1],[N.E,2]]},
     {text:'叽里咕噜', notes:[[N.G,.5],[N.A,.5],[N.G,.5],[N.A,.5]]},
     {text:'滚下来', notes:[[N.G,1],[N.E,1],[N.C,2]]}
   ]},
  {id:'lullaby', title:'摇啊摇', cover:'moon',
   scene:sceneSVG('night',[{k:'bed',x:70,y:74,w:110},{k:'moon',x:220,y:14,w:52},{k:'star',x:40,y:24,w:34}]),
   lines:[
     {text:'摇啊摇', notes:[[N.G,1],[N.E,1],[N.G,2]]},
     {text:'摇啊摇', notes:[[N.G,1],[N.E,1],[N.G,2]]},
     {text:'摇到外婆桥', notes:[[N.A,1],[N.G,1],[N.E,1],[N.D,1],[N.C,2]]},
     {text:'外婆叫我好宝宝', notes:[[N.C,1],[N.D,1],[N.E,1],[N.G,1],[N.E,1],[N.D,2]]},
     {text:'糖一包', notes:[[N.G,.5],[N.G,.5],[N.E,1]]},
     {text:'果一包', notes:[[N.D,.5],[N.D,.5],[N.C,1]]},
     {text:'还有饼儿还有糕', notes:[[N.G,.5],[N.A,.5],[N.G,.5],[N.E,.5],[N.D,1],[N.C,2]]}
   ]},
  {id:'hama', title:'数蛤蟆', cover:'frog',
   scene:sceneSVG('water',[{k:'frog',x:46,y:60,w:70},{k:'frog',x:170,y:74,w:56},{k:'flower',x:240,y:44,w:44}]),
   lines:[
     {text:'一只蛤蟆一张嘴', notes:[[N.C,1],[N.C,1],[N.D,1],[N.E,1],[N.E,1],[N.D,1],[N.C,2]]},
     {text:'两只眼睛四条腿', notes:[[N.D,1],[N.E,1],[N.G,1],[N.G,1],[N.E,1],[N.D,1],[N.C,2]]},
     {text:'乒乓乒乓跳下水', notes:[[N.E,1],[N.E,1],[N.D,1],[N.D,1],[N.C,1],[N.D,1],[N.E,2]]},
     {text:'蛤蟆不吃水', notes:[[N.G,1],[N.E,1],[N.D,1],[N.C,1],[N.D,2]]},
     {text:'太平年', notes:[[N.E,1],[N.D,1],[N.C,2]]},
     {text:'两只蛤蟆两张嘴', notes:[[N.C,1],[N.C,1],[N.D,1],[N.E,1],[N.E,1],[N.D,1],[N.C,2]]},
     {text:'四只眼睛八条腿', notes:[[N.D,1],[N.E,1],[N.G,1],[N.G,1],[N.E,1],[N.D,1],[N.C,2]]},
     {text:'扑通扑通跳下水', notes:[[N.E,1],[N.E,1],[N.D,1],[N.D,1],[N.C,1],[N.D,1],[N.C,2]]}
   ]},
  {id:'paishou', title:'拍手歌', cover:'person',
   scene:sceneSVG('day',[{k:'person',x:40,y:46,w:80},{k:'heart',x:130,y:14,w:42},{k:'balloon',x:200,y:24,w:56}]),
   lines:[
     {text:'你拍一，我拍一', notes:[[N.G,1],[N.G,1],[N.E,1],[N.G,1],[N.G,1],[N.E,1]]},
     {text:'一个小孩坐飞机', notes:[[N.D,1],[N.E,1],[N.G,1],[N.G,1],[N.E,1],[N.D,1],[N.C,2]]},
     {text:'你拍二，我拍二', notes:[[N.G,1],[N.G,1],[N.E,1],[N.G,1],[N.G,1],[N.E,1]]},
     {text:'两个小孩丢手绢', notes:[[N.D,1],[N.E,1],[N.G,1],[N.A,1],[N.G,1],[N.E,1],[N.D,2]]},
     {text:'你拍三，我拍三', notes:[[N.G,1],[N.G,1],[N.E,1],[N.G,1],[N.G,1],[N.E,1]]},
     {text:'三个小孩爬大山', notes:[[N.E,1],[N.G,1],[N.A,1],[N.G,1],[N.E,1],[N.D,1],[N.C,2]]}
   ]},
  {id:'laju', title:'拉大锯', cover:'gift',
   scene:sceneSVG('day',[{k:'person',x:44,y:48,w:76},{k:'gift',x:142,y:70,w:60},{k:'tree',x:214,y:32,w:78}]),
   lines:[
     {text:'拉大锯', notes:[[N.G,1],[N.E,1],[N.C,2]]},
     {text:'扯大锯', notes:[[N.G,1],[N.E,1],[N.C,2]]},
     {text:'姥姥家', notes:[[N.A,1],[N.G,1],[N.E,2]]},
     {text:'唱大戏', notes:[[N.D,1],[N.E,1],[N.G,2]]},
     {text:'接闺女', notes:[[N.G,1],[N.G,1],[N.E,2]]},
     {text:'请女婿', notes:[[N.D,1],[N.E,1],[N.G,2]]},
     {text:'小外孙', notes:[[N.E,1],[N.D,1],[N.C,2]]},
     {text:'也要去', notes:[[N.D,1],[N.E,1],[N.C,2]]}
   ]},
  {id:'baitu', title:'小白兔', cover:'rabbit',
   scene:sceneSVG('day',[{k:'rabbit',x:52,y:52,w:88},{k:'carrot',x:166,y:62,w:60},{k:'flower',x:238,y:76,w:44}]),
   lines:[
     {text:'小白兔', notes:[[N.C,1],[N.E,1],[N.G,2]]},
     {text:'白又白', notes:[[N.G,1],[N.E,1],[N.C,2]]},
     {text:'两只耳朵竖起来', notes:[[N.G,1],[N.G,1],[N.A,1],[N.G,1],[N.E,1],[N.D,1],[N.C,2]]},
     {text:'爱吃萝卜爱吃菜', notes:[[N.E,1],[N.G,1],[N.A,1],[N.G,1],[N.E,1],[N.D,1],[N.C,2]]},
     {text:'蹦蹦跳跳真可爱', notes:[[N.G,.5],[N.G,.5],[N.E,.5],[N.E,.5],[N.D,1],[N.E,1],[N.C,2]]}
   ]},
  {id:'piqiu', title:'小皮球', cover:'balloon',
   scene:sceneSVG('day',[{k:'balloon',x:56,y:26,w:64},{k:'flower',x:152,y:64,w:56},{k:'person',x:216,y:50,w:66}]),
   lines:[
     {text:'小皮球', notes:[[N.G,1],[N.E,1],[N.C,2]]},
     {text:'香蕉梨', notes:[[N.E,1],[N.D,1],[N.C,2]]},
     {text:'马兰开花二十一', notes:[[N.G,1],[N.G,1],[N.A,1],[N.G,1],[N.E,1],[N.D,1],[N.C,2]]},
     {text:'二五六', notes:[[N.C,1],[N.D,1],[N.E,2]]},
     {text:'二五七', notes:[[N.E,1],[N.D,1],[N.C,2]]},
     {text:'二八二九三十一', notes:[[N.D,1],[N.E,1],[N.G,1],[N.E,1],[N.D,1],[N.C,1],[N.C,2]]}
   ]},
  {id:'sanlun', title:'三轮车', cover:'person',
   scene:sceneSVG('day',[{k:'person',x:36,y:50,w:72},{k:'balloon',x:136,y:26,w:56},{k:'tree',x:208,y:34,w:76}]),
   lines:[
     {text:'三轮车', notes:[[N.E,1],[N.E,1],[N.C,2]]},
     {text:'跑得快', notes:[[N.G,1],[N.E,1],[N.C,2]]},
     {text:'上面坐个老太太', notes:[[N.G,1],[N.G,1],[N.A,1],[N.G,1],[N.E,1],[N.D,1],[N.C,2]]},
     {text:'要五毛', notes:[[N.G,1],[N.E,1],[N.G,2]]},
     {text:'给一块', notes:[[N.D,1],[N.E,1],[N.C,2]]},
     {text:'你说奇怪不奇怪', notes:[[N.G,1],[N.G,1],[N.A,1],[N.G,1],[N.E,1],[N.D,1],[N.C,2]]}
   ]},
  {id:'yueliangzou', title:'月亮走', cover:'moon',
   scene:sceneSVG('night',[{k:'moon',x:56,y:12,w:58},{k:'person',x:130,y:52,w:70},{k:'star',x:226,y:24,w:42}]),
   lines:[
     {text:'月亮走', notes:[[N.G,1],[N.E,1],[N.C,2]]},
     {text:'我也走', notes:[[N.G,1],[N.E,1],[N.C,2]]},
     {text:'我给月亮提笆斗', notes:[[N.A,1],[N.G,1],[N.E,1],[N.D,1],[N.E,1],[N.G,1],[N.E,2]]},
     {text:'笆斗里面两个蛋', notes:[[N.G,1],[N.G,1],[N.A,1],[N.G,1],[N.E,1],[N.D,1],[N.C,2]]},
     {text:'送给奶奶做早饭', notes:[[N.E,1],[N.G,1],[N.A,1],[N.G,1],[N.E,1],[N.D,1],[N.C,2]]}
   ]},
  {id:'chengmen', title:'城门几丈高', cover:'bridge',
   scene:sceneSVG('day',[{k:'bridge',x:22,y:52,w:110},{k:'person',x:144,y:54,w:66},{k:'star',x:232,y:18,w:40}]),
   lines:[
     {text:'城门城门几丈高', notes:[[N.G,1],[N.G,1],[N.A,1],[N.G,1],[N.E,1],[N.D,1],[N.C,2]]},
     {text:'三十六丈高', notes:[[N.E,1],[N.E,1],[N.D,1],[N.C,1],[N.G,2]]},
     {text:'骑白马', notes:[[N.G,1],[N.E,1],[N.C,2]]},
     {text:'挎大刀', notes:[[N.D,1],[N.E,1],[N.G,2]]},
     {text:'走进城门瞧一瞧', notes:[[N.E,1],[N.G,1],[N.A,1],[N.G,1],[N.E,1],[N.D,1],[N.C,2]]}
   ]},
  {id:'pai', title:'排排坐', cover:'peach',
   scene:sceneSVG('day',[{k:'peach',x:126,y:26,w:60},{k:'cat',x:40,y:62,w:76},{k:'rabbit',x:180,y:64,w:74}]),
   lines:[
     {text:'排排坐', notes:[[N.C,1],[N.C,1],[N.G,2]]},
     {text:'吃果果', notes:[[N.G,1],[N.G,1],[N.E,2]]},
     {text:'你一个', notes:[[N.E,1],[N.D,1],[N.D,2]]},
     {text:'我一个', notes:[[N.D,1],[N.C,1],[N.C,2]]},
     {text:'宝宝留一个', notes:[[N.A,1],[N.A,1],[N.G,1],[N.E,1],[N.C,2]]}
   ]},
  {id:'dashu', title:'一二三四五', cover:'tiger',
   scene:sceneSVG('field',[{k:'tiger',x:52,y:52,w:96},{k:'tree',x:196,y:34,w:84},{k:'goose',x:140,y:78,w:52}]),
   lines:[
     {text:'一二三四五', notes:[[N.C,1],[N.C,1],[N.D,1],[N.E,1],[N.G,1]]},
     {text:'上山打老虎', notes:[[N.G,1],[N.E,1],[N.D,1],[N.D,1],[N.C,1]]},
     {text:'老虎没打着', notes:[[N.C,1],[N.D,1],[N.E,1],[N.E,1],[N.D,1]]},
     {text:'打着小松鼠', notes:[[N.D,1],[N.E,1],[N.G,1],[N.G,1],[N.E,1]]},
     {text:'松鼠有几只', notes:[[N.A,1],[N.A,1],[N.G,1],[N.E,1],[N.D,1]]},
     {text:'让我数一数', notes:[[N.D,1],[N.E,1],[N.G,1],[N.A,1],[N.G,1]]},
     {text:'数来又数去', notes:[[N.G,1],[N.E,1],[N.D,1],[N.D,1],[N.C,1]]},
     {text:'一二三四五', notes:[[N.C,1],[N.C,1],[N.D,1],[N.E,1],[N.C,2]]}
   ]},
  {id:'lagou', title:'拉钩钩', cover:'hand',
   scene:sceneSVG('day',[{k:'person',x:44,y:54,w:74},{k:'person',x:176,y:54,w:74},{k:'heart',x:126,y:16,w:48}]),
   lines:[
     {text:'拉钩钩', notes:[[N.C,1],[N.E,1],[N.G,2]]},
     {text:'勾勾手', notes:[[N.G,1],[N.E,1],[N.C,2]]},
     {text:'一百年', notes:[[N.D,1],[N.E,1],[N.G,2]]},
     {text:'不许变', notes:[[N.G,1],[N.E,1],[N.C,2]]},
     {text:'好朋友到永久', notes:[[N.A,1],[N.A,1],[N.G,1],[N.E,1],[N.D,1],[N.C,2]]}
   ]},
  {id:'shuxing', title:'数星星', cover:'star',
   scene:sceneSVG('night',[{k:'star',x:40,y:16,w:44},{k:'star',x:112,y:36,w:34},{k:'star',x:184,y:14,w:40},{k:'moon',x:236,y:44,w:48}]),
   lines:[
     {text:'一颗星，两颗星', notes:[[N.C,1],[N.C,1],[N.E,1],[N.E,1],[N.G,1],[N.G,2]]},
     {text:'三颗四颗亮晶晶', notes:[[N.C5,1],[N.A,1],[N.G,1],[N.A,1],[N.G,1],[N.E,1],[N.D,2]]},
     {text:'数来数去数不清', notes:[[N.E,1],[N.E,1],[N.D,1],[N.D,1],[N.C,1],[N.D,1],[N.E,2]]},
     {text:'挂在天上当灯笼', notes:[[N.D,1],[N.E,1],[N.G,1],[N.G,1],[N.E,1],[N.D,1],[N.C,2]]}
   ]},
  {id:'hudie', title:'小蝴蝶', cover:'butterfly',
   scene:sceneSVG('day',[{k:'butterfly',x:70,y:34,w:72},{k:'flower',x:150,y:88,w:66},{k:'flower',x:222,y:96,w:54}]),
   lines:[
     {text:'小蝴蝶', notes:[[N.C,1],[N.E,1],[N.G,2]]},
     {text:'穿花衣', notes:[[N.G,1],[N.E,1],[N.C,2]]},
     {text:'飞到东来飞到西', notes:[[N.E,1],[N.G,1],[N.A,1],[N.G,1],[N.E,1],[N.G,1],[N.D,2]]},
     {text:'落在花心歇一歇', notes:[[N.D,1],[N.E,1],[N.G,1],[N.E,1],[N.D,1],[N.C,1],[N.C,2]]},
     {text:'飞呀飞呀真欢喜', notes:[[N.C5,1],[N.C5,1],[N.A,1],[N.A,1],[N.G,1],[N.E,1],[N.C,2]]}
   ]}
];
const Rhyme = {id:null, playing:false};
function renderRhymeList(){
  go('rhyme');
  $('#wrap-rhyme').classList.remove('is-quiz');
  $('#wrap-rhyme').classList.add('is-list');
  const list = ageList(RHYMES,'rhyme');
  $('#wrap-rhyme').innerHTML = '<div class="sticker-head">'+icon('music',22)+'选一首儿歌，跟着亮词唱'+randBtn('rhyme')+'</div>'+
    '<div class="chart-empty">'+ageNote(list.length)+'</div>'+
    todayBox('rhyme', list, '--pink', '唱')+
    list.map(r=>'<button class="learn-card" type="button" data-rhyme="'+r.id+'" style="--c:var(--pink);--cd:var(--pink-d)">'+
      (S.learned.rhyme.includes(r.id)?'<span class="learn-badge">已学</span>':'')+
      '<span class="lc-art">'+ART[r.cover]()+'</span><span class="lc-txt"><b>'+r.title+'</b><i>'+r.lines.length+' 句 · 卡拉OK跟唱'+(isHard('rhyme',r.id)?' · 进阶':'')+'</i></span>'+
      '<span class="lc-go">'+icon('replay',20)+'</span></button>').join('');
  $('#wrap-rhyme').onclick = e=>{
    const rb = e.target.closest('[data-rand]');
    if(rb){ AudioFX.click(); openRandom('rhyme'); return; }
    const b = e.target.closest('[data-rhyme]');
    if(b){ AudioFX.click(); openRhyme(b.dataset.rhyme); }
  };
  speak(nm('{n}，点一首歌。'));
}
function openRhyme(id){ Rhyme.id=id; Rhyme.playing=false; $('#wrap-rhyme').classList.remove('is-list','is-quiz'); renderRhyme(); }
function highlightRhyme(i){
  document.querySelectorAll('#wrap-rhyme .rhyme-line').forEach((el,j)=>{
    el.classList.toggle('on', j===i);
    el.classList.toggle('done', j<i);
  });
}
function probeSong(id){
  const btn = ()=>document.querySelector('#wrap-rhyme [data-action="r-song"]');
  if(SONG_HAS[id]){ const el=btn(); if(el) el.hidden=false; return; }
  const a = new Audio('audio/r_'+id+'.mp3');
  a.preload = 'metadata';
  a.onloadedmetadata = ()=>{ SONG_HAS[id]=true; const el=btn(); if(el && Rhyme.id===id) el.hidden=false; };
  a.onerror = ()=>{ SONG_HAS[id]=false; };
  a.load();
}
function stopRhyme(){
  clearTimers(); Rhyme.playing=false;
  if(songEl){ try{ songEl.pause(); }catch(e){} }
  document.querySelectorAll('#wrap-rhyme .rhyme-line').forEach(el=>el.classList.remove('on','done'));
  const b = $('#wrap-rhyme [data-action="r-play"]');
  if(b) b.innerHTML = icon('soundOn',20)+'播放跟唱';
  const s = $('#wrap-rhyme [data-action="r-song"]');
  if(s) s.innerHTML = icon('music',20)+'听演唱';
}
function renderRhyme(){
  const r = RHYMES.find(x=>x.id===Rhyme.id);
  const wrap = $('#wrap-rhyme');
  wrap.innerHTML =
    '<div class="read-scene">'+r.scene+'</div>'+
    '<div class="read-title">'+r.title+'</div>'+
    '<div class="rhyme-lines">'+r.lines.map((ln,i)=>'<div class="rhyme-line">'+ln.text+'</div>').join('')+'</div>'+
    '<div class="read-btns">'+
      '<button class="m-btn" type="button" data-action="r-play" style="--c:var(--pink);--cd:var(--pink-d)">'+icon('soundOn',20)+'播放跟唱</button>'+
      '<button class="m-btn" type="button" data-action="r-song" hidden style="--c:var(--grape);--cd:#6B3FA8">'+icon('music',20)+'听演唱</button>'+
      '<button class="m-btn" type="button" data-action="r-list" style="--c:var(--sand);--cd:#D9C9AE">'+icon('book',20)+'换一首</button>'+
    '</div>';
  probeSong(r.id);
  wrap.onclick = e=>{
    const a = e.target.closest('[data-action]');
    if(!a) return;
    AudioFX.click();
    if(a.dataset.action==='r-list'){ stopRhyme(); renderRhymeList(); return; }
    if(a.dataset.action==='r-song'){
      if(Rhyme.playing){ stopRhyme(); return; }
      if(!SONG_HAS[r.id]){ probeSong(r.id); return; }
      Rhyme.playing=true;
      a.innerHTML = icon('soundOff',20)+'停止';
      if(!songEl) songEl = new Audio();
      songEl.onended = ()=>{ stopRhyme(); markLearned('rhyme',Rhyme.id); completeGame('rhyme', Rhyme.id); };
      songEl.onerror = ()=>{ stopRhyme(); };
      songEl.src = 'audio/r_'+r.id+'.mp3';
      const startSong = ()=>{
        const total = isFinite(songEl.duration) && songEl.duration>0 ? songEl.duration*1000 : r.lines.length*2600;
        const per = total/r.lines.length;
        r.lines.forEach((ln,li)=>later(()=>{ if(Rhyme.playing) highlightRhyme(li); }, 150+li*per));
      };
      if(isFinite(songEl.duration) && songEl.duration>0) startSong();
      else songEl.onloadedmetadata = ()=>{ if(Rhyme.playing) startSong(); };
      songEl.play().catch(()=>{ stopRhyme(); });
      return;
    }
    if(a.dataset.action==='r-play'){
      if(Rhyme.playing){ stopRhyme(); return; }
      Rhyme.playing=true;
      a.innerHTML = icon('soundOff',20)+'停止';
      const beat=480; let t=140;
      r.lines.forEach((ln,li)=>{
        later(()=>highlightRhyme(li), t);
        ln.notes.forEach(nt=>{ later(()=>AudioFX.piano(nt[0]), t); t += nt[1]*beat; });
        t += 280;
      });
      later(()=>{
        stopRhyme();
        markLearned('rhyme',Rhyme.id);
        completeGame('rhyme', Rhyme.id);
      }, t+300);
    }
  };
  speak(r.title+'。点播放。');
}
