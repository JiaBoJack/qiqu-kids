// 用法：node tools/_poly.mjs            —— 统计念白文本里多音字出现的上下文（决定该写哪些规则）
//       node tools/_poly.mjs rules      —— 把 ttsText() 会改的句子全列出来，逐条核对有没有改错
// 只扫源码里的中文串：故事正文、诗词、儿歌、讲解、游戏话术都在 js/*.js 里，比运行时抓全（拼接的话术
// 靠 _say-log.mjs 另查），这里要的是「同一个字在不同词里到底念什么」的分布。
import fs from 'fs';
import path from 'path';
import {execFileSync} from 'child_process';
const ROOT = path.join(import.meta.dirname, '..');
const files = fs.readdirSync(path.join(ROOT, 'js')).filter(f => f.endsWith('.js'));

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

if (process.argv[2] === 'keys') {
  // STORIES/POEMS 是页面里的全局量，只能在浏览器里枚举；node 侧直接 require 会撞上 sceneSVG
  const CHROME = (process.env.CHROME_BIN || (typeof process.getBuiltinModule === "function" ? ["C:/Program Files/Google/Chrome/Application/chrome.exe","C:/Program Files (x86)/Google/Chrome/Application/chrome.exe","/usr/bin/chromium-browser","/usr/bin/chromium","/usr/bin/google-chrome","/snap/bin/chromium","/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((p) => process.getBuiltinModule("fs").existsSync(p)) : "chrome") || "chrome");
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
  fs.writeFileSync(f, html.replace('</body>', inject + '\n</body>'), 'utf8');
  const dom = execFileSync(CHROME, ['--headless=new','--disable-gpu','--no-sandbox','--allow-file-access-from-files',
    '--window-size=900,420','--virtual-time-budget=12000','--dump-dom', 'file:///'+f.replace(/\\/g,'/')],
    {maxBuffer:1e8, encoding:'utf8'});
  const keys = JSON.parse(dom.match(/<pre id="geo"[^>]*>(.*?)<\/pre>/s)[1]);
  let miss = 0, hit = [];
  for (const [k, t] of keys) {
    if (!fs.existsSync(path.join(ROOT, 'audio', k + '.mp3'))) { miss++; continue; }
    const r = poly(t);
    if (r !== t) hit.push(k + '.mp3  ' + t + '  ⇒  ' + r);
  }
  console.log('枚举 ' + keys.length + ' 个念白键，audio/ 里缺文件 ' + miss + ' 个');
  console.log('命中纠音表（= 成品录音可疑）' + hit.length + ' 条：');
  hit.forEach(h => console.log('  ' + h));
  process.exit(0);
}

// rules 模式：列出所有被改动的句子，逐条核对
// mp3 模式：扫 audio/README.md 的清单（成品录音的原文），看哪些已录好的文件里也有这些坑
// ctx 模式（默认）：统计多音字在念白里出现的上下文，用来决定该写哪些规则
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
  const md = fs.readFileSync(path.join(ROOT, 'audio', 'README.md'), 'utf8');
  const hits = [];
  for (const m of md.matchAll(/^- `([a-z0-9_]+)\.mp3` — (.+)$/gm)) {
    const k = m[1], t = m[2].trim();
    const r = poly(t);
    if (r !== t) hits.push(k + '  ' + t + '  ⇒  ' + r);
  }
  console.log('成品录音清单里命中纠音表的：' + hits.length + ' 条');
  hits.forEach(h => console.log('  ' + h));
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

