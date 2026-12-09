// 弹窗可达性体检：休息屏 / 家长门 / 庆祝弹窗（两按钮 + 儿歌三按钮）/ 诗词赏析
// 重点回答一件事：短窗口里弹窗的主按钮会不会被挤出卡片、要不要先滚动才按得到。
// 注意两个坑：
//   1) 不能拿覆盖层矩形判断按钮是否可见——弹窗自己 overflow-y:auto，会裁剪覆盖层矩形；
//   2) 必须在禁用动画后量——popIn 首帧 transform:scale(.6) 会把卡片量小、掩盖溢出。
import fs from 'fs';
import path from 'path';
import {execFileSync} from 'child_process';
const ROOT = path.join(import.meta.dirname, '..');
const CHROME = (process.env.CHROME_BIN || ['/usr/bin/chromium-browser','/usr/bin/chromium','/usr/bin/google-chrome','/snap/bin/chromium','C:/Program Files/Google/Chrome/Application/chrome.exe'].find(p=>fs.existsSync(p)) || 'chrome');
const SIZES = process.argv.slice(2).length ? process.argv.slice(2)
  : ['320x500','375x667','414x736','520x520','520x669','520x670','520x739','520x740','568x320','800x280'];
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const pageJs = `
setTimeout(async function(){
  S.sound=false;
  var out={overlayX:0,err:[]};
  function wait(ms){ return new Promise(function(r){ setTimeout(r,ms); }); }
  function one(ovSel, cardSel){
    var ov=document.querySelector(ovSel), card=document.querySelector(ovSel+' '+cardSel);
    if(!ov||!card){ out.err.push(ovSel+' 找不到'); return null; }
    var or=ov.getBoundingClientRect(), c=card.getBoundingClientRect();
    var btns=[].slice.call(card.querySelectorAll('button')).filter(function(b){var r=b.getBoundingClientRect();return r.width&&r.height;});
    var inCard=btns.filter(function(b){var r=b.getBoundingClientRect();
      return r.bottom<=c.bottom+1 && r.top>=c.top-1 && r.right<=c.right+1 && r.left>=c.left-1;}).length;
    return {top:Math.round(c.top-or.top), bottomOver:Math.round(c.bottom-or.bottom),
      left:Math.round(c.left-or.left), rightOver:Math.round(c.right-or.right),
      ovScroll:Math.max(0,ov.scrollHeight-ov.clientHeight),
      cardScroll:Math.max(0,card.scrollHeight-card.clientHeight),
      buttons:btns.length, inCard:inCard};
  }
  // 休息屏
  try{ showRest(); }catch(e){ out.err.push('休息屏打开 '+e.message); }
  await wait(120); out.rest=one('#rest','.rest-card'); try{ hideRest(); }catch(e){}
  // 家长门
  try{ openGate(function(){}); }catch(e){ out.err.push('家长门打开 '+e.message); }
  await wait(120); out.gate=one('#gate','.modal'); try{ closeGate(); }catch(e){}
  // 庆祝弹窗：塞满一局可能出现的元素（贴纸 + 成就 + 奖励行 + 下一首）
  try{
    $('#celebrateMascot').innerHTML = typeof ART!=='undefined' ? ART.bear('cheer') : '';
    $('#celebrateSub').textContent = '完成了「找动物」的全部挑战';
    $('#earnRow').innerHTML = '<b>+5 颗星星 · 今日目标达成！</b>';
    var sr=$('#stickerReveal'); sr.style.display='flex';
    sr.innerHTML = typeof stickerArt==='function' ? stickerArt('star')+'<div class="rt"><b>新贴纸：小星星</b><span>已放进宝宝的贴纸册</span></div>' : '<span>新贴纸</span>';
    $('#achReveal').innerHTML = '<div class="ach-reveal">新成就：小小观察家</div>';
    var nb=document.getElementById('modalNext'); if(nb) nb.hidden=false;
    $('#celebrate').classList.add('show');
  }catch(e){ out.err.push('庆祝弹窗打开 '+e.message); }
  await wait(120); out.celeb3=one('#celebrate','.modal');
  var nb2=document.getElementById('modalNext'); if(nb2) nb2.hidden=true;
  await wait(60); out.celeb2=one('#celebrate','.modal');
  // 诗词赏析：覆盖式卡片，正文最长的那首也要能一眼看到「知道啦」，不能掉进卡内滚动区
  try{
    document.getElementById('celebrate').classList.remove('show');
    go('poem'); openPoem(POEMS[0].id);
  }catch(e){ out.err.push('诗词打开 '+e.message); }
  await wait(150);
  var pt=document.querySelector('[data-action="p-talk"]');
  if(pt) pt.click(); else out.err.push('赏析按钮缺失');
  await wait(150); out.talk=one('#poemTalk','.modal');
  var ar=document.getElementById('app').getBoundingClientRect();
  out.overlayX=[].slice.call(document.querySelectorAll('.overlay.show *')).filter(function(el){
    var b=el.getBoundingClientRect(); return b.width&&b.height&&(b.right>ar.right+2||b.left<ar.left-2);}).length;
  document.getElementById('geo').textContent=JSON.stringify(out);
},350);`;
let bad = 0;
for (const size of SIZES){
  const [w,h] = size.split('x').map(Number);
  const winW = Math.max(500,w), winH = h+87;
  const css = '*{animation:none!important;transition:none!important}' + (w < 430 ? `.app{max-width:${w}px!important}` : '');
  const f = path.join(ROOT, '_overlay-check.tmp.html');
  fs.writeFileSync(f, html.replace('</head>', '<style>'+css+'</style></head>')
    .replace('</body>', '<pre id="geo">…</pre><script>'+pageJs+'</script></body>'), 'utf8');
  let dom='';
  try{
    dom = execFileSync(CHROME, ['--headless=new','--disable-gpu','--no-sandbox','--allow-file-access-from-files',
      '--window-size='+winW+','+winH,'--virtual-time-budget=20000','--dump-dom','file:///'+f.replace(/\\/g,'/')],
      {maxBuffer:1e8,encoding:'utf8',stdio:['ignore','pipe','ignore']});
  } finally { try{ fs.unlinkSync(f); }catch{} }
  const m = dom.match(/<pre id="geo">([\s\S]*?)<\/pre>/);
  if(!m){ console.log(size+' UNKNOWN：没有输出（页面可能崩了）'); bad++; continue; }
  const raw = m[1].replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"');
  let r;
  try{ r = JSON.parse(raw); }catch(e){ console.log(size+' UNKNOWN：输出不是 JSON：'+raw.slice(0,120)); bad++; continue; }
  const fails = [];
  for (const [name, want] of [['rest',2],['celeb3',3],['celeb2',2],['talk',1]]){
    const c = r[name];
    if(!c){ fails.push(name+' 缺失'); continue; }
    if(c.inCard !== c.buttons) fails.push(name+' 按钮 '+c.inCard+'/'+c.buttons);
    if(c.cardScroll > 0) fails.push(name+' 卡内可滚 '+c.cardScroll+'px');
    if(want && c.buttons < want) fails.push(name+' 只有 '+c.buttons+' 个按钮');
    if(c.bottomOver > 0) fails.push(name+' 卡底超出 '+c.bottomOver+'px');
  }
  if(r.gate){
    if(r.gate.rightOver > 0 || r.gate.bottomOver > 0) fails.push('家长门 超出卡片');
  } else fails.push('家长门 缺失');
  if(r.overlayX > 0) fails.push('覆盖层横向越界 '+r.overlayX);
  if(r.err && r.err.length) fails.push('抛错：'+r.err.join('；'));
  if(fails.length){ bad++; console.log(size+' FAIL '+fails.join(' · ')+'  gate='+JSON.stringify(r.gate)); }
  else console.log(size+' PASS  庆祝 3/3 + 2/2、休息 2/2、家长门可滚、赏析 1/1 且不出框');
}
console.log(bad ? '\n结果：'+bad+' 个尺寸不合格' : '\n结果：全部尺寸合格');
process.exitCode = bad ? 1 : 0;
