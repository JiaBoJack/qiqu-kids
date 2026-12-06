// 用法：node tools/_shot-ach.mjs —— 徽章墙截图：中途进度（有亮有灰）和全点亮，竖屏顶部/底部 + 横屏
// 规矩：临时 html 落在仓库根；走产品真实入口 go('stickers')；入场动画按住再截图，免得拍到缩放中的一帧
import fs from 'fs';
import path from 'path';
import {execFileSync} from 'child_process';
const ROOT = path.join(import.meta.dirname, '..');
const CHROME = (process.env.CHROME_BIN || (typeof process.getBuiltinModule === "function" ? ["C:/Program Files/Google/Chrome/Application/chrome.exe","C:/Program Files (x86)/Google/Chrome/Application/chrome.exe","/usr/bin/chromium-browser","/usr/bin/chromium","/usr/bin/google-chrome","/snap/bin/chromium","/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((p) => process.getBuiltinModule("fs").existsSync(p)) : "chrome") || "chrome");
const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

const fill = mode => `
  save = function(){}; saveNow = function(){}; S.sound = false; S.age = 'big';
  if('${mode}' === 'all'){
    S.learned = {story:STORIES.map(x=>x.id), poem:POEMS.map(x=>x.id), rhyme:RHYMES.map(x=>x.id), hanzi:HANZI.map(x=>x.id)};
    GAME_IDS.forEach(function(id){ S.skill[id] = 1; });
    S.earned = 9999; S.stars = 9999; S.stickers = STICKERS.map(function(s){ return s.key; });
    S.themes = THEMES.map(function(t){ return t.id; });
    var d0 = new Date(); S.history = [];
    for(var i=1;i<=25;i++){ var x = new Date(d0.getTime()-i*86400000); S.history.push({date:x.toISOString().slice(0,10), sec:120, correct:6, done:4, skill:{}}); }
    S.today = freshToday(); S.today.seconds = 120;
  } else {
    S.learned = {story:STORIES.slice(0,12).map(x=>x.id), poem:POEMS.slice(0,6).map(x=>x.id), rhyme:RHYMES.slice(0,3).map(x=>x.id), hanzi:HANZI.slice(0,12).map(x=>x.id)};
    ['animals','colors','counting','shapes','sort'].forEach(function(id){ S.skill[id] = 0.9; });
    S.earned = 88; S.stars = 40; S.stickers = STICKERS.slice(0,6).map(function(s){ return s.key; });
    S.themes = ['cream','ocean'];
    var d1 = new Date(); S.history = [];
    for(var j=1;j<=4;j++){ var y = new Date(d1.getTime()-j*86400000); S.history.push({date:y.toISOString().slice(0,10), sec:100, correct:5, done:3, skill:{}}); }
    S.today = freshToday(); S.today.seconds = 100; S.today.completions = 2;
  }
  normalize(); checkAch();
`;

function shot(mode, w, h, scrollBottom, png){
  const js = `<script>
setTimeout(function(){ try{
  ${fill(mode)}
  go('stickers');
  var scr = document.querySelector('.screen.active');
  scr.style.animation = 'none';
  if(${scrollBottom}) scr.scrollTop = scr.scrollHeight;
}catch(e){ var p=document.createElement('pre'); p.textContent='截图脚本报错 '+e.message; document.body.appendChild(p); }
},50);
<\/script>`;
  const file = path.join(ROOT, '_achshot.tmp.html');
  fs.writeFileSync(file, src.replace('</body>', js + '\n</body>'), 'utf8');
  execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--allow-file-access-from-files',
    '--hide-scrollbars', '--virtual-time-budget=25000', '--window-size=' + w + ',' + h,
    '--screenshot=' + png, 'file:///' + file.replace(/\\/g, '/')], {maxBuffer: 1e8});
  fs.unlinkSync(file);
  const kb = Math.round(fs.statSync(png).size/1024);
  console.log(mode + ' ' + w + 'x' + h + (scrollBottom ? ' 滚到底' : ' 顶部') + ' -> ' + path.basename(png) + ' (' + kb + 'KB)');
}

const out = p => path.join(ROOT, p);
// headless=new 的窗口最小宽度是 500：--window-size=420 时页面 innerWidth 仍是 500，
// 而 PNG 只有 420 宽，右边 80px 直接被裁掉（看着像界面出界，其实是截图裁的）。竖屏一律用 500 宽。
shot('mid', 500, 800, false, out('_ach_mid.png'));
shot('mid', 500, 800, true,  out('_ach_mid_end.png'));
shot('all', 800, 500, false, out('_ach_all_land.png'));
shot('all', 800, 500, true,  out('_ach_all_land_end.png'));
shot('all', 500, 800, true,  out('_ach_all_end.png'));
