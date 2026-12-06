// 用法：node tools/_quiz-shot.mjs storyId[,storyId...] —— 用产品自己的 showQuiz() 渲染答题选项，拼成一张图验收
import fs from 'fs';
import path from 'path';
import {execFileSync} from 'child_process';
const ROOT = path.join(import.meta.dirname, '..');
const CHROME = (process.env.CHROME_BIN || (typeof process.getBuiltinModule === "function" ? ["C:/Program Files/Google/Chrome/Application/chrome.exe","C:/Program Files (x86)/Google/Chrome/Application/chrome.exe","/usr/bin/chromium-browser","/usr/bin/chromium","/usr/bin/google-chrome","/snap/bin/chromium","/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((p) => process.getBuiltinModule("fs").existsSync(p)) : "chrome") || "chrome");
const ids = (process.argv[2] || 'pigs,nightlight').split(',');
const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

const js = `
const out = [];
try{
  go('story');
  const wrap = $('#wrap-story');
  ids_probe.forEach(id=>{
    const st = STORIES.filter(s=>s.id===id)[0];
    if(!st){ out.push('找不到故事 '+id); return; }
    ['quiz','quiz2'].forEach(q=>{
      const qq = st[q];
      if(!qq) return;
      showQuiz(wrap, qq, ()=>{});
      out.push('<h3>'+st.title+' · '+qq.prompt+'</h3>'+wrap.innerHTML);
    });
  });
}catch(e){ out.push('探针异常 '+e.message); }
const box = document.createElement('div'); box.id='geo'; box.innerHTML = out.join('');
document.body.appendChild(box);
`;

const file = path.join(ROOT, '_quiz.tmp.html');
fs.writeFileSync(file, src
  .replace('</body>', '<script>var ids_probe = ' + JSON.stringify(ids) + ';<\/script>\n<script>' + js + '<\/script>\n</body>'), 'utf8');
const dom = execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--allow-file-access-from-files',
  '--virtual-time-budget=6000', '--window-size=1200,900', '--dump-dom', 'file:///' + file.replace(/\\/g, '/')], {maxBuffer: 1e8}).toString();
const m = dom.match(/<div id="geo"[^>]*>([\s\S]*?)<\/div>\s*<\/body>/) || dom.match(/<div id="geo"[^>]*>([\s\S]*)$/);
if(!m){ console.log('UNKNOWN：没抓到 DOM'); process.exit(1); }
const css = fs.readFileSync(path.join(ROOT, 'css/app.css'), 'utf8');
fs.writeFileSync(path.join(ROOT, '_quiz.html'),
  '<!doctype html><meta charset="utf-8"><style>' + css +
  'body{background:#FFF8F0;margin:0;padding:12px}.opt-grid{grid-template-columns:repeat(3,150px)!important}' +
  '.shot{border:2px solid #E8DCC8;border-radius:14px;padding:10px;margin:0 0 12px;background:#fff}' +
  'h3{font:700 15px system-ui;color:#4A3B32;margin:0 0 6px}</style>' +
  '<div class="shot">' + m[1] + '</div>', 'utf8');
const n = (m[1].match(/<h3>/g) || []).length;
execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--allow-file-access-from-files',
  '--virtual-time-budget=4000', '--window-size=560,' + (n * 270 + 60), '--screenshot=' + path.join(ROOT, '_quiz.png'),
  'file:///' + path.join(ROOT, '_quiz.html').replace(/\\/g, '/')], {maxBuffer: 1e8});
fs.unlinkSync(file);
console.log('抓到 ' + n + ' 道题的选项 DOM -> _quiz.png');
