// 用法：node tools/_talk.mjs —— 量一遍「写作背景」和「诗句意思」两栏的重复度，并验证新加的诗能正常打开
import fs from 'fs';
import path from 'path';
import {execFileSync} from 'child_process';
const ROOT = path.join(import.meta.dirname, '..');
const CHROME = (process.env.CHROME_BIN || (typeof process.getBuiltinModule === "function" ? ["C:/Program Files/Google/Chrome/Application/chrome.exe","C:/Program Files (x86)/Google/Chrome/Application/chrome.exe","/usr/bin/chromium-browser","/usr/bin/chromium","/usr/bin/google-chrome","/snap/bin/chromium","/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((p) => process.getBuiltinModule("fs").existsSync(p)) : "chrome") || "chrome");
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

const IN = `<script>setTimeout(function(){
  var rows=POEMS.map(function(p){var t=POEM_TALK[p.id]||[];return {id:p.id,title:p.title,bg:String(t[0]||''),mean:String(t[1]||'')};});
  var out={条数:rows.length,缺背景:rows.filter(function(r){return !r.bg;}).map(function(r){return r.id;}),缺意思:rows.filter(function(r){return !r.mean;}).map(function(r){return r.id;})};
  openPoem('jiuri');
  out.jiuri标题=String(POEMS.find(function(p){return p.id==='jiuri';}).title);
  out.jiuri行数=POEMS.find(function(p){return p.id==='jiuri';}).lines.length;
  out.jiuri画面=document.querySelectorAll('#wrap-poem .poem-line').length;
  var tb=document.querySelector('#wrap-poem [data-action="p-talk"]');
  if(tb){ tb.click(); out.赏析面板文字=document.getElementById('poemTalk').textContent.slice(0,80); }
  out.jiuri在进阶名单=(typeof HARD!=='undefined')&&HARD.poem.indexOf('jiuri')>=0;
  var p=document.createElement('pre'); p.id='geo';
  p.textContent=JSON.stringify({结果:out,报错:window.__err.slice(0,8),rows:rows});
  document.body.appendChild(p);
},600);</script>`;
const PRE = `<script>window.__err=[];window.addEventListener('error',function(e){__err.push(String(e.message));});</script>`;

const tmp = path.join(ROOT, '_talkprobe.html');
fs.writeFileSync(tmp, html.replace(/<\/head>/i, PRE + '</head>').replace(/<\/body>/i, IN + '</body>'), 'utf8');
const r = execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--virtual-time-budget=6000',
  '--dump-dom', 'file:///' + tmp.replace(/\\/g, '/')], {maxBuffer: 1e8, encoding: 'utf8'});
fs.unlinkSync(tmp);
const m = r.match(/<pre id="geo">([\s\S]*?)<\/pre>/);
const d = JSON.parse(m[1].replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>'));
console.log(d.结果);

const big = t => { const s = new Set(); for(let i=0;i<t.length-1;i++) s.add(t.substr(i,2)); return s; };
const scored = d.rows.map(x => {
  const A = big(x.bg), B = big(x.mean);
  let c = 0; A.forEach(v => { if(B.has(v)) c++; });
  return {...x, 重叠: Math.round(100 * c / Math.min(A.size, B.size))};
}).sort((a,b) => b.重叠 - a.重叠);
const avg = Math.round(scored.reduce((s,x) => s + x.重叠, 0) / scored.length);
console.log('平均两栏二字重叠：' + avg + '%  最像的 12 首：');
scored.slice(0,12).forEach(x => console.log('  ' + x.重叠 + '% ' + x.title + '\n      背景：' + x.bg + '\n      意思：' + x.mean));
fs.writeFileSync(path.join(ROOT, '_talkscore.txt'), scored.map(x => x.重叠 + '\t' + x.id + '\t' + x.title).join('\n'), 'utf8');
