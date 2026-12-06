// 用法：node tools/_walk.mjs [竖|横] —— 逐个界面把所有按钮点一遍：报错、点了没反应的死按钮、被遮住的按钮
import fs from 'fs';
import path from 'path';
import {execFileSync} from 'child_process';
const ROOT = path.join(import.meta.dirname, '..');
const CHROME = (process.env.CHROME_BIN || (typeof process.getBuiltinModule === "function" ? ["C:/Program Files/Google/Chrome/Application/chrome.exe","C:/Program Files (x86)/Google/Chrome/Application/chrome.exe","/usr/bin/chromium-browser","/usr/bin/chromium","/usr/bin/google-chrome","/snap/bin/chromium","/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((p) => process.getBuiltinModule("fs").existsSync(p)) : "chrome") || "chrome");
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

const walk = () => `<script>
window.__err=[];
window.addEventListener('error',function(e){ __err.push('onerror: '+String(e.message||e.error)); });
window.addEventListener('unhandledrejection',function(e){ __err.push('reject: '+String(e.reason)); });
var oe=console.error; console.error=function(){ __err.push('console: '+[].slice.call(arguments).join(' ').slice(0,140)); try{oe.apply(console,arguments);}catch(x){} };
var speakN=0; var _sp=speak; speak=function(){ speakN++; try{return _sp.apply(this,arguments);}catch(e){ __err.push('speak: '+e.message); } };
var audN=0; (function(){ for(var k in AudioFX){ try{ if(typeof AudioFX[k]==='function'){ (function(o){ AudioFX[k]=function(){ audN++; try{return o.apply(this,arguments);}catch(e){ __err.push('FX.'+k+': '+e.message); } }; })(AudioFX[k]); } }catch(x){} } })();
var mo=new MutationObserver(function(){}); mo.observe(document.getElementById('app'),{childList:true,subtree:true,attributes:true});
function label(b){ var t=(b.textContent||'').replace(/\\s+/g,'').slice(0,10); return (b.tagName.toLowerCase())+'.'+((b.className&&b.className.baseVal!==undefined)?b.className.baseVal:b.className||'').split(' ')[0]+(b.dataset.action?'['+b.dataset.action+']':'')+((b.dataset.game||b.dataset.pline||b.dataset.hzstage||b.dataset.opt)!==undefined?'#'+(b.dataset.game||b.dataset.pline||b.dataset.hzstage||b.dataset.opt||''):'')+(t?'“'+t+'”':''); }
function clean(){ try{ if(typeof hideRest==='function' && document.getElementById('rest').classList.contains('show')) hideRest(); if(document.getElementById('gate').classList.contains('show')) closeGate(); document.getElementById('celebrate').classList.remove('show'); }catch(e){} clearTimers(); }
function enter(id){
  clean(); go('home');
  var card=document.querySelector('#gameGrid [data-game="'+id+'"]');
  if(card){ card.click(); return; }
  if(GAME_IDS.indexOf(id)>=0) enterGame(id); else go(id);
}
var rows=[];
var screens=KID_SCREENS.concat(['parent']);
screens.forEach(function(id){
  enter(id);
  var host=document.querySelector('section[data-screen="'+id+'"]');
  if(!host){ rows.push({屏:id, 备注:'找不到 section'}); return; }
  var list=[].slice.call(host.querySelectorAll('button,[data-action],[data-game],input,.key,.opt'));
  list=list.filter(function(b){ return !/wipe|清空/.test(b.dataset.action||'') && !/清空/.test(b.textContent||''); });
  var n=list.length, bad=[];
  for(var i=0;i<n;i++){
    enter(id);
    var again=[].slice.call(host.querySelectorAll('button,[data-action],[data-game],input,.key,.opt')).filter(function(b){ return !/wipe|清空/.test(b.dataset.action||''); });
    var b=again[i]; if(!b) { bad.push({按钮:'第'+i+'个已消失'}); continue; }
    var e0=window.__err.length, s0=speakN, a0=audN;
    mo.takeRecords();
    var r=b.getBoundingClientRect();
    try{ b.click(); }catch(e){ window.__err.push('click throw @'+id+' '+label(b)+': '+String(e.message||e)); }
    var mut=mo.takeRecords().length;
    if(window.__err.length>e0 || (mut===0 && speakN===s0 && audN===a0))
      bad.push({按钮:label(b), DOM变化:mut, 语音:speakN-s0, 音效:audN-a0, 新报错:window.__err.slice(e0).join(' / ').slice(0,160), 在屏外:r.bottom>window.innerHeight+1||r.right>window.innerWidth+1||r.width===0});
  }
  rows.push({屏:id, 按钮数:n, 可疑:bad});
});
var p=document.createElement('pre'); p.id='geo';
p.textContent=JSON.stringify({行:rows.map(function(r){return {屏:r.屏,按钮数:r.按钮数,可疑:(r.可疑||[]).slice(0,8),可疑数:(r.可疑||[]).length};}), 全部报错:window.__err.slice(0,40)},null,1);
document.body.appendChild(p);
</script>`;

function run(w, h){
  const file = path.join(ROOT, '_walk.html');
  fs.writeFileSync(file, html.replace('</body>', '<style>*{animation:none!important;transition:none!important}</style>' + walk() + '\n</body>'), 'utf8');
  const dom = execFileSync(CHROME, ['--headless=new','--disable-gpu','--no-sandbox','--allow-file-access-from-files',
    '--window-size='+w+','+h,'--force-device-scale-factor=1','--virtual-time-budget=45000','--dump-dom',
    'file:///'+file.replace(/\\/g,'/')], {maxBuffer:1e8, encoding:'utf8'});
  return (dom.match(/<pre id="geo">(.*?)<\/pre>/s)||['','NO OUTPUT'])[1];
}
fs.writeFileSync(path.join(ROOT,'_walk.txt'), '== 横屏 900x420\n'+run(900,420)+'\n== 竖屏 500x900\n'+run(500,900), 'utf8');
console.log('written');
