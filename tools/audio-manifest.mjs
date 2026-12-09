// 用法：node tools/audio-manifest.mjs —— 把「故事屋里该有、audio/ 里还没有」的朗读导成 _manifest.json
//
// 键和文案的口径统一来自 tools/audio-keys.mjs：这里不再自己写 's_'+id+'_0' 和「故事，+标题+。」，
// 因为抄一遍就漏一遍 —— 体检探针正是漏了 s_<id>_0 那 64 条报题，才把在用的录音报成孤儿、
// 又对「报题录音丢了」全盲。改口径只改 audio-keys.mjs 一处。
// 「文字改了但没重录」不在本脚本职责内，那是 tools/stale-audio.mjs（已接进强制门）。
import fs from 'fs';
import path from 'path';
import {keyUniverse, VOICE_OF} from './audio-keys.mjs';
import {polyText} from './src.mjs';

const ROOT = path.join(import.meta.dirname, '..');
const FAMS = ['story-intro', 'story-page'];
const have = new Set(fs.readdirSync(path.join(ROOT, 'audio')));
const todo = [];
let intro = 0;
keyUniverse().forEach((v, k) => {
  if(!FAMS.includes(v.fam) || have.has(k + '.mp3')) return;   // 文件已存在 → 该由 stale-audio 判它旧不旧
  if(v.fam === 'story-intro') intro++;
  todo.push({key: k, text: v.text, ...VOICE_OF[v.fam]});
});

// 这个脚本和 poem-audio.mjs 会先后各跑一次，所以是往 _manifest.json 里追加，不是覆盖
let out = todo;
try{
  const prev = JSON.parse(fs.readFileSync(path.join(ROOT, '_manifest.json'), 'utf8'));
  const seen = new Set(todo.map(x => x.key));
  out = todo.concat(prev.filter(x => !seen.has(x.key) && !fs.existsSync(path.join(ROOT, 'audio', x.key + '.mp3'))));
}catch(e){}
// 预录音频的文本必须和真正进引擎的那一份一致：过一遍纠音表，录出来的音才和 TTS 退回路同音
out.forEach(o => { o.text = polyText(o.text); });
fs.writeFileSync(path.join(ROOT, '_manifest.json'), JSON.stringify(out, null, 1), 'utf8');
console.log('写到 _manifest.json；本次故事缺失 ' + todo.length + ' 条（报题 ' + intro +
  '），累计待合成 ' + out.length + ' 条');
