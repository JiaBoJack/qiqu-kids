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
   scene:sceneSVG('night',[{k:'bed',x:52,y:70,w:112},{k:'bear',x:182,y:62,w:72}]),
   quiz:{prompt:'诗人抬起头看到了什么？', opts:[
     {key:'moon', correct:true, label:'月亮', svg:ART.moon()},
     {key:'sun', correct:false, label:'太阳', svg:ART.sun()}
   ]}},
  {id:'farm', title:'悯农', author:'唐 · 李绅', cover:'farmer',
   lines:['锄禾日当午，','汗滴禾下土。','谁知盘中餐，','粒粒皆辛苦。'],
   scene:sceneSVG('field',[{k:'farmer',x:108,y:36,w:92}]),
   quiz:{prompt:'太阳底下辛苦种粮的是谁？', opts:[
     {key:'farmer', correct:true, label:'农民', svg:ART.farmer()},
     {key:'cat', correct:false, label:'小猫', svg:ART.cat()}
   ]}},
  {id:'spring', title:'春晓', author:'唐 · 孟浩然', cover:'bird',
   lines:['春眠不觉晓，','处处闻啼鸟。','夜来风雨声，','花落知多少。'],
   scene:sceneSVG('day',[{k:'bird',x:52,y:30,w:62},{k:'flower',x:150,y:62,w:66},{k:'tree',x:224,y:34,w:80}]),
   quiz:{prompt:'处处闻啼鸟，叫的是谁？', opts:[
     {key:'bird', correct:true, label:'小鸟', svg:ART.bird()},
     {key:'cat', correct:false, label:'小猫', svg:ART.cat()}
   ]}},
  {id:'village', title:'山村咏怀', author:'宋 · 邵雍', cover:'flower',
   lines:['一去二三里，','烟村四五家。','亭台六七座，','八九十枝花。'],
   scene:sceneSVG('field',[{k:'tree',x:36,y:34,w:80},{k:'flower',x:132,y:66,w:60},{k:'bird',x:216,y:26,w:54}]),
   quiz:{prompt:'八九十枝的是什么？', opts:[
     {key:'flower', correct:true, label:'花', svg:ART.flower()},
     {key:'fish', correct:false, label:'鱼', svg:ART.fish()}
   ]}},
  {id:'jiangnan', title:'江南', author:'汉 · 乐府', cover:'fish',
   lines:['江南可采莲，','莲叶何田田。','鱼戏莲叶间。','鱼戏莲叶东，','鱼戏莲叶西，','鱼戏莲叶南，','鱼戏莲叶北。'],
   scene:sceneSVG('water',[{k:'flower',x:118,y:52,w:60},{k:'fish',x:50,y:104,w:54},{k:'fish',x:190,y:108,w:50}]),
   quiz:{prompt:'在莲叶间游来游去的是谁？', opts:[
     {key:'fish', correct:true, label:'小鱼', svg:ART.fish()},
     {key:'bird', correct:false, label:'小鸟', svg:ART.bird()}
   ]}},
  {id:'painting', title:'画', author:'唐 · 王维', cover:'mountain',
   lines:['远看山有色，','近听水无声。','春去花还在，','人来鸟不惊。'],
   scene:sceneSVG('day',[{k:'mountain',x:16,y:36,w:100},{k:'flower',x:140,y:68,w:56},{k:'bird',x:214,y:34,w:56}]),
   quiz:{prompt:'人走过来，谁一点也不害怕？', opts:[
     {key:'bird', correct:true, label:'小鸟', svg:ART.bird()},
     {key:'fish', correct:false, label:'小鱼', svg:ART.fish()}
   ]}},
  {id:'tower', title:'登鹳雀楼', author:'唐 · 王之涣', cover:'sun',
   lines:['白日依山尽，','黄河入海流。','欲穷千里目，','更上一层楼。'],
   scene:sceneSVG('water',[{k:'mountain',x:24,y:18,w:100},{k:'mountain',x:120,y:34,w:80}]),
   quiz:{prompt:'白日依山尽，太阳落到了哪里？', opts:[
     {key:'mountain', correct:true, label:'大山', svg:ART.mountain()},
     {key:'tree', correct:false, label:'大树', svg:ART.tree()}
   ]}},
  {id:'pool', title:'池上', author:'唐 · 白居易', cover:'person',
   lines:['小娃撑小艇，','偷采白莲回。','不解藏踪迹，','浮萍一道开。'],
   scene:sceneSVG('water',[{k:'person',x:44,y:44,w:74},{k:'flower',x:190,y:58,w:60},{k:'fish',x:250,y:104,w:40}]),
   quiz:{prompt:'小娃撑着小艇去采什么？', opts:[
     {key:'flower', correct:true, label:'白莲', svg:ART.flower()},
     {key:'fish', correct:false, label:'小鱼', svg:ART.fish()}
   ]}},
  {id:'plum', title:'梅花', author:'宋 · 王安石', cover:'flower',
   lines:['墙角数枝梅，','凌寒独自开。','遥知不是雪，','为有暗香来。'],
   scene:sceneSVG('day',[{k:'tree',x:52,y:30,w:94},{k:'flower',x:178,y:62,w:62},{k:'bird',x:248,y:30,w:40}]),
   quiz:{prompt:'梅花白得像什么？', opts:[
     {key:'cloud', correct:true, label:'雪', svg:ART.cloud()},
     {key:'sun', correct:false, label:'太阳', svg:ART.sun()}
   ]}},
  {id:'rooster', title:'画鸡', author:'明 · 唐寅', cover:'bird',
   lines:['头上红冠不用裁，','满身雪白走将来。','平生不敢轻言语，','一叫千门万户开。'],
   scene:sceneSVG('day',[{k:'bird',x:78,y:36,w:82},{k:'sun',x:230,y:12,w:46},{k:'tree',x:18,y:40,w:72}]),
   quiz:{prompt:'什么动物一叫，千家万户就开门？', opts:[
     {key:'bird', correct:true, label:'公鸡', svg:ART.bird()},
     {key:'duck', correct:false, label:'鸭子', svg:ART.duck()}
   ]}},
  {id:'cottage', title:'村居', author:'清 · 高鼎', cover:'balloon',
   lines:['草长莺飞二月天，','拂堤杨柳醉春烟。','儿童散学归来早，','忙趁东风放纸鸢。'],
   scene:sceneSVG('day',[{k:'person',x:52,y:40,w:72},{k:'balloon',x:150,y:22,w:60},{k:'tree',x:220,y:38,w:68}]),
   quiz:{prompt:'孩子们放学回来，忙着放什么？', opts:[
     {key:'kite', correct:true, label:'风筝', svg:ART.balloon('#FF70A6')},
     {key:'bed', correct:false, label:'睡觉', svg:ART.bed()}
   ]}},
  {id:'jiangxue', title:'江雪', author:'唐 · 柳宗元', cover:'mountain',
   lines:['千山鸟飞绝，','万径人踪灭。','孤舟蓑笠翁，','独钓寒江雪。'],
   scene:sceneSVG('water',[{k:'mountain',x:12,y:12,w:112},{k:'boat',x:108,y:70,w:88},{k:'person',x:132,y:78,w:46}]),
   quiz:{prompt:'独钓寒江雪，老翁在做什么？', opts:[
     {key:'fish', correct:true, label:'钓鱼', svg:ART.fish()},
     {key:'bed', correct:false, label:'睡觉', svg:ART.bed()}
   ]}},
  {id:'luzhai', title:'鹿柴', author:'唐 · 王维', cover:'tree',
   lines:['空山不见人，','但闻人语响。','返景入深林，','复照青苔上。'],
   scene:sceneSVG('day',[{k:'mountain',x:10,y:14,w:112},{k:'tree',x:148,y:36,w:94},{k:'bird',x:240,y:20,w:40}]),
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
  {id:'xunyin', title:'寻隐者不遇', author:'唐 · 贾岛', cover:'person',
   lines:['松下问童子，','言师采药去。','只在此山中，','云深不知处。'],
   scene:sceneSVG('day',[{k:'tree',x:26,y:24,w:100},{k:'person',x:150,y:56,w:70},{k:'cloud',x:228,y:16,w:56}]),
   quiz:{prompt:'童子说师父去哪儿了？', opts:[
     {key:'mountain', correct:true, label:'上山采药', svg:ART.mountain()},
     {key:'fish', correct:false, label:'河边钓鱼', svg:ART.fish()}
   ]}},
  {id:'jueju', title:'绝句', author:'唐 · 杜甫', cover:'bird',
   lines:['两个黄鹂鸣翠柳，','一行白鹭上青天。','窗含西岭千秋雪，','门泊东吴万里船。'],
   scene:sceneSVG('day',[{k:'tree',x:22,y:34,w:90},{k:'bird',x:124,y:22,w:52},{k:'goose',x:196,y:18,w:68}]),
   quiz:{prompt:'两个黄鹂在哪儿唱歌？', opts:[
     {key:'tree', correct:true, label:'柳树上', svg:ART.tree()},
     {key:'fish', correct:false, label:'河水里', svg:ART.fish()}
   ]}},
  {id:'waterfall', title:'望庐山瀑布', author:'唐 · 李白', cover:'water',
   lines:['日照香炉生紫烟，','遥看瀑布挂前川。','飞流直下三千尺，','疑是银河落九天。'],
   scene:sceneSVG('water',[{k:'mountain',x:56,y:10,w:126},{k:'sun',x:230,y:16,w:44},{k:'cloud',x:26,y:24,w:54}]),
   quiz:{prompt:'瀑布从山上流下来，像什么？', opts:[
     {key:'star', correct:true, label:'银河', svg:ART.star()},
     {key:'rainbow', correct:false, label:'彩带', svg:ART.rainbow()}
   ]}},
  {id:'baidi', title:'早发白帝城', author:'唐 · 李白', cover:'boat',
   lines:['朝辞白帝彩云间，','千里江陵一日还。','两岸猿声啼不住，','轻舟已过万重山。'],
   scene:sceneSVG('water',[{k:'mountain',x:12,y:16,w:96},{k:'mountain',x:210,y:22,w:84},{k:'boat',x:112,y:74,w:82}]),
   quiz:{prompt:'诗人坐着什么出发？', opts:[
     {key:'boat', correct:true, label:'小船', svg:ART.boat()},
     {key:'bridge', correct:false, label:'大桥', svg:ART.bridge()}
   ]}},
  {id:'willow', title:'咏柳', author:'唐 · 贺知章', cover:'tree',
   lines:['碧玉妆成一树高，','万条垂下绿丝绦。','不知细叶谁裁出，','二月春风似剪刀。'],
   scene:sceneSVG('day',[{k:'tree',x:60,y:26,w:104},{k:'bird',x:196,y:26,w:48},{k:'flower',x:238,y:70,w:48}]),
   quiz:{prompt:'诗里说的是什么树？', opts:[
     {key:'tree', correct:true, label:'柳树', svg:ART.tree()},
     {key:'flower', correct:false, label:'桃树', svg:ART.flower()}
   ]}},
  {id:'xiaochi', title:'小池', author:'宋 · 杨万里', cover:'flower',
   lines:['泉眼无声惜细流，','树阴照水爱晴柔。','小荷才露尖尖角，','早有蜻蜓立上头。'],
   scene:sceneSVG('water',[{k:'flower',x:118,y:42,w:70},{k:'fish',x:44,y:108,w:48},{k:'tree',x:220,y:20,w:76}]),
   quiz:{prompt:'小荷才露尖尖角，池塘里开的是什么花？', opts:[
     {key:'flower', correct:true, label:'荷花', svg:ART.flower()},
     {key:'tree', correct:false, label:'大树', svg:ART.tree()}
   ]}},
  {id:'shanxing', title:'山行', author:'唐 · 杜牧', cover:'mountain',
   lines:['远上寒山石径斜，','白云生处有人家。','停车坐爱枫林晚，','霜叶红于二月花。'],
   scene:sceneSVG('day',[{k:'mountain',x:16,y:14,w:110},{k:'tree',x:140,y:30,w:92},{k:'person',x:232,y:56,w:56}]),
   quiz:{prompt:'霜叶红得像什么？', opts:[
     {key:'flower', correct:true, label:'二月花', svg:ART.flower()},
     {key:'cloud', correct:false, label:'雪花', svg:ART.cloud()}
   ]}},
  {id:'wind', title:'风', author:'唐 · 李峤', cover:'cloud',
   lines:['解落三秋叶，','能开二月花。','过江千尺浪，','入竹万竿斜。'],
   scene:sceneSVG('day',[{k:'tree',x:34,y:30,w:96},{k:'flower',x:142,y:66,w:54},{k:'cloud',x:204,y:14,w:70}]),
   quiz:{prompt:'风一吹，能开二月里的什么？', opts:[
     {key:'flower', correct:true, label:'花', svg:ART.flower()},
     {key:'star', correct:false, label:'星星', svg:ART.star()}
   ]}},
  {id:'wanglun', title:'赠汪伦', author:'唐 · 李白', cover:'boat',
   lines:['李白乘舟将欲行，','忽闻岸上踏歌声。','桃花潭水深千尺，','不及汪伦送我情。'],
   scene:sceneSVG('water',[{k:'boat',x:46,y:72,w:82},{k:'person',x:170,y:52,w:66},{k:'flower',x:240,y:50,w:48}]),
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
   scene:sceneSVG('day',[{k:'sun',x:126,y:38,w:62},{k:'hills',x:20,y:70,w:110},{k:'mountain',x:200,y:18,w:92}]),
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
   scene:sceneSVG('night',[{k:'mountain',x:70,y:14,w:120},{k:'moon',x:22,y:6,w:52},{k:'bird',x:214,y:40,w:56}]),
   quiz:{prompt:'月亮出来，惊动了谁？', opts:[
     {key:'bird', correct:true, label:'山鸟', svg:ART.bird()},
     {key:'frog', correct:false, label:'青蛙', svg:ART.frog()}
   ]}},
  {id:'fengqiao', title:'枫桥夜泊', author:'唐 · 张继', cover:'boat',
   lines:['月落乌啼霜满天，','江枫渔火对愁眠。','姑苏城外寒山寺，','夜半钟声到客船。'],
   scene:sceneSVG('night',[{k:'boat',x:150,y:78,w:100},{k:'tree',x:34,y:34,w:92},{k:'moon',x:232,y:4,w:46}]),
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
   scene:sceneSVG('water',[{k:'mountain',x:16,y:6,w:110},{k:'boat',x:170,y:82,w:82},{k:'cloud',x:212,y:8,w:70}]),
   quiz:{prompt:'诗人把西湖比作了谁？', opts:[
     {key:'person', correct:true, label:'美人西子', svg:ART.person()},
     {key:'fish', correct:false, label:'小鱼', svg:ART.fish()}
   ]}},
  {id:'huichong', title:'惠崇春江晚景', author:'宋 · 苏轼', cover:'duck',
   lines:['竹外桃花三两枝，','春江水暖鸭先知。','蒌蒿满地芦芽短，','正是河豚欲上时。'],
   scene:sceneSVG('water',[{k:'duck',x:60,y:66,w:76},{k:'flower',x:190,y:34,w:62},{k:'grass',x:236,y:92,w:54}]),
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
  {id:'bee', title:'蜂', author:'唐 · 罗隐', cover:'honey',
   lines:['不论平地与山尖，','无限风光尽被占。','采得百花成蜜后，','为谁辛苦为谁甜？'],
   scene:sceneSVG('day',[{k:'flower',x:30,y:62,w:64},{k:'flower',x:112,y:78,w:56},{k:'honey',x:196,y:44,w:78}]),
   quiz:{prompt:'蜜蜂采百花，是为了酿什么？', opts:[
     {key:'honey', correct:true, label:'蜂蜜', svg:ART.honey()},
     {key:'bread', correct:false, label:'面包', svg:ART.bread()}
   ]}},
  {id:'xiaoer', title:'小儿垂钓', author:'唐 · 胡令能', cover:'fish',
   lines:['蓬头稚子学垂纶，','侧坐莓苔草映身。','路人借问遥招手，','怕得鱼声不应人。'],
   scene:sceneSVG('field',[{k:'person',x:52,y:48,w:82},{k:'grass',x:176,y:80,w:62},{k:'fish',x:238,y:98,w:48}]),
   quiz:{prompt:'小孩为什么不回答路人？', opts:[
     {key:'fish', correct:true, label:'怕吓跑小鱼', svg:ART.fish()},
     {key:'sleep', correct:false, label:'他睡着了', svg:ART.bed()}
   ]}},
  {id:'yuanri', title:'元日', author:'宋 · 王安石', cover:'gift',
   lines:['爆竹声中一岁除，','春风送暖入屠苏。','千门万户曈曈日，','总把新桃换旧符。'],
   scene:sceneSVG('day',[{k:'sun',x:196,y:4,w:62},{k:'house',x:30,y:42,w:92},{k:'gift',x:140,y:82,w:52}]),
   quiz:{prompt:'元日过的是什么节？', opts:[
     {key:'new', correct:true, label:'新年', svg:ART.gift()},
     {key:'mid', correct:false, label:'中秋节', svg:ART.moon()}
   ]}},
  {id:'chile', title:'敕勒歌', author:'北朝 · 民歌', cover:'cow',
   lines:['敕勒川，','阴山下。','天似穹庐，','笼盖四野。','天苍苍，','野茫茫，','风吹草低见牛羊。'],
   scene:sceneSVG('field',[{k:'mountain',x:16,y:0,w:110},{k:'grass',x:130,y:88,w:60},{k:'cow',x:186,y:52,w:78},{k:'sheep',x:250,y:76,w:50}]),
   quiz:{prompt:'风吹草低，看见了什么？', opts:[
     {key:'cow', correct:true, label:'牛羊', svg:ART.cow()},
     {key:'fish', correct:false, label:'小鱼', svg:ART.fish()}
   ]}},
  {id:'jiangpan', title:'江畔独步寻花', author:'唐 · 杜甫', cover:'flower',
   lines:['黄四娘家花满蹊，','千朵万朵压枝低。','留连戏蝶时时舞，','自在娇莺恰恰啼。'],
   scene:sceneSVG('day',[{k:'flower',x:16,y:66,w:64},{k:'flower',x:92,y:80,w:56},{k:'bird',x:186,y:24,w:54},{k:'tree',x:240,y:26,w:56}]),
   quiz:{prompt:'千朵万朵压低了什么？', opts:[
     {key:'flower', correct:true, label:'花枝', svg:ART.flower()},
     {key:'grass', correct:false, label:'小草', svg:ART.grass()}
   ]}},
  {id:'yesu', title:'夜宿山寺', author:'唐 · 李白', cover:'star',
   lines:['危楼高百尺，','手可摘星辰。','不敢高声语，','恐惊天上人。'],
   scene:sceneSVG('night',[{k:'house',x:94,y:34,w:96},{k:'star',x:24,y:10,w:44},{k:'moon',x:222,y:6,w:52}]),
   quiz:{prompt:'楼上的人想摘什么？', opts:[
     {key:'star', correct:true, label:'星星', svg:ART.star()},
     {key:'moon', correct:false, label:'月亮', svg:ART.moon()}
   ]}},
  {id:'suojian', title:'所见', author:'清 · 袁枚', cover:'cow',
   lines:['牧童骑黄牛，','歌声振林樾。','意欲捕鸣蝉，','忽然闭口立。'],
   scene:sceneSVG('field',[{k:'cow',x:66,y:52,w:110},{k:'tree',x:200,y:34,w:88},{k:'bird',x:36,y:22,w:44}]),
   quiz:{prompt:'牧童骑着什么走？', opts:[
     {key:'cow', correct:true, label:'黄牛', svg:ART.cow()},
     {key:'duck', correct:false, label:'鸭子', svg:ART.duck()}
   ]}},
  {id:'cao', title:'草（节选）', author:'唐 · 白居易', cover:'grass',
   lines:['离离原上草，','一岁一枯荣。','野火烧不尽，','春风吹又生。'],
   scene:sceneSVG('field',[{k:'grass',x:34,y:96,w:76},{k:'grass',x:112,y:100,w:64},{k:'grass',x:190,y:94,w:80},{k:'sun',x:236,y:12,w:48}]),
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
   scene:sceneSVG('day',[{k:'rain',x:60,y:14,w:88},{k:'person',x:150,y:60,w:76},{k:'tree',x:222,y:44,w:70}]),
   quiz:{prompt:'这天天上落下什么？', opts:[
     {key:'rain', correct:true, label:'细细的雨', svg:ART.rain()},
     {key:'sun', correct:false, label:'大太阳', svg:ART.sun()}
   ]}},
  {id:'mujiang', title:'暮江吟', author:'唐 · 白居易', cover:'sun',
   lines:['一道残阳铺水中，','半江瑟瑟半江红。','可怜九月初三夜，','露似真珠月似弓。'],
   scene:sceneSVG('water',[{k:'sun',x:214,y:14,w:56},{k:'duck',x:60,y:96,w:62},{k:'duck',x:140,y:104,w:54}]),
   quiz:{prompt:'「残阳铺水中」写的是什么时候？', opts:[
     {key:'sun', correct:true, label:'太阳快落山', svg:ART.sun()},
     {key:'moon', correct:false, label:'半夜三更', svg:ART.moon()}
   ]}},
  {id:'dongting', title:'望洞庭', author:'唐 · 刘禹锡', cover:'moon',
   lines:['湖光秋月两相和，','潭面无风镜未磨。','遥望洞庭山水翠，','白银盘里一青螺。'],
   scene:sceneSVG('night',[{k:'moon',x:206,y:12,w:58},{k:'mountain',x:44,y:60,w:104},{k:'boat',x:160,y:92,w:76}]),
   quiz:{prompt:'秋天的湖面上，天上挂着什么？', opts:[
     {key:'moon', correct:true, label:'月亮', svg:ART.moon()},
     {key:'sun', correct:false, label:'太阳', svg:ART.sun()}
   ]}},
  {id:'zhouye', title:'舟夜书所见', author:'清 · 查慎行', cover:'boat',
   lines:['月黑见渔灯，','孤光一点萤。','微微风簇浪，','散作满河星。'],
   scene:sceneSVG('night',[{k:'boat',x:96,y:88,w:112},{k:'star',x:36,y:20,w:40},{k:'star',x:214,y:34,w:44},{k:'star',x:140,y:12,w:32}]),
   quiz:{prompt:'一点渔灯散开，像河里布满了什么？', opts:[
     {key:'star', correct:true, label:'星星', svg:ART.star()},
     {key:'fish', correct:false, label:'小鱼', svg:ART.fish()}
   ]}},
  {id:'zhulig', title:'竹里馆', author:'唐 · 王维', cover:'tree',
   lines:['独坐幽篁里，','弹琴复长啸。','深林人不知，','明月来相照。'],
   scene:sceneSVG('night',[{k:'tree',x:28,y:34,w:82},{k:'tree',x:196,y:38,w:78},{k:'person',x:112,y:62,w:70},{k:'moon',x:232,y:10,w:46}]),
   quiz:{prompt:'林子里没有人，只有谁来照着诗人？', opts:[
     {key:'moon', correct:true, label:'明月', svg:ART.moon()},
     {key:'note', correct:false, label:'琴声', svg:ART.note()}
   ]}},
  {id:'chiri', title:'迟日江山丽', author:'唐 · 杜甫', cover:'flower',
   lines:['迟日江山丽，','春风花草香。','泥融飞燕子，','沙暖睡鸳鸯。'],
   scene:sceneSVG('day',[{k:'flower',x:34,y:96,w:72},{k:'bird',x:120,y:26,w:56},{k:'water',x:196,y:88,w:76}]),
   quiz:{prompt:'春风里飘来什么香味？', opts:[
     {key:'flower', correct:true, label:'花草香', svg:ART.flower()},
     {key:'apple', correct:false, label:'苹果香', svg:ART.apple()}
   ]}},
  {id:'farming', title:'悯农（其二）', author:'唐 · 李绅', cover:'paddy',
   lines:['春种一粒粟，','秋收万颗子。','四海无闲田，','农夫犹饿死。'],
   scene:sceneSVG('field',[{k:'farmer',x:52,y:44,w:96},{k:'paddy',x:160,y:80,w:96},{k:'sun',x:232,y:12,w:46}]),
   quiz:{prompt:'春天种下一粒种子，秋天会怎样？', opts:[
     {key:'corn', correct:true, label:'收很多粮食', svg:ART.corn()},
     {key:'bone', correct:false, label:'还是那一粒', svg:ART.bone()}
   ]}}
];
const POEM_CI = [
  {id:'ci_yjn', kind:'ci', title:'忆江南', author:'唐 · 白居易', cover:'flower',
   lines:['江南好，风景旧曾谙。','日出江花红胜火，春来江水绿如蓝。','能不忆江南？'],
   scene:sceneSVG('water',[{k:'flower',x:36,y:82,w:74},{k:'boat',x:170,y:96,w:92},{k:'sun',x:250,y:8,w:44}]),
   quiz:{prompt:'春天的江水绿得像什么？', opts:[
     {key:'grass', correct:true, label:'像蓝草一样绿', svg:ART.grass()},
     {key:'snow', correct:false, label:'像雪一样白', svg:ART.stones()}
   ]}},
  {id:'ci_yug', kind:'ci', title:'渔歌子', author:'唐 · 张志和', cover:'fish',
   lines:['西塞山前白鹭飞，桃花流水鳜鱼肥。','青箬笠，绿蓑衣。','斜风细雨不须归。'],
   scene:sceneSVG('water',[{k:'mountain',x:24,y:20,w:110},{k:'bird',x:150,y:22,w:64},{k:'fish',x:190,y:118,w:66},{k:'boat',x:70,y:104,w:88}]),
   quiz:{prompt:'西塞山前飞过来的是什么？', opts:[
     {key:'bird', correct:true, label:'白鹭', svg:ART.bird()},
     {key:'crow', correct:false, label:'乌鸦', svg:ART.crow()}
   ]}},
  {id:'ci_cunju', kind:'ci', title:'清平乐·村居', author:'宋 · 辛弃疾', cover:'house',
   lines:['茅檐低小，溪上青青草。','醉里吴音相媚好，白发谁家翁媪？','大儿锄豆溪东，中儿正织鸡笼。','最喜小儿亡赖，溪头卧剥莲蓬。'],
   scene:sceneSVG('field',[{k:'house',x:26,y:34,w:92},{k:'person',x:132,y:66,w:70},{k:'paddy',x:206,y:92,w:70},{k:'duck',x:170,y:112,w:52}]),
   quiz:{prompt:'最小的那个孩子在干什么？', opts:[
     {key:'hand', correct:true, label:'躺着剥莲蓬', svg:ART.hand()},
     {key:'fish', correct:false, label:'河边钓鱼', svg:ART.fish()}
   ]}},
  {id:'ci_rumeng', kind:'ci', title:'如梦令·昨夜雨疏风骤', author:'宋 · 李清照', cover:'rain',
   lines:['昨夜雨疏风骤，浓睡不消残酒。','试问卷帘人，却道海棠依旧。','知否，知否？应是绿肥红瘦。'],
   scene:sceneSVG('day',[{k:'rain',x:36,y:16,w:80},{k:'flower',x:150,y:88,w:82},{k:'tree',x:214,y:52,w:78}]),
   quiz:{prompt:'一夜风雨以后，花儿怎么样了？', opts:[
     {key:'flower', correct:true, label:'叶子多，花少了', svg:ART.flower()},
     {key:'snow', correct:false, label:'全都变成雪', svg:ART.stones()}
   ]}},
  {id:'ci_xijiangyue', kind:'ci', title:'西江月·夜行黄沙道中', author:'宋 · 辛弃疾', cover:'frog',
   lines:['明月别枝惊鹊，清风半夜鸣蝉。','稻花香里说丰年，听取蛙声一片。','七八个星天外，两三点雨山前。','旧时茅店社林边，路转溪桥忽见。'],
   scene:sceneSVG('night',[{k:'moon',x:214,y:14,w:66},{k:'frog',x:60,y:106,w:72},{k:'paddy',x:150,y:104,w:70},{k:'bird',x:110,y:34,w:52}]),
   quiz:{prompt:'夜里一片一片叫着报丰收的是谁？', opts:[
     {key:'frog', correct:true, label:'青蛙', svg:ART.frog()},
     {key:'crow', correct:false, label:'乌鸦', svg:ART.crow()}
   ]}},
  {id:'ci_huanxisha', kind:'ci', title:'浣溪沙·一曲新词酒一杯', author:'宋 · 晏殊', cover:'flower',
   lines:['一曲新词酒一杯，去年天气旧亭台。','夕阳西下几时回？','无可奈何花落去，似曾相识燕归来。','小园香径独徘徊。'],
   scene:sceneSVG('day',[{k:'sun',x:214,y:20,w:56},{k:'flower',x:34,y:98,w:78},{k:'bird',x:132,y:26,w:58},{k:'tree',x:82,y:52,w:72}]),
   quiz:{prompt:'花瓣都落下来了，哪种小鸟又飞回来啦？', opts:[
     {key:'bird', correct:true, label:'小燕子', svg:ART.bird()},
     {key:'crow', correct:false, label:'大乌鸦', svg:ART.crow()}
   ]}},
  {id:'ci_linjiangxian', kind:'ci', title:'临江仙·滚滚长江东逝水', author:'清 · 杨慎', cover:'mountain',
   lines:['滚滚长江东逝水，浪花淘尽英雄。','是非成败转头空。','青山依旧在，几度夕阳红。'],
   scene:sceneSVG('water',[{k:'mountain',x:20,y:18,w:108},{k:'boat',x:146,y:108,w:84},{k:'sun',x:222,y:12,w:50},{k:'water',x:60,y:116,w:74}]),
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
  {id:'ci_yongmei', kind:'ci', title:'卜算子·咏梅', author:'近代 · 毛泽东', cover:'flower',
   lines:['风雨送春归，飞雪迎春到。','已是悬崖百丈冰，犹有花枝俏。','俏也不争春，只把春来报。','待到山花烂漫时，她在丛中笑。'],
   scene:sceneSVG('day',[{k:'mountain',x:20,y:22,w:104},{k:'rain',x:196,y:14,w:64},{k:'flower',x:126,y:96,w:70},{k:'tree',x:200,y:56,w:58}]),
   quiz:{prompt:'等满山的花都开了，梅花在花海里做什么？', opts:[
     {key:'mouth', correct:true, label:'偷偷笑', svg:ART.mouth()},
     {key:'foot', correct:false, label:'转身跑掉', svg:ART.foot()}
   ]}},
  {id:'ci_xingxiangzi', kind:'ci', title:'行香子·树绕村庄', author:'宋 · 秦观', cover:'flower',
   lines:['树绕村庄，水满陂塘。','桃花红，李花白，菜花黄。','远远围墙，隐隐茅堂。','莺儿啼，燕儿舞，蝶儿忙。'],
   scene:sceneSVG('field',[{k:'tree',x:24,y:44,w:84},{k:'house',x:184,y:40,w:86},{k:'flower',x:66,y:104,w:60},{k:'butterfly',x:140,y:96,w:52},{k:'water',x:210,y:112,w:56}]),
   quiz:{prompt:'黄花开的一片一片里，除了燕子，还有谁在忙着飞？', opts:[
     {key:'butterfly', correct:true, label:'花蝴蝶', svg:ART.butterfly()},
     {key:'cow', correct:false, label:'大奶牛', svg:ART.cow()}
   ]}},
  {id:'ci_qingpine2', kind:'ci', title:'清平乐·春归何处', author:'宋 · 黄庭坚', cover:'bird',
   lines:['春归何处？寂寞无行路。','若有人知春去处，唤取归来同住。','春无踪迹谁知？除非问取黄鹂。','百啭无人能解，因风飞过蔷薇。'],
   scene:sceneSVG('day',[{k:'wind',x:34,y:18,w:76},{k:'bird',x:150,y:26,w:62},{k:'flower',x:48,y:98,w:74},{k:'tree',x:202,y:52,w:76}]),
   quiz:{prompt:'春天偷偷跑掉了，要去问谁才知道它去哪？', opts:[
     {key:'bird', correct:true, label:'会唱歌的黄鹂鸟', svg:ART.bird()},
     {key:'fish', correct:false, label:'水里的小鱼', svg:ART.fish()}
   ]}},
  {id:'ci_changxiangsi', kind:'ci', title:'长相思·山一程', author:'清 · 纳兰性德', cover:'mountain',
   lines:['山一程，水一程，身向榆关那畔行。','夜深千帐灯。','风一更，雪一更，聒碎乡心梦不成。','故园无此声。'],
   scene:sceneSVG('night',[{k:'mountain',x:16,y:26,w:106},{k:'house',x:126,y:86,w:68},{k:'water',x:196,y:116,w:66},{k:'moon',x:218,y:12,w:54}]),
   quiz:{prompt:'翻过一座山、又蹚过一条水，走那么远，心里最想念的是哪里？', opts:[
     {key:'house', correct:true, label:'自己的家', svg:ART.house()},
     {key:'flag', correct:false, label:'一面大旗', svg:ART.flag()}
   ]}},
  {id:'ci_lanmei', kind:'ci', title:'浣溪沙·山下兰芽短浸溪', author:'宋 · 苏轼', cover:'water',
   lines:['山下兰芽短浸溪，松间沙路净无泥。','萧萧暮雨子规啼。','谁道人生无再少？门前流水尚能西。','休将白发唱黄鸡。'],
   scene:sceneSVG('water',[{k:'mountain',x:20,y:16,w:100},{k:'tree',x:148,y:50,w:70},{k:'water',x:104,y:116,w:80},{k:'rain',x:208,y:14,w:58},{k:'bird',x:222,y:62,w:42}]),
   quiz:{prompt:'清清的溪水里，泡着短短嫩嫩的是什么？', opts:[
     {key:'grass', correct:true, label:'兰草的小芽', svg:ART.grass()},
     {key:'bone', correct:false, label:'小狗的骨头', svg:ART.bone()}
   ]}}
];
POEM_CI.forEach(p=>POEMS.push(p));
// 诗词堂「讲讲」：每条两句，前一句讲为什么写、后一句讲说的是什么，上屏也给语音用
const POEM_TALK = {
  goose:['他七岁那年家里来了客人，指着池塘里的鹅让他作诗，他看一眼就写出来了。','大白身子浮在绿水上，红脚掌在清波里拨来拨去，鹅伸着弯弯的脖子对着天唱歌。'],
  moon:['他晚上住在外面，睡不着，看见床前一片亮亮的月光。','床前白白的一片，他差点以为是地上结了霜。抬头看看天上的圆月，又低头想想家里的人。'],
  farm:['他在家里看见农民大中午还在田里干活，就写了这首诗。','太阳最大的时候，农民还在锄草，汗水一滴一滴掉进土里。碗里的每一粒米饭都是这样来的。'],
  spring:['他春天住在山里，早上被外面的鸟叫声叫醒了。','春天睡得香，一觉睡到天亮，到处是叽叽喳喳的鸟叫。昨晚刮了风下了雨，不知多少花瓣落了下来。'],
  village:['他出门走了没多远，看到一个小村子，一路数着房子、亭子和花。','走上二三里路，村子里有四五缕炊烟，六七座小亭子，枝头还开着八九十朵花。'],
  jiangnan:['这是江南人采莲的时候唱的民歌，大家一边采一边一起唱。','湖里的莲叶又大又密，鱼在叶子中间钻来钻去，一会儿游到东，一会儿游到西，一会儿南，一会儿北。'],
  painting:['他看着墙上挂着的一幅山水画，看着看着就写下几句。','画里的山远看有颜色，走近却听不到水声。春天过了花还开着，人走过去小鸟也不怕。'],
  tower:['他登上一座很高很大的楼，往远处看，太阳快要落到山后面去了。','太阳挨着远山慢慢落下，黄河一路流向大海。想看得更远，就再往上走一层。'],
  pool:['他在池塘边玩，看见邻家的小孩撑船回来，写了下来。','小家伙自己撑着小船，偷偷采了白莲花往回走。他不懂怎么藏住痕迹，浮萍被船分开长长的一道。'],
  plum:['有一年冬天特别冷，他在院子里看到墙边的花开了。','墙角有几枝梅花，天那么冷还自己开着。远远就知道那不是雪，因为有淡淡的香味飘过来。'],
  rooster:['他很喜欢大公鸡，就在自己画的那只鸡旁边写了几句。','大公鸡头上的红冠子不用剪就好看，一身雪白的羽毛走过来。它平时不乱叫，一叫，家家户户都开门起床。'],
  cottage:['早春二月，他住在村子里，看到小孩们放学以后在空地上玩。','青草长高了，黄莺飞来飞去，堤边的柳枝在春天的雾气里轻轻摇。小孩放学回来得早，赶紧趁着东风放风筝。'],
  jiangxue:['冬天下大雪，他到江边去看雪景。','一座座山上看不见飞鸟，一条条小路上也没有脚印。小船上有位戴斗笠披蓑衣的老爷爷，在下了雪的江面上钓鱼。'],
  luzhai:['傍晚，他在空空的山林里坐着，安安静静。','山里看不到人，只听得到说话的声音。太阳的光照进树林，落在地上绿绿的青苔上。'],
  xiangsi:['他和好朋友分别在两边，他想到南方那种红红的豆子。','红豆长在南方，春天一到就抽出新的枝条。多采几颗放在身边吧，看到它，就想起心里惦记的那个人。'],
  xunyin:['他去山里找一位老爷爷，没碰到，只遇到小徒弟。','他在一棵大松树下面问小徒弟，老师说师傅采药去了。就在这座山里，可是云雾太厚，不知道在哪儿。'],
  jueju:['春天，他坐在屋子里往外看，草堂外面又干净又亮。','两只黄鹂在绿柳枝上叫，一行白鹭排着队飞上蓝天。窗户外能看到远山上白白的雪，门口停着要出远门的大船。'],
  waterfall:['他到庐山去玩，远远看到大瀑布从山上挂下来。','太阳照在山头，冒出紫色的雾。瀑布像一条白布挂在前面，一下子冲下好高好高，像天上的银河掉下来了。'],
  baidi:['他一早从白帝城坐船出发，顺水到很远的江陵去。','早晨的白帝城被彩色的云绕着。船一天就走完好远的路，两岸的猿猴还在叫，轻快的小船已经越过一座又一座山。'],
  willow:['春天，他在湖边看到一排排垂下来的柳树。','柳树绿得像碧玉，千万条柳枝垂下来像丝带。这么细这么尖的叶子是谁剪出来的？二月的春风就像小剪刀。'],
  xiaochi:['夏天的早晨，他在小池塘边站着看。','泉水一点一点悄悄地流，树影落在水面上。小荷叶刚露出尖尖的角，已经有一只蜻蜓站在上面了。'],
  shanxing:['秋天，他坐车经过一片长满枫树的山坡。','石头小路弯弯地伸向山顶，白云飘的地方还住着人家。他把车停下来，因为太喜欢这片枫林，霜打过的红叶比二月的花还红。'],
  wind:['他想写一个大家天天见到、却看不着的东西，就写了风。','它一吹，秋天的叶子就落下来；它一吹，春天的花就开了。它经过江面，卷起好大的浪；钻进竹林，竹子全都歪向一边。'],
  wanglun:['他要坐船走了，住在桃花潭边的朋友来岸边送他。','他正要坐船出发，忽然听到岸上有人踏着脚打拍子唱歌。桃花潭的水再深，也深不过朋友来送他的这份心意。'],
  youzi:['他要到很远的地方去，出门前妈妈在灯下给他缝衣服。','妈妈手里拿着针线，给要出远门的孩子缝衣裳。缝得密密的，怕孩子很久很久才回来。小草怎么报答得了春天太阳的暖和呢？'],
  langyue:['他还很小的时候，不认识天上的月亮，觉得它特别好玩。','他不认识月亮，管它叫白玉做的盘子。又疑心那是王母娘娘的镜子，飞到云彩上面去了。'],
  leyoub:['有一天他心里有点不痛快，傍晚坐车到乐游原上去散心。','快到傍晚的时候，他坐车登上古老的高原。夕阳照着大地好看极了，只是天马上就要黑下来了。'],
  jingting:['他一个人坐在敬亭山里，安安静静的谁也不说话。','鸟儿都飞远了，一朵云也慢慢飘走了。他看着山，山看着他，怎么都看不够。'],
  niaomin:['春天的晚上，他在山里住着，周围特别安静。','夜里安安静静的，桂花轻轻落下来。月亮升起来，把山里的小鸟惊了一下，偶尔在小溪边叫几声。'],
  fengqiao:['他晚上坐船，把船停在苏州城外的河边，一宿没睡着。','月亮落下去了，乌鸦在叫，天上到处都是霜气。江边树影下有渔船的小灯。半夜里，城外寒山寺的钟声传到了船边。'],
  tianmen:['他坐船经过天门山，两座山夹着长江，水从中间冲过去。','长江把天门山从中间劈开，碧水向东流到这里打了个旋。两岸的青山面对面立着，一片白帆从太阳那边驶过来。'],
  yinhu:['他在西湖上游船，头一天还是大晴天，第二天就下起雨。','晴天的西湖水上闪着光，好看。下雨的时候山雾蒙蒙的，也好看。西湖不管晴天还是下雨，都漂亮。'],
  huichong:['寺庙里有个和尚画了一幅早春图，他看着画写了几句。','竹子外头开着两三枝桃花，江里的水变暖了，鸭子最先知道。地上长满蒌蒿，芦苇也冒出短短的芽。'],
  xilin:['他游庐山，从各个方向看了这座山。','从正面看是连绵的山岭，从侧面看成了高高的山峰。远近高低，样子都不一样。人在山里，就看不全这座山。'],
  bee:['春天到处是花，他看着蜜蜂忙来忙去，想了很久。','蜜蜂不管是平地上还是山顶上，有花的地方它都去。采了好多好多花粉酿成蜜，忙来忙到底是给谁甜呢？'],
  xiaoer:['他路过一片水边，看到一个小孩在那儿学钓鱼。','头发乱乱的小孩蹲在水边学钓鱼，侧着身子坐在青苔上，草挡住半边身体。有路人问路，他远远地摆手，怕一说话把鱼吓跑。'],
  yuanri:['过年的时候，他在南京城里看到家家都在放爆竹换春联。','噼里啪啦的爆竹声里，旧的一年过去了。春风暖暖的，大家喝着屠苏酒。太阳升起来照在每家每户门上，人们取下旧的桃符，换上新的。'],
  chile:['从前住在阴山脚下的人们放牧牛羊，一面放一面唱这首歌。','天空像一个大大的圆帐篷，把整片原野都罩住了。天蓝蓝的，原野大得望不到边。风一吹，草低下头，就露出草里的牛和羊。'],
  jiangpan:['春天他去黄四娘家玩，她家小路两边全都是花。','小路上两边开满了花，千朵万朵把花枝都压弯了。蝴蝶在花上飞来飞去舍不得走，小黄莺也唱得特别快活。'],
  yesu:['他晚上住在山顶上的寺庙里，楼很高。','这座楼高得好像有一百尺，抬起头来，伸手就能碰到星星。他说话不敢大声，怕吵到住在天上的小人。'],
  suojian:['他出门的时候，正看到一个骑在牛背上的小孩。','小孩骑在黄牛背上，唱歌的声音把树林都震动了。他忽然不唱了，闭着嘴站住不动，原来是想去捉树上叫的蝉。'],
  cao:['他年轻时候练习写诗，写了一大片烧过的草地。','原野上的草很密，每年绿一次，也黄一次。野火烧得光光的，可春风吹过，新芽又钻出来，一下又是一大片。'],
  huixiang:['他很年轻就离开家到外地去，过了很多年才回村子。','年轻时候离开家，回来年纪已经大了，家乡话还没变。村里的小孩都不认识他，笑着问这位老人家是从哪儿来的。'],
  qingming:['清明那天他在赶路，天上下起细细的雨。','清明这天在下小雨，路上的行人有的想家，有的累了。他问哪儿能找到落脚的小店，放牛的小孩远远一指，前面杏花盛开的村子就是。'],
  mujiang:['秋天的傍晚，他在江边看太阳落下去。','快落的太阳照在水面上，一道红红的光铺过去。江水一半是绿的，一半是红的。露水像小珍珠，月亮像一张弯弓。'],
  dongting:['秋天晚上，他路过洞庭湖，月亮正好挂在天上。','月光和湖水连在一起，湖上没有风，平得像一面还没擦过的镜子。远远望去君山又青又绿，像大白银盘里放着一颗小田螺。'],
  zhouye:['他晚上坐船走在河上，天很黑，只有前面一盏渔灯。','漆黑的夜里，船上只有一盏灯，光像一颗小萤火虫。风轻轻吹起小波浪，那点光碎开，满河都像星星。'],
  zhulig:['他晚上坐在一片深深的竹林里，弹琴，唱歌。','他一个人坐在静静的竹林里，弹了一会儿琴，又拉长声音唱了一会儿。林子里没有人知道他，只有一轮月亮照过来。'],
  chiri:['春天太阳晒得人暖暖的，他在江边随便走走。','春天的太阳照着山河，真漂亮。风里带着青草和花的香味。燕子衔着湿湿的泥飞来飞去筑窝，沙子被晒暖了，鸳鸯睡在上面。'],
  farming:['他看到秋天粮食堆满仓，可种地的人日子还是很苦。','春天种下一粒种子，秋天收好几千颗粮食。天底下没有一块空着的田，可种粮食的人日子还是很紧，一粒米来得多不容易。'],
  ci_yjn:['他在杭州和苏州当官的时候，住了好几年，江南他来过很多次。','太阳出来，江边的花比火还红；春天来了，江水绿得像染过一样。他后来常常想：那样的地方，怎么能不让人惦记呢？'],
  ci_yug:['他坐船在水上，看到有渔翁在斜风细雨里钓鱼，不想回家。','西塞山前面白鹭在飞，桃花落在水上，水流湍湍，鳜鱼正肥。老爷爷戴着青斗笠，披着绿蓑衣，小小雨里钓鱼，不用急着回家。'],
  ci_cunju:['他住在农村，看到一家五口在茅草屋旁边各忙各的。','低小的茅草屋旁边有条小溪，溪边长满青草。屋里两位白发的老爷爷老奶奶在说话。大孩子在溪东锄豆，最小的趴在溪头剥莲蓬。'],
  ci_rumeng:['她嫁到李家没多久，一夜急风小雨以后，早上起来问身边的人。','昨晚雨下得不多，风却很急。她睡了很久，酒还没全醒。她问窗外海棠怎么样了，丫鬟说还是那样。她说：绿叶多了，红花少了。'],
  ci_xijiangyue:['夏天的晚上，他从稻子地中间的小路上走过回家。','月亮出来，把枝上的鹊儿惊飞了。半夜里蝉在叫，稻花的香里传来一片青蛙的叫声。天边挂着七八颗星，山前落了两三点小雨。'],
  ci_huanxisha:['他在春天的花园里坐着，喝一小杯酒，唱一支新词。','唱一支新词，喝一小杯酒，亭子还是原来的亭子。太阳落下去什么时候再回来？花儿落了，小燕子又飞回来，像去年那只。'],
  ci_linjiangxian:['他后来住在云南的深山里，写了一首讲长江的歌。','长江的水滚滚向东流，浪花把英雄都冲走了。青山还是那座青山，太阳一天一天落下去，天还是红的。'],
  ci_shuidiao:['中秋节的晚上，他在外面和朋友喝酒，一直喝到月亮升起来。','月亮什么时候就挂在那儿啦？他端起酒杯问天。月亮有时圆有时缺。只希望想念的人都好好的，隔着再远看的也是同一个月亮。'],
  ci_yongmei:['冬末春初下过大雪，他看到山崖边的梅花开了。','山崖上结了厚冰，梅花开在冰旁边。它不跟别的花比谁先开，只报一声春天到了。等满山的花都开了，它在花丛里笑着。'],
  ci_xingxiangzi:['他春天经过一个村子，树多、水多、花也多。','树围着村子，水涨满了池塘。桃花红，李花白，油菜花黄。远远一圈围墙，隐隐几间小草房。黄莺叫，燕子飞，蝴蝶在花里忙着。'],
  ci_qingpine2:['春天过去了，他到处找春天，没找到。','春天到哪儿去啦？静悄悄的，连脚印都没有。要是有人知道，把它叫回来一起住就好了。没人知道，只有小黄莺在叫，谁也听不懂。'],
  ci_changxiangsi:['他跟着皇帝出京城，走了很多天，晚上宿在帐篷里。','翻过一座座山，涉过一条条水，队伍往山海关那边去。夜里成千上万顶帐篷都点着灯。风一阵，雪一阵，吵得人睡不着。'],
  ci_lanmei:['他去蕲水找朋友，回来路上经过一座寺，寺门前的溪水居然是往西流的。','山脚下兰草的芽短短的，浸在溪水里。松林间的沙路干干净净，一点泥也没有。门前的流水还能往西走呢。']
};
// 每条朗读音频的时长（毫秒，按 24kbps 体积反推）：某些 WebView 不派 ended 事件，靠它接下一句
const PD = {goose:[3220,2690,2380,2310,2290],moon:[3220,2290,2290,2190,2290],farm:[2910,2240,2380,2360,2310],spring:[3320,2330,2290,2240,2290],village:[3580,2210,2310,2290,2190],jiangnan:[3130,2410,2410,2290,2210,2290,2290,2240],painting:[2810,2290,2260,2210,2190],tower:[3700,2240,2360,2240,2240],pool:[3250,2290,2310,2290,2260],plum:[3270,2260,2310,2290,2210],rooster:[3050,2600,2770,2690,2670],cottage:[3050,2810,2740,2740,2740],jiangxue:[3290,2450,2210,2210,2310],luzhai:[3030,2240,2170,2360,2360],xiangsi:[3130,2360,2330,2430,2310],xunyin:[3700,2380,2290,2290,2240],jueju:[3030,2650,2690,2910,2650],waterfall:[3610,2790,2810,2810,2740],baidi:[3610,2670,2740,2550,2790],willow:[3270,2600,2810,2770,2740],xiaochi:[3270,2810,2810,2810,2690],shanxing:[3010,2860,2650,2810,2740],wind:[2840,2240,2190,2360,2410],wanglun:[3200,2770,2740,2930,2670],youzi:[3220,2310,2310,2310,2240,2380,2260],langyue:[3410,2210,2290,2260,2290],leyoub:[3700,2290,2310,2240,2290],jingting:[3680,2260,2240,2240,2190],niaomin:[3250,2330,2360,2290,2410],fengqiao:[3560,2740,2770,2790,2890],tianmen:[3490,2810,2790,2810,2690],yinhu:[4250,2840,2840,2740,2810],huichong:[4060,2740,2890,2690,2810],xilin:[3510,2810,2600,2650,2740],bee:[2910,2600,2740,2690,2860],xiaoer:[3680,2840,2860,2670,2500],yuanri:[3270,2810,2840,2770,2910],chile:[3440,1780,1830,2090,2090,1830,1760,2810],jiangpan:[4010,2770,2690,2740,2810],yesu:[3460,2290,2450,2170,2290],suojian:[3130,2240,2260,2190,2240],cao:[3030,2260,2260,2240,2310],huixiang:[3730,2720,2790,2840,2790],qingming:[2910,2740,2720,2670,2770],mujiang:[3460,2670,2810,2650,2720],dongting:[3490,2810,2810,2860,2620],zhouye:[3990,2190,2170,2290,2360],zhulig:[3200,2290,2380,2310,2210],chiri:[3750,2310,2330,2290,2380],farming:[2910,2240,2360,2360,2290],ci_yjn:[3460,3290,4780,2090],ci_yug:[3490,4900,2840,2720],ci_cunju:[4370,3580,4160,3920,4110],ci_rumeng:[5190,4330,3970,4710],ci_xijiangyue:[5310,4280,4330,4130,4470],ci_huanxisha:[5170,4710,2690,4850,2840],ci_linjiangxian:[5360,4570,2840,3800],ci_shuidiao:[5090,4230,4110,4210,3680],ci_yongmei:[4450,3700,4060,3530,4130],ci_xingxiangzi:[4520,3410,3850,3390,3820],ci_qingpine2:[4850,4060,4370,4780,4130],ci_changxiangsi:[4850,4830,2290,4780,2240],ci_lanmei:[5360,4850,2860,5170,2840]};
const Poem = {id:null, playing:false, seq:0, filter:'all'};
function poemPool(){
  const base = Poem.filter==='ci' ? POEMS.filter(p=>p.kind==='ci') : Poem.filter==='shi' ? POEMS.filter(p=>p.kind!=='ci') : POEMS;
  return ageList(base,'poem');
}
function renderPoemList(){
  go('poem');
  $('#wrap-poem').classList.remove('is-quiz');
  $('#wrap-poem').classList.add('is-list');
  const list = poemPool();
  const chip=(k,t,n)=>'<button class="kind-btn'+(Poem.filter===k?' on':'')+'" type="button" data-kind="'+k+'">'+t+' '+n+'</button>';
  $('#wrap-poem').innerHTML = '<div class="sticker-head">'+icon('book',22)+'点一首古诗词，先听一听'+randBtn('poem')+'</div>'+
    '<div class="kind-row">'+chip('all','全部',ageList(POEMS,'poem').length)+
      chip('shi','诗',ageList(POEMS.filter(p=>p.kind!=='ci'),'poem').length)+
      chip('ci','词',ageList(POEMS.filter(p=>p.kind==='ci'),'poem').length)+'</div>'+
    '<div class="chart-empty">'+ageNote(list.length)+'</div>'+
    todayBox('poem', list, '--sky', '听')+
    list.map(p=>'<button class="learn-card" type="button" data-poem="'+p.id+'" style="--c:var(--sky);--cd:var(--sky-d)">'+
      (S.learned.poem.includes(p.id)?'<span class="learn-badge">已学</span>':'')+
      '<span class="lc-art">'+ART[p.cover]()+'</span><span class="lc-txt"><b>'+esc(p.title)+(p.kind==='ci'?'<span class="poem-tag">词</span>':'')+'</b><i>'+esc(p.author)+' · 听一遍 + 讲背景'+(isHard('poem',p.id)?' · 进阶':'')+'</i></span>'+
      '<span class="lc-go">'+icon('replay',20)+'</span></button>').join('');
  $('#wrap-poem').onclick = e=>{
    const rb = e.target.closest('[data-rand]');
    if(rb){ AudioFX.click(); openRandom('poem'); return; }
    const c = e.target.closest('[data-kind]');
    if(c){ Poem.filter=c.dataset.kind; AudioFX.click(); renderPoemList(); return; }
    const b = e.target.closest('[data-poem]');
    if(b){ AudioFX.click(); openPoem(b.dataset.poem); }
  };
  speak(nm('{n}，点一首诗。'));
}
function openPoem(id){ Poem.id=id; Poem.playing=false; Poem.seq++; $('#wrap-poem').classList.remove('is-list','is-quiz'); renderPoem(); }
function highlightPoem(i){
  document.querySelectorAll('#wrap-poem .poem-line').forEach((el,j)=>{
    el.classList.toggle('on', j===i);
    el.classList.toggle('done', j<i);
  });
}
// 念题目和作者：诗名里的（节选）不念，词牌和题目中间断一下
function poemIntro(p){
  return p.title.replace(/[（(][^）)]*[)）]/g,'').replace(/·/g,'，')+'，'+p.author.replace(/ · /,'，')+'。';
}
// 合成语音每条后面都拖了约半秒静音，按整条时长接下一句就会显得很空；估掉尾巴再留半口气
function dur(id,i){
  const a = PD[id], t = a && a[i] ? a[i] : 0;
  return t ? Math.max(Math.round(t*0.6), t-520) : 0;
}
function renderPoem(){
  const p = POEMS.find(x=>x.id===Poem.id);
  const tk = POEM_TALK[p.id];
  const wrap = $('#wrap-poem');
  wrap.innerHTML =
    '<div class="read-scene">'+p.scene+'</div>'+
    '<div class="read-title">'+esc(p.title)+(p.kind==='ci'?'<span class="poem-tag">词</span>':'')+'</div><div class="read-author">'+esc(p.author)+'</div>'+
    '<div class="poem-lines">'+p.lines.map((ln,i)=>'<button class="poem-line" type="button" data-pline="'+i+'">'+esc(ln)+'</button>').join('')+'</div>'+
    '<div class="read-btns">'+
      '<button class="m-btn" type="button" data-action="p-read" style="--c:var(--sunny);--cd:var(--sunny-d)">'+icon('soundOn',20)+'听一遍</button>'+
      (tk?'<button class="m-btn" type="button" data-action="p-talk" style="--c:var(--sky);--cd:var(--sky-d)">'+icon('talk',20)+'讲讲</button>':'')+
      '<button class="m-btn" type="button" data-action="p-quiz" style="--c:var(--grass);--cd:var(--grass-d)">'+icon('star',20)+'考考我</button>'+
      '<button class="m-btn" type="button" data-action="p-list" style="--c:var(--sand);--cd:#D9C9AE">'+icon('book',20)+'换一首</button>'+
    '</div>'+
    (tk?'<div class="poem-talk" id="poemTalk" hidden><h4>为什么写</h4><p>'+esc(tk[0])+'</p><h4>说的是啥</h4><p>'+esc(tk[1])+'</p></div>':'');
  const stopAll=()=>{ Poem.seq++; Poem.playing=false; clearTimers(); };
  wrap.onclick = e=>{
    const line = e.target.closest('[data-pline]');
    if(line){ AudioFX.click(); stopAll(); const i=+line.dataset.pline; highlightPoem(i); speak(p.lines[i], 'p_'+p.id+'_'+(i+1)); return; }
    const a = e.target.closest('[data-action]');
    if(!a) return;
    AudioFX.click();
    if(a.dataset.action==='p-list'){ stopAll(); renderPoemList(); }
    if(a.dataset.action==='p-quiz'){ stopAll(); showQuiz(wrap, p.quiz, ()=>{ markLearned('poem',Poem.id); completeGame('poem', Poem.id); }); }
    if(a.dataset.action==='p-talk'){
      const panel = $('#poemTalk');
      if(!panel) return;
      const open = panel.hidden;
      panel.hidden = !open;
      if(open){ stopAll(); highlightPoem(-1); speak(tk[0]+' '+tk[1], 'x_'+p.id); later(()=>panel.scrollIntoView({block:'nearest', behavior:'smooth'}), 80); }
      return;
    }
    if(a.dataset.action==='p-read'){
      if(Poem.playing) return;
      Poem.playing=true;
      const seq = ++Poem.seq;
      // 句间只留半口气：音频放完再等一下，比按字数估更准也不会拖
      const gap = S.age==='small' ? 560 : 400;
      const step=i=>{
        if(seq!==Poem.seq) return;
        if(i>p.lines.length){ Poem.playing=false; highlightPoem(p.lines.length); return; }
        if(i===0){
          highlightPoem(-1);
          speakThen(poemIntro(p), 'p_'+p.id+'_0', ()=>later(()=>step(1), gap), dur(p.id,0));
          return;
        }
        highlightPoem(i-1);
        speakThen(p.lines[i-1], 'p_'+p.id+'_'+i, ()=>later(()=>step(i+1), gap), dur(p.id,i));
      };
      step(0);
    }
  };
  speak(poemIntro(p), 'p_'+p.id+'_0');
}
