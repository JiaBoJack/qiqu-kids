// 第三十三批新增的强制门：PWA 发布外壳（viewport / 标题 / 描述 / manifest 颜色 / 图标安全区）
// 加上「常驻屏小字地板」与「放大态不破版」两条实测线。
// 判据 19 项：P1–P7 纯静态（不启浏览器就能判）+ P19 标签页图标声明 + P8–P10 三档视口 × 8 屏逐屏走到（320x568 / 390x844 / 844x390）
//   + P11 常驻屏最小字号 ≥11px + P12 门不许空转 + P13 整页不许横向越界 + P14 元素不许横向越出视口
//   + P15 越界计数器自证 + P16 双击不放大是靠 touch-action 管住的 + P17 零脚本错误 + P18 零卡死
// 用法：node tools/_pwa-check.mjs（要 Chromium，路径靠 CHROME_BIN）；全过退出 0，有不过退出 1。
//
// 为什么要这一道（改前读数记在 docs/当前状态.md §3.35）：
//   此前二十三道门量的是**页面里**的东西，**页面外那一层**（viewport meta、<title>、manifest、
//   图标、启动屏颜色）一道都没看过——而那正是「装到手机上 / 把链接发给别的家长」时唯一被看见的一层。
//   本批在这层里实测到四处，以及一条**改法被自己的实测否掉**的结论：
//   ① `<title>` 还写着「…交互原型」，manifest 的 name 却是「奇趣乐园 · 2-5岁启蒙」：
//      浏览器标签、书签、历史、聊天窗口的链接预览都会念出「原型」两个字（页面还完全没有 meta description）。
//   ② manifest `background_color` 写 `#FFF6E9`，产品真值是 `--cream:#FFF6E3`（css/app.css:16）：
//      启动屏与首页底色差一档。
//   ③ `purpose:"maskable"` 直接复用了 `icon-512.png`：那张图内容最远半径 **200px**，
//      超出 maskable 的 66% 安全圆（512 图上半径 169px）→ 部分启动器会把熊耳朵裁掉一截。
//   ④ 贴纸页的成就说明长期挂着 **9.5px**（横屏 ≤600 高）/10.5px 的字，首页 tc-seen 10px：
//      家长看不清时唯一的自救路（双指放大）被 viewport 的 `user-scalable=no` 堵着。
//
// 关于第 ④ 条为什么**没有**改成「放开缩放」，以及这道门为什么不判「用户能不能放大」：
//   headless Chromium 造不出真实 pinch，四条证据都在本批实测里（/tmp/_r34_zoom*.mjs、/tmp/_r34_pan*.mjs）：
//     · `Input.synthesizePinchGesture` 与 `Input.dispatchGesture` 的 pinchStart/pinchGain/pinchEnd
//       在「允许缩放」和「关死缩放」两种 meta 的页面上跑，`visualViewport.scale` 全都停在 1；
//     · `Emulation.setPageScaleFactor` 会**无视** `user-scalable=no`，照样把 scale 抬起来——
//       所以它既不能证明「放开了」，也不能证明「没放开」；
//     · 放大态下能否平移，在三个对照页（100vh+overflow:hidden / 100vh / 300vh）上 pageLeft 全为 0，
//       只有 300vh 那种普通长页面 `scrollTo` 才动得了 → 判不了的是 headless，不是本应用的壳。
//   结论：这道门只判**用户真走得到、CI 真量得出**的东西——小字地板（P11）与横向越界（P13–P15），
//   「要不要放开双指放大」留给真机定夺（docs/当前状态.md §4.1 第 41 条）。
//   放开缩放的成本本批倒是量出来了（/tmp/_r34_zoom5.mjs，用 documentElement.style.zoom 当重排代理，
//   它确实会重排：home 最小字 11 → 16.5）：等效宽度缩到 1/1.5 时 320x568 首页出现 4 处文字被容器裁、
//   缩到 1/2 起 `#heroBubble` 横向顶出 24px、1/3 顶出 196px。这些是「放开缩放以后才会碰到的账」，
//   现在缩放关着、用户走不到，所以**记在文档里当放开缩放的代价**，不写进门——
//   给一个用户到不了的状态定判据，等于给门装一根不会亮的灯管。
//
// 写探针时注意（沿用前两批的教训）：
//   · 端口不许写死：`--remote-debugging-port=0` + 读 `DevToolsActivePort`，且只接本仓库 target。
//   · 每条 CDP 调用带看门狗，超时记 hangs[] 由 P18 报「卡在哪一句」，CI 里绝不假死。
//   · 量尺寸前先关动画（关到 `*` 级、且幂等）：popIn 的 transform 会把矩形量大/量小。
//   · 页面内遍历不许在 forEach 里 await，全部同步跑完再返回一个数组。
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
const FLOOR = 11;          // 常驻屏小字地板（px）——与 css/app.css 那段注释同一条口径

/* ---------- 产品真值（判据不许手抄，全部从文件里现算） ---------- */
const html = read('index.html');
const css = read('css/app.css');
const sw = read('sw.js');
const mf = JSON.parse(read('manifest.webmanifest'));
const varOf = (n) => (new RegExp('--' + n + '\\s*:\\s*(#[0-9A-Fa-f]{3,8})').exec(css) || [, ''])[1].toUpperCase();
const CREAM = varOf('cream'), SUNNY = varOf('sunny');
const vpm = (/name=["']viewport["'][^>]*content=["']([^"']*)["']/i.exec(html) || [, ''])[1];
const title = (/^\s*<title[^>]*>([\s\S]*?)<\/title>/im.exec(html) || [, ''])[1].trim();
const descRe = new RegExp('name=["\']description["\'][^>]*content=["\']([^"\']*)["\']', 'i');
const pageDesc = (descRe.exec(html) || [, ''])[1].trim();
const BAD_WORD = /原型|待补|占位|placeholder|demo|TODO|test|测试/i;

/* ---------- 最小 PNG 解码（只支持非隔行 8bit；换图了要报「读不懂」而不是放过） ---------- */
function pngInfo(file) {
  const b = fs.readFileSync(path.join(ROOT, file));
  if (b.slice(0, 8).toString('hex') !== '89504e470d0a1a0a') return { err: '不是 PNG' };
  let off = 8, ihdr = null, idat = [], plte = null;
  while (off + 8 <= b.length) {
    const len = b.readUInt32BE(off), type = b.toString('ascii', off + 4, off + 8);
    const data = b.slice(off + 8, off + 8 + len);
    if (type === 'IHDR') ihdr = { w: data.readUInt32BE(0), h: data.readUInt32BE(4), depth: data[8], color: data[9], inter: data[12] };
    else if (type === 'IDAT') idat.push(data);
    else if (type === 'PLTE') plte = data;
    else if (type === 'IEND') break;
    off += 12 + len;
  }
  if (!ihdr) return { err: '没有 IHDR' };
  if (ihdr.depth !== 8 || ihdr.inter !== 0) return { err: `只支持 8bit 非隔行（depth=${ihdr.depth} interlace=${ihdr.inter}）` };
  const ch = ihdr.color === 6 ? 4 : ihdr.color === 2 ? 3 : ihdr.color === 3 ? 1 : ihdr.color === 0 ? 1 : 0;
  if (!ch) return { err: `不支持的色彩类型 colorType=${ihdr.color}` };
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const stride = ihdr.w * ch, out = Buffer.alloc(ihdr.h * stride);
  let p = 0;
  for (let y = 0; y < ihdr.h; y++) {
    const ft = raw[p++], line = raw.slice(p, p + stride); p += stride;
    const cur = out.slice(y * stride, y * stride + stride), prev = y ? out.slice((y - 1) * stride, y * stride) : Buffer.alloc(stride);
    for (let x = 0; x < stride; x++) {
      const a = x >= ch ? cur[x - ch] : 0, bb = prev[x], c = x >= ch ? prev[x - ch] : 0;
      let v = line[x];
      if (ft === 1) v += a; else if (ft === 2) v += bb; else if (ft === 3) v += (a + bb) >> 1;
      else if (ft === 4) { const pp = a + bb - c, pa = Math.abs(pp - a), pb = Math.abs(pp - bb), pc = Math.abs(pp - c); v += (pa <= pb && pa <= pc) ? a : (pb <= pc ? bb : c); }
      else if (ft !== 0) return { err: `未知滤波类型 ${ft}` };
      cur[x] = v & 255;
    }
  }
  return { ...ihdr, ch, out, plte };
}
// 内容（与四角底色不同的像素）相对中心的最远半径与包围盒
function contentBox(file) {
  const im = pngInfo(file);
  if (im.err) return { err: im.err };
  const { w, h, ch, out, plte } = im;
  const rgb = (x, y) => {
    const i = y * w * ch + x * ch;
    if (ch === 1) { const j = out[i] * 3; return [plte[j], plte[j + 1], plte[j + 2]]; }
    return [out[i], out[i + 1], out[i + 2]];
  };
  const bg = rgb(2, 2), cx = w / 2, cy = h / 2;
  let far = 0, n = 0, minx = w, maxx = 0, miny = h, maxy = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = rgb(x, y);
    if (Math.abs(c[0] - bg[0]) + Math.abs(c[1] - bg[1]) + Math.abs(c[2] - bg[2]) <= 24) continue;
    n++; far = Math.max(far, Math.hypot(x - cx, y - cy));
    if (x < minx) minx = x; if (x > maxx) maxx = x; if (y < miny) miny = y; if (y > maxy) maxy = y;
  }
  return { w, h, far: Math.round(far), n, box: [minx, miny, maxx + 1, maxy + 1], safe: Math.round(w * 0.33), bg };
}

/* ---------- P1–P7：静态 ---------- */
const vpMiss = ['width=device-width', 'initial-scale=1', 'viewport-fit=cover'].filter((kv) => {
  const [k, v] = kv.split('=');
  return !new RegExp('\\b' + k + '\\s*=\\s*' + v + '\\b', 'i').test(vpm);
});
chk('P1', 'viewport 必须含 width=device-width / initial-scale=1 / viewport-fit=cover（缩放冻结是 §5 记录在案的取舍）',
  !!vpm && !vpMiss.length, vpMiss.length ? '缺 ' + vpMiss.join('、') : vpm);
chk('P2', '<title> 与 manifest name 同源，且不许出现「原型/测试/占位」', !!title && title === mf.name && !BAD_WORD.test(title),
  `title=「${title}」 vs manifest.name=「${mf.name}」`);
chk('P3', '页面 meta description 必须等于 manifest description（发给家长的那句话只有一份）',
  !!pageDesc && pageDesc === (mf.description || ''),
  pageDesc ? (pageDesc === mf.description ? '一致 · ' + pageDesc.slice(0, 30) : '与 manifest 不符：' + pageDesc.slice(0, 24))
    : '（页面没有 meta description）manifest 那句：' + (mf.description || '（也没有）').slice(0, 24));
chk('P4', 'manifest 颜色必须等于 CSS 真值（theme_color=--sunny、background_color=--cream）',
  (mf.theme_color || '').toUpperCase() === SUNNY && (mf.background_color || '').toUpperCase() === CREAM,
  `theme ${mf.theme_color} vs --sunny ${SUNNY} · bg ${mf.background_color} vs --cream ${CREAM}`);
const iconErr = [], iconDim = [];
(mf.icons || []).forEach((i) => {
  const f = i.src.replace(/^\.\//, '');
  if (!fs.existsSync(path.join(ROOT, f))) { iconErr.push(f + ' 不在磁盘'); return; }
  const im = pngInfo(f);
  if (im.err) { iconErr.push(f + ' ' + im.err); return; }
  const real = im.w + 'x' + im.h;
  if (real !== i.sizes) iconErr.push(`${f} 声明 ${i.sizes} 实为 ${real}`);
  iconDim.push(`${f.split('/').pop()}=${real}/${im.color === 3 ? '调色板' : im.ch === 4 ? 'RGBA' : 'RGB'}`);
});
chk('P5', 'manifest 每个图标都在磁盘、PNG 读得懂、真实像素等于声明尺寸', !iconErr.length,
  iconErr.length ? iconErr.join(' | ') : iconDim.join(' '));
const mask = (mf.icons || []).filter((i) => /maskable/.test(i.purpose || ''));
const anyReuse = mask.filter((m) => (mf.icons || []).some((i) => /(^|\s)any(\s|$)/.test(i.purpose || '') && i.src === m.src));
const maskBox = mask.map((m) => ({ src: m.src, ...contentBox(m.src.replace(/^\.\//, '')) }));
const maskBad = maskBox.filter((m) => m.err || m.far > m.safe);
chk('P6', 'maskable 图标必须单独一张且内容落在 66% 安全圆内', mask.length > 0 && !anyReuse.length && !maskBad.length,
  anyReuse.length ? 'maskable 复用了 any 那张：' + anyReuse.map((x) => x.src).join(',')
    : maskBad.length ? maskBad.map((m) => (m.src.split('/').pop() + ' 最远 ' + m.far + 'px > 安全 ' + m.safe + 'px' + (m.err ? '（' + m.err + '）' : ''))).join(' | ')
      : maskBox.map((m) => m.src.split('/').pop() + ' 最远 ' + m.far + '/' + m.safe + 'px · 内容盒 ' + m.box.join('-')).join(' | '));
const coreList = (/const CORE = \[([\s\S]*?)\];/.exec(sw) || [, ''])[1].match(/'([^']+)'/g) || [];
const coreMiss = coreList.map((s) => s.replace(/'/g, '').replace(/^\.\//, '')).filter((f) => !fs.existsSync(path.join(ROOT, f)));
chk('P7', 'sw.js CORE 里每一条都在磁盘（漏传一个就是一条静默不缓存）', coreList.length > 0 && !coreMiss.length,
  coreMiss.length ? '磁盘上没有：' + coreMiss.join('、') : 'CORE ' + coreList.length + ' 项全部在磁盘');

/* P19 标签页图标：不声明 <link rel="icon"> 时浏览器每趟自己够一次 /favicon.ico。
   实测（真 http 源交替两轮，/tmp/_r46_load.mjs）：改前每趟必一条 `favicon.ico=404`，
   加上声明后两轮都是「非 200：无」。这一条不是速度问题（冷启动 138/157 → 131/142ms，
   差值在噪声里），是「发给别的家长的链接、书签、历史记录里那枚图标是默认地球而不是熊」。
   判据还钉两头：href 指向的文件必须真在磁盘、且必须已在 CORE 里（不许为了 favicon 新增一个
   没登记的文件——那正是 §3.35 里 maskable 那张图踩过的坑）。
   坑（本批踩过，记下来）：index.html 里我写的说明注释含有字面 `<link rel="icon">` 字样，
   正则把它当成第二条声明 → 「声明 2 条」假红。所以匹配前先剥掉 <!-- --> 注释。 */
const htmlCode = html.replace(/<!--[\s\S]*?-->/g, '');
const iconLinks = (htmlCode.match(/<link[^>]*rel=(["'])icon\1[^>]*>/gi) || []);
const iconHref = iconLinks.length ? (((/href=["']([^"']+)["']/i.exec(iconLinks[0]) || [, ''])[1]).replace(/^\.\//, '')) : '';
const inCore = coreList.map((s) => s.replace(/'/g, '').replace(/^\.\//, ''));
const iconCached = inCore.indexOf(iconHref) >= 0;
chk('P19', '必须声明 <link rel="icon"> 且指向「已在 CORE、真在磁盘」的那张图（不声明每趟必吃一条 /favicon.ico 404）',
  iconLinks.length === 1 && !!iconHref && fs.existsSync(path.join(ROOT, iconHref)) && iconCached,
  `声明 ${iconLinks.length} 条 · href=${iconHref || '无'} · 磁盘 ${(!!iconHref) && fs.existsSync(path.join(ROOT, iconHref))} · 在 CORE ${iconCached} · 磁盘另有 favicon.ico ${fs.existsSync(path.join(ROOT, 'favicon.ico'))}`);

/* ---------- 页内量法（同步遍历，回一个数组；z 传了就顺手把 zoom 设上） ---------- */
const boot = 'window.__PW=function(z){var de=document.documentElement;if(z!==undefined)de.style.zoom=z===""?"":z;' +
  'var vw=window.innerWidth,mn=1e9,who="",n=0,t11=0,t115=0,ov=0,ox=0,ow="";' +
  'var all=document.querySelectorAll(".screen.active *");' +
  'for(var i=0;i<all.length;i++){var e=all[i];if(!e.textContent||!e.textContent.trim())continue;' +
  'var s=getComputedStyle(e);if(s.display==="none"||s.visibility==="hidden")continue;n++;' +
  'var f=Math.round(parseFloat(s.fontSize)*10)/10;' +
  'if(f<mn){mn=f;who=(e.id?"#"+e.id:e.tagName.toLowerCase()+"."+String(e.className||"").split(" ")[0]);}' +
  'if(f<'+FLOOR+')t11++;if(f<11.5)t115++;' +
  'var r=e.getBoundingClientRect();if(r.width>0&&r.height>0){var d=Math.max(0,Math.round(r.right-vw),Math.round(-r.left));' +
  'if(d>0){ov++;if(d>ox){ox=d;ow=(e.id?"#"+e.id:e.tagName.toLowerCase()+"."+String(e.className||"").split(" ")[0]);}}}}' +
  'return {min:mn,who:who,n:n,t11:t11,t115:t115,ov:ov,ox:ox,ow:ow,' +
  'docX:de.scrollWidth-de.clientWidth,vw:vw,vh:window.innerHeight,' +
  'ta:getComputedStyle(document.body).touchAction,zoom:de.style.zoom||"1"};};';

const WALK = `(function(z){var out=[];
function v(nm,fn){try{fn();var m=window.__PW(z);m.name=nm;out.push(m);}catch(e){out.push({name:nm+" 抛错",err:String(e.message||e)});}}
v('home',function(){go('home');renderHome();});
v('stickers',function(){go('home');renderHome();go('stickers');});
v('parent',function(){go('home');renderHome();go('parent');renderParent();});
v('shop',function(){go('home');renderHome();go('shop');renderShop('theme');});
v('hanzi-list',function(){go('home');renderHome();launchGame('hanzi');});
v('hanzi-detail',function(){go('home');renderHome();launchGame('hanzi');var d=document.querySelector('[data-hanzi]');if(d)d.click();});
v('music',function(){go('home');renderHome();launchGame('music');});
v('rhyme',function(){go('home');renderHome();launchGame('rhyme');});
return out;})`;

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'qiqu-pwa-'));
const chrome = spawn(CHROME_BIN, ['--headless=new', '--disable-gpu', '--no-sandbox', '--mute-audio',
  '--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required',
  '--remote-debugging-port=' + PORT, '--window-size=390,844', '--user-data-dir=' + profile, 'about:blank'], { stdio: 'ignore' });
const hangs = [];
const VPS = [[320, 568], [390, 844], [844, 390]];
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
  const CW = +(process.env.PCW || 25000);
  const send = (method, params, label) => new Promise((res, rej) => {
    const id = ++mid; pend.set(id, res);
    sock.send(JSON.stringify({ id, method, params: params || {} }));
    setTimeout(() => { if (pend.has(id)) { pend.delete(id); rej(new Error('CDP 无响应 ' + method + ' @ ' + (label || '?'))); } }, CW);
  });
  const ev = async (expression, where) => {
    let r;
    try { r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, 'ev:' + (where || '')); }
    catch (e) { hangs.push((where || 'evaluate') + '（' + String(expression).slice(0, 40).replace(/\s+/g, ' ') + '）'); return undefined; }
    const rr = r.result && r.result.result;
    if (rr && rr.exceptionDetails) { perr.push(String((rr.exceptionDetails.exception && (rr.exceptionDetails.exception.description || rr.exceptionDetails.exception.value)) || rr.exceptionDetails.text)); return undefined; }
    return rr ? rr.value : undefined;
  };
  await send('Runtime.enable'); await send('Page.enable');
  await send('Page.addScriptToEvaluateOnNewDocument', { source: boot });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await send('Page.navigate', { url: 'file:///' + path.join(ROOT, 'index.html') }, '导航');
  let ready = false;
  for (let i = 0; i < 240 && !ready; i++) {
    ready = await ev("(typeof launchGame==='function'&&typeof renderHome==='function'&&document.readyState==='complete')?'y':'n'", '等页面就绪') === 'y';
    if (!ready) await sleep(200);
  }
  if (!ready) throw new Error('页面 48s 没就绪');
  // 关动画（幂等、到 * 级）——P13–P15 量的是矩形，popIn 的 transform 会把数弄假
  await ev("(function(){if(!document.getElementById('__noanim')){var s=document.createElement('style');s.id='__noanim';" +
    "s.textContent='*,*::before,*::after{animation:none!important;transition:none!important}';document.head.appendChild(s);}return 1;})()", '关动画');

  /* ---- P8–P12：三档视口逐屏量常驻屏字号（必须在没放大的时候量） ---- */
  const scan = [];
  for (const [w, h] of VPS) {
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true }, 'vp ' + w + 'x' + h);
    await sleep(240);
    const res = await ev(WALK + '(undefined)', '逐屏字号 ' + w + 'x' + h) || [];
    res.forEach((m) => { m.vp = w + 'x' + h; scan.push(m); });
    const bad = res.filter((m) => m.err);
    chk('P' + (8 + VPS.findIndex((x) => x[0] === w)), w + 'x' + h + ' 逐屏走查跑到了每一屏', res.length >= 8 && !bad.length,
      res.length + ' 屏' + (bad.length ? ' · 抛错于 ' + bad[0].name + '：' + bad[0].err : ' · 最小 ' + Math.min(...res.map((m) => m.min || 1e9)) + 'px'));
  }
  const errWalk = scan.filter((m) => m.err);
  const under = scan.filter((m) => m.min < FLOOR);
  const minAll = errWalk.length ? 0 : Math.min(...scan.map((m) => m.min));
  const whoMin = scan.find((m) => m.min === minAll) || {};
  const tinyAll = scan.reduce((a, m) => a + (m.t11 || 0), 0);
  const t115All = scan.reduce((a, m) => a + (m.t115 || 0), 0);
  chk('P11', '常驻屏最小字号 ≥' + FLOOR + 'px（弹窗/庆祝的压缩档不在扫描范围里：只走 .screen.active）',
    !errWalk.length && under.length === 0 && minAll >= FLOOR,
    (under.length ? under.map((m) => m.vp + ' ' + m.name + ' 最小 ' + m.min + 'px（' + m.who + '）').join(' | ')
      : '三档视口 × 8 屏最小 ' + minAll + 'px（' + (whoMin.vp || '?') + ' ' + (whoMin.who || '?') + '）')
      + ' · <' + FLOOR + 'px ' + tinyAll + ' 处 · <11.5px ' + t115All + ' 处');
  chk('P12', '门不许空转：三档视口每屏都真的量到字、且没留在放大态', scan.length >= 24 && !errWalk.length && scan.every((m) => m.n >= 12 && m.zoom === '1'),
    '量到 ' + scan.length + ' 屏次 · 每屏有字元素最少 ' + Math.min(...scan.map((m) => m.n || 0)) + ' 个（' + (scan.find((m) => m.n === Math.min(...scan.map((x) => x.n || 0))) || {}).name + '）· zoom 全为 1');

  /* ---- P13–P15：横向越界两条实测线（全部取 zoom=1 的走查读数）+ 计数器自证 ---- */
  const docBad = scan.filter((m) => m.docX > 0 || m.err);
  const overBad = scan.filter((m) => !m.err && (m.ov || 0) > 0);
  chk('P13', '三档视口 × 8 屏：整页横向越界（scrollWidth-clientWidth）必须为 0',
    scan.length >= 24 && !docBad.length,
    docBad.length ? docBad.slice(0, 3).map((m) => m.vp + ' ' + m.name + ' +' + m.docX + 'px').join(' | ')
      : scan.length + ' 屏次整页越界 0 · 各档视口宽 ' + VPS.map((v) => v[0]).join('/') + 'px');
  chk('P14', '三档视口 × 8 屏：任何有字的可见元素都不许横向越出视口',
    scan.length >= 24 && !overBad.length,
    overBad.length ? overBad.slice(0, 3).map((m) => m.vp + ' ' + m.name + ' 越界 ' + m.ov + ' 处，最远 ' + m.ox + 'px（' + m.ow + '）').join(' | ')
      : scan.length + ' 屏次元素越界 0 处');
  // P15 自证：往当前屏塞一条「比视口宽 60px」的条子，计数器必须立刻量到，撤掉后必须归零
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true }, '定 390x844');
  await ev("(function(){go('home');renderHome();return window.__PW('');})()", '探针前基线');
  const prb = await ev("(function(){var s=document.querySelector('.screen.active');" +
    "var d=document.createElement('div');d.id='__ovprobe';d.textContent='越界探针';" +
    "d.style.cssText='position:absolute;left:0;top:0;height:8px;background:#f00;width:'+(window.innerWidth+60)+'px';" +
    "s.appendChild(d);var hit=window.__PW('');d.remove();var after=window.__PW('');" +
    "return JSON.stringify({ov:hit.ov,ox:hit.ox,ow:hit.ow,was:hit.ov-after.ov,after:after.ov});})()", '越界探针');
  const P = prb ? JSON.parse(prb) : {};
  chk('P15', '越界计数器不是死的：注入一条 +60px 的横条必须当场量到、撤掉后归零',
    !!prb && P.ov >= 1 && P.ox >= 55 && P.was >= 1 && P.after === 0,
    prb ? '注入后越界 ' + P.ov + ' 处 / 最远 ' + P.ox + 'px（' + P.ow + '）· 撤掉后越界 ' + P.after + ' 处' : '探针调用没返回');

  /* ---- P16 真手势双击不许放大：这条当初是关掉缩放的唯一理由，现在由 touch-action 管着 ---- */
  await ev("(function(){go('home');renderHome();return 1;})()", '回首页');
  await sleep(220);
  const tgt = await ev("(function(){var e=document.querySelector('.screen.active button,.screen.active .game-card');" +
    "if(!e)return null;var r=e.getBoundingClientRect();return JSON.stringify({x:Math.round(r.left+r.width/2)," +
    "y:Math.round(r.top+r.height/2),c:(e.id?'#'+e.id:e.tagName.toLowerCase()+'.'+String(e.className||'').split(' ')[0])," +
    "ta:getComputedStyle(e).touchAction});})()", '找双击目标');
  let dbl = null;
  if (tgt) {
    const q = JSON.parse(tgt);
    await send('Input.synthesizeTapGesture', { x: q.x, y: q.y, duration: 60, count: 2, gestureSourceType: 'touch' }, '双击');
    await sleep(600);
    dbl = { scale: await ev('visualViewport.scale', '读双击后 scale'), ta: q.ta, c: q.c };
  }
  const taRule = /\.app\{|[^{}]*touch-action\s*:\s*manipulation/.test(css);
  chk('P16', '真手势双击不得放大界面，且靠的是 CSS 里的 touch-action:manipulation（不是 meta 关死缩放）',
    !!dbl && +dbl.scale === 1 && taRule,
    dbl ? dbl.c + ' touch-action=' + dbl.ta + ' → scale=' + dbl.scale + ' · CSS 声明 ' + (taRule ? '在' : '不在') : '没找到可双击的目标');
  chk('P17', '外壳这一层不许抛脚本错误', !perr.length, perr.length ? perr.slice(0, 2).join(' | ') : '零异常');
  chk('P18', '每条 CDP 调用都按时返回（门不许假死）', !hangs.length,
    hangs.length ? hangs.slice(0, 3).join(' | ') : '静态 + 走查 + 探针 + 手势共 ' + mid + ' 次调用全部按时');
} catch (e) {
  chk('P0', '门自身跑完了（浏览器/导航失败会红在这里）', false, String(e.message || e));
} finally {
  chrome.kill('SIGKILL');
  // 临时目录要兜住：Chromium 被 SIGKILL 后还在往里写，rmSync 会抛 ENOTEMPTY 把整道门弄崩（本批实测踩过一次）
  try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 9, retryDelay: 120 }); } catch (e) {}
}

/* ---------- 出报告 ---------- */
const bad = rows.filter((r) => !r.ok);
rows.forEach((r) => console.log((r.ok ? '  OK  ' : '  FAIL') + ' ' + r.id.padEnd(3) + ' ' + r.name.padEnd(44) + ' · ' + r.detail));
console.log('\n发布外壳门：' + rows.length + ' 项，非 success ' + bad.length + ' 个 → ' + (bad.length ? 'FAIL' : 'PASS'));
process.exit(bad.length ? 1 : 0);
