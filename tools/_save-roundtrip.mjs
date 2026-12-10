// 用法：node tools/_save-roundtrip.mjs（要 Chromium，路径靠 CHROME_BIN）
// 存档码的验收探针：真实页面里灌满存档 → 点「导出存档码」→ 清空 → 粘回「从存档码恢复」
// → 星星 / 贴纸 / 成就 / 连玩天数逐项比对；再验一份旧格式（纯 JSON、字段名不变）的码；
// 脏 history（同一天两条 + 乱序 + 未来日期）导入后必须合成一格、升序、趋势图不画未来；
// 老引擎（没有 Compression/DecompressionStream 的 iOS 14.1–16.3）必须打得开新机器导的 QK1，
// 码长度有上限（死重字段不许回来），膨胀过 4MB 的坏码必须被拒；
// 最后把码改一位，导入必须明确报错且现有存档一位不动。
// 只打印一份 JSON 结论；全过退出 0，有不过退出 1。它不参与 _selfcheck 的盖章。
import fs from 'fs';
import path from 'path';
import os from 'os';
import { execFileSync } from 'child_process';

const ROOT = path.join(import.meta.dirname, '..');
const CHROME_BIN = process.env.CHROME_BIN || (typeof process.getBuiltinModule === 'function'
  ? ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
     '/usr/bin/chromium-browser', '/usr/bin/chromium', '/usr/bin/google-chrome', '/snap/bin/chromium',
     '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => process.getBuiltinModule('fs').existsSync(p))
  : 'chrome') || 'chrome';
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

const probe = `<script>
window.__err = [];
window.addEventListener('error', function(e){ __err.push(String(e.message || e.error)); });
window.addEventListener('unhandledrejection', function(e){ __err.push('REJECT ' + String(e.reason && e.reason.message || e.reason)); });

function waitFor(fn, ms, what){
  return new Promise(function(res, rej){
    var t0 = Date.now(), tries = 0;
    (function tick(){
      tries++;
      var v = false;
      try{ v = fn(); }catch(e){ rej(e); return; }
      if(v) return res(v);
      if(Date.now() - t0 > (ms || 8000)) return rej(new Error('等不到：' + what));
      setTimeout(tick, 20);
    })();
  });
}
function dump(o){
  var p = document.createElement('pre');
  p.id = 'geo';
  p.textContent = JSON.stringify(o, null, 1);
  document.body.appendChild(p);
}
function dayAgo(n){
  var d = new Date(); d.setDate(d.getDate() - n); return ymd(d);
}
function snapshot(){
  return {
    stars: S.stars, earned: S.earned,
    stickers: S.stickers.slice().sort(),
    ach: Object.keys(S.ach).sort(),
    learned: {story: S.learned.story.slice().sort(), poem: S.learned.poem.slice().sort(), rhyme: S.learned.rhyme.slice().sort(), hanzi: S.learned.hanzi.slice().sort()},
    streak: streakDays(),
    name: S.name, age: S.age, sound: S.sound, limitMin: S.limitMin, extraMin: S.extraMin, orient: S.orient,
    theme: S.theme, themes: S.themes.slice().sort(), skill: S.skill,
    today: {date: S.today.date, seconds: S.today.seconds, correct: S.today.correct, completions: S.today.completions, earnedStars: S.today.earnedStars, capSaid: S.today.capSaid},
    historyLen: S.history.length,
    historyDates: S.history.map(function(h){ return h.date; })
  };
}
function clearAll(){
  S = defaults();
  normalize();
  saveNow();
}
function seed(){
  var t = freshToday();
  t.seconds = 180; t.correct = 12; t.completions = 3; t.items = ['s1', 's2'];
  t.earnedStars = 17; t.capSaid = true;
  t.per.animals = {sec: 60, correct: 6, done: 2};
  t.per.poem = {sec: 120, correct: 6, done: 1};
  S = Object.assign(defaults(), {
    stars: 77, earned: 150,
    stickers: STICKERS.slice(0, 3).map(function(x){ return x.key; }),
    age: 'big', sound: false, limitMin: 20, extraMin: 5, orient: 'landscape', name: '测试宝',
    learned: {
      story: STORIES.slice(0, 2).map(function(x){ return x.id; }),
      poem: POEMS.slice(0, 3).map(function(x){ return x.id; }),
      rhyme: RHYMES.slice(0, 2).map(function(x){ return x.id; }),
      hanzi: HANZI.slice(0, 2).map(function(x){ return x.id; })
    },
    skill: {animals: 0.9, poem: 0.42},
    history: [
      {date: dayAgo(2), sec: 300, correct: 9, done: 2, skill: {animals: 0.7}},
      {date: dayAgo(1), sec: 240, correct: 7, done: 2, skill: {animals: 0.8}}
    ],
    themes: ['cream', 'ocean'], theme: 'ocean',
    ach: (function(){ var o = {}; o[ACH[0].id] = '2026-01-01'; return o; })(),
    today: t
  });
  normalize();
  checkAch();
  saveNow();
  S.__secret = '13800000000';
}
function exportViaUI(){
  document.querySelector('#wrap-parent [data-action="backup-export"]').click();
  return waitFor(function(){ var el = document.getElementById('backupOut'); return el && el.value && el.value.length > 20 ? el.value : false; }, 10000, '导出码');
}
function clickImport(){ var b = document.querySelector('#wrap-parent [data-action="backup-import"]'); if(b) b.click(); }
function armBox(code){
  var box = document.getElementById('backupIn');
  if(!box) throw new Error('找不到粘贴框');
  // 先把提示清空再点：上一节的导入尾巴可能比这一节的断言晚到（实测 20 次里碰上 1 次），
  // 那种时候「等星星到位」会立刻返回，量到的却是上一条提示，判据看着像产品坏了其实是探针在抢跑
  var m0 = document.getElementById('backupMsg');
  if(m0) m0.textContent = '';
  box.value = code;
}
// 只点一次（用来验「第一次点击只确认、不动存档」）
function importOnceUI(code){ armBox(code); clickImport(); }
// 走完两段：本机有进度时第一次点击只弹确认，这里替家长再点一次，最后等本次结论
function importViaUI(code){
  armBox(code); clickImport();
  return waitFor(function(){ return /已恢复|没有导入|恢复会整份覆盖/.test(msg()); }, 10000, '导入第一段')
    .then(function(){ if(/恢复会整份覆盖/.test(msg())) clickImport(); return true; })
    .catch(function(){ return false; });
}
function msg(){ var el = document.getElementById('backupMsg'); return el ? el.textContent : ''; }
// 等本次导入写出结论（成功或失败都算结论）。等不到也只返回，让断言报 NO，
// 别把整条探针带崩——上一版就是拿「星星到位」当条件，偶尔抢在提示写出来之前返回
function waitSay(ms){
  return waitFor(function(){ return /已恢复|没有导入|已换回/.test(msg()); }, ms || 10000, '导入结论').catch(function(){ return false; });
}

async function run(){
  var out = {checks: {}, notes: [], errors: window.__err};
  function ck(name, ok, note){ out.checks[name] = !!ok; if(note) out.notes.push((ok ? 'OK ' : 'NO ') + name + ' · ' + note); }

  // 0. 页面与函数就绪
  await waitFor(function(){ return typeof S !== 'undefined' && typeof renderParent === 'function' && typeof defaults === 'function'; }, 8000, '应用启动');
  go('parent');
  await waitFor(function(){ return document.querySelector('#wrap-parent [data-action="backup-export"]'); }, 8000, '家长中心渲染');
  ck('家长中心有导出/恢复按钮', !!document.querySelector('[data-action="backup-export"]') && !!document.querySelector('[data-action="backup-import"]'));

  // 1. 灌满存档并记录
  seed();
  var before = snapshot();
  ck('灌满存档', before.stars === 77 && before.stickers.length === 3 && before.ach.length > 0 && before.streak >= 3,
    '星星 ' + before.stars + ' · 贴纸 ' + before.stickers.length + ' · 成就 ' + before.ach.length + ' · 连续 ' + before.streak + ' 天');

  // 2. 导出
  var code = await exportViaUI();
  ck('导出码是 QK1（有压缩）', /^QK1:[A-Za-z0-9_-]+\\.[0-9a-f]{8}$/.test(code), '长度 ' + code.length);
  ck('码短到能发微信', code.length < 6000, '长度 ' + code.length + ' 字符（上限按 6000 看）');

  // 3. 导出只带白名单键，不带隐私字段
  var peek = await decodeSaveCode(code);
  ck('导出不带未知/隐私字段', !('__secret' in peek) && peek.stars === 77, '解出的键 ' + Object.keys(peek).length + ' 个');

  // 4. 清空
  clearAll();
  var cleared = snapshot();
  ck('清空成功', cleared.stars === 0 && cleared.stickers.length === 0 && cleared.streak === 0,
    '星星 ' + cleared.stars + ' · 连续 ' + cleared.streak + ' 天');

  // 5. 粘回导入
  importViaUI(code);
  await waitSay();
  var after = snapshot();
  var same = JSON.stringify(before) === JSON.stringify(after);
  ck('星星/贴纸/成就/连玩天数逐项相等', same, same ? '全字段一致' : '差异：' + JSON.stringify({before: before, after: after}).slice(0, 600));
  var ls = null;
  try{ ls = JSON.parse(localStorage.getItem('qiqu-v1')); }catch(e){}
  ck('导入已落盘 qiqu-v1', ls && ls.stars === before.stars && ls.stickers.length === before.stickers.length,
    ls ? ('localStorage 星星 ' + ls.stars + ' · 贴纸 ' + ls.stickers.length) : 'localStorage 读不到');
  ck('导入提示是成功', /已恢复/.test(msg()), msg());

  // 6. QK0（没有 CompressionStream 时的退路）
  var savedCS = window.CompressionStream;
  window.CompressionStream = undefined;
  // 用真实存在的贴纸：导入会清掉不认识的 key（防止伪造「贴纸全收集」），
  // 拿 only-one 这种假 key 测往返，测到的是清洗逻辑而不是导出/导入
  S.stars = 314; S.stickers = [STICKERS[0].key]; saveNow();
  var code0 = await exportViaUI();
  window.CompressionStream = savedCS;
  ck('无压缩环境导出 QK0', /^QK0:[A-Za-z0-9_-]+\\.[0-9a-f]{8}$/.test(code0), '长度 ' + code0.length);
  clearAll();
  importViaUI(code0);
  await waitSay();
  ck('QK0 能读回', S.stars === 314 && S.stickers.length === 1 && S.stickers[0] === STICKERS[0].key, '星星 ' + S.stars + ' · 贴纸 ' + S.stickers.join(','));

  // 7. 旧格式：纯 JSON、同名字段
  var legacy = {
    stars: 9, earned: 12, stickers: [STICKERS[0].key], age: 'small', sound: false, limitMin: 20, extraMin: 0,
    orient: 'auto-landscape', name: '旧包',
    learned: {story: [STORIES[0].id], poem: [], rhyme: [], hanzi: []},
    skill: {animals: 0.8},
    history: [{date: dayAgo(1), sec: 120, correct: 4, done: 1, skill: {animals: 0.6}}],
    themes: ['cream'], theme: 'cream', ach: (function(){ var o = {}; o[ACH[0].id] = '2026-01-01'; return o; })(),
    today: {date: todayStr(), seconds: 30, correct: 2, completions: 0, bonus: false, items: [], per: {}, picks: {}, rec: ''}
  };
  clearAll();
  importViaUI(JSON.stringify(legacy));
  await waitSay();
  ck('旧格式纯 JSON 能读', S.stars === 9 && S.name === '旧包' && S.stickers[0] === legacy.stickers[0]
    && S.learned.story[0] === legacy.learned.story[0] && S.today.seconds === 30 && S.theme === 'cream',
    '星星 ' + S.stars + ' · 名字 ' + S.name + ' · 今日秒数 ' + S.today.seconds);
  ck('旧格式导入提示是成功', /已恢复/.test(msg()), msg());

  // 8. 脏 history：同一天两条 + 乱序 + 比今天还晚 → 合成一格、按日期升序、趋势图不画未来那天
  //    （改过系统时间、出国换时区、手改存档码都会留下这种数据，家长报告直接被画乱）
  var dirty = JSON.parse(JSON.stringify(legacy));
  dirty.stars = 44; dirty.name = '脏档';
  dirty.history = [
    {date: dayAgo(2), sec: 300, correct: 9, done: 2, skill: {}},
    {date: dayAgo(1), sec: 240, correct: 7, done: 2, skill: {}},
    {date: dayAgo(6), sec: 60, correct: 1, done: 1, skill: {}},
    {date: dayAgo(1), sec: 100, correct: 3, done: 1, skill: {}},
    {date: dayAgo(-3), sec: 90, correct: 2, done: 1, skill: {}}
  ];
  clearAll();
  importViaUI(JSON.stringify(dirty));
  await waitSay();
  var hd = S.history.map(function(h){ return h.date; });
  var dup = S.history.filter(function(h){ return h.date === dayAgo(1); });
  ck('脏 history 同一天合成一格（时长累加不丢）', dup.length === 1 && dup[0].sec === 340 && dup[0].correct === 10 && dup[0].done === 3 && hd.length === 4,
    dayAgo(1) + ' 共 ' + dup.length + ' 条 · history ' + hd.length + ' 条');
  ck('脏 history 按日期升序', hd.join() === hd.slice().sort().join(), hd.join(','));
  go('parent');
  var fmt = function(d){ return String(d).slice(5).replace('-', '/'); };
  var bars = Array.from(document.querySelectorAll('#wrap-parent .chart-row .cl')).map(function(e){ return e.textContent.trim(); })
    .filter(function(t){ return /^[0-9]{2}\\/[0-9]{2}$/.test(t); });
  ck('趋势图不画比今天还晚的那天', bars.indexOf(fmt(dayAgo(-3))) < 0 && bars.length === 4, '柱子：' + bars.join(' | '));
  ck('趋势图最后一根是今天', bars.length > 0 && bars[bars.length - 1] === fmt(todayStr()), bars[bars.length - 1]);

  // 9. 存档瘦身：归档不再写 skill 快照
  //    （第六批实测：90 天存档里光这份没人读的快照就占 49606/56708 字符 = 87.5%，老引擎导出的裸 JSON 因此撑到 7.5 万字符）
  clearAll();
  // 按改前的真实形状灌：archiveDay 以前每天存一整份 S.skill（实测 20 个键、566 字符/天）
  var oldSnap = {}; GAME_IDS.forEach(function(id){ oldSnap[id] = 0.5; });
  for(var dd=90; dd>=1; dd--){ S.history.push({date: dayAgo(dd), sec: 300+dd, correct: 6, done: 2, skill: Object.assign({}, oldSnap)}); }
  S.stars = 800; S.earned = 900; S.name = '大档'; normalize(); saveNow();
  var hkeys = Object.keys(S.history[0] || {}).sort().join(',');
  var jsonLen = JSON.stringify(S).length;
  ck('90 天大档里不再留 skill 快照', hkeys === 'correct,date,done,sec' && S.history.length === 90,
    'history ' + S.history.length + ' 条 · 首条键 ' + hkeys + ' · 全量 JSON ' + jsonLen + ' 字符');
  var qk1 = await encodeSaveCode();
  ck('新机器导出的 QK1 码短到能发（<8000 字符）', qk1.length < 8000, 'QK1 ' + qk1.length + ' 字符');

  // 10. 老 Safari（iOS 14.1–16.3 连 DecompressionStream 都没有）必须打得开别的机器导的 QK1，
  //     否则 README 声明支持的那批设备上，唯一换机途径是断的（兜底见 js/meta.js 的 inflateRawJS）
  var keepC = window.CompressionStream, keepD = window.DecompressionStream;
  var backOld = null, codeOld = null, errOld = null;
  try{
    delete window.CompressionStream; delete window.DecompressionStream;
    backOld = await decodeSaveCode(qk1);            // 老机器读新码
    codeOld = await encodeSaveCode();               // 老机器导出的只能退回 QK0
  }catch(e){ errOld = String(e && e.message || e); }
  window.CompressionStream = keepC; window.DecompressionStream = keepD;
  ck('老引擎（两个 stream 都没有）能解开新机器的 QK1', !errOld && !!backOld,
    errOld ? '报错：' + errOld : '解出字段 ' + Object.keys(backOld || {}).length + ' 个');
  ck('老引擎解出来的字段逐项相等', !!backOld && backOld.stars === 800 && (backOld.history || []).length === 90
    && Object.keys((backOld.history || [])[0] || {}).sort().join(',') === 'correct,date,done,sec',
    backOld ? ('stars=' + backOld.stars + ' · history=' + (backOld.history || []).length + ' 条') : '没解出来');
  ck('老引擎导出的 QK0 码还在能粘贴的范围（≤12000 字符）', /^QK0:/.test(String(codeOld)) && codeOld.length <= 12000,
    String(codeOld).slice(0, 4) + ' 共 ' + String(codeOld).length + ' 字符');

  // 10b. 真走一遍家长的操作：粘贴 → 点「导入」，不是只测解码函数
  clearAll();
  delete window.DecompressionStream;
  importViaUI(qk1);
  var oldImport = null;
  await waitSay(12000);
  window.DecompressionStream = keepD;
  if(S.stars === 800) oldImport = snapshot();
  ck('老引擎走 UI 导入 QK1 也真的恢复', !!oldImport && oldImport.stars === 800 && oldImport.historyLen === 90 && oldImport.name === '大档',
    oldImport ? ('星星 ' + oldImport.stars + ' · history ' + oldImport.historyLen + ' 条 · 提示 ' + msg().slice(0, 28)) : '没恢复 · 提示：' + msg().slice(0, 40));

  // 10c. 兜底解压本身：与原生结果必须逐字节一致，且坏码不能把内存撑爆
  var same = false, jsLen = -1, natLen = -1;
  try{
    var body10 = b64urlToBytes(qk1.slice(4, qk1.lastIndexOf('.')));
    var viaJS = inflateRawJS(body10), viaNative = await inflateRaw(body10);
    jsLen = viaJS.length; natLen = viaNative.length; same = jsLen === natLen;
    for(var q=0; same && q<jsLen; q++) if(viaJS[q] !== viaNative[q]) same = false;
  }catch(e){ out.notes.push('DATA 兜底比对出错：' + String(e && e.message || e)); }
  ck('纯 JS 兜底与原生解压逐字节一致', same, 'JS ' + jsLen + ' 字节 vs 原生 ' + natLen + ' 字节');
  var payloads = ['', 'a', '哈哈😀'.repeat(3), JSON.stringify(S.history).slice(0, 900), new Array(70000).join('x'), new Array(40000).fill('奇趣').join('')];
  var mixOK = true, mixNote = [];
  for(var pi=0; pi<payloads.length; pi++){
    var rawP = new TextEncoder().encode(payloads[pi]);
    var z = await deflateRaw(rawP);
    if(!z){ mixOK = false; mixNote.push(pi + ':压不出'); continue; }
    var a = inflateRawJS(z), sameP = a.length === rawP.length;
    for(var k2=0; sameP && k2<rawP.length; k2++) if(a[k2] !== rawP[k2]) sameP = false;
    if(!sameP){ mixOK = false; mixNote.push(pi + ':第 ' + k2 + ' 字节起不一致'); }
  }
  ck('兜底解压对 6 种负载都还原（存储块/固定码/动态码/代理对/7 万重复）', mixOK, mixNote.join(' | ') || '6/6 一致');
  var bombMsg = null;
  try{
    var big = new TextEncoder().encode(new Array(5*1024*1024 + 1).join('a'));   // 5MB 同一字符，压完只有几 KB
    var zb = await deflateRaw(big);
    var bombCode = 'QK1:' + bytesToB64url(zb) + '.' + fnv1a(zb);
    var keepD2 = window.DecompressionStream;
    delete window.DecompressionStream;                                          // 逼纯 JS 那条路也得拦住
    try{ await decodeSaveCode(bombCode); }catch(e){ bombMsg = String(e && e.message || e); }
    window.DecompressionStream = keepD2;
  }catch(e){ bombMsg = '构造失败：' + String(e && e.message || e); }
  ck('膨胀过 4MB 的坏码被拒（不把浏览器撑爆）', !!bombMsg && /过大|4MB/.test(bombMsg), bombMsg || '竟然解开了');

  // 11. 证伪：改一位，必须报错且现有存档不动
  clearAll();
  S.stars = 4321; S.stickers = ['keep-me']; saveNow();
  var beforeBad = snapshot();
  var body = code.slice(4, code.lastIndexOf('.'));
  var cut = 4 + Math.floor(body.length / 2);
  var badChar = code.charAt(cut) === 'A' ? 'B' : 'A';
  var bad = code.slice(0, cut) + badChar + code.slice(cut + 1);
  importViaUI(bad);
  await waitSay();
  var afterBad = snapshot();
  var lsBad = null;
  try{ lsBad = JSON.parse(localStorage.getItem('qiqu-v1')); }catch(e){}
  ck('改一位后明确报错', /没有导入/.test(msg()) && /校验/.test(msg()), msg());
  ck('坏码不吞现有存档', JSON.stringify(beforeBad) === JSON.stringify(afterBad) && lsBad && lsBad.stars === 4321,
    '内存星星 ' + S.stars + ' · 盘上星星 ' + (lsBad && lsBad.stars));

  // 12. 写不进本地存储必须说出来（Safari 无痕模式、禁用本地存储、存储被清满）
  //     以前 writeSave 的 catch 是空的：孩子玩了几周，某次打开星星全空，家长只会以为应用吞了数据
  clearAll();
  S.stars = 55; saveNow();
  go('parent');
  ck('正常能存时不显示告警', !document.querySelector('#wrap-parent .save-warn'), document.querySelector('#wrap-parent .save-warn') ? '不该出现却出现了' : '没有告警块');
  var realSet = Storage.prototype.setItem;
  Storage.prototype.setItem = function(){ throw new DOMException('exceeded the quota', 'QuotaExceededError'); };
  saveNow(); saveNow();
  ck('写失败会数得下来', saveFail >= 2, 'saveFail=' + saveFail);
  go('parent');
  var warnEl = document.querySelector('#wrap-parent .save-warn');
  ck('家长中心明说「这台设备现在存不住存档」', !!warnEl && /存不住/.test(warnEl.textContent) && /导出存档码/.test(warnEl.textContent),
    warnEl ? warnEl.textContent.slice(0, 44) : '没有这块告警');
  ck('写失败不影响内存里的进度', S.stars === 55, '星星 ' + S.stars);
  brokenSave = true; renderParent();
  var warnEl2 = document.querySelector('#wrap-parent .save-warn');
  ck('存档读坏那条也说得清（并点明旧数据没删）', !!warnEl2 && /坏的/.test(warnEl2.textContent) && /qiqu-v1-broken/.test(warnEl2.textContent),
    warnEl2 ? warnEl2.textContent.slice(-46) : '没有这块告警');
  brokenSave = false;
  Storage.prototype.setItem = realSet;
  clearAll();
  var lsOk = null;
  try{ lsOk = JSON.parse(localStorage.getItem('qiqu-v1')); }catch(e){}
  ck('恢复写入后存档又能落盘', !!lsOk && lsOk.stars === 0, lsOk ? '盘上星星 ' + lsOk.stars : '读不到 qiqu-v1');

  // 13. 连续打卡天数不能封顶在归档窗口（改前从 history 往回数，实测连打 400 天仍写「连续 91 天」）
  clearAll();
  var ds = [];
  for(var di=399; di>=0; di--){ var dd = new Date(); dd.setDate(dd.getDate()-di); ds.push(ymd(dd)); }
  ds.forEach(function(x){ streakMark(x); });
  ck('连打 400 天算得出 400（不再封顶 91）', streakDays() === 400,
    'streakDays()=' + streakDays() + ' · 计数器 ' + JSON.stringify(S.streak) + ' · 归档 ' + S.history.length + ' 天');
  ck('连击与归档窗口解耦（存档没为它多留一天）', S.history.length === 0, 'history ' + S.history.length + ' 条');
  // 中间断一天 → 从断点后重计
  clearAll();
  ds.forEach(function(x, ix){ if(ix !== 150) streakMark(x); });
  ck('断一天后从断点重计', streakDays() === ds.length - 151, 'streakDays()=' + streakDays() + '（应为 ' + (ds.length-151) + '）');
  // 老存档没有这个字段：先按窗口回数补基数，之后还能继续往上涨
  clearAll();
  var oldHist = [];
  for(var oi=200; oi>=1; oi--){ oldHist.push({date: dayAgo(oi), sec: 400, correct: 3, done: 2}); }
  S = Object.assign(defaults(), {history: oldHist, today: freshToday()});
  S.today.seconds = 200;
  delete S.streak;
  normalize();
  ck('老档补出的基数不超过窗口（91 封顶）', streakDays() > 0 && streakDays() <= 91, '补出 ' + streakDays());
  S.streak = {day: dayAgo(1), n: 91}; streakMark(todayStr());
  ck('补完之后还能继续往上涨', streakDays() === 92, 'streakDays()=' + streakDays() + ' · ' + JSON.stringify(S.streak));
  ck('坏形状的连击计数器收得住', (function(){
    S.streak = [1,2]; normalize(); var a = streakDays();
    S.streak = {day:'不是日期', n:'很多'}; normalize(); var b = streakDays();
    S.streak = {day: dayAgo(1), n: -3}; normalize(); var c = streakDays();
    return typeof a === 'number' && typeof b === 'number' && typeof c === 'number' && c >= 0;
  })(), '数组/坏日期/负数都能收');

  // 14. 恢复是整份覆盖：有东西可丢时先要一次确认，覆盖后当场能换回（改前一次点击就没了）
  clearAll();
  S.stars = 800; S.earned = 1200; S.stickers = STICKERS.slice(0, 3).map(function(x){ return x.key; });
  for(var ri=90; ri>=1; ri--){ S.history.push({date: dayAgo(ri), sec: 600, correct: 4, done: 3}); }
  S.today.seconds = 400; streakMark(todayStr()); normalize(); checkAch(); saveNow();
  var richSnap = JSON.stringify(snapshot());
  var richRaw = JSON.stringify(S);
  S = Object.assign(defaults(), {stars: 12, earned: 20, history: [{date: dayAgo(95), sec: 400, correct: 2, done: 2}]});
  normalize();
  var oldCode = await encodeSaveCode();
  S = JSON.parse(richRaw); normalize(); saveNow();
  go('parent');
  ck('家长中心写明恢复是整份覆盖', /整份覆盖/.test(document.getElementById('wrap-parent').textContent),
    (document.getElementById('wrap-parent').textContent.match(/[^。]*整份覆盖[^。]*。/)||[''])[0].slice(0, 50));
  importOnceUI(oldCode);
  await waitFor(function(){ return /恢复会整份覆盖/.test(msg()); }, 8000, '确认提示').catch(function(){ return false; });
  ck('有进度时第一次点击不覆盖', S.stars === 800 && S.history.length === 90, '星星仍 ' + S.stars + ' · 归档仍 ' + S.history.length);
  ck('确认提示把会丢什么念给家长听', /星星 800/.test(msg()) && /归档 90 天/.test(msg()), msg().slice(0, 46));
  ck('按钮改成再点一次确认覆盖', /确认/.test((document.querySelector('[data-action="backup-import"]')||{textContent:''}).textContent),
    (document.querySelector('[data-action="backup-import"]')||{textContent:''}).textContent.trim());
  var lsKeep = null;
  try{ lsKeep = JSON.parse(localStorage.getItem('qiqu-v1')); }catch(e){}
  ck('确认期间盘上的存档没动', !!lsKeep && lsKeep.stars === 800, lsKeep ? '盘上星星 ' + lsKeep.stars : '读不到');
  clickImport();
  await waitSay(12000);
  var undoBtn = document.querySelector('#wrap-parent [data-action="backup-undo"]');
  ck('第二次点击才真覆盖', S.stars === 12 && S.history.length === 1, JSON.stringify(snapshot().stars) + ' · 归档 ' + S.history.length);
  ck('覆盖后当场给一条换回', !!document.querySelector('#wrap-parent .undo-row') && !!undoBtn,
    undoBtn ? undoBtn.textContent.trim() : '没有换回按钮');
  undoBtn && undoBtn.click();
  await waitSay(12000);
  ck('换回后逐项等于覆盖前那一份', JSON.stringify(snapshot()) === richSnap, JSON.stringify(snapshot()).slice(0, 120));
  var lsBack = null;
  try{ lsBack = JSON.parse(localStorage.getItem('qiqu-v1')); }catch(e){}
  ck('换回也落到了盘上', !!lsBack && lsBack.stars === 800 && lsBack.history.length === 90,
    lsBack ? '盘上星星 ' + lsBack.stars + ' · 归档 ' + lsBack.history.length : '读不到');
  // 换机主路径：本机空档时不该多要一次确认，也不该留一条「换回空白档」
  clearAll();
  go('parent');
  importOnceUI(oldCode);
  await waitSay(12000);
  ck('空档一次点击直接恢复（换机不加摩擦）', S.stars === 12, '星星 ' + S.stars + ' · 提示「' + msg().slice(0, 24) + '」');
  ck('空档不留换回条', !document.querySelector('#wrap-parent .undo-row'), document.querySelector('#wrap-parent .undo-row') ? '不该出现' : '没有');
  // 确认状态跟着屏幕走：屏幕重建后一次点击不该直接生效
  clearAll();
  S.stars = 800; saveNow(); go('parent');
  importOnceUI(oldCode);
  await waitFor(function(){ return /恢复会整份覆盖/.test(msg()); }, 8000, '确认提示').catch(function(){ return false; });
  renderParent();
  importOnceUI(oldCode);
  await waitFor(function(){ return msg().length > 0; }, 6000, '重建后的提示').catch(function(){ return false; });
  ck('重画家长中心后要重新确认，一次点击不生效', S.stars === 800 && /恢复会整份覆盖/.test(msg()), '星星仍 ' + S.stars);

  // 9. 迟到的那句「已导出」不许盖掉更新的那句（审查第二十三批）
  // backupExport 先 await 编码、再 await 剪贴板，慢机器上这两步能跨好几秒；家长在这中间点完
  // 「从存档码恢复」，刚写好的「已恢复…」就会被随后才落地的「已导出…」整条冲掉。第二十二批推上去后
  // 云端报的那句 NO 旧格式导入提示是成功 · 已导出 2308 个字符，没自动复制成…，红的就是这句迟到的话——
  // 连 armBox 里那句「先清空提示再点」（专门防上一条尾巴的）都被它盖过。
  // 这里把剪贴板故意挂 2.5 秒，再按真链路点导出、点恢复，看最后留在屏上的是哪一句。
  var cbReal = navigator.clipboard;
  try{ Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: function(){
    return new Promise(function(res){ setTimeout(res, 2500); }); } } }); }catch(e){}
  clearAll(); seed();
  var code77 = await exportViaUI();
  S.stars = 12; saveNow(); renderParent();
  document.querySelector('#wrap-parent [data-action="backup-export"]').click();
  await new Promise(function(r){ setTimeout(r, 150); });
  importViaUI(code77);
  await new Promise(function(r){ setTimeout(r, 3000); });
  ck('迟到的导出提示盖不掉刚写的恢复结论', S.stars === 77 && /已恢复/.test(msg()) && !/已导出/.test(msg()),
    '星星 12→' + S.stars + ' · 屏上这句「' + msg().slice(0, 34) + '」 · 码仍然摊在框里=' +
    (function(){ var o = document.getElementById('backupOut'); return !!o && o.value.length > 20; })());
  try{ Object.defineProperty(navigator, 'clipboard', { configurable: true, value: cbReal }); }catch(e){}

  ck('页面无脚本错误', window.__err.length === 0, window.__err.join(' | '));
  var all = Object.keys(out.checks).every(function(k){ return out.checks[k]; });
  out.ok = all;
  out.verdict = all ? 'PASS 全部通过' : 'FAIL 有项没过';
  dump(out);
}

run().catch(function(e){ dump({ok: false, verdict: 'FAIL 探针自己出错', error: String(e && e.stack || e), errors: window.__err}); });
</script>`;

const file = path.join(ROOT, '_save-roundtrip.html');
fs.writeFileSync(file, html.replace('</body>', probe + '\n</body>'), 'utf8');
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'qiqu-sr-'));
let dom = '', chromeErr = null;
try {
  dom = execFileSync(CHROME_BIN, ['--headless=new', '--disable-gpu', '--no-sandbox', '--allow-file-access-from-files',
    '--user-data-dir=' + profile, '--window-size=900,1000', '--virtual-time-budget=60000', '--dump-dom',
    'file:///' + file.replace(/\\/g, '/')], { maxBuffer: 1e8, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
} catch (e) {
  chromeErr = e;
} finally {
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) {}
  try { fs.unlinkSync(file); } catch (e) {}
}
if (chromeErr) {
  console.error('Chrome 没跑完（退出码 ' + chromeErr.status + '）：' + String(chromeErr.stderr || chromeErr.message).slice(0, 1200));
  process.exit(1);
}
const m = dom.match(/<pre id="geo">([\s\S]*?)<\/pre>/);
const text = m ? m[1].trim() : 'NO OUTPUT';
console.log(text);
let ok = false;
try { ok = JSON.parse(text).ok === true; } catch (e) { ok = false; }
process.exit(ok ? 0 : 1);
