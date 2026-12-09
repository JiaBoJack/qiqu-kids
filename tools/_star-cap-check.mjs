// 用法：node tools/_star-cap-check.mjs（要 Chromium，路径靠 CHROME_BIN）
// 每日给星上限（DAILY_STAR_CAP）的验收探针：真调 award()/completeGame()，验「撞到上限后
// 账、动画排队、面板文案、语音、跨天重置」六件事都跟着实际到账数走，不是跟着应得数走。
// 另验老存档缺 earnedStars 字段不炸、坏值收敛，以及家长中心/小铺页脚把上限说给家长听。
// 全过退出 0，有不过退出 1；它参与 check.yml 的强制门。
import fs from 'fs';
import path from 'path';
import os from 'os';
import { execFileSync } from 'child_process';

const ROOT = path.join(import.meta.dirname, '..');
const CHROME_BIN = process.env.CHROME_BIN || (typeof process.getBuiltinModule === 'function'
  ? ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/chromium-browser',
     '/usr/bin/chromium', '/usr/bin/google-chrome', '/snap/bin/chromium'].find((p) => process.getBuiltinModule('fs').existsSync(p))
  : 'chromium') || 'chromium';
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

const probe = `<script>
window.__err = [];
window.addEventListener('error', function(e){ __err.push(String(e.message || e.error)); });
function dump(o){ var p = document.createElement('pre'); p.id='geo'; p.textContent = JSON.stringify(o,null,1); document.body.appendChild(p); }
function sleep(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }

async function run(){
  var out = {checks: {}, notes: []};
  function ck(name, ok, note){ out.checks[name] = !!ok; if(note!==undefined && note!==true) out.notes.push((ok?'OK ':'NO ')+name+' · '+note); }
  await sleep(200);
  ck('探针起得来', typeof S !== 'undefined' && typeof award === 'function' && typeof DAILY_STAR_CAP === 'number');
  window.speak = function(){}; window.speakCn = function(){};
  S.sound = false;

  // K1 上限本身
  ck('K1 上限=60 且带今日计数', DAILY_STAR_CAP === 60 && freshToday().earnedStars === 0 && freshToday().capSaid === false,
    'DAILY_STAR_CAP=' + DAILY_STAR_CAP + ' · freshToday.earnedStars=' + freshToday().earnedStars);

  // K2 正常入账要计入今日
  S = defaults(); normalize();
  var r = award(3, null); clearTimers();
  ck('K2 正常给星计入今日', r === 3 && S.stars === 3 && S.earned === 3 && S.today.earnedStars === 3 && starRoom() === 57,
    '到账 ' + r + ' · 今日已攒 ' + S.today.earnedStars + ' · 还能攒 ' + starRoom());

  // K3 差 2 颗到顶时只入 2 颗
  S = defaults(); normalize(); S.today.earnedStars = 58;
  r = award(5, null); clearTimers();
  ck('K3 跨上限只入剩余名额', r === 2 && S.stars === 2 && S.today.earnedStars === 60 && starRoom() === 0,
    '应得 5 → 到账 ' + r + ' · 余额 ' + S.stars);

  // K4 到顶后再答不再涨
  var before = {s: S.stars, e: S.earned};
  var zero = 0;
  for(var i=0;i<20;i++){ if(award(1, null) === 0) zero++; }
  clearTimers();
  ck('K4 到顶后 20 次全不给星', zero === 20 && S.stars === before.s && S.earned === before.e,
    '0 颗的次数 ' + zero + '/20 · 余额仍 ' + S.stars);

  // K5 提醒只说一次
  var toasts = [];
  var _toast = window.toast; window.toast = function(t){ toasts.push(String(t)); };
  S = defaults(); normalize(); S.today.earnedStars = 60;
  award(3, null); award(3, null); award(3, null);
  await sleep(500);
  window.toast = _toast; clearTimers();
  var capToast = toasts.filter(function(t){ return /攒够/.test(t); });
  ck('K5 到顶当天只提醒一次', capToast.length === 1 && S.today.capSaid === true, capToast.length + ' 次：' + capToast.join('|'));

  // K6 庆祝面板/语音跟的是实际到账
  S = defaults(); normalize(); S.today.earnedStars = 58;
  go('home'); completeGame('animals'); clearTimers();
  var earn = document.getElementById('earnRow').textContent;
  ck('K6a 面板写实际到账 2 颗', /\\+2 颗星星/.test(earn) && !/\\+3 颗/.test(earn), earn.trim());
  document.getElementById('celebrate').classList.remove('show'); clearTimers();
  S.today.earnedStars = 60;
  completeGame('colors'); clearTimers();
  earn = document.getElementById('earnRow').textContent;
  ck('K6b 到顶后面板不报虚数', /攒够/.test(earn) && !/\\+\\d/.test(earn), earn.trim());
  document.getElementById('celebrate').classList.remove('show'); clearTimers();

  // K7 跨天归档：星星留着、今日计数归零
  var d = new Date(); d.setDate(d.getDate()-1); var y = ymd(d);
  S = defaults(); normalize(); S.today.date = y; S.today.seconds = 200; S.today.earnedStars = 60; S.today.capSaid = true;
  S.stars = 90; S.earned = 90;
  archiveDay(); clearTimers();
  ck('K7 跨天清零今日计数', S.today.earnedStars === 0 && S.today.capSaid === false && S.today.date === todayStr()
    && S.stars === 90 && S.history.length === 1,
    '今日已攒 ' + S.today.earnedStars + ' · 提醒位 ' + S.today.capSaid + ' · 余额 ' + S.stars + ' · 归档 ' + S.history.length + ' 天');

  // K8 老存档 / 坏值
  S = Object.assign(defaults(), {stars: 12, today: {date: todayStr(), seconds: 5, correct: 1, completions: 1, bonus: false, items: [], per: {}, picks: {}, rec: ''}});
  normalize(); clearTimers();
  ck('K8a 老存档缺字段补 0', S.today.earnedStars === 0 && S.today.capSaid === false && award(3, null) === 3, '今日已攒 ' + S.today.earnedStars);
  clearTimers();
  S = Object.assign(defaults(), {today: {date: todayStr(), earnedStars: '很多', capSaid: '是', seconds: 1, correct: 0, completions: 0, bonus: false, items: [], per: {}, picks: {}, rec: ''}});
  normalize(); clearTimers();
  ck('K8b 坏值收敛不挡给星', S.today.earnedStars === 0 && S.today.capSaid === false && starRoom() === 60 && award(2, null) === 2,
    'earnedStars→' + S.today.earnedStars + ' · capSaid→' + S.today.capSaid + ' · 还能攒 ' + starRoom());
  clearTimers();
  // 手改码把已攒写成 999：不能倒扣，也不能变成无限
  S = Object.assign(defaults(), {stars: 5, today: {date: todayStr(), earnedStars: 999, seconds: 1, correct: 0, completions: 0, bonus: false, items: [], per: {}, picks: {}, rec: ''}});
  normalize(); clearTimers();
  ck('K8c 超额已攒不报错', starRoom() === 0 && award(1, null) === 0, '还能攒 ' + starRoom());
  clearTimers();

  // K9 家长中心 + 小铺页脚把上限说给家长听
  S = defaults(); normalize(); S.today.earnedStars = 24; saveNow();
  go('parent'); await sleep(60);
  var ptxt = document.getElementById('wrap-parent').textContent;
  ck('K9a 家长中心有今日攒星 24/60', /24\\/60/.test(ptxt) && /一天最多攒 60 颗/.test(ptxt), (ptxt.match(/今日攒星[\\s\\S]{0,40}/)||[''])[0].replace(/\\s+/g,' ').trim());
  go('shop'); await sleep(60);
  var stxt = document.getElementById('wrap-shop').textContent;
  ck('K9b 小铺页脚带剩余名额', /今天还能攒 36 颗/.test(stxt) && /答对一题 1 颗/.test(stxt), (stxt.match(/答对一题[\\s\\S]{0,60}/)||[''])[0].replace(/\\s+/g,' ').trim());

  // K10 节奏守卫：顶格玩也要攒满一个月才买得齐四类
  var total = THEMES.filter(function(x){return x.cost>0;}).reduce(function(n,x){return n+x.cost;},0)
    + FRAMES.filter(function(x){return x.cost>0;}).reduce(function(n,x){return n+x.cost;},0)
    + DECORS.filter(function(x){return x.cost>0;}).reduce(function(n,x){return n+x.cost;},0)
    + PATTERNS.filter(function(x){return x.cost>0;}).reduce(function(n,x){return n+x.cost;},0);
  ck('K10 顶格买齐四类 ≥30 天', total / DAILY_STAR_CAP >= 30, '总价 ' + total + ' ÷ 每日 ' + DAILY_STAR_CAP + ' = ' + (total/DAILY_STAR_CAP).toFixed(1) + ' 天');

  // K11 存档码往返保住今日计数
  S = defaults(); normalize(); S.stars = 33; S.earned = 40; S.today.earnedStars = 41; S.today.capSaid = true; saveNow();
  var code = await encodeSaveCode();
  var peek = await decodeSaveCode(code);
  ck('K11 存档码带上今日已攒', peek.today && peek.today.earnedStars === 41 && peek.today.capSaid === true,
    peek.today ? ('码里 earnedStars=' + peek.today.earnedStars) : '码里没有 today');

  out.errors = window.__err;
  var keys = Object.keys(out.checks), all = keys.every(function(k){ return out.checks[k]; });
  ck('页面无脚本错误', window.__err.length === 0, window.__err.join(' | '));
  all = Object.keys(out.checks).every(function(k){ return out.checks[k]; });
  out.ok = all;
  out.verdict = all ? 'PASS 全部通过（' + keys.length + ' 项）' : 'FAIL 有项没过';
  dump(out);
}
run().catch(function(e){ dump({ok:false, verdict:'FAIL 探针自己出错', error:String(e && e.stack || e), errors: window.__err}); });
</script>`;

const file = path.join(ROOT, '_star-cap.html');
fs.writeFileSync(file, html.replace('</body>', probe + '\n</body>'), 'utf8');
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'qiqu-cap-'));
let dom = '', chromeErr = null;
try {
  dom = execFileSync(CHROME_BIN, ['--headless=new', '--disable-gpu', '--no-sandbox', '--allow-file-access-from-files',
    '--user-data-dir=' + profile, '--window-size=900,1000', '--virtual-time-budget=60000', '--dump-dom',
    'file:///' + file.replace(/\\/g, '/')], { maxBuffer: 1e8, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
} catch (e) { chromeErr = e; }
finally {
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
