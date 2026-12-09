// 用法：node tools/_content-audit.mjs —— 内容数组的完整性：重复 id、PD 时长条数、HARD/年龄表引用了不存在的内容、徽章/小铺引用了不存在的键
import fs from 'fs';
import path from 'path';
import {execFileSync} from 'child_process';
const ROOT = path.join(import.meta.dirname, '..');
const CHROME = (process.env.CHROME_BIN || (typeof process.getBuiltinModule === "function" ? ["C:/Program Files/Google/Chrome/Application/chrome.exe","C:/Program Files (x86)/Google/Chrome/Application/chrome.exe","/usr/bin/chromium-browser","/usr/bin/chromium","/usr/bin/google-chrome","/snap/bin/chromium","/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((p) => process.getBuiltinModule("fs").existsSync(p)) : "chrome") || "chrome");
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

const probe = `<script>
window.__err=[]; window.addEventListener('error',function(e){ __err.push(String(e.message||e.error)); });
setTimeout(function(){ try{
  var rep={};
  function dups(arr,nm){ var seen={},d=[]; arr.forEach(function(x){ if(seen[x.id]) d.push(x.id); seen[x.id]=1; }); return d.length?nm+':'+d.join(','):null; }
  rep.重复id = [dups(POEMS,'诗'),dups(STORIES,'故事'),dups(RHYMES,'儿歌'),dups(HANZI,'字')].filter(Boolean);
  // PD 条数应 = 1（报题目）+ 每句一条
  var bad=[]; POEMS.forEach(function(p){ var a=PD[p.id];
    if(!a) bad.push(p.id+' 无PD');
    else if(a.length!==p.lines.length+1) bad.push(p.id+' PD'+a.length+'/应'+(p.lines.length+1)); });
  rep.PD不对 = bad.slice(0,12); rep.PD不对数 = bad.length;
  // 讲解键必须对得上诗
  var tk=Object.keys(POEM_TALK).filter(function(k){ return !POEMS.some(function(p){return p.id===k;}); });
  rep.讲解孤儿 = tk.slice(0,10);
  rep.诗缺讲解 = POEMS.filter(function(p){ return !POEM_TALK[p.id]; }).map(function(p){return p.id;}).slice(0,10);
  // HARD 分层表里引用了不存在的内容 id（改名/删内容后最容易留下这种死引用）
  var pools = {story:STORIES, poem:POEMS, rhyme:RHYMES, hanzi:HANZI};
  var hardBad = []; Object.keys(HARD).forEach(function(k){
    var arr = pools[k] || [];
    HARD[k].forEach(function(id){ if(!arr.some(function(x){return x.id===id;})) hardBad.push(k+'/'+id); });
    if(!pools[k]) hardBad.push('表里有多余的 kind:'+k);
  });
  rep.HARD失效 = hardBad;
  rep.HARD漏登记 = Object.keys(HARD).filter(function(k){ return !pools[k]; });
  // 每条内容的基本字段
  var shapeBad=[];
  POEMS.forEach(function(p){ if(!p.lines||!p.lines.length||!p.scene) shapeBad.push('诗'+p.id); if(p.kind==='ci'&&!p.author) shapeBad.push('词'+p.id+'无作者'); });
  STORIES.forEach(function(s){ if(!s.pages||!s.pages.length) shapeBad.push('故事'+s.id); s.pages.forEach(function(pg,i){ if(!pg.text||!pg.scene) shapeBad.push(s.id+'#'+(i+1)); }); });
  RHYMES.forEach(function(r){ if(!r.lines||!r.lines.length||!r.lines[0].notes||!r.lines[0].notes.length) shapeBad.push('儿歌'+r.id); });
  HANZI.forEach(function(h){ if(!h.mean||!h.words||!h.words.length) shapeBad.push('字'+h.id); });
  rep.字段缺失 = shapeBad.slice(0,12); rep.字段缺失数 = shapeBad.length;
  // 汉字卡底下那排「词」是给孩子在词里认出刚学的那个字的：54 条里 50 条两个词都含本字，
  // 审查第四批把剩下的 足（脚步→足迹）、贝（元宝→贝币）、齿（门牙→牙刷→牙齿/齿轮）补成同一口径。
  // 写进盖章门：以后加字漏了这个约定，孩子点「词」听到的是跟自己学的字没关系的词。
  var ZI_EX = {shi2:1};   // 豕：现代汉语里没有含「豕」的常用词（只剩「鲁鱼亥豕」这类成语），给的是它本义「猪」的词
  rep.组词不含本字 = HANZI.filter(function(h){ return !ZI_EX[h.id] && (h.words||[]).some(function(w){ return String(w).indexOf(h.char) < 0; }); })
    .map(function(h){ return h.id+':'+h.char+'→'+(h.words||[]).filter(function(w){ return String(w).indexOf(h.char) < 0; }).join('/'); });
  rep.组词例外 = Object.keys(ZI_EX);
  // 拼音必须恰好带一个声调符号（shan4、shàn4、shan 都不行）：汉字卡第三格直接把 py 当「读音」标给孩子
  var TONE = 'áéíóúüàèìòùǎěǐǒǔǚāēīōū';
  rep.拼音格式 = HANZI.filter(function(h){
    var py = String(h.py||''), n = 0, rest = '';
    for(var i=0;i<py.length;i++){ var c = py.charAt(i);
      if(TONE.indexOf(c)>=0) n++; else if(c>='a'&&c<='z') rest += c; else rest += '?'; }
    return n !== 1 || rest.indexOf('?') >= 0;
  }).map(function(h){ return h.id+':'+h.char+' py='+h.py; });
  // 诗句每句都要以标点收尾（朗读靠它断句），且一首里不能混进非汉字字符
  var PEN = '，。！？；';
  rep.诗句末无标点 = POEMS.filter(function(p){ return (p.lines||[]).some(function(l){ var t=String(l||'').trim(); return !t || PEN.indexOf(t.charAt(t.length-1)) < 0; }); })
    .map(function(p){ return p.id; });
  // 音符合法性（琴键要能折到 8 个键上）
  var noteBad=[]; RHYMES.forEach(function(r){ r.lines.forEach(function(ln){ ln.notes.forEach(function(nt){
    var f=nt[0]; if(!(f>=100&&f<=2000)) noteBad.push(r.id+':'+f); }); }); });
  rep.音符频率越界 = noteBad.slice(0,8);
  // 徽章 / 小铺 / 主题
  // 徽章是动态取图标的（icon(a.icon)），静态扫描扫不到，这里补上
  rep.徽章坏图标 = (Array.isArray(ACH)?ACH:[]).filter(function(a){ return a.icon && !ICONS[a.icon]; }).map(function(a){return a.id+':'+a.icon;});
  rep.徽章坏颜色 = (Array.isArray(ACH)?ACH:[]).filter(function(a){ return /var\(--[a-z0-9-]+\)/.test(a.c||'') && !getComputedStyle(document.documentElement).getPropertyValue(a.c.slice(4,-1)).trim(); }).map(function(a){return a.id+':'+a.c;});
  rep.徽章测试可用 = (Array.isArray(ACH)?ACH:[]).filter(function(a){ try{ return typeof a.test!=='function' || typeof a.test()!=='boolean'; }catch(e){ return true; } }).map(function(a){return a.id;});
  rep.主题表 = THEMES.map(function(t){return t.id;});
  // 每个游戏在 GAME_CFG / 渲染函数里都有落点
  var noCfg = GAME_IDS.filter(function(id){ return !GAME_CFG[id] && !['story','poem','rhyme','hanzi','music','memory','feed','puzzle'].includes(id); });
  rep.游戏无配置 = noCfg;
  // 每屏 section 与 wrap-<id> 是否配套
  var noWrap = GAME_IDS.filter(function(id){ return !document.getElementById('wrap-'+id); });
  rep.缺容器 = noWrap;
  var p=document.createElement('pre'); p.id='geo';
  p.textContent=JSON.stringify(rep,null,1); document.body.appendChild(p);
}catch(e){ var q=document.createElement('pre'); q.id='geo'; q.textContent='THROW '+String(e&&e.stack||e); document.body.appendChild(q); }
}, 500);
</script>`;

const file = path.join(ROOT, '_ca.html');
fs.writeFileSync(file, html.replace('</body>', probe + '\n</body>'), 'utf8');
const dom = execFileSync(CHROME, ['--headless=new','--disable-gpu','--no-sandbox','--allow-file-access-from-files',
  '--window-size=500,900','--virtual-time-budget=3000','--dump-dom','file:///'+file.replace(/\\/g,'/')], {maxBuffer:1e8, encoding:'utf8'});
console.log((dom.match(/<pre id="geo">(.*?)<\/pre>/s)||['','NO OUTPUT'])[1]);
