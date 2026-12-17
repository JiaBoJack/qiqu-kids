// 用法：node tools/_ach-check.mjs —— 成就徽章表的可得性体检（内容涨了以后，老徽章会不会变成永远点不亮的死章）
// 规矩同 _hz-new：临时 html 落在仓库根、走产品真实入口（checkAch/renderStickers 都是产品函数）、判据写死在这里、退出码不经过管道
// A3 是核心判据：把存档灌成「内容全学完 + 全部已掌握 + 星星贴纸主题连玩拉满」，此时每一枚都必须点亮；
//    哪一枚点不亮，就说明它的门槛在当前内容量下够不着（证伪方式：把某个 test 的门槛改成 9999，那一行立刻变红）
import fs from 'fs';
import path from 'path';
import {execFileSync} from 'child_process';
const ROOT = path.join(import.meta.dirname, '..');
const CHROME = (process.env.CHROME_BIN || (typeof process.getBuiltinModule === "function" ? ["C:/Program Files/Google/Chrome/Application/chrome.exe","C:/Program Files (x86)/Google/Chrome/Application/chrome.exe","/usr/bin/chromium-browser","/usr/bin/chromium","/usr/bin/google-chrome","/snap/bin/chromium","/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((p) => process.getBuiltinModule("fs").existsSync(p)) : "chrome") || "chrome");
const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

const js = `
const out = [];
const say = (...a) => out.push(a.join(' '));
// 第二十四批补上退出码：这道门 6a7a045（2026-12-06）就入库了，但从没写过判据 —— 探针崩了、
// 徽章点不亮了，它照样打印一行读数然后退出 0，接进 CI 只会是一颗永远绿的灯。
// 现在每条 A 都配一条 need()，任一不满足就在末行打 FAIL 并 exit 1
const bad = [];
const need = (cond, tag, got) => { if(!cond) bad.push(tag + '（实际 ' + got + '）'); return cond; };
const sleep = ms => new Promise(r=>setTimeout(r,ms));
let save0, now0, keep;
(async function(){
try{
  save0 = save; now0 = saveNow;
  keep = JSON.parse(JSON.stringify({learned:S.learned, skill:S.skill, ach:S.ach, stickers:S.stickers,
    themes:S.themes, theme:S.theme, earned:S.earned, stars:S.stars, history:S.history, today:S.today, age:S.age}));
  save = ()=>{}; saveNow = ()=>{};
  S.sound = false;

  // ===== A1 表本身：id 唯一、文案齐全、图标名真的存在（图标名写错 = 徽章上是个空壳）
  const ids = ACH.map(a=>a.id);
  const dup = ids.filter((x,i)=>ids.indexOf(x)!==i);
  const dupName = ACH.map(a=>a.name).filter((x,i)=>ACH.map(a=>a.name).indexOf(x)!==i);
  const noIcon = ACH.filter(a=>ICONS[a.icon]===undefined).map(a=>a.id+':'+a.icon);
  const dirtyText = ACH.filter(a=>!/\\S/.test(a.name||'') || !/\\S/.test(a.desc||'') || /NaN|undefined/.test(a.desc||'')).map(a=>a.id);
  say('A1 表  枚数=' + ACH.length + ' 重复id=' + (dup.length?dup.join(','):'0') +
      ' 重名=' + (dupName.length?dupName.join(','):'0') +
      ' 图标没定义=' + (noIcon.length?noIcon.join(','):'0') + ' 文案脏=' + (dirtyText.length?dirtyText.join(','):'0'));
  need(ACH.length > 0 && !dup.length && !dupName.length && !noIcon.length && !dirtyText.length,
    'A1 表', ACH.length + ' 枚/重复id ' + dup.length + '/重名 ' + dupName.length + '/缺图标 ' + noIcon.length + '/脏文案 ' + dirtyText.length);

  // ===== A2 空白档：刚开机一枚都不该点亮（点亮了就是白送，孩子没做也被告知「做到了」）
  S = defaults(); normalize();
  const freshGot = checkAch();
  say('A2 空白档  开机点亮=' + freshGot.length + '(应0) achCount=' + achCount() + '(应0)');
  need(freshGot.length === 0 && achCount() === 0, 'A2 空白档白送', freshGot.length + ' 枚/' + achCount() + ' 枚');

  // ===== A3 满档可达：把状态灌满，逐个 test() 必须为真
  const errFresh = [], errMax = [];
  ACH.forEach(a=>{ try{ a.test(); }catch(e){ errFresh.push(a.id+'('+e.message+')'); } });
  const fill = () => {
    S = defaults();
    // 第六十批（2026-12-17）：真人演唱下架时 normalize() 里多了一次性清档那段（S.rhymeGone 旗），
    // 它会把 S.learned.rhyme / S.skill.rhyme / 两枚儿歌章整块清掉。这台手机在真实世界里
    // 只在升级后第一次开屏清一次，之后孩子照常重新唱——所以「满档」这个桩必须演的是清完之后：
    // 先把旗立起来，再灌进度。判据一条没松：仍然是「ACH 里每一枚都必须点得亮」。
    S.rhymeGone = true;
    S.learned = {story:STORIES.map(x=>x.id), poem:POEMS.map(x=>x.id), rhyme:RHYMES.map(x=>x.id), hanzi:HANZI.map(x=>x.id)};
    GAME_IDS.forEach(id=>{ S.skill[id] = 1; });
    S.earned = 99999; S.stars = 99999;
    S.stickers = STICKERS.map(s=>s.key);
    S.themes = THEMES.map(t=>t.id); S.theme = THEMES[0].id;
    // 小铺四类收藏也要灌满，否则新加的收集章会在满档时点不亮
    S.frames = FRAMES.map(f=>f.id); S.frame = FRAMES[0].id;
    S.decors = DECORS.map(d=>d.id); S.decor = DECORS[0].id;
    S.patterns = PATTERNS.map(p=>p.id); S.pattern = PATTERNS[0].id;
    const d = new Date();
    S.history = [];
    for(let i=1;i<=30;i++){ const x = new Date(d.getTime()-i*86400000); S.history.push({date:x.toISOString().slice(0,10), sec:120, correct:6, done:4, skill:{}}); }
    S.today = freshToday(); S.today.seconds = 120; S.today.completions = 4;
    normalize();
  };
  fill();
  ACH.forEach(a=>{ try{ a.test(); }catch(e){ errMax.push(a.id+'('+e.message+')'); } });
  const gotMax = checkAch();
  const dead = ACH.filter(a=>!S.ach[a.id]).map(a=>a.id+'「'+a.name+'」'+a.desc);
  say('A3 满档  点亮=' + gotMax.length + '/' + ACH.length + ' 点不亮=' + (dead.length?dead.join(' ; '):'0') +
      ' test抛错(空/满)=' + errFresh.length + '/' + errMax.length + (errFresh.length+errMax.length?(' '+(errFresh.concat(errMax)).join(',')):''));
  need(dead.length === 0 && gotMax.length === ACH.length && !errFresh.length && !errMax.length,
    'A3 满档点不亮', dead.length + ' 枚死章/' + (errFresh.length+errMax.length) + ' 处 test 抛错');

  // ===== A4 门槛相对内容量的余量：门槛比内容总数还高就永远够不着（这一条从前只打印不判红）
  const ratio = ACH.map(a=>{
    const m = /(?:读完|学完|唱完|认识)\\s*(\\d+)/.exec(a.desc);
    return m ? a.id + '=' + m[1] : '';
  }).filter(Boolean);
  const pool = {story:STORIES.length, poem:POEMS.length, rhyme:RHYMES.length, hanzi:HANZI.length};
  const over = ACH.map(a=>{
    const m = /(?:读完|学完|唱完|认识)\\s*(\\d+)/.exec(a.desc);
    if(!m) return '';
    const k = Object.keys(pool).find(k=>a.id.indexOf(k) === 0);
    return k && +m[1] > pool[k] ? a.id+' 门槛'+m[1]+' > 内容'+pool[k] : '';
  }).filter(Boolean);
  say('A4 文案门槛  ' + ratio.join(' ') + '  内容量 故事=' + STORIES.length + ' 诗=' + POEMS.length +
      ' 儿歌=' + RHYMES.length + ' 汉字=' + HANZI.length + ' 贴纸=' + STICKERS.length + ' 主题=' + THEMES.length +
      ' 门槛超出内容量=' + (over.length?over.join(' ; '):'0') + '(应0)');
  need(!over.length, 'A4 门槛超出内容量', over.join(' ; ') || '0');

  // ===== A5 徽章墙：格子数要跟表长一致，多出来的枚数不能把最后一行裁掉
  // .screen.active 带 .45s 入场动画（from scale(.94) translateY(14px)），动画没跑完时量到的
  // 视口矩形是缩放中的盒子，会凭空报出「出界」——量几何前先把动画按住
  fill(); checkAch();
  go('stickers');
  const scr = document.querySelector('.screen.active');
  scr.style.animation = 'none';
  const cells = Array.from(scr.querySelectorAll('[data-ach]'));
  const sr = scr.getBoundingClientRect();
  const side = cells.filter(c=>{ const b=c.getBoundingClientRect();
      return b.left < sr.left-1 || b.right > sr.right+1 || b.width < 40; }).map(c=>c.dataset.ach);
  scr.scrollTop = scr.scrollHeight;
  const tail = cells.slice(-3);
  const clipped = tail.filter(c=>{ const b=c.getBoundingClientRect();
      return b.bottom > sr.bottom+1 || b.top < sr.top-1; }).map(c=>c.dataset.ach);
  const heights = cells.map(c=>Math.round(c.getBoundingClientRect().height));
  const hSpread = heights.length ? Math.max.apply(0,heights)-Math.min.apply(0,heights) : -1;
  const locked = cells.filter(c=>/locked/.test(c.className)).length;
  say('A5 徽章墙  格子=' + cells.length + '(应' + ACH.length + ') 未点亮格=' + locked + '(应0) ' +
      '标签齐全=' + cells.every(c=>/已获得/.test(c.getAttribute('aria-label')||'')) +
      ' 横向出界格=' + (side.length?side.join(','):'0') + ' 滚到底仍被裁=' + (clipped.length?clipped.join(','):'0') +
      ' 格高差=' + hSpread + ' 内容高/视口高=' + scr.scrollHeight + '/' + scr.clientHeight);
  need(cells.length === ACH.length && locked === 0 && cells.every(c=>/已获得/.test(c.getAttribute('aria-label')||'')) &&
       !side.length && !clipped.length, 'A5 徽章墙',
       '格子 ' + cells.length + '/' + ACH.length + '、未点亮 ' + locked + '、出界 ' + side.length + '、被裁 ' + clipped.length);

  // ===== A6 增量上报：checkAch 的返回值是「新成就」吐司和结算面板的唯一来源，只该报这一次新点亮的
  S = defaults(); normalize();
  S.today.completions = 1;                     // 只够点亮 first
  const first = checkAch();
  S.earned = 60;                               // 再点亮 star50，first 不能重复报
  const second = checkAch();
  say('A6 增量上报  第一次=' + first.map(a=>a.id).join(',') + '(应first) 第二次=' + second.map(a=>a.id).join(',') + '(应star50)' +
      ' 重复报同一枚=' + (second.some(a=>first.indexOf(a)>=0)) + '(应false) 累计=' + achCount() + '(应2)');
  need(first.map(a=>a.id).join(',') === 'first' && second.map(a=>a.id).join(',') === 'star50' &&
       !second.some(a=>first.indexOf(a)>=0) && achCount() === 2, 'A6 增量上报',
       first.map(a=>a.id).join(',') + ' / ' + second.map(a=>a.id).join(',') + ' / 累计 ' + achCount());

  go('home');
}catch(e){ say('探针异常：' + e.message + ' @ ' + (e.stack||'').split('\\n')[1]); bad.push('探针抛错 ' + e.message); }
finally{ if(save0){ save = save0; saveNow = now0; } }
out.push((bad.length ? 'FAIL ' : 'PASS ') + '成就门：6 项，不合格 ' + bad.length + ' 个' + (bad.length ? '：' + bad.join(' | ') : ''));
document.getElementById('geo').textContent = out.join('\\n');
})();
`;

const file = path.join(ROOT, '_ach.tmp.html');
fs.writeFileSync(file, src.replace('</body>', '<pre id="geo">…</pre>\n<script>' + js + '<\/script>\n</body>'), 'utf8');
const dom = execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--allow-file-access-from-files',
  '--autoplay-policy=no-user-gesture-required', '--virtual-time-budget=180000', '--window-size=420,780',
  '--dump-dom', 'file:///' + file.replace(/\\/g, '/')], {maxBuffer: 1e8}).toString();
const m = dom.match(/<pre id="geo"[^>]*>([\s\S]*?)<\/pre>/);
const text = m ? m[1].replace(/&amp;/g,'&').replace('&lt;','<').replace('&gt;','>').replace(/&quot;/g,'"') : '';
if(!process.env.KEEP) fs.unlinkSync(file);
if(!text){ console.log('UNKNOWN：探针没输出（页面可能崩了）'); process.exit(1); }
console.log(text);
process.exit(/PASS 成就门/.test(text) ? 0 : 1);
