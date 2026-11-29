// 用法：node tools/poem-durations.mjs —— 按 mp3 体积反推时长，生成 index.html 里的 PD 表（诗词堂兜底用）
// 音频是 24kbps 单声道 = 3000 字节/秒，所以 ms ≈ 字节数 / 3
import fs from 'fs';
import path from 'path';
const ROOT = path.join(import.meta.dirname, '..');
const FILE = path.join(ROOT, 'index.html');
let s = fs.readFileSync(FILE, 'utf8');

function block(name){ const a = s.indexOf('const ' + name + ' = ['); return a < 0 ? '' : s.slice(a, s.indexOf('\n];', a)); }
const re = /\{id:'([a-zA-Z0-9_]+)',(?:\s*kind:'ci',)?\s*title:'[^']*'/g;
const rows = [];
for(const src of [block('POEMS'), block('POEM_CI')]){
  let m;
  while((m = re.exec(src))){
    const id = m[1];
    const seg = src.slice(m.index, src.indexOf("{id:'", m.index + 1) < 0 ? src.length : src.indexOf("{id:'", m.index + 1));
    const lines = seg.match(/lines:\[([\s\S]*?)\]/);
    const n = lines ? [...lines[1].matchAll(/'([^']+)'/g)].length : 0;
    const keys = ['p_' + id + '_0'];
    for(let i = 1; i <= n; i++) keys.push(`p_${id}_${i}`);
    const ms = keys.map(k => {
      const f = path.join(ROOT, 'audio', k + '.mp3');
      if(!fs.existsSync(f)) return 0;
      return Math.round(fs.statSync(f).size / 3 / 10) * 10;
    });
    if(ms.some(x => !x)){ console.log('缺音频:', id, ms.filter(x => !x).length, '条'); continue; }
    rows.push(`${id}:[${ms.join(',')}]`);
  }
}
const block2 = '// 每条朗读音频的时长（毫秒，按 24kbps 体积反推）：某些 WebView 不派 ended 事件，靠它接下一句\nconst PD = {' + rows.join(',') + '};';
const start = s.indexOf('// 每条朗读音频的时长');
if(start >= 0){
  const end = s.indexOf('};', s.indexOf('const PD = {', start));
  s = s.slice(0, start) + block2 + s.slice(end + 2);
} else {
  s = s.replace('\nconst Poem = {', '\n' + block2 + '\nconst Poem = {');
}
fs.writeFileSync(FILE, s, 'utf8');
console.log('PD 条目:', rows.length);
