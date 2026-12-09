// 奇趣乐园 · rhyme.js —— 由 index.html 单文件按模块拆出，加载顺序见 index.html 底部的 script 标签
/* ================= 儿歌园 ================= */
const N = {C:261.63,D:293.66,E:329.63,F:349.23,G:392,A:440,B:493.88,C5:523.25,D5:587.33,E5:659.25,Bb:466.16,F3:174.61,G3:196,A3:220,B3:246.94};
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
     {text:'真奇怪', notes:[[N.C,1],[N.G3,1],[N.C,2]]},
     {text:'真奇怪', notes:[[N.C,1],[N.G3,1],[N.C,2]]}
   ]},
  {id:'stars', title:'小星星', cover:'star',
   scene:sceneSVG('night',[{k:'star',x:56,y:26,w:62},{k:'star',x:148,y:52,w:46},{k:'star',x:220,y:22,w:54}]),
   lines:[
     {text:'一闪一闪亮晶晶', notes:[[N.C,1],[N.C,1],[N.G,1],[N.G,1],[N.A,1],[N.A,1],[N.G,2]]},
     {text:'满天都是小星星', notes:[[N.F,1],[N.F,1],[N.E,1],[N.E,1],[N.D,1],[N.D,1],[N.C,2]]},
     {text:'挂在天空放光明', notes:[[N.G,1],[N.G,1],[N.F,1],[N.F,1],[N.E,1],[N.E,1],[N.D,2]]},
     {text:'好像许多小眼睛', notes:[[N.G,1],[N.G,1],[N.F,1],[N.F,1],[N.E,1],[N.E,1],[N.D,2]]},
     {text:'一闪一闪亮晶晶', notes:[[N.C,1],[N.C,1],[N.G,1],[N.G,1],[N.A,1],[N.A,1],[N.G,2]]},
     {text:'满天都是小星星', notes:[[N.F,1],[N.F,1],[N.E,1],[N.E,1],[N.D,1],[N.D,1],[N.C,2]]}
   ]},
  {id:'carrot', title:'拔萝卜', cover:'carrot',
   scene:sceneSVG('field',[{k:'rabbit',x:36,y:54,w:76},{k:'carrot',x:128,y:58,w:64},{k:'bear',x:198,y:50,w:82}]),
   beat:.6,
   lines:[
     {text:'拔萝卜', notes:[[N.G3,1.5],[N.A3,.5],[N.C,1],[N.E,1.5],[N.D,.5],[N.C,1]]},
     {text:'拔萝卜', notes:[[N.G3,1.5],[N.A3,.5],[N.C,1],[N.E,1.5],[N.D,.5],[N.C,1]]},
     {text:'嘿呦嘿呦拔萝卜', notes:[[N.G,.5],[N.G,.5],[N.G,.5],[N.G,.5],[N.D,1],[N.E,1],[N.D,2]]},
     {text:'嘿呦嘿呦拔不动', notes:[[N.G,.5],[N.G,.5],[N.G,.5],[N.G,.5],[N.D,1],[N.E,1],[N.D,2]]},
     {text:'老婆婆', notes:[[N.G3,1.5],[N.A3,.5],[N.C,1]]},
     {text:'快快来', notes:[[N.E,1.5],[N.D,.5],[N.C,1]]},
     {text:'快来帮我们拔萝卜', notes:[[N.G,.5],[N.G,.5],[N.G,.5],[N.G,.5],[N.D,1],[N.E,1],[N.C,2]]},
     {text:'小姑娘', notes:[[N.G3,1.5],[N.A3,.5],[N.C,1]]},
     {text:'快快来', notes:[[N.E,1.5],[N.D,.5],[N.C,1]]},
     {text:'快来帮我们拔萝卜', notes:[[N.G,.5],[N.G,.5],[N.G,.5],[N.G,.5],[N.D,1],[N.E,1],[N.C,2]]},
     {text:'小黄狗', notes:[[N.G3,1.5],[N.A3,.5],[N.C,1]]},
     {text:'快快来', notes:[[N.E,1.5],[N.D,.5],[N.C,1]]},
     {text:'快来帮我们拔萝卜', notes:[[N.G,.5],[N.G,.5],[N.G,.5],[N.G,.5],[N.D,1],[N.E,1],[N.C,2]]},
     {text:'小花猫', notes:[[N.G3,1.5],[N.A3,.5],[N.C,1]]},
     {text:'快快来', notes:[[N.E,1.5],[N.D,.5],[N.C,1]]},
     {text:'快来帮我们拔萝卜', notes:[[N.G,.5],[N.G,.5],[N.G,.5],[N.G,.5],[N.D,1],[N.E,1],[N.C,2]]}
   ]},
  {id:'friends', title:'找朋友', cover:'bear',
   scene:sceneSVG('day',[{k:'bear',x:44,y:54,w:82},{k:'duck',x:176,y:66,w:66},{k:'heart',x:126,y:14,w:44}]),
   beat:.55,
   lines:[
     {text:'找呀找呀找朋友', notes:[[N.G,.5],[N.A,.5],[N.G,.5],[N.A,.5],[N.G,.5],[N.A,.5],[N.G,1]]},
     {text:'找到一个好朋友', notes:[[N.G,.5],[N.C5,.5],[N.B,.5],[N.A,.5],[N.G,.5],[N.G,.5],[N.E,1]]},
     {text:'敬个礼呀握握手', notes:[[N.G,.5],[N.G,.5],[N.E,.5],[N.G,.5],[N.G,.5],[N.E,1]]},
     {text:'你是我的好朋友', notes:[[N.D,.5],[N.F,.5],[N.E,.5],[N.D,.5],[N.C,.5],[N.E,.5],[N.C,1]]}
   ]},
  {id:'ducks', title:'数鸭子', cover:'duck',
   scene:sceneSVG('water',[{k:'bridge',x:30,y:52,w:104},{k:'duck',x:150,y:88,w:60},{k:'duck',x:224,y:96,w:52}]),
   beat:.55,
   lines:[
     {text:'门前大桥下', notes:[[N.E,1],[N.C,1],[N.E,.5],[N.E,.5],[N.C,1]]},
     {text:'游过一群鸭', notes:[[N.E,.5],[N.E,.5],[N.G,.5],[N.A,.5],[N.G,2]]},
     {text:'快来快来数一数', notes:[[N.A,.5],[N.A,.5],[N.A,.5],[N.G,.5],[N.F,.5],[N.F,.5],[N.F,1]]},
     {text:'二四六七八', notes:[[N.D,.5],[N.E,.5],[N.D,.5],[N.C,.5],[N.D,2]]},
     {text:'咕嘎咕嘎', notes:[[N.E,1],[N.C,1],[N.E,1],[N.C,1]]},
     {text:'真呀真多呀', notes:[[N.E,.5],[N.E,.5],[N.G,.5],[N.A,.5],[N.A,2]]},
     {text:'数不清到底多少鸭', notes:[[N.C5,1],[N.G,.5],[N.G,.5],[N.A,1],[N.E,1],[N.D,.5],[N.C,.5],[N.D,.5],[N.E,.5],[N.G,2]]},
     {text:'数不清到底多少鸭', notes:[[N.C5,1],[N.G,.5],[N.G,.5],[N.A,1],[N.E,1],[N.D,.5],[N.C,.5],[N.D,.5],[N.E,.5],[N.C,2]]},
     {text:'赶鸭老爷爷', notes:[[N.E,1],[N.C,1],[N.E,.5],[N.E,.5],[N.C,1]]},
     {text:'胡子白花花', notes:[[N.E,.5],[N.E,.5],[N.G,.5],[N.A,.5],[N.G,2]]},
     {text:'唱呀唱着家乡戏', notes:[[N.A,.5],[N.A,.5],[N.A,.5],[N.G,.5],[N.F,.5],[N.F,.5],[N.F,1]]},
     {text:'还会说笑话', notes:[[N.D,.5],[N.E,.5],[N.D,.5],[N.C,.5],[N.D,2]]},
     {text:'小孩小孩', notes:[[N.E,1],[N.C,1],[N.E,1],[N.C,1]]},
     {text:'快快上学校', notes:[[N.E,.5],[N.E,.5],[N.G,.5],[N.A,.5],[N.A,2]]},
     {text:'别考个鸭蛋抱回家', notes:[[N.C5,1],[N.G,.5],[N.G,.5],[N.A,1],[N.E,1],[N.D,.5],[N.C,.5],[N.D,.5],[N.E,.5],[N.G,2]]},
     {text:'别考个鸭蛋抱回家', notes:[[N.C5,1],[N.G,.5],[N.G,.5],[N.A,1],[N.E,1],[N.D,.5],[N.C,.5],[N.D,.5],[N.E,.5],[N.C,2]]}
   ]},
  {id:'painter', title:'粉刷匠', cover:'person',
   scene:sceneSVG('day',[{k:'person',x:50,y:40,w:86},{k:'rainbow',x:166,y:34,w:100}]),
   lines:[
     {text:'我是一个粉刷匠', notes:[[N.G,.5],[N.E,.5],[N.G,.5],[N.E,.5],[N.G,.5],[N.E,.5],[N.C,1]]},
     {text:'粉刷本领强', notes:[[N.D,.5],[N.F,.5],[N.E,.5],[N.D,.5],[N.G,2]]},
     {text:'我要把那新房子', notes:[[N.G,.5],[N.E,.5],[N.G,.5],[N.E,.5],[N.G,.5],[N.E,.5],[N.C,1]]},
     {text:'刷得更漂亮', notes:[[N.D,.5],[N.F,.5],[N.E,.5],[N.D,.5],[N.C,2]]},
     {text:'刷了房顶又刷墙', notes:[[N.D,.5],[N.D,.5],[N.F,.5],[N.F,.5],[N.E,.5],[N.C,.5],[N.G,1]]},
     {text:'刷子飞舞忙', notes:[[N.D,.5],[N.F,.5],[N.E,.5],[N.D,.5],[N.G,2]]},
     {text:'哎呀我的小鼻子', notes:[[N.G,.5],[N.E,.5],[N.G,.5],[N.E,.5],[N.G,.5],[N.E,.5],[N.C,1]]},
     {text:'变呀变了样', notes:[[N.D,.5],[N.F,.5],[N.E,.5],[N.D,.5],[N.C,2]]}
   ]},
  {id:'bday', title:'生日快乐', cover:'gift',
   scene:sceneSVG('day',[{k:'bear',x:36,y:54,w:82},{k:'gift',x:134,y:64,w:64},{k:'heart',x:222,y:36,w:48}]),
   lines:[
     {text:'祝你生日快乐', notes:[[261.63,.9],[261.63,.27],[293.66,1.21],[261.63,1.21],[349.23,1.21],[329.63,1.84]]},
     {text:'祝你生日快乐', notes:[[261.63,.9],[261.63,.27],[293.66,1.21],[261.63,1.21],[392,1.21],[349.23,1.84]]},
     {text:'祝你生日快乐', notes:[[261.63,.9],[261.63,.27],[523.25,1.21],[440,1.21],[349.23,.9],[349.23,.27],[329.63,1.21],[293.66,1.21]]},
     {text:'祝你生日快乐', notes:[[466.16,.9],[466.16,.27],[440,1.21],[349.23,1.21],[392,1.21],[349.23,2.46]]}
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
   scene:sceneSVG('night',[{k:'bed',x:70,y:58,w:110},{k:'moon',x:220,y:14,w:52},{k:'star',x:40,y:24,w:34}]),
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
   scene:sceneSVG('day',[{k:'person',x:40,y:46,w:80},{k:'heart',x:130,y:14,w:42},{k:'balloon',x:200,y:66,w:56}]),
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
   scene:sceneSVG('day',[{k:'balloon',x:56,y:58,w:64},{k:'flower',x:152,y:64,w:56},{k:'person',x:216,y:50,w:66}]),
   lines:[
     {text:'小皮球', notes:[[N.G,1],[N.E,1],[N.C,2]]},
     {text:'香蕉梨', notes:[[N.E,1],[N.D,1],[N.C,2]]},
     {text:'马兰开花二十一', notes:[[N.G,1],[N.G,1],[N.A,1],[N.G,1],[N.E,1],[N.D,1],[N.C,2]]},
     {text:'二五六', notes:[[N.C,1],[N.D,1],[N.E,2]]},
     {text:'二五七', notes:[[N.E,1],[N.D,1],[N.C,2]]},
     {text:'二八二九三十一', notes:[[N.D,1],[N.E,1],[N.G,1],[N.E,1],[N.D,1],[N.C,1],[N.C,2]]}
   ]},
  {id:'sanlun', title:'三轮车', cover:'person',
   scene:sceneSVG('day',[{k:'person',x:36,y:50,w:72},{k:'balloon',x:136,y:66,w:56},{k:'tree',x:208,y:34,w:76}]),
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
   scene:sceneSVG('day',[{k:'peach',x:126,y:62,w:60},{k:'cat',x:40,y:62,w:76},{k:'rabbit',x:180,y:64,w:74}]),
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
   ]},
  {id:'jingle', title:'铃儿响叮当', cover:'gift',
   scene:sceneSVG('night',[{k:'star',x:40,y:12,w:44},{k:'star',x:180,y:8,w:50},{k:'moon',x:15,y:40,w:45},{k:'house',x:110,y:55,w:100}]),
   beat:.5,
   lines:[
     {text:'叮叮当 叮叮当', notes:[[N.E,.5],[N.E,.5],[N.E,1],[N.E,.5],[N.E,.5],[N.E,1]]},
     {text:'铃儿响叮当', notes:[[N.E,.5],[N.G,.5],[N.C,.5],[N.D,.5],[N.E,1.5]]},
     {text:'我们滑雪多快乐', notes:[[N.F,.5],[N.F,.5],[N.F,.5],[N.F,.5],[N.F,.5],[N.E,.5],[N.E,1]]},
     {text:'我们坐在雪橇上', notes:[[N.E,.5],[N.E,.5],[N.D,.5],[N.D,.5],[N.E,.5],[N.D,.5],[N.G,1.5]]},
     {text:'叮叮当 叮叮当', notes:[[N.E,.5],[N.E,.5],[N.E,1],[N.E,.5],[N.E,.5],[N.E,1]]},
     {text:'铃儿响叮当', notes:[[N.E,.5],[N.G,.5],[N.C,.5],[N.D,.5],[N.E,1.5]]},
     {text:'我们滑雪多快乐', notes:[[N.F,.5],[N.F,.5],[N.F,.5],[N.F,.5],[N.F,.5],[N.E,.5],[N.E,1]]},
     {text:'我们坐在雪橇上', notes:[[N.E,.5],[N.E,.5],[N.D,.5],[N.D,.5],[N.E,.5],[N.D,.5],[N.G,1.5]]}
   ]},
  {id:'bridge', title:'伦敦桥塌了', cover:'bridge',
   scene:sceneSVG('water',[{k:'sun',x:20,y:8,w:46},{k:'bridge',x:105,y:35,w:120},{k:'boat',x:25,y:65,w:100}]),
   lines:[
     {text:'伦敦桥呀要塌了', notes:[[392,.59],[440,.27],[392,.59],[349.23,.59],[329.63,.59],[349.23,.59],[392,1.21]]},
     {text:'要塌了，要塌了', notes:[[293.66,.59],[329.63,.59],[349.23,1.21],[329.63,.59],[349.23,.59],[392,1.21]]},
     {text:'伦敦桥呀要塌了', notes:[[392,.59],[440,.27],[392,.59],[349.23,.59],[329.63,.59],[349.23,.59],[392,1.21]]},
     {text:'我亲爱的朋友', notes:[[293.66,.9],[392,.9],[329.63,.59],[261.63,1.84]]},
     {text:'伦敦桥呀要塌了', notes:[[392,.59],[440,.27],[392,.59],[349.23,.59],[329.63,.59],[349.23,.59],[392,1.21]]},
     {text:'要塌了，要塌了', notes:[[293.66,.59],[329.63,.59],[349.23,1.21],[329.63,.59],[349.23,.59],[392,1.21]]},
     {text:'伦敦桥呀要塌了', notes:[[392,.59],[440,.27],[392,.59],[349.23,.59],[329.63,.59],[349.23,.59],[392,1.21]]},
     {text:'我亲爱的朋友', notes:[[293.66,.9],[392,.9],[329.63,.59],[261.63,1.84]]}
   ]},
  {id:'lamb', title:'玛丽有只小羊羔', cover:'sheep',
   scene:sceneSVG('day',[{k:'sun',x:180,y:10,w:44},{k:'sheep',x:45,y:58,w:100},{k:'sheep',x:160,y:68,w:80},{k:'grass',x:15,y:85,w:60}]),
   lines:[
     {text:'玛丽有只小羊羔', notes:[[440,0.9],[392,0.27],[349.23,0.59],[392,0.59],[440,0.59],[440,0.59],[440,1.21]]},
     {text:'小羊羔', notes:[[392,0.59],[392,0.59],[392,1.21]]},
     {text:'小羊羔', notes:[[440,0.59],[523.25,0.59],[523.25,1.21]]},
     {text:'玛丽有只小羊羔', notes:[[440,0.9],[392,0.27],[349.23,0.59],[392,0.59],[440,0.59],[440,0.59],[440,1.21]]},
     {text:'它的毛儿雪白', notes:[[392,0.59],[392,0.59],[440,0.9],[392,0.27],[349.23,2.46]]},
     {text:'玛丽走到哪儿', notes:[[440,0.9],[392,0.27],[349.23,0.59],[392,0.59],[440,0.59],[440,0.59],[440,1.21]]},
     {text:'小羊羔', notes:[[392,0.59],[392,0.59],[392,1.21]]},
     {text:'小羊羔', notes:[[440,0.59],[523.25,0.59],[523.25,1.21]]},
     {text:'玛丽走到哪儿', notes:[[440,0.9],[392,0.27],[349.23,0.59],[392,0.59],[440,0.59],[440,0.59],[440,1.21]]},
     {text:'它也跟到哪儿', notes:[[392,0.59],[392,0.59],[440,0.9],[392,0.27],[349.23,2.46]]}
   ]},
  {id:'boat', title:'划小船', cover:'boat',
   scene:sceneSVG('water',[{k:'sun',x:190,y:8,w:48},{k:'boat',x:70,y:54,w:115},{k:'duck',x:25,y:80,w:55}]),
   lines:[
     {text:'划呀划小船', notes:[[N.C,1],[N.C,1],[N.C,1],[N.D,1],[N.E,2]]},
     {text:'河水慢慢流', notes:[[N.E,1],[N.D,1],[N.E,1],[N.F,1],[N.G,2]]},
     {text:'笑哈哈', notes:[[N.C,0.5],[N.C,0.5],[N.C,0.5]]},
     {text:'笑哈哈', notes:[[N.G,0.5],[N.G,0.5],[N.G,0.5]]},
     {text:'笑哈哈', notes:[[N.E,0.5],[N.E,0.5],[N.E,0.5]]},
     {text:'笑哈哈', notes:[[N.C,0.5],[N.C,0.5],[N.C,0.5]]},
     {text:'水上真好玩', notes:[[N.G,1],[N.F,1],[N.E,1],[N.D,1],[N.C,3]]}
   ]},
  {id:'newyear', title:'新年好', cover:'flag',
   scene:sceneSVG('day',[{k:'flag',x:25,y:72,w:50},{k:'gift',x:150,y:62,w:60},{k:'star',x:105,y:10,w:40}]),
   lines:[
     {text:'新年好呀', notes:[[N.C,1],[N.C,1],[N.G,1],[N.G,1]]},
     {text:'新年好', notes:[[N.A,1],[N.A,1],[N.G,3]]},
     {text:'祝贺大家', notes:[[N.F,1],[N.F,1],[N.E,1],[N.E,1]]},
     {text:'新年好', notes:[[N.D,1],[N.D,1],[N.C,3]]},
     {text:'我们唱歌', notes:[[N.C,1],[N.C,1],[N.G,1],[N.G,1]]},
     {text:'我们跳舞', notes:[[N.A,1],[N.A,1],[N.G,3]]},
     {text:'祝贺大家', notes:[[N.F,1],[N.F,1],[N.E,1],[N.E,1]]},
     {text:'新年好', notes:[[N.D,1],[N.D,1],[N.C,3]]}
   ]},
  {id:'songbie', title:'送别', cover:'tree',
   scene:sceneSVG('day',[{k:'mountain',x:130,y:25,w:120},{k:'tree',x:35,y:48,w:85},{k:'goose',x:30,y:82,w:50}]),
   beat:.8,
   lines:[
     {text:'长亭外', notes:[[N.G,1],[N.E,.5],[N.G,.5],[N.C5,2]]},
     {text:'古道边', notes:[[N.A,1],[N.C5,1],[N.G,2]]},
     {text:'芳草碧连天', notes:[[N.G,1],[N.C,.5],[N.D,.5],[N.E,1],[N.D,.5],[N.C,.5],[N.D,2]]},
     {text:'晚风拂柳', notes:[[N.G,1],[N.E,.5],[N.G,.5],[N.C5,1.5],[N.B,.5]]},
     {text:'笛声残', notes:[[N.A,1],[N.C5,1],[N.G,2]]},
     {text:'夕阳山外山', notes:[[N.G,1],[N.D,1],[N.E,1],[N.F,1.5],[N.B3,.5],[N.C,2]]},
     {text:'天之涯', notes:[[N.A,1],[N.C5,1],[N.C5,2]]},
     {text:'地之角', notes:[[N.B,1],[N.A,.5],[N.B,.5],[N.C5,2]]},
     {text:'知交半零落', notes:[[N.A,.5],[N.B,.5],[N.C5,.5],[N.A,.5],[N.A,.5],[N.G,.5],[N.E,.5],[N.C,.5],[N.D,2]]},
     {text:'一壶浊酒', notes:[[N.G,1],[N.E,.5],[N.G,.5],[N.C5,1.5],[N.B,.5]]},
     {text:'尽余欢', notes:[[N.A,1],[N.C5,1],[N.G,2]]},
     {text:'今宵别梦寒', notes:[[N.G,1],[N.D,1],[N.E,1],[N.F,1.5],[N.B3,.5],[N.C,2]]}
   ]},
  {id:'shuijiao', title:'快快起床', cover:'star',
   scene:sceneSVG('day',[{k:'sun',x:30,y:12,w:50},{k:'star',x:160,y:15,w:42},{k:'bed',x:85,y:58,w:95}]),
   beat:.5,
   lines:[
     {text:'快快起床', notes:[[N.C,1],[N.D,1],[N.E,1],[N.C,2]]},
     {text:'快快起床', notes:[[N.C,1],[N.D,1],[N.E,1],[N.C,2]]},
     {text:'小宝宝', notes:[[N.E,1],[N.F,1],[N.G,2]]},
     {text:'小宝宝', notes:[[N.E,1],[N.F,1],[N.G,2]]},
     {text:'钟声已经响了', notes:[[N.G,1],[N.A,1],[N.G,1],[N.F,1],[N.E,1],[N.C,2]]},
     {text:'钟声已经响了', notes:[[N.G,1],[N.A,1],[N.G,1],[N.F,1],[N.E,1],[N.C,2]]},
     {text:'叮叮当', notes:[[N.C,1],[N.G,1],[N.C,2]]},
     {text:'叮叮当', notes:[[N.C,1],[N.G,1],[N.C,2]]}
   ]},
  {id:'maibao', title:'卖报歌', cover:'person',
   scene:sceneSVG('day',[{k:'sun',x:20,y:10,w:45},{k:'person',x:90,y:52,w:70},{k:'hills',x:155,y:50,w:120}]),
   beat:.55,
   lines:[
     {text:'啦啦啦', notes:[[N.C5,.5],[N.C5,.5],[N.C5,.5]]},
     {text:'啦啦啦', notes:[[N.C5,.5],[N.C5,.5],[N.C5,.5]]},
     {text:'我是卖报的', notes:[[N.A,.5],[N.C5,.5],[N.D5,.5],[N.C5,.5],[N.A,.5]]},
     {text:'小行家', notes:[[N.G,.5],[N.A,.5],[N.C5,1]]},
     {text:'不等天明去', notes:[[N.C5,.5],[N.A,.5],[N.C5,.5],[N.A,.5],[N.G,.5]]},
     {text:'等派报', notes:[[N.F,1],[N.A,.5],[N.G,1]]},
     {text:'一面走', notes:[[N.A,.5],[N.A,.5],[N.G,1]]},
     {text:'一面叫', notes:[[N.D,.5],[N.F,.5],[N.G,1]]},
     {text:'今天的', notes:[[N.D5,.5],[N.D5,.5],[N.C5,1]]},
     {text:'新闻', notes:[[N.A,.5],[N.D5,1],[N.C5,.5]]},
     {text:'真正好', notes:[[N.C5,.5],[N.A,.5],[N.G,.5],[N.A,.5],[N.C5,2]]},
     {text:'七个铜板', notes:[[N.C5,.5],[N.A,.5],[N.G,.5],[N.A,.5]]},
     {text:'就买', notes:[[N.C5,.5],[N.A,.5],[N.G,.5],[N.A,.5]]},
     {text:'两份', notes:[[N.D,.5],[N.F,.5],[N.G,.5],[N.A,.5]]},
     {text:'报', notes:[[N.F,2]]},
     {text:'啦啦啦', notes:[[N.C5,.5],[N.C5,.5],[N.C5,.5]]},
     {text:'啦啦啦', notes:[[N.C5,.5],[N.C5,.5],[N.C5,.5]]},
     {text:'我是卖报的', notes:[[N.A,.5],[N.C5,.5],[N.D5,.5],[N.C5,.5],[N.A,.5]]},
     {text:'小行家', notes:[[N.G,.5],[N.A,.5],[N.C5,1]]},
     {text:'大风大雨里', notes:[[N.C5,.5],[N.A,.5],[N.C5,.5],[N.A,.5],[N.G,.5]]},
     {text:'满街跑', notes:[[N.F,1],[N.A,.5],[N.G,1]]},
     {text:'走不好', notes:[[N.A,.5],[N.A,.5],[N.G,1]]},
     {text:'滑一跤', notes:[[N.D,.5],[N.F,.5],[N.G,1]]},
     {text:'满身的', notes:[[N.D5,.5],[N.D5,.5],[N.C5,1]]},
     {text:'泥水', notes:[[N.A,.5],[N.D5,1],[N.C5,.5]]},
     {text:'惹人笑', notes:[[N.C5,.5],[N.A,.5],[N.G,.5],[N.A,.5],[N.C5,2]]},
     {text:'饥饿寒冷', notes:[[N.C5,.5],[N.A,.5],[N.G,.5],[N.A,.5]]},
     {text:'只有我', notes:[[N.C5,.5],[N.A,.5],[N.G,.5],[N.A,.5]]},
     {text:'知道', notes:[[N.D,.5],[N.F,.5],[N.G,.5],[N.A,.5],[N.F,2]]},
     {text:'啦啦啦', notes:[[N.C5,.5],[N.C5,.5],[N.C5,.5]]},
     {text:'啦啦啦', notes:[[N.C5,.5],[N.C5,.5],[N.C5,.5]]},
     {text:'我是卖报的', notes:[[N.A,.5],[N.C5,.5],[N.D5,.5],[N.C5,.5],[N.A,.5]]},
     {text:'小行家', notes:[[N.G,.5],[N.A,.5],[N.C5,1]]},
     {text:'耐饥耐寒地', notes:[[N.C5,.5],[N.A,.5],[N.C5,.5],[N.A,.5],[N.G,.5]]},
     {text:'满街跑', notes:[[N.F,1],[N.A,.5],[N.G,1]]},
     {text:'吃不饱', notes:[[N.A,.5],[N.A,.5],[N.G,1]]},
     {text:'睡不好', notes:[[N.D,.5],[N.F,.5],[N.G,1]]},
     {text:'痛苦的', notes:[[N.D5,.5],[N.D5,.5],[N.C5,1]]},
     {text:'生活', notes:[[N.A,.5],[N.D5,1],[N.C5,.5]]},
     {text:'向谁告', notes:[[N.C5,.5],[N.A,.5],[N.G,.5],[N.A,.5],[N.C5,2]]},
     {text:'总有一天', notes:[[N.C5,.5],[N.A,.5],[N.G,.5],[N.A,.5]]},
     {text:'光明', notes:[[N.C5,.5],[N.A,.5],[N.G,.5],[N.A,.5]]},
     {text:'会来', notes:[[N.D,.5],[N.F,.5],[N.G,.5],[N.A,.5]]},
     {text:'到', notes:[[N.F,2]]}
   ]},
  {id:'xiaotuzi', title:'小兔子乖乖', cover:'rabbit',
   scene:sceneSVG('day',[{k:'rabbit',x:40,y:42,w:80},{k:'door',x:150,y:42,w:80},{k:'wolf',x:210,y:42,w:80}]),
   lines:[
     {text:'小兔子乖乖', notes:[[N.G,1],[N.C5,1],[N.A,1],[N.G,1],[N.G,2]]},
     {text:'把门儿开开', notes:[[N.E,1],[N.G,1],[N.A,1],[N.C5,1],[N.G,1],[N.G,2]]},
     {text:'快点儿开开', notes:[[N.A,1],[N.G,1],[N.E,1],[N.D,1],[N.D,2]]},
     {text:'我要进来', notes:[[N.E,1],[N.G,1],[N.E,1],[N.D,1],[N.E,1],[N.C,2]]},
     {text:'不开不开我不开', notes:[[N.A,1],[N.G,1],[N.A,1],[N.G,1],[N.E,1],[N.A,1],[N.G,2]]},
     {text:'妈妈没回来', notes:[[N.G,1],[N.G,1],[N.E,1],[N.D,1],[N.C,2]]},
     {text:'谁来也不开', notes:[[N.C,1],[N.C,1],[N.D,1],[N.E,1],[N.C,2]]},
     {text:'小兔子乖乖', notes:[[N.G,1],[N.C5,1],[N.A,1],[N.G,1],[N.G,2]]},
     {text:'把门儿开开', notes:[[N.E,1],[N.G,1],[N.A,1],[N.C5,1],[N.G,1],[N.G,2]]},
     {text:'快点儿开开', notes:[[N.A,1],[N.G,1],[N.E,1],[N.D,1],[N.D,2]]},
     {text:'我要进来', notes:[[N.E,1],[N.G,1],[N.E,1],[N.D,1],[N.E,1],[N.C,2]]},
     {text:'就开就开我就开', notes:[[N.A,1],[N.G,1],[N.A,1],[N.G,1],[N.E,1],[N.A,1],[N.G,2]]},
     {text:'妈妈回来了', notes:[[N.G,1],[N.G,1],[N.E,1],[N.D,1],[N.C,2]]},
     {text:'这就把门开', notes:[[N.C,1],[N.C,1],[N.D,1],[N.E,1],[N.C,2]]}
   ]},
  {id:'diushoujuan', title:'丢手绢', cover:'hand',
   scene:sceneSVG('day',[{k:'person',x:24,y:42,w:76},{k:'person',x:132,y:42,w:76},{k:'person',x:220,y:42,w:76}]),
   beat:.52,
   lines:[
     {text:'丢手绢', notes:[[N.G,.5],[N.E,.5],[N.D,.5],[N.E,.5],[N.G,2]]},
     {text:'丢手绢', notes:[[N.G,.5],[N.E,.5],[N.D,.5],[N.E,.5],[N.G,2]]},
     {text:'轻轻地放在', notes:[[N.G,.5],[N.G,.5],[N.E,1],[N.A,1],[N.G,1]]},
     {text:'小朋友的后面', notes:[[N.E,.5],[N.G,.5],[N.E,.5],[N.D,.5],[N.C,1],[N.D,1]]},
     {text:'大家不要告诉他', notes:[[N.E,.5],[N.G,.5],[N.E,.5],[N.D,.5],[N.C,.5],[N.D,.5],[N.E,2]]},
     {text:'快点快点捉住他', notes:[[N.A,1],[N.G,.5],[N.A,.5],[N.G,1],[N.D,.5],[N.E,.5],[N.G,2]]},
     {text:'快点快点捉住他', notes:[[N.A,1],[N.G,.5],[N.A,.5],[N.G,1],[N.D,.5],[N.E,.5],[N.C,2]]}
   ]},
  {id:'xiaoyanzi', title:'小燕子', cover:'swallow',
   scene:sceneSVG('day',[{k:'swallow',x:60,y:6,w:60},{k:'tree',x:150,y:42,w:80},{k:'flower',x:220,y:62,w:60}]),
   beat:.62,
   lines:[
     {text:'小燕子', notes:[[N.E,.5],[N.G,.5],[N.C5,.5],[N.A,.5],[N.G,2]]},
     {text:'穿花衣', notes:[[N.E,.5],[N.G,.5],[N.A,.5],[N.C5,.5],[N.G,2]]},
     {text:'年年春天来这里', notes:[[N.C5,1.5],[N.E5,.5],[N.D5,1],[N.C5,1],[N.D5,.5],[N.C5,.5],[N.A,.5],[N.C5,.5],[N.G,2]]},
     {text:'我问燕子你为啥来', notes:[[N.E,1.5],[N.G,.5],[N.A,1],[N.G,.5],[N.A,.5],[N.C5,1],[N.D5,.5],[N.G,.5],[N.A,2]]},
     {text:'燕子说', notes:[[N.E,.5],[N.D,.5],[N.C,1],[N.D,2]]},
     {text:'这里的春天最美丽', notes:[[N.D,1],[N.D,.5],[N.E,.5],[N.G,1],[N.G,1],[N.C5,1],[N.D5,.5],[N.E5,.5],[N.G,2]]},
     {text:'小燕子', notes:[[N.E,.5],[N.G,.5],[N.C5,.5],[N.A,.5],[N.G,2]]},
     {text:'告诉你', notes:[[N.E,.5],[N.G,.5],[N.A,.5],[N.C5,.5],[N.G,2]]},
     {text:'今年这里', notes:[[N.C5,1.5],[N.E5,.5],[N.D5,1],[N.C5,1]]},
     {text:'更美丽', notes:[[N.D5,.5],[N.C5,.5],[N.A,.5],[N.C5,.5],[N.G,2]]},
     {text:'我们盖起了大工厂', notes:[[N.E,1.5],[N.G,.5],[N.A,1],[N.G,.5],[N.A,.5],[N.C5,1],[N.D5,.5],[N.G,.5],[N.A,2]]},
     {text:'装上了新机器', notes:[[N.E,1.5],[N.C5,.5],[N.A,1],[N.G,1],[N.E,.5],[N.D,.5],[N.C,1],[N.D,2]]},
     {text:'欢迎你长期住在这里', notes:[[N.D,1.5],[N.E,.5],[N.G,2],[N.C5,1.5],[N.E5,.5],[N.D5,1],[N.C5,1],[N.D5,.5],[N.C5,.5],[N.G,.5],[N.A,.5],[N.C5,2]]}
   ]},
  {id:'xiaoluohao', title:'小螺号', cover:'shell',
   scene:sceneSVG('water',[{k:'shell',x:40,y:34,w:70},{k:'boat',x:140,y:24,w:80},{k:'crane',x:230,y:6,w:60},{k:'sun',x:20,y:6,w:44}]),
   beat:.7,
   lines:[
     {text:'小螺号', notes:[[N.A3,.5],[N.E,.5],[N.E,.5]]},
     {text:'嘀嘀嘀吹', notes:[[N.A,.5],[N.E,.5],[N.E,.5],[N.E,1.5]]},
     {text:'海鸥听了展翅飞', notes:[[N.A,.5],[N.E,.5],[N.E,.5],[N.E,.5],[N.E,.5],[N.G,.5],[N.E,1],[N.D,1]]},
     {text:'小螺号', notes:[[N.A3,.5],[N.D,.5],[N.D,.5]]},
     {text:'嘀嘀嘀吹', notes:[[N.A,.5],[N.D,.5],[N.D,.5],[N.D,1.5]]},
     {text:'浪花听了笑微微', notes:[[N.A,.5],[N.D,.5],[N.D,.5],[N.D,.5],[N.D,.5],[N.C,.5],[N.A,1.5]]},
     {text:'小螺号', notes:[[N.A,.5],[N.E,.5],[N.E,.5]]},
     {text:'嘀嘀嘀吹', notes:[[N.A,.5],[N.E,.5],[N.E,.5],[N.E,1.5]]},
     {text:'声声唤船归啰', notes:[[N.A,.5],[N.G,.5],[N.G,.5],[N.E,.5],[N.G,.5],[N.A,1],[N.G,.5],[N.A,.5],[N.G,.5],[N.E,1.5]]},
     {text:'小螺号', notes:[[N.A3,.5],[N.D,.5],[N.D,.5]]},
     {text:'嘀嘀嘀吹', notes:[[N.A,.5],[N.D,.5],[N.D,.5],[N.D,1.5]]},
     {text:'阿爸听了快快回啰', notes:[[N.D,.5],[N.E,.5],[N.D,.5],[N.E,.5],[N.D,.5],[N.C,.5],[N.A3,.5],[N.C,1],[N.C,1]]},
     {text:'茫茫的海滩', notes:[[N.A,1],[N.A,1],[N.G,.5],[N.E,.5],[N.D,.5],[N.A,1.5],[N.A,1]]},
     {text:'蓝蓝的海水', notes:[[N.A,1],[N.A,1],[N.G,.5],[N.E,.5],[N.D,.5],[N.G,1.5],[N.G,1]]},
     {text:'吹起了螺号', notes:[[N.G,1],[N.G,1],[N.A,.5],[N.G,.5],[N.E,.5],[N.D,.5],[N.E,1.5],[N.E,1]]},
     {text:'心里美也', notes:[[N.D,1],[N.D,.5],[N.E,.5],[N.C,.5],[N.C,.5],[N.A,.5],[N.C,1.5],[N.C,1]]}
   ]},
  {id:'chuntianzaina', title:'春天在哪里', cover:'flower',
   scene:sceneSVG('day',[{k:'tree',x:40,y:42,w:80},{k:'flower',x:150,y:62,w:60},{k:'oriole',x:220,y:6,w:56}]),
   beat:.5,
   lines:[
     {text:'春天在哪里呀', notes:[[N.A,.5],[N.A,.5],[N.A,.5],[N.F,.5],[N.C,1],[N.C,1]]},
     {text:'春天在哪里', notes:[[N.A,.5],[N.A,.5],[N.A,.5],[N.F,.5],[N.A,1]]},
     {text:'春天在那青翠的山林里', notes:[[N.C5,.5],[N.C5,.5],[N.A,.5],[N.F,.5],[N.C5,.5],[N.C5,.5],[N.C5,1],[N.D,.5],[N.E,.5],[N.F,.5],[N.A,.5],[N.G,1]]},
     {text:'这里有红花呀', notes:[[N.A,.5],[N.A,.5],[N.A,.5],[N.F,.5],[N.C,1],[N.C,1]]},
     {text:'这里有绿草', notes:[[N.A,.5],[N.A,.5],[N.A,.5],[N.F,.5],[N.A,1]]},
     {text:'还有那会唱歌的小黄鹂', notes:[[N.C5,.5],[N.D5,.5],[N.C5,.5],[N.D5,.5],[N.C5,.5],[N.Bb,.5],[N.A,.5],[N.F,.5],[N.C,1],[N.A,1],[N.G,.5],[N.F,.5]]},
     {text:'嘀哩哩嘀哩 嘀哩哩', notes:[[N.Bb,.5],[N.Bb,.5],[N.Bb,.5],[N.Bb,.5],[N.C5,1],[N.D5,.5],[N.D5,.5],[N.D5,1]]},
     {text:'嘀哩哩嘀哩 嘀哩哩', notes:[[N.G,.5],[N.G,.5],[N.G,.5],[N.G,.5],[N.G,1],[N.C5,2]]},
     {text:'嘀哩哩嘀哩 嘀哩哩', notes:[[N.F,.5],[N.F,.5],[N.F,.5],[N.F,.5],[N.G,1],[N.A,.5],[N.A,.5],[N.A,1]]},
     {text:'嘀哩哩嘀哩 嘀哩哩', notes:[[N.C,.5],[N.C,.5],[N.C,.5],[N.C,.5],[N.C,1],[N.G,2]]},
     {text:'春天在哪里呀', notes:[[N.A,.5],[N.A,.5],[N.A,.5],[N.F,.5],[N.C,1],[N.C,1]]},
     {text:'春天在哪里', notes:[[N.A,.5],[N.A,.5],[N.A,.5],[N.F,.5],[N.A,1]]},
     {text:'春天在那湖水的倒影里', notes:[[N.C5,.5],[N.C5,.5],[N.A,.5],[N.F,.5],[N.C5,.5],[N.C5,.5],[N.C5,1],[N.D,.5],[N.E,.5],[N.F,.5],[N.A,.5],[N.G,1]]},
     {text:'映出红的花呀', notes:[[N.A,.5],[N.A,.5],[N.A,.5],[N.F,.5],[N.C,1],[N.C,1]]},
     {text:'映出绿的草', notes:[[N.A,.5],[N.A,.5],[N.A,.5],[N.F,.5],[N.A,1]]},
     {text:'还有那会唱歌的小黄鹂', notes:[[N.C5,.5],[N.D5,.5],[N.C5,.5],[N.D5,.5],[N.C5,.5],[N.Bb,.5],[N.A,.5],[N.F,.5],[N.C,1],[N.A,1],[N.G,.5],[N.F,.5]]},
     {text:'嘀哩哩嘀哩 嘀哩哩', notes:[[N.Bb,.5],[N.Bb,.5],[N.Bb,.5],[N.Bb,.5],[N.C5,1],[N.D5,.5],[N.D5,.5],[N.D5,1]]},
     {text:'嘀哩哩嘀哩 嘀哩哩', notes:[[N.G,.5],[N.G,.5],[N.G,.5],[N.G,.5],[N.G,1],[N.C5,2]]},
     {text:'嘀哩哩嘀哩 嘀哩哩', notes:[[N.F,.5],[N.F,.5],[N.F,.5],[N.F,.5],[N.G,1],[N.A,.5],[N.A,.5],[N.A,1]]},
     {text:'嘀哩哩嘀哩 嘀哩哩', notes:[[N.C,.5],[N.C,.5],[N.C,.5],[N.C,.5],[N.C,1],[N.G,2]]}
   ]},
  {id:'shishang', title:'世上只有妈妈好', cover:'heart',
   scene:sceneSVG('day',[{k:'woman',x:50,y:42,w:80},{k:'baby',x:150,y:52,w:70},{k:'heart',x:220,y:10,w:50}]),
   beat:.65,
   lines:[
     {text:'世上只有妈妈好', notes:[[N.A,1.5],[N.G,.5],[N.E,1],[N.G,1],[N.C5,1],[N.A,1],[N.G,1],[N.A,1]]},
     {text:'有妈的孩子像块宝', notes:[[N.E,1],[N.G,1],[N.A,1],[N.G,1],[N.E,1],[N.D,1],[N.C,1],[N.A,1],[N.G,1],[N.E,1],[N.D,2]]},
     {text:'投进妈妈的怀抱', notes:[[N.D,1],[N.E,1],[N.G,1],[N.G,1],[N.A,1],[N.E,1.5],[N.D,.5],[N.C,2]]},
     {text:'幸福享不了', notes:[[N.G,1.5],[N.E,.5],[N.D,1],[N.C,1],[N.A,1],[N.C,1],[N.G,2]]},
     {text:'世上只有妈妈好', notes:[[N.A,1.5],[N.G,.5],[N.E,1],[N.G,1],[N.C5,1],[N.A,1],[N.G,1],[N.A,1]]},
     {text:'没妈的孩子像根草', notes:[[N.E,1],[N.G,1],[N.A,1],[N.G,1],[N.E,1],[N.D,1],[N.C,1],[N.A,1],[N.G,1],[N.E,1],[N.D,2]]},
     {text:'离开妈妈的怀抱', notes:[[N.D,1],[N.E,1],[N.G,1],[N.G,1],[N.A,1],[N.E,1.5],[N.D,.5],[N.C,2]]},
     {text:'幸福哪里找', notes:[[N.G,1.5],[N.E,.5],[N.D,1],[N.C,1],[N.A,1],[N.C,1],[N.G,2]]}
   ]},
  {id:'molihua', title:'茉莉花', cover:'flower',
   scene:sceneSVG('day',[{k:'flower',x:40,y:56,w:62},{k:'flower',x:160,y:64,w:56},{k:'butterfly',x:108,y:10,w:46}]),
   beat:.6,
   lines:[
     {text:'好一朵美丽的茉莉花', notes:[[N.E,.5],[N.D,.5],[N.E,.5],[N.G,.5],[N.A,.5],[N.G,.5],[N.C5,.5],[N.A,.5],[N.G,.5],[N.E,.5],[N.G,.5],[N.A,1.5]]},
     {text:'好一朵美丽的茉莉花', notes:[[N.C5,.5],[N.D5,.5],[N.E5,.5],[N.D5,.5],[N.C5,.5],[N.A,.5],[N.C5,.5],[N.G,1.5]]},
     {text:'芬芳美丽满枝桠', notes:[[N.G,.5],[N.E,.5],[N.G,.5],[N.A,.5],[N.C5,.5],[N.D5,.5],[N.E5,1.5]]},
     {text:'又香又白人人夸', notes:[[N.C5,.5],[N.A,.5],[N.G,.5],[N.G,.5],[N.D,.5],[N.E,.5],[N.G,.5],[N.E,.5],[N.D,.5],[N.C,1.5]]},
     {text:'让我来将你摘下', notes:[[N.E,.5],[N.D,.5],[N.C,.5],[N.D,.5],[N.E,.5],[N.G,.5],[N.A,.5],[N.C5,.5],[N.A,.5],[N.G,1.5]]},
     {text:'送给别人家', notes:[[N.G,.5],[N.E,.5],[N.D,.5],[N.E,.5],[N.G,.5],[N.E,.5],[N.D,.5],[N.C,.5],[N.D,.5],[N.A,.5],[N.C,1.5]]},
     {text:'茉莉花呀茉莉花', notes:[[N.D,.5],[N.E,.5],[N.C,.5],[N.D,.5],[N.C,.5],[N.A,.5],[N.G,2]]}
   ]},
  {id:'xingfu', title:'如果感到幸福你就拍拍手', cover:'heart',
   scene:sceneSVG('day',[{k:'person',x:36,y:50,w:72},{k:'person',x:176,y:50,w:72},{k:'heart',x:128,y:26,w:44}]),
   beat:.55,
   lines:[
     {text:'如果感到幸福你就拍拍手', notes:[[N.C5,.5],[N.C5,.5],[N.F,.5],[N.F,.5],[N.F,.5],[N.F,.5],[N.F,.5],[N.F,.5],[N.E,.5],[N.F,.5],[N.G,1.5]]},
     {text:'如果感到幸福你就拍拍手', notes:[[N.C5,.5],[N.C5,.5],[N.G,.5],[N.G,.5],[N.G,.5],[N.G,.5],[N.G,.5],[N.G,.5],[N.F,.5],[N.G,.5],[N.A,1.5]]},
     {text:'如果感到幸福就快快拍拍手呀', notes:[[N.A,.5],[N.A,.5],[N.A,.5],[N.A,.5],[N.A,.5],[N.A,.5],[N.G,.5],[N.A,.5],[N.Bb,.5],[N.A,.5],[N.G,.5],[N.F,1.5]]},
     {text:'看那大家都一起拍拍手', notes:[[N.E,.5],[N.F,.5],[N.G,.5],[N.G,.5],[N.F,.5],[N.E,.5],[N.C5,.5],[N.D5,.5],[N.E,.5],[N.F,1.5]]},
     {text:'如果感到幸福你就跺跺脚', notes:[[N.C5,.5],[N.C5,.5],[N.F,.5],[N.F,.5],[N.F,.5],[N.F,.5],[N.F,.5],[N.F,.5],[N.E,.5],[N.F,.5],[N.G,1.5]]},
     {text:'如果感到幸福你就跺跺脚', notes:[[N.C5,.5],[N.C5,.5],[N.G,.5],[N.G,.5],[N.G,.5],[N.G,.5],[N.G,.5],[N.G,.5],[N.F,.5],[N.G,.5],[N.A,1.5]]},
     {text:'如果感到幸福就快快跺跺脚呀', notes:[[N.A,.5],[N.A,.5],[N.A,.5],[N.A,.5],[N.A,.5],[N.A,.5],[N.G,.5],[N.A,.5],[N.Bb,.5],[N.A,.5],[N.G,.5],[N.F,1.5]]},
     {text:'看那大家都一起跺跺脚', notes:[[N.E,.5],[N.F,.5],[N.G,.5],[N.G,.5],[N.F,.5],[N.E,.5],[N.C5,.5],[N.D5,.5],[N.E,.5],[N.F,1.5]]}
   ]},
  {id:'nongchang', title:'王老先生有块地', cover:'farmer',
   scene:sceneSVG('field',[{k:'farmer',x:30,y:52,w:76},{k:'cow',x:130,y:56,w:80},{k:'rooster',x:212,y:60,w:62}]),
   beat:.5,
   lines:[
     {text:'王老先生有块地', notes:[[N.C,1],[N.C,1],[N.C,1],[N.G,1],[N.A,1],[N.A,1],[N.G,2]]},
     {text:'咿呀咿呀哟', notes:[[N.E,1],[N.E,1],[N.D,1],[N.D,1],[N.C,2]]},
     {text:'他在田里养小鸡', notes:[[N.C,1],[N.C,1],[N.C,1],[N.G,1],[N.A,1],[N.A,1],[N.G,2]]},
     {text:'咿呀咿呀哟', notes:[[N.E,1],[N.E,1],[N.D,1],[N.D,1],[N.C,2]]},
     {text:'这里叽叽叽', notes:[[N.C,.5],[N.C,.5],[N.C,1]]},
     {text:'那里叽叽叽', notes:[[N.C,.5],[N.C,.5],[N.C,1]]},
     {text:'这里叽叽 那里叽叽', notes:[[N.C,.5],[N.C,.5],[N.C,.5],[N.C,.5],[N.C,.5],[N.C,.5]]},
     {text:'到处叽叽叽', notes:[[N.C,.5],[N.C,.5],[N.C,.5],[N.C,.5],[N.C,1]]},
     {text:'他在田里养小鸭', notes:[[N.C,1],[N.C,1],[N.C,1],[N.G,1],[N.A,1],[N.A,1],[N.G,2]]},
     {text:'咿呀咿呀哟', notes:[[N.E,1],[N.E,1],[N.D,1],[N.D,1],[N.C,2]]},
     {text:'这里嘎嘎嘎', notes:[[N.C,.5],[N.C,.5],[N.C,1]]},
     {text:'那里嘎嘎嘎', notes:[[N.C,.5],[N.C,.5],[N.C,1]]},
     {text:'这里嘎嘎 那里嘎嘎', notes:[[N.C,.5],[N.C,.5],[N.C,.5],[N.C,.5],[N.C,.5],[N.C,.5]]},
     {text:'到处嘎嘎嘎', notes:[[N.C,.5],[N.C,.5],[N.C,.5],[N.C,.5],[N.C,1]]},
     {text:'王老先生有块地', notes:[[N.C,1],[N.C,1],[N.C,1],[N.G,1],[N.A,1],[N.A,1],[N.G,2]]},
     {text:'咿呀咿呀哟', notes:[[N.E,1],[N.E,1],[N.D,1],[N.D,1],[N.C,2]]}
   ]},
  {id:'chahu', title:'我是小茶壶', cover:'jar',
   scene:sceneSVG('day',[{k:'jar',x:70,y:50,w:84},{k:'person',x:176,y:54,w:66}]),
   beat:.6,
   lines:[
     {text:'我是小小茶壶，矮又胖', notes:[[N.C,1],[N.D,1],[N.E,1],[N.F,1],[N.G,1],[N.C5,1],[N.A,1],[N.C5,1],[N.G,2]]},
     {text:'这是我的把手，这是我的嘴', notes:[[N.F,1],[N.F,1],[N.F,1],[N.F,1],[N.E,1],[N.E,1],[N.D,1],[N.D,1],[N.D,1],[N.E,1],[N.C,2]]},
     {text:'当我灌满开水我就喊', notes:[[N.C,1],[N.D,1],[N.E,1],[N.F,1],[N.G,1],[N.C5,1],[N.A,1],[N.C5,1],[N.G,2]]},
     {text:'提起我，倒杯水', notes:[[N.C5,1],[N.G,1],[N.G,1],[N.F,1],[N.E,1],[N.D,1],[N.C,2]]}
   ]},
  {id:'shuibaobei', title:'睡吧宝贝', cover:'moon',
   scene:sceneSVG('night',[{k:'baby',x:70,y:58,w:80},{k:'moon',x:220,y:14,w:52},{k:'star',x:40,y:24,w:34}]),
   lines:[
     {text:'睡吧，睡吧，我亲爱的宝贝', notes:[[329.63,0.73],[329.63,0.73],[392,2.3],[329.63,0.73],[329.63,1.51],[392,1.51],[329.63,0.73],[392,0.73],[523.25,1.51],[493.88,2.3]]},
     {text:'妈妈的双手轻轻摇着你', notes:[[440,0.73],[440,1.51],[392,1.51],[293.66,0.73],[329.63,0.73],[349.23,1.51],[293.66,1.51],[293.66,0.73],[329.63,0.73],[349.23,1.51],[293.66,0.73],[349.23,0.73],[493.88,0.73],[440,0.73],[392,1.51],[493.88,1.51]]},
     {text:'睡吧，睡吧，我亲爱的宝贝', notes:[[329.63,0.73],[329.63,0.73],[392,2.3],[329.63,0.73],[329.63,1.51],[392,1.51],[329.63,0.73],[392,0.73],[523.25,1.51],[493.88,2.3]]},
     {text:'爸爸的手臂永远保护你', notes:[[261.63,0.73],[261.63,0.73],[261.63,3.08],[440,0.73],[349.23,0.73],[392,3.08],[329.63,0.73],[261.63,0.73],[349.23,1.51],[329.63,1.51],[293.66,1.51],[261.63,3.08]]}
   ]},
  {id:'yazi', title:'六只小鸭子', cover:'duck',
   scene:sceneSVG('water',[{k:'duckMama',x:30,y:60,w:70},{k:'duck',x:120,y:66,w:52},{k:'duck',x:180,y:70,w:48},{k:'duck',x:226,y:66,w:46}]),
   beat:.5,
   lines:[
     {text:'六只小鸭，我认识', notes:[[N.E,1],[N.G,1],[N.G,1],[N.G,1],[N.E,1],[N.E,1],[N.D,1],[N.C,2]]},
     {text:'胖的瘦的，漂亮鸭', notes:[[N.D,1],[N.G,1],[N.G,1],[N.G,1],[N.D,1],[N.D,1],[N.C,1],[N.C,2]]},
     {text:'一只小鸭背上有羽毛', notes:[[N.C,1],[N.D,1],[N.D,1],[N.G,1],[N.G,1],[N.G,1],[N.E,1],[N.E,1],[N.E,2]]},
     {text:'它带着大家嘎嘎叫', notes:[[N.D,1],[N.D,1],[N.D,1],[N.D,1],[N.G,1],[N.G,1],[N.G,1],[N.G,2]]},
     {text:'嘎嘎嘎嘎嘎嘎', notes:[[N.G,1],[N.G,1],[N.G,1],[N.G,1],[N.A,1],[N.G,2]]},
     {text:'嘎嘎嘎嘎嘎嘎嘎嘎', notes:[[N.D,1],[N.G,1],[N.G,1],[N.D,1],[N.G,1],[N.G,1],[N.D,1],[N.C,2]]}
   ]},
  {id:'chongerfei', title:'虫儿飞', cover:'firefly',
   scene:sceneSVG('night',[{k:'firefly',x:50,y:30,w:50},{k:'firefly',x:130,y:52,w:42},{k:'firefly',x:210,y:26,w:46},{k:'moon',x:240,y:60,w:46}]),
   beat:.6,
   lines:[
     {text:'黑黑的天空低垂', notes:[[N.E,1],[N.E,1],[N.E,1],[N.F,1],[N.G,1],[N.E,2],[N.D,2]]},
     {text:'亮亮的繁星相随', notes:[[N.C,1],[N.C,1],[N.C,1],[N.D,1],[N.E,1],[N.E,2],[N.B3,2]]},
     {text:'虫儿飞', notes:[[N.A,1],[N.E,1],[N.D,2]]},
     {text:'虫儿飞', notes:[[N.A,1],[N.E,1],[N.D,2]]},
     {text:'你在思念谁', notes:[[N.A,1],[N.E,1],[N.D,1],[N.C,1],[N.C,2]]},
     {text:'天上的星星流泪', notes:[[N.E,1],[N.E,1],[N.E,1],[N.F,1],[N.G,1],[N.E,2],[N.D,2]]},
     {text:'地上的玫瑰枯萎', notes:[[N.C,1],[N.C,1],[N.C,1],[N.D,1],[N.E,1],[N.E,2],[N.B3,2]]},
     {text:'冷风吹', notes:[[N.A,1],[N.E,1],[N.D,2]]},
     {text:'冷风吹', notes:[[N.A,1],[N.E,1],[N.D,2]]},
     {text:'只要有你陪', notes:[[N.A,1],[N.E,1],[N.D,1],[N.C,1],[N.C,2]]},
     {text:'虫儿飞', notes:[[N.E,.5],[N.D,.5],[N.G,3]]},
     {text:'花儿睡', notes:[[N.F,.5],[N.E,.5],[N.E,.5],[N.D,.5],[N.D,2]]},
     {text:'一双又一对才美', notes:[[N.G,.5],[N.F,.5],[N.E,.5],[N.F,.5],[N.G,1.5],[N.E,.5],[N.D,2]]},
     {text:'不怕天黑', notes:[[N.C,.5],[N.A,.5],[N.E,.5],[N.D,.5],[N.C,.5]]},
     {text:'只怕心碎', notes:[[N.G,.5],[N.D,.5],[N.C,1],[N.C,2]]},
     {text:'不管累不累', notes:[[N.F,.5],[N.E,.5],[N.F,.5],[N.E,.5],[N.C,2]]},
     {text:'也不管东南西北', notes:[[N.F,.5],[N.E,.5],[N.F,.5],[N.E,.5],[N.C,1.5],[N.D,.5],[N.C,4]]}
   ]},
  {id:'xiaomaolu', title:'小毛驴', cover:'horse',
   scene:sceneSVG('field',[{k:'horse',x:40,y:50,w:92},{k:'grass',x:170,y:82,w:58},{k:'sun',x:246,y:8,w:40}]),
   beat:.45,
   lines:[
     {text:'我有一只小毛驴', notes:[[N.C,.5],[N.C,.5],[N.C,.5],[N.E,.5],[N.G,.5],[N.G,.5],[N.G,1]]},
     {text:'我从来也不骑', notes:[[N.G,.5],[N.A,.5],[N.A,.5],[N.A,.5],[N.C5,.5],[N.G,1.5]]},
     {text:'有一天我心血来潮', notes:[[N.F,.5],[N.F,.5],[N.F,.5],[N.A,.5],[N.E,.5],[N.E,.5],[N.E,.5],[N.E,1]]},
     {text:'骑着去赶集', notes:[[N.D,.5],[N.D,.5],[N.D,.5],[N.D,.5],[N.G,1.5]]},
     {text:'我手里拿着小皮鞭', notes:[[N.G,.5],[N.C,.5],[N.C,.5],[N.C,.5],[N.E,.5],[N.G,.5],[N.G,.5],[N.G,1]]},
     {text:'我心里正得意', notes:[[N.G,.5],[N.A,.5],[N.A,.5],[N.A,.5],[N.C5,.5],[N.G,1.5]]},
     {text:'不知怎地', notes:[[N.F,.5],[N.F,.5],[N.F,.5],[N.A,1]]},
     {text:'哗啦啦啦啦啦', notes:[[N.E,.5],[N.E,.5],[N.E,.5],[N.E,.5],[N.E,.5],[N.E,.5]]},
     {text:'我摔了一身泥', notes:[[N.D,.5],[N.D,.5],[N.D,.5],[N.E,.5],[N.C,1.5]]}
   ]},
  {id:'yifenqian', title:'一分钱', cover:'hand',
   scene:sceneSVG('day',[{k:'person',x:56,y:46,w:82},{k:'door',x:186,y:40,w:74},{k:'sun',x:20,y:8,w:42}]),
   beat:.45,
   lines:[
     {text:'我在马路边', notes:[[N.G,.5],[N.C5,.5],[N.A,.5],[N.C5,.5],[N.G,1]]},
     {text:'捡到一分钱', notes:[[N.E,.5],[N.G,.5],[N.D,.5],[N.E,.5],[N.G,1]]},
     {text:'交到人民警察', notes:[[N.E,.5],[N.G,.5],[N.A,.5],[N.C5,.5],[N.G,.5],[N.A,1]]},
     {text:'叔叔手里边', notes:[[N.G,.5],[N.E,.5],[N.G,.5],[N.C,.5],[N.D,1]]},
     {text:'叔叔拿着钱', notes:[[N.E,.5],[N.D,.5],[N.C,.5],[N.D,.5],[N.E,1]]},
     {text:'对我把头点', notes:[[N.A,.5],[N.G,.5],[N.E,.5],[N.G,.5],[N.A,1]]},
     {text:'我快乐地说了声', notes:[[N.G,.5],[N.C5,.5],[N.A,.5],[N.G,.5],[N.E,.5],[N.G,.5],[N.D,1]]},
     {text:'叔叔再见', notes:[[N.G,.5],[N.D,.5],[N.E,.5],[N.C,1.5]]}
   ]},
  {id:'shangxue', title:'上学歌', cover:'sun',
   scene:sceneSVG('day',[{k:'sun',x:24,y:8,w:44},{k:'flower',x:152,y:70,w:54},{k:'bird',x:216,y:14,w:52}]),
   beat:.5,
   lines:[
     {text:'太阳当空照', notes:[[N.C,.5],[N.D,.5],[N.E,.5],[N.C,.5],[N.G,1.5]]},
     {text:'花儿对我笑', notes:[[N.A,.5],[N.A,.5],[N.C5,.5],[N.A,.5],[N.G,1.5]]},
     {text:'小鸟说早早早', notes:[[N.A,.5],[N.A,.5],[N.C5,.5],[N.G,.5],[N.A,.5],[N.E,1]]},
     {text:'你为什么背上小书包', notes:[[N.A,.5],[N.G,.5],[N.E,.5],[N.G,.5],[N.E,.5],[N.C,.5],[N.D,.5],[N.E,.5],[N.C,1.5]]},
     {text:'我去上学校', notes:[[N.C,.5],[N.D,.5],[N.E,.5],[N.C,.5],[N.G,1.5]]},
     {text:'天天不迟到', notes:[[N.A,.5],[N.A,.5],[N.C5,.5],[N.A,.5],[N.G,1.5]]},
     {text:'爱学习爱劳动', notes:[[N.A,.5],[N.A,.5],[N.C5,.5],[N.G,.5],[N.A,.5],[N.E,1]]},
     {text:'长大要为人民立功劳', notes:[[N.A,.5],[N.G,.5],[N.E,.5],[N.G,.5],[N.E,.5],[N.C,.5],[N.D,.5],[N.E,.5],[N.C,1.5]]}
   ]},
  {id:'woniu', title:'蜗牛与黄鹂鸟', cover:'worm',
   scene:sceneSVG('field',[{k:'worm',x:36,y:70,w:64},{k:'tree',x:104,y:34,w:86},{k:'bird',x:212,y:8,w:56}]),
   beat:.5,
   lines:[
     {text:'阿门阿前一棵葡萄树', notes:[[N.G,.5],[N.G,.5],[N.G,.5],[N.G,.5],[N.E,.5],[N.G,.5],[N.C,.5],[N.A,.5],[N.G,1]]},
     {text:'阿嫩阿嫩绿的刚发芽', notes:[[N.G,.5],[N.G,.5],[N.G,.5],[N.G,.5],[N.E,.5],[N.D,.5],[N.C,.5],[N.E,.5],[N.D,1]]},
     {text:'蜗牛背着那重重的壳呀', notes:[[N.D,.5],[N.E,.5],[N.G,.5],[N.G,.5],[N.G,.5],[N.E,.5],[N.E,.5],[N.D,.5],[N.C,.5],[N.A,1]]},
     {text:'一步一步地往上爬', notes:[[N.D,.5],[N.E,.5],[N.C,.5],[N.C,.5],[N.A,.5],[N.G,.5],[N.A,.5],[N.G,1.5]]},
     {text:'阿树阿上两只黄鹂鸟', notes:[[N.G,.5],[N.G,.5],[N.G,.5],[N.G,.5],[N.E,.5],[N.G,.5],[N.C,.5],[N.A,.5],[N.G,1]]},
     {text:'阿嘻阿嘻哈哈在笑它', notes:[[N.G,.5],[N.G,.5],[N.G,.5],[N.G,.5],[N.E,.5],[N.D,.5],[N.C,.5],[N.E,.5],[N.D,1]]},
     {text:'葡萄成熟还早得很呐', notes:[[N.D,.5],[N.E,.5],[N.G,.5],[N.G,.5],[N.E,.5],[N.E,.5],[N.D,.5],[N.C,.5],[N.A,1]]},
     {text:'现在上来干什么', notes:[[N.D,.5],[N.E,.5],[N.C,.5],[N.C,.5],[N.A,.5],[N.G,.5],[N.A,.5],[N.G,1.5]]},
     {text:'阿黄阿黄鹂儿不要笑', notes:[[N.G,.25],[N.G,.25],[N.G,.25],[N.G,.25],[N.E,.5],[N.D,.5],[N.C,.5],[N.A,.5],[N.G,1]]},
     {text:'等我爬上它就成熟了', notes:[[N.G,.5],[N.A,.5],[N.C,.5],[N.D,.5],[N.C,.5],[N.D,.5],[N.E,1],[N.D,1],[N.C,2]]}
   ]},
  {id:'habagou', title:'哈巴狗', cover:'dog',
   scene:sceneSVG('day',[{k:'dog',x:60,y:48,w:92},{k:'house',x:184,y:38,w:80},{k:'bone',x:18,y:88,w:46}]),
   beat:.5,
   lines:[
     {text:'一只哈巴狗', notes:[[N.C,.5],[N.C,.5],[N.C,.5],[N.D,.5],[N.E,1]]},
     {text:'坐在大门口', notes:[[N.E,.5],[N.E,.5],[N.E,.5],[N.F,.5],[N.G,1]]},
     {text:'眼睛黑黝黝', notes:[[N.A,.5],[N.G,.5],[N.E,.5],[N.F,.5],[N.E,1]]},
     {text:'想吃肉骨头', notes:[[N.G,.5],[N.G,.5],[N.D,.5],[N.E,.5],[N.C,1.5]]},
     {text:'一只哈巴狗', notes:[[N.C,.5],[N.C,.5],[N.C,.5],[N.D,.5],[N.E,1]]},
     {text:'吃完肉骨头', notes:[[N.E,.5],[N.E,.5],[N.E,.5],[N.F,.5],[N.G,1]]},
     {text:'尾巴摇一摇', notes:[[N.A,.5],[N.G,.5],[N.E,.5],[N.F,.5],[N.E,1]]},
     {text:'向我点点头', notes:[[N.G,.5],[N.G,.5],[N.D,.5],[N.E,.5],[N.C,1.5]]}
   ]}
];
const Rhyme = {id:null, playing:false, mode:'', done:false, seq:0};
function renderRhymeList(){
  go('rhyme');
  stopRhyme();   // 同屏换列表时 go() 不会停声，这里自己兜住：歌不能跟着孩子回列表
  $('#wrap-rhyme').classList.remove('is-quiz');
  $('#wrap-rhyme').classList.add('is-list');
  paintBackBtn();
  const list = ageList(RHYMES,'rhyme');
  $('#wrap-rhyme').innerHTML = '<div class="sticker-head">'+icon('music',22)+'选一首儿歌，跟着亮词唱'+randBtn('rhyme')+'</div>'+
    '<div class="chart-empty">'+ageNote(list.length)+'</div>'+
    todayBox('rhyme', list, '--pink', '唱')+
    list.map(r=>'<button class="learn-card" type="button" data-rhyme="'+r.id+'" style="--c:var(--pink);--cd:var(--pink-d)">'+
      (S.learned.rhyme.includes(r.id)?'<span class="learn-badge">已学</span>':'')+
      '<span class="lc-art">'+ART[r.cover]()+'</span><span class="lc-txt"><b>'+esc(r.title)+'</b><i>'+r.lines.length+' 句 · 卡拉OK跟唱'+(isHard('rhyme',r.id)?' · 进阶':'')+'</i></span>'+
      '<span class="lc-go">'+icon('replay',20)+'</span></button>').join('');
  $('#wrap-rhyme').onclick = e=>{
    const rb = e.target.closest('[data-rand]');
    if(rb){ AudioFX.click(); openRandom('rhyme'); return; }
    const b = e.target.closest('[data-rhyme]');
    if(b){ AudioFX.click(); saveListScroll('rhyme'); openRhyme(b.dataset.rhyme); }
  };
  speak(nm('{n}，点一首歌。'));
  restoreListScroll('rhyme');
}
function openRhyme(id){
  Rhyme.id=id; Rhyme.playing=false; Rhyme.mode=''; Rhyme.done=false; Rhyme.seq++;
  $('#wrap-rhyme').classList.remove('is-list','is-quiz'); renderRhyme();
  // 诗词、故事进去就自己念，「儿歌」却要孩子先找到「播放跟唱」再按一下——
  // 两岁多的孩子站在屏幕前等，家长以为坏了。打开就唱，和另外两个听读模块一致
  startRhymePlay(true);
}
function highlightRhyme(i){
  const els = document.querySelectorAll('#wrap-rhyme .rhyme-line');
  els.forEach((el,j)=>{
    el.classList.toggle('on', j===i);
    el.classList.toggle('done', j<i);
  });
  // 亮词必须跟着滚进视野：儿歌八句在竖屏一屏装不下，不滚的话唱到后半首
  // 高亮已经在容器外面，孩子跟着唱却不知道在唱哪一句
  revealNextLine(els[i], $('#wrap-rhyme .rhyme-lines'));
}
// 逐字点亮（卡拉OK）：整句变色孩子分不清唱到哪个字，一个个跳出来才跟得上
function lightChar(line, idx){
  const el = document.querySelectorAll('#wrap-rhyme .rhyme-line')[line];
  if(!el) return;
  const c = el.querySelectorAll('.rc')[idx];
  if(c) c.classList.add('lit');
}
function clearLit(){
  document.querySelectorAll('#wrap-rhyme .rc.lit').forEach(el=>el.classList.remove('lit'));
}
function nextRhymeId(){
  const list = ageList(RHYMES,'rhyme');
  const i = list.findIndex(x=>x.id===Rhyme.id);
  return list[(i+1)%list.length].id;
}
// 跟唱一条链：亮词、逐字、结算。auto=true 是「进详情自动唱」，静音时安静地不唱，
// 不弹提示（孩子没按任何按钮，突然冒一句提示反而怪）。
// from>0 是「点哪句从哪句唱」：只唱这一段，听完不记已学、不发星星（不是完整一遍）
function startRhymePlay(auto, from){
  const r = RHYMES.find(x=>x.id===Rhyme.id);
  if(!r || Rhyme.playing) return;
  if(!S.sound){ if(!auto) toast('已静音，先点右上角打开声音'); return; }
  const start = Math.max(0, Math.min(r.lines.length-1, from|0));
  const lines = r.lines.slice(start);
  Rhyme.playing=true; Rhyme.mode='play'; Rhyme.done=false;
  const seq = ++Rhyme.seq;
  clearLit();
  hush();   // 进来时那句「点播放」还没念完时按下去，不能让它压在歌上
  paintRhymeBtns(); paintSinging();
  const beat = r.beat || .48;
  const plan = AudioFX.arrange(lines, r.beat ? {beat:r.beat} : null);
  lines.forEach((ln,k)=>{
    const i = start + k;
    const t0 = plan.starts[k];
    later(()=>{ if(seq===Rhyme.seq && Rhyme.playing && Rhyme.mode==='play') highlightRhyme(i); }, Math.round(t0*1000)+140);
    // 字按音符起点排：多字对一音（一字多音）时按比例落到最近的音上，
    // 不要求字数和音符数相等——真实简谱里拖腔很常见
    const chars = [...ln.text];
    const onsets = [];
    let t = 0;
    for(const nt of ln.notes){ onsets.push(t); t += (nt[1]||1)*beat; }
    if(!onsets.length) return;
    chars.forEach((ch,ci)=>{
      if(!ch.trim()) return;
      const ni = Math.min(onsets.length-1, Math.floor(ci*onsets.length/chars.length));
      later(()=>{ if(seq===Rhyme.seq) lightChar(i,ci); }, Math.round((t0+onsets[ni])*1000)+140);
    });
  });
  later(()=>{
    if(seq!==Rhyme.seq || !Rhyme.playing || Rhyme.mode!=='play') return;
    stopRhyme();
    if(start>0) return;   // 半截试听：不算唱完
    Rhyme.done=true;
    paintRhymeBtns();     // stopRhyme 先把按钮刷成「播放跟唱」，这里补一次让它变成「再唱一遍」
    markLearned('rhyme',Rhyme.id);
    completeGame('rhyme', Rhyme.id);
  }, Math.round(plan.total*1000)+440);
}
function probeSong(id){
  const btn = ()=>document.querySelector('#wrap-rhyme [data-action="r-song"]');
  if(SONG_HAS[id]===true){ const el=btn(); if(el) el.hidden=false; return; }
  if(SONG_HAS[id]===false) return;   // 这一版没有这条演唱：别再每次进详情都去加载一遍不存在的文件
  const a = new Audio('audio/r_'+id+'.mp3');
  a.preload = 'metadata';
  a.onloadedmetadata = ()=>{ SONG_HAS[id]=true; const el=btn(); if(el && Rhyme.id===id) el.hidden=false; };
  a.onerror = ()=>{ SONG_HAS[id]=false; };
  a.load();
}
// 两个按钮各管一种声音：跟唱旋律和成品演唱。按哪个就把另一个停掉，
// 不能像原来那样看到 playing 就一律当「停止」，否则旋律响着点「听演唱」只是停掉旋律
function paintRhymeBtns(){
  const p = $('#wrap-rhyme [data-action="r-play"]');
  if(p) p.innerHTML = (Rhyme.playing && Rhyme.mode==='play') ? icon('soundOff',20)+'停止'
    : icon(Rhyme.done?'replay':'soundOn',20)+(Rhyme.done?'再唱一遍':'播放跟唱');
  const s = $('#wrap-rhyme [data-action="r-song"]');
  if(s) s.innerHTML = (Rhyme.playing && Rhyme.mode==='song') ? icon('soundOff',20)+'停止' : icon('music',20)+'听演唱';
}
// 唱起来的时候场景要有反应：画面轻轻起伏、音符往上飘，孩子才知道「这是活的」，
// 不然就是一屏静止的图配声音
function paintSinging(){
  const sc = $('#wrap-rhyme .read-scene');
  if(sc) sc.classList.toggle('is-singing', Rhyme.playing && Rhyme.mode==='play');
}
function stopRhyme(){
  clearTimers(); Rhyme.seq++; Rhyme.playing=false; Rhyme.mode='';
  AudioFX.endSong();
  if(songEl){ try{ songEl.pause(); }catch(e){} }
  clearLit();
  document.querySelectorAll('#wrap-rhyme .rhyme-line').forEach(el=>el.classList.remove('on','done'));
  paintSinging();
  paintRhymeBtns();
}
function renderRhyme(){
  const r = RHYMES.find(x=>x.id===Rhyme.id);
  const wrap = $('#wrap-rhyme');
  paintBackBtn();
  wrap.innerHTML =
    '<div class="read-scene rhyme-scene">'+r.scene+
      '<span class="rn n1">♪</span><span class="rn n2">♫</span><span class="rn n3">♪</span><span class="rn n4">♫</span></div>'+
    '<div class="read-title">'+esc(r.title)+'</div>'+
    '<div class="rhyme-lines">'+r.lines.map(ln=>'<div class="rhyme-line">'+
      [...ln.text].map(ch=>'<span class="rc">'+esc(ch)+'</span>').join('')+'</div>').join('')+'</div>'+
    '<div class="read-btns pri-btns">'+
      '<button class="m-btn pri-btn" type="button" data-action="r-play" style="--c:var(--pink);--cd:var(--pink-d)">'+icon('soundOn',20)+'播放跟唱</button>'+
      '<div class="pri-sub">'+
      '<button class="m-btn" type="button" data-action="r-song" hidden style="--c:var(--grape);--cd:#6B3FA8">'+icon('music',20)+'听演唱</button>'+
      '<button class="m-btn" type="button" data-action="r-next" style="--c:var(--sunny);--cd:var(--sunny-d)">'+icon('next',20)+'下一首</button>'+
      '<button class="m-btn" type="button" data-action="r-list" style="--c:var(--sand);--cd:#D9C9AE">'+icon('book',20)+'换一首</button>'+
      '</div>'+
    '</div>';
  paintRhymeBtns();
  probeSong(r.id);
  wrap.onclick = e=>{
    // 孩子最先戳的总是那张画。以前戳了毫无反应，看着就像「坏了」；
    // 给个当场回弹 + 一点火花，画面是活的
    const sc = e.target.closest('.rhyme-scene');
    if(sc){
      AudioFX.pop();
      sc.classList.remove('tapped'); void sc.offsetWidth; sc.classList.add('tapped');
      later(()=>sc.classList.remove('tapped'), 460);
      return;
    }
    // 点哪句就从哪句唱：孩子想反复听最后一句时不用从头等一遍
    const ln = e.target.closest('.rhyme-line');
    if(ln){
      if(!S.sound){ toast('已静音，先点右上角打开声音'); return; }
      AudioFX.click();
      const idx = [...document.querySelectorAll('#wrap-rhyme .rhyme-line')].indexOf(ln);
      stopRhyme();
      startRhymePlay(false, idx);
      return;
    }
    const a = e.target.closest('[data-action]');
    if(!a) return;
    AudioFX.click();
    if(a.dataset.action==='r-list'){ stopRhyme(); renderRhymeList(); return; }
    if(a.dataset.action==='r-next'){ stopRhyme(); openRhyme(nextRhymeId()); return; }
    if(a.dataset.action==='r-song'){
      if(Rhyme.playing && Rhyme.mode==='song'){ stopRhyme(); return; }
      if(Rhyme.playing) stopRhyme();   // 旋律在响：先停下，再换成成品演唱，不能只停不换
      // 全局静音时不能再从这条路把 <audio> 放出来：成品演唱不走 AudioFX/speak，
      // S.sound 管不到它，孩子刚点静音又听见歌声会以为开关坏了
      if(!S.sound){ toast('已静音，先点右上角打开声音'); return; }
      if(!SONG_HAS[r.id]){ probeSong(r.id); return; }
      Rhyme.playing=true; Rhyme.mode='song';
      hush();   // 进来时那句「点播放」还没念完时按下去，不能让它压在歌上
      paintRhymeBtns();
      if(!songEl) songEl = new Audio();
      // 结算原来只挂在 ended 事件上：某些 WebView 不派 ended，唱完就永远不记「已学」、
      // 不结星星。跟唱那条走的是定时器，这条也补一根保险丝（离开这一屏时定时器会被掐掉，
      // 没听完不该结算，正好）
      const settle = ()=>{ if(!Rhyme.playing || Rhyme.mode!=='song') return; stopRhyme(); Rhyme.done=true; paintRhymeBtns(); markLearned('rhyme',Rhyme.id); completeGame('rhyme', Rhyme.id); };
      songEl.onended = settle;
      // 已经切到「跟唱」时，上一首演唱的加载/解码错误不该再把新的旋律停掉
      songEl.onerror = ()=>{ if(Rhyme.playing && Rhyme.mode==='song') stopRhyme(); };
      songEl.src = 'audio/r_'+r.id+'.mp3';
      const startSong = ()=>{
        const total = isFinite(songEl.duration) && songEl.duration>0 ? songEl.duration*1000 : r.lines.length*2600;
        const per = total/r.lines.length;
        later(settle, 150 + total + 2500);
        r.lines.forEach((ln,li)=>later(()=>{ if(Rhyme.playing && Rhyme.mode==='song') highlightRhyme(li); }, 150+li*per));
      };
      if(isFinite(songEl.duration) && songEl.duration>0) startSong();
      else songEl.onloadedmetadata = ()=>{ if(Rhyme.playing && Rhyme.mode==='song') startSong(); };
      // 切歌/切到跟唱时 pause 会让这次 play() 以 AbortError 收场：那一单已经作废，
      // 不能再拿它去 stopRhyme，否则孩子刚按下的跟唱会被上一首的尾部当场停掉
      songEl.play().catch(e=>{ if(isAbort(e)) return; if(Rhyme.playing && Rhyme.mode==='song') stopRhyme(); });
      return;
    }
    if(a.dataset.action==='r-play'){
      if(Rhyme.playing && Rhyme.mode==='play'){ stopRhyme(); return; }
      if(Rhyme.playing) stopRhyme();   // 成品演唱在响：先停，再换成跟唱旋律
      startRhymePlay(false);
      return;
    }
  };
}
