// 用法：node tools/_fit-check.mjs [320x568 360x640 ...] —— 逐台常见手机尺寸检查 16 个游戏屏
// （12 个选择题游戏 + 音乐/记忆/喂一喂/拼一拼四个动手屏）
// 为什么需要：_narrow 只量横向越界，量不到「内容比屏幕高、被 .game-body 居中后顶上去盖住题面」。
// 竖屏矮机（iPhone SE/8、360x640 一类安卓机）和极矮横屏（568x320）最容易出这个问题。
// 判据：可点选项/按钮的底边不出 app、顶边不压题面气泡、游戏屏本身不需要滚动。
// headless 的 --window-size 含 87px 浏览器边框，且视口最小 500 宽：
//   要量 CSS 宽 W、高 H，窗口传 max(500,W) x (H+87)，再把 .app 压到 min(W,430) 宽。
import fs from 'fs';
import path from 'path';
import {execFileSync} from 'child_process';
const ROOT = path.join(import.meta.dirname, '..');
const CHROME = (process.env.CHROME_BIN || ['/usr/bin/chromium-browser','/usr/bin/chromium','/usr/bin/google-chrome','/snap/bin/chromium','C:/Program Files/Google/Chrome/Application/chrome.exe'].find(p=>fs.existsSync(p)) || 'chrome');
const SIZES = process.argv.slice(2).length ? process.argv.slice(2)
  : ['320x568','360x640','375x667','390x844','430x932','568x320','667x375','844x390'];

const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const pageJs = `
setTimeout(async function(){
  S.sound=false; S.age='big';
  var st=document.createElement('style');
  st.textContent='.screen.active{animation:none!important}';
  document.head.appendChild(st);
  S.skill={}; GAME_IDS.forEach(function(id){ S.skill[id]=.95; });
  var app=document.getElementById('app'), out=[], bad=0;
  var ids=GAME_IDS.filter(function(id){ return typeof GAME_CFG!=='undefined' && GAME_CFG[id]; });
  for(var gi=0;gi<ids.length;gi++){
    var id=ids[gi], maxB=0, minT=1e9, n=0, overlap=0, smallN=0, smallTxt='';
    for(var r=0;r<5;r++){
      enterGame(id); await new Promise(function(x){ setTimeout(x,50); });
      var w=document.getElementById('wrap-'+id), ar=app.getBoundingClientRect();
      var pbEl=w.querySelector('.prompt-bubble');
      var pb=pbEl?pbEl.getBoundingClientRect():{bottom:ar.top,left:ar.left,right:ar.left};
      var els=[].slice.call(w.querySelectorAll('[data-correct],[data-action],[data-listen],[data-sort],[data-key]'));
      var seen=0, sN=0, sTxt=[];
      els.forEach(function(el){
        var b=el.getBoundingClientRect(); if(!b.width||!b.height) return;
        seen++;
        maxB=Math.max(maxB,b.bottom-ar.bottom);
        minT=Math.min(minT,b.top-ar.top);
        if(b.top<pb.bottom-1 && b.left<pb.right && b.right>pb.left) overlap=Math.max(overlap,pb.bottom-b.top);
        // 琴键在 320 宽下只能做到 32px，是刻意保留的例外；其余可点目标不许小于 40px
        if(el.closest('.key')) return;
        if(b.width<39.5 || b.height<39.5){
          sN++;
          if(sTxt.length<3) sTxt.push((el.className||'')+' '+Math.round(b.width)+'x'+Math.round(b.height));
        }
      });
      n=Math.max(n,seen);
      if(sN>smallN){ smallN=sN; smallTxt=sTxt.join(' / '); }
    }
    var scr=document.getElementById('wrap-'+id).closest('.screen');
    var scroll=Math.max(0,scr.scrollHeight-scr.clientHeight);
    var ok=n>0 && smallN===0 && Math.round(maxB)<=2 && Math.round(overlap)<=2 && scroll<=2 && Math.round(minT)>=-2;
    if(!ok) bad++;
    out.push((ok?'PASS ':'FAIL ')+id+' 目标='+n+' 小目标='+smallN+(smallTxt?'('+smallTxt+')':'')+
      ' 底超出='+Math.round(maxB)+'px 顶='+Math.round(minT)+'px 压题面='+Math.round(overlap)+'px 屏可滚='+scroll+'px');
  }
  // 四个动手屏不在 GAME_CFG 里，单独按同一套判据量（它们也该一屏放下，不靠滚动）
  async function hands(label, setup, sel){
    try{ setup(); }catch(e){ out.push('FAIL '+label+' 打开就抛错 '+e.message); bad++; return; }
    await new Promise(function(x){ setTimeout(x,60); });
    var scr=document.querySelector('.screen.active'), ar=app.getBoundingClientRect();
    var pbEl=scr&&scr.querySelector('.prompt-bubble');
    var pb=pbEl?pbEl.getBoundingClientRect():{bottom:ar.top,left:ar.left,right:ar.left};
    var maxB=0, minT=1e9, overlap=0, n=0, smallN=0, smallTxt=[];
    if(scr) scr.querySelectorAll(sel+',button').forEach(function(el){
      var b=el.getBoundingClientRect(); if(!b.width||!b.height) return;
      n++;
      maxB=Math.max(maxB,b.bottom-ar.bottom);
      minT=Math.min(minT,b.top-ar.top);
      if(b.top<pb.bottom-1 && b.left<pb.right && b.right>pb.left) overlap=Math.max(overlap,pb.bottom-b.top);
      if(el.closest('.key')) return;
      if(b.width<39.5 || b.height<39.5){ smallN++; if(smallTxt.length<3) smallTxt.push((el.className||'')+' '+Math.round(b.width)+'x'+Math.round(b.height)); }
    });
    var scroll=scr?Math.max(0,scr.scrollHeight-scr.clientHeight):9999;
    var ok=n>0 && smallN===0 && Math.round(maxB)<=2 && Math.round(overlap)<=2 && scroll<=2 && Math.round(minT)>=-2;
    if(!ok) bad++;
    out.push((ok?'PASS ':'FAIL ')+label+' 目标='+n+' 小目标='+smallN+(smallTxt.length?'('+smallTxt.join(' / ')+')':'')+
      ' 底超出='+Math.round(maxB)+'px 顶='+Math.round(minT)+'px 压题面='+Math.round(overlap)+'px 屏可滚='+scroll+'px');
  }
  await hands('music', function(){ go('music'); renderMusic(); }, '[data-key-idx]');
  await hands('memory', function(){ enterMemory(); }, '[data-midx]');
  await hands('feed', function(){ enterFeed(); }, '[data-food],[id="feedDrop"]');
  await hands('puzzle', function(){ enterPuzzle(); }, '[data-pos]');
  var fails=out.filter(function(l){ return l.indexOf('FAIL ')===0; });
  if(fails.length) out.push('失败明细：'+fails.join(' | '));
  var p=document.createElement('pre'); p.id='geo';
  p.textContent='__SIZE__ 视口='+innerWidth+'x'+innerHeight+' 方向='+(matchMedia('(orientation:portrait)').matches?'竖':'横')+
    ' 不合格='+bad+'/'+(ids.length+4)+'\\n'+out.join('\\n');
  document.body.appendChild(p);
  go('home');
},350);`;

let failed = 0;
for (const size of SIZES) {
  const [w, h] = size.toLowerCase().split('x').map(Number);
  if (!w || !h) { console.log('跳过无法识别尺寸: ' + size); continue; }
  const winW = Math.max(500, w), winH = h + 87;
  // 竖屏才把 .app 压到真机宽（视口最小 500，压不到 320/360）；横屏本身就是整屏铺开，压窄反而漏测
  const css = h > w ? `.app{max-width:${Math.min(w, 430)}px!important}` : '';
  const f = path.join(ROOT, '_fit-check.tmp.html');
  fs.writeFileSync(f, html.replace('</head>', '<style>' + css + '</style></head>')
    .replace('</body>', '<script>' + pageJs.replace('__SIZE__', size) + '</script></body>'), 'utf8');
  let dom = '';
  try {
    dom = execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--allow-file-access-from-files',
      '--window-size=' + winW + ',' + winH, '--virtual-time-budget=30000', '--dump-dom',
      'file:///' + f.replace(/\\/g, '/')], {maxBuffer: 1e8, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']});
  } finally {
    try { fs.unlinkSync(f); } catch {}
  }
  const m = dom.match(/<pre id="geo">([\s\S]*?)<\/pre>/);
  if (!m) { console.log(size + ' UNKNOWN：没输出（页面可能崩了）'); failed++; continue; }
  const txt = m[1].replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"');
  console.log(txt);
  if (/不合格=[1-9]/.test(txt)) failed++;
}
console.log(failed ? '\n结果：' + failed + ' 个尺寸不合格' : '\n结果：全部尺寸合格');
process.exitCode = failed ? 1 : 0;
