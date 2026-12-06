// 用法：node tools/_float-check.mjs [js/poem.js ...] —— 找出画面里「悬空」或「被裁掉」的图形
// 规则：图形底边 = y + w，要落在该 kind 的地平线上（day 122 / night 132 / water·field 104）。
// 远处的东西画得高一点是对的，所以只报浮起超过 20px 的，以及超出画布 170 被裁掉的。
import fs from 'fs';
import path from 'path';
const ROOT = path.join(import.meta.dirname, '..');
const files = process.argv.slice(2).filter(a => !a.startsWith('--'));
const targets = files.length ? files : ['js/poem.js'];
const LIM = +(process.env.LIM || 20);

// 本来就该在天上飞的、挂着的，还有只是当记号用的，不检查
const SKY = new Set(['sun','moon','cloud','rain','wind','star','bird','crow','oriole','swallow',
  'crane','butterfly','dragonfly','kite','firefly','lantern','bee','snow','goose','mouse','cicada',
  'heart','note','gift','rainbow','balloon']);
const GROUND = {day:122, night:132, water:104, field:104};

let bad = 0;
for(const rel of targets){
  const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  const lines = src.split('\n');
  let cur = '';
  lines.forEach((ln, i) => {
    const idm = ln.match(/id:'([a-z_0-9]+)'/); if(idm) cur = idm[1];
    const m = ln.match(/sceneSVG\('(day|night|water|field)',\[([^\]]*)\]\)/);
    if(!m) return;
    const g = GROUND[m[1]];
    for(const it of m[2].matchAll(/\{k:'([a-z_0-9]+)',x:(-?\d+),y:(-?\d+),w:(\d+)\}/g)){
      const key = it[1], x = +it[2], yy = +it[3], ww = +it[4];
      if(SKY.has(key)) continue;
      const bottom = yy + ww;
      const float = g - bottom;
      if(float > LIM || bottom > 172){
        bad++;
        console.log((rel + ':' + (i+1)).padEnd(18) + cur.padEnd(16) + m[1].padEnd(6) +
          key.padEnd(14) + 'x' + x + ' y' + yy + ' w' + ww + '  底边' + bottom +
          (bottom > 172 ? '  超出画布' : '  悬空 ' + float + 'px'));
      }
    }
  });
}
console.log(bad ? '共 ' + bad + ' 处要修' : '没有悬空/裁掉的图形');
