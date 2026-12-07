// 真动物叫声接线：文件能加载、喂一喂优先放录音、没有录音时退回成功音
// 用法：node tools/_animal-real.mjs
import fs from 'fs';
import path from 'path';
import {execFileSync} from 'child_process';
const ROOT = path.join(import.meta.dirname, '..');
const CHROME = (process.env.CHROME_BIN || ['/usr/bin/chromium-browser','/usr/bin/chromium','/usr/bin/google-chrome','C:/Program Files/Google/Chrome/Application/chrome.exe'].find(p=>fs.existsSync(p)) || 'chrome');
const src = fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
const probe = `
setTimeout(async()=>{
  const out=[];
  try{
    S.sound=true;
    AudioFX.unlock();
    await new Promise(r=>setTimeout(r,1200));
    // 不靠自动播放：把 play() 换掉，只看「有没有走录音分支、上报多长」
    let plays=0;
    Audio.prototype.play=function(){ plays++; return Promise.resolve(); };
    const keys=['cat','dog','duck','cow','frog','lion','bear','rabbit','tiger','bird','goose','monkey','horse','pig'];
    out.push('A1 有录音  '+keys.filter(k=>AudioFX.hasReal(k)).length+'/'+keys.length+
      '  缺='+keys.filter(k=>!AudioFX.hasReal(k)).join(',')+'  小鱼合成='+ !AudioFX.hasReal('fish'));
    const dc=AudioFX.animal('cat');
    out.push('A2 放录音  cat 上报='+dc.toFixed(2)+'s  play次数='+plays+'  仍认为有录音='+AudioFX.hasReal('cat'));
    const df=AudioFX.animal('fish');
    out.push('A3 无录音兜底  fish 上报='+df.toFixed(2)+'s  play次数='+plays);

    // 喂一喂：有录音走叫声，没录音走成功音
    const log=[];
    AudioFX.animal=(n)=>{ log.push('animal:'+n); return 1.2; };
    AudioFX.success=()=>{ log.push('success'); };
    S.age='small';
    enterFeed();
    Feed.pair={animal:'cat',name:'小猫',food:'fish',sound:'cat',why:'腥味重，它最爱。'};
    Feed.foods=['fish']; Feed.locked=false;
    feedTry('fish');
    out.push('A4 喂猫吃鱼  音效='+JSON.stringify(log));

    log.length=0;
    AudioFX.hasReal=(n)=>false;
    Feed.pair={animal:'fish',name:'小鱼',food:'worm',sound:'fish',why:'x'};
    Feed.foods=['worm']; Feed.locked=false;
    feedTry('worm');
    out.push('A5 小鱼无录音  音效='+JSON.stringify(log));
  }catch(e){ out.push('探针异常 '+e.message); }
  const pre=document.createElement('pre'); pre.id='geo'; pre.textContent=out.join('\\n'); document.body.appendChild(pre);
},400);
`;
const file=path.join(ROOT,'_animal-real.tmp.html');
fs.writeFileSync(file, src.replace('</body>','<script>'+probe+'<\/script>\n<\/body>'),'utf8');
const dom=execFileSync(CHROME,['--headless=new','--disable-gpu','--no-sandbox','--allow-file-access-from-files',
  '--autoplay-policy=no-user-gesture-required','--virtual-time-budget=6000','--window-size=420,760','--dump-dom',
  'file:///'+file.replace(/\\/g,'/')],{maxBuffer:1e8}).toString();
const m=dom.match(/<pre id="geo">([\s\S]*?)<\/pre>/);
console.log(m?m[1].replace(/&amp;/g,'&'):'UNKNOWN：没抓到结果');
fs.unlinkSync(file);
