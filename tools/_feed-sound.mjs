// 喂一喂的成功音：不许再放合成动物叫声（孩子听成「像又不太像」），要统一成功音
// 用法：node tools/_feed-sound.mjs
import fs from 'fs';
import path from 'path';
import {execFileSync} from 'child_process';
const ROOT = path.join(import.meta.dirname, '..');
const CHROME = (process.env.CHROME_BIN || ['/usr/bin/chromium-browser','/usr/bin/chromium','/usr/bin/google-chrome','C:/Program Files/Google/Chrome/Application/chrome.exe'].find(p=>fs.existsSync(p)) || 'chrome');
const src = fs.readFileSync(path.join(ROOT,'index.html'),'utf8');

const probe = `
setTimeout(()=>{
  const out=[];
  try{
    const log=[];
    AudioFX.animal=()=>{ log.push('animal'); return .4; };
    AudioFX.success=()=>{ log.push('success'); };
    AudioFX.pop=()=>{ log.push('pop'); };
    AudioFX.gentle=()=>{ log.push('gentle'); };
    S.age='small';
    enterFeed();
    const pair=Feed.pair;
    Feed.locked=false;
    feedTry(pair.food);
    out.push('F1 喂对  '+pair.name+'吃'+pair.food+'  音效='+JSON.stringify(log)+
      ' 成功='+log.filter(x=>x==='success').length+' 叫声='+log.filter(x=>x==='animal').length+
      ' 锁定='+Feed.locked);
    log.length=0;
    Feed.locked=false;
    const wrong=Feed.foods.find(f=>f!==pair.food);
    feedTry(wrong);
    out.push('F2 喂错  音效='+JSON.stringify(log)+' 轻声='+log.filter(x=>x==='gentle').length+' 叫声='+log.filter(x=>x==='animal').length);
  }catch(e){ out.push('探针异常 '+e.message); }
  const pre=document.createElement('pre'); pre.id='geo'; pre.textContent=out.join('\\n'); document.body.appendChild(pre);
},500);
`;
const file = path.join(ROOT,'_feed-sound.tmp.html');
fs.writeFileSync(file, src.replace('</body>','<script>'+probe+'<\/script>\n<\/body>'),'utf8');
const dom = execFileSync(CHROME,['--headless=new','--disable-gpu','--no-sandbox','--allow-file-access-from-files',
  '--virtual-time-budget=5000','--window-size=420,760','--dump-dom','file:///'+file.replace(/\\/g,'/')],{maxBuffer:1e8}).toString();
const m=dom.match(/<pre id="geo">([\s\S]*?)<\/pre>/);
console.log(m?m[1].replace(/&amp;/g,'&'):'UNKNOWN：没抓到结果');
fs.unlinkSync(file);
