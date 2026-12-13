// 用法：node tools/_audio-check.mjs —— 内容里每个该有预录音频的语音键，磁盘上有没有对应 mp3
// （缺了不会报错，会静默退回系统 TTS —— 混在一堆真人音里就是“有的内容声音不一样”的来源）
//
// 判据口径写在 tools/audio-keys.mjs（全站唯一的键口径）。这个脚本干两件事：
//   ① 浏览器侧：起一次页面，用运行时真数据（POEMS/STORIES/RHYMES）推出「该有音频的键」全集；
//   ② node 侧：拿 audio-keys.mjs 独立再推一遍，和浏览器侧、和磁盘目录三方对账。
// 两条推导路子完全不同（一个跑真页面、一个正则读源码），哪一边抄漏一族都会当场露出来。
// 改前只有①，而且①漏登记了 s_<id>_0（64 条故事报题），于是：64 条在用的录音被报成孤儿，
// 「孤儿」这项判据就被整条摘掉不盖章了（见 tools/_selfcheck.mjs 的 audio-files 项）。
import fs from 'fs';
import path from 'path';
import {execFileSync} from 'child_process';
import {keyUniverse, keySites, reconcile, calls, callSeconds, diskKeys} from './audio-keys.mjs';
const ROOT = path.join(import.meta.dirname, '..');
const AU = path.join(ROOT, 'audio');
const CHROME_BIN = (process.env.CHROME_BIN || (typeof process.getBuiltinModule === "function" ? ["C:/Program Files/Google/Chrome/Application/chrome.exe","C:/Program Files (x86)/Google/Chrome/Application/chrome.exe","/usr/bin/chromium-browser","/usr/bin/chromium","/usr/bin/google-chrome","/snap/bin/chromium","/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((p) => process.getBuiltinModule("fs").existsSync(p)) : "chrome") || "chrome");
// 探针这侧要按「带后缀的文件名」判存在（mp3 / ogg 两套后缀都有），node 那侧的键集合走
// tools/audio-keys.mjs 的 diskKeys()。此前这里只 filter .mp3，
// 第四十八批那 55 条真人演唱 .ogg 既不会被算成「在用」也不会被算成孤儿——整批内容对门隐形，
// 正是这一门当初要抓的那类错（探针和口径各抄一份，一边漂了另一边不知道）。
const AUDIO_FILE = /\.(mp3|ogg)$/;
const have = fs.readdirSync(AU).filter(f => AUDIO_FILE.test(f));
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
// 口径先推一遍：CALL_FILE 是 js/sound.js 闭包里的局部表（页面全局取不到），
// 所以把 z_ 一族从 node 侧注入探针，浏览器侧照样能参与「谁在用这个文件」的对账
const uni = keyUniverse();
const callKeys = [...uni.entries()].filter(([, v]) => v.fam === 'call').map(([k]) => k);

const probe = `<script>
var HAVE = new Set(${JSON.stringify(have)});
var CALLK = ${JSON.stringify(callKeys)};
window.__err=[]; window.addEventListener('error',function(e){ __err.push(String(e.message||e.error)); });
setTimeout(function(){ try{
  var miss={诗句:[],讲解:[],故事页:[],故事报题:[],演唱:[],演唱实录:[]}, used=new Set();
  POEMS.forEach(function(p){
    // 报题那句（进诗页先念「咏鹅，唐，骆宾王」）走 p_<id>_0，见 js/poem.js:1104
    used.add('p_'+p.id+'_0'); if(!HAVE.has('p_'+p.id+'_0.mp3')) miss['故事报题'].push('p_'+p.id+'_0');
    p.lines.forEach(function(_,i){ var k='p_'+p.id+'_'+(i+1); used.add(k); if(!HAVE.has(k+'.mp3')) miss.诗句.push(k); });
    if(POEM_TALK[p.id]){ used.add('x_'+p.id); if(!HAVE.has('x_'+p.id+'.mp3')) miss.讲解.push('x_'+p.id); }
  });
  STORIES.forEach(function(st){
    // 故事报题 s_<id>_0：js/story.js:1131 播的就是它。改前这里整个漏了，64 条判据凭空消失
    used.add('s_'+st.id+'_0'); if(!HAVE.has('s_'+st.id+'_0.mp3')) miss.故事报题.push('s_'+st.id+'_0');
    st.pages.forEach(function(_,i){ var k='s_'+st.id+'_'+(i+1); used.add(k); if(!HAVE.has(k+'.mp3')) miss.故事页.push(k); });
  });
  RHYMES.forEach(function(r){ used.add('r_'+r.id); if(!HAVE.has('r_'+r.id+'.mp3')) miss.演唱.push('r_'+r.id); });
  // 真人演唱那批（第四十八批）：键是 'audio/v_'+id+'.ogg'，由 js/rhyme.js 的 songFile() 现拼。
  // 这一族是「文件真在包里」的，缺一条就是缺一条，不许像 r_ 那族一样当有意留空放过
  var RECS = (typeof REC_SONGS!=='undefined' && Array.isArray(REC_SONGS)) ? REC_SONGS : [];
  RECS.forEach(function(r){ var k='v_'+r.id; used.add(k); if(!HAVE.has(k+'.ogg')) miss['演唱实录'].push(k); });
  // 真动物叫声按 js/sound.js 的 CALL_FILE 点名（node 侧读表注入），不再 /^z_/ 一刀切放行：
  // 一刀切等于「任何 z_ 开头的文件都算在用」，塞一个没人念的 z_dinosaur.mp3 也查不出来
  CALLK.forEach(function(k){ used.add(k); });
  // PD（每句音频真实毫秒）覆盖：报题 + 每一句都要有一个数，缺了 dur() 退 0、接力改走估算
  var pd={无:0, 短:0, 零:0, 例:[]};
  POEMS.forEach(function(p){ var a=PD[p.id];
    if(!a){ pd.无++; return; }
    if(a.length < p.lines.length+1) pd.短++;
    a.forEach(function(v){ if(!v) pd.零++; });
    if(!a || a.length < p.lines.length+1 || a.some(function(v){return !v;})){ if(pd.例.length<6) pd.例.push(p.id+':'+(a?a.length:'-')); }
  });
  var need=[...used].sort();
  // 去后缀不能用 /\.mp3$/ —— 探针这段是模板字符串，反斜杠会被吃掉；lastIndexOf('.') 没有这个坑，
  // 也顺带把第四十八批的 .ogg 算进孤儿口径（只看着 mp3 的话，塞进 audio/ 的 ogg 永远查不出来）
  function stemx(f){ var i=f.lastIndexOf('.'); return i>0?f.slice(0,i):f; }
  var orphan=HAVE.size?[...new Set([...HAVE].map(stemx))].filter(function(k){return !used.has(k);}).sort():[];
  var p=document.createElement('pre'); p.id='geo';
  p.textContent=JSON.stringify({
    规模:{诗:POEMS.length, 词:POEMS.filter(function(x){return x.kind==='ci';}).length, 讲解:Object.keys(POEM_TALK).length,
      故事:STORIES.length, 儿歌:RHYMES.length, 真叫声:CALLK.length, 真人演唱:RECS.length,
      磁盘mp3:[...HAVE].filter(function(f){return f.slice(-4)==='.mp3'}).length,
      磁盘ogg:[...HAVE].filter(function(f){return f.slice(-4)==='.ogg'}).length},
    缺:{诗句:miss.诗句.length, 讲解:miss.讲解.length, 故事页:miss.故事页.length, 故事报题:miss.故事报题.length,
      演唱:miss.演唱.length, 演唱实录:miss['演唱实录'].length},
    缺句例:miss.诗句.slice(0,10), 缺讲解例:miss.讲解.slice(0,10), 缺故事例:miss.故事页.slice(0,10), 缺报题例:miss.故事报题.slice(0,10),
    缺实录例:miss['演唱实录'].slice(0,10),
    PD:pd, 浏览器键数:need.length, 需要键:need, 孤儿数:orphan.length, 孤儿例:orphan.slice(0,12), 孤儿键:orphan,
    报错:window.__err},null,1);
  document.body.appendChild(p);
}catch(e){ var q=document.createElement('pre'); q.id='geo'; q.textContent='THROW '+String(e&&e.stack||e); document.body.appendChild(q); }
}, 500);
</script>`;

const file = path.join(ROOT, '_au.html');
fs.writeFileSync(file, html.replace('</body>', probe + '\n</body>'), 'utf8');
let dom = '';
try{
  dom = execFileSync(CHROME_BIN, ['--headless=new','--disable-gpu','--no-sandbox','--allow-file-access-from-files',
    '--window-size=500,900','--virtual-time-budget=3000','--dump-dom','file:///'+file.replace(/\\/g,'/')], {maxBuffer:1e8, encoding:'utf8'});
}finally{ fs.unlinkSync(file); }
const raw = (dom.match(/<pre id="geo">(.*?)<\/pre>/s) || ['',''])[1]
  .replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&#39;/g,"'").replace(/&amp;/g,'&');
let out;
try{ out = JSON.parse(raw); }catch(e){ out = null; }

if(!out || out.THROW || !Array.isArray(out.需要键)){
  fs.writeFileSync(path.join(ROOT,'_au.txt'), raw || 'NO OUTPUT', 'utf8');
  console.log('探针异常：浏览器没吐出对账数据（' + (raw || 'NO OUTPUT').slice(0, 160) + '）');
  process.exit(1);
}

// ---- node 侧独立推导 + 三方对账（uni 已在前面推出，用于给探针注入 z_ 一族）----
const browser = new Set(out.需要键);
const disk = diskKeys(AU);
const rc = reconcile({browser, disk, uni});
const callNoFile = calls().filter(n => !disk.has('z_' + n));
const callNoSec = calls().filter(n => !callSeconds().includes(n));

const res = {
  规模: {...out.规模, 口径键数:uni.size, 页面键数:out.浏览器键数, 拼键点:keySites().length},
  缺: {...out.缺, 报题缺文件:rc.missing.filter(k => /_0$/.test(k)).length},
  缺例:{...Object.fromEntries(Object.entries(out).filter(([k])=>/^缺.*例$/.test(k))), 缺文件例:rc.missing.slice(0,10)},
  PD: out.PD,
  双路差异数: rc.nodeOnly.length + rc.browserOnly.length,
  双路差异例: rc.nodeOnly.slice(0,6).map(k=>'口径独有:'+k).concat(rc.browserOnly.slice(0,6).map(k=>'页面独有:'+k)),
  未建模拼键: rc.unmodeled, 空转族: rc.deadFam,
  孤儿数: rc.orphan.length, 孤儿例: rc.orphan.slice(0,12),
  真叫声缺文件: callNoFile.length, 叫声缺时长: callNoSec.length,
  报错: out.报错
};
fs.writeFileSync(path.join(ROOT,'_au.txt'), JSON.stringify(res, null, 1), 'utf8');
console.log(JSON.stringify(res, null, 1));
process.exit(0);
