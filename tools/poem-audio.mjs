// 用法：node tools/poem-audio.mjs —— 扫 index.html，把诗词堂缺的语音写成 _manifest.json
// 三类：p_<id>_0 报「题目+朝代作者」、p_<id>_<n> 词的正文、x_<id> 讲解（背景+释义）
import fs from 'fs';
import path from 'path';
import {allJs, polyText} from './src.mjs';

const ROOT = path.join(import.meta.dirname, '..');
const s = allJs();

function block(name, open = '[', end = '\n];'){
  const a = s.indexOf('const ' + name + ' = ' + open);
  if(a < 0) return '';
  return s.slice(a, s.indexOf(end, a));
}
const head = /\{id:'([a-zA-Z0-9_]+)',(?:\s*kind:'ci',)?\s*title:'([^']*)',\s*author:'([^']*)'/g;
const intro = (t, a) => t.replace(/[（(][^）)]*[)）]/g, '').replace(/·/g, '，') + '，' + a.replace(/ · /, '，') + '。';

const todo = [];
const have = new Set(fs.readdirSync(path.join(ROOT, 'audio')));
const add = (key, text, rate = '-15%') => {
  const clean = text.trim();
  if(!clean) return;
  if(have.has(key + '.mp3')) return;
  todo.push({key, text: clean, voice: 'zh-CN-XiaoxiaoNeural', rate});
};

for(const src of [block('POEMS'), block('POEM_CI')]){
  let m;
  head.lastIndex = 0;
  while((m = head.exec(src))){
    const [, id, title, author] = m;
    const seg = src.slice(m.index, src.indexOf("{id:'", m.index + 1) < 0 ? src.length : src.indexOf("{id:'", m.index + 1));
    add(`p_${id}_0`, intro(title, author));
    const lines = seg.match(/lines:\[([\s\S]*?)\]/);
    if(lines){
      [...lines[1].matchAll(/'([^']+)'/g)].forEach((x, i) => add(`p_${id}_${i + 1}`, x[1]));
    }
  }
}

const talk = block('POEM_TALK', '{', '\n};');
for(const m of talk.matchAll(/([a-zA-Z0-9_]+):\['([^']*)','([^']*)'\]/g)){
  add(`x_${m[1]}`, m[2] + m[3], '-12%');
}

// 和 audio-manifest.mjs 串着跑，所以往 _manifest.json 里追加而不是覆盖
let out = todo;
try{
  const prev = JSON.parse(fs.readFileSync(path.join(ROOT, '_manifest.json'), 'utf8'));
  const seen = new Set(todo.map(x => x.key));
  out = todo.concat(prev.filter(x => !seen.has(x.key) && !fs.existsSync(path.join(ROOT, 'audio', x.key + '.mp3'))));
}catch(e){}
// 同 audio-manifest.mjs：清单里的文本先过纠音表，录出来的音才和 App 里的退回路一致
out.forEach(o => { o.text = polyText(o.text); });
fs.writeFileSync(path.join(ROOT, '_manifest.json'), JSON.stringify(out, null, 1), 'utf8');
console.log('待合成:', out.length, '（本次新增', todo.length, '| 0-报题目:', todo.filter(x => /_0$/.test(x.key)).length,
  '讲解:', todo.filter(x => x.key.startsWith('x_')).length, '词正文:', todo.filter(x => /^p_ci_/.test(x.key) && !/_0$/.test(x.key)).length, '）');
