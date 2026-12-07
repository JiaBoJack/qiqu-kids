// 经典长篇批次（2026-12-07）：白雪公主、灰姑娘、小红帽、阿里巴巴和四十大盗
// 每篇 10 段，句子比 2-3 岁那批长，故事有转折和对话；不登记进 HARD，
// 因为点名的就是「2 岁孩子也爱听」——两个年龄档都要能看见。
// 场景坐标按 _float-check 的地平线摆：day 122 / night 132 / field 104，底边 y+w 不许浮起超过 20。
export const NEW_STORIES = [
  {id:'snowwhite', title:'白雪公主', cover:'princess',
   pages:[
     {scene:{bg:'day',items:[{k:'tree',x:14,y:52,w:70},{k:'castle',x:104,y:32,w:90},{k:'snow',x:214,y:96,w:56}]},
      text:'冬天，王后坐在窗边缝衣服。针扎破了手指，一滴血落在白雪上，她许愿想要一个皮肤白、嘴唇红的孩子。'},
     {scene:{bg:'day',items:[{k:'princess',x:24,y:42,w:80},{k:'woman',x:122,y:42,w:80}]},
      text:'小公主出生了，皮肤像雪一样白，大家叫她白雪公主。可王后病逝了，国王又娶了一位新王后。'},
     {scene:{bg:'night',items:[{k:'queen',x:26,y:52,w:80},{k:'mirror',x:172,y:42,w:90}]},
      text:'新王后有一面魔镜，每天都要问：谁是世界上最美的人？魔镜说：白雪公主最美。'},
     {scene:{bg:'day',items:[{k:'hunter',x:16,y:42,w:80},{k:'princess',x:116,y:42,w:80},{k:'tree',x:212,y:52,w:70}]},
      text:'王后嫉妒得发疯，叫猎人不许留情。猎人把白雪公主带到森林，却悄悄放她走：快跑，别再回来。'},
     {scene:{bg:'day',items:[{k:'princess',x:30,y:42,w:80},{k:'tree',x:120,y:52,w:70},{k:'woodhouse',x:206,y:52,w:70}]},
      text:'白雪公主在森林里跑了一天，看见一间小木屋。屋里有七张小床，她累得躺下就睡着了。'},
     {scene:{bg:'day',items:[{k:'dwarf',x:14,y:58,w:64},{k:'dwarf',x:84,y:58,w:64},{k:'princess',x:154,y:58,w:64},{k:'woodhouse',x:224,y:52,w:70}]},
      text:'七个小矮人回家，发现床上睡着一位小姑娘。听她说完，他们说：留下吧，我们一起保护你。'},
     {scene:{bg:'day',items:[{k:'queen',x:22,y:42,w:80},{k:'princess',x:126,y:42,w:80},{k:'apple',x:230,y:92,w:40}]},
      text:'魔镜又说话了：白雪公主还活着，就躲在小矮人家里。王后扮成卖苹果的老婆婆，来到门前。'},
     {scene:{bg:'night',items:[{k:'apple',x:16,y:102,w:40},{k:'princess',x:86,y:52,w:80},{k:'dwarf',x:190,y:52,w:80}]},
      text:'白雪公主咬了一口红苹果，就倒下了。小矮人怎么叫，她都不醒，只能把她放进水晶棺。'},
     {scene:{bg:'day',items:[{k:'prince',x:18,y:52,w:70},{k:'princess',x:100,y:52,w:70},{k:'dwarf',x:184,y:52,w:70}]},
      text:'小矮人天天守着水晶棺。有一天，一位王子路过，看见白雪公主，轻轻唤她的名字。'},
     {scene:{bg:'day',items:[{k:'prince',x:16,y:52,w:70},{k:'princess',x:98,y:52,w:70},{k:'castle',x:186,y:32,w:90},{k:'heart',x:140,y:4,w:36}]},
      text:'苹果渣从她喉咙里滑出来，白雪公主睁开了眼睛。王子和她回到城堡，从此快乐地生活。'}
   ],
   quiz:{prompt:'最后是谁唤醒了白雪公主？', opts:[
     {art:'prince', correct:true, label:'王子'},
     {art:'hunter', correct:false, label:'猎人'}
   ]},
   quiz2:{prompt:'白雪公主为什么会倒下？', opts:[
     {art:'apple', correct:true, label:'吃了毒苹果'},
     {art:'bed', correct:false, label:'太困睡着了'}
   ]}},

  {id:'cinderella', title:'灰姑娘', cover:'cinderella',
   pages:[
     {scene:{bg:'day',items:[{k:'maid',x:22,y:42,w:80},{k:'woman',x:118,y:42,w:80},{k:'house',x:206,y:52,w:70}]},
      text:'从前有个小姑娘，妈妈去世了，爸爸娶了新妈妈。新妈妈还带来两个姐姐，让她睡在厨房的灰堆旁。'},
     {scene:{bg:'day',items:[{k:'maid',x:22,y:42,w:80},{k:'woman',x:112,y:42,w:80},{k:'house',x:210,y:52,w:70}]},
      text:'大家叫她灰姑娘。她每天洗衣、扫地、做饭，两个姐姐却打扮得漂漂亮亮，去王宫参加舞会。'},
     {scene:{bg:'day',items:[{k:'fairy',x:22,y:42,w:80},{k:'maid',x:122,y:42,w:80},{k:'pumpkin',x:220,y:92,w:50}]},
      text:'灰姑娘也想去，可她没有漂亮的裙子。她坐在院子里哭，忽然一位仙女出现在她面前。'},
     {scene:{bg:'night',items:[{k:'fairy',x:14,y:52,w:80},{k:'carriage',x:112,y:52,w:80},{k:'cinderella',x:204,y:52,w:80},{k:'mouse',x:60,y:118,w:26}]},
      text:'仙女用南瓜变出马车，又让两只小老鼠拉起车，把她的旧衣服变成闪光的裙子。记住，十二点前一定要回来。'},
     {scene:{bg:'night',items:[{k:'prince',x:22,y:52,w:70},{k:'cinderella',x:104,y:52,w:70},{k:'castle',x:186,y:42,w:90}]},
      text:'王宫里灯火通明。王子一眼就看见了灰姑娘，请她跳舞。她跳得又轻又美，像踩在云朵上。'},
     {scene:{bg:'night',items:[{k:'cinderella',x:30,y:52,w:70},{k:'slipper',x:112,y:94,w:44},{k:'castle',x:196,y:42,w:90}]},
      text:'钟敲了十二下，灰姑娘急忙往外跑。跑下台阶时，一只水晶鞋掉了，她顾不上捡，钻进马车就走了。'},
     {scene:{bg:'day',items:[{k:'prince',x:20,y:42,w:80},{k:'slipper',x:122,y:84,w:40},{k:'castle',x:196,y:32,w:90}]},
      text:'王子捡起水晶鞋，发誓要找到鞋的主人。他走遍全城，请姑娘们一个一个来试穿。'},
     {scene:{bg:'day',items:[{k:'prince',x:14,y:42,w:80},{k:'slipper',x:100,y:84,w:40},{k:'maid',x:150,y:42,w:80},{k:'woman',x:236,y:62,w:60}]},
      text:'两个姐姐抢着试，脚怎么也塞不进去。王子来到灰姑娘家，她把脚轻轻一伸，正好合适。'},
     {scene:{bg:'day',items:[{k:'fairy',x:14,y:42,w:80},{k:'cinderella',x:106,y:42,w:80},{k:'carriage',x:196,y:42,w:80}]},
      text:'王子认出了她。仙女再次出现，把南瓜变成马车，把灰姑娘打扮成最美的样子。'},
     {scene:{bg:'day',items:[{k:'prince',x:16,y:52,w:70},{k:'cinderella',x:98,y:52,w:70},{k:'castle',x:186,y:32,w:90},{k:'heart',x:140,y:4,w:36}]},
      text:'他们回到王宫，从此幸福地生活。灰姑娘也常回去看两个姐姐，劝她们对别人好一点。'}
   ],
   quiz:{prompt:'灰姑娘必须在几点前回家？', opts:[
     {art:'moon', correct:true, label:'十二点'},
     {art:'sun', correct:false, label:'天亮以前'}
   ]},
   quiz2:{prompt:'王子靠什么找到灰姑娘？', opts:[
     {art:'slipper', correct:true, label:'水晶鞋'},
     {art:'pumpkin', correct:false, label:'大南瓜'}
   ]}},

  {id:'redhood', title:'小红帽', cover:'redhood',
   pages:[
     {scene:{bg:'day',items:[{k:'redhood',x:24,y:42,w:80},{k:'tree',x:118,y:52,w:70},{k:'house',x:206,y:52,w:70}]},
      text:'小红帽住在村子边上。妈妈给她做了一顶红帽子，她天天戴着，大家都叫她小红帽。'},
     {scene:{bg:'day',items:[{k:'redhood',x:24,y:42,w:80},{k:'basket',x:128,y:92,w:40},{k:'tree',x:200,y:52,w:70}]},
      text:'一天，妈妈说：外婆病了，把这篮点心送过去。走大路，别和陌生人说话。'},
     {scene:{bg:'day',items:[{k:'wolf',x:22,y:42,w:80},{k:'redhood',x:130,y:42,w:80},{k:'tree',x:232,y:52,w:60}]},
      text:'小红帽走进森林，遇见一只大灰狼。狼笑眯眯地问：小姑娘，你这么早，是要去哪儿呀？'},
     {scene:{bg:'day',items:[{k:'wolf',x:16,y:42,w:80},{k:'redhood',x:114,y:42,w:80},{k:'woodhouse',x:208,y:52,w:70}]},
      text:'小红帽忘了妈妈的话，把外婆家的地址说了出来。狼先跑一步，朝外婆家去了。'},
     {scene:{bg:'night',items:[{k:'wolf',x:20,y:52,w:80},{k:'grandma',x:120,y:52,w:80},{k:'bed',x:216,y:62,w:70}]},
      text:'狼敲开门，一口吞下了外婆，然后穿上她的衣服，戴上她的帽子，躺进被窝里等着。'},
     {scene:{bg:'day',items:[{k:'redhood',x:22,y:42,w:80},{k:'bed',x:122,y:52,w:70},{k:'wolf',x:206,y:42,w:80}]},
      text:'小红帽到了，觉得外婆今天怪怪的。外婆，你的耳朵怎么这么大？狼说：好听得清你说话呀。'},
     {scene:{bg:'day',items:[{k:'wolf',x:16,y:42,w:80},{k:'redhood',x:126,y:42,w:80},{k:'bed',x:214,y:52,w:70}]},
      text:'外婆，你的嘴巴怎么这么大？狼一下子跳起来：好让我一口吃掉你！小红帽吓得大叫。'},
     {scene:{bg:'day',items:[{k:'hunter',x:12,y:42,w:80},{k:'wolf',x:104,y:42,w:80},{k:'redhood',x:196,y:42,w:80}]},
      text:'一个猎人正好路过，冲进屋里，把大灰狼赶跑了。小红帽躲在他身后，心还在怦怦跳。'},
     {scene:{bg:'day',items:[{k:'hunter',x:12,y:42,w:80},{k:'grandma',x:104,y:42,w:80},{k:'redhood',x:196,y:42,w:80}]},
      text:'猎人剪开狼的肚子，外婆从里面出来了。小红帽抱着外婆，眼泪都笑出来了。'},
     {scene:{bg:'day',items:[{k:'redhood',x:16,y:42,w:80},{k:'grandma',x:110,y:42,w:80},{k:'tree',x:206,y:52,w:70},{k:'heart',x:74,y:4,w:36}]},
      text:'从那以后，小红帽记住了：陌生人的话不能信，走路要走大路。她每个星期都去看外婆。'}
   ],
   quiz:{prompt:'谁救了小红帽和外婆？', opts:[
     {art:'hunter', correct:true, label:'猎人'},
     {art:'prince', correct:false, label:'王子'}
   ]},
   quiz2:{prompt:'小红帽做错了什么？', opts:[
     {art:'wolf', correct:true, label:'把地址告诉狼'},
     {art:'basket', correct:false, label:'忘了带篮子'}
   ]}},

  {id:'alibaba', title:'阿里巴巴和四十大盗', cover:'cave',
   pages:[
     {scene:{bg:'field',items:[{k:'person',x:22,y:24,w:80},{k:'cart',x:122,y:24,w:80},{k:'mountain',x:216,y:34,w:70}]},
      text:'很久以前，阿拉伯有个穷苦的樵夫，叫阿里巴巴。他每天赶着小毛驴上山砍柴，日子过得很清苦。'},
     {scene:{bg:'field',items:[{k:'bandit',x:20,y:24,w:80},{k:'bandit',x:108,y:24,w:70},{k:'cave',x:192,y:34,w:70}]},
      text:'一天，他躲在石头后面，看见四十个强盗来到山崖前。为首的喊：芝麻，开门！一块大石头缓缓移开。'},
     {scene:{bg:'field',items:[{k:'bandit',x:20,y:24,w:80},{k:'cave',x:118,y:34,w:70},{k:'chest',x:206,y:44,w:60}]},
      text:'强盗把抢来的金银搬进洞里，又喊：芝麻，关门！石门合上了，他们骑着马走远了。'},
     {scene:{bg:'night',items:[{k:'cave',x:176,y:42,w:90},{k:'chest',x:22,y:62,w:70},{k:'jar',x:108,y:62,w:70}]},
      text:'阿里巴巴学着喊：芝麻，开门！石门真的开了。洞里堆满了金币、宝石和绸缎，亮得睁不开眼。'},
     {scene:{bg:'day',items:[{k:'person',x:20,y:42,w:80},{k:'chest',x:130,y:72,w:50},{k:'jar',x:200,y:62,w:60}]},
      text:'他没有多拿，只装了一小袋金币就赶回家。他对哥哥说：这钱不能一个人花，要分给穷人。'},
     {scene:{bg:'night',items:[{k:'bandit',x:20,y:52,w:80},{k:'chest',x:116,y:62,w:70},{k:'cave',x:192,y:42,w:90}]},
      text:'哥哥贪心，赶着十头骡子进洞，装满一袋又一袋。可他太高兴，忘了关门的口令，被关在了洞里。'},
     {scene:{bg:'night',items:[{k:'jar',x:22,y:62,w:70},{k:'jar',x:100,y:62,w:70},{k:'jar',x:178,y:62,w:70},{k:'bandit',x:246,y:82,w:48}]},
      text:'强盗发现有人来过，顺着脚印找到阿里巴巴家。他们藏在油罐里，打算半夜动手。'},
     {scene:{bg:'night',items:[{k:'maid',x:22,y:52,w:80},{k:'jar',x:122,y:62,w:70},{k:'fire',x:206,y:62,w:70}]},
      text:'聪明的女仆发现了罐子里的动静。她烧开一锅油，悄悄倒进每个罐子，强盗再也不能动了。'},
     {scene:{bg:'night',items:[{k:'maid',x:16,y:52,w:80},{k:'bandit',x:108,y:52,w:80},{k:'person',x:200,y:52,w:80}]},
      text:'强盗头子来敲门，女仆早有准备。她和阿里巴巴一起，把剩下的强盗全都抓住了。'},
     {scene:{bg:'day',items:[{k:'person',x:14,y:42,w:80},{k:'chest',x:110,y:72,w:60},{k:'jar',x:188,y:62,w:60},{k:'heart',x:70,y:4,w:36}]},
      text:'阿里巴巴把洞里的财宝分给全村的穷人。大家不再挨饿，都说：善良的人，运气不会差。'}
   ],
   quiz:{prompt:'打开山洞的口令是什么？', opts:[
     {art:'cave', correct:true, label:'芝麻开门'},
     {art:'chest', correct:false, label:'金币开门'}
   ]},
   quiz2:{prompt:'谁发现了罐子里的强盗？', opts:[
     {art:'maid', correct:true, label:'女仆'},
     {art:'person', correct:false, label:'哥哥'}
   ]}}
];
