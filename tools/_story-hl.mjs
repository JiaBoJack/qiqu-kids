// 故事屋念一整篇时，高亮/画面到底跟不跟：把 speakThen 换成"立刻接下一句"，
// 每开一句就记下 页码 / 高亮是第几行 / 那张场景图的指纹。
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const CHROME = (process.env.CHROME_BIN || (typeof process.getBuiltinModule === "function" ? ["C:/Program Files/Google/Chrome/Application/chrome.exe","C:/Program Files (x86)/Google/Chrome/Application/chrome.exe","/usr/bin/chromium-browser","/usr/bin/chromium","/usr/bin/google-chrome","/snap/bin/chromium","/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((p) => process.getBuiltinModule("fs").existsSync(p)) : "chrome") || "chrome");
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const id = process.argv[2] || '';

const probe = `<script>
window.__log=[];
const DLY = ${process.argv[3]==='png' ? 1200 : 30};   // 出图时让每段停久一点，6 秒虚拟时间正好停在第 5 段上下
const hlIdx=()=>{ const a=[].slice.call(document.querySelectorAll('#wrap-story .story-line'));
  return a.findIndex(e=>e.classList.contains('on')); };
const sceneSig=()=>{ const s=document.getElementById('storyScene'); return s? s.innerHTML.length : -1; };
const _st=speakThen;
speakThen=function(text,key,onEnd,ms){
  window.__log.push('念 '+key+'  页 '+Story.page+'  高亮第 '+(hlIdx()+1)+' 行  场景指纹 '+sceneSig());
  setTimeout(onEnd, DLY);
};
try{
  go('story');
  var sid = ${JSON.stringify(id)} || STORIES[0].id;
  openStory(sid); storySpeak();
}catch(e){ window.__log.push('异常 '+e.message); }
setTimeout(function(){
  var p=document.getElementById('geo')||document.createElement('pre');
  p.id='geo'; p.textContent='L|'+window.__log.join('|')+'|共 '+window.__log.length+' 句，高亮走过 '+
    [].slice.call(document.querySelectorAll('#wrap-story .story-line')).length+' 行';
  document.body.appendChild(p);
}, 6000);
</`+`script>`;

const tmp = path.join(ROOT, '_story_hl.html');
fs.writeFileSync(tmp, html.replace('</body>', probe+'\n</body>'), 'utf8');
if(process.argv[3]==='png'){
  // 出图验收：停在第 5 段，看高亮和场景图是不是真的跟着换了
  execFileSync(CHROME, ['--headless=new','--disable-gpu','--no-sandbox','--allow-file-access-from-files',
    '--window-size='+ (process.argv[4]||'900,420'), '--force-device-scale-factor=1',
    '--virtual-time-budget=6000','--screenshot='+path.join(ROOT,'_story_hl.png'),
    'file:///'+tmp.split('\\').join('/')], {encoding:'utf8', maxBuffer:1<<26});
  fs.unlinkSync(tmp);
  console.log('-> _story_hl.png');
  process.exit(0);
}
const dom = execFileSync(CHROME, ['--headless=new','--disable-gpu','--no-sandbox','--allow-file-access-from-files',
  '--window-size=900,420','--virtual-time-budget=30000','--dump-dom','file:///'+tmp.split('\\').join('/')],
  {encoding:'utf8', maxBuffer:1<<26});
fs.unlinkSync(tmp);
const got = /<pre id="geo"[^>]*>([\s\S]*?)<\/pre>/.exec(dom);
process.stdout.write((got ? got[1].split('|').join('\n') : 'NO-RESULT')
  .replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&amp;/g,'&')+'\n');
