// 奇趣乐园 · core.js —— 由 index.html 单文件按模块拆出，加载顺序见 index.html 底部的 script 标签

'use strict';
/* ================= 基础工具 ================= */
const $ = s => document.querySelector(s);
const app = $('#app');
const PALETTE = ['#FF6B6B','#FF9F1C','#FFC53D','#6BCB3D','#4CC9F0','#4361EE','#9B5DE5','#FF70A6'];
const REDUCED = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const INK = '#4A3B32';
// 装了哪个包一眼要能认出来：家长屏底部显示 APP_VER；改了这里，sw.js 的 CACHE 也要跟着加一号
// （android 的 gradle 会自动读这里）。APP_BUILD 是安装序号，只增不减，和 APP_VER 解耦：
// 0.1.42 按老的 major*10000+... 只算出 142，比线上 1.0.41 的 10401 小，安卓会拒绝覆盖安装。
const APP_VER = '0.1.81';
const APP_BUILD = 10441;
const rnd = (a,b) => a + Math.random()*(b-a);
const pick = arr => arr[Math.floor(Math.random()*arr.length)];
const shuffle = arr => { const a = arr.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; };
// 每轮各抽各的，7 个动物抽 5 轮很容易连着重复；改成抽完一袋再重新洗，同一局里不重样
const _bags = {};
function bagPick(key, arr){
  let b = _bags[key] || (_bags[key] = []);
  if(!b.length || !arr.includes(b[b.length-1])){
    b = _bags[key] = shuffle(arr);
    const t = b[b.length-1];
    if(b.length > 1 && t === _bags[key+'#last']){ b[b.length-1] = b[0]; b[0] = t; }
  }
  const v = b.pop();
  _bags[key+'#last'] = v;
  return v;
}
// 必须用本地日期：toISOString 是 UTC，东八区会在早上 8 点才换天
const ymd = d => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const todayStr = () => ymd(new Date());
// 只认存档里自己写出来的那种日期；导入的码里 date 会直接进家长屏 HTML，
// 放任意字符串过去就是一条注入口子（见 renderParent 的趋势条）
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/* ============ 时钟守卫（审查第八批） ============
   系统时钟是家长看不见的旋钮：孩子去「设置 → 日期与时间」把日期调后一天，回来就是新的一天。
   改前实测（真实 12 秒里跳 5 次日期）：今日已用 601 秒 → 0、每日 60 颗星重新给满（到账 120 颗）、
   连击从 1 天涨到 6 天；往回调一天则连击直接归 0。也就是说「家长限额」和「每日上限」这两条
   承诺全靠一个应用自己改得动的钟。两条谁也骗不了的参考：
   ① 页面活着的时候 performance.now() 只跟真实时间走，不受系统时钟影响 —— 它和 Date.now() 的
      差值突然变大变小，就是有人拧了时钟。
   ② 存档里的 today.date 不可能跑到将来那天去 —— 日期一旦往回走，一定是表被动过。
   拦不住的只有「杀掉应用、改完日期再重开」那一条：离线应用手里只剩这个被改过的钟，怎么推算
   都会被跳过去的量自己补圆（详见 dayRollSuspect 的注释与 §5）。
   判成不可信的换天只跟上新日期，当日已用时长 / 已攒星数 / 延长分钟一律保留、不写归档、不打卡，
   家长中心写明检测到几次。往西跨时区（今天的存档看起来在明天）会被算进来，代价见 §5。 */
const CLOCK_SLACK = 90e3;   // 墙钟与真实时间允许差 90 秒：NTP 自动校时、半时区都在这以内
let monoBase = 0, wallBase = 0, suspectRoll = '';
const perfMs = () => (window.performance && performance.now ? performance.now() : Date.now());
function clockAnchor(){ monoBase = perfMs(); wallBase = Date.now(); }
// 墙钟相对真实时间多走了多少毫秒（负数 = 被往回拧过）
function clockSkew(){ return (Date.now() - wallBase) - (perfMs() - monoBase); }
// 两个日期差几个整天。基准取中午 12 点，避开某些时区里根本不存在的 00:00 那一档
function dayDelta(fromDate, toDate){
  return Math.round((new Date(toDate+'T12:00:00') - new Date(fromDate+'T12:00:00')) / 86400000);
}
// 这次「换天」能不能信：返回空串 = 可信（正常归档），否则给出原因。
// 只有两条判得住的：日期倒退（存档里写着将来那天，正常玩永远不可能）、以及页面活着的时候
// 墙钟与真实时间对不上。杀进程后改日期再重开拦不住 —— 离线应用手里只有那个被改过的钟，
// 任何「隔了几天」的推算都会被跳过去的量自己补上（实测往前跳 3 天：Date.now() 减上次落盘
// 正好也是 3 天，判不出来），这条限制写进 docs/当前状态.md 的权衡表，不假装拦得住
function dayRollSuspect(){
  const now = todayStr(), from = S.today && S.today.date;
  if(typeof from!=='string' || !DATE_RE.test(from)) return '';
  const d = dayDelta(from, now);
  if(d === 0) return '';
  if(d < 0) return 'back';                              // 日期倒退
  if(Math.abs(clockSkew()) > CLOCK_SLACK) return 'skew';// 页面开着的时候被拧过
  return '';
}
// 换到新的一天：可信就正常归档重来，不可信就当日历翻了一页、当天继续
function rollDay(){
  const kind = dayRollSuspect();
  if(!kind){ archiveDay(); clockAnchor(); suspectRoll = ''; return ''; }
  suspectRoll = kind;
  S.today.date = todayStr();
  S.clockJump = Math.floor(num(S.clockJump)) + 1;
  clockAnchor();          // 重新对齐，否则这一次拧表会让后面每一次跨天都被判成可疑
  save();
  return kind;
}
// 必须在 normalize() 之前对齐：锚点没打的话 clockSkew() 会算出一个巨大值，
// 每次冷启动跨天都会被误判成「改过时钟」
clockAnchor();

// 图标压在强调色方块上时该用什么颜色：墨色压 --grape 只有 2.59:1、压 --info 2.13:1，
// 够不到非文字图形的 3:1 底线，这几个深色底换成白色图标（4.13 / 5.02）。亮色底（黄、
// 天蓝、草绿、橘、青、粉、珊瑚）墨色本来就够，返回空串走默认的墨色。
const DARK_ACCENT = ['var(--grape)', 'var(--info)', 'var(--danger)'];
const accentFg = c => DARK_ACCENT.indexOf(c) >= 0 ? 'color:#fff' : '';

/* ================= 主题 ================= */
// c 是主题色（小铺「换上」按钮的底）；墨字压在 c 上不到 4.5:1 的主题，另给一个 cta
// 深一档的底，渲染时按钮走 .theme-btn.deep 换成白字（紫 2.59→6.33、粉 4.14→4.62）。
// 星星来得快：答对一题 1 颗 + 完成一局 3 颗（达成每日目标那一局给 5 颗、不是 3+5），
// 全玩一遍实测约 143 颗/天，所以价格按「顶格也要攒一个多月」定，并另设 DAILY_STAR_CAP 兜底
// （见下面状态段的说明）。
const THEMES = [
  {id:'cream', name:'奶油乐园', desc:'暖暖的阳光底色', cost:0,  sw:['#FFF3D9','#FFC53D','#8FD3FF'], c:'var(--sunny)', cd:'var(--sunny-d)'},
  {id:'ocean', name:'海洋世界', desc:'清凉的海风和浪花', cost:60, sw:['#DBF0FB','#4CC9F0','#2EC4B6'], c:'var(--sky)',   cd:'var(--sky-d)'},
  {id:'sakura',name:'樱花小屋', desc:'粉粉的花瓣和小屋', cost:80, sw:['#FFF0F6','#FF70A6','#FFC53D'], c:'var(--pink)',  cd:'var(--pink-d)', cta:'var(--pink-cta)'},
  {id:'forest',name:'森林小屋', desc:'绿绿的树叶和草地', cost:100,sw:['#E6F4D6','#6BCB3D','#B07B4F'], c:'var(--grass)', cd:'var(--grass-d)'},
  {id:'mint',  name:'薄荷乐园', desc:'凉凉的薄荷汽水',   cost:130,sw:['#E8FAF4','#2EC4B6','#8FD3FF'], c:'var(--teal)',  cd:'var(--teal-d)'},
  {id:'grape', name:'葡萄夜空', desc:'紫紫的星星和月亮', cost:160,sw:['#E9DDF9','#9B5DE5','#FF70A6'], c:'var(--grape)', cd:'var(--grape-d)', cta:'var(--grape-d)'},
  {id:'sunset',name:'晚霞海岸', desc:'橘红的晚霞和海浪', cost:200,sw:['#FFD3A8','#FF9F1C','#FF6B6B'], c:'var(--orange)',cd:'var(--orange-d)'},
  {id:'snow',  name:'雪国列车', desc:'白白的雪蓝蓝的天', cost:240,sw:['#F2F8FF','#8FD3FF','#C9D6E8'], c:'var(--sky)',   cd:'var(--sky-d)'}
];
// 贴纸相框与首页挂饰：买一次一直用，换着戴不花钱；none 是默认的「不装扮」
const FRAMES = [
  {id:'none',   name:'不装相框', desc:'贴纸本来的样子',   cost:0},
  {id:'rainbow',name:'彩虹相框', desc:'七种颜色围一圈',   cost:50},
  {id:'sunny',  name:'星星相框', desc:'金灿灿的小星星',   cost:90},
  {id:'heart',  name:'爱心相框', desc:'粉粉的爱心花边',   cost:130}
];
const DECORS = [
  {id:'none',   name:'素面小熊', desc:'清清爽爽的小熊',   cost:0},
  {id:'balloon',name:'气球挂饰', desc:'头顶飘一只气球',   cost:40},
  {id:'flower', name:'小花挂饰', desc:'耳边别一朵小花',   cost:70},
  {id:'rainbow',name:'彩虹挂饰', desc:'身后一道小彩虹',   cost:110},
  {id:'bow',    name:'蝴蝶结',   desc:'戴在头顶的粉蝴蝶结', cost:70,  kind:'hat'},
  {id:'cap',    name:'睡帽',     desc:'软软的星星睡帽',   cost:110, kind:'hat'},
  {id:'crown',  name:'小皇冠',   desc:'亮闪闪的金皇冠',   cost:160, kind:'hat'}
];
// 乐园花纹：铺在应用底色上的淡纹理，共用一套颜色，换主题不会打架
const PATTERNS = [
  {id:'none',  name:'纯色乐园', desc:'干干净净的底色',   cost:0},
  {id:'dots',  name:'波点糖纸', desc:'圆圆的小波点',     cost:60},
  {id:'plaid', name:'格子布',   desc:'软软的格子布',     cost:100},
  {id:'stripe',name:'彩虹条纹', desc:'斜斜的彩色条纹',   cost:140}
];
function applyTheme(){
  const t = THEMES.find(x=>x.id===S.theme) || THEMES[0];
  document.documentElement.dataset.palette = t.id;
  const meta = document.querySelector('meta[name="theme-color"]');
  if(meta) meta.setAttribute('content', t.sw[1]);
}
function applyPattern(){
  const p = PATTERNS.find(x=>x.id===S.pattern) || PATTERNS[0];
  document.documentElement.dataset.pattern = p.id;
}

/* ================= 状态 ================= */
// 每天最多攒这么多颗星。收益只有两条路：答对一题 +1（各游戏的答对事件统一走 ui.js 的
// rightAnswer()，第二十七批起全站只有那一个写入口）、完成一局 +3（当天第 3 局达成每日目标给 5，同一内容当天重复只给 1）
// —— 全玩一遍实测约 143 颗/天（12 个选择题游戏就是 69+36），
// 光把儿歌整库点一遍就有 146 颗（第四十四批实测，那会儿库里是 48 首），同一天重复玩一个游戏也是 20 次给 22 颗。
// 所以按「一局 3 颗」定的价格根本兜不住：小铺四类 2100 颗，放开玩一两天就买齐了。
// 60 这个数怎么来的：家长限额默认 15 分钟，一天顶多玩 6 个游戏 ≈ 54 颗，正常玩碰不到顶；
// 只有放宽限时、关掉限时，或者靠重复刷、换内容刷才会撞到 —— 要调松紧只改这一个常量。
// （这里从前写着「收益其实有三条路」，第三条「换一条新内容 +3」根本不存在：全站没有任何
// 一处发 3 颗的换内容奖励，那 3 颗就是「完成一局」本身。家长中心和小铺页脚同批改齐）
const DAILY_STAR_CAP = 60;
let saveTimer = 0, saveBlocked = false;
const GAME_IDS = ['animals','colors','counting','shapes','pattern','compare','sort','math','shadow','mix','order','listen','feed','puzzle','music','memory','story','poem','rhyme','hanzi'];
function freshToday(){ const per = {}; GAME_IDS.forEach(id => per[id]={sec:0,correct:0,done:0}); return {date:todayStr(),seconds:0,correct:0,completions:0,bonus:false,earnedStars:0,capSaid:false,items:[],per,picks:{},rec:''}; }
// 屏幕时间：加减号调整，每次 ±5 分钟，0=不限、上限 2 小时（第十六批；老的预设档 10/15/20/30/不限 换成了加减号）
const LIMIT_STEP = 5, LIMIT_MAX = 120;
// 打卡口径（第二十一批）：当天累计满 STREAK_MIN 秒才算「玩过一天」，点开看一眼不再涨连击；
// 补卡、补基数走同一把尺子。已经打过的章不回收——计数器只会往前走
const STREAK_MIN = 60;
function defaults(){ return {
  stars:0, earned:0, stickers:[], age:'small', sound:true, limitMin:15, extraMin:0, orient:'auto-landscape',
  repeatOn:false,
  name:'柠檬',
  learned:{story:[],poem:[],rhyme:[],hanzi:[]},
  skill:{}, history:[], streak:{day:'',n:0}, themes:['cream'], theme:'cream', ach:{},
  frames:['none'], frame:'none', decors:['none'], decor:'none', patterns:['none'], pattern:'none',
  // clockJump = 今天检测到几次可疑的时钟跳变（改系统时间），正常归档新的一天时清零
  clockJump:0,
  resume:null,
  today:freshToday()
}; }
let S = defaults();
// 同一天的归档只留一格。改过系统时间、出国换时区、手改存档码都能让同一天被切成两段，
// 家长中心的趋势图取 history 末尾 6 条，重复日期就会画出两根柱子、日期还倒着走；
// 90 天上限也会被重复日子挤掉真实天数。合并时 sec/correct/done 累加（都是那天的真实使用）。
// 归档里**不再存 skill 快照**（2026-12-09 审查第六批）：全站没有任何一处读 h.skill，
// 实测 90 天存档里光这部分就占 49606/56708 字符（87.5%），而老 Safari 导出的码是 base64
// 裸 JSON，直接撑到 7.5 万字符，家长根本没法用微信传。旧码里的 skill 字段导入时忽略即可
function mergeHistory(list){
  const by = {};
  list.forEach(h=>{
    const o = by[h.date];
    if(o){ o.sec += h.sec; o.correct += h.correct; o.done += h.done; }
    else by[h.date] = {date:h.date, sec:h.sec, correct:h.correct, done:h.done};
  });
  return Object.keys(by).sort().map(k=>by[k]);
}
function archiveDay(){
  const t = S.today;
  if(t && typeof t.date==='string' && DATE_RE.test(t.date)){
    S.history = mergeHistory(S.history.concat([{date:t.date, sec:t.seconds, correct:t.correct,
      done:t.completions}])).slice(-90);
  }
  S.today = freshToday(); S.extraMin = 0; S.clockJump = 0; save();
}
function streakDays(){
  const st = S.streak;
  if(!st || typeof st!=='object' || typeof st.day!=='string' || !st.day) return 0;
  const today = todayStr();
  // 今天玩过 → 计数已含今天；只到昨天 → 连击还没断；更早 → 断了。
  // st.day 跑到明天之后也算「还没断」：那说明系统时钟被往回调过（或出国向西飞），
  // 这段时间孩子并没有真的断打卡，不能因为表走回去就把连击抹掉（第八批）
  if(st.day===today || st.day===prevDay(today) || st.day>today) return Math.max(1, Math.floor(num(st.n)));
  return 0;
}
// 昨天的日期。用中午 12 点做基准再退一天：某些时区/夏令时下 00:00 那一档根本不存在，
// new Date('2026-03-08T00:00:00') 减一天会飘到别的日子去
function prevDay(dateStr){
  const d = new Date(dateStr+'T12:00:00');
  d.setDate(d.getDate()-1);
  return ymd(d);
}
// 当天第一次有使用时打一下卡。同一天重复调不出变化，所以可以放心每秒试
function streakMark(day){
  if(!DATE_RE.test(String(day))) return;
  const st = S.streak;
  if(st && st.day===day) return;
  const n = (st && st.day===prevDay(day)) ? Math.floor(num(st.n)) + 1 : 1;
  S.streak = {day: day, n: n};
}
// 老存档里没有计数器时的补法：还是原来那套「从 history 往回数」，但尺子必须和实时打卡路是同一把
// （第二十六批）：这里原先数的是 sec>0，等于「老存档、手改的码、导入码」那一路点开一眼也算一天，
// 跟第二十一批「当天累计满 STREAK_MIN 秒才算玩过一天」的承诺直接打架。注意这条路最多只能数到
// 归档窗口的尽头（90 天 + 今天 = 91），更早的那段已经被 slice(-90) 裁掉，认不回来
function legacyStreak(){
  const days = new Set(S.history.filter(h=>h.sec>=STREAK_MIN).map(h=>h.date));
  const d = new Date();
  if(S.today.seconds>=STREAK_MIN) days.add(ymd(d));
  if(!days.has(ymd(d))) d.setDate(d.getDate()-1);
  let n = 0, day = '';
  while(days.has(ymd(d))){ if(!n) day = ymd(d); n++; d.setDate(d.getDate()-1); }
  return {day: day, n: n};
}
// 存档是逐版长大的，字段缺一个就整个界面白屏，所以逐个兜底；实在读不懂的整套退回全新进度
function normalize(){
  if(!S.history || !Array.isArray(S.history)) S.history = [];
  S.history = mergeHistory(S.history
    .filter(h=>h && typeof h==='object' && typeof h.date==='string' && DATE_RE.test(h.date))
    .map(h=>({date:h.date, sec:num(h.sec), correct:num(h.correct), done:num(h.done)})))
    .slice(-90);
  S.stars = num(S.stars);
  S.earned = Math.max(num(S.earned), S.stars);
  S.extraMin = num(S.extraMin);
  // 时钟跳变次数：手改的码里可能是任何形状，收成非负整数
  S.clockJump = Math.floor(num(S.clockJump));
  // 只挡垃圾值；老版本可能存过 5/25/60 这种不在快捷按钮里的分钟数，别偷偷给人改掉
  if(typeof S.limitMin!=='number' || !isFinite(S.limitMin) || S.limitMin<0) S.limitMin = 15;
  // 延长分钟封顶（第二十一批）：限额+延长合计不许越过 LIMIT_MAX。手改的码 / 旧存档里
  // extraMin 可能已经是 999，收的时候按「还能延长多少」掐掉（limitMin=0 即不限时，延长也到 120 为止）
  S.extraMin = Math.min(num(S.extraMin), Math.max(0, LIMIT_MAX - S.limitMin));
  if(!Array.isArray(S.stickers)) S.stickers = [];
  S.stickers = S.stickers.filter(k=>typeof k==='string');
  if(S.age!=='big' && S.age!=='small') S.age = 'small';
  if(typeof S.sound!=='boolean') S.sound = true;
  // 跟读打分默认关：麦克风要家长在家长中心亲手勾一次才开（老存档没有这个字段就是关）
  if(typeof S.repeatOn!=='boolean') S.repeatOn = false;
  let t = S.today;
  if(!t || typeof t!=='object' || typeof t.date!=='string' || !DATE_RE.test(t.date)){
    S.today = freshToday(); S.extraMin = 0;
  }else{
    t.seconds = num(t.seconds); t.correct = num(t.correct); t.completions = num(t.completions);
    if(typeof t.bonus!=='boolean') t.bonus = false;
    // 今天的已攒星数：老存档/手改码里没这个字段就补 0（等于今天还没攒），
    // 写成字符串或负数会让 award 的剩余额度算出 NaN，之后一颗星都加不上
    t.earnedStars = num(t.earnedStars);
    if(typeof t.capSaid!=='boolean') t.capSaid = false;
    if(!Array.isArray(t.items)) t.items = [];
    t.items = t.items.filter(k=>typeof k==='string');
    // 今天的固定推荐：老包/坏码可能写成字符串或塞进数字，todayPicks 直接 .map 会当场崩
    if(!t.picks || typeof t.picks!=='object' || Array.isArray(t.picks)) t.picks = {};
    ['story','poem','rhyme','hanzi'].forEach(k=>{
      const arr = Array.isArray(t.picks[k]) ? t.picks[k].filter(x=>typeof x==='string') : [];
      t.picks[k] = Array.from(new Set(arr)).slice(0, 3);
    });
    if(typeof t.rec!=='string') t.rec = '';
    // 数组的 typeof 也是 object：坏码把 per 写成 [] 时，今天补出来的分项会挂在数组的字符串键上，
    // JSON.stringify 一写就丢光，重开全部归零。和 picks 一样按「必须是普通对象」收
    if(!t.per || typeof t.per!=='object' || Array.isArray(t.per)) t.per = {};
    GAME_IDS.forEach(id => {
      const p = t.per[id];
      t.per[id] = (!p || typeof p!=='object') ? {sec:0,correct:0,done:0}
        : {sec:num(p.sec), correct:num(p.correct), done:num(p.done)};
    });
    // 跨天了：正常就走「归档昨天 + 重来一天」；判成改过时钟就只翻日历（见 rollDay）
    // 这个标记要带到下面的补打卡：判成改表时不能顺手给凭空多出来（或退回去）的那天打卡
    suspectRoll = (t.date !== todayStr()) ? rollDay() : '';
  }
  // 连续打卡计数器：老存档（第七批之前）没这个字段、手改的码里可能是任何形状，
  // 一律先收成 {day:'YYYY-MM-DD'|'', n:非负整数}，收不出就退回从 history 往回数补一份基数。
  // 必须在上面那段 today 处理之后：跨天时 archiveDay() 会换掉 S.today.seconds
  const stk = (S.streak && typeof S.streak==='object' && !Array.isArray(S.streak)) ? S.streak : {};
  const stkN = Math.floor(num(stk.n)), stkD = DATE_RE.test(String(stk.day)) ? String(stk.day) : '';
  S.streak = (stkN > 0 && stkD) ? {day: stkD, n: stkN} : legacyStreak();
  if(S.today.seconds >= STREAK_MIN && !suspectRoll) streakMark(todayStr());   // 今天已满 60 秒，把卡补上（上一局留下的档）
  // learned/skill/ach 都按对象读写；写成 [] 时属性挂在数组上，JSON.stringify 只序列化数字下标，
  // 下一次启动这些进度会整块消失。同一类坑在 today.per / today.picks 上已经各修过一次
  if(!S.learned || typeof S.learned!=='object' || Array.isArray(S.learned)) S.learned = {story:[],poem:[],rhyme:[],hanzi:[]};
  ['story','poem','rhyme','hanzi'].forEach(k=>{ if(!Array.isArray(S.learned[k])) S.learned[k]=[]; S.learned[k]=S.learned[k].filter(x=>typeof x==='string'); });
  if(!S.skill || typeof S.skill!=='object' || Array.isArray(S.skill)) S.skill = {};
  // skillOf 的值直接参与首页推荐权重求和与比较，一个字符串或 NaN 会让 dailyPick
  // 的候选池算成空数组，renderHome 当场抛错 → 开机只剩半张首页，且每次重开都白
  Object.keys(S.skill).forEach(k=>{
    const v = S.skill[k];
    if(typeof v!=='number' || !isFinite(v) || v<0 || v>1) delete S.skill[k];
  });
  if(!S.ach || typeof S.ach!=='object' || Array.isArray(S.ach)) S.ach = {};
  /* 第六十批（2026-12-17）：真人演唱整批下架，用户同一条话里定了「存档不留」——孩子本机攒下的
     「儿歌」这一路记录整块清掉，只清一次（清完立个旗，下次开屏不再动）。清的是这些：
       · S.learned.rhyme      已唱过的儿歌 id 列表（列表卡上那颗「已学」角标的来源）
       · S.skill.rhyme        这一屏的掌握度（回到出厂基准，家长中心那格重新算）
       · S.today.per.rhyme    今天的秒数/完成次数（键必须留着：GAME_IDS 里还有 rhyme，
                              缺键会让 todayBox 与 _star-cap-check 那把尺子算出 undefined）
       · S.today.items        今天那些 `rhyme:<id>` 的一星重复账
       · S.ach.rhyme / .rhyme10  「小小歌唱家」「儿歌小百灵」两枚——章不删（跟唱仍拿得到），
                              只把已经点亮的记录清掉，孩子重新唱完还能再点亮
     刻意不动的两样：S.stars / S.earned 的余额（星星是各屏合并入账的一本账，代码里没有「这一颗
     来自儿歌」的字段，硬扣就是凭空造一个假账），以及 S.history / S.streak（按天汇总的秒数与
     打卡，没有分屏维度，清了等于抹掉孩子别的路一起攒的日子）。
     曲谱跟唱这条路整个还在，所以 rhyme 这一路今后照常产生新记录。 */
  if(S.rhymeGone !== true){
    if(Array.isArray(S.learned.rhyme)) S.learned.rhyme = [];
    delete S.skill.rhyme;
    if(S.today && S.today.per && S.today.per.rhyme) S.today.per.rhyme = {sec:0, correct:0, done:0};
    if(S.today && Array.isArray(S.today.items)) S.today.items = S.today.items.filter(k=>!/^rhyme:/.test(String(k)));
    delete S.ach.rhyme; delete S.ach.rhyme10;
    S.rhymeGone = true;
  }
  // 接着听：只存故事/诗词的位置；内容删了或坐标坏了就当没有，首页不显示那颗按钮
  const r = S.resume;
  if(!r || typeof r!=='object' || (r.kind!=='story' && r.kind!=='poem') || typeof r.id!=='string' ||
     typeof r.at!=='number' || !isFinite(r.at) || r.at<0) S.resume = null;
  else S.resume = {kind:r.kind, id:r.id, at:Math.floor(r.at)};
  if(typeof S.name!=='string' || !S.name.trim()) S.name = '柠檬';
  else S.name = clipName(S.name.trim()) || '柠檬';   // 输入框限 6 个字；导入的码不该能塞进一段长文让语音念
  if(!Array.isArray(S.themes)) S.themes = ['cream'];
  // 导入码里同一个主题塞两遍，「拥有 2 个主题」徽章会被白点亮，小铺也会出现两张一样的卡
  // （家长中心的拥有 x/4 还能超过 100%）。贴纸那边已经去了重，这里也按同一路口径收
  S.themes = Array.from(new Set(S.themes.filter(id=>THEMES.some(x=>x.id===id))));
  if(!S.themes.includes('cream')) S.themes.unshift('cream');
  if(!S.themes.includes(S.theme)) S.theme = 'cream';
  // 相框/挂饰和主题同一套规矩：只认表里有的 id、去重、必须先拥有再「在用」。
  // 老存档没有这两组字段，直接补默认的 none，不给孩子凭空多一件装扮
  const cleanOwned = (arr, pool) => Array.from(new Set((Array.isArray(arr)?arr:[]).filter(id=>pool.some(x=>x.id===id))));
  S.frames = cleanOwned(S.frames, FRAMES);
  if(!S.frames.includes('none')) S.frames.unshift('none');
  if(!S.frames.includes(S.frame)) S.frame = 'none';
  S.decors = cleanOwned(S.decors, DECORS);
  if(!S.decors.includes('none')) S.decors.unshift('none');
  if(!S.decors.includes(S.decor)) S.decor = 'none';
  S.patterns = cleanOwned(S.patterns, PATTERNS);
  if(!S.patterns.includes('none')) S.patterns.unshift('none');
  if(!S.patterns.includes(S.pattern)) S.pattern = 'none';
}
function num(v){ return typeof v==='number' && isFinite(v) && v>=0 ? v : 0; }
let rawSave = '';
// 存档读不到、写不进去，以前全是静默的（2026-12-09 审查第六批）：家长只会看见「某次打开之后
// 星星全空了」，分不清是设备存不住、应用弄丢了，还是自己手滑清了数据。留两个可数的标记，
// 家长中心那页说明白 —— 无痕模式（iOS Safari 写 localStorage 直接抛）、存储被清满、
// 浏览器禁用本地存储，这三条路都会走到这里
let brokenSave = false, saveFail = 0;
try{
  rawSave = localStorage.getItem('qiqu-v1') || '';
  if(rawSave){
    const d = JSON.parse(rawSave);
    if(!d || typeof d!=='object' || Array.isArray(d)) throw new Error('存档不是对象');
    S = Object.assign(defaults(), d);
    normalize();
  }
}catch(e){
  brokenSave = !!rawSave;   // 读都读不出（localStorage 被禁用）时不算「存档坏了」，那是写不进去那一类
  try{ localStorage.setItem('qiqu-v1-broken', rawSave); }catch(x){}
  S = defaults();
}
// 盘上根本没档（全新设备、或家长刚清过数据）时也要把旗立上：normalize() 只在「读到了档」
// 那条路上跑，不补这一句，新档第一次落盘里就没有 rhymeGone，第二次开屏那次一次性清理会回头
// 抹掉孩子第一天唱出来的「已学」角标与今日那一格。没旧账可清，旗当场立上即可
if(!rawSave) S.rhymeGone = true;
/* ============ 两个窗口同时开（审查第九批） ============
   同一浏览器开两个窗口（PWA + 浏览器标签、或旧标签忘了关）时，两边各拿一份内存副本，谁最后写
   谁就把对方整份吞掉。改前实测：A 窗口 10 颗星 / 60 秒，B 窗口接着玩到 40 颗星 / 300 秒 /
   连击 9 天 / 读过 3 个故事并落盘；把 A 关掉 —— A 退出时的 pagehide 落盘把盘上退回
   10 颗星 / 60 秒 / 连击 3 天 / 已学 0 个，B 那一段进度全没了。旧窗口一直在玩时还会绕开家长限额
   （它心里的「今日已用」只有 60 秒，永远不弹休息屏）。
   做法：本窗口只承认「自己最后一次写进去的那份原文」。写盘前先看一眼盘上是不是还是那一份 ——
   不是就说明别的窗口写过，先跟随那一份（整份接管，不做字段合并：星星会花掉、限额会改小，
   max/union 这类合并会把家长刚调的设置吞回去），再继续自己的累计与落盘。
   只在整份替换存档的那几条路（导存档码、一键换回、清空）里才跳过接管：那是家长明说要换成这份。 */
let lastWritten = rawSave, multiTab = 0, remoteWrite = false;
function syncDiskBaseline(){ try{ lastWritten = localStorage.getItem('qiqu-v1') || ''; }catch(e){} }
function adoptDiskSave(raw){
  let d = null;
  try{ d = JSON.parse(raw); }catch(e){ return false; }
  if(!d || typeof d!=='object' || Array.isArray(d)) return false;
  S = Object.assign(defaults(), d);
  try{ normalize(); }catch(e){}
  lastWritten = raw;
  multiTab++;
  if(typeof window.__qAdopt === 'function'){ try{ window.__qAdopt(); }catch(e){} }
  return true;
}
// 别的窗口刚写过（storage 事件只通知对方，不通知写的那个）
function adoptIfRemote(){
  if(!remoteWrite) return false;
  remoteWrite = false;
  let cur = '';
  try{ cur = localStorage.getItem('qiqu-v1') || ''; }catch(e){ return false; }
  return cur !== lastWritten && adoptDiskSave(cur);
}
try{
  window.addEventListener('storage', e=>{ if(!e.key || e.key==='qiqu-v1') remoteWrite = true; });
}catch(e){}
function writeSave(){
  if(saveBlocked) return;
  let cur = '';
  try{ cur = localStorage.getItem('qiqu-v1') || ''; }catch(e){ return; }
  if(cur !== lastWritten) adoptDiskSave(cur);
  try{ const out = JSON.stringify(S); localStorage.setItem('qiqu-v1', out); lastWritten = out; }
  catch(e){ saveFail++; }
}
function save(){
  if(saveTimer) return;
  saveTimer = setTimeout(()=>{ saveTimer=0; writeSave(); }, 200);
}
function saveNow(){ clearTimeout(saveTimer); saveTimer=0; writeSave(); }
// 名字按「字」截，不按 UTF-16 单元截：导入码（手写 JSON 也认）里带 emoji 时，
// 直接 slice(0,6) 会把一对代理对从中间劈开，留下半个字符。首页渲染这种字符串会直接
// 把渲染进程弄崩（headless 实测 SIGILL），语音也念不出来。半个代理对直接丢掉
function clipName(s){
  const out = [];
  Array.from(String(s||'')).forEach(ch=>{
    if(out.length >= 6) return;
    const c = ch.codePointAt(0);
    if(c>=0xD800 && c<=0xDFFF) return;   // 没配对的半边，留着只会让下游出怪字符
    out.push(ch);
  });
  return out.join('');
}
// 孩子的名字：语音和文案里都会叫她名字，家长中心可改（默认「柠檬」）
function nick(){ const n = clipName((S.name||'柠檬').trim()); return n || '柠檬'; }
function nm(t){ return String(t).replace(/\{n\}/g, nick()); }
// 名字是家长手输的，进 HTML 前必须转义
function esc(t){ return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }
// 一句句念的时候跟着往下滚：下一句还完整露着就不动（省得开头白白晃一下），
// 等它被容器底边挡住时，把当前这句滚到正中 —— 下一句会露出一半，孩子知道还没念完。
// 诗词堂横屏是「4 行一栏、往右分栏」，下一句在右边不在下面，不适用这套，那边仍用就近滚动。
function revealNextLine(cur, box){
  if(!cur || !box) return;
  const nx = cur.nextElementSibling || cur;
  if(nx.getBoundingClientRect().bottom <= box.getBoundingClientRect().bottom - 2) return;
  try{ cur.scrollIntoView({block:'center', behavior: REDUCED?'auto':'smooth'}); }catch(e){}
}
const PRAISE = ['{n}真棒！','对啦！','{n}厉害！','找到了！'];
const ENCOURAGE = ['再试试。','再找找。','{n}再看看。'];
// 掌握度就这四个数：没玩过的起点、最近这一次占多大比重、「已掌握 / 需陪伴」两条线。
// 家长中心那句「答对涨几个百分点、答错降几个百分点」是拿这几个数算出来的（第二十七批），
// 所以改这里一定会让 _skill-check 的 S1 红 —— 不能再出现「写给家长的话与代码不是同一把尺子」
const SKILL_BASE = .6, SKILL_STEP = .3, SKILL_HI = .8, SKILL_LO = .45;
// 家长中心那句要打的两个数：从「没玩过」那个起点出发，答对/答错一次各挪几个百分点。
// 写成常量是为了屏上的话、代码里的算法、门里的判据三方是同一个来源（_skill-check S1 对账）
const SKILL_UP_PP = Math.round(SKILL_STEP*(1-SKILL_BASE)*100), SKILL_DOWN_PP = Math.round(SKILL_STEP*SKILL_BASE*100);
function skillOf(id){ return S.skill[id]==null ? SKILL_BASE : S.skill[id]; }
function recordSkill(id, ok){ S.skill[id] = Math.round((skillOf(id)*(1-SKILL_STEP) + (ok?1:0)*SKILL_STEP)*1000)/1000; }
// 一局里只把第一次错答记进技能值：孩子乱点时每一下都算失败，0.6 连点四次就掉到 0.14，
// 后面的内容会突然降级。返回 true 才出声，免得第二下把上一句鼓励当场掐断。
function noteWrong(bucket, id){
  if(!bucket.wrongSkill){ bucket.wrongSkill=true; recordSkill(id, false); save(); }
  // 用真实毫秒而不是系统时钟：墙钟被往回拧过之后 now-wrongAt 是个大负数，孩子答错该念的
  // 鼓励语会凭空少一句（第九批实测：倒拨 2 小时后的第一下答错直接不出声）
  const now = perfMs(), quiet = now - (bucket.wrongAt||0) < 600;
  bucket.wrongAt = now;
  return !quiet;
}
function levelOf(id){ const v = skillOf(id); return v>=SKILL_HI ? 2 : (v<=SKILL_LO ? 0 : 1); }
// 难度只由「年龄档 + 掌握度档」决定，抽成纯函数：家长中心「分龄适配」那六个数字由它现算
// （_design-check T5 对账）。原先那六个数是手抄在文案里的，adapt 里改一个数文案就假一次。
function adaptAt(small, lv){
  return {
    opts: small ? (lv===2?3:2) : (lv===0?3:4),
    countMax: small ? (lv===2?4:3) : (lv===0?5:10),
    shapePool: small ? (lv===2?4:3) : (lv===0?4:5),
    pairs: small ? (lv===2?4:3) : (lv===0?3:(lv===2?5:4))
  };
}
// 某一档年龄里三个掌握度档会把某个参数拉到几到几 —— 屏上那句「数到 3-4」就是这个区间
function adaptSpan(ageKey, field){
  const a = [0,1,2].map(lv => adaptAt(ageKey==='small', lv)[field]);
  const lo = Math.min(...a), hi = Math.max(...a);
  return lo===hi ? String(lo) : lo+'-'+hi;
}
function adapt(id){ return adaptAt(S.age==='small', levelOf(id)); }
// 可点目标的短边底线（自家定的线，比安卓建议的 48dp 略低）。_design-check T1 在 320/390 两个
// 视口逐屏实测：越过这条线、又不在下面那份例外清单里的，门直接红。
const TAP_FLOOR = 40;
// 全站刻意留在底线之下的可点目标，一共三条。id 给门认，name/why 给家长看（家长中心那张卡
// 的例外条数与名字都由这份清单现算，_design-check T3/T4 对账）：改这里文案跟着改，反过来
// 往清单里塞新例外而不改产品，门直接红。
const TAP_EXCEPTIONS = [
  {id:'musicKey', name:'音乐琴键', why:'窄屏上 8 个白键排不下，只能压窄'},
  {id:'wipeBtn', name:'「清空全部进度」那颗按钮', why:'危险操作，故意做小、再点一次才生效，防误触'},
  {id:'readLine', name:'逐句点读的那几行', why:'横屏时整篇要一屏摊开，一句的高度只能让给「整篇都在同一屏里」'}
];
// 一局里连错几次就把该点的亮起来：两处提示代码（选项题、排排队）与给家长看的那句话同源
const HINT_AFTER = 2;
// 自带「再听一遍」的内容屏清单。音乐和诗词/儿歌/汉字/故事四个列表页不在里面——它们只在进去时
// 念一句、屏上没有重听键（_design-check T7 逐屏实测，与这份清单不符就红，将来补键要一起改）
const REPLAY_SCREENS = ['animals','colors','counting','shapes','pattern','compare','sort','math',
  'shadow','mix','order','listen','feed','puzzle','memory'];
