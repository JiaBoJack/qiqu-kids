// 用法：node tools/audio-catalog.mjs —— 按当前内容重写 audio/README.md 的条数与文件名清单
import fs from 'fs';
import path from 'path';
import {allJs} from './src.mjs';

const ROOT = path.join(import.meta.dirname, '..');
const s = allJs();
function block(name, open = '[', end = '\n];'){ const a = s.indexOf('const ' + name + ' = ' + open); const b = s.indexOf(end, a); return b < 0 ? '' : s.slice(a, b); }
function entries(src){
  const re = /\{id:'([a-zA-Z0-9_]+)',(?:\s*kind:'ci',)?\s*title:'([^']*)'(?:,\s*author:'([^']*)')?/g;
  const out = []; let m;
  while((m = re.exec(src))) out.push({i: m.index, id: m[1], title: m[2], author: m[3]});
  return out.map((e, i) => ({...e, seg: src.slice(e.i, i + 1 < out.length ? out[i+1].i : src.length)}));
}
// 和 index.html 里的 poemIntro() 保持一致
const intro = (t, a) => t.replace(/[（(][^）)]*[)）]/g, '').replace(/·/g, '，') + '，' + a.replace(/ · /, '，') + '。';

const stories = entries(block('STORIES'));
const poems = entries(block('POEMS')).concat(entries(block('POEM_CI')));
const rhymes = entries(block('RHYMES'));
const talkSrc = block('POEM_TALK', '{', '\n};');
const talks = {};
for(const m of talkSrc.matchAll(/([a-zA-Z0-9_]+):\['([^']*)','([^']*)'\]/g)) talks[m[1]] = [m[2], m[3]];

let nS = 0, nP = 0, nX = 0, nR = rhymes.length;
const sb = stories.map(st => {
  const texts = [...st.seg.matchAll(/text:'([^']+)'/g)].map(m => m[1]);
  nS += texts.length;
  return `**${st.title}**（id \`${st.id}\`，${texts.length} 页）\n\n` +
    texts.map((t, i) => `- \`s_${st.id}_${i+1}.mp3\` — ${t}`).join('\n');
}).join('\n\n');
const pb = poems.map(pm => {
  const linesRaw = [...pm.seg.matchAll(/lines:\[([\s\S]*?)\]/g)].map(m => m[1]);
  const lines = linesRaw.length ? [...linesRaw[0].matchAll(/'([^']+)'/g)].map(m => m[1]) : [];
  nP += lines.length + 1;
  return `**${pm.title}**（${pm.author}，id \`${pm.id}\`，${lines.length} 句）\n\n` +
    [`- \`p_${pm.id}_0.mp3\` — ${intro(pm.title, pm.author)}`].concat(
      lines.map((t, i) => `- \`p_${pm.id}_${i+1}.mp3\` — ${t}`)).join('\n');
}).join('\n\n');
const xb = poems.filter(pm => talks[pm.id]).map(pm => {
  nX++;
  return `**${pm.title}**（id \`${pm.id}\`）\n\n- \`x_${pm.id}.mp3\` — ${talks[pm.id][0]}${talks[pm.id][1]}`;
}).join('\n\n');
const rb = rhymes.map(r => {
  const ln = [...r.seg.matchAll(/text:'([^']+)'/g)].map(m => m[1]);
  return `- \`r_${r.id}.mp3\` — ${r.title}：${ln.join(' / ')}`;
}).join('\n');

let doc = fs.readFileSync(path.join(ROOT, 'audio/README.md'), 'utf8');
const head = doc.split('## 清单')[0];
const total = nS + nP + nX;
const mp3s = fs.readdirSync(path.join(ROOT, 'audio')).filter(f => f.endsWith('.mp3'));
const mb = (mp3s.reduce((a, f) => a + fs.statSync(path.join(ROOT, 'audio', f)).size, 0) / 1048576).toFixed(1);
const h = head
  .replace(/^# .*$/m, `# 朗读音频目录（已放好 ${mp3s.length} 条）`)
  .replace(/本目录已装满：.*$/m, `本目录已装满：故事 ${nS} 句 + 诗词 ${nP} 句（含每首报题目作者的一条）+ 诗词讲解 ${nX} 条 = ${total} 条，24kHz 单声道 24kbps mp3（合计 ${mb}MB）。儿歌仍留空。`)
  .replace(/^### 故事屋（.*$/m, `### 故事屋（${stories.length} 篇，${nS} 句）`)
  .replace(/^### 诗词堂（.*$/m, `### 诗词堂（${poems.length} 首，${nP} 句）`)
  .replace(/^### 诗词讲解（.*$/m, `### 诗词讲解（${nX} 条）`)
  .replace(/^### 儿歌园（.*$/m, `### 儿歌园（${nR} 首跟唱曲谱，一条整曲音频都不放 —— 第六十批起真人演唱整批删除，合成音又会带偏调子）`);

const outTxt = h + '## 清单\n\n' +
  '### 故事屋（' + stories.length + ' 篇，' + nS + ' 句）\n\n' + sb +
  '\n\n### 诗词堂（' + poems.length + ' 首，' + nP + ' 句）\n\n' + pb +
  '\n\n### 诗词讲解（' + nX + ' 条）\n\n' + xb +
  '\n\n### 儿歌园（' + nR + ' 首跟唱曲谱，一条整曲音频都不放 —— 第六十批起真人演唱整批删除，合成音又会带偏调子）\n\n' + rb + '\n';
fs.writeFileSync(path.join(ROOT, 'audio/README.md'), outTxt, 'utf8');
console.log('stories', stories.length, nS, '| poems', poems.length, nP, '| talks', nX, '| rhymes', nR, '| total clips', total, '| 目录里 mp3', mp3s.length, mb + 'MB');
