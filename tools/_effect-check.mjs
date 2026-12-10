// 第三十四批新增的强制门：花星星买回来的东西，屏幕上「当下」到底看不看得见（逐像素到货门）
// 判据 10 项：F1 七个可买主题 × 首页整屏像素差 + F2 八档 --cream 与默认底真的拉开
//   + F3 相框页那句真话（张数现算）+ F4 那句真话与贴纸屏实测一致 + F5 六个挂饰 × 小熊并集矩形内像素差
//   + F6 三个花纹 × 整屏低阈值像素差 + F7 门不许空转（同状态两张图差必须为 0）
//   + F8 判据是活的（把 sunset 按回改前的颜色，F1 读数必须塌下去）+ F9 零脚本异常 + F10 零 CDP 卡死
// 用法：node tools/_effect-check.mjs（要 Chromium，路径靠 CHROME_BIN）；全过退出 0，有不过退出 1。
//
// 为什么要这一道（改前读数记在 docs/当前状态.md §3.36）：
//   此前二十四道门里管小铺的那道（tools/_shop-check.mjs W1–W11）量得全是**账**：扣了几颗星、
//   落没落盘、文案念什么、连点三下只扣一次——**一个像素都没量过**。这一层实测到两处：
//   ① 「晚霞海岸」200★（css/app.css 的 html[data-palette="sunset"]）原先 --cream #FFF1E5 与
//      默认奶油 #FFF6E3 每通道只差 0/5/2，买完首页整屏只有 **4.95%** 的像素变了，而其余六档是
//      24.19%～33.34%——最贵的一档反而是「花了钱看不出变化」的那一档。
//   ② 相框三档（50/90/130★）只写在 `.sticker-cell:not(.locked)` 上（css/app.css 的 frame-*），
//      贴纸册空着时买完相框整屏差异 **0.00%**，而相框卡和页脚都没说过这件事——孩子买完什么都没看见。
//   修法各一条：① sunset 色板整档加深（ink/cream 8.46、ink/paper 9.66、soft/cream 5.32、
//   ink/sand 7.67、soft/sand 4.82，全过 AA，由 tools/_design-check.mjs 那条对比度线一起兜）；
//   ② 相框页补一句按 S.stickers.length 现算的真话（js/meta.js renderShop 的 .shop-hint）。
//
// 三条口径说明（免得像给噪声定判据）：
//   · 只在**同一屏、同一状态、只换那一件**之间比图，且量前关动画、deviceScaleFactor 固定 1。
//     F7 就是这条的量法自证：同一状态连拍两张，差异必须**正好为 0**——读数是确定值，不是抖动。
//   · 挂饰不在整屏上量：那只熊本来只占 390×844 里的一小块，整屏读数是 0.24%～0.56%（不是缺陷，
//     是分母）。F5 改在小熊 + 挂饰 + 帽子的并集矩形（实测 10-68-114-172，10816px）里量。
//   · 花纹是淡纹理，本来就不该「哗啦一下全变」：F6 用 mx>0（有任何通道变过）而不是 mx>8，
//     实测波点 1.06%、格子布 7.14%、彩虹条纹 33.76%——地板定 0.5% 只拦「画都没画出来」。
import fs from 'fs';
import path from 'path';
import os from 'os';
import zlib from 'zlib';
import { spawn } from 'child_process';

const ROOT = process.env.APPROOT || path.join(import.meta.dirname, '..');
const CHROME_BIN = process.env.CHROME_BIN || (typeof process.getBuiltinModule === 'function'
  ? ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/chromium-browser',
     '/usr/bin/chromium', '/usr/bin/google-chrome-stable', '/usr/bin/google-chrome', '/snap/bin/chromium'].find((p) => process.getBuiltinModule('fs').existsSync(p))
  : 'chromium') || 'chromium';
let PORT = 0;
const rows = [];
function chk(id, name, pass, detail) { rows.push({ id, name: name || id, ok: !!pass, detail: String(detail == null ? '' : detail) }); }
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const VW = 390, VH = 844;

/* ---------- 阈值与其来处（全部对上 §3.36 的实测读数，不许悄悄放宽） ---------- */
const THEME_FLOOR = 15;   // 主题整屏差异地板 %：实测最低 forest 24.19，坏的 sunset 只有 4.95
const CREAM_FLOOR = 12;   // --cream 与默认底的最大通道差：实测最低 forest 14，坏的 sunset 只有 5
const DECOR_FLOOR = 5;    // 挂饰在小熊矩形内差异 %：实测最低 balloon 7.33
const PAT_FLOOR = 0.5;    // 花纹整屏 mx>0 差异 %：实测最低 dots 1.06
const FRAME_FLOOR = 1;    // 有贴纸时相框差异 %：实测最低 heart 2.68

/* ---------- 产品真值（改前的 sunset 色板，供 F8 自证按回去） ---------- */
const css = read('css/app.css');
const OLD_SUNSET = { cream: '#FFF1E5', paper: '#FFF9F4', sand: '#F8E0CC', app: 'linear-gradient(180deg,#FFF9F3 0%,#FFE8D6 100%)' };
const hex2rgb = (h) => { h = h.replace('#', ''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
const chanMax = (a, b) => Math.max(...hex2rgb(a).map((v, i) => Math.abs(v - hex2rgb(b)[i])));

/* ---------- 最小 PNG 解码（非交错 8bit；读不懂要报出来，不许当成「没变化」放过） ---------- */
function png(buf) {
  let o = 8, w = 0, h = 0, ct = 0, bd = 0, idat = [], plte = null;
  while (o < buf.length) {
    const len = buf.readUInt32BE(o), type = buf.toString('ascii', o + 4, o + 8);
    const data = buf.slice(o + 8, o + 8 + len);
    if (type === 'IHDR') { w = data.readUInt32BE(0); h = data.readUInt32BE(4); bd = data[8]; ct = data[9]; }
    else if (type === 'IDAT') idat.push(data);
    else if (type === 'PLTE') plte = data;
    else if (type === 'IEND') break;
    o += 12 + len;
  }
  if (bd !== 8) return { err: '只支持 8bit（实为 ' + bd + '）' };
  const ch = ct === 0 ? 1 : ct === 2 ? 3 : ct === 4 ? 2 : ct === 6 ? 4 : 0;
  if (!ch) return { err: '不支持的色彩类型 colorType=' + ct };
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const stride = w * ch, out = Buffer.alloc(h * stride);
  let p = 0;
  for (let y = 0; y < h; y++) {
    const ft = raw[p++], line = raw.slice(p, p + stride); p += stride;
    const cur = out.slice(y * stride, y * stride + stride), prev = y ? out.slice((y - 1) * stride, y * stride) : Buffer.alloc(stride);
    for (let x = 0; x < stride; x++) {
      const a = x >= ch ? cur[x - ch] : 0, b = prev[x], c = x >= ch ? prev[x - ch] : 0;
      let v = line[x];
      if (ft === 1) v += a; else if (ft === 2) v += b; else if (ft === 3) v += (a + b) >> 1;
      else if (ft === 4) { const pp = a + b - c, pa = Math.abs(pp - a), pb = Math.abs(pp - b), pc = Math.abs(pp - c); v += (pa <= pb && pa <= pc) ? a : (pb <= pc ? b : c); }
      else if (ft !== 0) return { err: '未知滤波类型 ' + ft };
      cur[x] = v & 255;
    }
  }
  return { w, h, ch, px: out };
}
// rect=[x0,y0,x1,y1] 不传就量整屏；th=8 只算「肉眼分得出」的，th=0 算「有任何一个通道动过」
function diff(a, b, th, rect) {
  const A = png(a), B = png(b);
  if (A.err || B.err) return { err: (A.err || '') + (B.err || '') };
  if (A.w !== B.w || A.h !== B.h) return { err: `尺寸不同 ${A.w}x${A.h} vs ${B.w}x${B.h}` };
  const x0 = rect ? Math.max(0, rect[0]) : 0, y0 = rect ? Math.max(0, rect[1]) : 0;
  const x1 = rect ? Math.min(A.w, rect[2]) : A.w, y1 = rect ? Math.min(A.h, rect[3]) : A.h;
  let d = 0, sum = 0, n = 0;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const i = y * A.w + x; let mx = 0;
    for (let k = 0; k < 3; k++) mx = Math.max(mx, Math.abs(A.px[i * A.ch + k] - B.px[i * B.ch + k]));
    n++; if (mx > th) d++; sum += mx;
  }
  if (!n) return { err: '量到的矩形是空的' };
  return { pct: Math.round((d / n) * 10000) / 100, avg: Math.round((sum / n) * 100) / 100, n, w: A.w, h: A.h };
}

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'qiqu-effect-'));
const chrome = spawn(CHROME_BIN, ['--headless=new', '--disable-gpu', '--no-sandbox', '--mute-audio',
  '--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required',
  '--remote-debugging-port=' + PORT, '--window-size=' + VW + ',' + VH, '--user-data-dir=' + profile, 'about:blank'], { stdio: 'ignore' });
const hangs = [];
try {
  const apFile = path.join(profile, 'DevToolsActivePort');
  for (let i = 0; i < 200 && !PORT; i++) {
    try { PORT = +(fs.readFileSync(apFile, 'utf8').split('\n')[0].trim()); } catch (e) {}
    if (!PORT) await sleep(200);
  }
  let wsUrl = null;
  for (let i = 0; i < 200 && !wsUrl; i++) {
    try {
      const j = await (await fetch('http://127.0.0.1:' + PORT + '/json/list')).json();
      const t = j.find((x) => x.type === 'page' && x.webSocketDebuggerUrl &&
        (!x.url || x.url === 'about:blank' || x.url.indexOf(path.join(ROOT, 'index.html')) >= 0));
      if (t) wsUrl = t.webSocketDebuggerUrl;
    } catch (e) {}
    if (!wsUrl) await sleep(200);
  }
  if (!wsUrl) throw new Error('Chromium 没起来（CHROME_BIN？端口 ' + PORT + '）');
  const sock = new WebSocket(wsUrl);
  await new Promise((res, rej) => { sock.onopen = res; sock.onerror = rej; });
  let mid = 0; const pend = new Map(); const perr = [];
  sock.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } };
  const CW = +(process.env.PCW || 30000);
  const send = (method, params, label) => new Promise((res, rej) => {
    const id = ++mid; pend.set(id, res);
    sock.send(JSON.stringify({ id, method, params: params || {} }));
    setTimeout(() => { if (pend.has(id)) { pend.delete(id); rej(new Error('CDP 无响应 ' + method + ' @ ' + (label || '?'))); } }, CW);
  });
  const ev = async (expression, where) => {
    let r;
    try { r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, 'ev:' + (where || '')); }
    catch (e) { hangs.push(where + '（' + String(expression).slice(0, 40).replace(/\s+/g, ' ') + '）'); return undefined; }
    const rr = r.result && r.result.result;
    if (rr && rr.exceptionDetails) { perr.push(where + ': ' + String((rr.exceptionDetails.exception && (rr.exceptionDetails.exception.description || rr.exceptionDetails.exception.value)) || rr.exceptionDetails.text).replace(/\n.*/s, '')); return undefined; }
    return rr ? rr.value : undefined;
  };
  await send('Runtime.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: VW, height: VH, deviceScaleFactor: 1, mobile: true }, '视口');
  await send('Page.navigate', { url: 'file:///' + path.join(ROOT, 'index.html') }, '导航');
  let ready = false;
  for (let i = 0; i < 240 && !ready; i++) {
    ready = await ev("(typeof launchGame==='function'&&typeof renderShop==='function'&&document.readyState==='complete')?'y':'n'", '等页面就绪') === 'y';
    if (!ready) await sleep(200);
  }
  if (!ready) throw new Error('页面 48s 没就绪');
  // 量像素前必须关动画（幂等、到 * 级）：呼吸动画会让同一状态的两张图对不上
  await ev("(function(){if(!document.getElementById('__noanim')){var s=document.createElement('style');s.id='__noanim';" +
    "s.textContent='*,*::before,*::after{animation:none!important;transition:none!important}';document.head.appendChild(s);}return 1;})()", '关动画');

  const shots = {};
  async function shot(tag, setup) {
    const ok = await ev('(async function(){' + setup + ' return 1;})()', '布置 ' + tag);
    if (!ok) throw new Error('布置状态失败：' + tag);
    await sleep(280);
    const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false }, '截图 ' + tag);
    shots[tag] = Buffer.from(r.result.data, 'base64');
    return shots[tag];
  }
  // 产品真值从页面里现算，不手抄清单（THEMES/DECORS/PATTERNS/FRAMES/STICKERS 都是 global 词法绑定）
  const TRUTH = JSON.parse(await ev("(function(){return JSON.stringify({" +
    "themes:THEMES.filter(function(t){return t.cost>0}).map(function(t){return t.id})," +
    "allThemes:THEMES.map(function(t){return t.id}),decors:DECORS.filter(function(d){return d.cost>0}).map(function(d){return d.id})," +
    "patterns:PATTERNS.filter(function(p){return p.cost>0}).map(function(p){return p.id})," +
    "frames:FRAMES.filter(function(f){return f.cost>0}).map(function(f){return f.id}),nStickers:STICKERS.length});})()", '读产品真值')) || {};

  // 每次量图都先回到同一个基线状态，只改要测的那一件（否则上一项留下的贴纸数/花纹会串读数——本机首跑就这么串过）
  const R0 = "S.theme='cream';S.themes=['cream'];S.pattern='none';S.decor='none';S.frames=['none'];S.frame='none';S.stickers=[];" +
    "applyTheme();applyPattern();";
  const BASE = R0 + "go('home');renderHome();";
  await shot('base', BASE);
  await shot('base2', BASE);
  const self = diff(shots.base, shots.base2, 0);
  const bearBox = JSON.parse(await ev("(function(){var ids=['homeMascot','homeDecor','homeHat'];" +
    "var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;ids.forEach(function(i){var e=document.getElementById(i);if(!e)return;" +
    "var r=e.getBoundingClientRect();if(r.width<=0||r.height<=0)return;" +
    "x0=Math.min(x0,r.left);y0=Math.min(y0,r.top);x1=Math.max(x1,r.right);y1=Math.max(y1,r.bottom);});" +
    "if(x0>x1)return JSON.stringify([0,0,1,1]);return JSON.stringify([Math.max(0,Math.round(x0)-6),Math.max(0,Math.round(y0)-6)," +
    "Math.min(" + VW + ",Math.round(x1)+6),Math.min(" + VH + ",Math.round(y1)+6)]);})()", '小熊并集矩形')) || [0, 0, 1, 1];

  /* ---- F1 七个可买主题：买完首页整屏必须真的变色 ---- */
  const thRows = [];
  for (const t of TRUTH.themes || []) {
    await shot('th-' + t, R0 + "S.themes=['cream','" + t + "'];S.theme='" + t + "';applyTheme();go('home');renderHome();");
    thRows.push([t, diff(shots.base, shots['th-' + t], 8)]);
  }
  const thBad = thRows.filter(([, d]) => d.err || d.pct < THEME_FLOOR);
  chk('F1', '每个可买主题买完，首页整屏差异像素必须 ≥' + THEME_FLOOR + '%（同一状态只换那一档）',
    (TRUTH.themes || []).length >= 7 && !thBad.length && !self.err,
    thBad.length ? thBad.map(([t, d]) => t + ' ' + (d.err ? '量不了：' + d.err : d.pct + '%')).join(' | ')
      : '最低 ' + Math.min(...thRows.map(([, d]) => d.pct || 0)).toFixed(2) + '%（' + (thRows.find(([, d]) => (d.pct || 0) === Math.min(...thRows.map(([, d]) => d.pct || 0))) || ['', {}])[0] + '）· 最高 ' +
        Math.max(...thRows.map(([, d]) => d.pct || 0)).toFixed(2) + '% · ' + thRows.map(([t, d]) => t + ' ' + d.pct + '%').join(' '));

  /* ---- F2 每档 --cream 与默认底必须拉开（从 :root 现算真值，页内读取时计算值） ---- */
  const CREAM0 = (/(^|\n)\s*:root\{[\s\S]*?--cream\s*:\s*(#[0-9A-Fa-f]{6})/.exec(css) || [, , ''])[2].toUpperCase();
  const creamIds = ['cream'].concat(TRUTH.allThemes || []);
  const creams = JSON.parse(await ev("(function(){var de=document.documentElement,old=de.dataset.palette,o=[];" +
    "var op=de.getAttribute('data-palette');de.removeAttribute('data-palette');" +
    "o.push(['__root',getComputedStyle(de).getPropertyValue('--cream').trim().toUpperCase()]);" +
    "if(op)de.setAttribute('data-palette',op);else de.removeAttribute('data-palette');" +
    "[" + creamIds.map((t) => "'" + t + "'").join(',') + "].forEach(function(t){de.dataset.palette=t;" +
    "o.push([t,getComputedStyle(de).getPropertyValue('--cream').trim().toUpperCase()]);});" +
    "if(old)de.setAttribute('data-palette',old);else de.removeAttribute('data-palette');" +
    "return JSON.stringify(o);})()", '逐档读 --cream')) || [];
  const cmap = {}; creams.forEach(([k, v]) => { cmap[k] = v; });
  const crBad = (TRUTH.allThemes || []).filter((t) => t !== 'cream' && chanMax(cmap[t] || '#000000', CREAM0) < CREAM_FLOOR);
  chk('F2', '每档主题的 --cream 必须与默认奶油底拉开（最大通道差 ≥' + CREAM_FLOOR + '，改前 sunset 只有 5）',
    !!CREAM0 && cmap.__root === CREAM0 && !(TRUTH.allThemes || []).filter((t) => t !== 'cream').some((t) => !cmap[t]) && !crBad.length,
    crBad.length ? crBad.map((t) => t + ' ' + cmap[t] + '（Δ' + chanMax(cmap[t], CREAM0) + '）').join(' | ')
      : '文件 :root ' + CREAM0 + ' = 运行时 ' + cmap.__root + ' · ' +
        (TRUTH.allThemes || []).map((t) => t + ' Δ' + chanMax(cmap[t] || '#000000', CREAM0)).join(' '));

  /* ---- F3 相框页那句真话：张数按 S.stickers.length 现算，空册必须说「看不见」 ---- */
  const hint = async (n) => JSON.parse(await ev("(function(){S.stickers=" +
    "['star','fish','flower','cow','duck','lion'].slice(0," + n + ");" +
    "shopTab='frame';go('shop');renderShop();var e=document.querySelector('#wrap-shop .shop-hint');" +
    "return JSON.stringify({txt:e?e.textContent:'（没有提示）',own:S.stickers.length,total:STICKERS.length,vis:e?getComputedStyle(e).display:'-',fs:e?Math.round(parseFloat(getComputedStyle(e).fontSize)*10)/10:0});})()", '读相框提示')) || null;
  const h0 = await hint(0), h3 = await hint(3);
  const f3Bad = [];
  if (!h0 || h0.txt.indexOf('看不见') < 0) f3Bad.push('空册时那句真话没出现：「' + (h0 ? String(h0.txt).slice(0, 26) : '无') + '」');
  if (h0 && h0.txt.indexOf(h0.own + '/' + h0.total) < 0) f3Bad.push('空册张数不对：' + h0.txt.match(/\d+\/\d+/) + ' vs 实际 ' + h0.own + '/' + h0.total);
  if (!h3 || h3.txt.indexOf('看不见') >= 0) f3Bad.push('有贴纸时还说「看不见」：「' + (h3 ? String(h3.txt).slice(0, 26) : '无') + '」');
  if (h3 && h3.txt.indexOf(h3.own + '/' + h3.total) < 0) f3Bad.push('有贴纸张数不对：' + h3.txt.match(/\d+\/\d+/) + ' vs 实际 ' + h3.own + '/' + h3.total);
  if (h3 && h3.vis === 'none') f3Bad.push('提示被 CSS 藏起来了');
  if (h3 && h3.fs < 11) f3Bad.push('提示字号 ' + h3.fs + 'px 低于 11px 地板');
  chk('F3', '相框页必须有一句按在册张数现算的真话（0 张时说「屏幕上看不见变化」，有贴纸时报出张数）',
    !f3Bad.length, f3Bad.join(' | ') ||
      '空册：「' + String(h0.txt).slice(0, 30) + '…」 · 3 张：「' + String(h3.txt).slice(0, 30) + '…」 · 字号 ' + h3.fs + 'px');

  /* ---- F4 那句真话与屏幕实测必须一致（空册 0 变化 / 有贴纸必须看得见） ---- */
  await shot('stk0', R0 + "go('home');renderHome();go('stickers');renderStickers();");
  await shot('stk3', R0 + "S.stickers=['star','fish','flower'];go('home');renderHome();go('stickers');renderStickers();");
  const frEmpty = [], frSome = [];
  for (const f of TRUTH.frames || []) {
    await shot('frE-' + f, R0 + "S.frames=['none','" + f + "'];S.frame='" + f + "';go('home');renderHome();go('stickers');renderStickers();");
    await shot('frS-' + f, R0 + "S.frames=['none','" + f + "'];S.frame='" + f + "';S.stickers=['star','fish','flower'];go('home');renderHome();go('stickers');renderStickers();");
    frEmpty.push([f, diff(shots.stk0, shots['frE-' + f], 8)]);
    frSome.push([f, diff(shots.stk3, shots['frS-' + f], 8)]);
  }
  chk('F4', '相框的实测必须与那句真话一致：空册切换必须一个像素都不动，有 3 张贴纸时必须 ≥' + FRAME_FLOOR + '%',
    (TRUTH.frames || []).length >= 3 && !frEmpty.some(([, d]) => d.err) && !frSome.some(([, d]) => d.err) &&
    frEmpty.every(([, d]) => d.pct === 0) && frSome.every(([, d]) => d.pct >= FRAME_FLOOR),
    '空册 ' + frEmpty.map(([f, d]) => f + ' ' + (d.err ? '量不了' : d.pct + '%')).join(' ') + ' · 3 张 ' + frSome.map(([f, d]) => f + ' ' + (d.err ? '量不了' : d.pct + '%')).join(' '));

  /* ---- F5 六个挂饰：在小熊并集矩形内量 ---- */
  const dcRows = [];
  for (const d of TRUTH.decors || []) {
    await shot('dc-' + d, R0 + "S.decor='" + d + "';go('home');renderHome();renderHomeDecor();");
    dcRows.push([d, diff(shots.base, shots['dc-' + d], 8, bearBox)]);
  }
  const dcBad = dcRows.filter(([, d]) => d.err || d.pct < DECOR_FLOOR);
  chk('F5', '每件挂饰在小熊并集矩形（' + bearBox.join('-') + '）内差异像素必须 ≥' + DECOR_FLOOR + '%',
    (TRUTH.decors || []).length >= 6 && !dcBad.length,
    dcBad.length ? dcBad.map(([d, x]) => d + ' ' + (x.err ? '量不了：' + x.err : x.pct + '%')).join(' | ')
      : '最低 ' + Math.min(...dcRows.map(([, d]) => d.pct)).toFixed(2) + '% · ' + dcRows.map(([d, x]) => d + ' ' + x.pct + '%').join(' '));

  /* ---- F6 三个花纹：淡纹理也要真的画上（低阈值 + 运行时 --pat 真的换掉了） ---- */
  const ptRows = [], patVars = [];
  for (const p of TRUTH.patterns || []) {
    await shot('pt-' + p, R0 + "S.pattern='" + p + "';applyPattern();go('home');renderHome();");
    ptRows.push([p, diff(shots.base, shots['pt-' + p], 0)]);
    patVars.push([p, String(await ev("(function(){return getComputedStyle(document.documentElement).getPropertyValue('--pat').trim().slice(0,34);})()", '读 --pat ' + p) || '')]);
  }
  const ptBad = ptRows.filter(([, d]) => d.err || d.pct < PAT_FLOOR);
  const patNone = patVars.filter(([, v]) => !v || /^none$/i.test(v));
  chk('F6', '每件花纹整屏差异像素（任一通道动过）必须 ≥' + PAT_FLOOR + '%，且运行时 --pat 真的不再是 none',
    (TRUTH.patterns || []).length >= 3 && !ptBad.length && !patNone.length,
    ptBad.length ? ptBad.map(([p, d]) => p + ' ' + (d.err ? '量不了：' + d.err : d.pct + '%')).join(' | ')
      : ptRows.map(([p, d]) => p + ' ' + d.pct + '%（色差均值 ' + d.avg + '）').join(' · ') + ' · --pat ' +
        patVars.map(([p, v]) => p + '「' + v + '…」').join(' '));

  /* ---- F7 门不许空转：同一状态两张截图必须逐像素相同 ---- */
  chk('F7', '量法自证：同一状态连拍两张，整屏差异必须正好 0%（读数是确定值，不是噪声）',
    !self.err && self.pct === 0 && self.w === VW && self.h === VH,
    self.err ? '量不了：' + self.err : '两张 ' + self.w + 'x' + self.h + ' · 差异 ' + self.pct + '% · 平均色差 ' + self.avg + ' · 小熊矩形 ' + bearBox.join('-'));

  /* ---- F8 判据是活的：把 sunset 按回改前那组颜色，F1 的读数必须塌下去 ---- */
  await shot('f8', R0 + "S.themes=['cream','sunset'];S.theme='sunset';applyTheme();go('home');renderHome();" +
    "var st=document.createElement('style');st.id='__force';st.textContent='html[data-palette=\"sunset\"]{--cream:" + OLD_SUNSET.cream +
    '!important;--paper:' + OLD_SUNSET.paper + '!important;--sand:' + OLD_SUNSET.sand + '!important;--app-bg:' + OLD_SUNSET.app + '!important}' +
    "';document.head.appendChild(st);go('home');renderHome();");
  const f8 = diff(shots.base, shots.f8, 8);
  const f8back = await ev("(function(){var s=document.getElementById('__force');if(s)s.remove();return s?'removed':'none';})()", '撤注入');
  await shot('f8chk', R0 + "S.themes=['cream','sunset'];S.theme='sunset';applyTheme();go('home');renderHome();");
  const f8r = diff(shots.base, shots['f8chk'], 8);
  chk('F8', '自证 F1 不是摆设：把 sunset 按回改前的四个色值，整屏差异必须塌到 <' + THEME_FLOOR + '%，撤掉注入后必须回到 ≥' + THEME_FLOOR + '%',
    !f8.err && !f8r.err && f8.pct < THEME_FLOOR && f8r.pct >= THEME_FLOOR && f8back === 'removed',
    '按回改前 ' + f8.pct + '%（改前实测 4.95%）· 撤掉后 ' + f8r.pct + '% · 注入 ' + f8back);

  chk('F9', '这一层不许抛脚本错误', !perr.length, perr.length ? perr.slice(0, 2).join(' | ') : '零异常');
  chk('F10', '每条 CDP 调用都按时返回（门不许假死）', !hangs.length,
    hangs.length ? hangs.slice(0, 3).join(' | ') : '共 ' + mid + ' 次调用（' + Object.keys(shots).length + ' 张截图 + ' + (mid - Object.keys(shots).length) + ' 次求值）全部按时');
} catch (e) {
  chk('F0', '门自身跑完了（浏览器/导航失败会红在这里）', false, String(e.message || e));
} finally {
  chrome.kill('SIGKILL');
  try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 9, retryDelay: 120 }); } catch (e) {}
}

const bad = rows.filter((r) => !r.ok);
rows.forEach((r) => console.log((r.ok ? '  OK  ' : '  FAIL') + ' ' + r.id.padEnd(3) + ' ' + r.name.padEnd(46) + ' · ' + r.detail));
console.log('\n像素到货门：' + rows.length + ' 项，非 success ' + bad.length + ' 个 → ' + (bad.length ? 'FAIL' : 'PASS'));
process.exit(bad.length ? 1 : 0);
