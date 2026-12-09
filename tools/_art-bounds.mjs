// 用法：node tools/_art-bounds.mjs [名字1,名字2] —— 所有 ART 图形与古文字的真实包围盒（浏览器 getBBox，不靠猜坐标）
// 120x120 的格子图超出画布会被裁掉一块；墨迹离盒底太远就是「浮在格子上半截」
// 给名字（如 lamp,shrimp）就额外打印这张图每个形状各自的盒子，用来定位到底是哪一笔出界
const TARGETS = (process.argv[2] || '').split(',').filter(Boolean).map(s => 'ART.' + s);
import fs from 'fs';
import path from 'path';
import {execFileSync} from 'child_process';
const ROOT = path.join(import.meta.dirname, '..');
const CHROME = (process.env.CHROME_BIN || (typeof process.getBuiltinModule === "function" ? ["C:/Program Files/Google/Chrome/Application/chrome.exe","C:/Program Files (x86)/Google/Chrome/Application/chrome.exe","/usr/bin/chromium-browser","/usr/bin/chromium","/usr/bin/google-chrome","/snap/bin/chromium","/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((p) => process.getBuiltinModule("fs").existsSync(p)) : "chrome") || "chrome");
const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const targets = JSON.stringify(TARGETS);
const js = `
var TARGETS = ${targets};
window.onerror = function(m){ var g = document.getElementById('geo'); g.textContent = '脚本报错：' + m; };
var res = {out: [], high: [], skipped: [], detail: [], n: 0};
// 帽子是叠在小熊头顶的配件，只该占盒子顶部；拿「墨迹要到 96」的格子标准套它会误报成浮着
var OVERLAY = ['ART.bow', 'ART.cap', 'ART.crown'];
function check(name, svgText){
  if(OVERLAY.indexOf(name) >= 0){ res.skipped.push(name + '(帽子只画头顶)'); return; }
  var holder = document.createElement('div');
  holder.style.cssText = 'position:absolute;left:-9000px;top:0;width:120px;height:120px';
  holder.innerHTML = svgText;
  var svg = holder.querySelector('svg');
  if(!svg){ res.out.push(name + ' 没渲染出 svg'); return; }
  document.body.appendChild(holder);
  var vb = (svg.getAttribute('viewBox') || '').replace(/\s+/g,' ').trim();
  if(vb !== '0 0 120 120'){ res.skipped.push(name + '(viewBox=' + (vb||'没有') + ')'); document.body.removeChild(holder); return; }
  var b = {x0:1e9, y0:1e9, x1:-1e9, y1:-1e9};
  var n = 0;
  var isTarget = TARGETS.indexOf(name) >= 0;
  var lines = [];
  svg.querySelectorAll('path,rect,circle,ellipse,polygon,line,text').forEach(function(el, idx){
    var bb; try { bb = el.getBBox(); } catch(e){ return; }
    if(!bb.width && !bb.height) return;
    n++;
    var sw = parseFloat(el.getAttribute('stroke-width') || '0') || 0;
    var half = sw / 2;
    var box = [bb.x - half, bb.y - half, bb.x + bb.width + half, bb.y + bb.height + half];
    if(isTarget) lines.push('  shape' + idx + ' ' + el.tagName + (sw ? ' sw' + sw : '') +
      ' [' + box.map(function(v){ return Math.round(v * 10) / 10; }).join(',') + ']' +
      (box[0] < -2 || box[1] < -2 || box[2] > 122 || box[3] > 122 ? '  ← 出界' : '') +
      ' ' + (el.getAttribute('d') || el.getAttribute('cx') + ',' + el.getAttribute('cy') + ' r' + el.getAttribute('r') + ',' || el.getAttribute('x') + ',' + el.getAttribute('y') + ' ' + el.getAttribute('width') + 'x' + el.getAttribute('height') || '').slice(0, 46));
    b.x0 = Math.min(b.x0, box[0]); b.y0 = Math.min(b.y0, box[1]);
    b.x1 = Math.max(b.x1, box[2]); b.y1 = Math.max(b.y1, box[3]);
  });
  if(isTarget) res.detail.push(name + (lines.length ? '\\n' + lines.join('\\n') : ' 没有形状'));
  res.n++;
  if(n === 0) res.out.push(name + ' 一个形状都没有');
  else {
    if(b.x0 < -2 || b.y0 < -2 || b.x1 > 122 || b.y1 > 122)
      res.out.push(name + ' 出界 [' + Math.round(b.x0) + ',' + Math.round(b.y0) + ' → ' + Math.round(b.x1) + ',' + Math.round(b.y1) + ']');
    if(b.y1 < 96) res.high.push(name + ' 墨迹最低只到 ' + Math.round(b.y1) + '（盒子底 120，看着像浮着）');
  }
  document.body.removeChild(holder);
}
Object.keys(ART).forEach(function(k){
  if(typeof ART[k] !== 'function') return;
  try { check('ART.' + k, ART[k]()); } catch(e){ res.out.push('ART.' + k + ' 抛错 ' + e.message); }
});
HANZI.forEach(function(h){ try { check('古文字' + h.char, ART.glyph(h.char)); } catch(e){ res.out.push('古文字' + h.char + ' 抛错 ' + e.message); } });
document.getElementById('geo').textContent =
  '扫了 ' + res.n + ' 张（跳过 ' + res.skipped.length + '：' + res.skipped.join(',') + '）' + ' 真格子 ' + res.n + ' 张（ART ' + Object.keys(ART).filter(function(k){return typeof ART[k]==='function';}).length + ' + 古文字 ' + HANZI.length + '）' +
  ' 出界/画空=' + (res.out.length ? res.out.join(' ; ') : '0') +
  ' || 偏低(浮着)=' + res.high.length + ' 个：' + res.high.slice(0, 14).join(' ; ') +
  (res.detail.length ? '\\n每笔明细：\\n' + res.detail.join('\\n') : '');
`;
const file = path.join(ROOT, '_bounds.tmp.html');
fs.writeFileSync(file, src.replace('</body>', '<pre id="geo">…</pre>\n<script>' + js + '<\/script>\n</body>'), 'utf8');
const dom = execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--allow-file-access-from-files',
  '--virtual-time-budget=20000', '--window-size=420,780', '--dump-dom', 'file:///' + file.replace(/\\/g, '/')], {maxBuffer: 1e8}).toString();
const m = dom.match(/<pre id="geo"[^>]*>([\s\S]*?)<\/pre>/);
console.log(m ? m[1].replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"') : 'UNKNOWN：没输出');
if(!process.env.KEEP) fs.unlinkSync(file);
