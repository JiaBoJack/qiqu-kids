// 真点一次动物乐园：量「叫声」和「夸奖句子」的开口时刻，确认不再叠在一起。
// 做法是把 AudioFX.animal / speakCn 包一层记时间戳，进游戏点正确项，读虚拟时间下的间隔。
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const CHROME = (process.env.CHROME_BIN || (typeof process.getBuiltinModule === "function" ? ["C:/Program Files/Google/Chrome/Application/chrome.exe","C:/Program Files (x86)/Google/Chrome/Application/chrome.exe","/usr/bin/chromium-browser","/usr/bin/chromium","/usr/bin/google-chrome","/snap/bin/chromium","/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((p) => process.getBuiltinModule("fs").existsSync(p)) : "chrome") || "chrome");
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

const probe = `<script>
window.__log=[];
(function(){
  var an=AudioFX.animal;
  AudioFX.animal=function(n){ var t=performance.now(); window.__log.push('叫 '+n+' @'+Math.round(t));
    var r=an.apply(this,arguments); window.__log.push('  这声 '+(r*1000).toFixed(0)+'ms'); return r; };
  var sc=speakCn; speakCn=function(s){ window.__log.push('念 @'+Math.round(performance.now())+' '+s); return sc.apply(this,arguments); };
})();
try{
  go('home');
  var card=document.querySelector('#gameGrid [data-game="animals"]');
  if(!card) window.__log.push('找不到动物乐园入口');
  else card.click();
  var ok=document.querySelector('#wrap-animals [data-correct="1"]');
  if(!ok) window.__log.push('正确项没渲染出来，当前屏 HTML 长度 '+document.querySelectorAll('section[data-screen]').length);
  else ok.click();
}catch(e){ window.__log.push('异常 '+e.message); }
// 念句子是 later() 排在叫声之后的，得等虚拟时间把定时器跑完再收日志
setTimeout(function(){
  var p=document.createElement('pre'); p.id='geo'; p.textContent='L|'+window.__log.join('|');
  document.body.appendChild(p);
}, 4000);
</`+`script>`;

const tmp = path.join(ROOT, '_animal_live.html');
fs.writeFileSync(tmp, html.replace('</body>', probe+'\n</body>'), 'utf8');
const dom = execFileSync(CHROME, ['--headless=new','--disable-gpu','--no-sandbox','--allow-file-access-from-files',
  '--window-size=900,420','--virtual-time-budget=30000','--dump-dom','file:///'+tmp.split('\\').join('/')],
  {encoding:'utf8', maxBuffer:1<<26});
fs.unlinkSync(tmp);
const got = /<pre id="geo"[^>]*>([\s\S]*?)<\/pre>/.exec(dom);
process.stdout.write((got ? got[1].split('|').join('\n') : 'NO-RESULT')
  .replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&amp;/g,'&')+'\n');
