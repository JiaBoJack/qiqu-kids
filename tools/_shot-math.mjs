// 用法：node tools/_shot-math.mjs —— 「算一算」的排版验收图（加法/减法/宝宝档/横屏各一张）
// 临时 html 落在仓库根，js/… 相对路径才不 404；动画全关掉，量的才是最终位置
import fs from 'fs';
import path from 'path';
import {execFileSync} from 'child_process';
const ROOT = path.join(import.meta.dirname, '..');
const CHROME = (process.env.CHROME_BIN || (typeof process.getBuiltinModule === "function" ? ["C:/Program Files/Google/Chrome/Application/chrome.exe","C:/Program Files (x86)/Google/Chrome/Application/chrome.exe","/usr/bin/chromium-browser","/usr/bin/chromium","/usr/bin/google-chrome","/snap/bin/chromium","/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((p) => process.getBuiltinModule("fs").existsSync(p)) : "chrome") || "chrome");
const s = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

const probe = (age, sub, a, b) => `<script>
setTimeout(function(){ try{
  S.age='${age}'; S.sound=false; S.skill.math=${sub?'0.9':'0.2'};
  go('home');
  var cfg=GAME_CFG.math, orig=cfg.make;
  cfg.make=function(){
    var r=orig.call(cfg);
    r.sub=${sub?'true':'false'}; r.a=${a}; r.b=${b}; r.ans=${sub ? a-b : a+b};
    r.tell='${a} ${sub?'减':'加'} ${b} 等于 ${sub?a-b:a+b}！';
    var ans=r.ans, ws=[]; [ans+1,ans-1,ans+2].forEach(function(v){ if(v>0&&ws.length<${age==='small'?'1':'3'}-1) ws.push(v); });
    r.opts=shuffle([ans].concat(ws)).map(function(v){ return {v:v,key:String(v),correct:v===ans,label:v+' 个'}; });
    r.speak=(r.sub?'原来有 ':'这边有 ')+r.a+' 个'+r.it.name+'，'+(r.sub?'拿走了 ':'这边有 ')+r.b+' 个，'+(r.sub?'还剩':'一共')+'几个？';
    r.prompt=r.sub?'还剩几个？':'一共几个？';
    return r;
  };
  enterGame('math');
  var scr=document.querySelector('section[data-screen="math"]');
  var g=[].map.call(document.querySelectorAll('.math-group'),function(el){
    var q=el.getBoundingClientRect(); return {盒:[Math.round(q.left),Math.round(q.top),Math.round(q.width),Math.round(q.height)],
      个数:el.querySelectorAll('span').length, 划掉:el.querySelectorAll('span.gone').length,
      溢出:el.scrollWidth+'>'+el.clientWidth}; });
  var o=[].map.call(document.querySelectorAll('.math-opt'),function(el){
    var q=el.getBoundingClientRect();
    var dg=el.querySelector('.dot-g'), dr=dg?dg.getBoundingClientRect():null;
    var bb=el.querySelector('b'), br=bb?bb.getBoundingClientRect():null;
    return el.textContent+' 盒['+Math.round(q.width)+'x'+Math.round(q.height)+']'+
      ' 字'+(br?Math.round(br.height):'-')+' 点阵'+(dr?Math.round(dr.width)+'x'+Math.round(dr.height):'-')+
      ' 内高'+el.clientHeight+' 内容'+el.scrollHeight; });
  var sr=scr.getBoundingClientRect();
  var over=[]; scr.querySelectorAll('*').forEach(function(el){
    var q=el.getBoundingClientRect(); if(q.width<1&&q.height<1) return;
    if(q.left<sr.left-1||q.right>sr.right+1||q.top<sr.top-1||q.bottom>sr.bottom+1)
      over.push(((el.className||'')+'').slice(0,26)+' ['+Math.round(q.left)+','+Math.round(q.top)+','+Math.round(q.right)+','+Math.round(q.bottom)+']');
  });
  var p=document.createElement('pre'); p.id='geo';
  p.textContent=JSON.stringify({屏:[Math.round(sr.width),Math.round(sr.height)],题面:g,选项:o,符号:[].map.call(document.querySelectorAll('.math-op'),function(x){return x.textContent;}),
    出屏:over.slice(0,6),滚动:[scr.scrollHeight,scr.clientHeight]},null,1);
  document.body.appendChild(p);
}catch(e){ var q=document.createElement('pre'); q.id='geo'; q.textContent='THROW '+String(e&&e.stack||e); document.body.appendChild(q); }
}, 800);
</script>`;

function run(age, sub, a, b, w, h, png){
  const file = path.join(ROOT, '_mathshot.tmp.html');
  fs.writeFileSync(file, s.replace('</body>', '<style>*{animation:none!important;transition:none!important}</style>' + probe(age, sub, a, b) + '\n</body>'), 'utf8');
  const args = ['--headless=new','--disable-gpu','--no-sandbox','--allow-file-access-from-files',
    '--window-size='+w+','+h,'--force-device-scale-factor=1','--virtual-time-budget=6000'];
  if(png) args.push('--screenshot='+png);
  const dom = execFileSync(CHROME, args.concat(['--dump-dom', 'file:///'+file.replace(/\\/g,'/')]), {maxBuffer:1e8, encoding:'utf8'});
  fs.unlinkSync(file);
  return (dom.match(/<pre id="geo">(.*?)<\/pre>/s)||['','NO OUTPUT'])[1];
}
const R = path.join(ROOT,'_math_');
let txt = '';
txt += '== 宝宝档 1+1 (500x900)\n' + run('small', false, 1, 1, 500, 900, R+'small.png') + '\n';
txt += '== 大档 加法 4+2 (500x900)\n' + run('big', false, 4, 2, 500, 900, R+'add.png') + '\n';
txt += '== 大档 减法 7-3 (500x900)\n' + run('big', true, 7, 3, 500, 900, R+'sub.png') + '\n';
txt += '== 大档 加法 4+4 横屏 (900x500)\n' + run('big', false, 4, 4, 900, 500, R+'land.png') + '\n';
fs.writeFileSync(path.join(ROOT,'_math_geo.txt'), txt, 'utf8');
console.log(txt);
console.log('图：_math_small.png _math_add.png _math_sub.png _math_land.png');
