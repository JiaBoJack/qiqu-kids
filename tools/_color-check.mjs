// 颜色派对：题面不许再画目标色气球（画了就等于把答案摆出来，孩子不用听）
// 用法：node tools/_color-check.mjs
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
    S.age='small';
    enterGame('colors');
    const wrap=$('#wrap-colors');
    const html=wrap.innerHTML;
    const opts=[...wrap.querySelectorAll('.balloon-opt')];
    const target=Round.data.target;
    const i=html.indexOf('opt-grid');
    const head=i<0?html:html.slice(0,i);
    out.push('C1 题面不画气球  color-splat='+wrap.querySelectorAll('.color-splat').length+
      ' color-name='+wrap.querySelectorAll('.color-name').length+
      ' color-target='+wrap.querySelectorAll('.color-target').length);
    out.push('C2 题面不带目标色  head含目标色='+head.includes(target.hex)+' 题目='+wrap.querySelector('.prompt-bubble, .prompt, .quiz-prompt, h2')?.textContent);
    out.push('C3 选项仍在  '+opts.length+' 个 正确项='+opts.filter(b=>b.dataset.correct==='1').length+
      ' 目标='+target.name+'('+target.hex+')  说话='+Round.data.speak);
  }catch(e){ out.push('探针异常 '+e.message); }
  const pre=document.createElement('pre'); pre.id='geo'; pre.textContent=out.join('\\n'); document.body.appendChild(pre);
},500);
`;
const file = path.join(ROOT,'_color.tmp.html');
fs.writeFileSync(file, src.replace('</body>','<script>'+probe+'<\/script>\n</body>'),'utf8');
const url='file:///'+file.replace(/\\/g,'/');
const dom = execFileSync(CHROME,['--headless=new','--disable-gpu','--no-sandbox','--allow-file-access-from-files',
  '--virtual-time-budget=5000','--window-size=420,760','--dump-dom',url],{maxBuffer:1e8}).toString();
const m=dom.match(/<pre id="geo">([\s\S]*?)<\/pre>/);
console.log(m?m[1].replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>'):'UNKNOWN：没抓到结果');
execFileSync(CHROME,['--headless=new','--disable-gpu','--no-sandbox','--allow-file-access-from-files',
  '--virtual-time-budget=5000','--window-size=420,760','--screenshot='+path.join(ROOT,'_color.png'),url],{maxBuffer:1e8});
fs.unlinkSync(file);
console.log('截图 -> _color.png');
