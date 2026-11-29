// 用法：node tools/merge-content.mjs —— 把 tools/_new-*.mjs 里写好的内容片段并进 index.html
// 片段只放纯数据（scene 用 {bg,items}，选项用 {art}，音符用音名字符串），这里统一转成 index.html 的字面量写法
// 重复跑是安全的：已经在 index.html 里的 id 会被跳过
import fs from 'fs';
import path from 'path';
import {allJs, fileOf, readJs, writeJs} from './src.mjs';
import {pathToFileURL} from 'url';
const ROOT = path.join(import.meta.dirname, '..');
const DRY = process.argv.includes('--dry');
// 内容数组分散在 js/story.js、js/poem.js、js/rhyme.js 里，改动先落在各自的文件文本上，最后统一写回
const s = allJs();
const bufs = new Map();
const edit = decl => {
  const f = fileOf(decl);
  if(!f){ report.err.push('找不到声明：' + decl); return null; }
  if(!bufs.has(f)) bufs.set(f, readJs(f));
  return f;
};
const report = {poem:0, story:0, rhyme:0, talk:0, hard:0, skip:0, err:[]};

const NOTE = {C:'N.C', D:'N.D', E:'N.E', F:'N.F', G:'N.G', A:'N.A', B:'N.B', C5:'N.C5', G3:'N.G3', A3:'N.A3', B3:'N.B3'};
// id 只要在同一个数组里唯一就行（音频键带 s_/p_/r_ 前缀，跨类别不会撞）
const blockOf = name => {
  const a = s.indexOf('const ' + name + ' = [');
  if(a < 0){ report.err.push('找不到数组：' + name); return ''; }
  return s.slice(a, s.indexOf('\n];', a));
};
const has = (name, id) => new RegExp("\\{id:'" + id + "'").test(blockOf(name));
const q = v => {
  const t = String(v);
  if(/['\\\n\r]/.test(t)) report.err.push('文本里有非法字符: ' + t.slice(0, 24));
  return "'" + t + "'";
};
const scene = sc => {
  const bg = ['day','night','water','field'].includes(sc.bg) ? sc.bg : report.err.push('bg 非法:' + sc.bg);
  return "sceneSVG('" + bg + "',[" + (sc.items || []).map(it =>
    "{k:" + q(it.k) + ",x:" + it.x + ",y:" + it.y + ",w:" + (it.w || 70) + "}").join(',') + "])";
};
const opts = list => {
  const used = new Set();
  return "opts:[" + list.map(o => {
    let k = o.art;
    while(used.has(k)) k = o.art + (k.match(/_\d+$/) ? '' : '_2');
    used.add(k);
    return "{key:" + q(k) + ", correct:" + (o.correct ? 'true' : 'false') + ", label:" + q(o.label) +
      ", svg:ART." + o.art + "()}";
  }).join(',') + "]";
};
const quiz = (title, z) => title + ":{prompt:" + q(z.prompt) + ", " + opts(z.opts) + "}";
const notes = list => "[" + list.map(n => {
  const tok = Array.isArray(n) ? n[0] : n, dur = Array.isArray(n) ? n[1] : 1;
  if(!NOTE[tok]) report.err.push('音名不在允许表里: ' + tok);
  return "[" + NOTE[tok] + "," + dur + "]";
}).join(',') + "]";

async function load(kind){
  const f = path.join(ROOT, 'tools', (process.env.FRAG || '_new') + '-' + kind + '.mjs');
  if(!fs.existsSync(f)) return null;
  return (await import(pathToFileURL(f).href));
}
// 在 `const NAME = [ ... ];` 的结尾前插一段
function pushArray(name, text){
  const f = edit('const ' + name + ' = [');
  if(!f) return;
  let t = bufs.get(f);
  const a = t.indexOf('const ' + name + ' = [');
  const b = t.indexOf('\n];', a);
  if(b < 0) return report.err.push('数组结尾找不到：' + name);
  bufs.set(f, t.slice(0, b) + ',\n  ' + text + t.slice(b));
}
// 在 `const NAME = { ... };` 的结尾前插一段（POEM_TALK 用）
function pushObject(name, text){
  const f = edit('const ' + name + ' = {');
  if(!f) return;
  let t = bufs.get(f);
  const a = t.indexOf('const ' + name + ' = {');
  const b = t.indexOf('\n};', a);
  if(b < 0) return report.err.push('对象结尾找不到：' + name);
  bufs.set(f, t.slice(0, b) + ',' + text + t.slice(b));
}
// 往 HARD.story / HARD.poem / HARD.rhyme 里补 id
function pushHard(kind, ids){
  if(!ids.length) return;
  const f = edit('const HARD = {');
  if(!f) return;
  let t = bufs.get(f);
  const a = t.indexOf('const HARD = {');
  const k = t.indexOf(kind + ':[', a);
  const b = t.indexOf(']', k);
  bufs.set(f, t.slice(0, b) + ',' + ids.map(x => "'" + x + "'").join(',') + t.slice(b));
  report.hard += ids.length;
}

const P = await load('poems');
if(P && P.NEW_POEMS){
  const rows = [], talks = [], hard = [];
  for(const p of P.NEW_POEMS){
    if(has('POEMS', p.id)){ report.skip++; continue; }
    rows.push("{id:" + q(p.id) + "," + (p.kind === 'ci' ? " kind:'ci'," : '') +
      " title:" + q(p.title) + ", author:" + q(p.author) + ", cover:" + q(p.cover) +
      ",\n   lines:[" + p.lines.map(q).join(',') + "],\n   scene:" + scene(p.scene) +
      ",\n   " + quiz('quiz', p.quiz) + "}");
    if(p.talk && p.talk.length === 2){ talks.push("\n  " + p.id + ":[" + q(p.talk[0]) + "," + q(p.talk[1]) + "]"); report.talk++; }
    else report.err.push('讲解必须正好两条: ' + p.id);
    if(p.hard) hard.push(p.id);
    report.poem++;
  }
  if(rows.length) pushArray('POEMS', rows.join(',\n  '));
  if(talks.length) pushObject('POEM_TALK', talks.join(','));
  pushHard('poem', hard);
}

const S = await load('stories');
if(S && S.NEW_STORIES){
  const rows = [], hard = [];
  for(const st of S.NEW_STORIES){
    if(has('STORIES', st.id)){ report.skip++; continue; }
    rows.push("{id:" + q(st.id) + ", title:" + q(st.title) + ", cover:" + q(st.cover) + ",\n   pages:[\n" +
      st.pages.map(pg => "     {scene:" + scene(pg.scene) + ", text:" + q(pg.text) + "}").join(',\n') +
      "],\n   " + quiz('quiz', st.quiz) + ",\n   " + quiz('quiz2', st.quiz2) + "}");
    if(st.hard) hard.push(st.id);
    report.story++;
  }
  if(rows.length) pushArray('STORIES', rows.join(',\n  '));
  pushHard('story', hard);
}

const R = await load('rhymes');
if(R && R.NEW_RHYMES){
  const rows = [], hard = [];
  for(const r of R.NEW_RHYMES){
    if(has('RHYMES', r.id)){ report.skip++; continue; }
    rows.push("{id:" + q(r.id) + ", title:" + q(r.title) + ", cover:" + q(r.cover) + ",\n   scene:" + scene(r.scene) + ",\n   lines:[\n" +
      r.lines.map(l => "     {text:" + q(l.text) + ", notes:" + notes(l.notes) + "}").join(',\n') +
      "\n   ]}");
    if(r.hard) hard.push(r.id);
    report.rhyme++;
  }
  if(rows.length) pushArray('RHYMES', rows.join(',\n  '));
  pushHard('rhyme', hard);
}

if(report.err.length){
  console.log('先别写文件，有问题：');
  [...new Set(report.err)].slice(0, 20).forEach(e => console.log(' - ' + e));
  process.exit(1);
}
if(!report.poem && !report.story && !report.rhyme){ console.log('没有新内容可并'); process.exit(0); }
if(!DRY) for(const [f, t] of bufs) writeJs(f, t);
console.log((DRY ? '[dry] ' : '') + '并入：诗词 ' + report.poem + ' 首（讲解 ' + report.talk + '，进阶 ' + report.hard + '）、故事 ' + report.story +
  ' 篇、儿歌 ' + report.rhyme + ' 首；跳过重复 ' + report.skip + '；改动文件 ' + [...bufs.keys()].map(k => k + '.js').join(' '));
if(DRY) for(const [f, t] of bufs) console.log('\n--- ' + f + '.js 末尾 ---\n' + t.slice(-700));
