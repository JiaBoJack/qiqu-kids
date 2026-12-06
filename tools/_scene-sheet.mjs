// 用法：node tools/_scene-sheet.mjs [id1,id2,...] —— 把指定诗词的画面拼成一张长图，用来看构图（不写 id 就只看这次加了/删了图形的）
import fs from 'fs';
import path from 'path';
import {execFileSync} from 'child_process';
const ROOT = path.join(import.meta.dirname, '..');
const CHROME = (process.env.CHROME_BIN || (typeof process.getBuiltinModule === "function" ? ["C:/Program Files/Google/Chrome/Application/chrome.exe","C:/Program Files (x86)/Google/Chrome/Application/chrome.exe","/usr/bin/chromium-browser","/usr/bin/chromium","/usr/bin/google-chrome","/snap/bin/chromium","/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((p) => process.getBuiltinModule("fs").existsSync(p)) : "chrome") || "chrome");

const ids = process.argv[2] ? process.argv[2].split(',') :
  JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/_scene-changed.json'), 'utf8'));
const html = '<!doctype html><meta charset="utf-8">' +
  '<style>body{margin:0;background:#FFF8F0;font:12px system-ui}' +
  '.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:8px}' +
  '.c{background:#fff;border:2px solid #E8DCC8;border-radius:12px;padding:6px}' +
  '.c svg{width:100%;height:auto;display:block}.t{font-weight:700;color:#4A3B32;margin-bottom:4px}' +
  '.w{color:#c00}</style><div class=grid id=g></div>' +
  ['core', 'art', 'poem'].map(f => '<script src="js/' + f + '.js"></script>').join('') +
  '<script>(function(){var list=[];try{list=list.concat(POEMS,POEM_CI)}catch(e){document.title="ERR "+e.message;return}' +
  'var ids=' + JSON.stringify(ids) + ';var out="";' +
  'ids.forEach(function(id){var p=list.filter(function(x){return x.id===id})[0];' +
  'if(!p){out+="<div class=c><div class=w>找不到 " + id + "</div></div>";return}' +
  'out+=\'<div class=c><div class=t>\'+p.title+\'</div>\'+(p.scene||\'<div class=w>无画面</div>\')+\'</div>\';});' +
  'document.getElementById("g").innerHTML=out;document.title="ok "+ids.length;})();</script>';
fs.writeFileSync(path.join(ROOT, '_scene.html'), html, 'utf8');
const h = Math.ceil(ids.length / 3) * 268 + 20;
execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--allow-file-access-from-files',
  '--window-size=1240,' + h, '--virtual-time-budget=4000',
  '--screenshot=' + path.join(ROOT, '_scene.png'), 'file:///' + path.join(ROOT, '_scene.html').replace(/\\/g, '/')],
  {maxBuffer: 1e8});
console.log('画面 ' + ids.length + ' 首 -> _scene.png（' + h + 'px）');
