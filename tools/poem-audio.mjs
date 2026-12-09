// 用法：node tools/poem-audio.mjs —— 把「诗词堂该有、audio/ 里还没有」的朗读导成 _manifest.json
// 三类：p_<id>_0 报「题目+朝代作者」、p_<id>_<n> 诗句、x_<id> 讲解（背景+释义）
//
// 键和文案口径同样收成 tools/audio-keys.mjs 一份：报题那句必须和 js/poem.js:865 的 poemIntro()
// 一字不差，此前这里自己抄了一遍 replace(/[（(]…/g) 正则，抄错一次就录错 117 条。
import fs from 'fs';
import path from 'path';
import {keyUniverse, VOICE_OF} from './audio-keys.mjs';
import {polyText} from './src.mjs';

const ROOT = path.join(import.meta.dirname, '..');
const FAMS = ['poem-intro', 'poem-line', 'talk'];
const have = new Set(fs.readdirSync(path.join(ROOT, 'audio')));
const todo = [];
const cnt = {};
keyUniverse().forEach((v, k) => {
  if(!FAMS.includes(v.fam) || have.has(k + '.mp3')) return;
  cnt[v.fam] = (cnt[v.fam] || 0) + 1;
  todo.push({key: k, text: v.text, ...VOICE_OF[v.fam]});
});

// 和 audio-manifest.mjs 串着跑，所以往 _manifest.json 里追加而不是覆盖
let out = todo;
try{
  const prev = JSON.parse(fs.readFileSync(path.join(ROOT, '_manifest.json'), 'utf8'));
  const seen = new Set(todo.map(x => x.key));
  out = todo.concat(prev.filter(x => !seen.has(x.key) && !fs.existsSync(path.join(ROOT, 'audio', x.key + '.mp3'))));
}catch(e){}
out.forEach(o => { o.text = polyText(o.text); });
fs.writeFileSync(path.join(ROOT, '_manifest.json'), JSON.stringify(out, null, 1), 'utf8');
console.log('待合成:', out.length, '（本次新增', todo.length, '| 0-报题目:', cnt['poem-intro'] || 0,
  '诗句:', cnt['poem-line'] || 0, '讲解:', cnt['talk'] || 0, '）');
