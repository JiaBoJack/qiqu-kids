// 用法：node tools/_hanzi-sheet.mjs [字1,字2] —— 汉字岛总览：图画 / 古文字 / 今字 三格一排，人眼看骨架对不对得上
// 不带参数就画全部；带参数只画指定的字（新加字时先看这几个）
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import {execFileSync} from 'child_process';
const ROOT = path.join(import.meta.dirname, '..');
const CHROME = (process.env.CHROME_BIN || (typeof process.getBuiltinModule === "function" ? ["C:/Program Files/Google/Chrome/Application/chrome.exe","C:/Program Files (x86)/Google/Chrome/Application/chrome.exe","/usr/bin/chromium-browser","/usr/bin/chromium","/usr/bin/google-chrome","/snap/bin/chromium","/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((p) => process.getBuiltinModule("fs").existsSync(p)) : "chrome") || "chrome");
const want = process.argv[2] ? process.argv[2].split(',') : null;
const INK = (fs.readFileSync(path.join(ROOT, 'js/core.js'), 'utf8').match(/const INK = '([^']+)'/) || [, '#4A3B32'])[1];
const art = fs.readFileSync(path.join(ROOT, 'js/art.js'), 'utf8');
const hz = fs.readFileSync(path.join(ROOT, 'js/hanzi.js'), 'utf8');
const seg = hz.match(/const HANZI = \[[\s\S]*?\n\];/);
const ctx = {console};
vm.createContext(ctx);
vm.runInContext("const INK='" + INK + "';" + art + '\n' + seg[0] + `
const miss = [];
const rows = HANZI.filter(h => ${want ? '[' + want.map(w => `'${w}'`).join(',') + '].includes(h.char)' : 'true'});
rows.forEach(h => {
  if(!GLYPHS[h.char]) miss.push(h.char + '(' + h.id + ') 没有古文字，会退化成「日」');
  if(!ART[h.art]) miss.push(h.id + ' 的图画 art=' + h.art + ' 不存在');
});
globalThis.OUT = {miss, rows: rows.map(h => ({
  id:h.id, char:h.char, py:h.py, mean:h.mean, art:ART[h.art](),
  glyph:GLYPHS[h.char] ? ART.glyph(h.char) : '<b style=color:#c00>缺</b>',
  has:!!GLYPHS[h.char]
}))};
`, ctx);
const {miss, rows} = ctx.OUT;
console.log('字数=' + rows.length + '  问题=' + (miss.length ? miss.join(' | ') : '0'));
fs.writeFileSync(path.join(ROOT, '_hzsheet.html'),
  '<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#FFF8F0;font:13px system-ui}' +
  '.row{display:flex;gap:6px;padding:6px;border-bottom:1px solid #E8DCC8;align-items:center}' +
  '.c{background:#fff;border:2px solid #E8DCC8;border-radius:10px;width:110px;height:110px;display:flex;align-items:center;justify-content:center}' +
  '.c svg{width:96px;height:96px}.big{font-size:64px;font-weight:900;color:#4A3B32}' +
  '.t{width:150px;font-weight:700;color:#4A3B32}</style>' +
  rows.map(r => '<div class=row><div class=t>' + r.char + ' ' + r.py + '<br>' + r.mean + '</div>' +
    '<div class=c>' + r.art + '</div><div class=c>' + r.glyph + '</div><div class=c><span class=big>' + r.char + '</span></div></div>').join(''),
  'utf8');
const h = rows.length * 128 + 20;
execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--allow-file-access-from-files',
  '--window-size=560,' + h, '--virtual-time-budget=3000', '--screenshot=' + path.join(ROOT, '_hzsheet.png'),
  'file:///' + path.join(ROOT, '_hzsheet.html').replace(/\\/g, '/')], {maxBuffer: 1e8});
console.log('总览图 -> _hzsheet.png（' + rows.length + ' 行）');
