// 用法：node tools/_rest-parent.mjs —— 家长中心进出与休息屏的时长行为
// A 到点后从家长中心退出 → 自动延 5 分钟，不立刻锁
// B 未到点退出 → 不动 extraMin
// C 家长把限额调到比已用还小 → 退出后仍从现在起有 5 分钟
// D 休息屏 → 家长中心 → 退出 → 同样延 5 分钟
// E 「返回乐园」按钮与左上角返回同路
// F 「立即休息」仍然当场锁
import fs from 'fs';
import path from 'path';
import {execFileSync} from 'child_process';
const ROOT = path.join(import.meta.dirname, '..');
const CHROME = (process.env.CHROME_BIN || (typeof process.getBuiltinModule === "function" ? ["C:/Program Files/Google/Chrome/Application/chrome.exe","C:/Program Files (x86)/Google/Chrome/Application/chrome.exe","/usr/bin/chromium-browser","/usr/bin/chromium","/usr/bin/google-chrome","/snap/bin/chromium","/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((p) => process.getBuiltinModule("fs").existsSync(p)) : "chrome") || "chrome");
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

const body = `<script>
window.__err=[];
window.addEventListener('error',function(e){ __err.push(String(e.message||e.error)); });
window.__probe = async function(){
  const out=[];
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const shown=()=>$('#rest').classList.contains('show');
  function reset(limit, sec){
    hideRest(); S.limitMin=limit; S.extraMin=0; S.today=freshToday(); S.today.seconds=sec;
    go('home');
  }
  S.sound=false;
  window.openGate=function(cb){ cb&&cb(); };
  await sleep(50);

  // A 到点后，从家长中心用左上角返回退出
  reset(15, 900);
  go('parent');
  $('#backBtn').click();
  out.push('A 到点退出  屏='+current+' extra='+S.extraMin+' 休息='+shown()+' 提示='+$('#toast').textContent);
  await sleep(1200);
  out.push('A +1.2s  休息='+shown()+' 秒='+S.today.seconds+' 限额='+(S.limitMin+S.extraMin));

  // B 没到点退出，不加时间
  reset(15, 300);
  go('parent');
  $('#backBtn').click();
  out.push('B 未到点退出  extra='+S.extraMin+' 休息='+shown());

  // C 家长把限额调到 5 分钟，已用 20 分钟：退出后仍给满 5 分钟
  reset(5, 1200);
  go('parent');
  $('#backBtn').click();
  out.push('C 限额调小后退出  extra='+S.extraMin+' 限额='+(S.limitMin+S.extraMin)+' 休息='+shown());
  await sleep(1200);
  out.push('C +1.2s  休息='+shown()+' 秒='+S.today.seconds);

  // D 休息屏 → 家长中心 → 返回
  reset(15, 900);
  showRest();
  $('#restParent').click();
  out.push('D 进家长中心  屏='+current+' 休息='+shown());
  $('#backBtn').click();
  out.push('D 退出  extra='+S.extraMin+' 休息='+shown());
  await sleep(1200);
  out.push('D +1.2s  休息='+shown()+' 秒='+S.today.seconds);

  // E 家长中心里的「返回乐园」按钮
  reset(15, 900);
  go('parent');
  document.querySelector('#wrap-parent [data-action="back-home"]').click();
  out.push('E 返回乐园按钮  屏='+current+' extra='+S.extraMin+' 休息='+shown());

  // F 「立即休息」照旧当场锁
  reset(15, 300);
  go('parent');
  document.querySelector('#wrap-parent [data-action="rest-now"]').click();
  out.push('F 立即休息  屏='+current+' extra='+S.extraMin+' 休息='+shown());

  const pre=document.createElement('pre'); pre.id='geo'; pre.style.display='none';
  pre.textContent=JSON.stringify({结果:out, 报错:window.__err});
  document.body.appendChild(pre);
};
setTimeout(window.__probe, 300);
</script>`;

const f = path.join(ROOT, '_rest-parent.html');
fs.writeFileSync(f, html.replace('</body>', body + '\n</body>'), 'utf8');
let dom = '';
try{
  dom = execFileSync(CHROME, ['--headless=new','--disable-gpu','--no-sandbox','--allow-file-access-from-files',
    '--window-size=900,420','--virtual-time-budget=20000','--dump-dom','file://'+f], {maxBuffer:1e8, encoding:'utf8', stdio:['ignore','pipe','ignore']});
}finally{
  fs.unlinkSync(f);
}
const m = dom.match(/<pre id="geo"[^>]*>(.*?)<\/pre>/s);
if(!m){ console.log('【无输出】'); process.exit(1); }
const j = JSON.parse(m[1].replace(/&quot;/g,'"').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>'));
j.结果.forEach(x=>console.log(x));
if(j.报错.length) console.log('报错：'+j.报错.join(' / '));
