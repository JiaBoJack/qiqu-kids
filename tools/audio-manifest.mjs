// 用法：node tools/audio-manifest.mjs —— 扫 index.html，把还没有 mp3 的句子导出成 _manifest.json
import fs from 'fs';
import path from 'path';
import {allJs, polyText} from './src.mjs';

const ROOT = path.join(import.meta.dirname, '..');
const s = allJs();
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
  // 标题那句（s_<id>_0）要和 js/story.js 的 storyIntro() 一字不差，音色也跟正文同一条
  const tkey = `s_${st.id}_0`;
  if(!have.has(tkey + '.mp3')) todo.push({key: tkey, text: '故事，'+st.title+'。', voice: 'zh-CN-XiaoyiNeural', rate: '-12%'});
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
// 这个脚本和 poem-audio.mjs 会先后各跑一次，所以是往 _manifest.json 里追加，不是覆盖
let out = todo;
try{
  const prev = JSON.parse(fs.readFileSync(path.join(ROOT, '_manifest.json'), 'utf8'));
  const seen = new Set(todo.map(x => x.key));
  out = todo.concat(prev.filter(x => !seen.has(x.key) && !fs.existsSync(path.join(ROOT, 'audio', x.key + '.mp3'))));
}catch(e){}
// 清单里的文本过一遍纠音表：录出来的音要和 App 里 TTS 退回路念的是同一份，
// 不然表改了、录音还是老错音，孩子听到的还是那个四声的「数」
out.forEach(o => { o.text = polyText(o.text); });
fs.writeFileSync(path.join(ROOT, '_manifest.json'), JSON.stringify(out, null, 1), 'utf8');
console.log('写到 _manifest.json；本次缺失', todo.length, '条，累计待合成', out.length, '条');
