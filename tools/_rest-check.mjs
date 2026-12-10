// 第二十九批新增的强制门：屏幕时间那几句「延长几分钟」，全站只许一个数（U1–U15：U1–U10 与 U15 跑在真页面上，U11–U14 扫源码）
// 用法：node tools/_rest-check.mjs（要 Chromium，路径靠 CHROME_BIN）；全过退出 0，有不过退出 1。
//
// 为什么要这一道（本批全都实测复现过，改前读数记在 docs/当前状态.md §3.30）：
//   家长中心那行写「限额 25 分钟（含延长 N 分钟）」——N 是状态 S.extraMin；
//   而休息屏/退回乐园那两句 toast 写的是**字面量 5**：
//     js/meta.js 的 leaveParent() 按「从现在起再玩 5 分钟」反算 extraMin（家长把限额往下拨过时
//     这个反算值远大于 5），却 toast('已延长 5 分钟')。实测：
//   ① 已玩 30 分 01 秒、家长把限额从 30 拨到 25 再退回乐园 → 盘上 extraMin=11、那行写「含延长 11 分钟」，
//      toast 照旧「已延长 5 分钟」（差 6 分钟）；
//   ② 已玩满 45 分钟、家长把限额拨回 25 → 盘上 extraMin=25、那行写「含延长 25 分钟」，
//      toast 还是「已延长 5 分钟」（差 20 分钟：家长以为多给 5 分钟，实际把当天放开到 50 分钟）；
//   ③ 休息屏那颗「家长解锁」在硬顶前一格（limitMin=LIMIT_MAX-2）只加得了 2 分钟，
//      toast 却说「已延长 5 分钟，回到刚才的内容」——答应 5 只给 2；
//   ④ 「2 小时」「5 分钟」这两个数写死在六处屏上话术里（limitLabel、两句到顶提示、limit-hint、
//      两个 aria、家长中心「设计理念」那句「延长5分钟…也会补5分钟」），
//      与 js/core.js 的 LIMIT_STEP/LIMIT_MAX 毫无关联——改常量即全线说谎，同第二十七批「12/18 个百分点」那一形状。
//   此前 19 道门为什么没撞出来：`_parent-check` P8 走的是「刚好到点 + 一次解锁」那条最顺的路（need 恰为 5），
//   验的是「那行的分钟数=状态」，从没把 toast 那句话里的数字跟状态比过；`_clock-check` 管的是计时不吃墙钟，
//   `_overlay-check` 只管休息屏按钮可达。同一形状见第二十四批「星星有三个来源」、第二十八批「分母改了分子没改」。
//
// 本批修的是：js/meta.js 的 leaveParent / 休息屏「家长解锁」两处 toast 改报**真加上去的分钟数**
// （add = S.extraMin 的增量），「5 分钟」「2 小时」全部从 LIMIT_STEP / LIMIT_MAX 算出来
// （新增 limitMaxLabel()，整小时报「N 小时」否则报「N 分钟」），aria 与那句 limit-hint 同样改成拼接。
// 屏上输出在正常路径下与改前逐字相同（恰好到点仍是「已延长 5 分钟」，到顶仍是「2 小时」），
// 只有改前说谎的那三条路径变成真数。
// 本批自我证伪又抓到两处（已一并修掉，判据 U11/U12/U15 钉住）：
//   ① 家长中心「设计理念」那句写给家长的话里还藏着三个写死的数（默认15分钟 / 延长5分钟 / 补5分钟），
//      改前只数了五处，漏了这第六处；现已由 defaults().limitMin 与 LIMIT_STEP 拼出。
//   ② 从前那条静态判据写的是 /['"](已延长 )?\d+ 分钟/，把 aria 退回写死的 "增加 5 分钟" 时门照样绿——
//      拼接结果与字面量一字不差（U12），运行时判据抓不住，必须逐条抠字符串字面量来扫。
import fs from 'fs';
import path from 'path';
import os from 'os';
import { execFileSync } from 'child_process';

const ROOT = path.join(import.meta.dirname, '..');
const CHROME_BIN = process.env.CHROME_BIN || (typeof process.getBuiltinModule === 'function'
  ? ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/chromium-browser',
     '/usr/bin/chromium', '/usr/bin/google-chrome-stable', '/usr/bin/google-chrome', '/snap/bin/chromium'].find((p) => process.getBuiltinModule('fs').existsSync(p))
  : 'chromium') || 'chromium';
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

/* ===== 静态：那两个数只许从常量来 ===== */
const src = (f) => fs.readFileSync(path.join(ROOT, 'js', f), 'utf8');
// 计数前先去掉行注释：注释里出现「5 分钟」是给人看的，不该算成写死的话术
const code = (f) => src(f).split('\n').map((l) => l.replace(/\/\/.*$/, '')).join('\n');
const count = (s, re) => (s.match(re) || []).length;
const META = code('meta.js');
const CORE = src('core.js');

// 把源码里的字符串字面量逐条抠出来（拼接的每一段各自算一条）。
// 这是 F6 证伪逼出来的口径：从前只扫 /['"](已延长 )?\d+ 分钟/，把 aria-label 退回写死的
// "增加 5 分钟" 照样放行——那句和 LIMIT_STEP 拼出来的字符串一字不差，运行时根本分不出来，
// 只有「这个数是不是字面量」这条静态判据抓得住。
const lits = (s) => (s.match(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/g) || []).map((x) => x.slice(1, -1));
const MINWORD = /(延长|补|每次调|减少|增加|还能玩约|默认)\s*\d+\s*分钟/;
const HOURWORD = /\d+\s*小时/;
const LITMIN = lits(META);

// 常量原样读回来（判据一律从文件里的常量算，不写死 120 / 5）
const mStep = /LIMIT_STEP\s*=\s*(\d+)/.exec(CORE);
const mMax = /LIMIT_MAX\s*=\s*(\d+)/.exec(CORE);
const STEP = mStep ? +mStep[1] : null;
const MAX = mMax ? +mMax[1] : null;
// 屏上那句「2 小时」应当等于由 LIMIT_MAX 算出来的写法
const MAXLABEL = MAX === null ? '??' : (MAX % 60 === 0 ? (MAX / 60) + ' 小时' : MAX + ' 分钟');

const STATIC = {
  // 写死的小时数：'2 小时' 这类字面量（改前 5 处 + 设计理念那句，共 6 处）
  HARDHOUR: LITMIN.filter((x) => HOURWORD.test(x)),
  // 写死的分钟数：只盯「延长 / 补 / 每次调 / 减少 / 增加 / 还能玩约 / 默认」这几句话术本体
  HARDMIN: LITMIN.filter((x) => MINWORD.test(x)),
  // 反算与步进里不许再出现裸的 300 / +5
  HARDSEC: count(META, /seconds\s*\+\s*300|extraMin\s*\+\s*5\b/g),
  // 这两个常量必须在屏上话术里被引用（拼接点）
  STEPREP: count(META, /LIMIT_STEP/g),
  MAXREP: count(META, /LIMIT_MAX/g),
  HASLABEL: /function limitMaxLabel\s*\(/.test(META),
  NOLIT: LITMIN.length
};

const probe = `<script>
!function(){
window.__err = [];
window.addEventListener('error', function(e){ __err.push(String(e.message || e.error)); });
function dump(o){ var p = document.createElement('pre'); p.id='geo'; p.textContent=JSON.stringify(o,null,1); document.body.appendChild(p); }
function txt(e){ return e ? (e.textContent||'').replace(/\\s+/g,' ').trim() : ''; }
var out = {checks:{}, notes:[], info:{}};
function ck(name, ok, note){ out.checks[name] = !!ok; out.notes.push((ok?'OK  ':'FAIL') + ' ' + name + '：' + note); }
function toastNow(){ return txt(document.querySelector('#toast')); }
// 家长中心「屏幕时间管理」那行里的「限额X分钟（含延长Y分钟）」——门用它当参照真值
function limLine(){
  var el = document.querySelector('#pUsageNote');
  var t = (el ? (el.textContent||'') : '').replace(/\\s+/g,'');
  var m = /限额(\\d+)分钟（含延长(\\d+)分钟）/.exec(t);
  return m ? {got:m[0], total:+m[1], extra:+m[2]} : {got:'NOROW', total:-1, extra:-1};
}
function click(sel){ var b=document.querySelector(sel); if(!b) return 'NOBTN'; b.dispatchEvent(new MouseEvent('click',{bubbles:true})); return 'ok'; }
function passGate(){ var a=String(gateAns||''); var d=[]; a.split('').forEach(function(k){
  var b=document.querySelector('#gatePad [data-k="'+k+'"]'); if(!b){d.push('NOKEY');return;}
  b.dispatchEvent(new MouseEvent('click',{bubbles:true})); d.push(k); }); return a+'→'+d.join(''); }
// toast 里那两个分钟数：第一个是「已延长 N 分钟」，第二个是「还能玩约 M 分钟」
function nums(s){ return (s.match(/(\\d+)\\s*分钟/g)||[]).map(function(x){ return +(/(\\d+)/.exec(x)||[0,0])[1]; }); }
function restOn(){ var r=$('#rest'); return !!(r && r.classList.contains('show')); }
function reset(lm, em, sec){ S.limitMin=lm; S.extraMin=em; S.today.seconds=sec; save(); }
function backHomeRow(){ go('parent'); renderParent(); return limLine(); }
try{
  var save0 = save, now0 = saveNow;
  save = function(){}; saveNow = function(){};
  S.sound = false;
  var CONST = {STEP: LIMIT_STEP, MAX: LIMIT_MAX, LBL: limitMaxLabel()};
  out.info.CONST = CONST;

  /* U1 恰好到点：反算值本来就等于 LIMIT_STEP，屏上/状态/toast 三处必须同数 */
  reset(CONST.STEP*5, 0, CONST.STEP*5*60);
  go('parent'); renderParent();
  var u1Row = limLine();
  leaveParent();
  var u1Toast = toastNow(), u1N = nums(u1Toast), u1Row2 = backHomeRow();
  ck('U1 恰好到点时「已延长 N 分钟」的 N = 状态增量 = 屏上那个数 = LIMIT_STEP',
     u1N[0]===CONST.STEP && u1Row2.extra===CONST.STEP && S.extraMin===CONST.STEP && u1Row.extra===0 &&
     u1N[u1N.length-1]===CONST.STEP,
     '那行="'+u1Row.got+'" toast="'+u1Toast+'" 里的数='+JSON.stringify(u1N)+
     ' 之后那行="'+u1Row2.got+'" 状态 extraMin='+S.extraMin+'（应 '+CONST.STEP+'）');

  /* U2 真链路：已玩满 30 分钟，家长把限额往下一档（步进器真点），再退回乐园 */
  reset(CONST.STEP*6, 0, CONST.STEP*6*60+1);
  go('parent'); renderParent();
  showRest();
  var u2Step = click('#wrap-parent [data-limit-step="-1"]');
  var u2Before = S.extraMin;
  leaveParent();
  var u2Toast = toastNow(), u2N = nums(u2Toast), u2Row = backHomeRow();
  var u2Left = (S.limitMin+S.extraMin)*60 - S.today.seconds;
  ck('U2 家长下调限额后退回乐园：toast 报的分钟数 = extraMin 增量 = 屏上「含延长」= 那个数（改前说 5 而盘上是 11）',
     u2Step==='ok' && S.limitMin===CONST.STEP*5 && u2N[0]===(S.extraMin-u2Before) && u2Row.extra===S.extraMin &&
     S.extraMin>CONST.STEP && u2Left>=CONST.STEP*60 && u2Left<CONST.STEP*60+60,
     '点步进='+u2Step+' limitMin='+S.limitMin+' 已用='+S.today.seconds+'秒 toast="'+u2Toast+'" 里的数='+JSON.stringify(u2N)+
     ' 状态增量='+(S.extraMin-u2Before)+' 屏上="'+u2Row.got+'" 还能玩='+u2Left+'秒（应落在 ['+CONST.STEP*60+','+(CONST.STEP*60+60)+') 秒，'+
     '产品按 ceil 反算，多给不足一分钟是设计意图）');

  /* U3 更狠的一格：已玩满 45 分钟，家长连拨四档把限额拨回 25 */
  reset(CONST.STEP*9, 0, CONST.STEP*9*60);
  go('parent'); renderParent();
  showRest();
  var u3Steps='';
  for(var i=0;i<4;i++) u3Steps += click('#wrap-parent [data-limit-step="-1"]')+' ';
  var u3Before = S.extraMin;
  leaveParent();
  var u3Toast = toastNow(), u3N = nums(u3Toast), u3Row = backHomeRow();
  ck('U3 拨回四档那一路同一条规矩：toast 不许停在字面 '+CONST.STEP+' 上（改前说 5 而盘上是 25）',
     S.limitMin===CONST.STEP*5 && u3N[0]===(S.extraMin-u3Before) && u3Row.extra===S.extraMin && S.extraMin>=CONST.STEP*4,
     '步进='+u3Steps.trim()+' limitMin='+S.limitMin+' 已用='+S.today.seconds+'秒 toast="'+u3Toast+'" 里的数='+JSON.stringify(u3N)+
     ' 状态增量='+(S.extraMin-u3Before)+' 屏上="'+u3Row.got+'"');

  /* U4 休息屏那颗真「家长解锁」（过家长门）：正常一次 = LIMIT_STEP，且休息屏关掉 */
  reset(CONST.STEP*5, 0, CONST.STEP*5*60);
  showRest();
  var u4On = restOn();
  var u4Click = click('#restUnlock'); var u4Gate = passGate();
  var u4Toast = toastNow(), u4N = nums(u4Toast), u4Row = backHomeRow();
  ck('U4 家长解锁一次真给 '+CONST.STEP+' 分钟，且与屏上那行同数、休息屏关掉',
     u4On && u4Click==='ok' && u4Gate.indexOf('→')>0 && u4Gate.split('→')[0]===u4Gate.split('→')[1] &&
     u4N[0]===CONST.STEP && S.extraMin===CONST.STEP && u4Row.extra===CONST.STEP && restOn()===false,
     '解锁前休息屏亮='+u4On+' 点解锁='+u4Click+' 门='+u4Gate+' toast="'+u4Toast+'" 里的数='+JSON.stringify(u4N)+
     ' 状态 extraMin='+S.extraMin+' 屏上="'+u4Row.got+'" 解锁后休息屏亮='+restOn());

  /* U5 硬顶前一格：只能再给 room 分钟，toast 不许照旧报 LIMIT_STEP */
  var room5 = CONST.MAX - (CONST.MAX - 2);
  reset(CONST.MAX - 2, 0, (CONST.MAX - 2)*60 + 10);
  showRest();
  var u5Click = click('#restUnlock'); var u5Gate = passGate();
  var u5Toast = toastNow(), u5N = nums(u5Toast);
  ck('U5 顶格前一格只给得出 room 分钟（'+room5+'），toast 必须报 room 而不是 '+CONST.STEP,
     u5Click==='ok' && S.extraMin===room5 && u5N[0]===room5 && room5<CONST.STEP,
     '点解锁='+u5Click+' 门='+u5Gate+' toast="'+u5Toast+'" 里的数='+JSON.stringify(u5N)+
     ' 状态 extraMin='+S.extraMin+' room='+(CONST.MAX-S.limitMin)+' limitMin='+S.limitMin);

  /* U6 「立即休息」只是提前锁屏：解锁不许偷偷加长当天限额 */
  reset(CONST.STEP*5, 0, 100);
  go('parent'); renderParent();
  var u6Now = click('#wrap-parent [data-action="rest-now"]');
  var u6Click = click('#restUnlock'); var u6Gate = passGate();
  var u6Toast = toastNow();
  ck('U6 提前锁屏那一路解锁一个分钟都不许加，且那句话里不许出现「延长」',
     u6Now==='ok' && u6Click==='ok' && S.extraMin===0 && u6Toast.indexOf('延长')<0 && restOn()===false,
     '立即休息='+u6Now+' 解锁='+u6Click+' 门='+u6Gate+' toast="'+u6Toast+'" 状态 extraMin='+S.extraMin+
     ' 休息屏亮='+restOn());

  /* U7 到顶：两句到顶话术报的小时数 = limitMaxLabel()，且不许把孩子放回可玩状态 */
  reset(CONST.MAX, 0, CONST.MAX*60 + 30);
  showRest();
  var u7Click = click('#restUnlock'); var u7Gate = passGate();
  var u7Toast = toastNow();
  ck('U7 到顶再说得清：报的是 '+CONST.LBL+'（从 LIMIT_MAX 算），extraMin 不动、休息屏仍亮着',
     u7Click==='ok' && u7Toast.indexOf(CONST.LBL)>=0 && S.extraMin===0 && restOn()===true,
     '点解锁='+u7Click+' 门='+u7Gate+' toast="'+u7Toast+'" 状态 extraMin='+S.extraMin+' 休息屏亮='+restOn());

  /* U8 leaveParent 到顶那一路（另一句到顶话术，同一把尺子） */
  reset(CONST.MAX, 0, CONST.MAX*60 + 30);
  go('parent'); renderParent();
  leaveParent();
  var u8Toast = toastNow();
  ck('U8 退回乐园到顶那句也报 '+CONST.LBL+'，且不改状态',
     u8Toast.indexOf(CONST.LBL)>=0 && u8Toast.indexOf('已延长')<0 && S.extraMin===0,
     'toast="'+u8Toast+'" 状态 extraMin='+S.extraMin+' limitMin='+S.limitMin);

  /* U9 家长中心那几处写给家长的分钟数：步进器 aria、说明行、顶格提示，全部=常量 */
  reset(CONST.MAX, 0, 60); go('parent'); renderParent();
  var aria = Array.prototype.map.call(document.querySelectorAll('#wrap-parent [data-limit-step]'), function(b){
    return b.getAttribute('aria-label')||''; }).join(' | ');
  var hint = txt(document.querySelector('#wrap-parent .limit-hint'));
  var u9Click = click('#wrap-parent [data-limit-step="1"]');
  var u9Toast = toastNow();
  ck('U9 步进器那几处话术的分钟数与小时数都等于常量（±'+CONST.STEP+' 分钟、最多 '+CONST.LBL+'），顶格点＋ 不越界',
     aria.indexOf('减少 '+CONST.STEP+' 分钟')>=0 && aria.indexOf('增加 '+CONST.STEP+' 分钟')>=0 &&
     hint.indexOf('每次调 '+CONST.STEP+' 分钟')>=0 && hint.indexOf('最多 '+CONST.LBL)>=0 &&
     u9Toast.indexOf(CONST.LBL)>=0 && S.limitMin===CONST.MAX,
     'aria="'+aria+'" 说明行="'+hint+'" 顶格点＋='+u9Click+' toast="'+u9Toast+'" limitMin 仍='+S.limitMin+'（应 '+CONST.MAX+'）');

  /* U10 全程零脚本错误 */
  ck('U10 页面无脚本错误', (window.__err||[]).length === 0, (window.__err||[]).slice(0,2).join(' / '));

  /* U15 设计理念那段写给家长的话：默认分钟数、延长数、补的数，三个都得等于当前常量
     （放在零错误那条之后：本批产品改动把 defaults() 调用挪进了顶层数组，一旦报错要由 U10 先红） */
  var dps = (typeof DESIGN !== 'undefined' ? DESIGN : []).map(function(d){ return d.p; }).filter(function(p){ return /分钟/.test(p); });
  var dp = dps[0] || '';
  var dDef = /默认(\\d+)分钟/.exec(dp), dExt = /延长(\\d+)分钟/.exec(dp), dAdd = /补(\\d+)分钟/.exec(dp);
  var defNow = (typeof defaults === 'function') ? defaults().limitMin : null;
  ck('U15 设计理念那句报的三个数＝当前常量（默认 '+defNow+' 分钟、延长/补 '+CONST.STEP+' 分钟），且含「分钟」的设计条目恰好一条',
     dps.length === 1 && !!dDef && !!dExt && !!dAdd && +dDef[1] === defNow && +dExt[1] === CONST.STEP && +dAdd[1] === CONST.STEP,
     '含分钟的设计条数='+dps.length+'（应 1） 那句="'+dp+'" 默认='+(dDef?dDef[1]:'无')+' 延长='+(dExt?dExt[1]:'无')+
     ' 补='+(dAdd?dAdd[1]:'无')+' 存档默认 limitMin='+defNow+' LIMIT_STEP='+CONST.STEP);
  go('home');
  save = save0; saveNow = now0;
}catch(e){
  ck('U0 探针没抛异常', false, e.message + ' @ ' + String(e.stack||'').split('\\n')[1]);
}finally{
  out.n = Object.keys(out.checks).length;
  out.bad = Object.keys(out.checks).filter(function(k){ return !out.checks[k]; });
  out.ok = out.n > 0 && out.bad.length === 0;
  dump(out);
}
}();
</script>`;

const file = path.join(ROOT, '_rest.html');
fs.writeFileSync(file, html.replace('</body>', probe + '\n</body>'), 'utf8');
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'qiqu-rest-'));
let dom = '', chromeErr = null;
try {
  dom = execFileSync(CHROME_BIN, ['--headless=new', '--disable-gpu', '--no-sandbox', '--allow-file-access-from-files',
    '--user-data-dir=' + profile, '--window-size=900,1400', '--virtual-time-budget=150000', '--dump-dom',
    'file:///' + file.replace(/\\/g, '/')], { maxBuffer: 1e8, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
} catch (e) { chromeErr = e; } finally {
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) {}
  try { fs.unlinkSync(file); } catch (e) {}
}
if (chromeErr) {
  console.error('Chrome 没跑完（退出码 ' + chromeErr.status + '）：' + String(chromeErr.stderr || chromeErr.message).slice(0, 1200));
  process.exit(1);
}
const m = dom.match(/<pre id="geo">([\s\S]*?)<\/pre>/);
let res = null;
try { res = JSON.parse((m ? m[1] : '').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim()); } catch (e) { res = null; }
if (!res) { console.log('UNKNOWN：探针没输出（页面可能崩了）\n' + dom.slice(0, 400)); process.exit(1); }
if (res.n === 0) { console.log('UNKNOWN：一条判据都没跑出来（多半是产品常量或函数名没了）\n' + (res.notes || []).join('\n')); process.exit(1); }
console.log('静态常量（从文件里读，不写死）：LIMIT_STEP=' + STEP + ' LIMIT_MAX=' + MAX + ' → 屏上应写「' + MAXLABEL + '」');
console.log('静态：字面量 ' + STATIC.NOLIT + ' 条 · 写死的小时数 ' + STATIC.HARDHOUR.length + ' 处 · 写死的「N 分钟」' + STATIC.HARDMIN.length +
            ' 处 · 裸的 300/+5 写法 ' + STATIC.HARDSEC + ' 处 · 引用 LIMIT_STEP ' + STATIC.STEPREP +
            ' 次 / LIMIT_MAX ' + STATIC.MAXREP + ' 次 · limitMaxLabel ' + (STATIC.HASLABEL ? '已定义' : '没有'));
// 静态判据也一律计入项数（跑不跑得起来都要有读数）
const STATIC_ITEMS = [
  ['U11 屏上话术里不许出现写死的小时数（「' + MAXLABEL + '」必须由 LIMIT_MAX 算出来）',
   STATIC.HARDHOUR.length === 0, '写死的小时数字面量 ' + STATIC.HARDHOUR.length + ' 处（应 0）' +
   (STATIC.HARDHOUR.length ? '：' + STATIC.HARDHOUR.slice(0, 2).map((x) => '"' + x.slice(0, 40) + '"').join(' / ') : '')],
  ['U12 屏上话术里不许出现写死的「N 分钟」（延长数与步长必须由 LIMIT_STEP 拼）',
   STATIC.HARDMIN.length === 0, '写死的分钟数字面量 ' + STATIC.HARDMIN.length + ' 处（应 0）· LIMIT_STEP=' + STEP +
   (STATIC.HARDMIN.length ? '：' + STATIC.HARDMIN.slice(0, 2).map((x) => '"' + x.slice(0, 40) + '"').join(' / ') : '')],
  ['U13 反算与步进不许再写裸的 300 秒 / +5',
   STATIC.HARDSEC === 0, '裸写法 ' + STATIC.HARDSEC + ' 处（应 0，须写 LIMIT_STEP*60 / +LIMIT_STEP）'],
  ['U14 那两个常量必须真的被话术引用（LIMIT_STEP≥4 处、LIMIT_MAX≥2 处、limitMaxLabel 已定义）',
   STATIC.HASLABEL && STATIC.STEPREP >= 4 && STATIC.MAXREP >= 2,
   'limitMaxLabel=' + (STATIC.HASLABEL ? '已定义' : '没有') + ' · 引用 LIMIT_STEP ' + STATIC.STEPREP + ' 次 · LIMIT_MAX ' + STATIC.MAXREP + ' 次']
];
(res.notes || []).forEach((x) => console.log(x));
STATIC_ITEMS.forEach(([name, ok, note]) => console.log((ok ? 'OK  ' : 'FAIL') + ' ' + name + '：' + note));
const bad = (res.bad || []).concat(STATIC_ITEMS.filter((x) => !x[1]).map((x) => x[0]));
console.log('屏幕时间门：' + (res.n + STATIC_ITEMS.length) + ' 项，非 success ' + bad.length + ' 个' +
            (bad.length ? '：' + bad.join(' | ') : '') + ' → ' + (bad.length ? 'FAIL' : 'PASS'));
process.exit(bad.length ? 1 : 0);
