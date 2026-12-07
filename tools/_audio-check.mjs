// 用法：node tools/_audio-check.mjs —— 内容里每个该有预录音频的语音键，磁盘上有没有对应 mp3
// （缺了不会报错，会静默退回系统 TTS —— 混在一堆真人音里就是“有的内容声音不一样”的来源）
import fs from 'fs';
import path from 'path';
import {execFileSync} from 'child_process';
const ROOT = path.join(import.meta.dirname, '..');
const AU = path.join(ROOT, 'audio');
const CHROME_BIN = (process.env.CHROME_BIN || (typeof process.getBuiltinModule === "function" ? ["C:/Program Files/Google/Chrome/Application/chrome.exe","C:/Program Files (x86)/Google/Chrome/Application/chrome.exe","/usr/bin/chromium-browser","/usr/bin/chromium","/usr/bin/google-chrome","/snap/bin/chromium","/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((p) => process.getBuiltinModule("fs").existsSync(p)) : "chrome") || "chrome");
const have = fs.readdirSync(AU).filter(f => f.endsWith('.mp3'));
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

const probe = `<script>
var HAVE = new Set(${JSON.stringify(have)});
window.__err=[]; window.addEventListener('error',function(e){ __err.push(String(e.message||e.error)); });
setTimeout(function(){ try{
  var miss={p:[],x:[],s:[],r:[]}, used=new Set();
  POEMS.forEach(function(p){
    used.add('p_'+p.id+'_0.mp3'); if(!HAVE.has('p_'+p.id+'_0.mp3')) miss.p.push('p_'+p.id+'_0');
    p.lines.forEach(function(_,i){ var k='p_'+p.id+'_'+(i+1); used.add(k+'.mp3'); if(!HAVE.has(k+'.mp3')) miss.p.push(k); });
    if(POEM_TALK[p.id]){ used.add('x_'+p.id+'.mp3'); if(!HAVE.has('x_'+p.id+'.mp3')) miss.x.push('x_'+p.id); }
  });
  STORIES.forEach(function(st){ st.pages.forEach(function(_,i){ var k='s_'+st.id+'_'+(i+1); used.add(k+'.mp3'); if(!HAVE.has(k+'.mp3')) miss.s.push(k); }); });
  RHYMES.forEach(function(r){ used.add('r_'+r.id+'.mp3'); if(!HAVE.has('r_'+r.id+'.mp3')) miss.r.push('r_'+r.id); });
  // 真实动物叫声（z_<name>.mp3）由 js/sound.js 的 CALL_FILE 按文件名引用，不在内容表里；有文件就算被引用，别误报孤儿
  [...HAVE].filter(function(f){ return /^z_.+\.mp3$/.test(f); }).forEach(function(f){ used.add(f); });
  var orphan=[...HAVE].filter(function(f){ return !used.has(f); });
  var p=document.createElement('pre'); p.id='geo';
  p.textContent=JSON.stringify({
    规模:{诗:POEMS.length, 词:POEMS.filter(function(p){return p.kind==='ci';}).length, 讲解:Object.keys(POEM_TALK).length, 故事:STORIES.length, 儿歌:RHYMES.length, 磁盘mp3:HAVE.size},
    缺:{诗句:miss.p.length, 讲解:miss.x.length, 故事页:miss.s.length, 演唱:miss.r.length},
    缺句例:miss.p.slice(0,10), 缺讲解例:miss.x.slice(0,10), 缺故事例:miss.s.slice(0,10),
    孤儿数:orphan.length, 孤儿例:orphan.slice(0,12),
    报错:window.__err},null,1);
  document.body.appendChild(p);
}catch(e){ var q=document.createElement('pre'); q.id='geo'; q.textContent='THROW '+String(e&&e.stack||e); document.body.appendChild(q); }
}, 500);
</script>`;

const file = path.join(ROOT, '_au.html');
fs.writeFileSync(file, html.replace('</body>', probe + '\n</body>'), 'utf8');
const dom = execFileSync(CHROME_BIN, ['--headless=new','--disable-gpu','--no-sandbox','--allow-file-access-from-files',
  '--window-size=500,900','--virtual-time-budget=3000','--dump-dom','file:///'+file.replace(/\\/g,'/')], {maxBuffer:1e8, encoding:'utf8'});
fs.writeFileSync(path.join(ROOT,'_au.txt'), (dom.match(/<pre id="geo">(.*?)<\/pre>/s)||['','NO OUTPUT'])[1], 'utf8');
console.log(fs.readFileSync(path.join(ROOT,'_au.txt'),'utf8'));
