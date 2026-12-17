// 用法：node tools/audio-keys.mjs —— 全站「该有预录音频的键」的唯一口径（键 + 该念的文案）
//
// 为什么要收成一份：这些键公式此前分别手抄在四个地方 —— tools/_audio-check.mjs（体检探针）、
// tools/stale-audio.mjs（找「文字改了音还没重录」）、tools/audio-manifest.mjs（补故事缺的录音）、
// tools/poem-audio.mjs（补诗词缺的录音）。抄漏的后果已经真发生了一次：探针只登记了
// s_<id>_<页码>，没登记 s_<id>_0（进故事页先念的那声「故事，小鸭学游泳」，见 js/story.js:1131），
// 于是它一边把 64 条正在用的报题录音报成「孤儿文件」，一边对「报题录音丢了」完全看不见
// ——实测藏掉 audio/s_alibaba_0.mp3，改前门里 缺.故事页 仍是 0、孤儿数只从 64 变 63。
//
// 报题文案也不再重打字：直接把 js/story.js 的 storyIntro() 和 js/poem.js 的 poemIntro()
// 函数体搬出来执行（和 tools/src.mjs 里 polyText 同一个路子），页面改了措辞，录音清单跟着改。
//
// 所有取数函数都接受一份「源码快照」map（{story,poem,rhyme,sound}），默认读工作区。
// 传 git 里旧版本的源码进去，就能问「这条录音当年录的是哪句、现在屏幕上还是那句吗」。
import fs from 'fs';
import path from 'path';
import {readJs, JS_ORDER} from './src.mjs';

const SELF = path.join(import.meta.dirname, 'audio-keys.mjs');
const DATA = ['story', 'poem', 'rhyme', 'sound'];   // 第六十批：'recordings' 那一份随 js/recordings.js 一起删
export function sourceMap(){
  const m = {};
  DATA.forEach(f => m[f] = readJs(f));
  return m;
}

// ---- 数据表：按声明位置切出字面量段，再正则取字段（数据是纯字面量，没有函数调用）----
function segOf(name, src){
  if(!src) return '';
  const a = src.indexOf('const ' + name + ' = [');
  if(a >= 0) return src.slice(a, src.indexOf('\n];', a));
  const b = src.indexOf('const ' + name + ' = {');
  return b >= 0 ? src.slice(b, src.indexOf('\n};', b)) : '';
}

// ---- 报题文案：用页面里真正的那两个函数 ----
function realFn(name, file, src){
  const m = (src || '').match(new RegExp('function ' + name + '\\([^)]*\\)\\{[\\s\\S]*?\\n\\}'));
  if(!m) throw new Error('js/' + file + '.js 里找不到 ' + name + '()，报题文案不能靠手抄');
  return new Function(m[0] + '; return ' + name + ';')();
}

// ---- 内容表（每个都吃一份源码 map，缺字段就返回空表，让调用方去判「规模缩水」）----
export function stories(S = sourceMap()){
  const seg = segOf('STORIES', S.story);
  const heads = [...seg.matchAll(/\{id:'([a-zA-Z0-9_]+)',\s*title:'([^']*)'/g)];
  return heads.map((h, i) => {
    const body = seg.slice(h.index, i + 1 < heads.length ? heads[i + 1].index : seg.length);
    return {id: h[1], title: h[2], pages: [...body.matchAll(/text:'([^']+)'/g)].map(x => x[1])};
  });
}
export function poems(S = sourceMap()){
  const out = [];
  for(const name of ['POEMS', 'POEM_CI']){          // js/poem.js:664 运行时会把 POEM_CI 并进 POEMS
    const seg = segOf(name, S.poem);
    const heads = [...seg.matchAll(/\{id:'([a-zA-Z0-9_]+)',(?:\s*kind:'ci',)?\s*title:'([^']*)',\s*author:'([^']*)'/g)];
    heads.forEach((h, i) => {
      const body = seg.slice(h.index, i + 1 < heads.length ? heads[i + 1].index : seg.length);
      const ln = body.match(/lines:\[([\s\S]*?)\]/);
      out.push({id: h[1], title: h[2], author: h[3], lines: ln ? [...ln[1].matchAll(/'([^']+)'/g)].map(x => x[1]) : []});
    });
  }
  return out;
}
export function talks(S = sourceMap()){
  const out = {};
  for(const m of segOf('POEM_TALK', S.poem).matchAll(/([a-zA-Z0-9_]+):\['([^']*)','([^']*)'\]/g)) out[m[1]] = [m[2], m[3]];
  return out;
}
// 第六十批（2026-12-17）：这里原来是 rhymes()——从 js/rhyme.js 现算那批儿歌 id 给 song 一族登记键。
// 那一族整条退出音频口径后这个函数没有调用点了，连它一起撤（要儿歌首数就去 _audio-check 的「规模」段看）。
// 真动物叫声：js/sound.js 的 CALL_FILE 按名字去 audio/z_<name>.mp3 取文件。
// 探针原先是用 /^z_/ 一刀切把这类文件全当成「在用」，所以随便丢一个 z_dinosaur.mp3 进来
// 都不会被报成孤儿，一路跟进 APK。这里改成照 CALL_FILE 点名，才算真的对得上。
export function calls(S = sourceMap()){
  const m = (S.sound || '').match(/const CALL_FILE = \{([^}]*)\}/);
  if(!m) throw new Error('js/sound.js 里找不到 CALL_FILE');
  return [...m[1].matchAll(/([a-zA-Z0-9_]+)\s*:/g)].map(x => x[1]);
}
export function callSeconds(S = sourceMap()){
  const m = (S.sound || '').match(/const CALL_SECONDS = \{([^}]*)\}/);
  return m ? [...m[1].matchAll(/([a-zA-Z0-9_]+)\s*:/g)].map(x => x[1]) : [];
}

// 扫源码里所有「拼音频键」的位置：'s_'+st.id+'_'+(i+1)、'audio/r_'+id、'x_'+p.id ……
// 判类只看这一行后半截的字面量，粗一点没关系——它只当护栏（新增一族拼键而没登记口径就报红），
// 不负责生成键。注意 'audio/r_' 这种带路径前缀的写法也要吃到，所以正则允许可选的 audio/。
export function keySites(S = sourceMap()){
  const out = [];
  for(const f of JS_ORDER){
    const src = S[f] !== undefined ? S[f] : readJs(f);
    src.split('\n').forEach((line, i) => {
      const re = /'((?:audio\/)?[a-z]_)'\s*\+/g;
      let m;
      while((m = re.exec(line))){
        const rest = line.slice(m.index);
        const pfx = m[1].replace('audio/', '');
        const cls = /'_0'/.test(rest) ? '0' : (/'_'\+/.test(rest) ? 'IDX' : 'PLAIN');
        out.push({at: f + ':' + (i + 1), cls: pfx.charAt(0) + '/' + cls});
      }
    });
  }
  return out;
}

// 每个族对应源码里哪一种拼键写法。两边只要有一边漏了一族，门就会红。
// 第六十批（2026-12-17）：这里原来还登记着两族儿歌整曲音频的键——
// 「song」（audio/r_<id>.mp3，README 写的「有意一条都不放」）与
// 「song-rec」（audio/v_<id>.ogg，第四十八批那批真人演唱）。
// 用户裁决「删除录音，留曲谱，跟弹留着，存档不留」把 54 个 .ogg 与 js/recordings.js 整批删除，
// js/rhyme.js 里那处唯一的 audio/r_ 拼键点（songFile() 的旧口径回退）也一起撤了——
// 屏上再没有任何一处会去够 r_ 或 v_ 这两个文件名。留着登记就是留一族已经死掉的键：
// 「空转族」那条护栏本来就是抓这个的，所以这一族从口径里整条退出，而不是给它开个豁免。
// 以后真要往儿歌放音频，按 README 的规矩同时登记「拼键点 + 磁盘口径」。
export const FAM_CLASS = {
  'story-intro': 's/0', 'story-page': 's/IDX',
  'poem-intro': 'p/0', 'poem-line': 'p/IDX',
  'talk': 'x/PLAIN', 'call': 'z/PLAIN',   // 第六十批撤掉 'song'（r/PLAIN）与 'song-rec'（v/PLAIN）两族
};

// 键 → {text, fam}。
// 第六十批（2026-12-17）：这里原来还登记着两族儿歌整曲音频的键——
// 「song」（audio/r_<id>.mp3，README 写的「有意一条都不放」）与
// 「song-rec」（audio/v_<id>.ogg，第四十八批那批真人演唱）。
// 用户裁决「删除录音，留曲谱，跟弹留着，存档不留」把 54 个 .ogg 与 js/recordings.js 整批删除，
// js/rhyme.js 里那处唯一的 audio/r_ 拼键点（songFile() 的旧口径回退）也一起撤了——
// 屏上再没有任何一处会去够 r_ 或 v_ 这两个文件名。留着登记就是留一族已经死掉的键：
// 「空转族」那条护栏本来就是抓这个的，所以这一族从口径里整条退出，而不是给它开个豁免。
// 以后真要往儿歌放音频，按 README 的规矩同时登记「拼键点 + 磁盘口径」。
export function universeFrom(S, opt = {}){
  const map = new Map();
  const miss = [];
  const add = (key, text, fam) => {
    if(map.has(key)) throw new Error('音频键重复：' + key + '（两族撞在同一个键上，录音会互相盖掉）');
    map.set(key, {text, fam});
  };
  // lenient 只给「读旧提交」用：早年还没有报题函数/叫声表，扫不动的那一族跳过就行。
  // 工作区这一侧必须严格——storyIntro 被改名而口径还在生成 s_*_0，正是要当场抓住的事。
  const need = (fn, name, file) => {
    try{ return fn(); }
    catch(e){ if(!opt.lenient) throw e; miss.push(name); return null; }
  };
  const sIntro = need(() => realFn('storyIntro', 'story', S.story), 'story-intro', 'story');
  const pIntro = need(() => realFn('poemIntro', 'poem', S.poem), 'poem-intro', 'poem');
  // 诗句的朗读文本 ≠ 屏显文本（《咏鹅》「鹅，鹅，鹅，」念出来会一字一顿，见 js/poem.js 的 sayLine）。
  // 这里同样不抄表，直接执行页面里那个函数；旧提交还没有它 → lenient 退成屏显那句，
  // 也正是当年录进 mp3 的字，stale-audio 才比得出「现在该改口了」。
  const pSay = need(() => realFn('sayLine', 'poem', S.poem), 'poem-line-say', 'poem');
  const call = need(() => calls(S), 'call', 'sound');
  stories(S).forEach(st => {
    if(sIntro) add('s_' + st.id + '_0', sIntro({title: st.title}), 'story-intro');
    st.pages.forEach((t, i) => add('s_' + st.id + '_' + (i + 1), t, 'story-page'));
  });
  poems(S).forEach(p => {
    if(pIntro) add('p_' + p.id + '_0', pIntro(p), 'poem-intro');
    p.lines.forEach((t, i) => add('p_' + p.id + '_' + (i + 1), pSay ? pSay(p, i + 1) : t, 'poem-line'));
  });
  Object.entries(talks(S)).forEach(([id, tk]) => add('x_' + id, tk[0] + tk[1], 'talk'));
  // 第六十批：这里原来是 song 一族（r_<id>.mp3）的登记点，那族键与产品里的拼键点一起撤了
  // 第六十批（2026-12-17）：这里原来是真人演唱那一族 v_<id>.ogg 的登记点（text 刻意留空：
  // 它是「放歌」不是「念这句话」）。那批文件与 js/recordings.js 已整批删除。
  (call || []).forEach(n => add('z_' + n, '', 'call'));
  if(opt.reportMiss) opt.reportMiss(miss);
  return map;
}
// 每个族用哪个音色/语速录（沿用当初录音的口径：故事小宜、诗词小晓，讲解再慢半档）。
// 收在这里是为了 audio-manifest / poem-audio / stale-audio 三个工具录出来的音是同一个人、同一个调。
export const VOICE_OF = {
  'story-intro': {voice: 'zh-CN-XiaoyiNeural', rate: '-12%'},
  'story-page': {voice: 'zh-CN-XiaoyiNeural', rate: '-12%'},
  'poem-intro': {voice: 'zh-CN-XiaoxiaoNeural', rate: '-15%'},
  'poem-line': {voice: 'zh-CN-XiaoxiaoNeural', rate: '-15%'},
  'talk': {voice: 'zh-CN-XiaoxiaoNeural', rate: '-12%'},
};

export function keyUniverse(){ return universeFrom(sourceMap()); }

// 三方对账：① 页面运行时真推出的键（浏览器探针）② 磁盘上的 mp3 ③ 这份口径。
// 三样必须咬合：口径漏一族 → 页面独有/孤儿；内容改了名 → 两边差异；塞进没人念的文件 → 孤儿。
// 单独抽出来是为了让体检门能拿一份「故意残缺的口径」进来验自己判得出来（自我证伪）。
export function reconcile({browser, disk, uni, sites = keySites(), skipFam = []}){   // 第六十批起没有「有意留空」的族
  const bset = browser instanceof Set ? browser : new Set(browser);
  const dset = disk instanceof Set ? disk : new Set(disk);
  const nodeOnly = [...uni.keys()].filter(k => !bset.has(k)).sort();
  const browserOnly = [...bset].filter(k => !uni.has(k)).sort();
  const orphan = [...dset].filter(k => !uni.has(k)).sort();
  const missing = [...uni.keys()].filter(k => !dset.has(k) && !skipFam.includes(uni.get(k).fam)).sort();
  const modeled = new Set([...uni.values()].map(v => FAM_CLASS[v.fam]).filter(Boolean));
  const unmodeled = [...new Set(sites.map(s => s.cls))].filter(c => !modeled.has(c));
  // 口径里某一族整个没了（比如 story-intro 被删）：源码还在拼这一族，只是没人登记
  const deadFam = [...modeled].filter(c => !sites.some(s => s.cls === c)).sort();
  return {nodeOnly, browserOnly, orphan, missing, unmodeled, deadFam};
}

// 音频文件目录（去掉扩展名）。第四十八批起 audio/ 里不只有 mp3：真人演唱那批是 .ogg，
// 口径若还只看 .mp3，这一族既不会被算成孤儿也不会被算成在用——整批内容对门隐形。
export function diskKeys(dir = path.join(import.meta.dirname, '..', 'audio')){
  return new Set(fs.readdirSync(dir).filter(f => /\.(mp3|ogg)$/.test(f)).map(f => f.replace(/\.(mp3|ogg)$/, '')));
}
// 第六十批（2026-12-17）：这里原来是 recordings()——从 js/recordings.js 现算那批真人演唱的 id，
// 门里不许手抄条数。那张表已随用户裁决删除，函数与调用点一起撤；磁盘口径仍认 .mp3 与 .ogg 两种后缀。

if(process.argv[1] && path.resolve(process.argv[1]) === SELF){
  const u = keyUniverse();
  const by = {};
  u.forEach(v => by[v.fam] = (by[v.fam] || 0) + 1);
  console.log('键总数 ' + u.size + ' · 分族 ' + JSON.stringify(by));
  console.log('报题例 s_alibaba_0 = ' + JSON.stringify(u.get('s_alibaba_0').text) +
              ' · p_goose_0 = ' + JSON.stringify(u.get('p_goose_0').text));
  const sites = keySites();
  console.log('源码拼键点 ' + sites.length + ' 处 · 类 ' + [...new Set(sites.map(s => s.cls))].sort().join(' '));
  console.log('CALL_FILE 名 ' + calls().length + ' · CALL_SECONDS 名 ' + callSeconds().length);
}
