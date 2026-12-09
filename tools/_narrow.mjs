// 用法：node tools/_narrow.mjs [宽度，默认360] —— 把所有界面在小屏手机宽度下扫一遍横向出界
// 为什么需要：headless 窗口最小 500 宽，.app 是 max-width:430，所以以前的竖屏量的是 430 的容器；
// 真机 WebView 常见 360-412 CSS px，容器被压窄后最容易挤爆的是横排按钮和带 padding 的标题行
import fs from 'fs';
import path from 'path';
import {execFileSync} from 'child_process';
const ROOT = path.join(import.meta.dirname, '..');
const CHROME = (process.env.CHROME_BIN || (typeof process.getBuiltinModule === "function" ? ["C:/Program Files/Google/Chrome/Application/chrome.exe","C:/Program Files (x86)/Google/Chrome/Application/chrome.exe","/usr/bin/chromium-browser","/usr/bin/chromium","/usr/bin/google-chrome","/snap/bin/chromium","/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((p) => process.getBuiltinModule("fs").existsSync(p)) : "chrome") || "chrome");
const W = process.argv[2] ? +process.argv[2] : 360;
const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const js = `<script>
(async function(){
  save = function(){}; saveNow = function(){}; S.sound = false; S.age = 'big';
  S.clockJump = 3;   // 家长中心那条「设备时间被改过」提示只在改过表时出现，不打开就量不到它挤不挤
  multiTab = 2;      // 同上：第九批那条「还有一个窗口也在用这份存档」提示也要真渲染出来量一次
  var st = document.createElement('style');
  st.textContent = '.app{max-width:${W}px!important}';
  document.head.appendChild(st);
  var lines = [];
  var ids = Array.from(document.querySelectorAll('[data-screen]')).map(function(s){ return s.getAttribute('data-screen'); })
                .filter(function(v,i,a){ return a.indexOf(v) === i; });
  for(var i=0;i<ids.length;i++){
    var id = ids[i];
    try{
      // 游戏屏的题目是 enterGame 才渲染的，只 go() 量到的是空壳，按钮挤爆也看不见。
      // 数小鱼顺手按最挤的 10 条量，5 列数字和泡泡的极限都在这一档
      if(typeof GAME_CFG !== 'undefined' && GAME_CFG[id]){
        if(id === 'counting'){
          var orig = GAME_CFG.counting.make;
          GAME_CFG.counting.make = function(){ var r=orig(); r.answer=10; r.slots=bubbleLayout(10); return r; };
          enterGame(id);
          GAME_CFG.counting.make = orig;
        } else enterGame(id);
      } else go(id);
    }catch(e){ lines.push(id + ' 打开就抛错 ' + e.message); continue; }
    var scr = document.querySelector('.screen.active');
    if(scr) scr.style.animation = 'none';
    await new Promise(function(r){ setTimeout(r, 90); });
    if(!scr){ lines.push(id + ' 没有 active 屏'); continue; }
    var app = document.getElementById('app'), ar = app.getBoundingClientRect();
    var worst = [], hscroll = 0;
    scr.querySelectorAll('*').forEach(function(el){
      var b = el.getBoundingClientRect();
      if(!b.width || !b.height) return;
      if(b.right > ar.right + 2 || b.left < ar.left - 2){
        if(worst.length < 4) worst.push(String(el.className && el.className.baseVal !== undefined ? el.className.baseVal : (el.className || el.tagName)).slice(0,26) +
          '[' + Math.round(b.left) + '→' + Math.round(b.right) + ']「' + (el.textContent||'').trim().slice(0,10) + '」');
      }
    });
    if(scr.scrollWidth > scr.clientWidth + 1) hscroll = scr.scrollWidth - scr.clientWidth;
    lines.push(id + '  容器宽=' + Math.round(ar.width) + ' 屏clientW=' + scr.clientWidth +
      ' 横向可滚=' + (hscroll ? ('多' + hscroll + 'px') : '无') +
      ' 越界元素=' + (worst.length ? worst.length + ' 个: ' + worst.join(' / ') : '0'));
  }
  go('home');
  document.getElementById('geo').textContent = lines.join('\\n');
})();
<\/script>`;
const file = path.join(ROOT, '_narrow.tmp.html');
fs.writeFileSync(file, src.replace('</body>', '<pre id="geo">…</pre>\n' + js + '\n</body>'), 'utf8');
const dom = execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--allow-file-access-from-files',
  '--virtual-time-budget=60000', '--window-size=500,900', '--dump-dom', 'file:///' + file.replace(/\\/g, '/')], {maxBuffer: 1e8}).toString();
const m = dom.match(/<pre id="geo"[^>]*>([\s\S]*?)<\/pre>/);
console.log(m ? m[1].replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"') : 'UNKNOWN：没输出（页面可能崩了）');
fs.unlinkSync(file);
