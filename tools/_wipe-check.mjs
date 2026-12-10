// 用法：node tools/_wipe-check.mjs（要 Chromium，路径靠 CHROME_BIN）
// 家长中心那颗「清空」按钮的验收门（审查第二十二批）。它以前叫「清空演示数据」，
// 而全站没有任何造演示数据的代码 —— 它清的是孩子攒下的全部进度，实测两下点完不可恢复。
// 本门钉三件事：①文案诚实（按钮叫「清空全部进度」，页面写清清掉什么、离线内容删不掉）；
// ②清掉的那一份留在本机（单独一个键），回家长中心当场能换回一次；③换回是整份替换且副本随即删除。
// 清空走的是产品的 location.reload()，所以本门跟着 reload 跑四趟（三次 reload）：
//   趟1 真点两下清空 → 趟2 断言副本在、换回成功、再清一次 → 趟3 断言副本只有一份 → 趟4 断言空档不留副本
// 每趟把读数攒在 localStorage 的 __wc_r 里（跟着 reload 存活），最后一趟统一 dump；全过 exit 0。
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

/* ---------------- node 侧：文案只有一个出处、没有演示数据这回事 ---------------- */
const meta = fs.readFileSync(path.join(ROOT, 'js', 'meta.js'), 'utf8');
const jsAll = fs.readdirSync(path.join(ROOT, 'js')).filter(f => f.endsWith('.js'));
const nodeChecks = [];
function nk(name, ok, note){ nodeChecks.push({ name, ok: !!ok, note }); }

const demoSeed = [];
for(const f of jsAll){
  const t = fs.readFileSync(path.join(ROOT, 'js', f), 'utf8');
  t.split('\n').forEach((l, i) => {
    if(/^\s*\/\//.test(l)) return;
    if(/S\.stars\s*=\s*[1-9]|S\.stickers\s*=\s*\[\s*'/.test(l)) demoSeed.push(f + ':' + (i + 1));
  });
}
nk('N1 全站没有「造演示数据」的代码（进度只能玩出来）', demoSeed.length === 0, '命中 ' + demoSeed.length + ' 处：' + demoSeed.join(','));
const btnLabelRefs = (meta.match(/id="wipeBtn">' ?\+ ?WIPE_LABEL ?\+'/g) || []).length;
nk('N2 按钮文字取自常量 WIPE_LABEL（模板不写字面量）', btnLabelRefs === 1, '模板引常量 ' + btnLabelRefs + ' 处');
const resetLiteral = /b\.textContent\s*=\s*'[^']*\u6f14\u793a[^']*'/.test(meta);
const resetConst = (meta.match(/b\.textContent\s*=\s*WIPE_LABEL/g) || []).length;
nk('N3 2.5 秒复位也还原成同一个常量（抄两遍迟早脱钩）', resetConst === 1 && !resetLiteral,
  '复位引 WIPE_LABEL ' + resetConst + ' 处 · 复位里写死含「演示」的字面量 ' + (resetLiteral ? 1 : 0) + ' 处');
nk('N4 反悔键只在 meta.js 定义一处', (meta.match(/'qiqu-v1-undo'/g) || []).length === 1,
  "'qiqu-v1-undo' 字面量 " + (meta.match(/'qiqu-v1-undo'/g) || []).length + ' 处');
nk('N5 清空分支确实写了副本再删主档', /setItem\(WIPE_UNDO_KEY[\s\S]{0,200}removeItem\('qiqu-v1'\)/.test(meta), '顺序：留副本 → 删 qiqu-v1 → reload');
nk('N6 换回走 applySaveData（整份替换，内含 syncDiskBaseline）', /wipe-undo[\s\S]{0,900}applySaveData\(/.test(meta), 'handler 里调到 applySaveData');

/* -------------------------------- 页内侧 -------------------------------- */
const probe = `<script>
function dump(o){ var p = document.getElementById('geo') || document.createElement('pre'); p.id='geo';
  p.textContent = JSON.stringify(o,null,1); if(!p.parentNode) document.body.appendChild(p); }
function sleep(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }
// 注意：页面里 js/art.js:4 已经有一个全局 const ST —— 探针要是再声明同名 var/let，整段脚本会在解析期
// 报「Identifier 'ST' has already been declared」，一个断言都不会跑，门只表现为 NO OUTPUT。故一律加 W 前缀。
var WST='__wc_stage', WREC='__wc_r', WSNAP='__wc_before';
var R = JSON.parse(localStorage.getItem(WREC) || '{"checks":{},"notes":[]}');
function ck(name, ok, note){ R.checks[name] = !!ok; R.notes.push((ok?'OK ':'NO ')+name+(note!==undefined&&note!==true?' · '+note:'')); localStorage.setItem(WREC, JSON.stringify(R)); }
function snap(){ return {stars:S.stars, earned:S.earned, stickers:S.stickers.length, ach:Object.keys(S.ach).length,
  streak:streakDays(), history:S.history.length, name:nick(), theme:S.theme, frame:S.frame, decor:S.decor,
  pattern:S.pattern, todaySec:S.today.seconds, limitMin:S.limitMin, age:S.age}; }
function seedReal(){
  S = defaults(); normalize();
  S.name='小橘'; S.stars=800; S.earned=900; S.age='big'; S.limitMin=20;
  // 必须用 js/games.js:1048 STICKERS 的真 key：换回会走 reconcileLearned，假 key 当场被剪光（本门第一版就栽在这）
  S.stickers=['cat','dog','duck','cow','frog','lion'];
  S.ach={ story10:'2026-10-02', poem10:'2026-10-08', rhyme10:'2026-10-15', hanzi20:'2026-10-21',
          star300:'2026-11-01', streak21:'2026-11-12', skill8:'2026-11-20' };
  S.themes=['cream','ocean','sakura']; S.theme='sakura';
  S.frames=['none','rainbow']; S.frame='rainbow';
  S.decors=['none','bow']; S.decor='bow';
  S.patterns=['none','dots']; S.pattern='dots';
  S.history=[];
  for(var i=1;i<=30;i++){ var d=new Date(); d.setDate(d.getDate()-i);
    S.history.push({date:ymd(d), sec:600+i*30, correct:i, done:2}); }
  S.learned={story:['bridge','seed','tapwater'],poem:['huanxisha','hama'],rhyme:['hama','bday'],hanzi:['xing','he']};
  S.today=freshToday(); S.today.seconds=900; S.today.correct=7; S.today.completions=3; S.today.earnedStars=11;
  S.streak={day:todayStr(), n:23};
  // 按产品的路子过一遍：真孩子的存档里学过的东西和点亮的章本来就是自洽的
  normalize(); reconcileLearned(); checkAch(); saveNow();
}

async function run(){
  await sleep(320);
  window.speak = function(){}; window.speakCn = function(){}; S.sound = false;
  var stage = localStorage.getItem(WST) || '1';

  /* =============== 趟 1：诚实文案 + 二次确认 + 真点两下清空 =============== */
  if(stage === '1'){
    R = {checks:{}, notes:[]}; localStorage.setItem(WREC, JSON.stringify(R));
    seedReal();
    go('parent'); await sleep(250);
    var b = document.querySelector('#wipeBtn');
    ck('P1 按钮不再叫「清空演示数据」', b && b.textContent.indexOf('演示') < 0 && b.textContent === WIPE_LABEL,
      b ? ('文案「'+b.textContent+'」') : '找不到 #wipeBtn');
    // 判据必须盯「按钮正上方那条说明」这个节点：整页文本里按钮自己的文案就含「全部进度」，
    // 扫整页会让「说明被删掉」这种改法照样绿（第一版就是这么漏的，证伪 I6 当场打回）
    var wrap = b ? b.closest('div') : null;
    var noteEl = wrap ? wrap.previousElementSibling : null;
    var noteTxt = noteEl ? (noteEl.textContent || '') : '';
    ck('P2 按钮正上方的说明写清清的是全部进度（含出厂设置）',
      !!noteEl && /usage-note/.test(noteEl.className) && /全部进度/.test(noteTxt) && /出厂/.test(noteTxt),
      noteEl ? ('紧邻节点 class="'+noteEl.className+'" ' + noteTxt.length + ' 字') : '按钮上面没有节点');
    ck('P3 说明点名离线内容删不掉、能换回一次、长期备份靠存档码',
      /删不掉/.test(noteTxt) && /换回/.test(noteTxt) && /导出存档码/.test(noteTxt),
      '删不掉=' + /删不掉/.test(noteTxt) + ' · 换回=' + /换回/.test(noteTxt) + ' · 存档码=' + /导出存档码/.test(noteTxt));
    ck('P4 说明当面否认「演示数据」这回事', /没有「演示数据」这回事/.test(noteTxt),
      '说明里含「演示」=' + /演示/.test(noteTxt));
    ck('P5 清之前盘上没有留下任何副本', localStorage.getItem('qiqu-v1-undo') === null,
      'undo 键 ' + (localStorage.getItem('qiqu-v1-undo') === null ? '不存在' : '已存在'));
    b.click(); await sleep(150);
    ck('P6 第一次点只是武装，存档还在', document.querySelector('#wipeBtn').textContent === WIPE_ARMED
      && localStorage.getItem('qiqu-v1') !== null && localStorage.getItem('qiqu-v1-undo') === null,
      '文案「'+document.querySelector('#wipeBtn').textContent+'」 · 盘上有档=' + (localStorage.getItem('qiqu-v1')!==null)
      + ' · 副本=' + (localStorage.getItem('qiqu-v1-undo')!==null));
    // 第七批那个坑照旧盯着：武装之后改一下限额，按钮被重建，再点必须重新要求确认
    document.querySelector('#wrap-parent [data-limit-step="1"]').click(); await sleep(200);
    var b2 = document.querySelector('#wipeBtn');
    ck('P7 重画后按钮回到常态文案', b2.textContent === WIPE_LABEL && wipeArmed === true,
      '文案「'+b2.textContent+'」 · 标记仍武装=' + (wipeArmed===true));
    b2.click(); await sleep(200);
    ck('P8 重画后那一下仍然只是确认（没清掉）', document.querySelector('#wipeBtn') !== null
      && document.querySelector('#wipeBtn').textContent === WIPE_ARMED
      && localStorage.getItem('qiqu-v1-undo') === null && JSON.parse(localStorage.getItem('qiqu-v1')).stars === 800,
      '文案「'+(document.querySelector('#wipeBtn')||{textContent:'-'}).textContent+'」 · 盘上星星 '
      + (JSON.parse(localStorage.getItem('qiqu-v1')||'{}').stars) + ' · 副本=' + (localStorage.getItem('qiqu-v1-undo')!==null));
    // 基线在「真清空那一下」之前才拍：上面为了测重画点过一次 +5 限额，早拍会多出一条假差异
    localStorage.setItem(WSNAP, JSON.stringify(snap()));
    localStorage.setItem(WST, '2');
    var b3 = document.querySelector('#wipeBtn');
    b3.click();                      // 真清空（产品自己 reload）
    await sleep(60);
    return;                          // 结论在趟 2 出
  }

  /* =============== 趟 2：清完之后副本在不在、换回管不管用 =============== */
  if(stage === '2'){
    var before = JSON.parse(localStorage.getItem(WSNAP) || '{}');
    go('parent'); await sleep(250);
    var raw = localStorage.getItem('qiqu-v1-undo');
    ck('Q1 清空后盘上只剩新写的空档', JSON.parse(localStorage.getItem('qiqu-v1') || '{}').stars === 0,
      '换回前星星 ' + S.stars + ' · 连续 ' + streakDays() + ' 天');
    ck('Q2 清掉的那一份留成了副本', !!raw && JSON.parse(raw).stars === 800,
      '副本 ' + (raw ? raw.length : 0) + ' 字符 · 里面星星 ' + (raw ? JSON.parse(raw).stars : '无'));
    var row = document.querySelector('#wrap-parent .undo-row');
    var btn = document.querySelector('#wrap-parent [data-action="wipe-undo"]');
    ck('Q3 家长中心当场给出换回入口', !!row && !!btn, row ? ('文案含「'+(btn?btn.textContent:'-')+'」') : '没有 .undo-row 节点');
    ck('Q4 换回条把代价说清（副本只一份）', !!row && /只留这一份|换回后即删除/.test(row.textContent), row ? row.textContent.slice(0, 46) : '-');
    if(!btn){ ck('Q5 换回按钮点得动', false, '没有按钮，后续断言跑不了'); fin(); return; }
    btn.click(); await sleep(300);
    var now = snap();
    var diff = Object.keys(before).filter(function(k){ return String(before[k]) !== String(now[k]); });
    ck('Q5 换回是整份：逐项等于清掉前那一份', diff.length === 0, diff.length ? diff.map(function(k){ return k+' '+before[k]+'→'+now[k]; }).join(' · ') : ('星星 '+now.stars+' · 成就 '+now.ach+' · 连击 '+now.streak+' · 归档 '+now.history));
    ck('Q6 副本用完即删（不会攒出第二份）', localStorage.getItem('qiqu-v1-undo') === null,
      'undo 键 ' + (localStorage.getItem('qiqu-v1-undo') === null ? '已删除' : '还在'));
    ck('Q7 换回立刻落盘且屏幕跟着改', JSON.parse(localStorage.getItem('qiqu-v1')).stars === 800
      && document.querySelector('#wrap-parent [data-action="wipe-undo"]') === null,
      '盘上星星 ' + JSON.parse(localStorage.getItem('qiqu-v1')).stars + ' · 换回条还在=' + (document.querySelector('#wrap-parent [data-action="wipe-undo"]')!==null));
    ck('Q8 换回不走 reload（还停在家长中心）', current === 'parent', '当前屏 = ' + current);
    // 再清一次：副本应被覆盖成最新那份，而不是攒第二份
    var b = document.querySelector('#wipeBtn'); b.click(); await sleep(120);
    S.stars = 555; saveNow();
    localStorage.setItem(WST, '3');
    document.querySelector('#wipeBtn').click(); await sleep(60);
    return;                          // 第二次的清空同样会 reload，进趟 3
  }

  /* =============== 趟 3：副本只有一份；随后造一份空档再清 =============== */
  if(stage === '3'){
    var raw3 = localStorage.getItem('qiqu-v1-undo');
    go('parent'); await sleep(250);
    ck('R1 再清一次是覆盖同一份副本（不攒第二份）', !!raw3 && JSON.parse(raw3).stars === 555,
      '副本里星星 ' + (raw3 ? JSON.parse(raw3).stars : '无'));
    var undoKeys = Object.keys(localStorage).filter(function(k){ return /undo/i.test(k); });
    ck('R2 全站只多出这一个反悔键', undoKeys.length === 1 && undoKeys[0] === 'qiqu-v1-undo', JSON.stringify(undoKeys));
    // 换回一次（证明换回条真能反复用），再把存档清成出厂空档、又点两下：空档不该留副本
    var btn3 = document.querySelector('#wrap-parent [data-action="wipe-undo"]');
    if(btn3){ btn3.click(); await sleep(300); }
    S = defaults(); normalize(); saveNow();
    go('parent'); await sleep(200);
    var b4 = document.querySelector('#wipeBtn'); b4.click(); await sleep(140);
    localStorage.setItem(WST, '4');
    b4 = document.querySelector('#wipeBtn'); b4.click(); await sleep(60);
    return;                          // 空档清空也走 reload，进趟 4
  }

  /* =============== 趟 4：空档那份不该留下「换回空白档」 =============== */
  go('parent'); await sleep(250);
  ck('R3 空档清空不留「换回空白档」', localStorage.getItem('qiqu-v1-undo') === null,
    'undo 键 ' + (localStorage.getItem('qiqu-v1-undo') === null ? '没写' : '写了 ' + localStorage.getItem('qiqu-v1-undo').length + ' 字符'));
  ck('R4 空档清空后家长页不出现换回条', document.querySelectorAll('#wrap-parent [data-action="wipe-undo"]').length === 0,
    '换回按钮 ' + document.querySelectorAll('#wrap-parent [data-action="wipe-undo"]').length + ' 个');
  fin();
}
function fin(){
  var keys = Object.keys(R.checks);
  var errs = window.__err || [];
  ck('Z9 四趟跑完页面无脚本错误', errs.length === 0, errs.join(' | '));
  keys = Object.keys(R.checks);
  var bad = keys.filter(function(k){ return !R.checks[k]; });
  // 清空会 reload 掉本趟，最后一趟才出结论；少任何一趟都算门没跑完
  var full = keys.length >= 21 && stageDone();
  dump({ ok: bad.length === 0 && full, verdict: (bad.length === 0 && full ? 'PASS 全部通过（' + keys.length + ' 项）'
    : 'FAIL ' + (bad.length ? '没过 ' + bad.length + ' 项：' + bad.join(',') : '趟数不齐（只到 ' + (localStorage.getItem(WST) || '1') + '）')),
    项数: keys.length, 检查: R.checks, 读数: R.notes });
  localStorage.setItem(WST, '1');      // 同一 profile 重跑时从头开始
  localStorage.setItem(WREC, '{}');
}
function stageDone(){ try { return localStorage.getItem(WST) === '4'; } catch(e){ return false; } }
window.__err = [];
window.addEventListener('error', function(e){ __err.push(String(e.message || e.error)); });
run().catch(function(e){ dump({ok:false, verdict:'FAIL 探针自己出错', error:String(e && e.stack || e), 读数: R.notes}); });
</script>`;

const file = path.join(ROOT, '_wipe-check.html');
// 先落一个哨兵，再跟探针主脚本。主脚本要是整段没执行（撞名、语法错）或在出结论前断掉，
// dump-dom 读到的就是这句人话 + 已攒下的读数，不至于只给一个 NO OUTPUT 让人去猜
// （本门第一版就是这么栽在 const ST 上：页面 js/art.js 已有同名全局，探针解析期就死）。
const sentinel = '<pre id="geo"></pre><scr' + 'ipt>document.getElementById("geo").textContent = '
  + 'JSON.stringify({ok:false, verdict:"FAIL 探针没出结论（脚本没执行，或在最后一趟出结论前就断了）",'
  + ' stage:"趟"+(localStorage.getItem("__wc_stage")||"1"), 已攒读数:(function(){try{return JSON.parse(localStorage.getItem("__wc_r")||"[]").notes}catch(e){return []}})()});</scr' + 'ipt>';
fs.writeFileSync(file, html.replace('</body>', sentinel + probe + '\n</body>'), 'utf8');
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'qiqu-wipe-'));
let dom = '', chromeErr = null;
try {
  dom = execFileSync(CHROME_BIN, ['--headless=new', '--disable-gpu', '--no-sandbox', '--allow-file-access-from-files',
    '--user-data-dir=' + profile, '--window-size=900,1000', '--virtual-time-budget=90000', '--dump-dom',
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
const text = m ? m[1].trim() : 'NO OUTPUT（没跟住 reload，或最后一趟没出结论）';
console.log('=== 静态侧（文案只有一个出处）===');
nodeChecks.forEach(c => console.log((c.ok ? 'OK ' : 'NO ') + c.name + ' · ' + c.note));
console.log('\n=== 页内真链路（跟着 reload 跑四趟）===');
console.log(text);
let ok = false;
let parsed = null;
try { parsed = JSON.parse(text); ok = parsed.ok === true && nodeChecks.every(c => c.ok); } catch (e) { ok = false; }
// 顺手落一份给 CI 的 Artifact（和 _swcheck.txt / _rhythm.txt 同一个路子），日志被截断时人还能翻文件核对
fs.writeFileSync(path.join(ROOT, '_wipecheck.txt'), JSON.stringify({
  结论: ok ? 'PASS' : 'FAIL', verdict: parsed ? parsed.verdict : text.slice(0, 200),
  静态侧: nodeChecks.map(c => (c.ok ? 'OK ' : 'NO ') + c.name + ' · ' + c.note),
  页内: parsed || {原文: text.slice(0, 2000)}
}, null, 1), 'utf8');
process.exit(ok ? 0 : 1);
