// 用法：node tools/_line-fix.cjs tools/_fix4.json [--write]
// 每条 {find, replace} 必须在 js/poem.js 里恰好出现一次，否则整批不写。
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const args = process.argv.slice(2).filter(a => a !== '--write');
const table = JSON.parse(fs.readFileSync(path.join(ROOT, args[0]), 'utf8'));
const write = process.argv.includes('--write');
const file = args[1] || 'js/poem.js';
const p = path.join(ROOT, file);
let src = fs.readFileSync(p, 'utf8');
let ok = 0;
for (const t of table) {
  const n = src.split(t.find).length - 1;
  if (n !== 1) { console.log('命中 ' + n + ' 次，跳过：' + t.find.slice(0, 70)); continue; }
  src = src.replace(t.find, t.replace);
  ok++;
}
console.log(file + ' 可改 ' + ok + '/' + table.length + (write ? '' : '（未写入）'));
if (write) fs.writeFileSync(p, src, 'utf8');
