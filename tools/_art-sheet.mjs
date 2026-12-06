// 用法：node tools/_art-sheet.mjs [关键字过滤] —— 把所有 ART 图形排成一张总览图，方便一眼看画风是否统一
import fs from 'fs';
import path from 'path';
import {execFileSync} from 'child_process';
const ROOT = path.join(import.meta.dirname, '..');
const CHROME = (process.env.CHROME_BIN || (typeof process.getBuiltinModule === "function" ? ["C:/Program Files/Google/Chrome/Application/chrome.exe","C:/Program Files (x86)/Google/Chrome/Application/chrome.exe","/usr/bin/chromium-browser","/usr/bin/chromium","/usr/bin/google-chrome","/snap/bin/chromium","/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((p) => process.getBuiltinModule("fs").existsSync(p)) : "chrome") || "chrome");
const filter = process.argv[2] ? process.argv[2].split(',') : null;
const core = fs.readFileSync(path.join(ROOT, 'js/core.js'), 'utf8');
const art = fs.readFileSync(path.join(ROOT, 'js/art.js'), 'utf8');
const INK = (core.match(/const INK = '([^']+)'/) || [, '#4A3B32'])[1];
const ctx = {};
const vm = await import('vm');
vm.createContext(ctx);
vm.runInContext("const INK='" + INK + "';" + art, ctx);
vm.runInContext("globalThis.__keys=Object.keys(ART).filter(k=>typeof ART[k]==='function');globalThis.__svg={};__keys.forEach(k=>{try{__svg[k]=ART[k]()}catch(e){__svg[k]='<p class=err>'+e.message+'</p>'}})", ctx);
const keys = ctx.__keys.filter(k => !filter || filter.includes(k));
const cells = keys.map(k => '<div class=c><div class=i>' + ctx.__svg[k] + '</div><span>' + k + '</span></div>').join('');
fs.writeFileSync(path.join(ROOT, '_sheet.html'),
  '<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#FFF8F0;font:12px system-ui}' +
  '.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;padding:8px}' +
  '.c{background:#fff;border:2px solid #E8DCC8;border-radius:12px;padding:4px;text-align:center}' +
  '.i svg{width:100%;height:auto;display:block}span{color:#4A3B32;font-weight:700}.err{color:#c00}' +
  '</style><div class=grid>' + cells + '</div>', 'utf8');
const h = Math.ceil(keys.length / 4) * 330 + 20;
execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--allow-file-access-from-files',
  '--window-size=1240,' + h, '--virtual-time-budget=3000',
  '--screenshot=' + path.join(ROOT, '_sheet.png'), 'file:///' + path.join(ROOT, '_sheet.html').replace(/\\/g, '/')], {maxBuffer: 1e8});
console.log('图形', keys.length, '个 -> _sheet.png');
