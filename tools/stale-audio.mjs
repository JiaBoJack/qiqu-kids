// 用法：node tools/stale-audio.mjs [--write]
// 找出「屏幕上已经改了字、audio/ 里还是老录音」的条目，并可选写成一轮重录清单。
//
// 为什么必须有这一条：播放优先级是「有 mp3 就放 mp3，缺了才退回系统 TTS」（js/sound.js:297），
// 所以只要文件还在，屏幕上改成什么字，孩子听到的还是录音里那句老话——不报错、不变红，
// 只有孩子跟着念错才发现。实测注入两处：
//   ① 《咏鹅》「曲项向天歌。」改成「曲项向天鸣。」——改前 stale-audio 只看故事页 485 条，
//      报「文字变了 0 条」；audio-manifest / poem-audio 因为「文件已存在」直接跳过；
//      连键存在性对账也是 0 缺 0 孤儿。四条路子一起漏掉同一句诗。
//   ② 故事标题「阿里巴巴和四十大盗」改成「…与…」——改前老算法（HEAD vs 工作区、只抓 text:）
//      同样报 0 条，因为报题那句 s_<id>_0 从来不在它的口径里。
//
// 口径来自 tools/audio-keys.mjs（报题 s_*_0 / p_*_0、正文、讲解 x_*、演唱 r_* 全族），
// 「当年那句念的是什么」取每个 mp3 最后一次入库/重录的那个提交，而不是 HEAD——
// 只看 HEAD 等于假设每次改文字都顺手重录了，而这次审查恰恰是来抓这个假设的。
import fs from 'fs';
import path from 'path';
import {execFileSync} from 'child_process';
import {universeFrom, keyUniverse, VOICE_OF} from './audio-keys.mjs';
import {polyText} from './src.mjs';

const ROOT = path.join(import.meta.dirname, '..');
const SELF = path.join(import.meta.dirname, 'stale-audio.mjs');
const FILES = ['story', 'poem', 'rhyme', 'sound'];
const git = (...a) => execFileSync('git', a, {cwd: ROOT, encoding: 'utf8', maxBuffer: 1e8, stdio: ['ignore', 'pipe', 'ignore']});
function show(commit, rel){
  try{ return git('show', commit + ':' + rel); }catch(e){ return ''; }
}

// 每个音频键最后一次被 git 动过的提交 = 这条录音生成的时间（A 入库 / M 重录）
export function lastTouch(){
  const log = git('log', '--reverse', '--diff-filter=AM', '--name-only', '--format=C%H', '--', 'audio/');
  const out = new Map();
  let cur = '';
  for(const line of log.split('\n')){
    if(!line.trim()) continue;
    if(line[0] === 'C'){ cur = line.slice(1); continue; }
    const f = line.replace(/^audio\//, '');
    if(!/\.mp3$/.test(f)) continue;          // audio/README.md 之类不算录音
    out.set(f.replace(/\.mp3$/, ''), cur);
  }
  return out;
}

// 一份源码快照 → 该时的键口径。js/ 拆分之前内容整份躺在 index.html 里，
// 取不到 js/x.js 就拿 index.html 顶上（取数函数只认「const STORIES = [」这类声明）。
// lenient：早年还没有报题函数 / CALL_FILE 表，那一族扫不到就跳过，不影响比对其余族。
export function snapshot(commit){
  const S = {};
  FILES.forEach(f => S[f] = show(commit, 'js/' + f + '.js'));
  if(!S.story || !S.poem){
    const html = show(commit, 'index.html');
    if(html) FILES.forEach(f => { if(!S[f]) S[f] = html; });
  }
  try{
    const miss = [];
    return {uni: universeFrom(S, {lenient: true, reportMiss: m => miss.push(...m)}), miss};
  }catch(e){ return {uni: new Map(), miss: [], err: e.message.slice(0, 60)}; }
}

// 核心比对：cur = 现在屏幕上该念的字，touches = 每条录音的生成提交
export function staleReport({touches = lastTouch(), cur = keyUniverse()} = {}){
  const cache = new Map();
  const stale = [], unknown = [], nogood = [];
  let compared = 0, notext = 0;
  for(const [key, commit] of touches){
    const now = cur.get(key);
    if(!now) continue;                       // 文件还在但内容已经不拼这个键了 —— 那是孤儿，归 _audio-check 管
    if(!now.text){ notext++; continue; }     // 演唱 r_*／叫声 z_* 没有文案可对（演唱是有意留空的）
    if(!cache.has(commit)) cache.set(commit, snapshot(commit));
    const old = cache.get(commit);
    if(old.err){ nogood.push(key); continue; }
    const was = old.uni.get(key);
    if(!was){ unknown.push(key); continue; } // 那个年代扫不出这一族（没有报题函数），不算漂移
    compared++;
    if(was.text !== now.text) stale.push({key, fam: now.fam, was: was.text, now: now.text});
  }
  return {stale, unknown, nogood, compared, notext, touched: touches.size, universe: cur.size};
}

if(process.argv[1] && path.resolve(process.argv[1]) === SELF){
  const r = staleReport();
  const byFam = {};
  r.stale.forEach(x => byFam[x.fam] = (byFam[x.fam] || 0) + 1);
  console.log('在册录音 ' + r.touched + ' 条 · 口径 ' + r.universe + ' 键 · 有文案并比过 ' + r.compared +
    ' · 无文案（演唱/叫声）' + r.notext + ' · 当年扫不到 ' + r.unknown.length + ' · 快照报错 ' + r.nogood.length);
  console.log('文字改了、音频还是老录音：' + r.stale.length + ' 条' + (r.stale.length ? ' ' + JSON.stringify(byFam) : ''));
  r.stale.slice(0, 8).forEach(x => console.log('  ' + x.key + ' [' + x.fam + ']\n    录时：' + x.was.slice(0, 44) + '\n    现在：' + x.now.slice(0, 44)));
  if(r.unknown.length) console.log('  当年扫不到的键（那一族还没出生，不计漂移）：' + r.unknown.slice(0, 6).join(' '));

  if(process.argv.includes('--write')){
    const out = r.stale.filter(x => VOICE_OF[x.fam]).map(x => ({key: x.key, text: polyText(x.now), ...VOICE_OF[x.fam]}));
    fs.writeFileSync(path.join(ROOT, '_manifest.json'), JSON.stringify(out, null, 1), 'utf8');
    console.log('-> _manifest.json 写了 ' + out.length + ' 条（重录后再跑一次，应为 0 条）');
  }
  process.exit(0);
}
