// 用法：node tools/_say-log.mjs —— 自动把每个小游戏玩几轮（只点对的那个），录下语音引擎真正收到的句子
// 为什么不在源码里扫：话术大半是 '一共 '+n+' 条。' 这种拼串，静态正则看到的是碎片。
// 关心的是数字念出来对不对（一两三 / 一十二 这类），所以按运行时实际收到的文本查。
import fs from 'fs';
import path from 'path';
import {execFileSync} from 'child_process';
const ROOT = path.join(import.meta.dirname, '..');
const CHROME = (process.env.CHROME_BIN || (typeof process.getBuiltinModule === "function" ? ["C:/Program Files/Google/Chrome/Application/chrome.exe","C:/Program Files (x86)/Google/Chrome/Application/chrome.exe","/usr/bin/chromium-browser","/usr/bin/chromium","/usr/bin/google-chrome","/snap/bin/chromium","/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((p) => process.getBuiltinModule("fs").existsSync(p)) : "chrome") || "chrome");
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

const run = () => `<script>
var __say=[];
var _t=speakTts;
function rec(t){ try{ __say.push(String(ttsPoly(cnText(t)))); }catch(e){} return _t.call(null, t); }   // 记的必须是进引擎前那一份汉字文本（数字已转汉字、多音字已换同音字）
speakTts = rec;
speak = function(t){ rec(t); return {}; };
speakCn = function(t){ rec(t); };                 // 原来就是 speak(cnText(t))，这里直接记文本
speakThen = function(t,k,cb){ rec(t); if(cb) later(cb,10); return {}; };  // 有 mp3 的模块在真机念 mp3，这里只录文本
speakSeq = function(t){ rec(t); return {}; };    // 排队念的那串数字（数鱼「一条、两条」）也要录下来
var rows=[];
function sleep(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }   // 必须真的等：点完之后的数数、夸奖都是排在建时器里的，立刻切下个游戏会被 clearTimers 清掉
function clickRight(host,n){
  for(var i=0;i<n;i++){
    var ok=[].slice.call(host.querySelectorAll('[data-correct="1"],[data-correct="true"]'));
    var all=[].slice.call(host.querySelectorAll('button,[data-action]'));
    var b=ok.length?ok[i%ok.length]:all.filter(function(x){ return !/home|back|返回|换|清空|wipe/.test((x.textContent||'')+(x.dataset.action||'')); })[i%Math.max(1,all.length)];
    if(!b) break;
    try{ b.click(); }catch(e){}
  }
}
(async function(){
for(var gi=0;gi<GAME_IDS.length;gi++){
  var id=GAME_IDS[gi];
  try{ go('home'); }catch(e){}
  try{ enterGame(id); }catch(e){ rows.push({游戏:id, 备注:'进不去'}); continue; }
  var host=document.querySelector('#wrap-'+id) || document.getElementById('app');
  clickRight(host, 6);
  await sleep(6000);   // 数数一串 + 夸奖 + 下一题，够了
}
// 故事/诗词/儿歌/汉字：整段念一遍，看正文里的数字念成什么
var mods=['story','poem','rhyme','hanzi'];
for(var mi=0;mi<mods.length;mi++){
  try{ go(mods[mi]); }catch(e){}
  var chip=document.querySelector('#wrap-'+mods[mi]+' .today-chip');
  if(chip) chip.click();
  await sleep(6000);
}
var p=document.createElement('pre'); p.id='geo'; p.style.display='none';
p.textContent=JSON.stringify({句数:__say.length, 全部:__say},null,1);
document.body.appendChild(p);
})();
</script>`;

const file = path.join(ROOT, '_say.html');
fs.writeFileSync(file, html.replace('</body>', '<style>*{animation:none!important;transition:none!important}</style>' + run() + '\n</body>'), 'utf8');
const dom = execFileSync(CHROME, ['--headless=new','--disable-gpu','--no-sandbox','--allow-file-access-from-files',
  '--window-size=900,420','--force-device-scale-factor=1','--virtual-time-budget=170000','--dump-dom',
  'file:///'+file.replace(/\\/g,'/')], {maxBuffer:1e8, encoding:'utf8'});
const j = JSON.parse((dom.match(/<pre id="geo"[^>]*>(.*?)<\/pre>/s)||['','{}'])[1]);
const say = j.全部||[];
console.log('语音引擎共收到 ' + say.length + ' 句');
const uniq = [...new Set(say)];
const num = uniq.filter(t=>/[0-9]|两|一|二|三|四|五|六|七|八|九|十|百/.test(t));
console.log('--- 带数字的 ' + num.length + ' 句 ---');
num.forEach(t=>console.log('  ' + t));
const MEAS='个次天分秒行列块本张只条款页遍双对份碗朵辆车台级期回种样';
const bad = uniq.filter(t=>/两(?![边面侧个次天分秒行列块本张只条款页遍双对份碗朵辆车台级期回种样])/.test(t) || /[0-9]/.test(t));
console.log(bad.length ? '--- 可疑 ' + bad.length + ' 句 ---\n' + bad.map(t=>'  '+t).join('\n') : '没有阿拉伯数字漏网，也没有「两」用在非量词前');
fs.writeFileSync(path.join(ROOT,'_say.txt'), uniq.join('\n'), 'utf8');
