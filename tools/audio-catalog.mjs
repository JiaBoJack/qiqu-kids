// 用法：node tools/audio-catalog.mjs —— 按当前内容重写 audio/README.md 的条数与文件名清单
import fs from 'fs';
import path from 'path';
const ROOT = path.join(import.meta.dirname, '..');
const s = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
function block(name){ const a = s.indexOf('const ' + name + ' = ['); const b = s.indexOf('\n];', a); return s.slice(a, b); }
function entries(src){
  const re = /\{id:'([a-zA-Z0-9_]+)',\s*title:'([^']*)'(?:,\s*author:'([^']*)')?/g;
  const out = []; let m;
  while((m = re.exec(src))) out.push({i: m.index, id: m[1], title: m[2], author: m[3]});
  return out.map((e, i) => ({...e, seg: src.slice(e.i, i + 1 < out.length ? out[i+1].i : src.length)}));
}
const stories = entries(block('STORIES'));
const poems = entries(block('POEMS'));
const rhymes = entries(block('RHYMES'));

let nS = 0, nP = 0, nR = rhymes.length;
const sb = stories.map(st => {
  const texts = [...st.seg.matchAll(/text:'([^']+)'/g)].map(m => m[1]);
  nS += texts.length;
  return `**${st.title}**（id \`${st.id}\`，${texts.length} 页）\n\n` +
    texts.map((t, i) => `- \`s_${st.id}_${i+1}.mp3\` — ${t}`).join('\n');
}).join('\n\n');
const pb = poems.map(pm => {
  const linesRaw = [...pm.seg.matchAll(/lines:\[([\s\S]*?)\]/g)].map(m => m[1]);
  const lines = linesRaw.length ? [...linesRaw[0].matchAll(/'([^']+)'/g)].map(m => m[1]) : [];
  nP += lines.length;
  return `**${pm.title}**（${pm.author || '佚名'}，id \`${pm.id}\`，${lines.length} 句）\n\n` +
    lines.map((t, i) => `- \`p_${pm.id}_${i+1}.mp3\` — ${t}`).join('\n');
}).join('\n\n');
const rb = rhymes.map(r => {
  const ln = [...r.seg.matchAll(/text:'([^']+)'/g)].map(m => m[1]);
  return `- \`r_${r.id}.mp3\` — ${r.title}：${ln.join(' / ')}`;
}).join('\n');

let doc = fs.readFileSync(path.join(ROOT, 'audio/README.md'), 'utf8');
const head = doc.split('## 清单')[0];
const total = nS + nP;
const mp3s = fs.readdirSync(path.join(ROOT, 'audio')).filter(f => f.endsWith('.mp3'));
const mb = (mp3s.reduce((a, f) => a + fs.statSync(path.join(ROOT, 'audio', f)).size, 0) / 1048576).toFixed(1);
let h = head
  .replace(/^# .*$/m, `# 朗读音频目录（已放好 ${mp3s.length} 条）`)
  .replace(/本目录已装满：.*$/, `本目录已装满：故事 ${nS} 句 + 诗词 ${nP} 句 = ${total} 条，24kHz 单声道 24kbps mp3（合计 ${mb}MB）。儿歌仍留空。`)
  .replace(/^### 故事屋（.*$/m, `### 故事屋（${stories.length} 篇，${nS} 句）`)
  .replace(/^### 诗词堂（.*$/m, `### 诗词堂（${poems.length} 首，${nP} 句）`)
  .replace(/^### 儿歌园（.*$/m, `### 儿歌园（${nR} 首，每首一个整曲文件 —— 只放真人演唱，合成音会带偏调子）`);

const outTxt = h + '## 清单\n\n' +
  '### 故事屋（' + stories.length + ' 篇，' + nS + ' 句）\n\n' + sb +
  '\n\n### 诗词堂（' + poems.length + ' 首，' + nP + ' 句）\n\n' + pb +
  '\n\n### 儿歌园（' + nR + ' 首，每首一个整曲文件 —— 只放真人演唱，合成音会带偏调子）\n\n' + rb + '\n';
fs.writeFileSync(path.join(ROOT, 'audio/README.md'), outTxt, 'utf8');
console.log('stories', stories.length, nS, '| poems', poems.length, nP, '| rhymes', nR, '| total clips', total);
