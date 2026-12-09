// 用法：node tools/_hz-new.mjs [ma,hu,...] —— 汉字岛新批次（默认第三批：犬豕戈鼎弓羽）的行为验证
// 规矩同 _sort-check：临时 html 落在仓库根、走产品真实入口、判据写死在这里、退出码不经过管道
import fs from 'fs';
import path from 'path';
import {execFileSync} from 'child_process';
const ROOT = path.join(import.meta.dirname, '..');
const CHROME = (process.env.CHROME_BIN || (typeof process.getBuiltinModule === "function" ? ["C:/Program Files/Google/Chrome/Application/chrome.exe","C:/Program Files (x86)/Google/Chrome/Application/chrome.exe","/usr/bin/chromium-browser","/usr/bin/chromium","/usr/bin/google-chrome","/snap/bin/chromium","/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((p) => process.getBuiltinModule("fs").existsSync(p)) : "chrome") || "chrome");
const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

const js = `
const out = [];
const say = (...a) => out.push(a.join(' '));
const sleep = ms => new Promise(r=>setTimeout(r,ms));
const waitUntil = async (fn, ms) => { const t0=Date.now(); while(Date.now()-t0<ms){ if(fn()) return Date.now()-t0; await sleep(120); } return -1; };
const NEW = ${JSON.stringify(process.argv[2] ? process.argv[2].split(',') : ['quan','shi2','ge','ding','gong','yu3'])};
let save0, now0, keepLearned, keepToday;
(async function(){
try{
  save0 = save; now0 = saveNow; keepLearned = JSON.parse(JSON.stringify(S.learned)); keepToday = JSON.parse(JSON.stringify(S.today));
  save = ()=>{}; saveNow = ()=>{};
  S.age='big'; S.sound=false;

  // ===== T0 数据表本身：id / 字都不许重复，art 键必须真画得出来（第三批就撞过两次：羽=鱼、豕=石）
  const ids = HANZI.map(h=>h.id), chars = HANZI.map(h=>h.char);
  const dupId = ids.filter((v,i)=>ids.indexOf(v)!==i);
  const dupChar = chars.filter((v,i)=>chars.indexOf(v)!==i);
  const noArt = HANZI.filter(h=>typeof ART[h.art]!=='function').map(h=>h.id+':'+h.art);
  const noGlyph = HANZI.filter(h=>!GLYPHS[h.char]).map(h=>h.char);
  const notHard = NEW.filter(id=>HARD.hanzi.indexOf(id)<0);
  say('T0 数据表  汉字='+HANZI.length+' 重复id='+(dupId.join(',')||'0')+' 重复字='+(dupChar.join(',')||'0')+
      ' 缺图画='+(noArt.join(',')||'0')+' 缺古文字='+(noGlyph.join(',')||'0')+' 新字没登记进阶='+(notHard.join(',')||'0'));

  // ===== T1 列表：大档全给、宝宝档一个字都不许多出来（进阶表漏登记就会在这里露出来）
  go('hanzi'); renderHanziList();
  const bigN = document.querySelectorAll('#wrap-hanzi [data-hanzi]').length;
  const bigIds = Array.from(document.querySelectorAll('#wrap-hanzi [data-hanzi]')).map(b=>b.dataset.hanzi);
  S.age='small'; renderHanziList();
  const smallIds = Array.from(document.querySelectorAll('#wrap-hanzi [data-hanzi]')).map(b=>b.dataset.hanzi);
  const leaked = NEW.filter(id=>smallIds.indexOf(id)>=0);
  say('T1 列表  大档='+bigN+' 宝宝档='+smallIds.length+' 新字漏进宝宝档=' + (leaked.length?leaked.join(','):'0') +
      ' 新字都在大档=' + NEW.every(id=>bigIds.indexOf(id)>=0) + ' 进阶表 hanzi 条数=' + HARD.hanzi.length);

  // ===== T2 每个新字：三格都在、古文字不许悄悄退化成「日」的兜底
  // innerHTML 是浏览器再序列化过的，跟原始字符串对不上，判据必须两边都过一遍同样的序列化再比
  S.age='big';
  const sig = html => { const d = document.createElement('div'); d.innerHTML = html; return d.innerHTML.replace(/\s+/g,''); };
  const riSig = sig(ART.glyph('日'));
  const glyphs = {};
  HANZI.forEach(h => { const k = sig(ART.glyph(h.char)); glyphs[k] = (glyphs[k]||[]).concat(h.char); });
  const collided = Object.keys(glyphs).filter(k=>glyphs[k].length>1).map(k=>glyphs[k].join('='));
  let bad = [];
  NEW.forEach(id=>{
    openHanzi(id);
    const h = HANZI.find(x=>x.id===id);
    const st = document.querySelectorAll('#wrap-hanzi .hz-stage');
    const pic = st[0].innerHTML, oldEl = st[1].querySelector('svg');
    const old = oldEl ? oldEl.outerHTML : '';
    if(st.length!==3) bad.push(id+' 只有'+st.length+'格');
    if(pic.length<80 || /NaN|undefined/.test(pic)) bad.push(id+' 图画空');
    if(h.char!=='日' && sig(old)===riSig) bad.push(id+' 的古文字是兜底的「日」');
    if(!/\\S/.test(old)) bad.push(id+' 古文字空');
    if(!h.words || h.words.length<2) bad.push(id+' 词少');
    if(!/[\\u4e00-\\u9fa5]/.test(h.char)) bad.push(id+' 字不是汉字');
    if(!/^[a-zàáǎâēéěèīíǐìōóǒòūúǔùǖǘǚǜü]+[0-9]?$/i.test(h.py)) bad.push(id+' 拼音怪:'+h.py);
  });
  say('T2 '+NEW.length+' 个新字详情页  问题=' + (bad.length?bad.join('/'):'0') + ' '+HANZI.length+' 个字古文字撞车的=' + (collided.length?collided.join(','):'0'));

  // ===== T3 点三格的念白：图画/古人/今字，念的必须是这个字自己的说法
  let spoken = [];
  const speak0 = speak;
  openHanzi('ding');
  speak = t => { spoken.push(t); };   // 进详情页自己会念一句「燕，小燕子。」，那不算点三格，先接住再开始记
  const h3 = HANZI.find(x=>x.id==='ding');
  document.querySelectorAll('#wrap-hanzi .hz-stage').forEach(b=>b.click());
  speak = speak0;
  say('T3 点三格  念了=' + JSON.stringify(spoken) + ' 对得上=' +
      (spoken[0]===h3.mean+'的图画。' && spoken[1]==='古人照着'+h3.mean+'画的。' && spoken[2]===h3.char+'，'+h3.mean+'。'));

  // ===== T4 变一变整条链：三句按顺序念完、最后 playing 归 false、不许有第二句抢在第一句说完前开口
  let chain = [];
  const t0 = Date.now();
  speak = t => { chain.push(Math.round(Date.now()-t0)+'ms '+t); };
  openHanzi('gong');
  chain = []; // 丢掉进门那句「弓，射箭的弓。」：点「变一变」本来就该盖掉它，不算两句抢拍
  document.querySelector('#wrap-hanzi [data-action="h-evolve"]').click();
  const done = await waitUntil(()=>!Hanzi.playing, 20000);
  speak = speak0;
  const gaps = chain.length>=3 ? [+(chain[1].split('ms')[0])-+(chain[0].split('ms')[0]), +(chain[2].split('ms')[0])-+(chain[1].split('ms')[0])] : [];
  say('T4 变一变  等到 playing=false 用了=' + done + 'ms 句数=' + chain.length + ' 间隔=' + gaps.join('/') +
      ' 内容=' + JSON.stringify(chain) + ' 中途高亮过古文字=' + !!document.querySelector('#wrap-hanzi .hz-stage.now'));

  // ===== T5 考考我：答对才记账，且记的是这个字
  openHanzi('quan');
  const h5 = HANZI.find(x=>x.id==='quan');
  S.learned.hanzi = [];
  const c0 = {stars:S.stars, done:S.today.per.gui?S.today.per.gui.done:'无', comp:S.today.completions};
  hanziQuiz(h5);
  const qopts = Array.from(document.querySelectorAll('#wrap-hanzi [data-key]'));
  const right = qopts.find(b=>b.dataset.key===h5.id);
  const wrongOnes = qopts.filter(b=>b.dataset.key!==h5.id);
  wrongOnes.length && wrongOnes[0].click();
  const cMid = {comp:S.today.completions};
  const r2 = Array.from(document.querySelectorAll('#wrap-hanzi [data-key]')).find(b=>b.dataset.key===h5.id);
  if(r2) r2.click();
  const w5 = await waitUntil(()=>S.learned.hanzi.indexOf('quan')>=0, 6000);
  const c1 = {stars:S.stars, done:S.today.per.gui?S.today.per.gui.done:'无', comp:S.today.completions};
  say('T5 考考我  选项='+qopts.length+' 正确项在里='+!!right+' 标签是拼音='+
      (qopts.every(b=>/[a-z]/i.test(b.textContent)))+ ' 答错后完成+'+(cMid.comp-c0.comp)+
      ' 答对后完成+'+(c1.comp-cMid.comp)+' 学会等到='+w5+'ms 学会='+S.learned.hanzi.join(',')+' 星星+'+(c1.stars-c0.stars));

  // ===== T6 列表上的进度条与「已认识」跟着新字数走（42 不是 35）
  S.learned.hanzi = ['ma','hu','xiang'];
  go('hanzi'); renderHanziList();
  const empty = document.querySelector('#wrap-hanzi .chart-empty').textContent;
  const doneCells = document.querySelectorAll('#wrap-hanzi .hanzi-cell.done').length;
  const hardCells = document.querySelectorAll('#wrap-hanzi .hanzi-cell.hard').length;
  say('T6 进度  文案=「'+empty+'」 打勾格子='+doneCells+'(应3) 标进阶='+hardCells+'(应'+HARD.hanzi.length+')'+
      ' 总数对='+new RegExp(''+HANZI.length).test(empty));

  // ===== T7 随机按钮与家长中心不许因为新字崩
  let err7='';
  try{ openRandom('hanzi'); }catch(e){ err7 = e.message; }
  const opened = !!HANZI.find(x=>x.id===Hanzi.id);
  try{ go('parent'); }catch(e){ err7 += '/'+e.message; }
  const rows = Array.from(document.querySelectorAll('#wrap-parent .chart-row .cl')).map(n=>n.textContent);
  say('T7 随机+家长中心  抛错=' + (err7||'无') + ' 随机开到的字存在=' + opened + ' 家长列出汉字=' + (rows.indexOf('汉字')>=0));

  // ===== T8 老存档里没这些 id：学没学过都按未学处理，不能崩也不能算已学
  S.learned.hanzi = [];
  let err8='';
  try{ normalize(); openHanzi('yu3'); hanziQuiz(HANZI.find(x=>x.id==='yu3')); }catch(e){ err8=e.message; }
  say('T8 老存档  抛错=' + (err8||'无') + ' 已学=' + S.learned.hanzi.length + '(应0)');

  // ===== T9 念白里不许出现数字/undefined（拼音直接喂给 TTS 会念英文调）
  let lines = [];
  const sp0 = speak, sc0 = speakCn;
  speak = t=>lines.push(t); speakCn = t=>lines.push(t);
  NEW.forEach(id=>{ openHanzi(id); document.querySelectorAll('#wrap-hanzi .hz-stage').forEach(b=>b.click());
    document.querySelector('#wrap-hanzi [data-action="h-evolve"]').click(); clearTimers(); Hanzi.playing=false; });
  speak = sp0; speakCn = sc0;
  const dirty = lines.filter(t=>/[0-9]|undefined|NaN/.test(t));
  say('T9 念白 '+lines.length+' 句  脏的=' + (dirty.length?dirty.slice(0,3).join('/'):'0'));

  // ===== T10 列表 42 格能不能滚到底（最后一格必须在文档里，不能靠裁掉屏幕）
  S.age='big'; go('hanzi'); renderHanziList();
  document.querySelector('.screen.active').style.animation = 'none';   // 入场动画 scale(.94) 会让矩形数字每次都不一样，先按住
  await sleep(200);
  const cells = document.querySelectorAll('#wrap-hanzi .hanzi-cell');
  const lastBox = cells[cells.length-1].getBoundingClientRect();
  const scr = document.querySelector('.screen.active');
  const scroller = scr.querySelector('.screen-body') || scr;
  const so = scroller.getBoundingClientRect().top;
  const bottomInContent = Math.round(lastBox.bottom - so + scroller.scrollTop);
  scroller.scrollTop = scroller.scrollHeight;
  await sleep(120);
  const lb2 = cells[cells.length-1].getBoundingClientRect();
  const so2 = scroller.getBoundingClientRect().top;
  const reached = lb2.bottom <= so2 + scroller.clientHeight + 2 && lb2.top >= so2 - 2;
  say('T10 列表高度  格子='+cells.length+' 末格底落在内容 '+bottomInContent+
      ' 内容高='+Math.round(scroller.scrollHeight)+' 视口高='+Math.round(scroller.clientHeight)+
      ' 可滚='+(scroller.scrollHeight>scroller.clientHeight)+
      ' 末格没被裁掉='+(bottomInContent <= scroller.scrollHeight+1)+
      ' 滚到底最后一格完整可见='+reached);

  S.learned.hanzi = keepLearned.hanzi || [];
  S.today = keepToday;
  go('home');
  save = save0; saveNow = now0;
}catch(e){ say('探针异常：' + e.message + ' @ ' + (e.stack||'').split('\\n')[1]); }
finally{ if(save0){ save = save0; saveNow = now0; } }
document.getElementById('geo').textContent = out.join('\\n');
})();
`;

const file = path.join(ROOT, '_hznew.tmp.html');
fs.writeFileSync(file, src.replace('</body>', '<pre id="geo">…</pre>\n<script>' + js + '<\/script>\n</body>'), 'utf8');
const dom = execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--allow-file-access-from-files',
  '--autoplay-policy=no-user-gesture-required', '--virtual-time-budget=180000', '--window-size=420,780',
  '--dump-dom', 'file:///' + file.replace(/\\/g, '/')], {maxBuffer: 1e8}).toString();
const m = dom.match(/<pre id="geo"[^>]*>([\s\S]*?)<\/pre>/);
console.log(m ? m[1].replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"') : 'UNKNOWN：探针没输出（页面可能崩了）');
fs.unlinkSync(file);
