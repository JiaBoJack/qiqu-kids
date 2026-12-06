// 用法：node tools/_scroll-check.mjs [竖|横] —— 逐页检查跟读高亮的滚动：当前句是否居中、下一句有没有露出来
import fs from 'fs';
import path from 'path';
import {execFileSync} from 'child_process';
const ROOT = path.join(import.meta.dirname, '..');
const CHROME = (process.env.CHROME_BIN || (typeof process.getBuiltinModule === "function" ? ["C:/Program Files/Google/Chrome/Application/chrome.exe","C:/Program Files (x86)/Google/Chrome/Application/chrome.exe","/usr/bin/chromium-browser","/usr/bin/chromium","/usr/bin/google-chrome","/snap/bin/chromium","/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((p) => process.getBuiltinModule("fs").existsSync(p)) : "chrome") || "chrome");
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const PAGE = Number(process.env.P || 0);   // 截图停在第几页（从 0 数）

const check = () => `<script>
var _si = Element.prototype.scrollIntoView;
Element.prototype.scrollIntoView = function(o){ _si.call(this, {block:(o&&o.block)||'start', behavior:'auto'}); };  // 无头里去掉动画，测的就是一帧后的结果
speak = function(){ return {}; }; if(typeof stopAll==='function'){ try{stopAll();}catch(e){} }
var rows=[];
function rel(el, box){ var a=el.getBoundingClientRect(), b=box.getBoundingClientRect();
  return {上:Math.round(a.top-b.top), 下:Math.round(a.bottom-b.top)}; }
function relH(el, box){ var a=el.getBoundingClientRect(), b=box.getBoundingClientRect();
  return {左:Math.round(a.left-b.left), 右:Math.round(a.right-b.left)}; }
function run(sid){
  try{ go('story'); }catch(e){}
  openStory(sid);
  var box = document.querySelector('#wrap-story .story-lines');
  var lines = [].slice.call(box.querySelectorAll('.story-line'));
  var b = box.getBoundingClientRect();
  rows.push({故事:sid, 句数:lines.length, 容器高:Math.round(b.height),
    单句高:Math.round(lines[0].getBoundingClientRect().height),
    一屏几句:+(b.height/lines[0].getBoundingClientRect().height).toFixed(2),
    滚动高:box.scrollHeight, 页:[]});
  var cur = rows[rows.length-1];
  for(var i=0;i<lines.length;i++){
    Story.page = i; Story.playing = false; paintStory();
    var L=[].slice.call(box.querySelectorAll('.story-line'));
    var bb = box.getBoundingClientRect();   // 每句重新量一次容器：上面的插图换图后高度可能变
    var c = rel(L[i], box), n = L[i+1] ? rel(L[i+1], box) : null;
    cur.页.push({句:i+1, 排法: box.scrollHeight>box.clientHeight+1?'竖':'横', 居中偏移:Math.round((c.上+c.下)/2 - bb.height/2),
      下一句露出: n ? Math.round(bb.height - n.上) : '末尾', 可见: c.下>0 && c.上<bb.height});
  }
}
var list = STORIES.slice().sort(function(a,b){ return b.pages.length - a.pages.length; });
var shot = ${process.argv.includes('png')};
var MOD = '${process.env.M || 'story'}';
if(MOD==='learn'){
  // 音频和延时都换成同步立刻回调，等于「一路念到底」，看念完之后 learned 和列表标签有没有变
  speakThen = function(t,k,cb){ if(cb) cb(); return {}; };
  speak = function(){ return {}; };
  var _later = later; later = function(fn){ fn(); return 0; };
  var out=[];
  // 标签要看的就是「今天这 3 个」里的第一个，念完它再看这一排有没有变成听过
  go('story'); renderStoryList();
  var chips = function(sel){ return [].slice.call(document.querySelectorAll(sel+' .today-chip')).map(function(c){
      return c.querySelector('.tc-name').textContent+':'+c.querySelector('.tc-seen').textContent; }).join(' | '); };
  var s0 = document.querySelector('#wrap-story .today-chip').dataset.story;
  out.push({模块:'故事', 听之前:chips('#wrap-story')});
  openStory(s0);
  out.push({模块:'故事', 念的是:s0, 念完已学:(S.learned.story||[]).join(','), 星星:S.stars});
  renderStoryList();
  out.push({列表标签:chips('#wrap-story')});
  go('poem'); renderPoemList();
  var p0 = document.querySelector('#wrap-poem .today-chip').dataset.poem;
  out.push({模块:'诗词', 听之前:chips('#wrap-poem')});
  openPoem(p0);
  out.push({模块:'诗词', 念的是:p0, 念完已学:(S.learned.poem||[]).join(','), 星星:S.stars});
  renderPoemList();
  out.push({列表标签:[].slice.call(document.querySelectorAll('#wrap-poem .today-chip')).map(function(c){
      return c.querySelector('.tc-name').textContent+':'+c.querySelector('.tc-seen').textContent; }).join(' | ')});
  later = _later;
  rows.push({学习:out});
}else if(MOD==='poem' || MOD==='rhyme'){
  var isRhyme = MOD==='rhyme';
  var pid = '${process.env.ID || ''}' || (isRhyme ? 'xiaoshu' : 'jiangnan');
  try{ go(isRhyme?'rhyme':'poem'); }catch(e){}
  if(typeof clearTimers==='function'){ try{ clearTimers(); }catch(e){} }   // 一进去就自己念，先掐掉定时器免得跳到别的面板
  (isRhyme?openRhyme:openPoem)(pid);
  if(typeof clearTimers==='function'){ try{ clearTimers(); }catch(e){} }
  var cls = isRhyme?'rhyme-line':'poem-line';
  var pl = [].slice.call(document.querySelectorAll('#wrap-'+(isRhyme?'rhyme':'poem')+' .'+cls));
  (isRhyme?highlightRhyme:highlightPoem)(Math.min(${PAGE}, pl.length-1));
  var bx = document.querySelector('#wrap-'+(isRhyme?'rhyme':'poem')+' .'+cls+'s'), br = bx.getBoundingClientRect();
  var at = function(el){ var r=el.getBoundingClientRect(); return {行:Math.round(r.top-br.top), 列:Math.round(r.left-br.left)}; };
  rows.push({诗:pid, 句数:pl.length, 容器:[Math.round(br.width),Math.round(br.height)], 内容:[bx.scrollWidth,bx.scrollHeight],
    每句:pl.map(function(el,j){ var c=at(el); return (j+1)+'行'+c.行+'列'+c.列+(el.classList.contains('on')?'★':''); }),
    按钮在屏内:(function(){ var b=document.querySelector('#wrap-'+(isRhyme?'rhyme':'poem')+' .pri-btn'); if(!b) return '无按钮'; var r=b.getBoundingClientRect();
      return r.bottom<=window.innerHeight && r.top>=0; })()});
}else if(shot){
  // 截图就照真实顺序一句句念过去，停在第 P 句（跳着设页码会让「下一句已露出」的判断失真）
  var sid = '${process.env.ID || ''}' || list[0].id;
  try{ go('story'); }catch(e){}
  openStory(sid);
  for(var i=0;i<=Math.min(${PAGE}, STORIES.filter(function(x){return x.id===sid;})[0].pages.length-1); i++){ Story.page=i; paintStory(); }
}else{
  run(list[0].id); run(list[3].id);
}
var p=document.createElement('pre'); p.id='geo'; p.style.display='none';   // 隐藏才不会挤界面，dump-dom 照样能读到
p.textContent=JSON.stringify(rows,null,1);
document.body.appendChild(p);
</script>`;

const args = process.argv.slice(2);
const land = args.includes('横');
const W = Number(process.env.W || (land ? 900 : 500)), H = Number(process.env.H || (land ? 420 : 900));
const file = path.join(ROOT, '_scroll.html');
fs.writeFileSync(file, html.replace('</body>', '<style>*{animation:none!important;transition:none!important}</style>' + check() + '\n</body>'), 'utf8');
const url = 'file:///' + file.replace(/\\/g, '/');
if(args.includes('png')){
  execFileSync(CHROME, ['--headless=new','--disable-gpu','--no-sandbox','--allow-file-access-from-files',
    '--window-size='+W+','+H,'--force-device-scale-factor=1','--virtual-time-budget=6000',
    '--screenshot='+path.join(ROOT, '_scroll.png'), url], {maxBuffer:1e8});
  console.log('截图 -> _scroll.png（第 ' + PAGE + ' 句，' + W + 'x' + H + '）');
} else {
  const dom = execFileSync(CHROME, ['--headless=new','--disable-gpu','--no-sandbox','--allow-file-access-from-files',
    '--window-size='+W+','+H,'--force-device-scale-factor=1','--virtual-time-budget=9000','--dump-dom', url],
    {maxBuffer:1e8, encoding:'utf8'});
  console.log((dom.match(/<pre id="geo"[^>]*>(.*?)<\/pre>/s)||['','NO OUTPUT'])[1]);
}
