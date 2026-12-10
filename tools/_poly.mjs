// 用法：node tools/_poly.mjs            —— 统计念白文本里多音字出现的上下文（决定该写哪些规则）
//       node tools/_poly.mjs rules      —— 把 ttsText() 会改的句子全列出来，逐条核对有没有改错
// 只扫源码里的中文串：故事正文、诗词、儿歌、讲解、游戏话术都在 js/*.js 里，比运行时抓全（拼接的话术
// 靠 _say-log.mjs 另查），这里要的是「同一个字在不同词里到底念什么」的分布。
import fs from 'fs';
import path from 'path';
import {execFileSync} from 'child_process';
const ROOT = path.join(import.meta.dirname, '..');
const files = fs.readdirSync(path.join(ROOT, 'js')).filter(f => f.endsWith('.js'));
const CHROME = (process.env.CHROME_BIN || (typeof process.getBuiltinModule === "function" ? ["C:/Program Files/Google/Chrome/Application/chrome.exe","C:/Program Files (x86)/Google/Chrome/Application/chrome.exe","/usr/bin/chromium-browser","/usr/bin/chromium","/usr/bin/google-chrome","/snap/bin/chromium","/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((p) => process.getBuiltinModule("fs").existsSync(p)) : "chrome") || "chrome");

// 2026-12-07 按 TTS_POLY 同音字表重录过的成品录音。登记在这里的 key，mp3 已经念的是替换后的文本；
// 判据只数「文本会被改写、但不在登记里」的 mp3，所以这里不是放水，而是记录已完成的返工。
const FIXED_FILE = path.join(ROOT, 'tools', 'poly-fixed.json');
let FIXED = new Set();
try{ FIXED = new Set(JSON.parse(fs.readFileSync(FIXED_FILE, 'utf8')).keys); }catch(e){}

let texts = [];
for (const f of files) {
  const src = fs.readFileSync(path.join(ROOT, 'js', f), 'utf8');
  for (const m of src.matchAll(/'((?:[^'\\\n]|\\.)*)'/g)) {
    const s = m[1].replace(/\\'/g, "'");
    if (/[一-龥]/.test(s)) texts.push(s);
  }
}
texts = [...new Set(texts)];

// 候选：App 文本里出现过、且有两个常用读音的字
const CAND = (process.argv[3]||'数长乐着还种干好行重少只地得曲空佛似朝难累散藏系结中相背便翘为与和供觉应场量染分');
const ctx = {};
for (const t of texts) {
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (CAND.indexOf(c) < 0) continue;
    (ctx[c] = ctx[c] || new Map()).set(t.slice(Math.max(0, i - 2), i + 3), (ctx[c].get(t.slice(Math.max(0, i - 2), i + 3)) || 0) + 1);
  }
}

function loadPoly(){
  const src = fs.readFileSync(path.join(ROOT, 'js', 'sound.js'), 'utf8');
  const tbl = src.match(/const TTS_POLY = \[[\s\S]*?\n\];/);
  const fn = src.match(/function ttsPoly\(t\)\{[\s\S]*?\n\}/);
  if (!tbl || !fn) { console.log('sound.js 里找不到 TTS_POLY'); process.exit(1); }
  return new Function(tbl[0] + ';' + fn[0] + '; return ttsPoly;')();
}
const poly = loadPoly();

// STORIES/POEMS 是页面里的全局量，只能在浏览器里枚举；node 侧直接 require 会撞上 sceneSVG。
// 这里返回的就是真正会去读 audio/<key>.mp3 的念白键，和页面运行时的取键方式一字不差。
function enumerateKeys(){
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const inject = `<script>
  var keys=[];
  for(var si=0;si<STORIES.length;si++){ var st=STORIES[si];
    keys.push(['s_'+st.id+'_0','故事，'+st.title+'。']);
    for(var pi=0;pi<st.pages.length;pi++) keys.push(['s_'+st.id+'_'+(pi+1), st.pages[pi].text]);
  }
  for(var qi=0;qi<POEMS.length;qi++){ var p=POEMS[qi];
    keys.push(['p_'+p.id+'_0', poemIntro(p)]);
    for(var li=0;li<p.lines.length;li++) keys.push(['p_'+p.id+'_'+(li+1), p.lines[li]]);
    var tk=(typeof POEM_TALK!=='undefined'&&POEM_TALK[p.id])||null;
    if(tk) keys.push(['x_'+p.id, tk[0]+' '+tk[1]]);
  }
  var pre=document.createElement('pre'); pre.id='geo'; pre.style.display='none';
  pre.textContent=JSON.stringify(keys); document.body.appendChild(pre);
  </script>`;
  const f = path.join(ROOT, '_poly_keys.html');
  try{
    fs.writeFileSync(f, html.replace('</body>', inject + '\n</body>'), 'utf8');
    const dom = execFileSync(CHROME, ['--headless=new','--disable-gpu','--no-sandbox','--allow-file-access-from-files',
      '--window-size=900,420','--virtual-time-budget=12000','--dump-dom', 'file:///'+f.replace(/\\/g,'/')],
      {maxBuffer:1e8, encoding:'utf8'});
    const keys = JSON.parse(dom.match(/<pre id="geo"[^>]*>(.*?)<\/pre>/s)[1]);
    // call 族（z_<name>.mp3，CALL_FILE 点名的真实叫声录音）也去 audio/ 取文件，但里面没有念白
    // 文本——真实录音不走 TTS，文本恒空、永远不命中纠音表。枚举进来只为对账完整：audio/ 里
    // 在用的录音族全都点名到；谁误把 z_ 键登记进 poly-fixed.json，「已不再命中纠音表」立刻抓出来。
    // CALL_FILE 在 sound.js 的闭包里页面拿不到，node 侧照 tools/audio-keys.mjs 的读法取
    const sndSrc = fs.readFileSync(path.join(ROOT, 'js', 'sound.js'), 'utf8');
    const cm = (sndSrc.match(/const CALL_FILE = \{([^}]*)\}/) || [])[1];
    if (cm) for (const m of cm.matchAll(/([a-zA-Z0-9_]+)\s*:/g)) keys.push(['z_' + m[1], '']);
    return keys;
  } finally {
    try{ fs.unlinkSync(f); }catch(e){}
  }
}

if (process.argv[2] === 'keys') {
  const keys = enumerateKeys();
  let miss = 0, hit = [];
  for (const [k, t] of keys) {
    if (!fs.existsSync(path.join(ROOT, 'audio', k + '.mp3'))) { miss++; continue; }
    const r = poly(t);
    if (r !== t) hit.push([k, t, r]);
  }
  console.log('枚举 ' + keys.length + ' 个念白键，audio/ 里缺文件 ' + miss + ' 个');
  console.log('命中纠音表（送引擎的句子会被改写）' + hit.length + ' 条：');
  hit.forEach(([k, t, r]) => console.log('  ' + k + '.mp3  ' + t + '  ⇒  ' + r + (FIXED.has(k) ? '  [已重录]' : '')));
  process.exit(0);
}

// rules 模式：列出所有被改动的句子，逐条核对
// mp3 模式：枚举真实念白键，扣掉已重录登记，只报还没重录的成品录音
// ctx 模式（默认）：统计多音字在念白里的上下文，用来决定该写哪些规则
if (!process.argv[2] || process.argv[2] === 'ctx') {
  console.log('念白文本 ' + texts.length + ' 条');
  for (const c of CAND) {
    const m = ctx[c];
    if (!m) continue;
    const total = [...m.values()].reduce((a, b) => a + b, 0);
    console.log('\n【' + c + '】' + total + ' 次，' + m.size + ' 种上下文');
    [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12)
      .forEach(([k, n]) => console.log('   ' + k + ' ×' + n));
  }
  process.exit(0);
}

if (process.argv[2] === 'mp3') {
  const keys = enumerateKeys();
  const have = new Set(fs.readdirSync(path.join(ROOT, 'audio')));
  const fixedHits = [], pending = [];
  let missingFixed = 0, staleFixed = 0;
  for (const [k, t] of keys) {
    if (!have.has(k + '.mp3')) continue;
    const r = poly(t);
    const changed = r !== t;
    if (FIXED.has(k)) {
      if (changed) fixedHits.push(k); else staleFixed++;
    } else if (changed) {
      pending.push(k + '  ' + t + '  ⇒  ' + r);
    }
  }
  for (const k of FIXED) if (!have.has(k + '.mp3')) missingFixed++;
  console.log('成品录音里多音字待重录：' + pending.length + ' 条（已按纠音表重录 ' + fixedHits.length + ' 条，登记 ' + FIXED.size + ' 条）');
  pending.forEach(h => console.log('  ' + h));
  if (missingFixed) console.log('  登记里有 ' + missingFixed + ' 条找不到 mp3（删了文件就应同步删登记）');
  if (staleFixed) console.log('  登记里有 ' + staleFixed + ' 条已不再命中纠音表（规则改了就应清理）');
  process.exit(0);
}

const changed = texts.map(t => poly(t)).filter((r, i) => r !== texts[i]);
console.log('源码念白 ' + texts.length + ' 条，会改动 ' + new Set(changed).size + ' 条');
const seen = new Set();
texts.forEach(t => {
  const r = poly(t);
  if (r === t || seen.has(r)) return;
  seen.add(r);
  console.log('  ' + t + '\n     ⇒ ' + r);
});
