// 用法：node tools/_audit.mjs —— 静态体检：图标名 / data-action 有没有人接 / DOM id 存不存在 / ART 键 / sw 预缓存清单
import fs from 'fs';
import path from 'path';
const ROOT = path.join(import.meta.dirname, '..');
const rd = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const jsFiles = fs.readdirSync(path.join(ROOT, 'js')).filter(f => f.endsWith('.js')).map(f => 'js/' + f);
const src = {}; jsFiles.forEach(f => src[f] = rd(f));
const html = rd('index.html');
const out = [];
const say = (t) => { out.push(t); };

// 1) 图标名
const art = src['js/art.js'];
const iconKeys = new Set([...art.matchAll(/^\s{2}([A-Za-z][A-Za-z0-9]*)\s*:\s*'/gm)].map(m => m[1]));
const iconUse = new Map();
for (const f of jsFiles) for (const m of src[f].matchAll(/\bicon\(\s*'([A-Za-z0-9]+)'/g)) {
  if (!iconUse.has(m[1])) iconUse.set(m[1], []); iconUse.get(m[1]).push(f);
}
const badIcon = [...iconUse.keys()].filter(k => !iconKeys.has(k));
say('图标：定义 ' + iconKeys.size + ' 个，用到 ' + iconUse.size + ' 个，缺失 ' + (badIcon.length ? '★ ' + badIcon.join(', ') : '0'));

// 2) data-action 值 vs 处理分支
const actAll = new Map();
for (const f of jsFiles) for (const m of src[f].matchAll(/data-action="([a-z-]+)"/g)) {
  if (!actAll.has(m[1])) actAll.set(m[1], new Set()); actAll.get(m[1]).add(f);
}
const dead = [];
for (const [a, files] of actAll) {
  const esc = a.replace(/-/g, '\\-');
  const handled = [...files].some(f => {
    const sel = new RegExp('\\[data-action="' + esc + '"\\]').test(src[f]);   // closest()/querySelector 里再出现一次
    const markup = (src[f].match(new RegExp('data-action="' + esc + '"', 'g')) || []).length;
    const str = new RegExp("'" + esc + "'").test(src[f]);
    return str || (sel && markup >= 2);
  });
  if (!handled) dead.push(a + ' (' + [...files].join(',') + ')');
}
say('data-action：共 ' + actAll.size + ' 个，没有分支处理的 ' + (dead.length ? '★ ' + dead.join(', ') : '0'));

// 3) DOM id：$('#x') / getElementById('x') 要在 index.html 或某个模板字符串里出现
const htmlIds = new Set([...html.matchAll(/id="([^"]+)"/g)].map(m => m[1]));
const tplIds = new Set();
for (const f of jsFiles) for (const m of src[f].matchAll(/id="([^"]+)"/g)) tplIds.add(m[1]);
const refIds = new Map();
for (const f of jsFiles) for (const m of src[f].matchAll(/\$\('#([A-Za-z][\w-]*)'\)|getElementById\('([A-Za-z][\w-]*)'\)/g)) {
  const id = m[1] || m[2]; if (!refIds.has(id)) refIds.set(id, []); refIds.get(id).push(f);
}
const missing = [...refIds].filter(([id]) => !htmlIds.has(id) && !tplIds.has(id));
say('DOM id：引用 ' + refIds.size + ' 个，两处都找不到的 ' + (missing.length ? '★ ' + missing.map(([i, f]) => i + '<-' + f.join(',')).join(' | ') : '0'));

// 4) 重复 id
const dupHtml = [...html.matchAll(/id="([^"]+)"/g)].map(m => m[1]);
const seen = new Set(), dup = dupHtml.filter(i => seen.has(i) ? true : (seen.add(i), false));
say('index.html 重复 id：' + (dup.length ? '★ ' + [...new Set(dup)].join(', ') : '0'));

// 5) ART 键（sceneSVG 里用到的名字）
const artBlock = art.slice(art.indexOf('const ART = {'), art.indexOf('const ICONS = {'));
const artKeys = new Set([...artBlock.matchAll(/^\s{2}([A-Za-z][A-Za-z0-9]*)\s*[(:]/gm)].map(m => m[1]));
const artUse = new Set([...(src['js/story.js'] + src['js/poem.js'] + src['js/rhyme.js'] + src['js/hanzi.js'] + src['js/games.js'] + src['js/home.js'] + art).matchAll(/\bART\.([A-Za-z0-9]+)\b/g)].map(m => m[1]));
const badArt = [...artUse].filter(k => !artKeys.has(k));
say('ART 键：定义 ' + artKeys.size + '，用到 ' + artUse.size + '，缺失 ' + (badArt.length ? '★ ' + badArt.join(', ') : '0'));

// 6) sw 预缓存清单里的文件是否存在
const sw = rd('sw.js');
const list = [...sw.matchAll(/'\.\/([\w./-]+)'/g)].map(m => m[1]);
const noFile = list.filter(p => !fs.existsSync(path.join(ROOT, p)));
say('sw.js 预缓存 ' + list.length + ' 项，磁盘上不存在 ' + (noFile.length ? '★ ' + noFile.join(', ') : '0'));

// 7) 加载顺序：index.html 的 script 顺序 vs README 声明
const order = [...html.matchAll(/src="js\/([\w.]+)"/g)].map(m => m[1]);
say('脚本顺序：' + order.join(', '));

// 8) 明显的等号误用（if(x=y) 形式，排除 ==/!=/>=/<=）
for (const f of jsFiles) {
  src[f].split('\n').forEach((ln, i) => {
    if (/\bif\s*\([^=!<>]*?\([^)]*\)\s*=\s*[^=]/.test(ln) || /\)\s*=\s*\w/.test(ln.replace(/==/g, ''))) {
      if (/if\s*\(.*[^=!<>]=[^=]/.test(ln) && !/===|!==|=>|>=|<=/.test(ln)) say('可疑赋值 ' + f + ':' + (i + 1) + ' ' + ln.trim().slice(0, 90));
    }
  });
}

// 9) 年龄档开关的位置（第十五批）：这是大人定的事，首页不许再有一键切的入口，家长中心里才有
const homeSec = html.slice(html.indexOf('data-screen="home"'), html.indexOf('data-screen="animals"'));
const homePill = (homeSec.match(/age-pill|data-age|年龄模式/g) || []).length;
const metaT = src['js/meta.js'];
const inParent = /\[data-age\]/.test(metaT) && /data-age="small"/.test(metaT) && /data-age="big"/.test(metaT);
say('年龄档开关：首页残留 ' + homePill + ' 处（应 0）· 家长中心模板与点击分支 ' + (inParent ? '都在' : '★ 不见了'));
if (homePill) say('★ 首页不该有年龄档开关（挪进家长中心），index.html home 段里出现 ' + homePill + ' 处');
if (!inParent) say('★ 家长中心的年龄档开关没了：meta.js 里应有 data-age="small"/"big" 模板和 [data-age] 点击分支');

// 10) 屏幕时间加减号（第十六批）：家长中心必须是「−/＋ 每次 ±5 分钟、0=不限、上限 2 小时」的步进器，
//     不许退回旧预设档 chips；上限必须真的钳在 LIMIT_MAX 上（不然 ±0 之外还能按出去）
const stepOK = /data-limit-step="-1"/.test(metaT) && /\[data-limit-step\]/.test(metaT)
  && /Math\.min\(LIMIT_MAX/.test(metaT) && /data-limit-step="1"/.test(metaT);
const oldChips = (metaT.match(/data-limit="/g) || []).length + (metaT.match(/\bLIMITS\b/g) || []).length;
say('限额加减号：步进器与上限钳制 ' + (stepOK ? '都在' : '★ 不见了') + ' · 旧预设档残留 ' + oldChips + ' 处（应 0）');
if (!stepOK) say('★ 限额加减号没了：meta.js 应有 data-limit-step="-1"/"1" 模板、[data-limit-step] 分支和 Math.min(LIMIT_MAX,…) 钳制');
if (oldChips) say('★ 旧的限额预设档回来了（data-limit="/LIMITS）：家长中心应是加减号步进器（第十六批）');

// 11) 拼一拼完成句（第十八批）：语音是串行的（新 speak 会 cancel 旧句），所以「拼完→下一轮」的等待≈语音时长。
//     旧句「拼好啦！这是X，N 行 N 列，一共 M 块。」24 字要念 ~8 秒，孩子每轮拼完都得干等；改成 12 字短句砍一半。
//     完成句只念不显示，退回旧长句=等待立刻涨回 8 秒，这里盯死。
const gamesT = src['js/games.js'];
const pzSay = /'拼好啦！'\+\(Puzzle\.n\*Puzzle\.n\)\+' 块拼成'\+PUZZLE_PICS\[Puzzle\.kind\]\.name\+'！'/.test(gamesT);
const oldTail = (gamesT.match(/' 行 '|' 列，一共 '/g) || []).length;
say('拼一拼完成句：短模板 ' + (pzSay ? '在' : '★ 不见了') + ' · 旧长句残留 ' + oldTail + ' 处（应 0）');
if (!pzSay) say('★ 拼一拼完成句没了短模板：games.js 应是 \'拼好啦！\'+(Puzzle.n*Puzzle.n)+\' 块拼成\'+名字+\'！\'（等待≈语音时长，长句=长干等）');
if (oldTail) say('★ 旧长句残留 ' + oldTail + ' 处（\' 行 \' / \' 列，一共 \'）：拼一拼完成句退回旧写法，又要念 ~8 秒');

// 12) 音乐跟弹完成句（第二十批）：跟弹最后一音到进结算，中间隔着完成句的朗读（语音串行，later 按
//     sayMs 调度），句长就是孩子的干等时长。旧句「《X》弹完啦，N 个音都对！」18 字（含数字）实测
//     小档 6329ms；改成「《X》弹完啦！」10 字、小档 3882ms，砍 39%。音数在进度条满格看得见。
//     和拼一拼不同：这句在 #musicTxt 有显示（不只是朗读），屏上文字也跟着变短。
const musicSay = /'《'\+nm\+'》弹完啦！'/.test(gamesT);
const musicOld = (gamesT.match(/' 个音都对|'弹完啦，'/g) || []).length;
say('音乐完成句：短模板 ' + (musicSay ? '在' : '★ 不见了') + ' · 旧长句残留 ' + musicOld + ' 处（应 0）');
if (!musicSay) say('★ 音乐完成句没了短模板：games.js 应是 \'《\'+nm+\'》弹完啦！\'（跟弹完成到结算之间要等这句念完，长句=长干等）');
if (musicOld) say('★ 音乐旧长句残留 ' + musicOld + ' 处（\' 个音都对 / \'弹完啦，\'）：跟弹完成句退回旧写法，又要干等 ~6.3 秒');
console.log(out.join('\n'));
