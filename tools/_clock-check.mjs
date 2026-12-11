// 用法：node tools/_clock-check.mjs（要 Chromium，路径靠 CHROME_BIN）
// 时钟门（审查第八批）：家长限额与每日 60 颗星上限全靠「今天」这个概念，而「今天」来自一个
// 孩子就能拧动的系统时钟。这道门验三件事：
// ① 时长按真实流逝累计（主线程被语音引擎、音频解码或 GC 抢住时 setInterval 的迟到次会被合并掉，
//    实测改前「真实 20 秒里一次卡死 5 秒」只记进 16 秒，少算 4.0s = 20%，家长设的 15 分钟其实是 18 分钟）；
// ② 会话内 / 冷启动把日期往前跳、往后退，都不许白拿一整份当日额度（已用时长、今日已攒星、
//    延长分钟、归档、打卡五样都得站住），并且家长中心要写明；
// ③ 正常跨天（真过了一天）照旧归档 + 打卡，不误伤；clockJump 不进存档码；
// ④ 家长门冷却、重复句去重、答错鼓励语静音这三处短限速不吃系统时钟（审查第九批）。
// 探针在文档创建前用 Proxy 换掉全局 Date（new Date() / Date.now() 带偏移，其余语义不变），
// performance.now() 仍是真实流逝的时间 —— 这正是「去设置里改日期再回来」的效果。
// 全过退出 0，有不过退出 1；它参与 check.yml 的强制门。
import fs from 'fs';
import path from 'path';
import os from 'os';
import http from 'http';
import { spawn } from 'child_process';

const ROOT = path.join(import.meta.dirname, '..');
const CHROME_BIN = process.env.CHROME_BIN || '/usr/bin/chromium';
const DAY = 86400000;
const MIME = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.png': 'image/png',
  '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg', '.json': 'application/json', '.svg': 'image/svg+xml' };

const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  if (url === '/sw.js') { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('no sw here'); }
  const f = path.join(ROOT, url.replace(/^\/+/, '') || 'index.html');
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('404 ' + url);
  }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
const sleep = ms => new Promise(r => setTimeout(r, ms));

const CLOCK = `(function(){
  var ND = Date, off = 0, rawNow = ND.now.bind(ND);   // 先把原生 now 抓住：改 F.now 会改到 ND 自己身上，别自己递归
  function mk(args){ return args.length ? Reflect.construct(ND, args) : new ND(rawNow() + off); }
  window.Date = new Proxy(ND, {
    construct: function(t, args){ return mk(args); },
    apply: function(t, th, args){ return mk(args).toString(); },
    get: function(t, k){
      if(k === 'now') return function(){ return rawNow() + off; };
      var v = t[k];
      return typeof v === 'function' ? v.bind(t) : v;
    }
  });
  window.__off = function(v){ off = v; };
  window.__rawNow = rawNow;
  window.__err = [];
  window.addEventListener('error', function(e){ __err.push(String(e.message || e.error)); });
})();`;

const DRIVE = `(async function(){
  var DAY = 86400000;
  function sl(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }
  // 等一个「只有跑到下一拍 tick 才成立」的状态，最多等 maxMs，返回实际等了多久。
  // 云端实测（run 48342097247）固定等 1.5 秒会假红：C18 那次 seconds 还是 0 —— 主 tick 是
  // 1 秒一次的 setInterval，相位不由探针掌握，撞上 CI 上别的浏览器实例抢 CPU 时那一拍能迟到 1 秒以上。
  // 轮询不降低判据：等不到照样红，note 里带上实际等了多久。
  async function until(fn, maxMs){ var step = 200, t = 0; while(t < maxMs){ if(fn()) return t; await sl(step); t += step; } return t; }
  var out = {checks: {}, notes: []};
  function ck(name, ok, note){ out.checks[name] = !!ok; if(note !== undefined) out.notes.push((ok ? 'OK ' : 'NO ') + name + ' · ' + note); }
  function dayAgo(n){ var d = new Date(); d.setDate(d.getDate() - n); return ymd(d); }
  // 造一份「今天已经玩了一段」的档并落盘（等价于关掉应用之前的状态）
  function build(o){
    S = defaults(); normalize();
    S.limitMin = 10; S.extraMin = (o.extra || 0); S.stars = 100;
    S.today = freshToday(); S.today.seconds = (o.secs || 0); S.today.earnedStars = (o.earned || 0);
    if(o.streak) S.streak = o.streak;
    S.history = (o.hist || []).map(function(h){ return {date: h[0], sec: h[1], correct: 1, done: 1}; });
    saveNow();
    return JSON.parse(localStorage.getItem('qiqu-v1'));
  }
  // 冷启动：先把系统日期挪 offDays 天、重新对齐锚点（新会话没有跨会话的单调参考可用），再把盘上那份读回来
  function reopen(offDays){
    __off(offDays * DAY);
    clockAnchor();
    S = JSON.parse(localStorage.getItem('qiqu-v1')); normalize();
    return S;
  }

  await sl(300);
  try { S.sound = false; } catch(e) {}
  window.speak = function(){}; window.speakCn = function(){};

  ck('C0 门自身的函数在', typeof rollDay === 'function' && typeof dayRollSuspect === 'function'
    && typeof clockSkew === 'function' && typeof perfMs === 'function' && CLOCK_SLACK === 90000,
    'CLOCK_SLACK=' + CLOCK_SLACK);

  // ① 真实流逝才计时
  __off(0); clockAnchor();
  function freeze(ms){ var t = performance.now(); while(performance.now() - t < ms) {} }
  // 一个窗口里按 plan 把主线程同步卡死若干次。「一次 tick 加一秒」的旧写法只能数到真正跑到的
  // tick，卡掉的每一秒都永久丢失；按真实毫秒累计的写法最多只差窗口尾巴上那不满 1 秒。
  //
  // 两头都得对齐，否则量的不是同一段账：
  // ① 起点：tick 是「攒够 1000ms 才把整秒记进 today.seconds」，窗口若从两拍中间起算，上一段
  //    没入账的零头（余数 + 一拍间隔 + runner 抖动）会整段算进本窗口 —— 计入比真实还多。
  //    云端 run 48505798043 的 C1 就是这么假红的（真实 8.4s → 计入 10s，差 -1.6s；本机同一份
  //    代码差 -0.6s）。产品没多算一分：把窗口起点的未入账零头按在 1900ms 上，本机一字不差复现
  //    「真实 8.4s → 计入 10s（差 -1.6s）」。改成等一拍落下再取 t0 后，这条余数结构上被压到 1 秒内。
  // ② 尾巴：主 tick 跑到那一刻才结清，窗口收尾多半停在两次 tick 中间 —— 云端 run 48432175130
  //    的 C2 是反方向的假红（真实 8.2s → 计入 6s 差 2.2s，本机只差 0.2s）。等下一次落账再取数，
  //    分母也一起挪到那一刻。note 里保留「不等的话差 X 秒」这一列：本机实测 1.2~1.4 秒，
  //    已经贴着 1.5 秒的线，谁再把这段结清等待删掉，云端就会重演 C2。
  //
  // 卡死取 2.5 秒（原来是 4 秒）：补数上限是 5 秒，而「一次卡死」这一拍实际要结清的 dms =
  // 卡死时长 + 前面那一拍的间隔 + runner 抖动，4 秒那一档在云端正好顶到 5000ms 线上 ——
  // 一旦越过，产品按设计丢掉超出的那一段，判据自己造出一颗红。2.5 秒两头都留得下：
  // 旧写法在这一档仍然少算约 2.5~3.5 秒（>1.5 秒的线，红），dms 离 5 秒上限还有 1.5 秒余量。
  // 分母取产品自己落账的那一刻（app.js 的 lastReal，每次 tick 都把它拨到当下），不取探针的读数时刻：
  // 两头都改成「两次落账之间」以后，轮询的 50/200ms 不再进分母，云端再慢也不会把等待算成时长。
  function accounted(){ return S.today.seconds * 1000 + realAcc; }   // 只有 tick 会动这两个数
  async function waitFlush(maxMs){
    var a0 = accounted(), step = 50, t = 0;
    while(t < maxMs){ if(accounted() !== a0) return {ok: true, waited: t}; await sl(step); t += step; }
    return {ok: false, waited: t};
  }
  async function timing(name, plan, opt){
    opt = opt || {};
    var win = opt.win || 8000, okf = opt.ok || function(real, counted){ return Math.abs(real - counted) <= 1.5; };
    build({secs: 0}); S.limitMin = 0; saveNow(); clockAnchor();   // 不设限额，免得到点弹休息屏
    go('home');
    await sl(1200);
    var al = await waitFlush(6000);                   // ① 起点对齐到刚落账那一刻
    var t0 = performance.now(), s0 = S.today.seconds, r0 = Math.floor(realAcc), m0 = lastReal, i = 0, a0 = accounted();
    while(performance.now() - t0 < win){
      if(i < plan.length && performance.now() - t0 >= plan[i].at){ freeze(plan[i].ms); i++; continue; }
      await sl(100);
    }
    var realEnd = (performance.now() - t0) / 1000, cntEnd = S.today.seconds - s0;
    var w = await until(function(){ return (S.today.seconds - s0) !== cntEnd; }, 3000);   // ② 尾巴结清
    var real = (lastReal - m0) / 1000, counted = S.today.seconds - s0, accMs = (accounted() - a0) / 1000;
    var wall = (performance.now() - t0) / 1000;
    // 总账 = 整秒 + 还没入账的零头。两头都贴在落账瞬间读，它没有量化误差，量到的正是产品承认的毫秒数。
    // real - accMs = 产品没认下来的那一段：C1/C2 里它必须是 0（卡顿全补回来），C41 里它必须≈4 秒（上限在吃）。
    var loss = real - accMs, accf = opt.acc === false ? null : (opt.acc || function(l){ return Math.abs(l) <= 0.05; });
    if(accf) ck(name + ' · 总账（整秒+零头）与真实一致', al.ok && accf(loss),
      '落账间隔 ' + real.toFixed(2) + 's · 账面 ' + accMs.toFixed(2) + 's（少认 ' + loss.toFixed(2)
      + 's）· 计入 ' + counted + 's · 这一差就是产品没承认的那段（卡顿撞上补数上限 / 退回按 tick 计数丢拍 / 零头被丢）');
    ck(name, okf(real, counted) && al.ok, '真实 ' + real.toFixed(1) + 's → 计入 ' + counted + 's（差 '
      + (real - counted).toFixed(1) + 's）· 起点先等 ' + (al.ok ? al.waited + 'ms 落到一拍再开表（那时未入账 ' + r0
        + 'ms）' : '没等到落拍（' + al.waited + 'ms）')
      + ' · 窗口末再等 ' + w + 'ms 结清（表上走了 ' + wall.toFixed(1) + 's，不等的话差 ' + (realEnd - cntEnd).toFixed(1) + 's）· 收尾未入账 ' + Math.floor(realAcc) + 'ms');
    return {real: real, counted: counted, per: S.today.per, home: (S.today.per.home || {}).sec || 0};
  }
  await timing('C1 一次卡死不再少算时长', [{at: 2000, ms: 2500}]);
  // C2 用三档 2.5 秒而不是四档 1 秒：1 秒那一档正好被「在飞的那一拍」接住，退回「一次 tick 加一秒」
  // 的写法在 1 秒档几乎不掉秒（实测只差 0.2s），整数秒这一路就抓不到它；2.5 秒档每档掉约 1 秒。
  // 每档 2.5 秒也仍然够不着 5 秒补数上限（那一拍最多结清 2.5 + 一拍间隔 ≈ 3.5 秒）。
  var t2 = await timing('C2 反复卡顿（3×2.5 秒）不再少算时长',
    [{at: 1000, ms: 2500}, {at: 4500, ms: 2500}, {at: 8000, ms: 2500}], {win: 12000});
  // 计时窗口在首页跑（游戏屏的 5 秒定时器会中途 go('home')，把窗口切成两个屏，分母对不上）。
  // 分项时长只有 GAME_IDS 那 20 个屏才记，首页记不进 per —— 这是原有口径，这里顺手钉住它。
  ck('C3 分项时长键位齐全且不往首页乱记', Object.keys(t2.per).length === 20 && t2.home === 0,
    'per 键数 ' + Object.keys(t2.per).length + ' · per.home.sec=' + t2.home + ' · 合计 ' + t2.counted + 's');
  // 5 秒补数上限也得钉住（app.js 的 if(dms>5000) dms=5000）：渲染进程被冻过一大段（省电、切后台、
  // 语音引擎抢住）回来不能一口气把整段记进「今日已用」，否则家长设的 10 分钟一屏就烧完。
  // 这条故意站在「少算」那一侧：卡死 9 秒，真实 12 秒只该认 5 秒（少认 ≈4 秒）。
  // 证伪：摘掉上限 → 少认 0.0s（计入 12 = 真实 12）红；上限改小成 1 秒 → 少认 8 秒、只剩 4 秒入账，两条都红。
  await timing('C41 冻住 9 秒回来不一口气补满（5 秒补数上限站得住）', [{at: 300, ms: 9000}],
    {win: 11000, acc: function(l){ return l >= 3 && l <= 5; },
     ok: function(real, counted){ return counted >= 3 && real - counted >= 3; }});

  // ③ 会话内跳天：白拿额度必须挡住
  build({secs: 600, earned: 30, extra: 2, streak: {day: todayStr(), n: 12}, hist: [[dayAgo(1), 100]]});
  clockAnchor();
  var h0 = S.history.length, st0 = streakDays();
  go('home');
  __off(DAY);                        // 页面开着，孩子把日期调后一天
  var w4 = await until(function(){ return S.today.date === todayStr(); }, 6000);
  ck('C4 跳天后日历跟上新的一天', S.today.date === todayStr(), 'today.date=' + S.today.date + ' · todayStr()=' + todayStr() + ' · 等了 ' + w4 + 'ms');
  ck('C5 当日已用时长没被清零', S.today.seconds >= 600, 'seconds=' + S.today.seconds);
  ck('C6 今日已攒星与延长分钟没重置', S.today.earnedStars === 30 && S.extraMin === 2,
    'earnedStars=' + S.today.earnedStars + ' · extraMin=' + S.extraMin);
  ck('C7 凭空多出来的一天不写归档', S.history.length === h0, 'history ' + h0 + '→' + S.history.length);
  ck('C8 跳天不打卡（连击不涨）', streakDays() === st0 && S.streak.day === dayAgo(1),
    '连击 ' + st0 + '→' + streakDays() + ' · streak=' + JSON.stringify(S.streak));
  ck('C9 记下可疑跳变次数', S.clockJump === 1, 'clockJump=' + S.clockJump);
  go('parent'); renderParent();
  var ptxt = document.getElementById('wrap-parent').textContent;
  ck('C10 家长中心把这件事写给孩子家长看', /时间被改过 1 次/.test(ptxt), (ptxt.match(/时间被改过[^。]*。/) || ['没这段'])[0].slice(0, 40));
  var note = document.querySelector('#wrap-parent .clock-note');
  // 顺带钉住「这块是闭合的」：漏写 </div> 时浏览器会把后面的按钮行吞进来，看着像渲染正常，
  // 实际淡黄底和左橙条会框住整排按钮（第一轮写的时候就漏过这一个字符）
  ck('C11 提示块渲染出来、用墨字且自己是闭合的', !!note && getComputedStyle(note).color === 'rgb(74, 59, 50)'
    && !note.querySelector('.parent-actions, .p-btn') && !!note.nextElementSibling,
    note ? (getComputedStyle(note).color + ' 压 ' + getComputedStyle(note).backgroundColor
      + ' · 吞进按钮=' + !!note.querySelector('.parent-actions, .p-btn')) : '没渲染');
  ck('C12 跳天后每日上限只剩原来的名额', starRoom() === 30, '还剩 ' + starRoom());
  var g = 0; for (var i = 0; i < 50; i++) g += award(1, null);
  clearTimers();
  ck('C13 连点 50 次只到账 30 颗', g === 30 && S.stars === 130 && S.today.earnedStars === 60,
    '到账 ' + g + ' · 星星 ' + S.stars);
  // 把已用时长推回限额线上，再让 tick 走一步：休息屏必须立刻按住，不能因为跳了天就放人
  S.limitMin = 10; S.extraMin = 0; S.today.seconds = 600; hideRest(); go('home');
  var w14 = await until(function(){ return document.getElementById('rest').classList.contains('show'); }, 6000);
  ck('C14 跳天洗不掉「已经到点」', document.getElementById('rest').classList.contains('show') && S.today.seconds >= 600,
    '休息屏=' + document.getElementById('rest').classList.contains('show') + ' · seconds=' + S.today.seconds + ' · 等了 ' + w14 + 'ms');
  // 探针自己收尾：先把已用时长从限额线上拿开再收休息屏。只 hideRest 的话，排在后面的那个 tick
  // 会因为「还在限额线上」重新把 restActive 置上，后面的计数全被挡住（是探针状态，不是产品行为）
  S.today.seconds = 0; hideRest();
  await sl(1200); hideRest();

  // ④ 正常跨天不许误伤：昨天玩过、今天重开（和「页面开着走到午夜」走的是同一条 rollDay）
  __off(0); hideRest();
  build({secs: 300, earned: 10, streak: {day: todayStr(), n: 11}, hist: [[dayAgo(1), 100]]});
  reopen(1);
  ck('C15 正常跨天照旧归档重来', S.today.seconds === 0 && S.history.length === 2,
    'seconds=' + S.today.seconds + ' · history=' + S.history.length + ' · date=' + S.today.date);
  ck('C16 正常跨天不算改表', S.clockJump === 0, 'clockJump=' + S.clockJump);
  ck('C17 连击还接着（昨天打过卡）', streakDays() === 11, '连击=' + streakDays());
  // 第二十一批口径：当天累计满 60 秒才打卡，点开看一眼不再涨连击。把秒数放到 59，
  // 让主 tick 自己跨过 60 —— 主 tick 一秒一拍，不用真等一分钟
  S.today.seconds = 59;
  ck('C18 满 60 秒前不打卡', S.today.seconds === 59 && streakDays() === 11,
    'seconds=' + S.today.seconds + ' · 连击=' + streakDays());
  go('home');
  var w18 = await until(function(){ return S.today.seconds >= 60; }, 6000);
  ck('C19 跨过 60 秒那一刻打卡', S.today.seconds >= 60 && streakDays() === 12,
    'seconds=' + S.today.seconds + ' · 连击=' + streakDays() + ' · 等了 ' + w18 + 'ms');
  // 补卡与补基数走同一把尺子：上一局留下的档不满 60 秒，重开既不补卡（改前 seconds>0 就补）、
  // 计数器丢了时补基数也不把今天算进去（改前 {day:今天, n:昨天+1}，等于白送一天连击）
  S.today.seconds = 45; S.streak = {day: prevDay(todayStr()), n: 11}; normalize();
  var bk1n = streakDays();
  var bk1 = bk1n === 11 && S.streak.day === prevDay(todayStr());
  delete S.streak; S.history = [{date: prevDay(todayStr()), sec: 600, correct: 1, done: 1}]; normalize();
  var bk2 = S.streak.day === prevDay(todayStr()) && S.streak.n === 1;
  ck('C20 不满 60 秒的旧档不补卡、也不把今天算进连击', bk1 && bk2,
    '补卡：45 秒重开连击仍 ' + bk1n + '（应为 11） · 补基数：' + JSON.stringify(S.streak)
    + '（应为 ' + prevDay(todayStr()) + ' 起算 1 天，不含今天）');

  // ⑤ 冷启动往回退一天（拦不住的那条见下面的 note，不算断言）
  __off(0);
  build({secs: 600, earned: 50, streak: {day: todayStr(), n: 12}, hist: [[dayAgo(1), 100]]});
  var lim = reopen(3);
  out.notes.push('已知拦不住 · 杀掉应用再把日期往前调 3 天：today.seconds=' + lim.today.seconds
    + ' · 归档 ' + lim.history.length + ' 条 · clockJump=' + lim.clockJump
    + '（离线应用没有可信时钟，见 dayRollSuspect 注释与 §5）');
  __off(0);
  build({secs: 600, earned: 50, streak: {day: todayStr(), n: 12}, hist: [[dayAgo(1), 100]]});
  reopen(-1);
  ck('C21 日期倒退也判为改表', S.today.seconds === 600 && S.clockJump === 1, 'seconds=' + S.today.seconds + ' · clockJump=' + S.clockJump);
  ck('C22 倒退不抹掉既有连击', streakDays() === 12, '连击=' + streakDays() + ' · streak=' + JSON.stringify(S.streak));
  ck('C23 倒退不会写出未来日期的归档', S.history.every(function(h){ return h.date <= todayStr(); }),
    S.history.map(function(h){ return h.date; }).join(','));

  // ⑥ 没改表的时候不许产生误报
  __off(0); clockAnchor(); hideRest();
  build({secs: 120, streak: {day: todayStr(), n: 3}});
  var j0 = S.clockJump;
  go('home');
  var c22 = S.today.seconds;   // build 已经给了 120 秒，所以「玩过一拍」只能看它有没有往前走
  var w22 = await until(function(){ return S.today.seconds > c22; }, 6000);   // 真的要玩过一拍才算「零误报」，否则这条是空跑
  ck('C24 正常游玩零误报', S.today.seconds > c22 && S.clockJump === j0 && dayRollSuspect() === '' && Math.abs(clockSkew()) < CLOCK_SLACK,
    'seconds ' + c22 + '→' + S.today.seconds + ' · 等了 ' + w22 + 'ms · clockJump=' + S.clockJump + ' · skew=' + Math.round(clockSkew()) + 'ms');

  // ⑦ 格式与老存档：clockJump 是设备本地状态，不进存档码（换机恢复不该带过去）
  __off(0); clockAnchor();
  build({secs: 60, earned: 5, streak: {day: todayStr(), n: 2}});
  S.clockJump = 4; saveNow();
  var peek = await decodeSaveCode(await encodeSaveCode());
  ck('C25 clockJump 不进存档码', peek.clockJump === undefined && S.clockJump === 4,
    '码里 clockJump=' + peek.clockJump + ' · 本机 ' + S.clockJump);
  var old = {stars: 5, today: {date: dayAgo(1), seconds: 40, correct: 0, completions: 0, per: {}, picks: {}, items: []}, history: []};
  S = Object.assign(defaults(), old); delete S.clockJump; normalize();
  ck('C26 老存档缺这个字段不炸', S.clockJump === 0 && S.today.seconds === 0 && S.history.length === 1,
    'clockJump=' + S.clockJump + ' · history=' + S.history.length);
  ck('C27 缺字段那次跨天按正常归档（不判改表、不吞时长）',
    S.clockJump === 0 && S.today.seconds === 0 && S.history.length === 1 && S.history[0].sec === 40,
    'clockJump=' + S.clockJump + ' · seconds=' + S.today.seconds + ' · 归档 ' + JSON.stringify(S.history));

  // ===== 三处「拿墙钟当秒表」的短限速（审查第九批）=====
  // 家长门答错冷却、重复句去重、答错鼓励语静音，改前都用 Date.now() 算毫秒差：
  // 时间前调 → 冷却与静音当场失效（防爆破没了、两句叠着念）；时间倒拨 → 差值变成大负数，
  // 键盘一直判成「还在锁」（实测倒拨一小时后真实过 2.5 秒仍然按不动），该念的句子被判成「刚念过」。
  // 一律改走 perfMs()：页面活着的时候它只跟真实时间走，正是这类限速该用的参考。
  S.limitMin = 0; if(restActive) hideRest(); saveNow();
  function padAccepts(){ gateIn = '99'; var b = document.querySelector('#gatePad [data-k="C"]');
    b.click(); var ok = gateIn === ''; gateIn = ''; return ok; }
  async function wrongOnce(jumpMs, waitMs){
    clearTimeout(gateTimer); __off(0); openGate(function(){});
    var bs = document.querySelectorAll('#gatePad [data-k]');
    function tap(ch){ for(var i=0;i<bs.length;i++){ if(bs[i].dataset.k === ch){ bs[i].click(); return; } } }
    gateIn = '';
    var w = gateAns === '11' ? '22' : '11';
    tap(w[0]); tap(w[1]);
    var r = {lockVal: gateLockUntil, lockedNow: padAccepts()};
    if(jumpMs) __off(jumpMs);
    if(waitMs) await sl(waitMs);
    r.after = padAccepts();
    r.hint = $('#gateHint').textContent;
    closeGate();
    return r;
  }
  var g1 = await wrongOnce(0, 2500);
  ck('C28 答错后真实过 2.5 秒键盘恢复（锁定不是永久）', g1.lockedNow === false && g1.after === true,
    '锁定期内能按=' + g1.lockedNow + ' · 2.5 秒后能按=' + g1.after);
  var g2 = await wrongOnce(30000, 0);
  ck('C29 时间前调 30 秒不能提前解锁（2 秒防爆破站得住）', g2.lockedNow === false && g2.after === false,
    '前调 30 秒后立刻能按=' + g2.after + ' · 提示「' + g2.hint + '」');
  var g3 = await wrongOnce(-3600000, 2500);
  ck('C30 时间倒拨 1 小时不能把键盘锁死', g3.after === true,
    '倒拨后真实 2.5 秒能按=' + g3.after + ' · 提示「' + g3.hint + '」');
  ck('C31 锁定值来自单调时钟而不是 epoch 毫秒', g1.lockVal < 1e12, 'gateLockUntil=' + Math.round(g1.lockVal));

  __off(0);
  lastSay = ''; lastSayAt = 0;
  var d1 = dupSay('对啦');
  __off(3600000);
  var d2 = dupSay('对啦');
  ck('C32 墙钟前调 1 小时，同一句仍然只念一遍', d1 === false && d2 === true,
    '第一句出声=' + (d1 === false) + ' · 前调后第二句被去重=' + d2);
  __off(-3600000); await sl(1200);
  var d3 = dupSay('对啦');
  ck('C33 墙钟倒拨后真实过 1.2 秒，重复句还能出声', d3 === false, '这一句被吞=' + d3);
  __off(0);
  var bkw = {};
  var w1 = noteWrong(bkw, 'colors');
  __off(-7200000); await sl(1200);
  var w2 = noteWrong(bkw, 'colors');
  ck('C34 墙钟倒拨后真实过 1.2 秒，答错的鼓励语还能出声', w1 === true && w2 === true,
    '第一下出声=' + w1 + ' · 倒拨后 1.2 秒那下出声=' + w2);
  var bkw2 = {};
  __off(0);
  noteWrong(bkw2, 'colors');
  __off(7200000);
  var w4 = noteWrong(bkw2, 'colors');
  ck('C35 墙钟前调 2 小时，紧接着的第二下答错不会两句叠着念', w4 === false, '第二下又出声=' + w4);
  __off(0); clockAnchor();

  // ===== 延长封顶（第二十一批）：限额+延长合计不许越过 2 小时 =====
  // 存档入口：手改的码里 extraMin=999，normalize 按「还能延长多少」收回来（limitMin 顶到 LIMIT_MAX 时直接归 0）。
  // 第三十五批补两处（跨零点必红，逐字读数见 docs/当前状态.md §3.37）：
  // ① S.today 必须先摆成「今天」。上面那串跳天测试会把 S.today.date 留在过去那一天，于是 normalize
  //    走的是「真的跨天了 → 归档昨天 + 重来一天 → extraMin 归 0」那一路（实测日期停在昨天时 110→0，
  //    而日期是今天时 999→110），跟本题要问的「超额延长收不回来就丢掉」根本不是一件事——等于让一条
  //    判据的成败取决于跑到它时是几点。② 既然「跨天那一格另算」是产品有意的设计，就把它写成 cl3 钉住，
  //    而不是留在「恰好没撞上」的运气里。期望值 110 改成从 LIMIT_MAX 现算。
  S.limitMin = 10; S.extraMin = 999; S.today = freshToday(); normalize();
  var cl1 = S.extraMin, cl1d = S.today.date;
  S.limitMin = LIMIT_MAX; S.extraMin = 999; S.today = freshToday(); normalize();
  var cl2 = S.extraMin;
  // 昨天：按本地日历从 todayStr() 往前退一天（不用 Date.now() 毫秒差，跨夏令时/月末会算歪）
  var _d = new Date(todayStr() + 'T00:00:00'); _d.setDate(_d.getDate() - 1);
  var _p = function(n){ return (n < 10 ? '0' : '') + n; };
  var yday = _d.getFullYear() + '-' + _p(_d.getMonth() + 1) + '-' + _p(_d.getDate());
  S.limitMin = 10; S.extraMin = 110; S.today = freshToday(); S.today.date = yday; normalize();
  var cl3 = S.extraMin, cl3d = S.today.date;
  ck('C36 存档入口把超额延长收回到封顶内（跨天那一格另算，两边都钉住）', cl1 === LIMIT_MAX - 10 && cl2 === 0 && cl3 === 0,
    '今天(' + cl1d + ')：limitMin=10 999→' + cl1 + '（应 ' + (LIMIT_MAX - 10) + ' = LIMIT_MAX−10） · limitMin=' + LIMIT_MAX + ' 999→' + cl2 + '（应 0）'
    + ' · 日期停在昨天(' + yday + ')：110→' + cl3 + '（应 0，新的一天延长作废）· 归档后 today=' + cl3d);
  // 解锁路径（真链路，复用家长门的数字键盘）：合计已封顶时「家长解锁」不再延长、也不收休息屏；
  // 对照组没到顶时照旧 +5 收屏 —— 证明上一条不是「解锁按钮坏了」
  function tapAns(){
    var bs = document.querySelectorAll('#gatePad [data-k]');
    for(var i=0;i<bs.length;i++){ if(bs[i].dataset.k === gateAns[0]){ bs[i].click(); break; } }
    for(var j=0;j<bs.length;j++){ if(bs[j].dataset.k === gateAns[1]){ bs[j].click(); break; } }
  }
  S.limitMin = 10; S.extraMin = 110; S.today = freshToday(); S.today.seconds = 7200;
  showRest();
  var preExt = S.extraMin;
  $('#restUnlock').click(); tapAns();
  var cappedOk = S.extraMin === preExt && document.getElementById('rest').classList.contains('show')
    && $('#toast').textContent === '今天最多 2 小时，明天再来';
  var cappedNote = '封顶：延长 ' + preExt + '→' + S.extraMin + ' · 休息屏还开着='
    + document.getElementById('rest').classList.contains('show') + ' · 提示「' + $('#toast').textContent + '」';
  S.limitMin = 10; S.extraMin = 0; S.today = freshToday(); S.today.seconds = 600;
  showRest();
  $('#restUnlock').click(); tapAns();
  var freeOk = S.extraMin === 5 && !document.getElementById('rest').classList.contains('show');
  ck('C37 硬顶上解锁不再延长（没到顶的对照组照旧 +5 并收屏）', cappedOk && freeOk,
    cappedNote + ' · 对照：延长 0→' + S.extraMin + ' · 休息屏收了='
    + !document.getElementById('rest').classList.contains('show') + ' · 提示「' + $('#toast').textContent + '」');
  // 从家长中心退出走的是 leaveParent 的「反算再玩 5 分钟」：不掐 room 的话，limitMin=120 时
  // 反算出 need=5 又把 extraMin 顶出硬顶。真链路：家长中心的左上角返回（backStep → leaveParent）
  S.limitMin = 120; S.extraMin = 0; S.today = freshToday(); S.today.seconds = 7200;
  go('parent');
  $('#backBtn').click();
  var lpExt = S.extraMin, lpToast = $('#toast').textContent;
  var wlp = await until(function(){ return document.getElementById('rest').classList.contains('show'); }, 4000);
  ck('C39 从家长中心退出也守硬顶', lpExt === 0 && lpToast === '今日 2 小时已用完'
    && document.getElementById('rest').classList.contains('show'),
    '延长保持 ' + lpExt + '（改前反算成 5 就破顶） · 提示「' + lpToast + '」 · 回乐园 ' + wlp + 'ms 内重新弹休息屏');

  out.errors = window.__err;
  ck('C40 页面无脚本错误', window.__err.length === 0, window.__err.join(' | '));
  var keys = Object.keys(out.checks);
  out.total = keys.length;
  out.ok = keys.every(function(k){ return out.checks[k]; });
  out.verdict = out.ok ? 'PASS 全部通过（' + keys.length + ' 项）' : 'FAIL 有项没过';
  return JSON.stringify(out, null, 1);
})()`;

server.listen(0, '127.0.0.1', async () => {
  const port = server.address().port;
  const base = 'http://127.0.0.1:' + port;
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'qiqu-clock-'));
  const chrome = spawn(CHROME_BIN, ['--headless=new', '--disable-gpu', '--no-sandbox', '--no-first-run',
    '--user-data-dir=' + prof, '--remote-debugging-port=0', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  let log = '', code = 1;
  try {
    chrome.stderr.on('data', d => { log += d.toString('utf8'); });
    for (let i = 0; i < 200 && !/DevTools listening on ws:/.test(log); i++) await sleep(100);
    const m = /DevTools listening on (ws:\/\/127\.0\.0\.1:\d+\/\S+)/.exec(log);
    if (!m) throw new Error('没拿到 CDP 端口：' + log.slice(-300));
    const ws = new WebSocket(m[1]);
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('CDP ws 连不上')); });
    let seq = 0; const pend = new Map();
    ws.onmessage = ev => { const d = JSON.parse(ev.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } };
    const send = (method, params, sessionId) => new Promise((res, rej) => {
      const id = ++seq;
      pend.set(id, d => d.error ? rej(new Error(method + ': ' + JSON.stringify(d.error))) : res(d.result));
      ws.send(JSON.stringify({ id, method, params: params || {}, sessionId }));
      setTimeout(() => { if (pend.has(id)) { pend.delete(id); rej(new Error('CDP 超时 ' + method)); } }, 180000);
    });
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    await send('Page.enable', {}, sessionId);
    await send('Runtime.enable', {}, sessionId);
    await send('Page.addScriptToEvaluateOnNewDocument', { source: CLOCK }, sessionId);
    await send('Page.navigate', { url: base + '/index.html' }, sessionId);
    await sleep(1200);
    const r = await send('Runtime.evaluate', { expression: DRIVE, awaitPromise: true, returnByValue: true }, sessionId);
    if (r.exceptionDetails) throw new Error('页面异常：' + JSON.stringify(r.exceptionDetails.exception || r.exceptionDetails).slice(0, 400));
    const out = JSON.parse(r.result.value || '{}');
    (out.notes || []).forEach(n => console.log(n));
    Object.entries(out.checks || {}).forEach(([k, v]) => { if (!v) console.log('NO ' + k); });
    console.log('时钟门：' + (out.verdict || '没结论'));
    if ((out.errors || []).length) console.log('脚本错误：' + out.errors.slice(0, 5).join(' | '));
    code = out.ok ? 0 : 1;
  } catch (e) {
    console.error('探针失败：' + e.message);
    code = 1;
  } finally {
    chrome.kill(); server.close();
    try { fs.rmSync(prof, { recursive: true, force: true }); } catch (e) {}
  }
  process.exit(code);
});
