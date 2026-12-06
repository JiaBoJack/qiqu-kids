// 用法：node tools/_ground-fix.mjs js/story.js [--write] —— 把明显悬在空中的地面图形往下挪到地平线
// 只挪 y，不改大小；天上该待的（飞鸟、云、太阳）和只是当记号用的（牙齿、图形、食物）都不动。
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const args = process.argv.slice(2).filter(a => a !== '--write');
const rel = args[0] || 'js/story.js';
const write = process.argv.includes('--write');
const GROUND = {day:122, night:132, water:104, field:104};
const SKIP = new Set(['sun','moon','cloud','rain','wind','star','bird','crow','oriole','swallow',
  'crane','butterfly','dragonfly','kite','firefly','lantern','bee','snow','goose','mouse','cicada',
  'heart','note','gift','rainbow','tooth','shape','honey','bread','bone','carrot','apple','peach',
  'corn','pumpkin','jar','jarlow','stones','grains','specks','spread','shrimp','worm','ant']);
const LIM = +(process.env.LIM || 20);

const p = path.join(ROOT, rel);
let out = 0;
let src = fs.readFileSync(p, 'utf8').replace(/sceneSVG\('(day|night|water|field)',\[([^\]]*)\]\)/g,
  (m, kind, body) => {
    const g = GROUND[kind];
    return "sceneSVG('" + kind + "',[" + body.replace(/\{k:'([a-z_0-9]+)',x:(-?\d+),y:(-?\d+),w:(\d+)\}/g,
      (it, k, x, y, w) => {
        y = Number(y); w = Number(w);
        if (SKIP.has(k)) return it;
        let ny = y;
        if (g - (y + w) > LIM) ny = g - w;          // 悬空的往下挪到地平线
        else if (y + w > 170) ny = 170 - w;          // 被画布裁掉的往上挪
        if (ny === y) return it;
        out++;
        console.log('  ' + k.padEnd(10) + ' y' + y + ' -> y' + ny);
        return "{k:'" + k + "',x:" + x + ",y:" + ny + ",w:" + w + "}";
      }) + '])';
  });
console.log(rel + ' 落地 ' + out + ' 个' + (write ? '' : '（未写入）'));
if (write) fs.writeFileSync(p, src, 'utf8');
