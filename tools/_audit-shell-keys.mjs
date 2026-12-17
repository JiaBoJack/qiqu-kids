// 用法：node tools/_audit-shell-keys.mjs
// 纯静态：把 js 内容表推导出的 audio/<key>.mp3 与磁盘真实文件做双向核对，并查重复 id / 空数组
import fs from 'fs';
import path from 'path';
const ROOT = path.join(import.meta.dirname, '..');
const read = n => fs.readFileSync(path.join(ROOT, n), 'utf8');
const AUD = new Set(fs.readdirSync(path.join(ROOT, 'audio')).filter(f => f.endsWith('.mp3')).map(f => f.slice(0, -4)));

function block(file, name){
  const s = read(file);
  const a = s.indexOf('const ' + name + ' = [');
  const b = s.indexOf('\n];', a);
  return { text: s.slice(a, b), from: a };
}
function heads(text){
  const out = [];
  const re = /\{\s*id:'([a-zA-Z0-9_]+)'/g; let m;
  while((m = re.exec(text))) out.push({ id: m[1], i: m.index });
  return out.map((h, k) => ({ id: h.id, seg: text.slice(h.i, k + 1 < out.length ? out[k+1].i : text.length) }));
}
function dupes(list){
  const c = {}; list.forEach(x => c[x.id] = (c[x.id]||0)+1);
  return Object.entries(c).filter(([,n]) => n > 1);
}
function countArr(seg, name){
  const a = seg.indexOf(name + ':[');
  if (a < 0) return -1;
  const b = seg.indexOf(']', a);
  return (seg.slice(a, b).match(/'[^']*'/g) || []).length;
}
function linesCount(seg){ return Math.max(0, countArr(seg, 'lines')); }
function pageCount(seg){
  const a = seg.indexOf('pages:[');
  if (a < 0) return 0;
  return (seg.match(/text:'/g) || []).length;
}

let fail = 0;
function report(tag, expected, opts = {}){
  const miss = expected.filter(k => !AUD.has(k));
  const dup = opts.ids ? dupes(opts.ids) : [];
  console.log(`\n[${tag}] 推导 ${expected.length} 个 key，磁盘缺失 ${miss.length}` + (dup.length ? `，重复 id ${dup.length}` : ''));
  if (miss.length) { fail++; console.log('  缺失: ' + miss.slice(0, 30).join(', ') + (miss.length > 30 ? ' …' : '')); }
  if (dup.length) { fail++; console.log('  重复 id: ' + dup.map(([k,n]) => k + '×' + n).join(', ')); }
  return { miss, dup };
}

// ---- 故事屋：s_<id>_0 = 开场句（story.js:926），s_<id>_1..N = 页 ----
const st = block('js/story.js', 'STORIES');
const stH = heads(st.text);
const stKeys = [];
const stBad = [];
stH.forEach(({ id, seg }) => {
  const n = pageCount(seg);
  if (!n) stBad.push(id + '(pages 解析为 0)');
  stKeys.push('s_' + id + '_0');
  for (let i = 1; i <= n; i++) stKeys.push('s_' + id + '_' + i);
});
console.log('故事篇数:', stH.length);
if (stBad.length) console.log('  !! 页数异常: ' + stBad.join(', '));
report('故事 s_*', stKeys, { ids: stH });

// ---- 诗词堂：p_<id>_0 = 报题目作者（poem.js:832），p_<id>_1..N = 句；x_<id> = 讲解 ----
const poH = heads(block('js/poem.js', 'POEMS').text).concat(heads(block('js/poem.js', 'POEM_CI').text));
// POEM_CI 通过 forEach 合并进 POEMS（poem.js:608）
const poKeys = [];
const poBad = [];
poH.forEach(({ id, seg }) => {
  const n = linesCount(seg);
  if (n < 2) poBad.push(id + '(lines=' + n + ')');
  poKeys.push('p_' + id + '_0');
  for (let i = 1; i <= n; i++) poKeys.push('p_' + id + '_' + i);
  poKeys.push('x_' + id);
});
console.log('诗词首数:', poH.length);
if (poBad.length) console.log('  !! 句数异常: ' + poBad.join(', '));
report('诗词 p_*/x_*', poKeys, { ids: poH });

// ---- 儿歌园：第六十批（2026-12-17）起不再推 r_<id> 这一族键 ----
// 这里原来是把 RHYMES 每一首推成一个 audio/r_<id>.mp3，然后固定报「40 条缺文件」，
// 基线里那条 shell-keys=1 就是给它开的豁免（写的原话是「不是 bug，是设计」）。
// 用户裁决「删除录音，留曲谱，跟弹留着，存档不留」之后，js/rhyme.js 里那处唯一的 audio/r_ 拼键点
// （songFile() 的旧口径回退）连「听演唱」按钮一起撤了——产品根本不再够这两个文件名，
// 继续推这一族就是拿一条没人读的缺表给豁免背书。曲谱那 40 首本身仍在这里数（下面那行只报条数不推键）。
const rh = block('js/rhyme.js', 'RHYMES');
const rhH = heads(rh.text);
console.log('\n[儿歌] RHYMES ' + rhH.length + ' 首，全部只有曲谱，不推任何整曲音频键' +
  '（第六十批撤掉 r_* 一族；dup id ' + (dupes(rhH).length || 0) + '）');
if (dupes(rhH).length) fail++;

// ---- 汉字 ----
const hz = block('js/hanzi.js', 'HANZI');
const hzH = heads(hz.text);
const hzNoArt = hzH.filter(x => !/art:'/.test(x.seg)).map(x => x.id);
const hzNoWords = hzH.filter(x => countArr(x.seg, 'words') <= 0).map(x => x.id);
const hzNoPy = hzH.filter(x => !/py:'[^']+'/.test(x.seg)).map(x => x.id);
const hzDupChar = (() => { const c = {}; hzH.forEach(x => { const m = x.seg.match(/char:'([^']+)'/); if (m) c[m[1]] = (c[m[1]] || 0) + 1; }); return Object.entries(c).filter(([, n]) => n > 1).map(([k, n]) => k + '×' + n); })();
console.log('\n[汉字] 条数', hzH.length, '| 重复 id', JSON.stringify(dupes(hzH).map(d => d[0])), '| 缺 art', hzNoArt.join(',') || '无',
  '| words 空', hzNoWords.join(',') || '无', '| 缺 py', hzNoPy.join(',') || '无', '| 重复 char', hzDupChar.join(',') || '无');

// ---- 诗词侧表覆盖：POEM_TALK(赏析文案) / PD(时长) / 磁盘 x_ 文件 三方对齐 ----
const poemSrc = read('js/poem.js');
function mapKeys(name){
  const a = poemSrc.indexOf('const ' + name + ' = {');
  const b = poemSrc.indexOf('\n};', a) > -1 ? poemSrc.indexOf('\n};', a) : poemSrc.indexOf('};', a);
  return new Set([...poemSrc.slice(a, b).matchAll(/(?:^|[{,])\s*([a-zA-Z0-9_]+):\s*[\[']/g)].map(m => m[1]));
}
const talkIds = mapKeys('POEM_TALK');
const pdIds = mapKeys('PD');
const poemIds = new Set(poH.map(x => x.id));
const xFiles = new Set([...AUD].filter(k => k.startsWith('x_')).map(k => k.slice(2)));
const noTalk = [...poemIds].filter(i => !talkIds.has(i));
const talkExtra = [...talkIds].filter(i => !poemIds.has(i));
const noPd = [...poemIds].filter(i => !pdIds.has(i));
const pdExtra = [...pdIds].filter(i => !poemIds.has(i));
const xNoTalk = [...xFiles].filter(i => !talkIds.has(i));
const talkNoX = [...talkIds].filter(i => !xFiles.has(i));
console.log('\n[诗词侧表] POEMS=' + poemIds.size + ' POEM_TALK=' + talkIds.size + ' PD=' + pdIds.size + ' x_文件=' + xFiles.size);
console.log('  诗有但没赏析文案(赏析按钮不出现): ' + (noTalk.length ? noTalk.join(',') : '无'));
console.log('  赏析文案多余 id(打不到的死数据): ' + (talkExtra.length ? talkExtra.join(',') : '无'));
console.log('  有 x_音频但没赏析文案(音频永不播): ' + (xNoTalk.length ? xNoTalk.length + ' 个: ' + xNoTalk.join(',') : '无'));
console.log('  有赏析文案但缺 x_音频(退回系统语音): ' + (talkNoX.length ? talkNoX.join(',') : '无'));
console.log('  诗有但 PD 无时长(跟读间隔用兜底 0): ' + (noPd.length ? noPd.join(',') : '无'));
console.log('  PD 多余 id: ' + (pdExtra.length ? pdExtra.join(',') : '无'));

// ---- 故事 quiz/cover 与 scene 的 ART key 由 tools/_keys.mjs 覆盖，这里补 pages 数 vs 音频数 ----
const stCounts = stH.map(({ id, seg }) => ({ id, n: pageCount(seg), files: [...AUD].filter(k => k.startsWith('s_' + id + '_')).length }));
const stMismatch = stCounts.filter(x => x.files !== x.n + 1);
console.log('\n[故事页数 vs 音频数] 不匹配 ' + stMismatch.length + ' 篇: ' + (stMismatch.length ? stMismatch.map(x => x.id + ' 页' + x.n + '/文件' + x.files).join(', ') : '无'));

// ---- 儿歌：第六十批（2026-12-17）起 r_ 一族整条退出——js/ 里已无 audio/r_ 拼键点，磁盘也不该再有这一族 ----
console.log('\n[儿歌] r_ 前缀磁盘文件数 = ' + [...AUD].filter(k => /^r_/.test(k)).length + '（源码已不再拼 r_ 键，此处应为 0）');

const ref = new Set([...stKeys, ...poKeys]);
const orphans = [...AUD].filter(k => !ref.has(k) && !/^r_/.test(k));
console.log('\n[孤儿文件] 磁盘有 ' + AUD.size + ' 个 mp3，代码引用不到 ' + orphans.length + ' 个：');
console.log('  ' + orphans.slice(0, 40).join(', ') + (orphans.length > 40 ? ' …' : ''));

// 第六十批（2026-12-17）：这行原先是两副面孔——有问题时报「有问题项 N 组」、干净时报「缺失/重复均为 0」。
// 后者 _selfcheck 的 A 项判据认不出来（它只认第一种写法），而过去这里永远至少挂着 r_ 那一组，
// 干净那条分支从没走到过，所以这个坑一直没露。r_ 一族退出后 fail 会真的归 0，措辞就此统一成一行
console.log('\n结论: 有问题项 ' + fail + ' 组' + (fail ? '' : '（缺失/重复均为 0）'));
