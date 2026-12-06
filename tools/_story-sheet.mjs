// 用法：node tools/_story-sheet.mjs id1,id2,... —— 把指定故事的每一页画面拼成长图，用来看构图
import fs from 'fs';
import path from 'path';
import {execFileSync} from 'child_process';
const ROOT = path.join(import.meta.dirname, '..');
const CHROME = (process.env.CHROME_BIN || (typeof process.getBuiltinModule === "function" ? ["C:/Program Files/Google/Chrome/Application/chrome.exe","C:/Program Files (x86)/Google/Chrome/Application/chrome.exe","/usr/bin/chromium-browser","/usr/bin/chromium","/usr/bin/google-chrome","/snap/bin/chromium","/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((p) => process.getBuiltinModule("fs").existsSync(p)) : "chrome") || "chrome");
const ids = (process.argv[2] || '').split(',').filter(Boolean);
const html = '<!doctype html><meta charset="utf-8">' +
  '<style>body{margin:0;background:#FFF8F0;font:12px system-ui}' +
  '.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:8px}' +
  '.c{background:#fff;border:2px solid #E8DCC8;border-radius:12px;padding:6px}' +
  '.c svg{width:100%;height:auto;display:block}.t{font-weight:700;color:#4A3B32;margin-bottom:4px}' +
  '.x{color:#4A3B32;margin-top:4px}.w{color:#c00}</style><div class=grid id=g></div>' +
  '<script>window.onerror=function(m,u,l){document.title="WINERR "+m+" @"+l};</script>' +
  ['core', 'art', 'story'].map(f => '<script src="js/' + f + '.js"></script>').join('') +
  '<script>(function(){var list=[];try{list=STORIES}catch(e){document.title="ERR "+e.message;return}' +
  'var ids=' + JSON.stringify(ids) + ';var out="";' +
  'ids.forEach(function(id){var s=list.filter(function(x){return x.id===id})[0];' +
  'if(!s){out+="<div class=c><div class=w>找不到 " + id + "</div></div>";return}' +
  '(s.pages||[]).forEach(function(pg){out+=\'<div class=c><div class=t>\'+s.title+\'</div>\'+pg.scene+' +
  '\'<div class=x>\'+pg.text+\'</div></div>\';});});' +
  'document.getElementById("g").innerHTML=out;document.title="ok";})();</script>';
fs.writeFileSync(path.join(ROOT, '_story.html'), html, 'utf8');
const cnt = Number(process.env.N || 30);
const h = Math.ceil(cnt / 3) * 300 + 20;
execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--allow-file-access-from-files',
  '--window-size=1240,' + h, '--virtual-time-budget=4000',
  '--screenshot=' + path.join(ROOT, '_story.png'), 'file:///' + path.join(ROOT, '_story.html').replace(/\\/g, '/')],
  {maxBuffer: 1e8});
console.log('故事画面 -> _story.png（' + h + 'px，用 N=页数 控制高度）');
