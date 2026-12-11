// 奇趣乐园 · poem.js —— 由 index.html 单文件按模块拆出，加载顺序见 index.html 底部的 script 标签
/* ================= 诗词堂 ================= */
const POEMS = [
  {id:'goose', title:'咏鹅', author:'唐 · 骆宾王', cover:'goose',
   lines:['鹅，鹅，鹅，','曲项向天歌。','白毛浮绿水，','红掌拨清波。'],
   scene:sceneSVG('water',[{k:'goose',x:80,y:34,w:112},{k:'goose',x:196,y:62,w:80}]),
   quiz:{prompt:'曲项向天歌的是谁？', opts:[
     {key:'goose', correct:true, label:'鹅', svg:ART.goose()},
     {key:'duck', correct:false, label:'鸭', svg:ART.duck()}
   ]}},
  {id:'moon', title:'静夜思', author:'唐 · 李白', cover:'moon',
   lines:['床前明月光，','疑是地上霜。','举头望明月，','低头思故乡。'],
   scene:sceneSVG('night',[{k:'bed',x:52,y:58,w:110},{k:'moon',x:190,y:10,w:64}]),
   quiz:{prompt:'诗人抬起头看到了什么？', opts:[
     {key:'moon', correct:true, label:'月亮', svg:ART.moon()},
     {key:'sun', correct:false, label:'太阳', svg:ART.sun()}
   ]}},
  {id:'farm', title:'悯农（其二）', author:'唐 · 李绅', cover:'farmer',
   lines:['锄禾日当午，','汗滴禾下土。','谁知盘中餐，','粒粒皆辛苦。'],
   scene:sceneSVG('field',[{k:'farmer',x:108,y:36,w:92}]),
   quiz:{prompt:'太阳底下辛苦种粮的是谁？', opts:[
     {key:'farmer', correct:true, label:'农民', svg:ART.farmer()},
     {key:'cat', correct:false, label:'小猫', svg:ART.cat()}
   ]}},
  {id:'spring', title:'春晓', author:'唐 · 孟浩然', cover:'bird',
   lines:['春眠不觉晓，','处处闻啼鸟。','夜来风雨声，','花落知多少。'],
   scene:sceneSVG('day',[{k:'bird',x:52,y:30,w:62},{k:'flower',x:150,y:62,w:66},{k:'tree',x:220,y:34,w:80},{k:'wind',x:116,y:2,w:52},{k:'rain',x:176,y:10,w:50}]),
   quiz:{prompt:'处处闻啼鸟，叫的是谁？', opts:[
     {key:'bird', correct:true, label:'小鸟', svg:ART.bird()},
     {key:'cat', correct:false, label:'小猫', svg:ART.cat()}
   ]}},
  {id:'village', title:'山村咏怀', author:'宋 · 邵雍', cover:'flower',
   lines:['一去二三里，','烟村四五家。','亭台六七座，','八九十枝花。'],
   scene:sceneSVG('field',[{k:'tree',x:36,y:34,w:80},{k:'flower',x:132,y:66,w:60},{k:'house',x:150,y:64,w:60},{k:'tower',x:220,y:40,w:64}]),
   quiz:{prompt:'八九十枝的是什么？', opts:[
     {key:'flower', correct:true, label:'花', svg:ART.flower()},
     {key:'fish', correct:false, label:'鱼', svg:ART.fish()}
   ]}},
  {id:'jiangnan', title:'江南', author:'汉 · 乐府', cover:'lotus',
   lines:['江南可采莲，','莲叶何田田。','鱼戏莲叶间。','鱼戏莲叶东，','鱼戏莲叶西，','鱼戏莲叶南，','鱼戏莲叶北。'],
   scene:sceneSVG('water',[{k:'lotus',x:118,y:52,w:60},{k:'fish',x:50,y:104,w:54},{k:'fish',x:190,y:108,w:50}]),
   quiz:{prompt:'在莲叶间游来游去的是谁？', opts:[
     {key:'fish', correct:true, label:'小鱼', svg:ART.fish()},
     {key:'bird', correct:false, label:'小鸟', svg:ART.bird()}
   ]}},
  {id:'painting', title:'画', author:'唐 · 王维', cover:'mountain',
   lines:['远看山有色，','近听水无声。','春去花还在，','人来鸟不惊。'],
   scene:sceneSVG('day',[{k:'mountain',x:16,y:36,w:100},{k:'flower',x:140,y:68,w:56},{k:'bird',x:214,y:34,w:56},{k:'water',x:230,y:90,w:60}]),
   quiz:{prompt:'人走过来，谁一点也不害怕？', opts:[
     {key:'bird', correct:true, label:'小鸟', svg:ART.bird()},
     {key:'fish', correct:false, label:'小鱼', svg:ART.fish()}
   ]}},
  {id:'tower', title:'登鹳雀楼', author:'唐 · 王之涣', cover:'tower',
   lines:['白日依山尽，','黄河入海流。','欲穷千里目，','更上一层楼。'],
   scene:sceneSVG('water',[{k:'mountain',x:24,y:18,w:100},{k:'mountain',x:120,y:34,w:80},{k:'tower',x:206,y:14,w:92}]),
   quiz:{prompt:'白日依山尽，太阳落到了哪里？', opts:[
     {key:'mountain', correct:true, label:'大山', svg:ART.mountain()},
     {key:'tree', correct:false, label:'大树', svg:ART.tree()}
   ]}},
  {id:'pool', title:'池上', author:'唐 · 白居易', cover:'person',
   lines:['小娃撑小艇，','偷采白莲回。','不解藏踪迹，','浮萍一道开。'],
   scene:sceneSVG('water',[{k:'person',x:44,y:44,w:74},{k:'lotus',x:190,y:58,w:60},{k:'fish',x:250,y:104,w:40}]),
   quiz:{prompt:'小娃撑着小艇去采什么？', opts:[
     {key:'lotus', correct:true, label:'白莲', svg:ART.lotus()},
     {key:'fish', correct:false, label:'小鱼', svg:ART.fish()}
   ]}},
  {id:'plum', title:'梅花', author:'宋 · 王安石', cover:'plum',
   lines:['墙角数枝梅，','凌寒独自开。','遥知不是雪，','为有暗香来。'],
   scene:sceneSVG('day',[{k:'house',x:52,y:30,w:94},{k:'plum',x:178,y:62,w:62},{k:'snow',x:206,y:98,w:56}]),
   quiz:{prompt:'梅花白得像什么？', opts:[
     {key:'snow', correct:true, label:'雪', svg:ART.snow()},
     {key:'sun', correct:false, label:'太阳', svg:ART.sun()}
   ]}},
  {id:'rooster', title:'画鸡', author:'明 · 唐寅', cover:'rooster',
   lines:['头上红冠不用裁，','满身雪白走将来。','平生不敢轻言语，','一叫千门万户开。'],
   scene:sceneSVG('day',[{k:'rooster',x:78,y:36,w:82},{k:'sun',x:230,y:12,w:46},{k:'house',x:18,y:40,w:72}]),
   quiz:{prompt:'什么动物一叫，千家万户就开门？', opts:[
     {key:'rooster', correct:true, label:'公鸡', svg:ART.rooster()},
     {key:'duck', correct:false, label:'鸭子', svg:ART.duck()}
   ]}},
  {id:'cottage', title:'村居', author:'清 · 高鼎', cover:'kite',
   lines:['草长莺飞二月天，','拂堤杨柳醉春烟。','儿童散学归来早，','忙趁东风放纸鸢。'],
   scene:sceneSVG('day',[{k:'person',x:52,y:40,w:72},{k:'kite',x:150,y:22,w:60},{k:'willow',x:220,y:38,w:68},{k:'oriole',x:8,y:4,w:46},{k:'wind',x:0,y:56,w:46},{k:'grass',x:124,y:94,w:58}]),
   quiz:{prompt:'孩子们放学回来，忙着放什么？', opts:[
     {key:'kite', correct:true, label:'风筝', svg:ART.kite('#FF70A6')},
     {key:'bed', correct:false, label:'睡觉', svg:ART.bed()}
   ]}},
  {id:'jiangxue', title:'江雪', author:'唐 · 柳宗元', cover:'snow',
   lines:['千山鸟飞绝，','万径人踪灭。','孤舟蓑笠翁，','独钓寒江雪。'],
   scene:sceneSVG('water',[{k:'mountain',x:12,y:12,w:112},{k:'boat',x:108,y:70,w:88},{k:'person',x:132,y:78,w:46},{k:'snow',x:198,y:60,w:84}]),
   quiz:{prompt:'独钓寒江雪，老翁在做什么？', opts:[
     {key:'fish', correct:true, label:'钓鱼', svg:ART.fish()},
     {key:'bed', correct:false, label:'睡觉', svg:ART.bed()}
   ]}},
  {id:'luzhai', title:'鹿柴', author:'唐 · 王维', cover:'pine',
   lines:['空山不见人，','但闻人语响。','返景入深林，','复照青苔上。'],
   scene:sceneSVG('day',[{k:'mountain',x:10,y:14,w:112},{k:'pine',x:148,y:36,w:94},{k:'sun',x:240,y:20,w:40},{k:'moss',x:150,y:112,w:58}]),
   quiz:{prompt:'空山不见人，诗人听到了什么？', opts:[
     {key:'person', correct:true, label:'说话声', svg:ART.person()},
     {key:'note', correct:false, label:'唱歌声', svg:ART.note()}
   ]}},
  {id:'xiangsi', title:'相思', author:'唐 · 王维', cover:'heart',
   lines:['红豆生南国，','春来发几枝。','愿君多采撷，','此物最相思。'],
   scene:sceneSVG('day',[{k:'tree',x:44,y:28,w:100},{k:'flower',x:170,y:64,w:58},{k:'heart',x:230,y:22,w:44}]),
   quiz:{prompt:'红豆最像什么？', opts:[
     {key:'heart', correct:true, label:'一颗心', svg:ART.heart()},
     {key:'moon', correct:false, label:'月亮', svg:ART.moon()}
   ]}},
  {id:'xunyin', title:'寻隐者不遇', author:'唐 · 贾岛', cover:'pine',
   lines:['松下问童子，','言师采药去。','只在此山中，','云深不知处。'],
   scene:sceneSVG('day',[{k:'pine',x:26,y:24,w:100},{k:'person',x:150,y:56,w:70},{k:'cloud',x:228,y:16,w:56},{k:'mountain',x:104,y:50,w:68}]),
   quiz:{prompt:'童子说师父去哪儿了？', opts:[
     {key:'mountain', correct:true, label:'上山采药', svg:ART.mountain()},
     {key:'fish', correct:false, label:'河边钓鱼', svg:ART.fish()}
   ]}},
  {id:'jueju', title:'绝句', author:'唐 · 杜甫', cover:'oriole',
   lines:['两个黄鹂鸣翠柳，','一行白鹭上青天。','窗含西岭千秋雪，','门泊东吴万里船。'],
   scene:sceneSVG('day',[{k:'willow',x:22,y:34,w:90},{k:'oriole',x:124,y:22,w:52},{k:'crane',x:196,y:18,w:68},{k:'snow',x:196,y:88,w:56},{k:'boat',x:120,y:64,w:76}]),
   quiz:{prompt:'两个黄鹂在哪儿唱歌？', opts:[
     {key:'willow', correct:true, label:'柳树上', svg:ART.willow()},
     {key:'fish', correct:false, label:'河水里', svg:ART.fish()}
   ]}},
  {id:'waterfall', title:'望庐山瀑布', author:'唐 · 李白', cover:'waterfall',
   lines:['日照香炉生紫烟，','遥看瀑布挂前川。','飞流直下三千尺，','疑是银河落九天。'],
   scene:sceneSVG('water',[{k:'mountain',x:56,y:10,w:126},{k:'sun',x:230,y:16,w:44},{k:'cloud',x:26,y:24,w:54},{k:'waterfall',x:96,y:24,w:110}]),
   quiz:{prompt:'瀑布从山上流下来，像什么？', opts:[
     {key:'star', correct:true, label:'银河', svg:ART.star()},
     {key:'rainbow', correct:false, label:'彩带', svg:ART.rainbow()}
   ]}},
  {id:'baidi', title:'早发白帝城', author:'唐 · 李白', cover:'boat',
   lines:['朝辞白帝彩云间，','千里江陵一日还。','两岸猿声啼不住，','轻舟已过万重山。'],
   scene:sceneSVG('water',[{k:'mountain',x:12,y:16,w:96},{k:'mountain',x:210,y:22,w:84},{k:'boat',x:112,y:74,w:82},{k:'monkey',x:52,y:52,w:50},{k:'cloud',x:140,y:4,w:56}]),
   quiz:{prompt:'诗人坐着什么出发？', opts:[
     {key:'boat', correct:true, label:'小船', svg:ART.boat()},
     {key:'bridge', correct:false, label:'大桥', svg:ART.bridge()}
   ]}},
  {id:'willow', title:'咏柳', author:'唐 · 贺知章', cover:'willow',
   lines:['碧玉妆成一树高，','万条垂下绿丝绦。','不知细叶谁裁出，','二月春风似剪刀。'],
   scene:sceneSVG('day',[{k:'willow',x:60,y:26,w:104},{k:'bird',x:196,y:26,w:48},{k:'flower',x:238,y:70,w:48},{k:'wind',x:180,y:80,w:56}]),
   quiz:{prompt:'诗里说的是什么树？', opts:[
     {key:'willow', correct:true, label:'柳树', svg:ART.willow()},
     {key:'peachblossom', correct:false, label:'桃树', svg:ART.peachblossom()}
   ]}},
  {id:'xiaochi', title:'小池', author:'宋 · 杨万里', cover:'lotus',
   lines:['泉眼无声惜细流，','树阴照水爱晴柔。','小荷才露尖尖角，','早有蜻蜓立上头。'],
   scene:sceneSVG('water',[{k:'lotus',x:118,y:42,w:70},{k:'fish',x:44,y:108,w:48},{k:'tree',x:220,y:20,w:76},{k:'dragonfly',x:150,y:20,w:52}]),
   quiz:{prompt:'小荷才露尖尖角，池塘里开的是什么花？', opts:[
     {key:'lotus', correct:true, label:'荷花', svg:ART.lotus()},
     {key:'tree', correct:false, label:'大树', svg:ART.tree()}
   ]}},
  {id:'shanxing', title:'山行', author:'唐 · 杜牧', cover:'maple',
   lines:['远上寒山石径斜，','白云生处有人家。','停车坐爱枫林晚，','霜叶红于二月花。'],
   scene:sceneSVG('day',[{k:'mountain',x:16,y:14,w:110},{k:'maple',x:140,y:30,w:92},{k:'house',x:232,y:56,w:56},{k:'cloud',x:200,y:4,w:56}]),
   quiz:{prompt:'霜叶红得像什么？', opts:[
     {key:'flower', correct:true, label:'二月花', svg:ART.flower()},
     {key:'snow', correct:false, label:'雪花', svg:ART.snow()}
   ]}},
  {id:'wind', title:'风', author:'唐 · 李峤', cover:'cloud',
   lines:['解落三秋叶，','能开二月花。','过江千尺浪，','入竹万竿斜。'],
   scene:sceneSVG('day',[{k:'tree',x:34,y:30,w:96},{k:'flower',x:142,y:66,w:54},{k:'cloud',x:204,y:14,w:70},{k:'bamboo',x:244,y:64,w:52},{k:'wind',x:132,y:0,w:48}]),
   quiz:{prompt:'风一吹，能开二月里的什么？', opts:[
     {key:'flower', correct:true, label:'花', svg:ART.flower()},
     {key:'star', correct:false, label:'星星', svg:ART.star()}
   ]}},
  {id:'wanglun', title:'赠汪伦', author:'唐 · 李白', cover:'boat',
   lines:['李白乘舟将欲行，','忽闻岸上踏歌声。','桃花潭水深千尺，','不及汪伦送我情。'],
   scene:sceneSVG('water',[{k:'boat',x:46,y:72,w:82},{k:'person',x:170,y:52,w:66},{k:'peachblossom',x:240,y:50,w:48}]),
   quiz:{prompt:'汪伦踏歌来送谁？', opts:[
     {key:'person', correct:true, label:'李白', svg:ART.person()},
     {key:'bear', correct:false, label:'小熊', svg:ART.bear()}
   ]}},
  {id:'youzi', title:'游子吟', author:'唐 · 孟郊', cover:'person',
   lines:['慈母手中线，','游子身上衣。','临行密密缝，','意恐迟迟归。','谁言寸草心，','报得三春晖。'],
   scene:sceneSVG('day',[{k:'person',x:40,y:46,w:82},{k:'grass',x:166,y:82,w:62},{k:'heart',x:236,y:26,w:46}]),
   quiz:{prompt:'临行密密缝的人是谁？', opts:[
     {key:'person', correct:true, label:'妈妈', svg:ART.person()},
     {key:'bear', correct:false, label:'小熊', svg:ART.bear()}
   ]}},
  {id:'langyue', title:'古朗月行', author:'唐 · 李白', cover:'moon',
   lines:['小时不识月，','呼作白玉盘。','又疑瑶台镜，','飞在青云端。'],
   scene:sceneSVG('night',[{k:'moon',x:110,y:6,w:70},{k:'cloud',x:26,y:34,w:80},{k:'star',x:232,y:22,w:44}]),
   quiz:{prompt:'小时候把月亮叫作什么？', opts:[
     {key:'plate', correct:true, label:'白玉盘', svg:ART.moon()},
     {key:'sun', correct:false, label:'大太阳', svg:ART.sun()}
   ]}},
  {id:'leyoub', title:'登乐游原', author:'唐 · 李商隐', cover:'sun',
   lines:['向晚意不适，','驱车登古原。','夕阳无限好，','只是近黄昏。'],
   scene:sceneSVG('day',[{k:'sun',x:126,y:38,w:62},{k:'hills',x:20,y:58,w:110},{k:'mountain',x:200,y:18,w:92},{k:'horse',x:150,y:58,w:64}]),
   quiz:{prompt:'夕阳无限好，说的是什么时候？', opts:[
     {key:'evening', correct:true, label:'傍晚', svg:ART.sun()},
     {key:'night', correct:false, label:'深夜', svg:ART.moon()}
   ]}},
  {id:'jingting', title:'独坐敬亭山', author:'唐 · 李白', cover:'mountain',
   lines:['众鸟高飞尽，','孤云独去闲。','相看两不厌，','只有敬亭山。'],
   scene:sceneSVG('day',[{k:'mountain',x:84,y:16,w:126},{k:'cloud',x:22,y:10,w:72},{k:'bird',x:226,y:16,w:50}]),
   quiz:{prompt:'众鸟高飞尽，飞走的是谁？', opts:[
     {key:'bird', correct:true, label:'小鸟', svg:ART.bird()},
     {key:'fish', correct:false, label:'小鱼', svg:ART.fish()}
   ]}},
  {id:'niaomin', title:'鸟鸣涧', author:'唐 · 王维', cover:'bird',
   lines:['人闲桂花落，','夜静春山空。','月出惊山鸟，','时鸣春涧中。'],
   scene:sceneSVG('night',[{k:'mountain',x:70,y:14,w:120},{k:'moon',x:22,y:6,w:52},{k:'bird',x:214,y:40,w:56},{k:'chrys',x:150,y:80,w:56}]),
   quiz:{prompt:'月亮出来，惊动了谁？', opts:[
     {key:'bird', correct:true, label:'山鸟', svg:ART.bird()},
     {key:'frog', correct:false, label:'青蛙', svg:ART.frog()}
   ]}},
  {id:'fengqiao', title:'枫桥夜泊', author:'唐 · 张继', cover:'maple',
   lines:['月落乌啼霜满天，','江枫渔火对愁眠。','姑苏城外寒山寺，','夜半钟声到客船。'],
   scene:sceneSVG('night',[{k:'boat',x:150,y:68,w:100},{k:'maple',x:34,y:34,w:92},{k:'moon',x:232,y:4,w:46},{k:'tower',x:236,y:66,w:60},{k:'lantern',x:176,y:64,w:48}]),
   quiz:{prompt:'夜半钟声传到了哪里？', opts:[
     {key:'boat', correct:true, label:'客船上', svg:ART.boat()},
     {key:'bed', correct:false, label:'小床上', svg:ART.bed()}
   ]}},
  {id:'tianmen', title:'望天门山', author:'唐 · 李白', cover:'boat',
   lines:['天门中断楚江开，','碧水东流至此回。','两岸青山相对出，','孤帆一片日边来。'],
   scene:sceneSVG('water',[{k:'mountain',x:6,y:10,w:100},{k:'mountain',x:190,y:14,w:100},{k:'boat',x:126,y:88,w:64},{k:'sun',x:250,y:2,w:40}]),
   quiz:{prompt:'孤帆一片从哪边来？', opts:[
     {key:'sun', correct:true, label:'太阳那边', svg:ART.sun()},
     {key:'moon', correct:false, label:'月亮那边', svg:ART.moon()}
   ]}},
  {id:'yinhu', title:'饮湖上初晴后雨', author:'宋 · 苏轼', cover:'water',
   lines:['水光潋滟晴方好，','山色空蒙雨亦奇。','欲把西湖比西子，','淡妆浓抹总相宜。'],
   scene:sceneSVG('water',[{k:'mountain',x:16,y:6,w:110},{k:'boat',x:170,y:82,w:82},{k:'cloud',x:212,y:8,w:70},{k:'rain',x:150,y:6,w:56}]),
   quiz:{prompt:'诗人把西湖比作了谁？', opts:[
     {key:'person', correct:true, label:'美人西子', svg:ART.person()},
     {key:'fish', correct:false, label:'小鱼', svg:ART.fish()}
   ]}},
  {id:'huichong', title:'惠崇春江晚景', author:'宋 · 苏轼', cover:'duck',
   lines:['竹外桃花三两枝，','春江水暖鸭先知。','蒌蒿满地芦芽短，','正是河豚欲上时。'],
   scene:sceneSVG('water',[{k:'duck',x:60,y:66,w:76},{k:'peachblossom',x:190,y:34,w:62},{k:'grass',x:236,y:92,w:54},{k:'bamboo',x:16,y:20,w:64}]),
   quiz:{prompt:'春江水暖谁先知道？', opts:[
     {key:'duck', correct:true, label:'鸭子', svg:ART.duck()},
     {key:'frog', correct:false, label:'青蛙', svg:ART.frog()}
   ]}},
  {id:'xilin', title:'题西林壁', author:'宋 · 苏轼', cover:'mountain',
   lines:['横看成岭侧成峰，','远近高低各不同。','不识庐山真面目，','只缘身在此山中。'],
   scene:sceneSVG('day',[{k:'mountain',x:6,y:10,w:104},{k:'mountain',x:104,y:22,w:96},{k:'hills',x:206,y:66,w:90}]),
   quiz:{prompt:'为什么看不清庐山的样子？', opts:[
     {key:'in', correct:true, label:'人在山里面', svg:ART.mountain()},
     {key:'dark', correct:false, label:'天太黑了', svg:ART.moon()}
   ]}},
  {id:'bee', title:'蜂', author:'唐 · 罗隐', cover:'bee',
   lines:['不论平地与山尖，','无限风光尽被占。','采得百花成蜜后，','为谁辛苦为谁甜？'],
   scene:sceneSVG('day',[{k:'mountain',x:16,y:56,w:66},{k:'flower',x:60,y:62,w:64},{k:'flower',x:112,y:78,w:56},{k:'honey',x:196,y:44,w:78},{k:'bee',x:150,y:34,w:52}]),
   quiz:{prompt:'蜜蜂采百花，是为了酿什么？', opts:[
     {key:'honey', correct:true, label:'蜂蜜', svg:ART.honey()},
     {key:'bread', correct:false, label:'面包', svg:ART.bread()}
   ]}},
  {id:'xiaoer', title:'小儿垂钓', author:'唐 · 胡令能', cover:'fish',
   lines:['蓬头稚子学垂纶，','侧坐莓苔草映身。','路人借问遥招手，','怕得鱼惊不应人。'],
   scene:sceneSVG('field',[{k:'person',x:52,y:48,w:82},{k:'grass',x:176,y:80,w:62},{k:'fish',x:238,y:98,w:48},{k:'moss',x:36,y:104,w:56}]),
   quiz:{prompt:'小孩为什么不回答路人？', opts:[
     {key:'fish', correct:true, label:'怕吓跑小鱼', svg:ART.fish()},
     {key:'sleep', correct:false, label:'他睡着了', svg:ART.bed()}
   ]}},
  {id:'yuanri', title:'元日', author:'宋 · 王安石', cover:'gift',
   lines:['爆竹声中一岁除，','春风送暖入屠苏。','千门万户曈曈日，','总把新桃换旧符。'],
   scene:sceneSVG('day',[{k:'sun',x:196,y:4,w:62},{k:'house',x:30,y:42,w:92},{k:'gift',x:140,y:82,w:52},{k:'bamboo',x:110,y:70,w:52},{k:'wind',x:180,y:60,w:52}]),
   quiz:{prompt:'元日过的是什么节？', opts:[
     {key:'new', correct:true, label:'新年', svg:ART.gift()},
     {key:'mid', correct:false, label:'中秋节', svg:ART.moon()}
   ]}},
  {id:'chile', title:'敕勒歌', author:'北朝 · 民歌', cover:'cow',
   lines:['敕勒川，','阴山下。','天似穹庐，','笼盖四野。','天苍苍，','野茫茫，','风吹草低见牛羊。'],
   scene:sceneSVG('field',[{k:'mountain',x:16,y:0,w:110},{k:'grass',x:130,y:88,w:60},{k:'cow',x:186,y:52,w:78},{k:'sheep',x:250,y:76,w:50},{k:'wind',x:150,y:2,w:54}]),
   quiz:{prompt:'风吹草低，看见了什么？', opts:[
     {key:'cow', correct:true, label:'牛羊', svg:ART.cow()},
     {key:'fish', correct:false, label:'小鱼', svg:ART.fish()}
   ]}},
  {id:'jiangpan', title:'江畔独步寻花', author:'唐 · 杜甫', cover:'flower',
   lines:['黄四娘家花满蹊，','千朵万朵压枝低。','留连戏蝶时时舞，','自在娇莺恰恰啼。'],
   scene:sceneSVG('day',[{k:'flower',x:16,y:66,w:64},{k:'flower',x:92,y:80,w:56},{k:'oriole',x:186,y:24,w:54},{k:'tree',x:240,y:66,w:56},{k:'butterfly',x:110,y:40,w:50}]),
   quiz:{prompt:'千朵万朵压低了什么？', opts:[
     {key:'flower', correct:true, label:'花枝', svg:ART.flower()},
     {key:'grass', correct:false, label:'小草', svg:ART.grass()}
   ]}},
  {id:'yesu', title:'夜宿山寺', author:'唐 · 李白', cover:'tower',
   lines:['危楼高百尺，','手可摘星辰。','不敢高声语，','恐惊天上人。'],
   scene:sceneSVG('night',[{k:'tower',x:94,y:34,w:96},{k:'star',x:24,y:10,w:44},{k:'moon',x:222,y:6,w:52}]),
   quiz:{prompt:'楼上的人想摘什么？', opts:[
     {key:'star', correct:true, label:'星星', svg:ART.star()},
     {key:'moon', correct:false, label:'月亮', svg:ART.moon()}
   ]}},
  {id:'suojian', title:'所见', author:'清 · 袁枚', cover:'cow',
   lines:['牧童骑黄牛，','歌声振林樾。','意欲捕鸣蝉，','忽然闭口立。'],
   scene:sceneSVG('field',[{k:'cow',x:66,y:52,w:110},{k:'tree',x:200,y:34,w:88},{k:'cicada',x:216,y:50,w:48}]),
   quiz:{prompt:'牧童骑着什么走？', opts:[
     {key:'cow', correct:true, label:'黄牛', svg:ART.cow()},
     {key:'duck', correct:false, label:'鸭子', svg:ART.duck()}
   ]}},
  {id:'cao', title:'草（节选）', author:'唐 · 白居易', cover:'grass',
   lines:['离离原上草，','一岁一枯荣。','野火烧不尽，','春风吹又生。'],
   scene:sceneSVG('field',[{k:'grass',x:34,y:94,w:76},{k:'grass',x:112,y:100,w:64},{k:'grass',x:190,y:84,w:80},{k:'sun',x:236,y:12,w:48},{k:'fire',x:110,y:52,w:52},{k:'wind',x:170,y:26,w:52}]),
   quiz:{prompt:'春风一吹，草怎么样了？', opts:[
     {key:'grass', correct:true, label:'又长出来了', svg:ART.grass()},
     {key:'stones', correct:false, label:'再也不长', svg:ART.stones()}
   ]}},
  {id:'huixiang', title:'回乡偶书', author:'唐 · 贺知章', cover:'house',
   lines:['少小离家老大回，','乡音无改鬓毛衰。','儿童相见不相识，','笑问客从何处来。'],
   scene:sceneSVG('day',[{k:'house',x:150,y:44,w:118},{k:'person',x:52,y:56,w:78},{k:'tree',x:24,y:40,w:64}]),
   quiz:{prompt:'村里的小孩把诗人当成谁？', opts:[
     {key:'person', correct:true, label:'外来的客人', svg:ART.person()},
     {key:'house', correct:false, label:'家里的叔叔', svg:ART.house()}
   ]}},
  {id:'qingming', title:'清明', author:'唐 · 杜牧', cover:'rain',
   lines:['清明时节雨纷纷，','路上行人欲断魂。','借问酒家何处有，','牧童遥指杏花村。'],
   scene:sceneSVG('day',[{k:'rain',x:60,y:14,w:88},{k:'person',x:150,y:60,w:76},{k:'peachblossom',x:222,y:44,w:70},{k:'jar',x:22,y:66,w:52}]),
   quiz:{prompt:'这天天上落下什么？', opts:[
     {key:'rain', correct:true, label:'细细的雨', svg:ART.rain()},
     {key:'sun', correct:false, label:'大太阳', svg:ART.sun()}
   ]}},
  {id:'mujiang', title:'暮江吟', author:'唐 · 白居易', cover:'sun',
   lines:['一道残阳铺水中，','半江瑟瑟半江红。','可怜九月初三夜，','露似真珠月似弓。'],
   scene:sceneSVG('water',[{k:'sun',x:214,y:14,w:56},{k:'moon',x:120,y:8,w:52}]),
   quiz:{prompt:'「残阳铺水中」写的是什么时候？', opts:[
     {key:'sun', correct:true, label:'太阳快落山', svg:ART.sun()},
     {key:'moon', correct:false, label:'半夜三更', svg:ART.moon()}
   ]}},
  {id:'dongting', title:'望洞庭', author:'唐 · 刘禹锡', cover:'moon',
   lines:['湖光秋月两相和，','潭面无风镜未磨。','遥望洞庭山水翠，','白银盘里一青螺。'],
   scene:sceneSVG('night',[{k:'moon',x:206,y:12,w:58},{k:'mountain',x:44,y:60,w:104},{k:'water',x:120,y:70,w:90},{k:'boat',x:160,y:92,w:76}]),
   quiz:{prompt:'秋天的湖面上，天上挂着什么？', opts:[
     {key:'moon', correct:true, label:'月亮', svg:ART.moon()},
     {key:'sun', correct:false, label:'太阳', svg:ART.sun()}
   ]}},
  {id:'zhouye', title:'舟夜书所见', author:'清 · 查慎行', cover:'boat',
   lines:['月黑见渔灯，','孤光一点萤。','微微风簇浪，','散作满河星。'],
   scene:sceneSVG('night',[{k:'boat',x:96,y:60,w:108},{k:'star',x:36,y:20,w:40},{k:'star',x:214,y:34,w:44},{k:'star',x:140,y:12,w:32},{k:'lantern',x:130,y:74,w:44},{k:'wind',x:0,y:78,w:44}]),
   quiz:{prompt:'一点渔灯散开，像河里布满了什么？', opts:[
     {key:'star', correct:true, label:'星星', svg:ART.star()},
     {key:'fish', correct:false, label:'小鱼', svg:ART.fish()}
   ]}},
  {id:'zhulig', title:'竹里馆', author:'唐 · 王维', cover:'bamboo',
   lines:['独坐幽篁里，','弹琴复长啸。','深林人不知，','明月来相照。'],
   scene:sceneSVG('night',[{k:'bamboo',x:28,y:34,w:82},{k:'bamboo',x:196,y:38,w:78},{k:'person',x:112,y:62,w:70},{k:'moon',x:232,y:10,w:46}]),
   quiz:{prompt:'林子里没有人，只有谁来照着诗人？', opts:[
     {key:'moon', correct:true, label:'明月', svg:ART.moon()},
     {key:'note', correct:false, label:'琴声', svg:ART.note()}
   ]}},
  {id:'chiri', title:'迟日江山丽', author:'唐 · 杜甫', cover:'swallow',
   lines:['迟日江山丽，','春风花草香。','泥融飞燕子，','沙暖睡鸳鸯。'],
   scene:sceneSVG('day',[{k:'mountain',x:0,y:50,w:80},{k:'flower',x:34,y:96,w:72},{k:'swallow',x:120,y:26,w:56},{k:'water',x:196,y:88,w:76},{k:'duck',x:210,y:112,w:52},{k:'wind',x:210,y:0,w:48},{k:'grass',x:110,y:100,w:60}]),
   quiz:{prompt:'春风里飘来什么香味？', opts:[
     {key:'flower', correct:true, label:'花草香', svg:ART.flower()},
     {key:'apple', correct:false, label:'苹果香', svg:ART.apple()}
   ]}},
  {id:'farming', title:'悯农（其一）', author:'唐 · 李绅', cover:'paddy',
   lines:['春种一粒粟，','秋收万颗子。','四海无闲田，','农夫犹饿死。'],
   scene:sceneSVG('field',[{k:'farmer',x:52,y:44,w:96},{k:'paddy',x:160,y:70,w:96},{k:'sun',x:232,y:12,w:46}]),
   quiz:{prompt:'春天种下一粒种子，秋天会怎样？', opts:[
     {key:'corn', correct:true, label:'收很多粮食', svg:ART.corn()},
     {key:'bone', correct:false, label:'还是那一粒', svg:ART.bone()}
   ]}},
  {id:'chunye', title:'春夜喜雨', author:'唐 · 杜甫', cover:'rain',
   lines:['好雨知时节，当春乃发生。','随风潜入夜，润物细无声。','野径云俱黑，江船火独明。','晓看红湿处，花重锦官城。'],
   scene:sceneSVG('night',[{k:'boat',x:0,y:78,w:64},{k:'house',x:60,y:70,w:96},{k:'tree',x:190,y:60,w:90},{k:'flower',x:112,y:96,w:56},{k:'rain',x:20,y:10,w:64},{k:'cloud',x:140,y:2,w:54},{k:'wind',x:0,y:0,w:46}]),
   quiz:{prompt:'这首诗写的是什么天气？', opts:[{key:'rain', correct:true, label:'下雨', svg:ART.rain()},{key:'sun', correct:false, label:'出太阳', svg:ART.sun()},{key:'moon', correct:false, label:'月亮圆', svg:ART.moon()}]}},
  {id:'yujie', title:'玉阶怨', author:'唐 · 李白', cover:'moon',
   lines:['玉阶生白露，','夜久侵罗袜。','却下水晶帘，','玲珑望秋月。'],
   scene:sceneSVG('night',[{k:'house',x:60,y:70,w:80},{k:'person',x:170,y:50,w:70},{k:'moon',x:230,y:0,w:50}]),
   quiz:{prompt:'她在台阶上望什么？', opts:[{key:'moon', correct:true, label:'月亮', svg:ART.moon()},{key:'sun', correct:false, label:'太阳', svg:ART.sun()},{key:'rain', correct:false, label:'下雨', svg:ART.rain()}]}},
  {id:'jiangkou', title:'江碧鸟逾白', author:'唐 · 杜甫', cover:'bird',
   lines:['江碧鸟逾白，','山青花欲燃。','今春看又过，','何日是归年？'],
   scene:sceneSVG('water',[{k:'bird',x:40,y:10,w:60},{k:'flower',x:230,y:58,w:46},{k:'mountain',x:136,y:10,w:88}]),
   quiz:{prompt:'江水越绿，小鸟的羽毛看着怎样？', opts:[{key:'bird', correct:true, label:'更白', svg:ART.bird()},{key:'crow', correct:false, label:'变黑', svg:ART.crow()},{key:'duck', correct:false, label:'变黄', svg:ART.duck()}]}},
  {id:'jiuri', title:'九月九日忆山东兄弟', author:'唐 · 王维', cover:'mountain',
   lines:['独在异乡为异客，','每逢佳节倍思亲。','遥知兄弟登高处，','遍插茱萸少一人。'],
   scene:sceneSVG('day',[{k:'mountain',x:30,y:28,w:120},{k:'person',x:170,y:52,w:60},{k:'bird',x:228,y:14,w:44}]),
   quiz:{prompt:'过节的时候，他心里想的是谁？', opts:[{key:'person', correct:true, label:'家里的亲人', svg:ART.person()},{key:'bird', correct:false, label:'小鸟', svg:ART.bird()},{key:'fish', correct:false, label:'小鱼', svg:ART.fish()}]}},
  {id:'fengxue', title:'逢雪宿芙蓉山主人', author:'唐 · 刘长卿', cover:'snow',
   lines:['日暮苍山远，','天寒白屋贫。','柴门闻犬吠，','风雪夜归人。'],
   scene:sceneSVG('night',[{k:'hills',x:30,y:14,w:100},{k:'house',x:96,y:62,w:70},{k:'door',x:170,y:72,w:60},{k:'moon',x:230,y:0,w:48},{k:'snow',x:56,y:96,w:72},{k:'dog',x:230,y:104,w:50},{k:'wind',x:0,y:0,w:44}]),
   quiz:{prompt:'风雪夜里听到什么声音？', opts:[{key:'dog', correct:true, label:'狗叫', svg:ART.dog()},{key:'cat', correct:false, label:'猫叫', svg:ART.cat()},{key:'bird', correct:false, label:'鸟叫', svg:ART.bird()}]}},
  {id:'shanseng', title:'听蜀僧濬弹琴', author:'唐 · 李白', cover:'pine',
   lines:['蜀僧抱绿绮，','西下峨眉峰。','为我一挥手，','如听万壑松。'],
   scene:sceneSVG('day',[{k:'mountain',x:16,y:40,w:82},{k:'person',x:104,y:46,w:76},{k:'pine',x:190,y:42,w:80}]),
   quiz:{prompt:'琴声听起来像什么？', opts:[{key:'pine', correct:true, label:'松涛声', svg:ART.pine()},{key:'bird', correct:false, label:'鸟唱歌', svg:ART.bird()},{key:'rain', correct:false, label:'下雨声', svg:ART.rain()}]}},
  {id:'duojingmen', title:'渡荆门送别', author:'唐 · 李白', cover:'mountain',
   lines:['渡远荆门外，','来从楚国游。','山随平野尽，','江入大荒流。','月下飞天镜，','云生结海楼。'],
   scene:sceneSVG('water',[{k:'boat',x:30,y:60,w:80},{k:'mountain',x:130,y:10,w:100},{k:'moon',x:230,y:0,w:48},{k:'cloud',x:230,y:40,w:56}]),
   quiz:{prompt:'李白是坐什么过荆门的？', opts:[{key:'boat', correct:true, label:'坐船', svg:ART.boat()},{key:'horse', correct:false, label:'骑马', svg:ART.horse()},{key:'dog', correct:false, label:'走路', svg:ART.dog()}]}},
  {id:'shanzhong', title:'山中问答', author:'唐 · 李白', cover:'peachblossom',
   lines:['问余何意栖碧山，','笑而不答心自闲。','桃花流水窅然去，','别有天地非人间。'],
   scene:sceneSVG('field',[{k:'house',x:40,y:40,w:80},{k:'water',x:110,y:60,w:72},{k:'peachblossom',x:150,y:20,w:80},{k:'cloud',x:230,y:0,w:60},{k:'mountain',x:196,y:44,w:70}]),
   quiz:{prompt:'有人问他为啥住山里，他怎么样？', opts:[{key:'mouth', correct:true, label:'笑不答', svg:ART.mouth()},{key:'ear', correct:false, label:'捂住耳', svg:ART.ear()},{key:'foot', correct:false, label:'跺脚脚', svg:ART.foot()}]}},
  {id:'zashi', title:'杂诗', author:'唐 · 王维', cover:'plum',
   lines:['君自故乡来，','应知故乡事。','来日绮窗前，','寒梅著花未？'],
   scene:sceneSVG('field',[{k:'house',x:60,y:40,w:90},{k:'plum',x:180,y:70,w:70}]),
   quiz:{prompt:'他问的是窗前什么开了？', opts:[{key:'plum', correct:true, label:'梅花', svg:ART.plum()},{key:'peach', correct:false, label:'桃花', svg:ART.peach()},{key:'grass', correct:false, label:'小草', svg:ART.grass()}]}},
  {id:'guoqinzhuang', title:'过故人庄', author:'唐 · 孟浩然', cover:'house',
   lines:['故人具鸡黍，','邀我至田家。','绿树村边合，','青山郭外斜。'],
   scene:sceneSVG('field',[{k:'house',x:40,y:50,w:80},{k:'tree',x:140,y:20,w:70},{k:'grass',x:220,y:86,w:70},{k:'rooster',x:248,y:96,w:52},{k:'chrys',x:110,y:100,w:52},{k:'mountain',x:196,y:38,w:66}]),
   quiz:{prompt:'老朋友请他吃什么？', opts:[{key:'bread', correct:true, label:'农家饭', svg:ART.bread()},{key:'moon', correct:false, label:'尝月亮', svg:ART.moon()},{key:'grass', correct:false, label:'吃青草', svg:ART.grass()}]}},
  {id:'beigu', title:'次北固山下', author:'唐 · 王湾', cover:'boat',
   lines:['客路青山外，','行舟绿水前。','潮平两岸阔，','风正一帆悬。'],
   scene:sceneSVG('water',[{k:'boat',x:60,y:60,w:80},{k:'mountain',x:180,y:10,w:100},{k:'wind',x:120,y:16,w:54}]),
   quiz:{prompt:'水面上飘着什么？', opts:[{key:'boat', correct:true, label:'小船', svg:ART.boat()},{key:'house', correct:false, label:'房子', svg:ART.house()},{key:'cow', correct:false, label:'老牛', svg:ART.cow()}]}},
  {id:'fengrjsh', title:'逢入京使', author:'唐 · 岑参', cover:'horse',
   lines:['故园东望路漫漫，','双袖龙钟泪不干。','马上相逢无纸笔，','凭君传语报平安。'],
   scene:sceneSVG('field',[{k:'horse',x:60,y:50,w:90},{k:'mountain',x:190,y:14,w:96}]),
   quiz:{prompt:'他托使者带什么回去？', opts:[{key:'person', correct:true, label:'一句话', svg:ART.person()},{key:'gift', correct:false, label:'礼物', svg:ART.gift()},{key:'bread', correct:false, label:'干粮', svg:ART.bread()}]}},
  {id:'biedongda', title:'别董大', author:'唐 · 高适', cover:'goose',
   lines:['千里黄云白日曛，','北风吹雁雪纷纷。','莫愁前路无知己，','天下谁人不识君。'],
   scene:sceneSVG('field',[{k:'goose',x:40,y:10,w:60},{k:'cloud',x:140,y:4,w:80},{k:'snow',x:200,y:86,w:70},{k:'wind',x:222,y:0,w:44}]),
   quiz:{prompt:'北风吹着什么在雪里飞？', opts:[{key:'goose', correct:true, label:'大雁', svg:ART.goose()},{key:'fish', correct:false, label:'鱼儿', svg:ART.fish()},{key:'cat', correct:false, label:'猫咪', svg:ART.cat()}]}},
  {id:'liangzhou', title:'凉州词', author:'唐 · 王之涣', cover:'willow',
   lines:['黄河远上白云间，','一片孤城万仞山。','羌笛何须怨杨柳，','春风不度玉门关。'],
   scene:sceneSVG('day',[{k:'mountain',x:30,y:10,w:110},{k:'person',x:160,y:60,w:70},{k:'willow',x:218,y:40,w:76},{k:'cloud',x:150,y:0,w:66},{k:'wind',x:0,y:0,w:44}]),
   quiz:{prompt:'诗里的小城被什么围着？', opts:[{key:'mountain', correct:true, label:'高山', svg:ART.mountain()},{key:'water', correct:false, label:'大水', svg:ART.water()},{key:'tree', correct:false, label:'树林', svg:ART.tree()}]}},
  {id:'qiuci', title:'秋词', author:'唐 · 刘禹锡', cover:'crane',
   lines:['自古逢秋悲寂寥，','我言秋日胜春朝。','晴空一鹤排云上，','便引诗情到碧霄。'],
   scene:sceneSVG('day',[{k:'crane',x:60,y:10,w:60},{k:'cloud',x:140,y:50,w:90},{k:'sun',x:230,y:0,w:50}]),
   quiz:{prompt:'白鹤用翅膀推开什么飞上天？', opts:[{key:'cloud', correct:true, label:'白云', svg:ART.cloud()},{key:'rain', correct:false, label:'雨点', svg:ART.rain()},{key:'flag', correct:false, label:'旗子', svg:ART.flag()}]}},
  {id:'mashi', title:'马诗', author:'唐 · 李贺', cover:'horse',
   lines:['大漠沙如雪，','燕山月似钩。','何当金络脑，','快走踏清秋。'],
   scene:sceneSVG('night',[{k:'hills',x:60,y:20,w:100},{k:'moon',x:180,y:6,w:70},{k:'horse',x:170,y:80,w:70}]),
   quiz:{prompt:'沙漠里的沙子白得像什么？', opts:[{key:'snow', correct:true, label:'像下雪', svg:ART.snow()},{key:'fire', correct:false, label:'像着火', svg:ART.fire()},{key:'grass', correct:false, label:'像青草', svg:ART.grass()}]}},
  {id:'qibu', title:'七步', author:'魏晋 · 曹植', cover:'fire',
   lines:['煮豆持作羹，','漉豉以为汁。','萁向釜下燃，','豆在釜中泣。','本是同根生，','相煎何太急？'],
   scene:sceneSVG('field',[{k:'fire',x:60,y:70,w:70},{k:'grass',x:170,y:60,w:90}]),
   quiz:{prompt:'豆和豆萁是从哪里长出来的？', opts:[{key:'grass', correct:true, label:'同一根', svg:ART.grass()},{key:'tree', correct:false, label:'两棵树', svg:ART.tree()},{key:'water', correct:false, label:'两条河', svg:ART.water()}]}},
  {id:'chusai', title:'出塞', author:'唐 · 王昌龄', cover:'moon',
   lines:['秦时明月汉时关，','万里长征人未还。','但使龙城飞将在，','不教胡马度阴山。'],
   scene:sceneSVG('night',[{k:'hills',x:30,y:14,w:110},{k:'horse',x:150,y:60,w:80},{k:'moon',x:230,y:0,w:50}]),
   quiz:{prompt:'诗里说敌人不敢越过什么？', opts:[{key:'mountain', correct:true, label:'阴山', svg:ART.mountain()},{key:'water', correct:false, label:'大河', svg:ART.water()},{key:'door', correct:false, label:'大门', svg:ART.door()}]}},
  {id:'manxing', title:'漫兴', author:'唐 · 杜甫', cover:'peachblossom',
   lines:['肠断春江欲尽头，','杖藜徐步立芳洲。','颠狂柳絮随风舞，','轻薄桃花逐水流。'],
   scene:sceneSVG('day',[{k:'water',x:30,y:80,w:90},{k:'wind',x:170,y:0,w:70},{k:'willow',x:222,y:46,w:74},{k:'peachblossom',x:164,y:72,w:54}]),
   quiz:{prompt:'桃花掉进哪里随水跑了？', opts:[{key:'water', correct:true, label:'江水', svg:ART.water()},{key:'well', correct:false, label:'井里', svg:ART.well()},{key:'jar', correct:false, label:'罐子', svg:ART.jar()}]}},
  {id:'jianke', title:'剑客', author:'唐 · 贾岛', cover:'star',
   lines:['十年磨一剑，','霜刃未曾试。','今日把示君，','谁有不平事？'],
   scene:sceneSVG('day',[{k:'mountain',x:20,y:32,w:90},{k:'person',x:110,y:46,w:76},{k:'sword',x:196,y:52,w:70}]),
   quiz:{prompt:'这把剑磨了多久？', opts:[{key:'hand', correct:true, label:'十年', svg:ART.hand()},{key:'foot', correct:false, label:'一天', svg:ART.foot()},{key:'grass', correct:false, label:'一个秋天', svg:ART.grass()}]}},
  {id:'jiande', title:'宿建德江', author:'唐 · 孟浩然', cover:'boat',
   lines:['移舟泊烟渚，','日暮客愁新。','野旷天低树，','江清月近人。'],
   scene:sceneSVG('water',[{k:'boat',x:30,y:70,w:80},{k:'water',x:140,y:80,w:90},{k:'moon',x:230,y:0,w:50}]),
   quiz:{prompt:'到了晚上，谁来陪着他？', opts:[{key:'moon', correct:true, label:'月亮', svg:ART.moon()},{key:'dog', correct:false, label:'小狗', svg:ART.dog()},{key:'cow', correct:false, label:'老牛', svg:ART.cow()}]}},
  {id:'tianyuan', title:'田园乐', author:'唐 · 王维', cover:'peachblossom',
   lines:['桃红复含宿雨，','柳绿更带朝烟。','花落家童未扫，','莺啼山客犹眠。'],
   scene:sceneSVG('day',[{k:'rain',x:40,y:2,w:50},{k:'peachblossom',x:40,y:70,w:80},{k:'willow',x:140,y:42,w:80},{k:'oriole',x:230,y:6,w:60}]),
   quiz:{prompt:'清晨叫什么，屋里的人还在睡？', opts:[{key:'oriole', correct:true, label:'黄莺', svg:ART.oriole()},{key:'dog', correct:false, label:'小狗', svg:ART.dog()},{key:'rain', correct:false, label:'打雷', svg:ART.rain()}]}},
  {id:'xijian', title:'滁州西涧', author:'唐 · 韦应物', cover:'grass',
   lines:['独怜幽草涧边生，','上有黄鹂深树鸣。','春潮带雨晚来急，','野渡无人舟自横。'],
   scene:sceneSVG('water',[{k:'grass',x:30,y:80,w:80},{k:'tree',x:130,y:20,w:80},{k:'boat',x:220,y:70,w:70},{k:'oriole',x:60,y:20,w:52},{k:'rain',x:150,y:0,w:58}]),
   quiz:{prompt:'野外渡口边上只有什么？', opts:[{key:'boat', correct:true, label:'空船', svg:ART.boat()},{key:'horse', correct:false, label:'马', svg:ART.horse()},{key:'door', correct:false, label:'大门', svg:ART.door()}]}},
  {id:'shange', title:'善哉行', author:'魏晋 · 曹丕', cover:'paddy',
   lines:['朝日乐相乐，','酣饮不知醉。','悲弦激新声，','长笛吐清气。'],
   scene:sceneSVG('field',[{k:'paddy',x:50,y:70,w:90},{k:'sun',x:200,y:4,w:64},{k:'jar',x:150,y:54,w:56}]),
   quiz:{prompt:'太阳出来他们就做什么？', opts:[{key:'note', correct:true, label:'玩乐唱歌', svg:ART.note()},{key:'cow', correct:false, label:'去放牛', svg:ART.cow()},{key:'bird', correct:false, label:'去喂鸟', svg:ART.bird()}]}},
  {id:'jinling', title:'金陵酒肆留别', author:'唐 · 李白', cover:'willow',
   lines:['风吹柳花满店香，','吴姬压酒唤客尝。','金陵子弟来相送，','欲行不行各尽觞。'],
   scene:sceneSVG('day',[{k:'willow',x:40,y:30,w:90},{k:'house',x:150,y:60,w:80},{k:'wind',x:230,y:10,w:50},{k:'jar',x:138,y:66,w:50}]),
   quiz:{prompt:'风把什么吹得满店香？', opts:[{key:'willow', correct:true, label:'柳絮花', svg:ART.willow()},{key:'corn', correct:false, label:'玉米', svg:ART.corn()},{key:'peach', correct:false, label:'桃子', svg:ART.peach()}]}},
  {id:'ci_yujiaao', kind:'ci', title:'渔家傲·秋思', author:'宋 · 范仲淹', cover:'moon',
   lines:['塞下秋来风景异，','衡阳雁去无留意。','四面边声连角起。','千嶂里，','长烟落日孤城闭。','浊酒一杯家万里。'],
   scene:sceneSVG('night',[{k:'hills',x:30,y:14,w:100},{k:'goose',x:150,y:6,w:56},{k:'moon',x:230,y:0,w:50},{k:'jar',x:160,y:80,w:54}]),
   quiz:{prompt:'秋天大雁往哪边飞？', opts:[{key:'bird', correct:true, label:'往南', svg:ART.bird()},{key:'fish', correct:false, label:'下水', svg:ART.fish()},{key:'door', correct:false, label:'进门', svg:ART.door()}]}},
  {id:'ci_manjianghong', kind:'ci', title:'满江红·写怀', author:'宋 · 岳飞', cover:'flag',
   lines:['怒发冲冠，','凭栏处、潇潇雨歇。','抬望眼、仰天长啸，','壮怀激烈。','三十功名尘与土，','八千里路云和月。'],
   scene:sceneSVG('day',[{k:'flag',x:40,y:52,w:70},{k:'mountain',x:140,y:14,w:90},{k:'person',x:230,y:72,w:50},{k:'cloud',x:0,y:0,w:64},{k:'rain',x:246,y:0,w:50}]),
   quiz:{prompt:'他抬起头对着天做什么？', opts:[{key:'mouth', correct:true, label:'大声唱', svg:ART.mouth()},{key:'ear', correct:false, label:'睡午觉', svg:ART.ear()},{key:'foot', correct:false, label:'跺脚脚', svg:ART.foot()}]}},
  {id:'ci_niannujiao', kind:'ci', title:'念奴娇·赤壁怀古', author:'宋 · 苏轼', cover:'water',
   lines:['大江东去，','浪淘尽、千古风流人物。','乱石穿空，','惊涛拍岸，','卷起千堆雪。','江山如画。'],
   scene:sceneSVG('water',[{k:'boat',x:30,y:70,w:80},{k:'mountain',x:130,y:8,w:100},{k:'moon',x:230,y:0,w:48}]),
   quiz:{prompt:'浪卷起来的白沫像什么？', opts:[{key:'snow', correct:true, label:'像雪', svg:ART.snow()},{key:'fire', correct:false, label:'像火', svg:ART.fire()},{key:'corn', correct:false, label:'像玉米', svg:ART.corn()}]}},
  {id:'ci_yongyule', kind:'ci', title:'永遇乐·京口北固亭怀古', author:'宋 · 辛弃疾', cover:'mountain',
   lines:['千古江山，','英雄无觅、孙仲谋处。','斜阳草树，','寻常巷陌，','人道寄奴曾住。','金戈铁马，气吞万里如虎。'],
   scene:sceneSVG('day',[{k:'mountain',x:40,y:14,w:110},{k:'tree',x:14,y:72,w:50},{k:'house',x:160,y:60,w:70},{k:'horse',x:232,y:66,w:64},{k:'grass',x:66,y:90,w:56}]),
   quiz:{prompt:'词里说以前出名的是什么人？', opts:[{key:'person', correct:true, label:'英雄', svg:ART.person()},{key:'mouse', correct:false, label:'老鼠', svg:ART.mouse()},{key:'cow', correct:false, label:'老牛', svg:ART.cow()}]}},
  {id:'ci_moyuer', kind:'ci', title:'摸鱼儿·晚春', author:'宋 · 辛弃疾', cover:'tree',
   lines:['更能消、几番风雨，','匆匆春又归去。','惜春长怕花开早，','何况落红无数！','春且住。','见说道、天涯芳草无归路。'],
   scene:sceneSVG('day',[{k:'tree',x:40,y:30,w:100},{k:'bird',x:180,y:10,w:60},{k:'flower',x:200,y:52,w:70},{k:'rain',x:240,y:4,w:52},{k:'wind',x:150,y:72,w:52},{k:'grass',x:148,y:92,w:54}]),
   quiz:{prompt:'词里说谁也留不住什么？', opts:[{key:'flower', correct:true, label:'春天', svg:ART.flower()},{key:'bird', correct:false, label:'小鸟', svg:ART.bird()},{key:'cloud', correct:false, label:'白云', svg:ART.cloud()}]}},
  {id:'ci_zhuyingtai', kind:'ci', title:'祝英台近·晚春', author:'宋 · 辛弃疾', cover:'peachblossom',
   lines:['宝钗分，桃叶渡，烟柳暗南浦。','怕上层楼，十日九风雨。','断肠片片飞红，都无人管，','鬓边觑。','试把花卜归期，才簪又重数。','罗帐灯昏，哽咽梦中语。'],
   scene:sceneSVG('day',[{k:'peachblossom',x:40,y:42,w:80},{k:'willow',x:168,y:50,w:72},{k:'tower',x:242,y:62,w:58},{k:'rain',x:108,y:2,w:54},{k:'lantern',x:224,y:68,w:40},{k:'wind',x:0,y:0,w:44}]),
   quiz:{prompt:'这首词写的是哪个季节末尾？', opts:[{key:'flower', correct:true, label:'春天', svg:ART.flower()},{key:'corn', correct:false, label:'秋天', svg:ART.corn()},{key:'fire', correct:false, label:'冬天', svg:ART.fire()}]}},
  {id:'ci_pozhen', kind:'ci', title:'破阵子·为陈同甫赋壮词以寄之', author:'宋 · 辛弃疾', cover:'horse',
   lines:['醉里挑灯看剑，','梦回吹角连营。','八百里分麾下炙，','五十弦翻塞外声，','马作的卢飞快，弓如霹雳弦惊。','可怜白发生！'],
   scene:sceneSVG('night',[{k:'horse',x:60,y:60,w:80},{k:'flag',x:160,y:62,w:70},{k:'moon',x:230,y:0,w:50},{k:'lantern',x:4,y:76,w:56}]),
   quiz:{prompt:'梦里军营里响起什么声音？', opts:[{key:'note', correct:true, label:'号角声', svg:ART.note()},{key:'rain', correct:false, label:'下雨声', svg:ART.rain()},{key:'bird', correct:false, label:'鸟叫声', svg:ART.bird()}]}},
  {id:'ci_chounuer', kind:'ci', title:'丑奴儿·书博山道中壁', author:'宋 · 辛弃疾', cover:'house',
   lines:['少年不识愁滋味，','爱上层楼。','爱上层楼，','为赋新词强说愁。','而今识尽愁滋味，','欲说还休，却道天凉好个秋。'],
   scene:sceneSVG('day',[{k:'tower',x:60,y:40,w:90},{k:'cloud',x:200,y:0,w:60},{k:'person',x:180,y:60,w:70}]),
   quiz:{prompt:'他小时候爱爬什么？', opts:[{key:'tower', correct:true, label:'高楼', svg:ART.tower()},{key:'tree', correct:false, label:'大树', svg:ART.tree()},{key:'boat', correct:false, label:'小船', svg:ART.boat()}]}},
  {id:'ci_busuano', kind:'ci', title:'卜算子·我住长江头', author:'宋 · 李之仪', cover:'water',
   lines:['我住长江头，君住长江尾。','日日思君不见君，共饮长江水。','此水几时休，此恨何时已。','只愿君心似我心，','定不负相思意。'],
   scene:sceneSVG('water',[{k:'water',x:40,y:50,w:110},{k:'heart',x:200,y:10,w:50},{k:'boat',x:190,y:76,w:70}]),
   quiz:{prompt:'两个人住在同一条什么的两头？', opts:[{key:'water', correct:true, label:'大江', svg:ART.water()},{key:'door', correct:false, label:'大门', svg:ART.door()},{key:'mountain', correct:false, label:'大山', svg:ART.mountain()}]}},
  {id:'ci_nanxizi', kind:'ci', title:'南乡子·登京口北固亭有怀', author:'宋 · 辛弃疾', cover:'tower',
   lines:['何处望神州？','满眼风光北固楼。','千古兴亡多少事？','悠悠。','不尽长江滚滚流。'],
   scene:sceneSVG('water',[{k:'boat',x:40,y:66,w:80},{k:'mountain',x:170,y:12,w:110},{k:'tower',x:186,y:32,w:72}]),
   quiz:{prompt:'长江的水是怎么动的？', opts:[{key:'water', correct:true, label:'滚滚流', svg:ART.water()},{key:'wind', correct:false, label:'吹不动', svg:ART.wind()},{key:'stones', correct:false, label:'不会走', svg:ART.stones()}]}},
  {id:'ci_suzhongqing', kind:'ci', title:'诉衷情·当年万里觅封侯', author:'宋 · 陆游', cover:'horse',
   lines:['当年万里觅封侯，','匹马戍梁州。','关河梦断何处？','尘暗旧貂裘。','胡未灭，','鬓先秋，泪空流。'],
   scene:sceneSVG('day',[{k:'mountain',x:30,y:12,w:100},{k:'person',x:150,y:44,w:70},{k:'horse',x:226,y:60,w:70}]),
   quiz:{prompt:'当年他一个人骑着什么去守边？', opts:[{key:'horse', correct:true, label:'马', svg:ART.horse()},{key:'boat', correct:false, label:'船', svg:ART.boat()},{key:'cow', correct:false, label:'老牛', svg:ART.cow()}]}},
  {id:'ci_xiachun', kind:'ci', title:'谢池春·残寒销尽', author:'宋 · 陆游', cover:'grass',
   lines:['残寒销尽，疏雨过、清明后。','花径敛余红，风沼萦新皱。','乳燕穿庭户，飞絮沾襟袖。','正佳时、仍晚昼。','著人滋味，真个浓如酒。'],
   scene:sceneSVG('day',[{k:'rain',x:40,y:2,w:54},{k:'water',x:30,y:70,w:100},{k:'willow',x:140,y:42,w:80},{k:'flower',x:200,y:88,w:56},{k:'swallow',x:230,y:0,w:50},{k:'wind',x:96,y:0,w:48}]),
   quiz:{prompt:'小燕子在什么地方钻来钻去？', opts:[{key:'house', correct:true, label:'院子里', svg:ART.house()},{key:'water', correct:false, label:'江水里', svg:ART.water()},{key:'jar', correct:false, label:'罐子里', svg:ART.jar()}]}},
  {id:'ci_nanggezi', kind:'ci', title:'南歌子·手里金鹦鹉', author:'宋 · 欧阳修', cover:'flower',
   lines:['手里金鹦鹉，','胸前绣凤凰。','偷眼暗形相。','不如从嫁与，','作鸳鸯。'],
   scene:sceneSVG('day',[{k:'person',x:80,y:30,w:80},{k:'grass',x:20,y:86,w:60},{k:'flower',x:190,y:70,w:70}]),
   quiz:{prompt:'她偷偷打量人，心里想着啥？', opts:[{key:'mouth', correct:true, label:'嫁过去', svg:ART.mouth()},{key:'fish', correct:false, label:'抓鱼去', svg:ART.fish()},{key:'moon', correct:false, label:'看月亮', svg:ART.moon()}]}},
  {id:'ci_rulangui', kind:'ci', title:'阮郎归·初夏', author:'宋 · 苏轼', cover:'sun',
   lines:['绿槐高柳咽新蝉，薰风初入弦。','碧纱窗下水沉烟，棋声惊昼眠。','微雨过，小荷翻，','榴花开欲然。','玉盆纤手弄清泉，琼珠碎却圆。'],
   scene:sceneSVG('day',[{k:'rain',x:20,y:6,w:54},{k:'sun',x:200,y:2,w:60},{k:'lotus',x:40,y:42,w:80},{k:'door',x:160,y:66,w:60},{k:'willow',x:216,y:42,w:80},{k:'cicada',x:232,y:52,w:48},{k:'wind',x:84,y:0,w:44},{k:'flower',x:128,y:66,w:48}]),
   quiz:{prompt:'小孩用什么盆玩水？', opts:[{key:'jar', correct:true, label:'玉盆', svg:ART.jar()},{key:'cat', correct:false, label:'小猫', svg:ART.cat()},{key:'well', correct:false, label:'水井', svg:ART.well()}]}},
  {id:'ci_jianzi', kind:'ci', title:'减字木兰花·春怨', author:'宋 · 朱淑真', cover:'lantern',
   lines:['独行独坐，独唱独酬还独卧。','伫立伤神，无奈轻寒著摸人。','此情谁见，泪洗残妆无一半。','愁病相仍，剔尽寒灯梦不成。'],
   scene:sceneSVG('night',[{k:'house',x:40,y:60,w:90},{k:'person',x:150,y:76,w:56},{k:'moon',x:214,y:0,w:70},{k:'lantern',x:206,y:80,w:52}]),
   quiz:{prompt:'词里的人做什么都只有几个人？', opts:[{key:'person', correct:true, label:'一个人', svg:ART.person()},{key:'bird', correct:false, label:'两只鸟', svg:ART.bird()},{key:'dog', correct:false, label:'一条狗', svg:ART.dog()}]}},
  {id:'wangyuehy', title:'望月怀远', author:'唐 · 张九龄', cover:'moon',
   lines:['海上生明月，','天涯共此时。','情人怨遥夜，','竟夕起相思。','灭烛怜光满，','披衣觉露滋。','不堪盈手赠，','还寝梦佳期。'],
   scene:sceneSVG('night',[{k:'person',x:80,y:52,w:80},{k:'lantern',x:190,y:40,w:50},{k:'water',x:40,y:72,w:60}]),
   quiz:{prompt:'诗人抬头望的是天上的什么？', opts:[{key:'moon', correct:true, label:'月亮', svg:ART.moon()},{key:'sun', correct:false, label:'太阳', svg:ART.sun()}]}},
  {id:'changgexing', title:'长歌行', author:'汉 · 乐府', cover:'sun',
   lines:['青青园中葵，','朝露待日晞。','阳春布德泽，','万物生光辉。','常恐秋节至，','焜黄华叶衰。','百川东到海，','何时复西归？','少壮不努力，','老大徒伤悲。'],
   scene:sceneSVG('field',[{k:'person',x:40,y:24,w:80},{k:'grass',x:150,y:34,w:70},{k:'flower',x:220,y:44,w:56}]),
   quiz:{prompt:'这首诗劝我们要怎样做？', opts:[{key:'star', correct:true, label:'珍惜时间努力', svg:ART.star()},{key:'ball', correct:false, label:'天天玩耍', svg:ART.ball()}]}},
  {id:'youyuan', title:'游园不值', author:'宋 · 叶绍翁', cover:'peachblossom',
   lines:['应怜屐齿印苍苔，','小扣柴扉久不开。','春色满园关不住，','一枝红杏出墙来。'],
   scene:sceneSVG('field',[{k:'moss',x:60,y:44,w:60},{k:'peachblossom',x:160,y:44,w:60},{k:'door',x:230,y:34,w:70}]),
   quiz:{prompt:'什么花从墙里探了出来？', opts:[{key:'peachblossom', correct:true, label:'红杏', svg:ART.peachblossom()},{key:'plum', correct:false, label:'梅花', svg:ART.plum()}]}},
  {id:'chunri', title:'春日', author:'宋 · 朱熹', cover:'flower',
   lines:['胜日寻芳泗水滨，','无边光景一时新。','等闲识得东风面，','万紫千红总是春。'],
   scene:sceneSVG('day',[{k:'water',x:60,y:52,w:70},{k:'wind',x:150,y:6,w:52},{k:'flower',x:200,y:72,w:50},{k:'flower',x:240,y:72,w:50}]),
   quiz:{prompt:'诗里春天的颜色是什么样的？', opts:[{key:'flower', correct:true, label:'万紫千红', svg:ART.flower()},{key:'snow', correct:false, label:'白雪一片', svg:ART.snow()}]}},
  {id:'jingcisi', title:'晓出净慈寺送林子方', author:'宋 · 杨万里', cover:'lotus',
   lines:['毕竟西湖六月中，','风光不与四时同。','接天莲叶无穷碧，','映日荷花别样红。'],
   scene:sceneSVG('water',[{k:'lotus',x:70,y:44,w:56},{k:'lotus',x:170,y:44,w:56},{k:'sun',x:240,y:6,w:46}]),
   quiz:{prompt:'六月西湖里什么花最红？', opts:[{key:'lotus', correct:true, label:'荷花', svg:ART.lotus()},{key:'peachblossom', correct:false, label:'桃花', svg:ART.peachblossom()}]}},
  {id:'jiangnanchun', title:'江南春', author:'唐 · 杜牧', cover:'oriole',
   lines:['千里莺啼绿映红，','水村山郭酒旗风。','南朝四百八十寺，','多少楼台烟雨中。'],
   scene:sceneSVG('water',[{k:'mountain',x:40,y:14,w:90},{k:'tower',x:160,y:34,w:70},{k:'jar',x:240,y:54,w:50},{k:'oriole',x:80,y:8,w:48},{k:'rain',x:180,y:6,w:56},{k:'wind',x:0,y:0,w:48}]),
   quiz:{prompt:'烟雨里藏着数不清的什么？', opts:[{key:'tower', correct:true, label:'楼台', svg:ART.tower()},{key:'boat', correct:false, label:'小船', svg:ART.boat()}]}},
  {id:'shanjuqm', title:'山居秋暝', author:'唐 · 王维', cover:'moon',
   lines:['空山新雨后，','天气晚来秋。','明月松间照，','清泉石上流。','竹喧归浣女，','莲动下渔舟。','随意春芳歇，','王孙自可留。'],
   scene:sceneSVG('night',[{k:'mountain',x:30,y:42,w:90},{k:'pine',x:150,y:62,w:70},{k:'bamboo',x:220,y:72,w:60},{k:'lotus',x:60,y:82,w:50},{k:'boat',x:180,y:52,w:80},{k:'rain',x:90,y:8,w:56}]),
   quiz:{prompt:'月光照在什么树之间？', opts:[{key:'pine', correct:true, label:'松树', svg:ART.pine()},{key:'willow', correct:false, label:'柳树', svg:ART.willow()}]}},
  {id:'bochuangz', title:'泊船瓜洲', author:'宋 · 王安石', cover:'boat',
   lines:['京口瓜洲一水间，','钟山只隔数重山。','春风又绿江南岸，','明月何时照我还？'],
   scene:sceneSVG('water',[{k:'mountain',x:40,y:14,w:90},{k:'boat',x:170,y:24,w:80},{k:'wind',x:100,y:6,w:52},{k:'moon',x:240,y:8,w:48}]),
   quiz:{prompt:'诗人望着明月，想回到哪里？', opts:[{key:'house', correct:true, label:'家乡', svg:ART.house()},{key:'mountain', correct:false, label:'高山', svg:ART.mountain()}]}},
  {id:'zhushi', title:'竹石', author:'清 · 郑燮', cover:'bamboo',
   lines:['咬定青山不放松，','立根原在破岩中。','千磨万击还坚劲，','任尔东西南北风。'],
   scene:sceneSVG('field',[{k:'mountain',x:40,y:14,w:90},{k:'bamboo',x:180,y:44,w:60},{k:'wind',x:120,y:6,w:56}]),
   quiz:{prompt:'竹子牢牢地长在哪里？', opts:[{key:'mountain', correct:true, label:'青山', svg:ART.mountain()},{key:'water', correct:false, label:'水里', svg:ART.water()}]}},
  {id:'guanshu', title:'观书有感', author:'宋 · 朱熹', cover:'water',
   lines:['半亩方塘一鉴开，','天光云影共徘徊。','问渠那得清如许？','为有源头活水来。'],
   scene:sceneSVG('water',[{k:'cloud',x:80,y:6,w:60},{k:'cloud',x:190,y:16,w:52}]),
   quiz:{prompt:'池塘为什么这么清澈？', opts:[{key:'water', correct:true, label:'有活水源头', svg:ART.water()},{key:'fish', correct:false, label:'有鱼游来游去', svg:ART.fish()}]}},
  {id:'momei', title:'墨梅', author:'元 · 王冕', cover:'plum',
   lines:['我家洗砚池头树，','朵朵花开淡墨痕。','不要人夸好颜色，','只留清气满乾坤。'],
   scene:sceneSVG('day',[{k:'tree',x:60,y:32,w:90},{k:'plum',x:180,y:62,w:60}]),
   quiz:{prompt:'王冕画的是什么花？', opts:[{key:'plum', correct:true, label:'梅花', svg:ART.plum()},{key:'chrys', correct:false, label:'菊花', svg:ART.chrys()}]}},
  {id:'chan', title:'蝉', author:'唐 · 虞世南', cover:'cicada',
   lines:['垂緌饮清露，','流响出疏桐。','居高声自远，','非是藉秋风。'],
   scene:sceneSVG('day',[{k:'tree',x:60,y:32,w:90},{k:'cicada',x:170,y:26,w:48},{k:'wind',x:230,y:6,w:52}]),
   quiz:{prompt:'谁在树上高声歌唱？', opts:[{key:'cicada', correct:true, label:'蝉', svg:ART.cicada()},{key:'bird', correct:false, label:'小鸟', svg:ART.bird()}]}},
  {id:'dengflf', title:'登飞来峰', author:'宋 · 王安石', cover:'tower',
   lines:['飞来山上千寻塔，','闻说鸡鸣见日升。','不畏浮云遮望眼，','自缘身在最高层。'],
   scene:sceneSVG('field',[{k:'mountain',x:40,y:14,w:90},{k:'tower',x:170,y:34,w:70},{k:'rooster',x:240,y:44,w:60},{k:'cloud',x:110,y:6,w:60}]),
   quiz:{prompt:'登上飞来峰能看见什么升起？', opts:[{key:'sun', correct:true, label:'太阳', svg:ART.sun()},{key:'moon', correct:false, label:'月亮', svg:ART.moon()}]}},
  {id:'shihuiy', title:'石灰吟', author:'明 · 于谦', cover:'stones',
   lines:['千锤万凿出深山，','烈火焚烧若等闲。','粉骨碎身浑不怕，','要留清白在人间。'],
   scene:sceneSVG('field',[{k:'mountain',x:40,y:14,w:90},{k:'fire',x:180,y:44,w:60},{k:'stones',x:240,y:44,w:56}]),
   quiz:{prompt:'石灰是从哪里开采出来的？', opts:[{key:'mountain', correct:true, label:'深山', svg:ART.mountain()},{key:'water', correct:false, label:'海边', svg:ART.water()}]}}
];
const POEM_CI = [
  {id:'ci_yjn', kind:'ci', title:'忆江南', author:'唐 · 白居易', cover:'flower',
   lines:['江南好，风景旧曾谙。','日出江花红胜火，春来江水绿如蓝。','能不忆江南？'],
   scene:sceneSVG('water',[{k:'flower',x:36,y:82,w:74},{k:'boat',x:170,y:76,w:92},{k:'sun',x:250,y:8,w:44}]),
   quiz:{prompt:'春天的江水绿得像什么？', opts:[
     {key:'grass', correct:true, label:'像蓝草一样绿', svg:ART.grass()},
     {key:'snow', correct:false, label:'像雪一样白', svg:ART.stones()}
   ]}},
  {id:'ci_yug', kind:'ci', title:'渔歌子', author:'唐 · 张志和', cover:'crane',
   lines:['西塞山前白鹭飞，桃花流水鳜鱼肥。','青箬笠，绿蓑衣。','斜风细雨不须归。'],
   scene:sceneSVG('water',[{k:'mountain',x:24,y:20,w:110},{k:'crane',x:150,y:22,w:64},{k:'fish',x:170,y:104,w:60},{k:'boat',x:70,y:92,w:72},{k:'peachblossom',x:232,y:64,w:60},{k:'rain',x:232,y:4,w:52},{k:'wind',x:0,y:0,w:48}]),
   quiz:{prompt:'西塞山前飞过来的是什么？', opts:[
     {key:'crane', correct:true, label:'白鹭', svg:ART.crane()},
     {key:'crow', correct:false, label:'乌鸦', svg:ART.crow()}
   ]}},
  {id:'ci_cunju', kind:'ci', title:'清平乐·村居', author:'宋 · 辛弃疾', cover:'house',
   lines:['茅檐低小，溪上青青草。','醉里吴音相媚好，白发谁家翁媪？','大儿锄豆溪东，中儿正织鸡笼。','最喜小儿亡赖，溪头卧剥莲蓬。'],
   scene:sceneSVG('field',[{k:'house',x:26,y:34,w:92},{k:'person',x:132,y:66,w:70},{k:'paddy',x:206,y:92,w:70},{k:'duck',x:170,y:112,w:52},{k:'lotus',x:20,y:104,w:56},{k:'rooster',x:244,y:58,w:48},{k:'grass',x:84,y:88,w:56}]),
   quiz:{prompt:'最小的那个孩子在干什么？', opts:[
     {key:'hand', correct:true, label:'躺着剥莲蓬', svg:ART.hand()},
     {key:'fish', correct:false, label:'河边钓鱼', svg:ART.fish()}
   ]}},
  {id:'ci_rumeng', kind:'ci', title:'如梦令·昨夜雨疏风骤', author:'宋 · 李清照', cover:'rain',
   lines:['昨夜雨疏风骤，浓睡不消残酒。','试问卷帘人，却道海棠依旧。','知否，知否？应是绿肥红瘦。'],
   scene:sceneSVG('day',[{k:'rain',x:36,y:16,w:80},{k:'peachblossom',x:150,y:42,w:80},{k:'tree',x:214,y:52,w:78},{k:'wind',x:150,y:6,w:56},{k:'jar',x:96,y:64,w:54}]),
   quiz:{prompt:'一夜风雨以后，花儿怎么样了？', opts:[
     {key:'flower', correct:true, label:'叶子多，花少了', svg:ART.flower()},
     {key:'snow', correct:false, label:'全都变成雪', svg:ART.stones()}
   ]}},
  {id:'ci_xijiangyue', kind:'ci', title:'西江月·夜行黄沙道中', author:'宋 · 辛弃疾', cover:'frog',
   lines:['明月别枝惊鹊，清风半夜鸣蝉。','稻花香里说丰年，听取蛙声一片。','七八个星天外，两三点雨山前。','旧时茅店社林边，路转溪桥忽见。'],
   scene:sceneSVG('night',[{k:'mountain',x:0,y:50,w:88},{k:'moon',x:214,y:14,w:66},{k:'tree',x:226,y:52,w:74},{k:'frog',x:60,y:96,w:72},{k:'paddy',x:150,y:94,w:70},{k:'bird',x:110,y:34,w:52},{k:'cicada',x:240,y:66,w:42},{k:'rain',x:130,y:0,w:56},{k:'wind',x:60,y:0,w:44},{k:'bridge',x:120,y:46,w:80}]),
   quiz:{prompt:'夜里一片一片叫着报丰收的是谁？', opts:[
     {key:'frog', correct:true, label:'青蛙', svg:ART.frog()},
     {key:'crow', correct:false, label:'乌鸦', svg:ART.crow()}
   ]}},
  {id:'ci_huanxisha', kind:'ci', title:'浣溪沙·一曲新词酒一杯', author:'宋 · 晏殊', cover:'swallow',
   lines:['一曲新词酒一杯，去年天气旧亭台。','夕阳西下几时回？','无可奈何花落去，似曾相识燕归来。','小园香径独徘徊。'],
   scene:sceneSVG('day',[{k:'sun',x:214,y:20,w:56},{k:'flower',x:34,y:44,w:78},{k:'swallow',x:132,y:26,w:58},{k:'tree',x:82,y:52,w:72},{k:'jar',x:180,y:80,w:52}]),
   quiz:{prompt:'花瓣都落下来了，哪种小鸟又飞回来啦？', opts:[
     {key:'swallow', correct:true, label:'小燕子', svg:ART.swallow()},
     {key:'crow', correct:false, label:'大乌鸦', svg:ART.crow()}
   ]}},
  {id:'ci_linjiangxian', kind:'ci', title:'临江仙·滚滚长江东逝水', author:'清 · 杨慎', cover:'mountain',
   lines:['滚滚长江东逝水，浪花淘尽英雄。','是非成败转头空。','青山依旧在，几度夕阳红。'],
   scene:sceneSVG('water',[{k:'mountain',x:20,y:18,w:108},{k:'boat',x:146,y:84,w:84},{k:'sun',x:222,y:12,w:50},{k:'water',x:40,y:104,w:60}]),
   quiz:{prompt:'滚滚的长江水，最后流到哪里去了？', opts:[
     {key:'water', correct:true, label:'一路往东流走', svg:ART.water()},
     {key:'cloud', correct:false, label:'爬到天上去啦', svg:ART.cloud()}
   ]}},
  {id:'ci_shuidiao', kind:'ci', title:'水调歌头·明月几时有', author:'宋 · 苏轼', cover:'moon',
   lines:['明月几时有？把酒问青天。','不知天上宫阙，今夕是何年。','人有悲欢离合，月有阴晴圆缺。','但愿人长久，千里共婵娟。'],
   scene:sceneSVG('night',[{k:'moon',x:206,y:12,w:76},{k:'cloud',x:34,y:22,w:74},{k:'person',x:120,y:60,w:78},{k:'jar',x:66,y:100,w:58}]),
   quiz:{prompt:'月亮有时候圆圆的，有时候会变成什么样？', opts:[
     {key:'moon', correct:true, label:'变成弯弯的', svg:ART.moon()},
     {key:'sun', correct:false, label:'变成大太阳', svg:ART.sun()}
   ]}},
  {id:'ci_yongmei', kind:'ci', title:'卜算子·咏梅', author:'近代 · 毛泽东', cover:'plum',
   lines:['风雨送春归，飞雪迎春到。','已是悬崖百丈冰，犹有花枝俏。','俏也不争春，只把春来报。','待到山花烂漫时，她在丛中笑。'],
   scene:sceneSVG('day',[{k:'mountain',x:20,y:22,w:104},{k:'plum',x:126,y:96,w:70},{k:'pine',x:200,y:56,w:58},{k:'snow',x:36,y:96,w:60},{k:'rain',x:160,y:0,w:52},{k:'wind',x:214,y:0,w:46}]),
   quiz:{prompt:'等满山的花都开了，梅花在花海里做什么？', opts:[
     {key:'mouth', correct:true, label:'偷偷笑', svg:ART.mouth()},
     {key:'foot', correct:false, label:'转身跑掉', svg:ART.foot()}
   ]}},
  {id:'ci_xingxiangzi', kind:'ci', title:'行香子·树绕村庄', author:'宋 · 秦观', cover:'peachblossom',
   lines:['树绕村庄，水满陂塘。','桃花红，李花白，菜花黄。','远远围墙，隐隐茅堂。','莺儿啼，燕儿舞，蝶儿忙。'],
   scene:sceneSVG('field',[{k:'tree',x:24,y:44,w:84},{k:'house',x:184,y:40,w:86},{k:'peachblossom',x:66,y:104,w:60},{k:'butterfly',x:140,y:96,w:52},{k:'water',x:210,y:112,w:56},{k:'oriole',x:130,y:16,w:52},{k:'swallow',x:248,y:16,w:52}]),
   quiz:{prompt:'黄花开的一片一片里，除了燕子，还有谁在忙着飞？', opts:[
     {key:'butterfly', correct:true, label:'花蝴蝶', svg:ART.butterfly()},
     {key:'cow', correct:false, label:'大奶牛', svg:ART.cow()}
   ]}},
  {id:'ci_qingpine2', kind:'ci', title:'清平乐·春归何处', author:'宋 · 黄庭坚', cover:'bird',
   lines:['春归何处？寂寞无行路。','若有人知春去处，唤取归来同住。','春无踪迹谁知？除非问取黄鹂。','百啭无人能解，因风飞过蔷薇。'],
   scene:sceneSVG('day',[{k:'wind',x:34,y:18,w:76},{k:'bird',x:150,y:26,w:62},{k:'flower',x:48,y:96,w:74},{k:'tree',x:202,y:52,w:76}]),
   quiz:{prompt:'春天偷偷跑掉了，要去问谁才知道它去哪？', opts:[
     {key:'bird', correct:true, label:'会唱歌的黄鹂鸟', svg:ART.bird()},
     {key:'fish', correct:false, label:'水里的小鱼', svg:ART.fish()}
   ]}},
  {id:'ci_changxiangsi', kind:'ci', title:'长相思·山一程', author:'清 · 纳兰性德', cover:'mountain',
   lines:['山一程，水一程，身向榆关那畔行。','夜深千帐灯。','风一更，雪一更，聒碎乡心梦不成。','故园无此声。'],
   scene:sceneSVG('night',[{k:'mountain',x:16,y:26,w:106},{k:'house',x:126,y:86,w:68},{k:'water',x:200,y:100,w:66},{k:'moon',x:218,y:12,w:54},{k:'snow',x:20,y:104,w:64},{k:'lantern',x:252,y:64,w:42},{k:'wind',x:140,y:8,w:50}]),
   quiz:{prompt:'翻过一座山、又蹚过一条水，走那么远，心里最想念的是哪里？', opts:[
     {key:'house', correct:true, label:'自己的家', svg:ART.house()},
     {key:'flag', correct:false, label:'一面大旗', svg:ART.flag()}
   ]}},
  {id:'ci_lanmei', kind:'ci', title:'浣溪沙·山下兰芽短浸溪', author:'宋 · 苏轼', cover:'pine',
   lines:['山下兰芽短浸溪，松间沙路净无泥。','萧萧暮雨子规啼。','谁道人生无再少？门前流水尚能西。','休将白发唱黄鸡。'],
   scene:sceneSVG('water',[{k:'mountain',x:20,y:16,w:100},{k:'pine',x:148,y:50,w:70},{k:'water',x:104,y:86,w:80},{k:'rain',x:208,y:14,w:58},{k:'bird',x:222,y:62,w:42},{k:'orchid',x:56,y:86,w:52}]),
   quiz:{prompt:'清清的溪水里，泡着短短嫩嫩的是什么？', opts:[
     {key:'orchid', correct:true, label:'兰草的小芽', svg:ART.orchid()},
     {key:'bone', correct:false, label:'小狗的骨头', svg:ART.bone()}
   ]}}
];
POEM_CI.forEach(p=>POEMS.push(p));
// 诗词堂「赏析」：每条两句，前一句讲为什么写、后一句讲说的是什么，上屏也给语音用
const POEM_TALK = {
  goose:['相传他七岁那年家里来了客人，指着池塘里的鹅让他作诗，他看一眼就写出来了。','大白身子浮在绿水上，红脚掌在清波里拨来拨去，鹅伸着弯弯的脖子对着天唱歌。'],
  moon:['李白二十几岁就离开了家，一直在外面走，很久很久没有回去过。','床前白白的一片，他差点以为是地上结了霜。抬头看看天上的圆月，又低头想想家里的人。'],
  farm:['李绅后来做到了很大的官，可他写的这两首，讲的才是最普通的种地人。','太阳最大的时候，农民还在锄草，汗水一滴一滴掉进土里。碗里的每一粒米饭都是这样来的。'],
  spring:['孟浩然一辈子没有去做官，长期住在襄阳外头的山里。','春天睡得香，一觉睡到天亮，到处是叽叽喳喳的鸟叫。昨晚刮了风下了雨，不知多少花瓣落了下来。'],
  village:['这首诗像个数字游戏：他把一到十这十个数，全藏进了一段风景里。','走上二三里路，村子里有四五缕炊烟，六七座小亭子，枝头还开着八九十朵花。'],
  jiangnan:['这是江南人采莲的时候唱的民歌，大家一边采一边一起唱。','湖里的莲叶又大又密，鱼在叶子中间钻来钻去，一会儿游到东，一会儿游到西，一会儿南，一会儿北。'],
  painting:['他看着墙上挂着的一幅山水画，看着看着就写下几句。','画里的山远看有颜色，走近却听不到水声。春天过了花还开着，人走过去小鸟也不怕。'],
  tower:['鹳雀楼在黄河边上，是那时候很高的一座楼，站上去能看好远好远。','太阳挨着远山慢慢落下，黄河一路流向大海。想看得更远，就再往上走一层。'],
  pool:['白居易写诗有个要求：要写得连老奶奶都听得懂。','小家伙自己撑着小船，偷偷采了白莲花往回走。他不懂怎么藏住痕迹，浮萍被船分开长长的一道。'],
  plum:['王安石当大官的时候，很多人反对他，他还是照自己认为对的做。','墙角有几枝梅花，天那么冷还自己开着。远远就知道那不是雪，因为有淡淡的香味飘过来。'],
  rooster:['他很喜欢大公鸡，就在自己画的那只鸡旁边写了几句。','大公鸡头上的红冠子不用剪就好看，一身雪白的羽毛走过来。它平时不乱叫，一叫，家家户户都开门起床。'],
  cottage:['清朝的村子里没有游乐场，小孩能玩的就是风、鸟和一片空地。','青草长高了，黄莺飞来飞去，堤边的柳枝在春天的雾气里轻轻摇。小孩放学回来得早，赶紧趁着东风放风筝。'],
  jiangxue:['柳宗元本来在京城做事，后来被赶到很远的地方，一住就是十年。','一座座山上看不见飞鸟，一条条小路上也没有脚印。小船上有位戴斗笠披蓑衣的老爷爷，在下了雪的江面上钓鱼。'],
  luzhai:['王维在辋川那个山庄里住了半辈子，那儿很安静，他天天一个人走。','山里看不到人，只听得到说话的声音。太阳的光照进树林，落在地上绿绿的青苔上。'],
  xiangsi:['这首诗是他寄给一个好朋友的，两个人那时候隔得很远。','红豆长在南方，春天一到就抽出新的枝条。多采几颗放在身边吧，看到它，就想起心里惦记的那个人。'],
  xunyin:['贾岛年轻的时候做过和尚，后来还俗专门写诗，一句话要想好几天。','他在一棵大松树下面问小徒弟，老师说师傅采药去了。就在这座山里，可是云雾太厚，不知道在哪儿。'],
  jueju:['杜甫因为北方在打仗，一路逃到成都，城外那间草房是他自己盖的。','两只黄鹂在绿柳枝上叫，一行白鹭排着队飞上蓝天。窗户外能看到远山上白白的雪，门口停着要出远门的大船。'],
  waterfall:['那时候的读书人都爱到处走，李白二十几岁就离开四川，走到哪写到哪。','太阳照在山头，冒出紫色的雾。瀑布像一条白布挂在前面，一下子冲下好高好高，像天上的银河掉下来了。'],
  baidi:['李白被赶到很远的地方去，走到半路听说赦免了他，马上掉头坐船往回走。','早晨的白帝城被彩色的云绕着。船一天就走完好远的路，两岸的猿猴还在叫，轻快的小船已经越过一座又一座山。'],
  willow:['贺知章活到八十多岁，是诗人里很长寿的一个，一辈子爱喝酒爱写诗。','柳树绿得像碧玉，千万条柳枝垂下来像丝带。这么细这么尖的叶子是谁剪出来的？二月的春风就像小剪刀。'],
  xiaochi:['杨万里专门写小小的东西：小水塘、小荷叶、小蜻蜓，他都看得见。','泉水一点一点悄悄地流，树影落在水面上。小荷叶刚露出尖尖的角，已经有一只蜻蜓站在上面了。'],
  shanxing:['杜牧家里几代人都是做大官、写文章的人，他自己写诗也很快。','石头小路弯弯地伸向山顶，白云飘的地方还住着人家。他把车停下来，因为太喜欢这片枫林，霜打过的红叶比二月的花还红。'],
  wind:['他想写一个大家天天见到、却看不着的东西，就写了风。','它一吹，秋天的叶子就落下来；它一吹，春天的花就开了。它经过江面，卷起好大的浪；钻进竹林，竹子全都歪向一边。'],
  wanglun:['汪伦是李白在桃花潭那边认识的一个普通人，两人成了好朋友。','他正要坐船出发，忽然听到岸上有人踏着脚打拍子唱歌。桃花潭的水再深，也深不过朋友来送他的这份心意。'],
  youzi:['孟郊年纪很大了才考上，之前他一直不在家，妈妈盼了很多年。','妈妈手里拿着针线，给要出远门的孩子缝衣裳。缝得密密的，怕孩子很久很久才回来。小草怎么报答得了春天太阳的暖和呢？'],
  langyue:['朗月行是以前就有的一种曲调名，李白照这个调子写自己小时候的事。','他不认识月亮，管它叫白玉做的盘子。又疑心那是王母娘娘的镜子，飞到云彩上面去了。'],
  leyoub:['有一天他心里有点不痛快，傍晚坐车到乐游原上去散心。','快到傍晚的时候，他坐车登上古老的高原。夕阳照着大地好看极了，只是天马上就要黑下来了。'],
  jingting:['李白在京城住过一阵，后来被赶出来，一个人在南方走了好多年。','鸟儿都飞远了，一朵云也慢慢飘走了。他看着山，山看着他，怎么都看不够。'],
  niaomin:['王维信佛，喜欢安静的地方，常常一个人待到很晚很晚。','夜里安安静静的，桂花轻轻落下来。月亮升起来，把山里的小鸟惊了一下，偶尔在小溪边叫几声。'],
  fengqiao:['相传他考试没考好，坐船回家经过苏州，晚上住在船上睡不着。','月亮落下去了，乌鸦在叫，天上到处都是霜气。江边树影下有渔船的小灯。半夜里，城外寒山寺的钟声传到了船边。'],
  tianmen:['天门山在现在的安徽，是两座隔着江对着的山，古时候把它当成水路的一道门。','长江把天门山从中间劈开，碧水向东流到这里打了个旋。两岸的青山面对面立着，一片白帆从太阳那边驶过来。'],
  yinhu:['西湖在杭州，宋朝的时候那里的人常坐船在湖上喝酒、写诗。','晴天的西湖水上闪着光，好看。下雨的时候山雾蒙蒙的，也好看。西湖不管晴天还是下雨，都漂亮。'],
  huichong:['寺庙里有个和尚画了一幅早春图，他看着画写了几句。','竹子外头开着两三枝桃花，江里的水变暖了，鸭子最先知道。地上长满蒌蒿，芦苇也冒出短短的芽。'],
  xilin:['这首诗是写在西林寺墙上的，所以题目里有个题字。','从正面看是连绵的山岭，从侧面看成了高高的山峰。远近高低，样子都不一样。人在山里，就看不全这座山。'],
  bee:['罗隐考了很多次都没考上，在乡下住了很久，看蜜蜂就想了很多。','蜜蜂不管是平地上还是山顶上，有花的地方它都去。采了好多好多花粉酿成蜜，忙来忙到底是给谁甜呢？'],
  xiaoer:['胡令能家里不富，靠给人修镜子过日子，不是做大官的人。','头发乱乱的小孩蹲在水边学钓鱼，侧着身子坐在青苔上，草挡住半边身体。有路人问路，他远远地摆手，怕一说话把鱼吓跑。'],
  yuanri:['王安石当上大官的第一年，带着大家改很多老规矩，那年过年他很高兴。','噼里啪啦的爆竹声里，旧的一年过去了。春风暖暖的，大家喝着屠苏酒。太阳升起来照在每家每户门上，人们取下旧的桃符，换上新的。'],
  chile:['从前住在阴山脚下的人们放牧牛羊，一面放一面唱这首歌。','天空像一个大大的圆帐篷，把整片原野都罩住了。天蓝蓝的，原野大得望不到边。风一吹，草低下头，就露出草里的牛和羊。'],
  jiangpan:['杜甫在成都城外住的地方旁边有一条小溪，溪边全都是花。','小路上两边开满了花，千朵万朵把花枝都压弯了。蝴蝶在花上飞来飞去舍不得走，小黄莺也唱得特别快活。'],
  yesu:['题目里的宿就是住下，这首写的是晚上住在山顶的庙里。','这座楼高得好像有一百尺，抬起头来，伸手就能碰到星星。他说话不敢大声，怕吵到住在天上的小人。'],
  suojian:['袁枚是清朝人，最喜欢小孩，觉得小孩做的事比什么都有意思。','小孩骑在黄牛背上，唱歌的声音把树林都震动了。他忽然不唱了，闭着嘴站住不动，原来是想去捉树上叫的蝉。'],
  cao:['相传他十六岁就写出这首诗，那时候还没有人知道他。','原野上的草很密，每年绿一次，也黄一次。野火烧得光光的，可春风吹过，新芽又钻出来，一下又是一大片。'],
  huixiang:['贺知章一直在京城做官，差不多五十年后才第一次回故乡。','年轻时候离开家，回来年纪已经大了，家乡话还没变。村里的小孩都不认识他，笑着问这位老人家是从哪儿来的。'],
  qingming:['古人清明要回家扫墓，所以路上走的人都是赶着回去的。','清明这天在下小雨，路上的行人有的想家，有的累了。他问哪儿能找到落脚的小店，放牛的小孩远远一指，前面杏花盛开的村子就是。'],
  mujiang:['他离开京城到外地去做官，一路上坐船走了很久很久。','快落的太阳照在水面上，一道红红的光铺过去。江水一半是绿的，一半是红的。露水像小珍珠，月亮像一张弯弓。'],
  dongting:['秋天晚上，他路过洞庭湖，月亮正好挂在天上。','月光和湖水连在一起，湖上没有风，平得像一面还没擦过的镜子。远远望去君山又青又绿，像大白银盘里放着一颗小田螺。'],
  zhouye:['查慎行一辈子坐船走了很多水路，晚上看到什么就记下来。','漆黑的夜里，船上只有一盏灯，光像一颗小萤火虫。风轻轻吹起小波浪，那点光碎开，满河都像星星。'],
  zhulig:['王维在辋川有二十几处喜欢的地方，每一处他都写了一首诗。','他一个人坐在静静的竹林里，弹了一会儿琴，又拉长声音唱了一会儿。林子里没有人知道他，只有一轮月亮照过来。'],
  chiri:['北方打完仗，他好不容易在成都住下来，春天太阳一好就出门。','春天的太阳照着山河，真漂亮。风里带着青草和花的香味。燕子衔着湿湿的泥飞来飞去筑窝，沙子被晒暖了，鸳鸯睡在上面。'],
  farming:['这首是悯农的第一首，第二首就是大家更熟的那首。','春天种下一粒种子，秋天收好几千颗粮食。天底下没有一块空着的田，可种粮食的人日子还是很紧，一粒米来得多不容易。'],
  ci_yjn:['他在杭州和苏州当官的时候，住了好几年，江南他来过很多次。','太阳出来，江边的花比火还红；春天来了，江水绿得像染过一样。他后来常常想：那样的地方，怎么能不让人惦记呢？'],
  ci_yug:['张志和也做过官，后来不做了，天天在船上钓鱼、画画。','西塞山前面白鹭在飞，桃花落在水上，水流湍湍，鳜鱼正肥。老爷爷戴着青斗笠，披着绿蓑衣，小小雨里钓鱼，不用急着回家。'],
  ci_cunju:['辛弃疾不打仗以后住在江西的农村，一住就是十几年。','低小的茅草屋旁边有条小溪，溪边长满青草。屋里两位白发的老爷爷老奶奶在说话。大孩子在溪东锄豆，最小的趴在溪头剥莲蓬。'],
  ci_rumeng:['她嫁到李家没多久，一夜急风小雨以后，早上起来问身边的人。','昨晚雨下得不多，风却很急。她睡了很久，酒还没全醒。她问窗外海棠怎么样了，丫鬟说还是那样。她说：绿叶多了，红花少了。'],
  ci_xijiangyue:['他有一阵子不做官，住在江西农村，晚上从稻地中间走回家。','月亮出来，把枝上的鹊儿惊飞了。半夜里蝉在叫，稻花的香里传来一片青蛙的叫声。天边挂着七八颗星，山前落了两三点小雨。'],
  ci_huanxisha:['晏殊十四岁就被叫进宫里做官，后来一直做大官，天天写小词。','唱一支新词，喝一小杯酒，亭子还是原来的亭子。太阳落下去什么时候再回来？花儿落了，小燕子又飞回来，像去年那只。'],
  ci_linjiangxian:['杨慎被发到云南住了三十年，回不了家，把这些写成了一首词。','长江的水滚滚向东流，浪花把英雄都冲走了。青山还是那座青山，太阳一天一天落下去，天还是红的。'],
  ci_shuidiao:['中秋那晚他喝了很多酒，喝到天亮才停。他已经好几年没见到弟弟了。','月亮什么时候就挂在那儿啦？他端起酒杯问天。月亮有时圆有时缺。只希望想念的人都好好的，隔着再远看的也是同一个月亮。'],
  ci_yongmei:['他写这首的时候是冬天，故意跟宋朝一位诗人的同一首词对着写。','山崖上结了厚冰，梅花开在冰旁边。它不跟别的花比谁先开，只报一声春天到了。等满山的花都开了，它在花丛里笑着。'],
  ci_xingxiangzi:['秦观写词特别细，颜色、声音、香味，他都肯写进去。','树围着村子，水涨满了池塘。桃花红，李花白，油菜花黄。远远一圈围墙，隐隐几间小草房。黄莺叫，燕子飞，蝴蝶在花里忙着。'],
  ci_qingpine2:['黄庭坚是苏轼的好朋友，两个人常写诗互相逗着玩。','春天到哪儿去啦？静悄悄的，连脚印都没有。要是有人知道，把它叫回来一起住就好了。没人知道，只有小黄莺在叫，谁也听不懂。'],
  ci_changxiangsi:['纳兰性德给皇帝当随从，跟着出关走了十几天，晚上宿在帐篷里。','翻过一座座山，涉过一条条水，队伍往山海关那边去。夜里成千上万顶帐篷都点着灯。风一阵，雪一阵，吵得人睡不着。'],
  ci_lanmei:['他去蕲水找朋友，回来路上经过一座寺，寺门前的溪水居然是往西流的。','山脚下兰草的芽短短的，浸在溪水里。松林间的沙路干干净净，一点泥也没有。门前的流水还能往西走呢。'],
  chunye:['北方在打仗，他一路逃到成都，刚住下来就赶上了春天。','他说这场雨好像懂时候，挑春天落；夜里悄悄下，把花草都润湿了，早上看花沉甸甸的。'],
  yujie:['古时候有一种诗的题名就叫怨，专门写心里委屈又说不出来的人。','玉石台阶上生了露水，露水把袜子都打湿了。她放下水晶帘子，还隔着帘子望那轮亮亮的月亮。'],
  jiangkou:['杜甫在外地住了好多年，春天看到美景，反而想回家。','江水绿，小鸟看着更白；山青，红花开得像要烧起来。这个春天又快看完了，哪天才能回得去家呢？'],
  jiuri:['王维十几岁就离开家到外地去，那时候路远，一走就是好几年。','他一个人在外地，每到过节就特别想家里的亲人。他想到兄弟们今天都去登高了，头上都插了茱萸，就是少了他一个。'],
  fengxue:['天黑了又下雪，刘长卿赶到山村里一户人家借住，就写了这个。','傍晚青山越走越远，借住的屋子又旧又小。柴门外的狗叫了几声，是这家人顶着风雪回来了。'],
  shanseng:['李白听一位和尚弹琴，琴声特别好听，他就写了这首诗。','和尚从峨眉山来，手指一拨，琴声像大风吹过一片松树林，在山谷里响个不停。'],
  duojingmen:['李白年轻的时候坐船出四川，走到荆门，写下看到的长江。','山一路跟着船走，到了平野就不见了，江水流进大旷野。月亮映在水里像面镜子，云霞结成好看的海市。'],
  shanzhong:['李白年轻的时候在山里读过书，也见过不少不肯去做官的人。','他笑一笑不说话，心里自在。桃花落进溪水里漂走了，山里另有一片好天地，不像外头的世界。'],
  zashi:['王维在外地碰到从家乡来的人，急着打听家里的事，就写成诗。','他问：你从我家那边来，知道我窗前的腊梅开了没有呀？其实他心里想的不是花，是家乡。'],
  guoqinzhuang:['孟浩然到农村的老朋友家去做客，朋友用好饭招待他。','绿树围着村子，青山横在城外。吃完饭聊好天，约好九月赏菊花的时候，他再来老朋友家。'],
  beigu:['王湾出门在外过年没回家，在路上写下这首诗。','他坐船停在北固山下，江水涨得满满的，江面好宽，帆直直地挂着。天一亮又是新年，他更想家了。'],
  fengrjsh:['岑参在很远很远的地方做官，路上碰到回京城的使者，写了这首。','他想家人想得眼泪擦都擦不完。马背上碰上没有纸笔，就托使者带个话：家里人都平安，别担心。'],
  biedongda:['高适要送别朋友董大，天正下大雪，他安慰朋友写了这首。','北风呼呼，大雁在雪里飞，云把太阳都遮住了。他说别怕前面的路上没人认识你，天下谁不知道你呀。'],
  liangzhou:['凉州在很远的西北，那时候守边的人在那里当兵，好几年回不了家。','黄河远远地通到白云里，一座小城孤零零在高山边。城里有人在唱歌，歌里还是离别，春风却吹不到这里。'],
  qiuci:['刘禹锡被赶到外面很多年，别人一到秋天就叹气，他偏说秋天好。','他说秋天的天又清又朗。一只白鹤推开云直往上飞，把人的心情也带到天上去啦。'],
  mashi:['李贺身体不好，又常常心里不痛快，他把自己比成一匹想跑的好马。','沙漠的沙子在月光下白得像雪，燕山上挂着弯月亮像钩。他问什么时候戴上金笼头，在秋天飞跑一场。'],
  qibu:['相传他哥哥逼他走七步作出一首诗，作不出来就要治他的罪。','锅里煮着豆子，豆秆在锅底下烧。豆子哭了：我们本来就是同一条根上长的，你干嘛这么急地煮我！'],
  chusai:['王昌龄写守卫边关的事，希望大家都能过安稳日子。','他说秦汉时候这座关就在，当兵的好多年都没回家。要还有位厉害的将军守着，敌人的马就不敢翻过阴山。'],
  manxing:['这是他在成都写的一小组诗，写的都是江边路上的小事。','柳絮疯了一样跟着风飞，桃花掉进水里随水流跑了。春天快完了，他拄着拐杖站在沙洲上舍不得。'],
  jianke:['贾岛写一个人磨了十年的剑，其实是说他自己学了很多年大本领。','他说剑磨好了还没试过，今天拿出来给你看看：谁遇到了不公平的事，就尽管说出来。'],
  jiande:['孟浩然出门在外，傍晚把船停在江边，心里闷闷的，写了这个。','小船停在起雾的小洲边，太阳落了又添了新愁。野地太空旷，天看着比树还低；江水清清，月亮凑近他像陪着他。'],
  tianyuan:['王维做了几十年官，可他一直说山里住的那个地方才是家。','桃花还带着昨夜的雨，柳叶挂着早上的雾。花落了一地家里小孩还没扫，黄莺在叫，山上的人还在睡。'],
  xijian:['韦应物在滁州这个地方做官，公务做完就一个人出去走。','他偏爱涧边的小草，树深处有黄鹂在叫。傍晚潮水夹着雨下得更急，野外的渡口没有人，小船自己横在水面上。'],
  shange:['魏国的皇帝曹丕爱和朋友聚会玩乐，写了这首快乐的歌。','太阳出来了，大家一起玩一起喝，琴声笛子响个不停。他一边玩一边叹气：好日子怎么过得这么快呀。'],
  jinling:['李白要离开金陵，朋友们到酒店来送他，他写诗谢谢大家。','风吹着柳花满店香，老板娘倒好酒招呼客人尝。朋友们一杯接一杯，他还没上路就先喝得差不多啦。'],
  ci_yujiaao:['范仲淹在边境带兵守城，写秋天边塞的风景，那里和南方很不一样。','大雁一到秋天就往南飞，一点不留。风声号声起来，山连山，太阳落了城就关门。他喝点酒想家，夜里当兵的都没睡。'],
  ci_manjianghong:['岳飞带兵打仗，一心要夺回被抢走的家乡，写得浑身是劲。','他气得头发都要把帽子顶起来，雨停了抬头看天大声唱。他说功名轻得像灰，几千里路都是云和月亮陪着走。'],
  ci_niannujiao:['苏轼被调到黄州，在江边看到一座山，想起一千多年前的打仗故事。','长江的浪把英雄都淘走了。石头高、浪拍岸，白沫像一堆堆雪。他说那些拿扇子的英雄，大战一场最后都像灰一样散了。'],
  ci_yongyule:['辛弃疾站在长江边的亭子上，想起几百年前的皇帝和将军。','他说以前有个大英雄，就住在一条普通的小街巷里，当年拿着枪在北边打大仗，如今那些事只剩草和树了。'],
  ci_moyuer:['辛弃疾是从北方到南方来的，北方一直没回去，他把春天写成要走的一个人。','他说柳树呀，你把春天拴住吧！可谁也不知道春天从哪来、要回哪儿去。谁也留不住春天，只有屋檐下的蜘蛛还在忙。'],
  ci_zhuyingtai:['古人送别把一支钗掰成两半，一人留一半，这首词一开头就是那个。','他责怪花：是谁把你带来的呀？问了好几遍都没人回答，只听见黄鹂在绿树枝里叫，花瓣落了一地也没人管。'],
  ci_pozhen:['辛弃疾给朋友写了一首很有劲的词，说自己做梦还在当兵。','词里说他喝醉了还看着宝剑，梦里军营的号角响成一片，有跑得快的好马，还有拉响的弓。可惜他头发都白了，仗还没打完。'],
  ci_chounuer:['辛弃疾不做官以后在江西住了很久，路上写完直接题在墙上。','他说小时候不懂愁，爱上楼去玩，没有愁也要硬写愁。现在真懂愁了，想说又说不出来，只说一句：好个凉快的秋天。'],
  ci_busuano:['长江从四川一直流到上海入海，古时候的人顺着它走，一走就是几个月。','她说她住在江的源头，他住在下游，天天看这条江却不能见面。两人喝同一条江水，水有流完的时候，想念没有完。'],
  ci_nanxizi:['辛弃疾登上北固楼往远处看，想起从前很多国家的事，写了这个。','他说从楼上看风景看不完，几千年里国家兴了又亡，都想不明白，只有长江的水一直滚滚往东流。'],
  ci_suzhongqing:['陆游老了，想起年轻时想为国家立大功却没做到，心里难受。','他说当年一个人骑马去很远的地方守边，如今胡子白了、眼泪白流，从前的战袍落满了灰，也没人管。'],
  ci_xiachun:['陆游活到八十五岁，一辈子盼着北方收回来，老了在老家写小词。','寒气没了，雨稀稀地下，小路上留着落花，柳絮粘在袖子上。小燕子在院子里钻来钻去，风把水面吹出小皱纹。'],
  ci_nanggezi:['欧阳修写一个大家都很喜欢的小姑娘，眼睛灵、心思巧。','词里说她手里摇着金线绣的小鹦鹉，胸前绣着凤凰。她偷偷打量人，心里想着：不如嫁给他，成双成对像鸳鸯。'],
  ci_rulangui:['苏轼写夏天刚开始那几天，白天变长，小孩在院子里玩水。','词里有槐树和新叫的蝉，雨下完小荷叶翻了个身，石榴花开得红艳艳。小孩用玉盆舀水玩，水珠碎了又变圆，像小珍珠。'],
  ci_jianzi:['宋朝女词人朱淑真写一个人从白天到夜里都孤零零的，心里烦。','词里说她一个人坐、一个人唱、一个人睡，站在风里伤心。眼泪把脸上的粉都洗掉了一半，灯芯挑了好几次还睡不着。'],
  wangyuehy:['张九龄是唐朝的宰相，这首诗写他在海边望月，心里想念远方的家人。','海上缓缓升起一轮明月，远方的亲人和我一起仰望。夜里睡不着，我吹灭烛火，披上衣裳，只愿在梦中与家人相会。'],
  changgexing:['这是一首汉代的乐府民歌，劝年轻人在好时光里发奋努力，别浪费光阴。','园子里的葵菜青青，露水在阳光下闪闪发亮。时光像东流的水一去不回，年轻时不努力，等到老了只能白白后悔。'],
  youyuan:['叶绍翁去朋友的花园看花，敲了半天门也没人开，就写下这首小诗。','怕踩坏地上的青苔，我轻轻敲门，等了好久也没人应。满园的春色关都关不住，一枝红杏已经伸到墙外来了。'],
  chunri:['朱熹是宋朝的大思想家，这首诗写他春游时看到的生机勃勃的景象。','在一个晴朗的日子到泗水边寻找春光，眼前的一切焕然一新。东风迎面吹来，到处姹紫嫣红，这就是春天。'],
  jingcisi:['杨万里送朋友林子方去做官，路过西湖，写下六月清晨的美景。','六月里西湖的风光和别处大不一样。荷叶一片连着一片，一直连到天边；在太阳下，荷花红得特别鲜艳。'],
  jiangnanchun:['杜牧写江南的春天，处处莺歌燕舞、红花绿树，还有烟雨里的古寺楼台。','千里江南，黄莺啼叫，红花映着绿树。水边有村庄，山前有城郭，酒旗随风飘动。烟雨蒙蒙中，藏着数不清的寺庙和楼台。'],
  shanjuqm:['王维晚年住在山里的别业，这首诗写秋天下过雨后山中的清静。','空山刚下过雨，晚上有了秋天的凉意。月光穿过松林，清泉在石上流淌。竹林喧响是洗衣的姑娘归来，莲叶摇动是有渔船经过。'],
  bochuangz:['王安石路过瓜洲，隔着江水遥望家乡，写下这首想回家的诗。','京口和瓜洲只隔着一条江，钟山就在几座山的那一边。春风又把江南吹绿了，明月啊，你什么时候照着我回家呢？'],
  zhushi:['郑燮就是画竹子的郑板桥，他借竹子表达自己不怕困难、坚持到底的志向。','竹子紧紧咬住青山不松口，根深深扎进岩石里。任凭风雨怎么吹打，它还是那样挺拔坚韧。'],
  guanshu:['朱熹用一方池塘来比喻读书，告诉人们知识要像活水一样不断更新。','半亩方塘像一面镜子，映着天光和云影。它为什么这么清澈呢？因为有活水从源头不断流进来。'],
  momei:['王冕画画很厉害，他画的梅花用淡墨勾成，不求颜色好看，只求品格清香。','我家洗砚池边有一棵梅树，朵朵花开带着淡墨的痕迹。它不求别人夸颜色好看，只愿把清香留在天地之间。'],
  chan:['虞世南借蝉来说做人：品格高尚的人，好名声自然传得远。','蝉垂下触须喝清晨的露水，清亮的声音从高高的桐树间传出来。它站得高，声音自然传得远，并不是靠秋风帮忙。'],
  dengflf:['王安石年轻时就立志做大事，登高望远，写下这首有气魄的诗。','飞来峰上有座高高的塔，听说鸡一叫就能看见太阳升起。不怕浮云挡住眼睛，因为我站在最高的地方。'],
  shihuiy:['于谦是明朝的名臣，他用石灰来比喻自己清白正直、不怕牺牲的品格。','石灰石经过千锤万凿才从深山采出，烈火焚烧它也不在乎。哪怕粉身碎骨都不怕，只求把清白留在人间。']
};
// 每条朗读音频的时长（毫秒，按 24kbps 体积反推）：这是整段长度，接力时由 sound.js 的 sayCut 刨掉头尾静音；
// 某些 WebView 不派 ended 事件，音频元数据也没到之前就先靠它兜底
const PD = {goose:[3220,2000,2380,2310,2290],moon:[3220,2290,2290,2190,2290],farm:[2910,2240,2380,2360,2310],spring:[3320,2330,2290,2240,2290],village:[3580,2210,2310,2290,2190],jiangnan:[3130,2410,2410,2290,2210,2290,2290,2240],painting:[2810,2290,2260,2210,2190],tower:[3700,2240,2360,2240,2240],pool:[3250,2290,2310,2290,2260],plum:[3270,2260,2310,2290,2210],rooster:[3050,2600,2770,2690,2670],cottage:[3050,2810,2740,2740,2740],jiangxue:[3290,2450,2210,2210,2310],luzhai:[3030,2240,2170,2360,2360],xiangsi:[3130,2360,2330,2430,2310],xunyin:[3700,2380,2290,2290,2240],jueju:[3030,2650,2700,2910,2650],waterfall:[3610,2790,2810,2810,2740],baidi:[3610,2670,2740,2550,2700],willow:[3270,2600,2810,2770,2740],xiaochi:[3270,2810,2810,2810,2690],shanxing:[3010,2860,2650,2810,2740],wind:[2840,2240,2190,2360,2410],wanglun:[3200,2770,2740,2930,2670],youzi:[3220,2310,2310,2310,2240,2380,2260],langyue:[3410,2210,2290,2260,2290],leyoub:[3700,2290,2310,2240,2290],jingting:[3680,2260,2240,2240,2190],niaomin:[3250,2330,2360,2290,2410],fengqiao:[3560,2740,2770,2790,2890],tianmen:[3490,2810,2790,2810,2690],yinhu:[4250,2840,2840,2740,2810],huichong:[4060,2740,2890,2690,2810],xilin:[3510,2810,2600,2650,2740],bee:[2910,2600,2740,2690,2860],xiaoer:[3680,2840,2860,2670,2580],yuanri:[3270,2810,2840,2770,2910],chile:[3440,1780,1830,2090,2090,1830,1760,2810],jiangpan:[4010,2770,2690,2740,2810],yesu:[3460,2290,2450,2170,2290],suojian:[3130,2240,2260,2190,2240],cao:[3030,2260,2260,2240,2310],huixiang:[3730,2700,2790,2840,2790],qingming:[2910,2740,2720,2670,2770],mujiang:[3460,2670,2810,2650,2720],dongting:[3490,2810,2810,2860,2620],zhouye:[3990,2190,2170,2290,2360],zhulig:[3200,2290,2380,2310,2210],chiri:[3750,2310,2330,2290,2380],farming:[2910,2290,2360,2360,2290],chunye:[3530,3770,3870,3850,3870],yujie:[3200,2290,2290,2380,2240],jiangkou:[3650,2210,2360,2310,2360],jiuri:[4610,2650,2770,2690,2690],fengxue:[4640,2360,2360,2260,2330],shanseng:[3990,2380,2330,2290,2310],duojingmen:[3650,2190,2330,2380,2290,2310,2360],shanzhong:[3460,2570,2690,2770,2690],zashi:[3030,2310,2290,2360,2240],guoqinzhuang:[3560,2240,2240,2360,2380],beigu:[3650,2240,2410,2310,2310],fengrjsh:[3560,2550,2720,2740,2740],biedongda:[3220,2720,2770,2740,2810],liangzhou:[3530,2770,2740,2840,2570],qiuci:[3290,2810,2670,2690,2670],mashi:[3030,2360,2310,2290,2290],qibu:[3290,2190,2240,2310,2260,2210,2430],chusai:[3270,2740,2720,2740,2670],manxing:[3080,2860,2650,2690,2860],jianke:[3080,2290,2380,2210,2190],jiande:[3730,2310,2260,2310,2240],tianyuan:[3250,2500,2480,2500,2500],xijian:[3650,2770,2810,2770,2690],shange:[3580,2190,2210,2310,2330],jinling:[3870,2790,2770,2740,2690],ci_yujiaao:[4280,2810,2810,2910,1810,2770,2720],ci_manjianghong:[4060,2050,3170,3200,2070,2720,2690],ci_niannujiao:[4640,2050,3530,2020,2000,2380,2090],ci_yongyule:[5450,2120,3410,2140,2120,2550,3750],ci_moyuer:[4060,3100,2570,2860,2500,1880,3700],ci_zhuyingtai:[4490,4400,3490,3800,1850,4160,3510],ci_pozhen:[6460,2450,2600,2670,2690,4210,2240],ci_chounuer:[5240,2700,2070,2050,2910,2770,3920],ci_busuano:[4930,3800,4280,3850,2720,2380],ci_nanxizi:[5770,2290,2720,2770,1610,2810],ci_suzhongqing:[5240,2770,2310,2530,2290,1850,2930],ci_xiachun:[4640,4230,3730,3970,2930,3340],ci_nanggezi:[4950,2260,2430,2310,2170,1830],ci_rulangui:[4010,4280,4450,2810,2240,4370],ci_jianzi:[4640,3940,3940,3920,4090],wangyuehy:[3650,2310,2380,2290,2360,2290,2240,2190,2360],changgexing:[3410,2360,2190,2240,2210,2310,2310,2310,2310,2290,2190],youyuan:[3560,2840,2770,2650,2740],chunri:[2960,2770,2620,2690,2810],jingcisi:[4930,2720,2650,2720,2810],jiangnanchun:[3220,2670,2840,2650,2690],shanjuqm:[3510,2360,2240,2190,2380,2260,2240,2310,2290],bochuangz:[3730,2720,2810,2690,2690],zhushi:[3080,2690,2810,2740,2650],guanshu:[3410,2620,2790,2790,2690],momei:[3010,2670,2690,2570,2740],chan:[3010,2290,2290,2290,2290],dengflf:[3750,2720,2740,2690,2890],shihuiy:[3290,2810,2810,2770,2670],ci_yjn:[3460,3290,4780,2090],ci_yug:[3490,4900,2840,2720],ci_cunju:[4370,3580,4160,3920,4110],ci_rumeng:[5190,4330,3970,4710],ci_xijiangyue:[5310,4280,4330,4130,4470],ci_huanxisha:[5170,4710,2690,4850,2840],ci_linjiangxian:[5360,4570,2840,3800],ci_shuidiao:[5090,4230,4110,4210,3680],ci_yongmei:[4450,3700,4060,3530,4130],ci_xingxiangzi:[4520,3410,3850,3390,3820],ci_qingpine2:[4850,4060,4370,4780,4130],ci_changxiangsi:[4850,4830,2290,4780,2240],ci_lanmei:[5360,4850,2860,5170,2840]};
const Poem = {id:null, playing:false, done:false, seq:0, filter:'all', at:0, repeat:false};
function poemPool(){
  const base = Poem.filter==='ci' ? POEMS.filter(p=>p.kind==='ci') : Poem.filter==='shi' ? POEMS.filter(p=>p.kind!=='ci') : POEMS;
  return ageList(base,'poem');
}
function renderPoemList(){
  go('poem');
  // 回列表这件事自己兜住停声：现在只有 p-list 按钮会先调 stopPoem，以后再加一个入口
  // （随机、家长中心跳转）就会漏成「人已经在列表，上一首还在念」
  stopPoem();
  $('#wrap-poem').classList.remove('is-quiz');
  $('#wrap-poem').classList.add('is-list');
  paintBackBtn();
  const list = poemPool();
  const chip=(k,t,n)=>'<button class="kind-btn'+(Poem.filter===k?' on':'')+'" type="button" data-kind="'+k+'">'+t+' '+n+'</button>';
  $('#wrap-poem').innerHTML = '<div class="sticker-head">'+icon('book',22)+'点一首古诗词，先听一听'+randBtn('poem')+'</div>'+
    '<div class="kind-row">'+chip('all','全部',ageList(POEMS,'poem').length)+
      chip('shi','诗',ageList(POEMS.filter(p=>p.kind!=='ci'),'poem').length)+
      chip('ci','词',ageList(POEMS.filter(p=>p.kind==='ci'),'poem').length)+'</div>'+
    '<div class="chart-empty">'+ageNote(list.length)+'</div>'+
    // 「今天听这几个」按整池挑，不能跟着「诗/词」筛选重抽：在词里挑不出原来那几首，
    // todayPicks 会把存档里的今日推荐整批改写成词，切回全部也回不来了
    todayBox('poem', ageList(POEMS,'poem'), '--sky', '听')+
    list.map(p=>'<button class="learn-card" type="button" data-poem="'+p.id+'" style="--c:var(--sky);--cd:var(--sky-d)">'+
      (S.learned.poem.includes(p.id)?'<span class="learn-badge">已学</span>':'')+
      '<span class="lc-art">'+ART[p.cover]()+'</span><span class="lc-txt"><b>'+esc(p.title)+(p.kind==='ci'?'<span class="poem-tag">词</span>':'')+'</b><i>'+esc(p.author)+' · 听一遍 + 赏析'+(isHard('poem',p.id)?' · 进阶':'')+'</i></span>'+
      '<span class="lc-go">'+icon('replay',20)+'</span></button>').join('');
  $('#wrap-poem').onclick = e=>{
    const rb = e.target.closest('[data-rand]');
    if(rb){ AudioFX.click(); openRandom('poem'); return; }
    const c = e.target.closest('[data-kind]');
    if(c){ Poem.filter=c.dataset.kind; AudioFX.click(); renderPoemList(); return; }
    const b = e.target.closest('[data-poem]');
    if(b){ AudioFX.click(); saveListScroll('poem'); openPoem(b.dataset.poem); }
  };
  speak(nm('{n}，点一首诗。'));
  restoreListScroll('poem');
}
function openPoem(id, at){
  const from = Number.isFinite(at) ? Math.max(0, Math.floor(at)) : 0;
  if(from===0 && S.resume){ S.resume=null; save(); }   // 从开头听=新的一次，旧书签不再挂首页
  Poem.id=id; Poem.playing=false; Poem.done=false; Poem.seq++; Poem.at=from;
  // 跟读开关不跨首保留：上一首开着「跟读中」，换一首后按钮写着「跟我读」，
  // 念到每句却还会突然开麦——孩子不知道什么时候该读，家长也以为已经关了
  Poem.repeat=false; repeatStop();
  $('#wrap-poem').classList.remove('is-list','is-quiz'); renderPoem();
}
// 停下正在念的诗：连系统语音一起停，不然它会把这一句念完
function stopPoem(){ Poem.seq++; Poem.playing=false; repeatStop(); clearTimers(); hush(); paintPoemBtn(); }
function poemBtnHTML(){
  return Poem.playing ? icon('pause',20)+'暂停'
    : icon('soundOn',20)+(Poem.done ? '再听一遍' : (Poem.at>0 ? '继续' : '听一遍'));
}
function paintPoemBtn(){
  const b = $('#wrap-poem [data-action="p-read"]');
  if(b) b.innerHTML = poemBtnHTML();
}
function paintRepeatBtn(){
  const b = $('#wrap-poem [data-action="p-repeat"]');
  if(!b) return;
  b.classList.toggle('is-on', !!Poem.repeat);
  b.innerHTML = icon('mic',20)+(Poem.repeat ? '跟读中' : '跟我读');
}
function highlightPoem(i){
  const els = document.querySelectorAll('#wrap-poem .poem-line');
  els.forEach((el,j)=>{
    el.classList.toggle('on', j===i);
    el.classList.toggle('done', j<i);
    if(j===i) el.scrollIntoView({block:'nearest'});   // 横屏诗词是分栏往右排的，下一句在右边，只能就近滚，别居中
  });
  // 就近滚动只保证「这一句露出来」，竖屏七八句一屏装不下时下一句只剩几像素，
  // 看着像诗念完了。补一次跟读滚动。横屏实测：栏末句仍会多滚 3~38px（下一句在右栏，
  // 底边照样可能压到容器下沿），但只动容器内位移，两栏几何与滚完后的可见性都没坏
  revealNextLine(els[i], $('#wrap-poem .poem-lines'));
}
// 念题目和作者：诗名里的（节选）不念，词牌和题目中间断一下
function poemIntro(p){
  return p.title.replace(/[（(][^）)]*[)）]/g,'').replace(/·/g,'，')+'，'+p.author.replace(/ · /,'，')+'。';
}
// 朗读专用文本：屏幕上仍显示诗的原文（老师按原文教、孩子按原文认字），只把「念出来会卡壳」的
// 写法在朗读时改掉。要修的形状只有一种——同一个字被逗号/顿号一个个拆开（《咏鹅》「鹅，鹅，鹅，」）：
// 实测 edge-tts 小晓 -15% 下每个「鹅」只发声 362/342/246ms，中间却要停 388/354ms，
// 停顿比字本身还长，三个字念了 2.616s，比同诗五字的句子（2.23~2.30s）还磨叽——家长听到的
// 「有气无力」就是这截停顿。去掉逗号后三鹅连成 626ms 一整块、整条 1.920s（tools/_chant-check.mjs）。
// 表里只许改标点：一个字都不许增删换，W4 逐字核对汉字序列。键号与音频键 p_<id>_<n> 同为 1 基。
// 录音口径不再抄一遍：tools/audio-keys.mjs 用 realFn 把这段函数体搬出去执行，改这里等于改录音。
function sayLine(p,i){
  const FIX = {goose:{1:'鹅鹅鹅，'}};
  const f = FIX[p.id];
  return (f && f[i]) || p.lines[i-1];
}
// PD 就是整条音频的毫秒（按 24kbps 体积反推）：头尾那截静音由 sound.js 的 sayCut 统一刨，
// 这里再扣一次就会扣两遍，句间反而被削得太急
function dur(id,i){
  const a = PD[id];
  return a && a[i] ? a[i] : 0;
}
/* ================= 跟读打分（2026-12-07） =================
   零网络：麦克风只在本机开，声音不存数组、不落盘、不上传，读完就释放。
   离线没有语音识别，所以这里不打「发音准不准」，只量「开口了没有、读的长度和原句差多少」——
   星级是节奏分，界面上也这么写，别让孩子和家长以为机器在听发音。 */
let Rec = {stream:null, ctx:null, an:null};
// 上一次录音的量到的几个标量（毫秒、幅度），只留在内存里给体检门看，不含任何声音数据
let RecStat = null;
function micOk(){ return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && (window.AudioContext || window.webkitAudioContext)); }
function micClose(){
  try{ Rec.stream && Rec.stream.getTracks().forEach(t=>t.stop()); }catch(e){}
  try{ Rec.ctx && Rec.ctx.close(); }catch(e){}
  Rec = {stream:null, ctx:null, an:null};
}
function repeatStop(){
  micClose();
  if(Poem.recAbort){ const f = Poem.recAbort; Poem.recAbort = null; f(); }
  const bar = $('#repeatBar');
  if(bar){ bar.hidden = true; bar.textContent = ''; }
}
// 星级只回答两件事：开口了没有、读到原句那么长了没有。所以时长取「第一下过线到最后一下过线的
// 跨度」，不是「过线的帧数」——字与字之间本来就有正常停顿。改前按过线帧数算，把孩子读得和范读
// 一模一样回放进这套算法，12 句只有 4 句拿到三星（6 句 2 星、2 句 1 星）；离线量 36 句范读，
// 过线帧只占整句 0.440（能过旧算法 0.55 三星线的只有 9 句），换成首末过线的跨度是 0.617（32 句能过），
// 还出现「读完整 = 1 星、只读半句 = 1 星」这种分不出好坏的分（2026-12-09 实测，见 §3.11）。
// 光看跨度会被零星噪声尖峰骗过去（开着电视时偶尔冒过线的那两下，跨度能拉到一秒多），
// 所以再加两条闸：过线总时长 ≥360ms、过线占跨度 ≥25%。36 句真人范读的跨度占比最低 0.346，
// 门里那几路噪声最高只有 0.19，两条判得住
function scoreOf(active, voiced, want, peak){
  if(active < 360 || voiced < 360 || peak < 0.02) return 0;
  if(voiced / active < 0.25) return 0;
  const r = active / Math.max(1200, want);
  if(r >= 0.55 && r <= 2.2) return 3;
  if(r >= 0.3 && r <= 3.2) return 2;
  return 1;
}
function praiseOf(n){
  return ['没听见，靠近一点再来','再大声一点，读完整','不错，再稳一点','读得真好！'][n];
}
// 录一句：只算 RMS 包络，不保留波形；want 是原句时长（毫秒）
// 三条退路缺一不可（审查第十批）：① 授权一直不回来要自己松手——壳子里权限弹窗被系统收回、
// 渲染进程崩过重建之后 getUserMedia 可以永远 pending，改前实测界面停在「该你啦」23 秒不动；
// ② AudioContext 建出来是 suspended 时不能照录——analyser 拿到的全是 0，会把每一句都白等满
// 窗口再判孩子「没听见」，改前实测 resume 一次都没被叫过；③ 计时走真实毫秒——setInterval
// 按绝对期限排，回调一旦超过 60ms（真机上的音频解码、GC、渲染），后面的拍子整段晚到，
// 按拍数累加就会把孩子朗读的时间算少（门里每拍自烧 90ms 钉住：改前量到 0.65，改后 0.97）
function micListen(want, done){
  const bar = $('#repeatBar');
  const paint = (stars, msg) => {
    if(!bar) return;
    bar.hidden = false;
    bar.innerHTML = stars == null
      ? '<span class="rp-dot"></span><span class="rp-msg">'+msg+'</span>'
      : '<span class="rp-stars">'+'★'.repeat(stars)+'☆'.repeat(3-stars)+'</span><span class="rp-msg">'+msg+'</span>';
  };
  let iv = 0, stop = false, guard = 0, watch = 0;
  // 两个出口都要「掐表 + 松麦克风 + 让朗读接着往下走」，区别只在要不要给星。
  // 定时器一律用裸 setTimeout/setInterval，不挂 later()：later 会被换屏的 clearTimers 掐掉，
  // 而这两条兜底恰恰必须在换屏、掐链之后照样生效
  const halt = (stars, msg, muteRepeat) => {
    if(stop) return;
    stop = true; clearInterval(iv); clearTimeout(guard); clearTimeout(watch);
    Poem.recAbort = null;
    micClose();
    paint(stars, msg);
    later(()=>{
      if(bar) bar.hidden = true;
      if(muteRepeat){ Poem.repeat = false; paintRepeatBtn(); }
      done();
    }, stars ? 950 : 700);
  };
  const finish = (stars, msg) => halt(stars, msg, false);
  // 听不成时把「跟我读」当场关掉：留着的话每一句都要再白等一轮，孩子只当这按钮坏了
  const giveUp = msg => halt(null, msg, true);
  Poem.recAbort = ()=>{ stop = true; clearInterval(iv); clearTimeout(guard); clearTimeout(watch); micClose(); };
  paint(null, '该你啦，大声读这一句');
  // 10 秒：够系统弹权限框、也够家长读完再点「允许」（第一次开麦一定会有这一框）；再长就是在孩子脸上干等
  guard = setTimeout(()=>giveUp('麦克风没打开，先用听的'), 10000);
  navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true, noiseSuppression:true}}).then(stream=>{
    clearTimeout(guard);
    if(stop){ stream.getTracks().forEach(t=>t.stop()); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    const ctx = new AC();
    // 录音是在上一句念完后的定时器里起的，那一刻早没有用户手势了，iOS/WebView 会把新建的
    // AudioContext 直接留在 suspended。和 sound.js 的 ensure() 一样补一次 resume
    if(ctx.state === 'suspended' && ctx.resume){ try{ ctx.resume(); }catch(e){} }
    const src = ctx.createMediaStreamSource(stream);
    const an = ctx.createAnalyser();
    an.fftSize = 1024;
    src.connect(an);
    Rec = {stream, ctx, an};
    // resume 是异步的，慢机器上要几百毫秒才落地，所以盯着它等到 1.5 秒：起来了就照常录音，
    // 一直起不来就是真坏了（老 WebView 上叫了 resume 也不会转），这时候别拿一堆 0 去给孩子打「没听见」
    if(ctx.state === 'suspended'){
      const waitRun = n=>{
        if(stop) return;
        if(ctx.state !== 'suspended') return;             // 起来了，照常录
        if(n <= 0){ giveUp('这台设备听不到声音，先用听的'); return; }
        watch = setTimeout(()=>waitRun(n - 100), 100);
      };
      waitRun(1500);
    }
    const buf = new Float32Array(an.fftSize);
    const cap = Math.max(2200, Math.min(9000, want * 2.2 + 1200));
    let spent = 0, voiced = 0, silent = 0, peak = 0, floor = 0.02, floorSum = 0, floorN = 0;
    let firstAt = -1, lastAt = 0, prev = perfMs();
    iv = setInterval(()=>{
      if(stop) return;
      const now = perfMs(), dt = Math.min(400, now - prev);   // 单拍最多算 400ms：页面被冻过一下时别把离开的那几十秒当成朗读
      prev = now;
      an.getFloatTimeDomainData(buf);
      let sum = 0;
      for(let k=0;k<buf.length;k++) sum += buf[k]*buf[k];
      const rms = Math.sqrt(sum / buf.length);
      spent += dt;
      // 开头 300ms 当本底噪声：风扇、电视、屋里说话都算背景，不让孩子白读。
      // 取平均而不是取最小：取最小会被某一个安静采样点拉到极低，屋里开着电视时
      // 噪声一直被当成「开口」，不出声也能拿三星（2026-12-08 修）
      if(spent <= 300){ floorSum += rms; floorN++; floor = Math.max(0.008, floorSum / floorN); }
      // 底限最高只按 0.05 算：真遇到电视声很大的屋子，再往上抬就变成「怎么读都不给星」，
      // 孩子会以为麦克风坏了；0.05×2.6≈0.13，常见的电视/风扇底噪仍压在下面
      const line = Math.max(0.012, Math.min(floor, 0.05) * 2.6);
      if(rms > line){
        voiced += dt; silent = 0; peak = Math.max(peak, rms);
        if(firstAt < 0) firstAt = spent - dt;
        lastAt = spent;
      }
      else if(voiced > 0) silent += dt;
      const active = firstAt < 0 ? 0 : lastAt - firstAt;
      RecStat = {spent: Math.round(spent), voiced: Math.round(voiced), active: Math.round(active), peak: Math.round(peak*1000)/1000, line: Math.round(line*1000)/1000, floor: Math.round(floor*1000)/1000};
      const n = scoreOf(active, voiced, want, peak);
      if(spent > 700 && voiced >= 350 && silent >= 800) finish(n, praiseOf(n));
      else if(spent >= cap) finish(n, praiseOf(n));
    }, 60);
  }).catch(()=>{
    clearTimeout(guard);
    giveUp('麦克风没打开');
  });
}
function renderPoem(){
  const p = POEMS.find(x=>x.id===Poem.id);
  const tk = POEM_TALK[p.id];
  const wrap = $('#wrap-poem');
  paintBackBtn();
  wrap.innerHTML =
    '<div class="read-scene">'+p.scene+'</div>'+
    '<div class="read-title">'+esc(p.title)+(p.kind==='ci'?'<span class="poem-tag">词</span>':'')+'</div><div class="read-author">'+esc(p.author)+'</div>'+
    '<div class="poem-lines">'+p.lines.map((ln,i)=>'<button class="poem-line" type="button" data-pline="'+i+'">'+esc(ln)+'</button>').join('')+'</div>'+
    '<div class="read-btns pri-btns">'+
      '<button class="m-btn pri-btn" type="button" data-action="p-read" style="--c:var(--sunny);--cd:var(--sunny-d)">'+poemBtnHTML()+'</button>'+
      '<div class="pri-sub">'+
      (tk?'<button class="m-btn" type="button" data-action="p-talk" style="--c:var(--sky);--cd:var(--sky-d)">'+icon('talk',20)+'赏析</button>':'')+
      (S.repeatOn?'<button class="m-btn" type="button" data-action="p-repeat" style="--c:var(--teal);--cd:var(--teal-d)">'+icon('mic',20)+'跟我读</button>':'')+
      '<button class="m-btn" type="button" data-action="p-quiz" style="--c:var(--grass);--cd:var(--grass-d)">'+icon('star',20)+'考考我</button>'+
      '<button class="m-btn" type="button" data-action="p-list" style="--c:var(--sand);--cd:#D9C9AE">'+icon('book',20)+'换一首</button>'+
      '</div>'+
    '<div class="repeat-bar" id="repeatBar" hidden aria-live="polite"></div>'+
    '</div>';
  wrap.onclick = e=>{
    // 插图先给反应：孩子戳画不是为了操作，就是想看看「它会不会动」
    const sc = e.target.closest('.read-scene');
    if(sc){ scenePop(sc); return; }
    const line = e.target.closest('[data-pline]');
    // 点句顺手把断点记下来：不然孩子手点第六句重听，休息屏一夹，解锁又从头第几句开始念，
    // 刚听过的那段被倒回去（stopPoem 只断链，不动 Poem.at）
    // pline 是 0 基的句号，而 Poem.at 的语义是「step(i) 里那个 i」：i=0 报题目、i=k 念第 k-1 句，
    // 所以这里要 +1。原来直接写 i，解锁会倒退一句，点第一句时干脆回到报题目
    if(line){
      AudioFX.click(); stopPoem();
      const i=+line.dataset.pline;
      // 点句就是新的起点：done 必须放下，否则按钮还写着「再听一遍」，
      // 按下去却从题目重来；断点也要落盘，关掉页面后首页才能接着这一句
      Poem.done=false; Poem.at=i+1;
      S.resume={kind:'poem', id:p.id, at:i+1}; save();
      paintPoemBtn(); highlightPoem(i);
      speak(sayLine(p, i+1), 'p_'+p.id+'_'+(i+1));
      return;
    }
    const a = e.target.closest('[data-action]');
    if(!a) return;
    AudioFX.click();
    if(a.dataset.action==='p-list'){ stopPoem(); renderPoemList(); }
    if(a.dataset.action==='p-repeat'){
      if(!S.repeatOn) return;          // 家长中心没勾就不开，按钮本来也不画
      if(Poem.repeat){
        // 正在跟读时关掉：麦克风收掉以后朗读得接上。原来只 repeatStop，poemRead 那条链停在
        // 半空——按钮还写着「暂停」，却再也不出声，孩子只能先按暂停再按继续
        const listening = !!Poem.recAbort;
        Poem.repeat=false; repeatStop();
        toast('先听，不跟读');
        if(listening && Poem.playing){ stopPoem(); poemRead(p, Poem.at); }
      }
      else if(!micOk()){ toast('这台设备没有麦克风，先用听的'); }
      else { Poem.repeat=true; toast('每念完一句，就轮到你读'); }
      paintRepeatBtn();
      return;
    }
    if(a.dataset.action==='p-quiz'){ stopPoem(); showQuiz(wrap, p.quiz, ()=>{ markLearned('poem',Poem.id); completeGame('poem', Poem.id); }); }
    if(a.dataset.action==='p-talk'){
      const panel = $('#poemTalk'), body = $('#poemTalkBody');
      if(!panel || !body || !tk) return;
      body.innerHTML = '<h4>写作背景</h4><p>'+esc(tk[0])+'</p><h4>诗句意思</h4><p>'+esc(tk[1])+'</p>';
      panel.classList.add('show');
      stopPoem(); highlightPoem(-1);
      speak(tk[0]+' '+tk[1], 'x_'+p.id);
      return;
    }
    if(a.dataset.action==='p-read'){ poemRead(p, Poem.done ? 0 : Poem.at); }
  };
  // 进去就先念一遍：以前要孩子自己去按「听一遍」，她站在屏幕前等
  poemRead(p, Poem.at);
}
// 从头连着念到最后一句；大按钮在念的时候是暂停，停下来是接着念
// from：从第几句开始（0 是先报题目）——休息屏解锁后要接着刚才那句念，不能从头再来
function poemRead(p, from){
  if(Poem.playing){ stopPoem(); return; }   // 暂停：连系统语音一起停，不然它会把这一句念完
  Poem.playing = true; Poem.done = false; paintPoemBtn();
  const seq = ++Poem.seq;
  const small = S.age==='small';
  const i0 = Math.max(0, Math.min(p.lines.length, from||0));
  // 句间空白按标点走：上句（逗号）那一口气接得稍快，联末（句号问号）才真正停住——大人念诗就是这么断的。
  // 这里写的数约等于孩子听到的空白（音频头尾的静音已经在 sayCut 里刨掉了，探针量到再多加约 85ms）
  const gapOf = txt => (/[，、]$/.test(txt) ? 430 : 670) + (small ? 90 : 0);
  const step=i=>{
    if(seq!==Poem.seq) return;
    Poem.at = i;
    if(i>p.lines.length){ Poem.playing=false; Poem.done=true; S.resume=null; save(); markLearned('poem', p.id); paintPoemBtn(); highlightPoem(p.lines.length-1); speak('听完了，点考考我，也可以再听一遍。'); return; }   // 念完就算听过，不用等答题
    // 首页「接着听」用它：报题目那一步（i=0）不记，正文开始后才值得续
    if(i>0){ S.resume={kind:'poem', id:p.id, at:i}; save(); }
    if(i===0){
      highlightPoem(-1);
      const g = small ? 690 : 600;   // 报完题目停一下，孩子才知道正文要开始了
      speakThen(poemIntro(p), 'p_'+p.id+'_0', ()=>later(()=>step(1), g), dur(p.id,0));
      return;
    }
    highlightPoem(i-1);
    const txt = p.lines[i-1];
    // 念出去的字和屏上的字必须一模一样，只有停顿能不同（sayLine 只动标点，_chant-check W4 核对）；
    // 句间留白 gapOf 仍按屏显那句的标点算，所以 sayLine 连末位标点都不许改
    speakThen(sayLine(p, i), 'p_'+p.id+'_'+i, ()=>{
      if(seq!==Poem.seq) return;
      if(Poem.repeat && S.repeatOn){
        // 跟读：先把这一句交给孩子，量完节奏再往下走
        micListen(dur(p.id, i), ()=>{ if(seq===Poem.seq) later(()=>step(i+1), 120); });
        return;
      }
      later(()=>step(i+1), gapOf(txt));
    }, dur(p.id,i));
  };
  step(i0);
}
/* 赏析覆盖层：卡片里「知道啦」、点卡片外的灰底、按 Esc 都能收。
   打开时已经把 poemRead 停了，收的时候顺手把还没念完的赏析声一起收掉 */
(function(){
  const panel = $('#poemTalk');
  if(!panel) return;
  const close = ()=>{
    if(!panel.classList.contains('show')) return;
    panel.classList.remove('show');
    hush();
  };
  const btn = $('#poemTalkClose');
  if(btn) btn.addEventListener('click', ()=>{ AudioFX.click(); close(); });
  panel.addEventListener('click', e=>{ if(e.target===panel) close(); });
  document.addEventListener('keydown', e=>{ if(e.key==='Escape') close(); });
})();
