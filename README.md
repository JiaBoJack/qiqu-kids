# 奇趣乐园 · 2-5 岁启蒙

给自家孩子用的离线启蒙小应用：网页内容层 + 安卓 WebView 壳。零外部依赖、零网络请求，内容全在代码里。

## 支持的最低版本

代码不经构建器、原样上机，CI 又用最新 Chrome，所以「新写法」只会在用户手机上坏——门槛得自己守：
**Chrome / Android WebView 85、Safari / iOS 14.1**（2026-12-09 定）。真正的硬门槛来自 CSS 而不是 JS 语法：
全站 195 处 flex `gap` 要 Chrome 84 / Safari 14.1 才生效，少它一整个界面的间距就塌了。写新代码前先跑
`node tools/_baseline-check.mjs`（CI 强制门，纯静态不起浏览器），越界会指名到文件行号并说明该版本谁支持。
`?.` 和 `??` 落在基线以内，不算越界；`100dvh` 这类要 Chrome 108 / Safari 15.4 的单位必须逐条带 `vh` 兜底，门也会查。

## 内容

- 认知小游戏 16 个：动物、颜色、数字、形状、找规律、比一比、分一分、算一算、找影子、看仔细、排排队、听指令、喂一喂、拼一拼、记忆翻牌、音乐琴键
- 听读学堂：64 个故事（小月龄短故事 6 页，其余 8 页；另有白雪公主、灰姑娘、小红帽、阿里巴巴 4 篇 10 段长篇）、117 首公版诗词（89 首诗 + 28 首词）、48 首童谣
- 汉字岛：54 个象形字（图片 → 古字形 → 今字，每字一道选择测）
- 电子琴（48 首）、星星小铺（主题 / 相框 / 装扮 / 花纹四类，19 件收费商品全买 2100 颗星）、成就徽章、家长中心（时长限制 / 使用统计 / 屏幕方向）

四个列表（故事屋 / 诗词堂 / 儿歌园 / 汉字岛）顶上都有「随机」按钮，点一下直接随机开一个，不用一个个找。
列表最上面还有一条「今天听这 3 个，明天换一批」：第一次打开时按日期从没听过的那批里挑三个，**当天锁死**（记在 `S.today.picks`，跨天 `freshToday()` 自动清空），不然每听完一个就当场被下一个顶替，看着永远是三个没听过的。「听过」= 整篇/整首念完就算（`markLearned`），答对题才给星星，两件事分开。
星星的三条来路与一天的上限（`js/core.js` 的 `DAILY_STAR_CAP`）：答对一题 +1、完成一局 +3（当天第 3 局达成每日目标给 5，不是 3+5）、换一条没听过的内容 +3，同一天重复玩同一个只 +1。实测全玩一遍约 143 颗/天、光把 48 首儿歌点一遍就 146 颗，所以定死**一天最多攒 60 颗**：默认 15 分钟限额下一天顶多玩 6 个游戏（≈54 颗），正常玩碰不到顶，只有放宽限时或靠刷才撞到。到顶后照旧庆祝、照旧给贴纸，只是不再涨星，跨天自动归零；家长中心的「今日攒星 x/60」进度条和小铺页脚都写着这个数。`node tools/_star-cap-check.mjs`（16 项，CI 强制门）盯着「撞顶后账、面板文案、语音、跨天重置」都跟着实际到账数走。
语音里会叫孩子名字，默认「柠檬」，家长中心第一项就能改（只存本机，最多 6 个字）；改名后小熊打招呼、选内容、答对夸奖、到点提醒、完成庆祝都会换成新名字。
「第一天上幼儿园」这篇已经删掉了——孩子正在适应幼儿园，不需要一个故事提醒她门口有好多小朋友在哭；同理，以后凡是会把她往「上学可怕」上带的剧情都不加。
内容按年龄分了层：2-3 岁只列简单的那部分（故事 40 / 诗词 60 / 儿歌 37 / 字 15），4-5 岁全列，进阶的会标出「进阶」或小圆点；「全学完」那几枚封顶徽章按**当前年龄档能看到的全部**算，切换年龄不会让已经拿到的徽章失效。
成就徽章 22 枚，每类「全学完」的封顶章前面都配一枚半路就够得着的里程碑章（读完 10 个故事、学完 10 首诗词、唱完 10 首儿歌、认识 20 个字、累计 300 颗星、连玩 21 天、8 项已掌握、集齐 8 个主题）。这么配是因为内容涨到 64 故事 / 117 诗 / 48 儿歌之后，只有封顶章的话孩子一年都点不亮一枚，中途没有反馈。`node tools/_ach-check.mjs` 就是盯这件事的：A3 把存档灌成「内容全学完 + 全部已掌握 + 星星贴纸主题相框装扮花纹连玩拉满」，此时每一枚都必须点亮，点不亮的直接点名（把某个门槛改成 9999 就会红）；A2 管另一头——刚开机一枚都不许白送；A5 数徽章墙的格子、看滚到底最后一行还在不在。截图验收用 `node tools/_shot-ach.mjs`（中途进度和全点亮两种状态，竖屏顶/底 + 横屏顶/底）。
诗词堂一进去就自己开念，不用孩子先去按：先报「题目 + 朝代 + 作者」，再一句一句念下去。副行是「赏析」（把写作背景、诗句意思写出来念给孩子听；原来那两个字叫「讲讲」，太口语，中间还叫过「诗意」）、「考考我」、「换一首」。列表顶上可以按「全部 / 诗 / 词」筛选。原来主按钮叫「跟读」，但不要求孩子跟着念了，就改成「听一遍」，念完最后一句也不再夸「读得真好」。念完最后一句会把最后一行留亮、说一句「听完了，点考考我，也可以再听一遍」，不会把整屏念成灰的；念到一半点某句就从那句重念，按钮跟着变回「继续」，断点也记到那一句。
句间的空白这轮是量出来的，不再是猜的：`node tools/audio-silence.mjs` 起一个 headless Chrome，用 WebAudio 把 1310 条音频全解成 PCM 找最后一次有声音的位置——诗词那条声音尾巴静音 0.63~0.69s、故事那条 0.90~0.98s，开头还各有约 0.2s，而 `PD` 按体积反推每条还多算 127ms。以前只扣掉 520ms、接力又多等 180ms，于是《静夜思》第一句到第二句孩子听到的是 **810ms** 空白，故事两段之间更接近 1.8 秒（人声之间一片死寂，宝宝以为念完了）。现在统一由 `js/sound.js` 的 `sayCut` 在接力时刻里刨掉头尾静音（扣的数按最短的几条取，宁可多空一点也不削尾字），音频元数据一到就以它为准，**代码里写的间隔约等于孩子真正听到的空白**（实测会比写下的数多约 85ms，是头尾静音没扣满的那点余量）。有了这个基准，句间就能按诗词本身的节奏填：上句逗号后 430、联末句号问号后 670、报完题目 600，2-3 岁每处再 +90，故事段间 450——探针量到的落点是 **515 / 755 / 685** 和 605ms。这组数是被两头挤出来的：810ms 被嫌「等得以为念完了」，250/430 那版又被嫌「像赶时间」，一联之内的两句接得紧、联与联之间才真正换气，才是大人念诗的样子。要再调就直接改 `js/poem.js` 里 `gapOf` 的两个数，改完跑 `node tools/_edge.mjs poem-gap` 看落点。
诗词页有「跟我读」：**要家长先在家长中心勾上「允许宝宝跟读打分」才会出现**，默认关，不勾就完全听不到麦克风。点开后每念完一句就停下来等孩子读，读完给 1–3 颗星。**星级是节奏分，不是发音分**——离线没有语音识别，只量「开口了没有、读的长度和原句差多少」，界面上也这么写。麦克风只在本机开，声音不进数组、不落盘、不上传，退出/锁屏/休息屏都会把轨道关掉（`js/sound.js` 的 `hush` 兜底）；安卓壳加了 `RECORD_AUDIO` 声明和 `WebChromeClient.onPermissionRequest`，PWA 用浏览器自己的麦克风授权。回归探针 `node tools/_repeat-check.mjs` 用桩麦克风跑四句，验「没勾时按钮不出现、勾上才出现、等都等到了、星级都给了、走完不卡、退出松麦克风」。
故事和诗词都会记「听到哪」：中途退出、甚至关掉页面再回来，首页顶上会出现「接着听《…》」，点一下直接回到那一页 / 那一句；诗词按暂停后再按大按钮也是「继续」，从当前句往下念，念完才变「再听一遍」——以前暂停再按会从报题目重头来。进度只在正文开始之后才记（报题目那一步不算），整篇念完或内容不在当前年龄档里就不再显示；从第一段 / 第一句重新打开、点重听或点第一段时，旧断点会当场清掉，首页不会再把「接着听」指回一篇已经从头开始的内容。启动和导入存档时会把「已学」里删掉的内容与重复 id 清掉再算成就（否则删一个故事，读过 9 个也能点亮「读完 10 个」）；汉字岛的分母只数当前年龄档，家长页新增一行「今日完成」，只列当天真正听完的听读内容。探针 `node tools/_continue-check.mjs` 的 C1–C11 覆盖这些路径（暂停继续、念完重来、首页按钮、跨会话、删内容、故事续页、汉字分母、已学清理、学完清进度、旧按钮不乱跳、坏 picks 归一）。
听读四页都是一个主按钮单独占一行、其余退成下面一行小按钮：主按钮 290x66（横屏 240x55），还会轻轻上下招一下，一眼就知道按哪个往下走——原来几个按钮一样大挤在一排，宝宝按不准。故事屋把整篇一次摊开在屏幕上，一进去就从第一段一路念到最后一句，一段都不用点：念到哪段哪段变黄、读过的淡下去，插图跟着换成那一段的画面，段落高出屏幕会自动滚到正在念的那段；想重听哪段就点那段（点完链条停在那儿，再按主按钮从这段接着往下念），所以主按钮只剩「暂停 / 继续」，整篇念完才变成「答题啦」并说一句「听完了，点答题啦」，旁边两个小按钮是「从头听」和「换故事」。诗词堂同样一进去就念，大按钮也是「暂停 / 听一遍」。儿歌园主按钮是「播放跟唱」和「听演唱」，两种声音能直接互相切换——切之前先把上一个停掉，儿歌一进详情就报的题目也不会和伴奏叠在一起；左上角返回会先回儿歌列表并顺手停歌，不会一边退一边还在唱。汉字岛的主按钮还是「变一变」。
四个详情页的左上角返回不再一律回首页：在故事 / 诗词 / 儿歌 / 汉字详情里先回各自的列表（图标是箭头），在列表里才回首页（图标是房子），安卓系统返回键走同一套；从详情回列表时也会顺手把正在念/正在唱的声音停掉。故事段落改成了真正的按钮，点得到、读屏也能逐段聚焦。
按钮变高就把歌词顶出屏幕，所以歌词/诗句那一块改成能被压小并自己滚（横屏限高 112px），念到哪一行还会自动滚到眼前（`highlightPoem` 里 `scrollIntoView`）；这样四页在主屏（横屏）和竖屏上按钮都完整在屏幕里。顺带修了个老问题：`.game-wrap{flex:1}` 把内容钉死在一屏高，超出的部分既看不见也滚不到（诗词堂「赏析」面板那句 `scrollIntoView` 一直滚不动就是这个原因），横屏现在允许整页滚动兜底。
音乐琴键的 48 首歌不是另写的谱，是运行时从 `RHYMES` 的旋律里取的（低八度的 sol la si 折上来，取前两句约 20 个音，短歌排前面），所以儿歌园加一首歌，琴键这里自动多一首——这也是 `js/rhyme.js` 必须排在 `js/games.js` 前面的原因。「自动弹」把整首放一遍、亮哪个键就是哪个音，孩子一按琴键就让位给他；该按的那根键整块翻白、其余压暗（原来只有一圈半透明黄边，八根键挤在一起分不出来）。

横屏是单独排过的一套装（首页五列、游戏区按屏高压尺寸），不是竖屏硬转过来。
每个游戏答对后都要讲一句"为什么对"（动物的习性、颜色对应什么东西、形状几个角、规律是哪一组在重复、两边各是多少），不只是夸一句就下一题。
颜色派对的题面只报「×色的气球」，不再把那只气球提前画出来——画出来等于把答案摆在眼前，孩子不看颜色只听声音才选得对；选项仍是几只不同颜色的气球。
答对的声音分三层，同一层用同一个声音：单题答对是同一段上行四音（`AudioFX.success`），分步任务每走对一步是轻点一下（`pop`），整局完成才放长一点的庆祝音（`fanfare`）。动物叫声已经换成 Wikimedia Commons 上的**真实录音**（`audio/z_<动物>.mp3`，见下面「声音来源」）：动物乐园本来就要听叫声找动物；喂一喂有该动物录音就放一声再夸，小鱼这类没有录音的退回统一成功音，不再用合成仿叫。
家长中心「屏幕方向」有四个选择：固定横屏 / 固定竖屏 / 自动·默认横屏 / 自动·默认竖屏。
休息屏上「家长解锁」解完闸门后回到宝宝刚才那一页，而且**那一屏要真的能接着玩**：`showRest` 里的 `clearTimers()` 会把「下一题 / 下一段 / 那两张牌翻回去」的定时器全掐掉，可 `Round.locked`、`Memory.lock`、`Feed.locked`、`Puzzle.locked`、`Hanzi.playing` 这些中间标记留在原地，于是解锁后满屏按钮按什么都没反应（娃只会以为程序坏了）。`resumeAfterRest`（`js/meta.js`）按屏型把断掉那一步补完：答题游戏出下一题、翻牌把那张不匹配的扣回去（正好配对就连上并补星星）、喂一喂/拼一拼进下一轮、故事屋从当前段继续念、**诗词堂从被掐断那一句接着念**（`Poem.at` 记着断在第几行，`poemRead(p, from)` 支持中途起步）、答题界面靠 `quizPending` 补上答对后的那一步；庆祝屏正开着时到点就先收起来，解锁再放回去，星星不会重复发。顺带把静音态也理顺：休息时 `stopRhyme()`、`Hanzi.playing=false`、`stopAuto()`，免得回来时按钮还显示着「暂停」但其实没在放。只加 5 分钟时间，不再把人甩进家长中心——真想改设置，休息屏下面还有一个虚线小按钮「解锁后进家长中心」，走同一道乘法题；从家长中心退回乐园时如果今天已经到点，也会补 5 分钟，不会一出门就锁屏（探针 `node tools/_rest-parent.mjs`）。探针 `node tools/_edge.mjs rest-resume` 把 7 条路径（答题/翻牌/喂一喂/故事/诗词/答题/庆祝屏）各演一遍。
汉字岛的古文字全部照现代字的笔画骨架重画（日、井、米、中、目、雨一眼能看出和今字同一副架子），画不像的花换成了米、井、中、舟、大、小；「变一变」不再三格来回跳，而是古文字飘进最后一格，慢慢化成现在的字。
第二批补了 7 个动物字：马、虎、象、鹿、燕、龟、鼠（`node tools/_hanzi-sheet.mjs 马,虎,象,鹿,燕,龟,鼠` 出「图画 / 古文字 / 今字」三栏对照图，人眼验收过；象的图画是新画的 `ART.elephant`，其余全用现成的动物图）。这 7 个都进了 `HARD.hanzi`，所以 2-3 岁那一档还是 15 个字，没被撑大。
第三批又补 6 个：犬、豕、戈、鼎、弓、羽。前两个用现成的 `ART.dog`/`ART.pig`，后四个的图画是新画的 `ART.ge`（戈：横刃长柄，和已有的 `ART.sword` 剑不是一样东西）、`ART.ding`（鼎：两耳一沿三足）、`ART.bow`（弓配箭）、`ART.feather`（一对羽毛，正好对上「羽」的左右两半）。古字形同样照今字骨架画（鼎的两耳三足、羽的左右两片一眼能认）。**id 撞过两次车**：羽写成 `yu` 时和鱼撞、豕写成 `shi` 时和石撞——列表里出现两个同 id 的格子，`markLearned` 与答题记账都会串字，所以 `node tools/_hz-new.mjs` 加了 T0 一条：全表 id、字面不许重复，`art` 键必须是真画得出来的函数，新字必须已登记进 `HARD.hanzi`（证伪过：把羽的 id 改回 `yu`，T0 立刻喊「重复id=yu」、T1 喊「新字都在大档=false」）。跑别的批次就传参：`node tools/_hz-new.mjs ma,hu,xiang`。
`ART.glyph()` 找不到字时会退回「日」的古文字——孩子看到的就是一个跟这个字毫无关系的图案，而且一声不响。现在 `node tools/_hz-new.mjs` 会把 48 个字的古文字序列化后互相比对，撞车的当场报出来（证伪过两次：删掉「龟」的骨架喊「日=龟」，删掉「鼎」的骨架喊「日=鼎」）；这个判据已写进考卷（`_selfcheck` 的 `hz-new` 项）。
新加第 16 个小游戏「算一算」：画面摆实物（苹果/小鱼/小鸭/胡萝卜/气球/星星/小鸟/蝴蝶，全用现成图），宝宝档只算合起来且和不超过 3，大档 lv0 到 5、练到第二档才掺减法（最多到 8），选项是「数字 + 骰子点阵」，还不会认字的孩子靠数点也能选。减法那几颗画成灰的再**斜着划一道红杠**——只变淡孩子读不懂「变淡=拿走」，这条是看图验收时改的。`node tools/_math-check.mjs` 十项判据里最要紧的是 M1/M2：不信 `Round.data` 自己写的数，而是**从画面上真正摆了几个格子反推答案**，跟唯一正确项对一遍；M3 把五档各 40 局的最大答案打出来。这一轮就是它抓到一个真 bug：`make()` 的返回对象漏了 `tell`，答对时 `sayMs(undefined)` 抛异常，星星照发、题却永远不换——**点击回调里的未捕获异常不会冒进探针的 try**，所以 M0 那条单独接 `window.onerror` 计数（证伪过：把 `tell` 删掉，M0 立刻喊 4 条 `reading 'length' @384:45`、M4 换题等了=-1ms、M6 完成数+0）。排版图用 `node tools/_shot-math.mjs`（宝宝档/加法/减法/横屏四张，同时把选项盒高、点阵尺寸、`scrollHeight` 一起打出来，量出「内容=内高」才算没裁字）。
安卓包里由原生锁方向（`AndroidApp.setOrient`），浏览器里只有装了 PWA 并全屏时才生效，否则交给系统。

## 目录

- `index.html` —— 只剩壳（页面骨架 + 按顺序引入下面的脚本）
- `css/app.css` —— 全部样式
- `js/*.js` —— 12 个模块，按原顺序用普通 `<script src>` 引入：`core`（存档/工具）、`art`（图形与场景）、`sound`（音效/语音）、`ui`（弹层/按钮）、`home`（首页与今日轮换）、`story`（故事屋 + 故事库）、`poem`（诗词堂 + 诗词库 + 讲解）、`rhyme`（儿歌园 + 曲库）、`hanzi`（汉字岛）、`games`（认知小游戏）、`meta`（星星小铺/成就/家长中心）、`app`（启动与路由）
- 不用 ES `module` 是故意的：`file://` 和安卓的 `file:///android_asset/` 会按跨域把模块脚本拦掉，普通脚本才加载得动。模块之间靠加载顺序共享顶层变量，所以顺序不能随便调
- `manifest.webmanifest`、`sw.js`、`icons/` —— PWA 安装与离线缓存
- `android/` —— 极薄 WebView 壳（Kotlin，无第三方依赖），构建时自动把 `index.html`/`css`/`js`/`audio`/`icons` 同步进 assets
- `tools/` —— 内容和音频的批处理脚本（见下面两节）
- `docs/` —— `云端交接.md`（当前状态 + 上云怎么跑）、`自愈体检提示词.md`（把"检查→修→再查"丢给 agent 的通用提示词）
- `audio/` —— 1296 条朗读音频（约 27MB）+ 14 条真实动物叫声，命名规则见 `audio/README.md`；缺哪个文件就退回系统语音 / 合成叫声

## 本地试玩

- 直接用浏览器打开 `index.html`（`file://` 下可玩，但 PWA / 离线缓存不生效）
- 或起个静态服务器：`npx serve .`（需要 Node）

## 部署（PWA）

1. GitHub 仓库 Settings → Pages → Source 选 `Deploy from a branch` → `main` / `(root)` → Save
2. 手机 Chrome 打开 `https://<用户名>.github.io/qiqu-kids/`
3. 菜单 → 添加到主屏幕 / 安装应用

只有 HTTPS（或 localhost）下才会注册 Service Worker、才能离线。

## 更新内容

版本号只写一处：`js/core.js`。`APP_VER` 是给人看的（家长屏最底下会显示「奇趣乐园 v0.1.47 · 离线内容 …」，
手机上装了哪个包一眼能认出来），`android/app/build.gradle.kts` 构建时去读它照抄成 `versionName`；
`APP_BUILD` 是只增不减的安装序号，照抄成 `versionCode`（现在是 `10407`，接在 1.0.41 的 `10401` 后面）。
**两个都要改**：只改 `APP_VER` 不丢人，但 `APP_BUILD` 忘了 +1 会装不上；反过来 `APP_BUILD` 改了、
`APP_VER` 没改，屏幕上就会写着旧版本。不能再用 `major*10000+minor*100+patch` 自动算：
`0.1.42` 只有 `142`，比线上 `1.0.41` 的 `10401` 小，安卓会 `INSTALL_FAILED_VERSION_DOWNGRADE` 拒绝覆盖安装。
发新版：`APP_VER` 按需 +1、`APP_BUILD` +1、`sw.js` 的 `CACHE` +1，提交推送；手机上打开两次即更新到新版。
**「打开两次即更新」只管代码和界面，不管音频**：`sw.js` 里音频单独用一个不跟版本号走的 `qiqu-audio-v1`
（顶一次 `CACHE` 就把 23.6MB 录音全删了重下），所以重录/覆盖过的那一条以前会永远停在老录音上。
现在命中缓存也会后台带条件头复核一次，重录过就在同一次使用里换成新的——**不需要顶 `qiqu-audio-v1`，也不要顶**
（顶号 = 用户听过的每一条都得重下）。这条由 `node tools/_sw-check.mjs` 钉着，见下。

## 一键体检（盖章）

`node tools/_selfcheck.mjs` 把下面这些散着的检查串成一趟（21 项），逐项判 PASS / FAIL / UNKNOWN / FLAKY / 存量，
**任一 FAIL 或 UNKNOWN 就以退出码 1 收尾**（0 才算合格）。完整输出每次都写进 `tools/_selfcheck-last.log`，
报告里给路径，人要能自己打开核对。

- 云端也跑：`.github/workflows/check.yml` 在每次 push / 开 PR 时，用 GitHub 的 Linux 机把**同一道门**跑一遍
  （Node 24 + 官方 Chrome deb + `fonts-noto-cjk`），完整日志传成 Artifact `selfcheck-log`。
  判据不写在流水线里，只写在脚本里：盖章门 21 项在 `_selfcheck.mjs` 的 `CHECKS`，另外十一道**强制门**各在自己的脚本里
  ——`_baseline-check`（兼容基线：越过 Chrome 85 / Safari 14.1 的语法与写法、`dvh` 漏 `vh` 兜底）、`_overlay-check`（弹窗主按钮可达）、`_save-roundtrip`（存档码导出→清空→导入逐项相等）、`_star-cap-check`（每日给星上限：撞顶后账、文案、语音、跨天都跟实际到账走）、`_clock-check`（时钟与计时：改系统时间不能白拿当日额度、卡顿不能少算时长、家长门冷却与两处语音限速不吃墙钟）、`_multitab-check`（多窗口同开：旧窗口落盘不能吞掉另一边的进度，跟上之后限额照旧拦人）、`_mic-check`（跟读麦克风：拿不到授权或采不到声音时当场退回「先用听的」，不能让孩子干等、也不能把设备的失灵判成她没读；打分按首末过线的跨度量时长）、`_contrast-check`（文字对比度 WCAG AA 4.5:1）、`_games-check`（题库：12 个出题函数 × 2 年龄 × 3 熟练度档共 2880 轮的唯一正确项/不平局/规律自洽/图文个数一致/泡泡不叠不被裁，剪影相似度表当场渲 17×17 复测，汉字近形字不许同框，内容分层表与 README 写给家长的 40/60/37/15 对齐）、`_audio-keys-check`（音频键对账与陈旧：键口径只许 `tools/audio-keys.mjs` 一份，浏览器侧/node 侧/磁盘三方对账到 0 差异 0 孤儿，1296 条有文案录音逐条比「录音当时 vs 屏幕上现在」，改一个字就得重录那条）、`_sw-check`（离线缓存与重录触达：起真 http 源 + 真 service worker + 同一个用户资料目录跑「隔天两个会话」，验重录过的那一条确实换成了新录音、没动过的走 304 不许被改、服务端不理条件头时立刻停手不许把 23.6MB 全库重下、断网后已缓存的照播、Range 五种形态切得对；CORE 那份 18 项手抄清单与 `index.html`/`manifest.webmanifest` 三方对账，漏登记、多登记、死条目、sw.js 语法错、activate 顺手删掉音频缓存，全部当场红）。
  顺带还跑 `_edge` `_walk` `_math-check` `_fit-check` `_art-bounds` `_continue-check` `_repeat-check`，只留日志不判定
- 脚本找浏览器统一按 `process.env.CHROME_BIN` → 常见安装位置逐个探 → PATH 里的 `chrome`。
  以前 112 个脚本写死 `C:/Program Files/Google/Chrome/Application/chrome.exe`，换台机器就全是 UNKNOWN
- 分组：`node tools/_selfcheck.mjs D` 只跑 D 组。**只跑部分分组一律不盖章、退出码 2**（"没查"不等于"查过没问题"），
  乱参数也是 2；出合格章只有全跑这一条路。
- 退出码为 0 但输出为空、或脚本自己崩了 → 判 UNKNOWN，不认它打印的"没问题"。
- 每条判据都要求样本数：`_float-check` 报"没有悬空"时若三个 js 里一个图形都没扫到，算 UNKNOWN 不算过。
- `--bump` 只许把存量数字往小写。变大了它拒绝写回并说明理由；基线里没有的新项它也不代手写（要人手写 `n` 和 `why`）。
- 规模守恒：`_audio-check` 报的 诗117/词28/讲解117/故事64/儿歌48/磁盘mp3≥1300 是硬下限（`_selfcheck.mjs` 的 `FLOOR`）。
  删条目能让好几项一起变绿，所以缩水直接算 FAIL。
- 两条内建扫描（不依赖外部脚本，判据就在 `_selfcheck.mjs` 里）：
  `js/*.js` 逐个 `node --check`（有语法错 = 那一整块在手机上根本不跑，只会让链路探针表现成"收到 0 句"这种查不出原因的 UNKNOWN）；
  图形左右出画布（画布尺寸现读 `js/art.js` 的 `sceneSVG` viewBox，`_float-check.mjs` 只管底边，左右过去没人查）。
- 脚本退出码 0 但自己在页面里抛错（`THROW` / `ReferenceError:`）→ 判 UNKNOWN，不认它后面打印的"没问题"。

`tools/_*.mjs` 这些老脚本本身只打印文本、不报错退出码，判定统一写在 `_selfcheck.mjs` 的 `CHECKS` 里——
**判据只这一处**，免得两边说不一致。**改判据（含阈值、白名单、`FLOOR`、`_selfcheck-baseline.json` 的 `n`）等于改考卷，
要先问过用户**；存量问题走棘轮：基线记着的数量持平不挡章，比基线多一个就红，改好了用 `--bump` 收紧。
2026-12-07 经用户同意改过一次 `poly-mp3`：从扫 `audio/README.md` 的屏幕原字，改成枚举真实念白键（含故事开场白）、扣掉 `tools/poly-fixed.json` 里已重录的 33 条，只数「还没重录」；基线写 0（证伪见 `docs/云端交接.md` §8）。

## 加内容

内容数组分散在三个文件里：`STORIES` 在 `js/story.js`，`POEMS` / `POEM_CI` / `POEM_TALK` 在 `js/poem.js`，`RHYMES` 在 `js/rhyme.js`；`HARD`（进阶名单）也在 `js/story.js`。

新增内容不直接手写这些数组，而是把片段写成 `tools/_new-poems.mjs` / `_new-stories.mjs` / `_new-rhymes.mjs`（只放纯数据：场景用 `{bg,items}`、选项用 `{art}`、音符用音名字符串），再跑：

```
node tools/merge-content.mjs --dry   # 先看会并几条、有没有非法值
node tools/merge-content.mjs         # 转成 js/ 里的字面量并写回
```

脚本会把片段统一转成 `sceneSVG(...)` / `opts:[...]` / `[N.C,1]` 的写法，顺带补 `POEM_TALK` 和 `HARD`；已经在数组里的 id 会跳过，重复跑是安全的。
`POEM_TALK` 两栏是「写作背景」和「诗句意思」，面板上会当成两个标题念给孩子听，所以第一栏只能讲人、处境、题名来历（谁、什么时候、为什么写），不能把诗句白话一遍再拆成两段——照抄诗意就等于同一句话念两遍。改完跑 `node tools/_talk.mjs`，它按二字组重复查两栏像不像，平均应在个位数百分比。
儿歌的音名只允许 `C D E F G A B C5 G3 A3 B3`，时值只用 `1 / 0.5 / 2 / 3`，图形键必须是 `ART` 里已有的键——不合规脚本会直接报错不写文件。
画面里摆的图形必须是正文点名的东西：诗里写莲花就不能用那朵通用 `flower`，写柳树就不能用圆树冠的 `tree`，正文里没出现的东西（比如《所见》天上那只鸟）不要留着凑景。
`sceneSVG(kind,[items])` 的 `kind` 决定地平线：`day` 地面在 y=122、`water` 水面 y=104、`field` y=104、`night` y=132，所以摆东西要按 `y + w` 落在这条线附近，别让它悬在天上；画面里自己摆了 `sun`/`moon` 的话背景那颗会自动去掉。
查一遍 `node tools/_scene-check.mjs`（正文实义名词 vs 画面键；标题/地名/比喻/词素不算，背景自带的日/月/星/水算已有），批量换键/补主体用 `node tools/_scene-fix.cjs`（先试运行看清单，再加 `--write`），拼长图验收用 `node tools/_scene-sheet.mjs`，故事拼图用 `N=页数 node tools/_story-sheet.mjs 故事id,故事id`，单看图形画风用 `node tools/_art-sheet.mjs`。换图形只动画面，不用重录音频。
构图是否落地用 `node tools/_float-check.mjs js/poem.js js/story.js js/rhyme.js` 查（底边悬在地平线上方 20px 以上、或超出画布 170 被裁掉的都会列出来）；批量往下挪到地平线用 `node tools/_ground-fix.cjs js/story.js`（同样先试运行），只改个别坐标用 `node tools/_line-fix.cjs tools/_fixN.json`——表里每条 `find` 必须恰好命中一次，命中数不对会打印出来不写入。
单个格子里的图形（`ART.*` 与 48 个古文字）会不会被 120 的画布裁掉，上面两条都管不着，用 `node tools/_art-bounds.mjs` 扫：它在浏览器里对每个形状取 `getBBox()` 再补上 `stroke-width/2`，出界、画空、墨迹离盒底太远（浮着）分开列。带名字跑（`node tools/_art-bounds.mjs lamp,shrimp`）会把这张图**每一笔**的盒子都打出来，直接指出是哪一笔越界，不用靠猜坐标。这轮照它修掉了 `lamp`（光晕底边到 128）、`shrimp`（触须伸到 128，而它是分一分的卡片）、`sword`（剑柄末珠 123）、`orchid`（兰叶左右都出界，而它是诗词题的一个选项）。
窄屏这一维以前没量过：`--window-size=420` 时 headless 仍按最小 500 宽排版，`.app` 又是 `max-width:430`，所以历次竖屏量的都是 430 的容器，而真机 WebView 常见 360-412。`node tools/_narrow.mjs [宽]` 把容器压到指定宽度后逐屏走一遍，报每屏「横向可滚多少 px」和越界元素（带类名、坐标、文字片段）；默认 360，25 个界面全零才算过。证伪它：把 `.ach-grid` 的 `minmax(0,1fr)` 改成 `minmax(150px,1fr)`，stickers 立刻报「多 138px」。
量矩形有两个坑，写探针时都要绕开：① `.screen.active` 带 `.45s` 入场动画（`from{transform:scale(.94) translateY(14px)}`），`go()` 之后马上量的矩形是缩放中的一帧，数字每次都不一样、还会凭空报出「出界」——量之前先 `scr.style.animation='none'`；② `getBoundingClientRect()` 是视口坐标，比容器内容高度必须先减容器顶边再加 `scrollTop`，比左右边界要跟容器自己的 rect 比，别拿 `clientWidth` 当尺子。
跟读滚动：故事一句句念时用 `revealNextLine(当前句, 列表容器)`（core.js）——下一句还完整露着就不滚，等它被底边挡住才把当前句滚到列表正中，这样下一句会先露出一半。诗词横屏是「4 行一栏往右分栏」，下一句在右边，不适用，仍用就近滚动。查这个行为用 `node tools/_scroll-check.mjs 横|竖`（打印每句的居中偏移和下一句露出多少 px），`P=句序 node tools/_scroll-check.mjs 横 png` 出截图。
  **`paintStory()` 是故事唯一的"只改高亮+换图+滚"的入口**（`js/story.js`），自动念下一段那条路（`storyLine` 里 `Story.page++`）也必须调它——漏掉的症状是页码在走、声音在往下念，屏幕上却永远亮着第一段、画着第一张图。`_scroll-check.mjs` 是自己 `Story.page=i; paintStory()` 手动驱动的，看不出这个断链（探针替被测路径代劳了，等于没测）；要测真链路用 `node tools/_story-hl.mjs [故事id]`：它只把 `speakThen` 换成"立刻接下一句"，念白接力仍按 `storyLine` 自己走，每句打出 `页码 / 高亮第几行 / 场景图指纹`，三个都在动才算对。加 `png` 出图（`node tools/_story-hl.mjs rabbit png 900,420`）。诗词、儿歌各自的循环里是 `highlightPoem`/`highlightRhyme` 直接调的，没有这个问题

## 语音（已内置 1310 条）

`audio/` 里已经放好朗读音频：故事 549 条（64 条报题 + 485 段）+ 诗词 630 条（117 条报「题目 + 朝代 + 作者」+ 513 句）+ 诗词讲解 117 条 = 1296 条，再加 14 条动物叫声共 1310 条、约 27MB（24kHz 单声道 mp3，24kbps）。儿歌演唱（`r_*.mp3`）按约定默认留空，缺文件时自动退回跟唱旋律。
来源是微软 Edge 的免费网络语音（`zh-CN-XiaoyiNeural` 讲故事、`zh-CN-XiaoxiaoNeural` 读古诗，语速 -12%~-15%），
比手机自带的合成音自然得多，且不涉及版权问题——它是公开服务的输出，不是别人的录音。

- 故事每句、诗词每句：优先播 `audio/<key>.mp3`，文件不存在就自动退回系统 TTS，不会报错、也不会静默
- **改了文字就得重录那一条**：`node tools/stale-audio.mjs` 会把「屏幕上已经改过、mp3 还是老录音」的键列出来（报题、正文、讲解全族 1296 条都比），带 `--write` 就写成 `_manifest.json` 交给 `tools/gen-audio.py`。键和文案的口径只在 `tools/audio-keys.mjs` 一份里——报题那句是直接跑 `js/story.js` 的 `storyIntro()` / `js/poem.js` 的 `poemIntro()` 算出来的，不另抄一遍；这条对账已经进 CI 强制门 `tools/_audio-keys-check.mjs`
- 儿歌：**故意不放合成演唱**。TTS 只会"念"歌词，孩子跟着学会把调子念歪，所以 `audio/r_*.mp3` 留空。要有人唱，只能放真人演唱的 `r_<儿歌id>.mp3`——文件一进 `audio/`，「听演唱」按钮就自动出现，代码不用改
- 内置跟唱是现场编曲不是"叮一声"（`js/sound.js` 的 `AudioFX.arrange`）：木琴（基频 + 2/3/5 倍泛音的正弦叠成）弹旋律，下面按 C/F/G 三和弦垫一层三角波（过 780Hz 低通），第 2、4 拍上叠轻拍手；和弦跟着旋律音的音级自动选。摇篮曲那几首（`CALM_RHYME`）只留旋律 + 和弦不拍手。全程 WebAudio 合成，`audio/` 零增加
- 想换成家人自己的声音：按 `audio/README.md` 的文件名录同名 mp3 覆盖掉即可，代码不用改；删掉某个文件那一句就退回系统语音
- **覆盖/重录之后老手机听得到吗**：能，但要靠下一次播放——`sw.js` 命中音频缓存照样立刻播（不耽误离线），同时后台拿条件头问一次，服务端换了字节就写回缓存，同一次使用里下一条就是新录音；文件名没变所以**不用顶 `qiqu-audio-v1`**（顶号 = 听过的每一条重下，全库 23.6MB / 1310 条）。这一步以前是断的（实测改前：换了字节这台手机两次都还是老录音，且服务端一次都没被问到），现进强制门 `tools/_sw-check.mjs`
- **所有朗读都做过响度对齐**（EBU R128，不是简单的音量拉齐）：`tools/normalize-audio.py` 先用 `loudnorm` 量出每条的真实响度，
  再统一拉到 **−17.5 LUFS**、真峰值上限 **−1.5 dBTP**，跑完用 `ebur128` 独立复核一遍。
  原来故事比诗词轻 2.8dB、诗词内部自己就差 6.7dB（整体跨 7.4dB），孩子听着就是"一会儿大一会儿小"；现在三类中位 −17.8/−17.9/−18.0，跨度 3.4dB。
  剩下这 3.4dB 是峰值顶住的：约三成语音波形本身峰值余量小，响度再加就要削峰，所以宁可轻一点也不做压缩限幅——人声被"泵"来"泵"去更难听。
  新加或替换了任何 mp3，跑一次它就整体拉齐：`PYTHONPATH=_pkgs python tools/normalize-audio.py`（`--dry` 看计划，`--check` 只看现状不改文件）
- **送进合成语音的文本会把阿拉伯数字换成汉字**（`js/sound.js` 的 `cnNum` / `cnText`，0-999，再大就原样交给引擎）：
  语音引擎看到「3 个」这种数字夹汉字，会切成念英文那一套调子，数字本身又短又轻，孩子听着就是含过去了一下；
  量词前的「二」还顺手改成「两」（「第二个」「十二号」这种不动，屏幕上照旧写阿拉伯数字）。
  「两」只在**后面真的跟着量词**时才换：`''.indexOf()` 返回 0，早先没判空，整句只有一个「二」字时也换成「两」，
  数数就念成「一、两、三」。转换放在 `speakTts` 里，所以调用方不用记着转；`audio/` 里的内容本来就全是汉字数字，不受影响
- **数数带量词，一串数字要排队念**（`js/games.js` 的 counting + `js/sound.js` 的 `speakSeq`）：念「一条、两条」而不是孤零零一个「一」——单音节太短，系统语音经常起头就吞掉。连着一串时不能走 `speakTts`：`AndroidTts.speak` 是 `QUEUE_FLUSH`，后一句会把前一句拦腰掐掉，「条」字只念到一半就起下一个字。一句念多久随字数和语速变，JS 里把间隔调到 660/780ms 也总会撞上，所以改成 `AndroidTts.enqueue`（原生那边 `QUEUE_ADD`）让引擎自己接上，JS 的间隔只用来和泡泡爆破对齐；第一个数字仍走 `speak` 先把题干的尾巴掐掉，收尾那句「一共三条」也排队，`next` 多留 600ms 免得被它的 hush 削掉。网页版 `speechSynthesis.speak` 本来就排队，只是别调 `cancel()`
  自查用 `node tools/_say-log.mjs`：它自动把每个小游戏点对几下、把故事诗词儿歌各念一遍，录下**语音引擎真正收到**的句子
  （话术大半是 `'一共 '+n+' 条。'` 这种拼串，静态扫源码看不到）。`node tools/_num-say.mjs` 只查数字转换本身
- **动物叫声优先放真实录音，合成只做兜底**（`js/sound.js` 的 `CALL_FILE` / `AudioFX.animal`）：15 种动物里 14 种随包带了 `audio/z_<name>.mp3`（来源与许可见「声音来源」），进「动物乐园」或喂一喂时直接放录音；没有录音的小鱼仍走 `CALLS` 合成表。录音统一剪到 2 秒上下（猪 0.71s、马 2.32s）、峰值拉到 −4dBFS，`AudioFX.animal()` 返回实际时长，调用方据此等叫声放完再念夸奖。文件缺失或加载失败会自动把该动物标成无录音、退回合成，不会报错也不会静默。
  合成兜底本身也修过两个坑：① 早先狗/狮/虎/熊几乎全靠白噪声滤波，手机上放出来是嘶嘶一片，谁也听不出是什么动物——现在主体一律是带音高下滑的锯齿/方波，噪声降到 .08 以下只当毛刺，吼类加 `trem`（幅度抖动）才有喉咙感；
  ② 鼻音原先用 `bandpass` 做，能量被整段切掉，实测峰值差到 15 倍（鹅 0.032 对熊 0.481，手机上就是熊炸耳朵、鹅听不见）——改成 `peaking` 只顶共振峰（`tone()` 的 `fm`/`fmg`），再按量出来的数把 vol 调平，现在 15 种全落在 0.22~0.26。
  验收：`node tools/_animal.mjs` 把 `CALLS` 塞进 `OfflineAudioContext` 离线渲染，输出每种的峰值/RMS/时长/音高带（音高带狮子 106Hz、小鸟 3300Hz 这种量级差才是对的）。**别串成 for-await 串行渲染**：无头 `--dump-dom` 是虚拟时间一到就输出，串行的话只有前 3 只出结果；一次把所有渲染都发出去再逐个 await
- **叫完再念夸奖**（`js/games.js` 的 animals/feed）：`AudioFX.animal()` 返回这声有多长（秒），调用方拿它当开口的延迟。
  原先叫声和「狮子！脖子上有一圈长长的鬃毛」同时起，头两个字整个埋在吼声里，听着像音效本身坏了。
  自查 `node tools/_animal-live.mjs`：真点一次正确项，打出「叫 @816 / 这声 740ms / 念 @1640」这样的时间线，确认念白落在叫声之后
- **多音字靠同音单音字顶掉**（`js/sound.js` 的 `TTS_POLY`，`speakTts` 里紧跟 `cnText` 之后跑）：系统引擎认不出「一个动作、一个名物」两读的字，实测把「数星星数到几」的第二个数念成 shù，孩子跟着学就把音学错了。做法是把该念某个音的那个字换成**同音且只有一个读音**的字——数→鼠、朝→招、还→环、种→众、重→虫、少→绍、长→掌、乐→月、曲→区、行→杭（一行白鹭、两行两列）、磨坊→莫房、不应人→不硬人、结实→接实。屏幕上仍是原字（只改送进引擎的文本），字字等长所以 `sayMs` 估时也不变。加规则的门槛是「这个搭配在本书内容里不可能有第二种读法」，所以每条都锚死上下文：`数(?=[星一到来不完过清颗去呀啊])` 才算动词，「数字」「两位数」「计数器」原样不动；叠词要先于短词写，否则「弯弯曲曲」会被「弯曲」那条咬掉中间两字念成 wān qū qū。自查：`node tools/_poly.mjs ctx "候选字"` 看这个字在念白里的上下文分布（决定该不该加），`node tools/_poly.mjs rules` 把每条被改写的句子列出来逐条核对，`node tools/_poly.mjs keys` 枚举全部 1296 个音频键看哪些**成品录音**里也有同样的坑
- **成品录音按纠音表重录过**：`audio/` 里 33 条含多音字的录音已按纠正后的文本重新合成（音色、语速与原文件一致，屏幕仍显示原字）。逐条登记在 `tools/poly-fixed.json`；新增或改写文案后若再出现多音字，`node tools/_poly.mjs mp3` 会只报「还没重录」的那些，按登记格式补一条、用同一张表重录即可
- **一次只让一个声音说话**（`js/sound.js` 的 `dupSay` / `hush`）：`speak`、`speakThen` 开口前先把上一句收掉——朗读 mp3、系统语音、跟唱的 WebAudio 伴奏三样都算，
  否则故事正念到一半，夸一句的 TTS 就叠上去了。同一句 0.9 秒内不重念（夸奖、气泡、结算面板常各说一遍）；
  `play()` 被新音频抢掉时抛的 `AbortError` 不再当成"音频失败"退回 TTS，那一句其实已经在播了。
  换页（`ui.js` 的 `go`）、切后台、到点休息、按静音都会 `hush`；安卓壳 `onPause` 也先调 `window.hush()` 再冻 JS——
  原生那边只 `tts.cancel()` 管不到 `<audio>`，「退出模块声音还在念」就是这条漏的
- **念给孩子的句子尽量短**：结算只报星星和贴纸（成就那句留在面板上不念），比一比不再复述「5 比 3 大」这种她刚看见的推理，
  翻牌只说「先记住位置」——记不住的长句子念了等于没念，还容易和下一句撞上
- 手机系统语音会把句末孤立的「弹」念成 dàn（"跟着亮键弹"→"亮键 dan"），所以给孩子念的句子别让它单独收尾，
  写成「弹下去」「从头弹到尾」「弹《小星星》」这种带动宾或补语的形式；屏幕上的字不受影响，不用改
- 批量补音频（加内容或改文本后）：`node tools/audio-manifest.mjs` 生成 `_manifest.json`（只列 `audio/` 里还缺的），
  临时装一次依赖 `python -m pip install --target=_pkgs edge-tts imageio-ffmpeg`，跑 `python tools/gen-audio.py`，
  完事把 `_pkgs`、`_tts_tmp`、`_manifest.json` 删掉——本机不留环境
- **改过已经录过的句子，`audio-manifest` 看不见**（文件在就不列），得先跑 `node tools/stale-audio.mjs`：
  它拿 `git show HEAD:js/story.js` 和工作区逐句对比，打印哪几页文字变了、念出来会不一样；
  加 `--write` 就把这些条写进 `_manifest.json`，只重录这几十条，不用重跑全部 365 条
- 故事屋进故事先报标题再念第一段（键 `s_<id>_0`，文本由 `js/story.js` 的 `storyIntro()` 拼）；
  `tools/audio-manifest.mjs` 里也照同一句拼。两处措辞改了要一起改，不然念的还是老话
- 故事里点名的角色，画面 `{k:'…'}` 必须画的是同一种：鸭妈妈不能拿鹅的图、山羊不能拿绵羊的图、
  小虾不能用蚯蚓的图。查一遍 `node tools/species-check.mjs`（正文动物词 vs 该页图形键），缺图形就往 `js/art.js` 里补一个
  （`duckMama` 成年鸭 / `goat` 山羊 / `shrimp` 小虾都是这样补的）；只换图形不用重录音频
- 音频齐了以后跑 `node tools/poem-durations.mjs` 刷新 `PD`（每条音频的整段时长，接力时再由 `sayCut` 刨掉头尾静音），再跑 `node tools/audio-catalog.mjs` 更新 `audio/README.md` 的条数
- 换了语音音色（或觉得句间还是空）：`node tools/audio-silence.mjs` 重量一遍头尾静音，需要就调 `js/sound.js` 的 `SAY_MUTE`

## 声音来源

动物叫声全部取自 Wikimedia Commons，按各自许可使用。每条都只截取最清楚的一小段（约 2 秒），做了 70Hz 高通、首尾淡入淡出，并把峰值归一化到 −4dBFS；文件名对应 `audio/z_<动物>.mp3`。许可证要求署名的条目，家长中心「声音来源与许可」里也有同一份清单。

| 文件 | 动物 | 原文件（Commons） | 作者 | 许可 |
| --- | --- | --- | --- | --- |
| `z_cat.mp3` | 猫 | [Meow of a pleading cat.oga](https://commons.wikimedia.org/wiki/File:Meow_of_a_pleading_cat.oga) | Heismark | 公有领域 |
| `z_dog.mp3` | 狗 | [Dog barking.webm](https://commons.wikimedia.org/wiki/File:Dog_barking.webm) | Dr. Nono YesMaybe | CC BY-SA 4.0 |
| `z_duck.mp3` | 鸭 | [Pekin duck & mallard.ogg](https://commons.wikimedia.org/wiki/File:Pekin_duck_%26_mallard.ogg) | WaderClub | CC BY-SA 4.0 |
| `z_cow.mp3` | 牛 | [Cow in Vezo.ogg](https://commons.wikimedia.org/wiki/File:Cow_in_Vezo.ogg) | Gasybeaugosse2020 | CC0 |
| `z_frog.mp3` | 青蛙 | [Single Frog Croak.oga](https://commons.wikimedia.org/wiki/File:Single_Frog_Croak.oga) | MichaeltheFox8621 | CC BY-SA 4.0 |
| `z_lion.mp3` | 狮子 | [Lion sound effect.wav](https://commons.wikimedia.org/wiki/File:Lion_sound_effect.wav) | Zagzav12 | CC0 |
| `z_bear.mp3` | 熊 | [Bear growl.ogg](https://commons.wikimedia.org/wiki/File:Bear_growl.ogg) | Shizhao | CC BY 3.0 |
| `z_rabbit.mp3` | 兔子 | [Rabbit oinks and squeaks.wav](https://commons.wikimedia.org/wiki/File:Rabbit_oinks_and_squeaks.wav) | kessir | CC0 |
| `z_tiger.mp3` | 老虎 | [Tiger sound effect.wav](https://commons.wikimedia.org/wiki/File:Tiger_sound_effect.wav) | Zagzav12 | CC0 |
| `z_bird.mp3` | 小鸟 | [Birdsong mild sunny day.ogg](https://commons.wikimedia.org/wiki/File:Birdsong_mild_sunny_day.ogg) | stephan | 公有领域 |
| `z_goose.mp3` | 鹅 | [Greylag Goose (Anser anser) - Bærum, Norway 2021-04-03.mp3](https://commons.wikimedia.org/wiki/File:Greylag_Goose_%28Anser_anser%29_-_B%C3%A6rum,_Norway_2021-04-03.mp3) | Ryan Hodnett | CC BY-SA 4.0 |
| `z_monkey.mp3` | 猴子 | [Vervet Monkey (Chlorocebus pygerythrus) (W CERCOPITHECUS AETHIOPS R2 C2).ogg](https://commons.wikimedia.org/wiki/File:Vervet_Monkey_%28Chlorocebus_pygerythrus%29_%28W_CERCOPITHECUS_AETHIOPS_R2_C2%29.ogg) | British Library | CC BY 4.0 |
| `z_horse.mp3` | 马 | [Wiehern.ogg](https://commons.wikimedia.org/wiki/File:Wiehern.ogg) | Hü. | 公有领域 |
| `z_pig.mp3` | 猪 | [Pig grunt - Erdie.ogg](https://commons.wikimedia.org/wiki/File:Pig_grunt_-_Erdie.ogg) | erdie | CC BY 3.0 |

小鱼没有随包录音，继续用 `js/sound.js` 里现场合成的 `CALLS.fish`；其余 14 种在录音加载失败时也会自动退回合成，不会因为缺文件就没声音。

## 安卓 APK

不需要本机装工具链：推送到 GitHub 后，Actions 会自动跑 `.github/workflows/android.yml`，
在云端用 JDK 17 + Android SDK + Gradle 8.9 构建 debug APK，在 Actions 运行页的 Artifacts 里下载 `app-debug.apk`。

首次运行会生成一个固定签名文件（Artifact `keystore-save-once` 里的 base64），
把它存成仓库 Secret `QIKI_KEYSTORE_BASE64`，之后每次构建签名一致，新 APK 可以直接覆盖安装、存档不丢。
签名口令是写死的 `qiqu1234`，仅自用调试用。

从 Actions 下载的成品包统一放本地 `apk/` 目录（已在 `.gitignore` 里排除，只有目录本身入库）。

本机若要用 Android Studio 构建：`cd android && gradle assembleDebug`（仓库未含 wrapper jar）。

## 说明

- 安卓壳把转屏、分屏、系统字体大小、夜间模式都写进了 `configChanges`，Activity 不重建，宝宝玩到一半转手机不会从头再来；`onPause` 先把网页里 200ms 防抖的存档同步落盘，再冻结 JS。
- 存档 key 是 localStorage 的 `qiqu-v1`。字段是逐版加上去的，读档时逐项兜底；整份实在读不懂就退回全新进度，并把原文留在 `qiqu-v1-broken`，不会白屏也还能捞回来。
- 仅供自用，不上架。
- 故事与儿歌歌词为原创或改写，用的曲子都是公版旋律（小星星、伦敦桥、玛丽有只小羔羊、划小船、两只老虎/雅克兄弟、新年好、送别（奥德威曲）、卖报歌（聂耳曲，歌词另填）等，作者均已过著作权保护期）；诗词为公版唐诗宋词。`audio/` 里 1296 条朗读是网络语音的合成结果；另有 14 条动物叫声取自 Wikimedia Commons，作者与许可见「声音来源」，CC BY / CC BY-SA 的已按要求署名。
- 语音优先播 `audio/` 里的 mp3，缺失时才依赖手机系统的中文 TTS（文字转语音）引擎。