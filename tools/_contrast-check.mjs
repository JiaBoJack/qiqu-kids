/* 文字对比度体检（WCAG AA）
   判据：普通文字 字色/底色 ≥4.5:1；大字号（≥24px，或 ≥18.66px 且 ≥700 粗）≥3:1。
   范围：11 个内容屏 + 20 个游戏的出题界面 + 4 个动手屏（音乐/记忆/喂一喂/拼一拼），
         每个界面跑两遍——「全买齐」和「只有默认」，因为小铺锁态的浅字只在不拥有时出现。
   底色怎么算：往上找祖先的 background-color 逐层压实；遇到 background-image 渐变就取它的
         不透明色标当候选、按最不利的那个算（半透明的花纹点层跳过不算）。SVG 里的 <text>
         取同组第一个 rect/circle/ellipse 的 fill 当底色（汉字、拼音就是这么画的）。
   两个已知的量不到的地方，别当成「全绿就是没问题」：
     1) ::before/::after 里的文字（如 .order-item.done 的 ✓）不在这套 DOM 遍历里；
     2) 图形/图标只看 3:1 那条（1.4.11），本脚本只管文字，图标由 accentFg() 和目检兜。
   退出码：0 = 没有不合格项；1 = 有，并逐条打印（这条在 CI 里是强制门）。
   调试：QC_DEBUG=1 会列出因渐变底色而跳过的元素。
   用法：node tools/_contrast-check.mjs */
import fs from 'fs'; import path from 'path'; import {execFileSync} from 'child_process';
const ROOT=path.join(import.meta.dirname,'..');
const CHROME=(process.env.CHROME_BIN||['/usr/bin/chromium-browser','/usr/bin/chromium','/usr/bin/google-chrome'].find(p=>fs.existsSync(p))||'chrome');
const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');

const SCREENS=['home','animals','shop','stickers','parent','story','poem','hanzi','music','memory','feed'];
const GAMES=['animals','colors','counting','shapes','pattern','compare','sort','math','shadow','mix','order','listen','feed','puzzle','music','memory','story','poem','rhyme','hanzi'];

const probe=own=>`
S.sound=false;
S=Object.assign(defaults(),{stars:99999,theme:'cream',name:'柠檬',sound:false,
  themes:${own?'THEMES.map(x=>x.id)':"['cream']"},
  frames:${own?"FRAMES.map(x=>x.id)":"['none']"},
  decors:${own?"DECORS.map(x=>x.id)":"['none']"},
  patterns:${own?"PATTERNS.map(x=>x.id)":"['none']"},
  stickers:${own?"STICKERS.map(x=>x.id).slice(0,6)":"['cat']"}});
applyTheme();
S.age='big'; S.skill={}; ${GAMES.map(id=>'S.skill["'+id+'"]=.95;').join(' ')}
function parse(c){
  var m=/rgba?\\(([-\\d.]+),\\s*([-\\d.]+),\\s*([-\\d.]+)(?:,\\s*([\\d.]+))?\\)/.exec(c);
  if(m) return {r:+m[1],g:+m[2],b:+m[3],a:m[4]===undefined?1:+m[4]};
  var h=/^#([0-9a-f]{6})$/i.exec((c||'').trim());
  if(h) return {r:parseInt(h[1].substr(0,2),16),g:parseInt(h[1].substr(2,2),16),b:parseInt(h[1].substr(4,2),16),a:1};
  return null;
}
function layers(bi){
  var arr=[],d=0,cur='';
  for(var i=0;i<bi.length;i++){ var ch=bi[i];
    if(ch==='(') d++; if(ch===')') d--;
    if(ch===','&&d===0){ arr.push(cur); cur=''; } else cur+=ch;
  }
  if(cur.trim()) arr.push(cur);
  return arr;
}
function over(f,b){ if(f.a>=1) return f; return {r:f.r*f.a+b.r*(1-f.a),g:f.g*f.a+b.g*(1-f.a),b:f.b*f.a+b.b*(1-f.a),a:1}; }
function hex(c){ return '#'+[c.r,c.g,c.b].map(v=>('0'+Math.round(v).toString(16)).slice(-2)).join(''); }
// 底色：往上找有背景色的祖先，逐层压实，返回一个「候选底色数组」。
// 遇到渐变就把它的色标当候选，取最不利的那个算，才不会给假绿灯；半透明的装饰点层
// （白点、光晕）不算底色，继续往下找真正不透明的那层。
function back(el){
  var st=[],n=el;
  while(n&&n.nodeType===1){
    var cs=getComputedStyle(n), bi=cs.backgroundImage||'none';
    if(bi.indexOf('gradient(')>=0){
      var solid=null;
      layers(bi).forEach(function(L){
        var cols=(L.match(/#[0-9a-f]{6}\\b|rgba?\\([^)]*\\)/gi)||[]).map(parse).filter(function(c){ return c&&c.a>=1; });
        if(cols.length) solid=cols;
      });
      if(solid) return solid;
    }
    var c=parse(cs.backgroundColor);
    if(c) st.push(c);
    if(c&&c.a>=1) break;
    n=n.parentElement;
  }
  var o={r:255,g:255,b:255,a:1};
  for(var i=st.length-1;i>=0;i--) o=over(st[i],o);
  return [o];
}
// 祖先链上的乘积透明度：压淡的字要按压淡后的颜色算
function alpha(el){ var a=1,n=el; while(n&&n.nodeType===1){ a*=parseFloat(getComputedStyle(n).opacity)||1; n=n.parentElement; } return a; }
function lum(c){ var f=function(v){v/=255; return v<=.03928? v/12.92 : Math.pow((v+.055)/1.055,2.4);}; return .2126*f(c.r)+.7152*f(c.g)+.0722*f(c.b); }
function ratio(a,b){ var l1=lum(a),l2=lum(b); return Math.round((Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05)*100)/100; }
function path(el){ var s=el.tagName.toLowerCase(); if(el.id) s+='#'+el.id; if(el.className&&typeof el.className==='string'&&el.className.trim()) s+='.'+el.className.trim().split(/\\s+/).join('.'); return s; }
var out={跳过渐变:0, 跳过的:[], 行:[], 覆盖:{}};
// 手工逼出来的那几条提示，先数一下真渲染出来没有：类名被改掉或标记失效时
// scan() 会扫到 0 个节点而「全绿」，那是门自己的盲区，不是没问题
function cover(name, sel){ out.覆盖[name] = document.querySelectorAll(sel).length; }
function scan(scr){
  var els=document.querySelectorAll('.screen.active *');
  for(var i=0;i<els.length;i++){
    var el=els[i],cs=getComputedStyle(el);
    if(el.offsetParent===null&&cs.position!=='fixed') continue;
    var txt=''; for(var k=0;k<el.childNodes.length;k++){ var n=el.childNodes[k]; if(n.nodeType===3) txt+=n.data; }
    txt=txt.trim(); if(!txt) continue;
    var fs=parseFloat(cs.fontSize), wgt=parseInt(cs.fontWeight,10)||400;
    var large=(fs>=24)||(fs>=18.66&&wgt>=700);
    var need=large?3:4.5;
    var bg=back(el);
    if(!bg){ out.跳过渐变++; (out.跳过的||[]).push(scr+' '+path(el)+' 「'+txt.slice(0,8)+'」'); continue; }
    // SVG 里的字压在图形的 fill 上，不是祖先的 CSS 背景
    if(el.tagName.toLowerCase()==='text'){
      var sv=el; while(sv&&sv.tagName.toLowerCase()!=='svg') sv=sv.parentElement;
      var shape=sv&&sv.querySelector?sv.querySelector('rect,circle,ellipse'):null;
      var rf=shape&&shape.getAttribute?shape.getAttribute('fill'):null;
      if(rf&&rf.charAt(0)==='#') bg=[parse(rf)];
    }
    var op=alpha(el), fg=parse(cs.color);
    var cr=Math.min.apply(null,bg.map(function(b){ return ratio(over({r:fg.r,g:fg.g,b:fg.b,a:op},b),b); }));
    if(cr>=need) continue;
    var worst=bg[0];
    for(var q=1;q<bg.length;q++){ if(ratio(fg,bg[q])<ratio(fg,worst)) worst=bg[q]; }
    out.行.push({cr:cr,need:need,scr:scr,sel:path(el),fg:hex(fg),bg:hex(worst),px:cs.fontSize,
      淡:op<0.99?Math.round(op*100):0,t:txt.slice(0,10)});
  }
}
${SCREENS.map(s=>'go("'+s+'"); scan("'+s+'");').join('\n')}
// 家长中心的「存不住存档 / 存档读坏了」告警只在真出事时才渲染，正常扫是扫不到的 ——
// 这里手工把两个标记置起来，逼它渲染一次再量（第六批新增的那块红字）
try{ saveFail=2; brokenSave=true; go('parent'); renderParent(); cover('parent:存档告警','#wrap-parent .save-warn'); scan('parent:存档告警'); saveFail=0; brokenSave=false; renderParent(); }catch(e){}
// 同理，「被覆盖的那份还能换回」那条（第七批新增）只在真覆盖过之后才渲染，这里手工摆出来量一次
try{ undoRaw=JSON.stringify(S); undoPrev={stars:800,stickers:14,history:90}; go('parent'); renderParent();
  cover('parent:换回条','#wrap-parent .undo-row'); scan('parent:换回条'); undoRaw=''; undoPrev=null; renderParent(); }catch(e){}
// 「设备时间被改过」那条（第八批新增）只在真检测到跳变时才渲染，同样手工摆出来量一次
try{ S.clockJump=2; go('parent'); renderParent(); cover('parent:改表提示','#wrap-parent .clock-note'); scan('parent:改表提示'); S.clockJump=0; renderParent(); }catch(e){}
// 「这台浏览器上还有一个窗口也在用这份存档」那条（第九批新增）只在真接管过才渲染，同样摆出来量一次
try{ multiTab=2; go('parent'); renderParent(); cover('parent:多窗口提示','#wrap-parent .clock-note'); scan('parent:多窗口提示'); multiTab=0; renderParent(); }catch(e){}
// 「刚才清掉的进度还留着」那条（第二十二批新增）只在盘上真留下副本时才渲染。
// 必须写 localStorage 的 qiqu-v1-undo —— wipeUndoHTML 读的是那个键，不是内存变量，置内存会扫不到
try{ localStorage.setItem('qiqu-v1-undo', JSON.stringify({stars:800, earned:900, stickers:['cat','dog','duck'],
    history:[{date:'2026-12-01',sec:600,correct:1,done:2}], ach:{first:'2026-12-01'}}));
  go('parent'); renderParent();
  cover('parent:清空换回条','#wrap-parent [data-action="wipe-undo"]'); scan('parent:清空换回条');
  localStorage.removeItem('qiqu-v1-undo'); renderParent(); }catch(e){}
${GAMES.map(id=>'try{ enterGame("'+id+'"); scan("game:'+id+'"); }catch(e){}').join('\n')}
${['music','memory','feed','puzzle'].map(id=>{
  const setup=id==='music'?'go("music"); renderMusic();':(id==='memory'?'enterMemory();':(id==='feed'?'enterFeed();':'enterPuzzle();'));
  return 'try{ '+setup+' scan("hand:'+id+'"); }catch(e){}';
}).join('\n')}
var p=document.createElement('pre'); p.id='out'; p.textContent=JSON.stringify(out); document.body.appendChild(p);
`;

function run(own){
  const file=path.join(ROOT,'_contrast.tmp.html');
  fs.writeFileSync(file,html
    .replace('</head>','<style>*{animation:none!important;transition:none!important}</style></head>')
    .replace('</body>',()=>'<script>setTimeout(function(){try{'+probe(own)+'}catch(e){var p=document.createElement("pre");p.id="out";p.textContent=\'{"err":"\'+e.message+\'"}\';document.body.appendChild(p)}},400)</script></body>'),'utf8');
  const dom=execFileSync(CHROME,['--headless=new','--disable-gpu','--no-sandbox','--allow-file-access-from-files',
    '--window-size=500,900','--virtual-time-budget=25000','--dump-dom','file:///'+file],
    {maxBuffer:1e8,stdio:['ignore','pipe','ignore']}).toString();
  try{fs.unlinkSync(file)}catch{}
  const m=dom.match(/<pre id="out">([\s\S]*?)<\/pre>/);
  if(!m) throw new Error('探针没输出（Chrome 没起来？）');
  return JSON.parse(m[1].replace(/&quot;/g,'"').replace(/&amp;/g,'&').replace(/&lt;/g,'<'));
}

const rows=[]; const skipSel=[]; const holes=[]; const seenCov=new Set(); let skip=0;
for(const own of [true,false]){
  const o=run(own);
  if(o.err){ console.error('探针抛错：'+o.err); process.exit(2); }
  skip+=o.跳过渐变;
  Object.entries(o.覆盖||{}).forEach(([k,v])=>{ if(v<1) holes.push(k+'（渲染出 '+v+' 个节点）'); else seenCov.add(k); });
  (o.跳过的||[]).forEach(x=>skipSel.push(x));
  (o.行||[]).forEach(r=>rows.push(Object.assign({档:own?'全买齐':'只有默认'},r)));
}
// 同一个界面里同一段文字会被两档重复量到，按 屏+选择器+字色+底色 去重
const seen=new Set(), bad=[], soft=[];
for(const r of rows){
  const k=[r.档,r.scr,r.sel,r.fg,r.bg,r.淡].join('|');
  if(seen.has(k)) continue; seen.add(k);
  (r.淡?soft:bad).push(r);
}
bad.sort((a,b)=>a.cr-b.cr);
for(const r of bad) console.log('不合格 '+String(r.cr).padEnd(6)+'（门槛 '+r.need+'） '+r.档+' '+r.scr.padEnd(12)+r.sel.padEnd(30)+
  ' 字'+r.fg+' 底'+r.bg+' '+r.px+' '+r.t);
for(const r of soft) console.log('豁免（被 opacity 压到 '+r.淡+'%） '+r.档+' '+r.scr+' '+r.sel+' '+String(r.cr).padEnd(6)+' '+r.t);
const expect=['parent:存档告警','parent:换回条','parent:改表提示','parent:多窗口提示','parent:清空换回条'];
const missing=expect.filter(k=>!seenCov.has(k)&&!holes.some(h=>h.indexOf(k)===0));
for(const h of [...new Set(holes)]) console.log('门自身盲区：'+h+'，这条扫描等于没量到东西');
for(const k of missing) console.log('门自身盲区：'+k+' 这个手工渲染的扫描点一次都没跑到');
console.log('文字对比度：不合格 '+bad.length+' 项 · 完成态/置灰豁免 '+soft.length+' 项 · 渐变底色跳过 '+skip+' 处 · 手工提示条覆盖 '+(expect.length-missing.length-new Set(holes).size)+'/'+expect.length);
if(process.env.QC_DEBUG) console.log('跳过的具体是：\n  '+[...new Set(skipSel)].join('\n  '));
process.exit((bad.length||missing.length||holes.length)?1:0);
