// 用法：node tools/_repeat-check.mjs —— 跟读打分的回归探针（不需要真麦克风）
// 做法：把 getUserMedia / AudioContext 换成桩，喂一段恒定音量，看四件事：
//   1) 诗词页有「跟我读」按钮，点了状态变「跟读中」；
//   2) 每句念完都出现「该你啦」，量完出现星级和一句评语；
//   3) 四句都走完后 Poem.at 到行数+1、Poem.done=true（没有卡在某一句）；
//   4) 录音轨道被 stop、AudioContext 被 close（孩子退出后麦克风不能还开着）。
// 只验流程和「有没有松麦克风」，不验发音——离线没有语音识别，星级只量节奏。
import fs from 'fs';
import path from 'path';
import {execFileSync} from 'child_process';

const ROOT = path.join(import.meta.dirname, '..');
const CHROME = (process.env.CHROME_BIN || ['/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser','/snap/bin/chromium'].find(p => fs.existsSync(p)) || 'google-chrome');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

const probe = `<script>
setTimeout(function(){
  var out={bar:[],stopped:false,closed:false};
  try{
    window.AudioContext=function(){ return {
      close:function(){ out.closed=true; },
      createMediaStreamSource:function(){ return {connect:function(){}}; },
      createAnalyser:function(){ return {fftSize:1024,getFloatTimeDomainData:function(b){ for(var i=0;i<b.length;i++) b[i]=0.28; }}; }
    }; };
    navigator.mediaDevices.getUserMedia=function(){ return Promise.resolve({getTracks:function(){return [{stop:function(){ out.stopped=true; }}];}}); };
    S.sound=false; S.repeatOn=false;
    // 家长中心没勾：诗词页不该出现「跟我读」
    go('poem'); openPoem('goose');
    out.hiddenOff = !document.querySelector('#wrap-poem [data-action="p-repeat"]');
    // 家长中心的勾选框：默认不勾，勾上后 S.repeatOn 立刻变 true（总开关）
    go('parent'); renderParent();
    var chk=document.getElementById('repeatChk');
    out.chkExists = !!chk; out.chkDefault = chk ? chk.checked : null;
    if(chk){ chk.checked=true; chk.dispatchEvent(new Event('change',{bubbles:true})); }
    out.chkAfter = S.repeatOn===true;
    // 勾上之后再进诗词页，按钮才在
    go('poem'); openPoem('goose');
    var btn=document.querySelector('#wrap-poem [data-action="p-repeat"]');
    out.btnOn = !!btn;
    btn.click();
    out.toggled=btn.textContent.trim()+'|repeat='+Poem.repeat;
    var last='';
    var iv=setInterval(function(){
      var bar=document.getElementById('repeatBar');
      var t=bar&&!bar.hidden?bar.textContent:'';
      if(t&&t!==last){ last=t; out.bar.push(t.slice(0,1)==='★'?'★':t); }
    },120);
    setTimeout(function(){
      clearInterval(iv);
      out.at=Poem.at; out.done=Poem.done;
      out.lines=POEMS.find(function(p){return p.id==='goose';}).lines.length;
      var p=document.createElement('pre'); p.id='geo'; p.textContent=JSON.stringify(out); document.body.appendChild(p);
    }, 40000);
  }catch(e){
    var q=document.createElement('pre'); q.id='geo'; q.textContent='THROW '+String(e&&e.stack||e); document.body.appendChild(q);
  }
}, 900);
</script>`;

const file = path.join(ROOT, '_repeat.html');
fs.writeFileSync(file, html.replace('</body>', probe + '\n</body>'), 'utf8');
let dom = '';
try{
  dom = execFileSync(CHROME, ['--headless=new','--disable-gpu','--no-sandbox','--allow-file-access-from-files',
    '--virtual-time-budget=45000','--dump-dom','file:///' + file.replace(/\\/g,'/')],
    {maxBuffer:1e8, encoding:'utf8'});
} finally {
  fs.unlinkSync(file);
}
const m = [...dom.matchAll(/<pre id="geo">([\s\S]*?)<\/pre>/g)].pop();
let j;
try{ j = JSON.parse(m ? m[1] : ''); }catch(e){ j = null; }
if(!j){ console.log('探针没有输出'); process.exit(1); }

const prompts = (j.bar || []).filter(x => x === '该你啦，大声读这一句').length;
const scores = (j.bar || []).filter(x => x === '★').length;
const ok = [
  ['默认关时诗词页没有「跟我读」', j.hiddenOff === true],
  ['家长中心有勾选框、默认不勾', j.chkExists === true && j.chkDefault === false],
  ['勾上后总开关变开', j.chkAfter === true],
  ['勾上后按钮出现、点了变跟读中', j.btnOn === true && /跟读中\|repeat=true/.test(j.toggled || '')],
  ['每句都等孩子（' + prompts + '/' + j.lines + '）', prompts === j.lines],
  ['每句都量完给星（' + scores + '/' + j.lines + '）', scores === j.lines],
  ['四句走完不卡住（at=' + j.at + '）', j.at === j.lines + 1 && j.done === true],
  ['退出时松麦克风', j.stopped === true && j.closed === true],
];
ok.forEach(([name, pass]) => console.log((pass ? 'PASS ' : 'FAIL ') + name));
process.exit(ok.every(x => x[1]) ? 0 : 1);
