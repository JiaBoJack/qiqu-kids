// 用法：node tools/stale-audio.mjs [--write]
// 对比 git HEAD 和工作区的 story.js，把「文字改过但 mp3 还是旧录音」的故事页找出来。
// 默认只打印；带 --write 时把这些条目写成 _manifest.json，交给 tools/gen-audio.py 重录。
import fs from 'fs';
import path from 'path';
import {execFileSync} from 'child_process';
const ROOT = path.join(import.meta.dirname, '..');

function pages(src){
  const a = src.indexOf('const STORIES = ['), b = src.indexOf('\n];', a);
  const body = src.slice(a, b);
  const heads = [];
  const re = /\{id:'([a-zA-Z0-9_]+)',\s*title:'([^']*)'/g;
  let m;
  while((m = re.exec(body))) heads.push({start: m.index, id: m[1], title: m[2]});
  const out = [];
  heads.forEach((h, i) => {
    const seg = body.slice(h.start, i + 1 < heads.length ? heads[i+1].start : body.length);
    [...seg.matchAll(/text:'([^']+)'/g)].forEach((x, j) => out.push({key:`s_${h.id}_${j+1}`, text: x[1], title: h.title}));
  });
  return out;
}

const oldSrc = execFileSync('git', ['show', 'HEAD:js/story.js'], {cwd: ROOT, encoding: 'utf8', maxBuffer: 1e8});
const newSrc = fs.readFileSync(path.join(ROOT, 'js/story.js'), 'utf8');
const oldMap = new Map(pages(oldSrc).map(x => [x.key, x.text]));
const changed = pages(newSrc).filter(x => oldMap.get(x.key) !== x.text);

console.log('故事页共 ' + oldMap.size + ' 条，文字变了 ' + changed.length + ' 条：');
changed.forEach(x => console.log('  ' + x.key + ' 《' + x.title + '》\n    旧：' + (oldMap.get(x.key) || '（新增）') + '\n    新：' + x.text));

if(process.argv.includes('--write')){
  fs.writeFileSync(path.join(ROOT, '_manifest.json'),
    JSON.stringify(changed.map(x => ({key: x.key, text: x.text, voice: 'zh-CN-XiaoyiNeural', rate: '-12%'})), null, 1), 'utf8');
  console.log('-> _manifest.json 写了 ' + changed.length + ' 条');
}
