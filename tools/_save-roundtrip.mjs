// 用法：node tools/_save-roundtrip.mjs（要 Chromium，路径靠 CHROME_BIN）
// 任务 B 的验收探针：真实页面里灌满存档 → 点「导出存档码」→ 清空 → 粘回「从存档码恢复」
// → 星星 / 贴纸 / 成就 / 连玩天数逐项比对；再验一份旧格式（纯 JSON、字段名不变）的码；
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
function importViaUI(code){
  var box = document.getElementById('backupIn');
  if(!box) throw new Error('找不到粘贴框');
  box.value = code;
  document.querySelector('#wrap-parent [data-action="backup-import"]').click();
}
function msg(){ var el = document.getElementById('backupMsg'); return el ? el.textContent : ''; }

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
  await waitFor(function(){ return S.stars === before.stars; }, 10000, '导入后星星恢复');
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
  await waitFor(function(){ return S.stars === 314; }, 10000, 'QK0 导入');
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
  await waitFor(function(){ return S.stars === 9; }, 10000, '旧格式导入');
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
  await waitFor(function(){ return S.stars === 44; }, 10000, '脏档导入');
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

  // 9. 证伪：改一位，必须报错且现有存档不动
  clearAll();
  S.stars = 4321; S.stickers = ['keep-me']; saveNow();
  var beforeBad = snapshot();
  var body = code.slice(4, code.lastIndexOf('.'));
  var cut = 4 + Math.floor(body.length / 2);
  var badChar = code.charAt(cut) === 'A' ? 'B' : 'A';
  var bad = code.slice(0, cut) + badChar + code.slice(cut + 1);
  importViaUI(bad);
  await waitFor(function(){ return /没有导入/.test(msg()); }, 10000, '坏码报错');
  var afterBad = snapshot();
  var lsBad = null;
  try{ lsBad = JSON.parse(localStorage.getItem('qiqu-v1')); }catch(e){}
  ck('改一位后明确报错', /没有导入/.test(msg()) && /校验/.test(msg()), msg());
  ck('坏码不吞现有存档', JSON.stringify(beforeBad) === JSON.stringify(afterBad) && lsBad && lsBad.stars === 4321,
    '内存星星 ' + S.stars + ' · 盘上星星 ' + (lsBad && lsBad.stars));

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
    '--user-data-dir=' + profile, '--window-size=900,1000', '--virtual-time-budget=30000', '--dump-dom',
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
