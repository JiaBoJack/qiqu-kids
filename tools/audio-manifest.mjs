// 用法：node tools/audio-manifest.mjs —— 扫 index.html，把还没有 mp3 的句子导出成 _manifest.json
import fs from 'fs';
import path from 'path';
const ROOT = path.join(import.meta.dirname, '..');
const s = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
function block(name){ const a = s.indexOf('const ' + name + ' = ['); const b = s.indexOf('\n];', a); return s.slice(a, b); }

// 只用正则抓，不执行页面脚本
function items(src, arrName){
  const out = [];
  const re = /\{id:'([a-zA-Z0-9_]+)',\s*title:'([^']*)'(?:,\s*author:'([^']*)')?/g;
  let m, last = 0, parts = [];
  while((m = re.exec(src))){ parts.push({start: m.index, id: m[1], title: m[2], author: m[3]}); }
  parts.forEach((p, i) => {
    const seg = src.slice(p.start, i + 1 < parts.length ? parts[i+1].start : src.length);
    p.seg = seg;
  });
  return parts;
}

const storySrc = block('STORIES'), poemSrc = block('POEMS');
const todo = [];
const have = new Set(fs.readdirSync(path.join(ROOT, 'audio')));

items(storySrc, 'STORIES').forEach(st => {
  const texts = [...st.seg.matchAll(/text:'([^']+)'/g)].map(m => m[1]);
  texts.forEach((t, i) => {
    const key = `s_${st.id}_${i+1}`;
    if(!have.has(key + '.mp3')) todo.push({key, text: t, voice: 'zh-CN-XiaoyiNeural', rate: '-12%'});
  });
});
items(poemSrc, 'POEMS').forEach(pm => {
  const lines = [...pm.seg.matchAll(/lines:\[([^\]]*)\]/g)].map(m => m[1]);
  const raw = lines.length ? [...lines[0].matchAll(/'([^']+)'/g)].map(m => m[1]) : [];
  raw.forEach((t, i) => {
    const key = `p_${pm.id}_${i+1}`;
    if(!have.has(key + '.mp3')) todo.push({key, text: t, voice: 'zh-CN-XiaoxiaoNeural', rate: '-15%'});
  });
});
fs.writeFileSync(path.join(ROOT, '_manifest.json'), JSON.stringify(todo, null, 1), 'utf8');
console.log('写到 _manifest.json；缺失条数:', todo.length);
