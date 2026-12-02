// 奇趣乐园 · sound.js —— 由 index.html 单文件按模块拆出，加载顺序见 index.html 底部的 script 标签
/* ================= 音效引擎（WebAudio 合成） ================= */
const AudioFX = (() => {
  let ctx=null, master=null;
  function ensure(){
    if(!S.sound) return null;
    if(!ctx){
      const AC = window.AudioContext || window.webkitAudioContext;
      if(!AC) return null;
      ctx = new AC(); master = ctx.createGain(); master.gain.value=1; master.connect(ctx.destination);
    }
    if(ctx.state==='suspended') ctx.resume();
    return ctx;
  }
  function tone(o){
    const c = ensure(); if(!c) return;
    const t = c.currentTime + (o.delay||0);
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = o.type||'sine';
    osc.frequency.setValueAtTime(o.f, t);
    if(o.f2) osc.frequency.exponentialRampToValueAtTime(Math.max(o.f2,1), t+(o.dur||.2));
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(o.vol||.4, t+(o.attack||.012));
    g.gain.exponentialRampToValueAtTime(.001, t+(o.dur||.2));
    let out = null;
    if(o.lp){ out = c.createBiquadFilter(); out.type='lowpass'; out.frequency.value = o.lp; }
    if(out){ osc.connect(out); out.connect(g); } else osc.connect(g);
    g.connect(master);
    osc.start(t); osc.stop(t+(o.dur||.2)+.06);
  }
  function noise(o){
    const c = ensure(); if(!c) return;
    const t = c.currentTime + (o.delay||0), dur = o.dur||.15;
    const len = Math.max(1, Math.floor(c.sampleRate*dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for(let i=0;i<len;i++) d[i] = Math.random()*2-1;
    const src = c.createBufferSource(); src.buffer = buf;
    const f = c.createBiquadFilter(); f.type = o.ftype||'lowpass';
    f.frequency.setValueAtTime(o.f||800, t);
    if(o.f2) f.frequency.exponentialRampToValueAtTime(Math.max(o.f2,20), t+dur);
    f.Q.value = o.q||1;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001,t);
    g.gain.linearRampToValueAtTime(o.vol||.3, t+.01);
    g.gain.exponentialRampToValueAtTime(.001, t+dur);
    src.connect(f); f.connect(g); g.connect(master);
    src.start(t); src.stop(t+dur+.05);
  }
  // ===== 跟唱编曲：木琴弹旋律，下面垫三和弦，2、4 拍上轻拍手；全是现场合成，一个字节音频都不占 =====
  let songTrack = null;
  const CHORD = {C:[130.81,164.81,196.00], F:[174.61,220.00,261.63], G:[196.00,246.94,293.66]};
  // C 大调里按音级认和弦：E 归 C，F/A 归 F，D/G/B 归 G；认不出的一律按 C
  const PC2CHORD = {0:'C',4:'C',5:'F',9:'F',2:'G',7:'G',11:'G'};
  const chordName = f => PC2CHORD[Math.round(12*Math.log2(f/16.352))%12] || 'C';
  function kill(n){ try{ if(n.stop) n.stop(0); }catch(e){} try{ n.disconnect(); }catch(e){} }
  function beginSong(){
    const c = ensure(); if(!c) return null;
    endSong();
    const out = c.createGain(); out.gain.value = 1;
    let head = out;
    if(c.createDynamicsCompressor){
      const k = c.createDynamicsCompressor();
      k.threshold.value = -9; k.ratio.value = 3;
      out.connect(k); head = k;
    }
    head.connect(master);
    const len = Math.floor(c.sampleRate*.12);
    const buf = c.createBuffer(1,len,c.sampleRate);
    const d = buf.getChannelData(0);
    for(let i=0;i<len;i++) d[i] = Math.random()*2-1;
    songTrack = {c, t0:c.currentTime+.14, out, noise:buf, nodes:[]};
    return songTrack;
  }
  // 收尾时先淡出再拆节点，不然最后一小节的话筒还没响完就被掐掉
  function endSong(){
    const tr = songTrack; if(!tr) return;
    songTrack = null;
    try{
      const t = tr.c.currentTime;
      tr.out.gain.setValueAtTime(tr.out.gain.value,t);
      tr.out.gain.linearRampToValueAtTime(.0001,t+.3);
    }catch(e){}
    const nodes = tr.nodes; tr.nodes = [];
    setTimeout(()=>{ nodes.forEach(kill); try{ tr.out.disconnect(); }catch(e){} },380);
  }
  function bell(tr,f,at,dur,vol){
    const c = tr.c, t = tr.t0+at;
    const base = Math.min(1.5,Math.max(.5,dur*.9));
    [[1,1,1],[2,.28,.5],[3.01,.12,.32],[4.98,.05,.2]].forEach(pt=>{
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.value = f*pt[0];
      const d = Math.max(.12,base*pt[2]);
      g.gain.setValueAtTime(.0001,t);
      g.gain.linearRampToValueAtTime(vol*pt[1],t+.004);
      g.gain.exponentialRampToValueAtTime(.0006,t+d);
      o.connect(g); g.connect(tr.out); o.start(t); o.stop(t+d+.04);
      tr.nodes.push(o,g);
    });
  }
  function pad(tr,freqs,at,dur,vol){
    const c = tr.c, t = tr.t0+at;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 780;
    lp.connect(tr.out); tr.nodes.push(lp);
    freqs.forEach(f=>{
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(.0001,t);
      g.gain.linearRampToValueAtTime(vol,t+.06);
      g.gain.exponentialRampToValueAtTime(.0006,t+dur);
      o.connect(g); g.connect(lp); o.start(t); o.stop(t+dur+.05);
      tr.nodes.push(o,g);
    });
  }
  function clap(tr,at,vol){
    const c = tr.c;
    [0,.013,.028].forEach(off=>{
      const t = tr.t0+at+off;
      const s = c.createBufferSource(); s.buffer = tr.noise; s.playbackRate.value = 1+Math.random()*.06;
      const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1500; bp.Q.value = .9;
      const g = c.createGain();
      g.gain.setValueAtTime(vol,t);
      g.gain.exponentialRampToValueAtTime(.0006,t+.07);
      s.connect(bp); bp.connect(g); g.connect(tr.out);
      s.start(t); s.stop(t+.08);
      tr.nodes.push(s,bp,g);
    });
  }
  // 旋律照旧一句句走，和弦与拍手按 4 拍一小节铺开；摇篮曲（calm）只留旋律和和弦
  function arrange(lines, opt){
    const o = opt || {};
    const beat = o.beat || .48, gap = o.gap==null ? .28 : o.gap;
    const tr = beginSong();
    const starts = [], hits = [];
    let t = 0, b = 0;
    for(const ln of lines){
      starts.push(t);
      for(const nt of ln.notes){
        const dur = (nt[1]||1)*beat;
        hits.push({f:nt[0], at:t, b0:b, b1:(nt[1]||1)});
        if(tr) bell(tr,nt[0],t,dur,.34);
        t += dur; b += (nt[1]||1);
      }
      t += gap;
    }
    const total = t;
    // 小节跟着旋律的拍数走，不跟着秒走：句间那段空白不算拍，不然拍手会越拍越歪
    const refOf = bp => { let r = hits[0]; for(const h of hits) if(h.b0 <= bp) r = h; return r; };
    const timeOf = bp => {
      const r = refOf(bp);
      return r ? Math.min(r.at + (bp-r.b0)*beat, Math.max(0,total-.12)) : 0;
    };
    if(tr){
      for(let k = 0; k*4 < b; k++){
        const ref = refOf(k*4), at = timeOf(k*4);
        if(!ref) break;
        pad(tr, CHORD[chordName(ref.f)], at, Math.min(4*beat,total-at)*.95, .06);
        if(!o.calm){
          clap(tr,timeOf(k*4+1),.065);
          const at4 = timeOf(k*4+3);
          if(at4 < total-.12) clap(tr,at4,.055);
        }
      }
    }
    return {starts, total};
  }
  return {
    unlock(){ ensure(); },
    arrange, endSong,
    click(){ tone({f:620,f2:840,type:'triangle',dur:.07,vol:.25}); },
    pop(){ tone({f:420,f2:920,type:'sine',dur:.09,vol:.4}); noise({dur:.05,vol:.12,f:2400}); },
    success(){ [523.25,659.25,783.99,1046.5].forEach((f,i)=>tone({f,type:'triangle',dur:.22,vol:.32,delay:i*.09})); },
    gentle(){ tone({f:320,f2:220,type:'sine',dur:.22,vol:.22}); },
    star(){ tone({f:1318.5,type:'sine',dur:.14,vol:.22}); tone({f:1760,type:'sine',dur:.18,vol:.18,delay:.07}); },
    fanfare(){ [523.25,659.25,783.99,1046.5,1318.5].forEach((f,i)=>tone({f,type:'triangle',dur:.3,vol:.3,delay:i*.11})); noise({dur:.5,vol:.08,f:5000,f2:8000,delay:.5}); },
    piano(f){
      tone({f,type:'triangle',dur:1.2,vol:.32,attack:.004,lp:2600});
      tone({f:f*2,type:'sine',dur:.7,vol:.1,attack:.004});
      tone({f:f*3.01,type:'sine',dur:.35,vol:.03,attack:.002});
      tone({f:f*.5,type:'sine',dur:1,vol:.05,attack:.01});
      noise({dur:.02,vol:.03,f:6000});
    },
    animal(name){
      if(name==='cat'){ tone({f:520,f2:880,type:'sine',dur:.2,vol:.35}); tone({f:880,f2:430,type:'sine',dur:.32,vol:.3,delay:.2}); tone({f:1040,f2:1760,type:'sine',dur:.3,vol:.08,delay:.2}); }
      if(name==='dog'){ [0,.2].forEach(d=>{ noise({dur:.1,vol:.4,f:1100,f2:400,delay:d}); tone({f:210,f2:130,type:'square',dur:.1,vol:.16,delay:d}); }); }
      if(name==='duck'){ [0,.17,.34].forEach(d=>tone({f:500,f2:290,type:'sawtooth',dur:.12,vol:.16,delay:d})); }
      if(name==='cow'){ tone({f:170,f2:115,type:'sawtooth',dur:.7,vol:.22}); tone({f:85,f2:60,type:'sine',dur:.7,vol:.25}); tone({f:340,f2:230,type:'sine',dur:.5,vol:.08,delay:.05}); }
      if(name==='frog'){ [0,.08,.16,.26,.34,.42].forEach((d,i)=>tone({f:i%2?175:130,type:'square',dur:.06,vol:.18,delay:d})); }
      if(name==='lion'){ noise({dur:.85,vol:.4,f:500,f2:140}); tone({f:95,f2:58,type:'sawtooth',dur:.85,vol:.22}); }
      if(name==='bear'){ tone({f:130,f2:70,type:'sawtooth',dur:.6,vol:.2}); noise({dur:.4,vol:.12,f:600,f2:200}); }
      if(name==='tiger'){ noise({dur:.7,vol:.25,f:900,f2:180}); tone({f:240,f2:90,type:'sawtooth',dur:.7,vol:.2}); }
      if(name==='bird'){ [0,.1,.2].forEach((d,i)=>tone({f:i%2?2000:1500,f2:i%2?1600:2200,type:'sine',dur:.1,vol:.15,delay:d})); }
      if(name==='goose'){ [0,.24].forEach(d=>tone({f:430,f2:300,type:'square',dur:.16,vol:.14,delay:d})); }
      if(name==='rabbit'){ [0,.12].forEach(d=>tone({f:900,f2:700,type:'sine',dur:.07,vol:.18,delay:d})); }
      if(name==='fish'){ [0,.12,.24].forEach((d,i)=>tone({f:260+i*80,f2:420+i*60,type:'sine',dur:.08,vol:.16,delay:d})); }
      if(name==='monkey'){ [0,.1,.22].forEach((d,i)=>tone({f:640+i*160,f2:1080+i*220,type:'sine',dur:.08,vol:.16,delay:d})); }
      if(name==='horse'){ tone({f:430,f2:170,type:'sawtooth',dur:.42,vol:.2}); noise({dur:.22,vol:.1,f:900,f2:300,delay:.06}); tone({f:250,f2:120,type:'square',dur:.14,vol:.1,delay:.32}); }
      if(name==='pig'){ [0,.24].forEach(d=>{ tone({f:190,f2:115,type:'sawtooth',dur:.13,vol:.22,delay:d}); noise({dur:.09,vol:.1,f:700,f2:300,delay:d}); }); }
    }
  };
})();

/* ================= 语音 ================= */
let zhVoice = null;
let voiceEl = null, songEl = null;
const SONG_HAS = {};
// 一句话只留一个声音：新句子进来先把上一句掐掉（朗读 mp3、系统语音、儿歌伴奏都算），
// 同一句 0.9 秒内不重念——夸的话、气泡、结算面板会各说一遍，叠在一起孩子就听成一片
let lastSay = '', lastSayAt = 0;
function dupSay(text){
  const t = String(text||'').replace(/\s+/g,'');
  const now = Date.now();
  const dup = !!t && t===lastSay && now-lastSayAt<900;
  lastSay = t; lastSayAt = now;
  return dup;
}
// play() 被新的 src 抢掉时抛 AbortError：那一句其实已经在播了，再退回系统语音就成了两句叠着念
function isAbort(e){ return !!(e && e.name==='AbortError'); }
function cacheVoices(){
  try{
    const vs = speechSynthesis.getVoices();
    zhVoice = vs.find(v=>/^zh(-|_)?CN/i.test(v.lang)) || vs.find(v=>/^zh/i.test(v.lang)) || vs.find(v=>/Chinese|中文/i.test(v.name)) || null;
  }catch(e){}
}
if('speechSynthesis' in window){ cacheVoices(); speechSynthesis.onvoiceschanged = cacheVoices; }
// 接力的回调挂在同一个 voiceEl 上：单说一句（夸奖、点某段、赏析）之前得先把它们摘掉，
// 否则上一句的 onerror/onloadedmetadata 会拿这一句的时长去顶自己的接力，甚至把旧句子重念一遍
function offVoice(){ if(voiceEl){ voiceEl.onended = voiceEl.onerror = voiceEl.onloadedmetadata = null; } }
function speak(text, key){
  if(!S.sound) return;
  if(dupSay(text)) return;
  hush();
  // 真人音频优先：audio/<key>.mp3 存在就播它，加载失败自动退回系统 TTS
  if(key){
    try{
      if(!voiceEl) voiceEl = new Audio();
      offVoice();
      voiceEl.src = 'audio/'+key+'.mp3';
      const pr = voiceEl.play();
      if(pr && pr.catch) pr.catch(e=>{ if(!isAbort(e)) speakTts(text); });
      return;
    }catch(e){}
  }
  speakTts(text);
}
// 整首连着放时用音频真实时长接力：按字数估会把句间拖出长空白，宝宝就走了神
// 合成音频两头是静音：诗词那条声音尾巴 0.63~0.69s、故事那条 0.90~0.98s，开头还各有约 0.2s
// （1014 条实测，脚本 tools/audio-silence.mjs）。接力时刻得把这截静音刨掉，调用方给的间隔才
// 等于孩子真正听到的空白。扣掉的数按最短的几条取，宁可多空一点也不削掉尾字。
const SAY_MUTE = { s:1000, d:810 };
function sayCut(key, full){
  const cut = SAY_MUTE[key && key.charAt(0)==='s' ? 's' : 'd'];
  return Math.max(400, Math.round(full) - cut);
}
function speakThen(text, key, onEnd, ms){
  let settled=false, h=null;
  const fin=()=>{ if(settled) return; settled=true; if(h){ clearTimeout(h); h=null; } if(onEnd) onEnd(); };
  const arm=mm=>{ if(h) clearTimeout(h); h=later(fin, mm); };
  const off=offVoice;
  const back=()=>{ off(); speakTts(text); arm(sayMs(text)); };
  // 静音也要按真实朗读时长走，否则整首诗半秒一句刷完，孩子来不及看也来不及跟
  if(!S.sound){ arm(ms ? sayCut(key,ms) : sayMs(text)); return; }
  // 这里是"往下走"的接力，同一句只可能是孩子按了暂停又马上按继续，那种情况要重念而不是被拦掉
  hush();
  if(key){
    try{
      if(!voiceEl) voiceEl = new Audio();
      arm(ms ? sayCut(key,ms) : sayMs(text)+1200);   // 保险丝：某些 WebView 不派 ended，也不能让整个流程停在这
      // 元数据里的长度才是真的（比按体积反推准），几十毫秒就到，来了顶掉保险丝
      voiceEl.onloadedmetadata = ()=>{ const d = voiceEl.duration; if(isFinite(d) && d>0.4) arm(sayCut(key, d*1000)); };
      voiceEl.onended = ()=>{ fin(); };
      voiceEl.onerror = back;
      voiceEl.src = 'audio/'+key+'.mp3';
      const pr = voiceEl.play();
      if(pr && pr.catch) pr.catch(e=>{ if(!isAbort(e)) back(); });
      return;
    }catch(e){}
  }
  speakTts(text);
  arm(sayMs(text));
}
function speakTts(text){
  text = cnText(text);   // 不管调用方有没有先转，进合成引擎前都换成汉字数字
  // 系统语音不会自己去动 <audio>：正在念的 mp3 和正在唱的歌都得先停下，否则两句并一句
  stopVoice();
  if(window.AndroidTts){ try{ window.AndroidTts.speak(text); return; }catch(e){} }
  if(!('speechSynthesis' in window)) return;
  try{
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'zh-CN'; if(zhVoice) u.voice = zhVoice;
    u.rate = S.age==='small' ? .85 : .95; u.pitch = 1.25; u.volume = 1;
    speechSynthesis.speak(u);
  }catch(e){}
}
// 下一题的语音会把上一句拦腰截断（TTS 是 flush 模式），所以停留时间要按字数留够
function sayMs(text){ return Math.round(700 + text.length*260); }
function sayNext(next, text, min){ later(next, Math.max(min||0, sayMs(text))); }
// 答对以后不只夸一句，要把"为什么对"写在气泡上，孩子听得见也看得见（语音由调用方负责，别念两遍）
function teach(text){
  const b = document.querySelector('#wrap-'+(Round.game||'')+' .prompt-bubble');
  if(b) b.textContent = text;
  return text;
}
const CN_DIG = ['零','一','二','三','四','五','六','七','八','九'];
// 0-999 写成中文数字：合成引擎（安卓自带的那套尤其明显）碰到「3 个」这种阿拉伯数字夹汉字，
// 会当成英文串去念，数字又短又轻，听起来就是含过去了一下；换成汉字才按中文声调念，还带上量词连读
function cnNum(n){
  n = Math.floor(n);
  if(!isFinite(n) || n<0 || n>999) return String(n);
  if(n<10) return CN_DIG[n];
  if(n<100) return (n<20?'':CN_DIG[Math.floor(n/10)])+'十'+(n%10?CN_DIG[n%10]:'');
  const r = n%100;
  return CN_DIG[Math.floor(n/100)]+'百'+(r===0?'':r<10?'零'+CN_DIG[r]:(r<20?'一':CN_DIG[Math.floor(r/10)])+'十'+(r%10?CN_DIG[r%10]:''));
}
// 量词前面说「两」不说「二」（两个、两行、两秒）；序数「第二」、位数「十二/二百」不动
const CN_MEAS = '个次天分秒行列块本张只条款页遍双对份碗朵辆车台级期回种样';
function cnText(t){
  return String(t).replace(/ *\d+ */g, m=>cnNum(+m)).replace(/二/g, (m,i,s)=>{
    const prev = i ? s[i-1] : '', next = s[i+1] || '';
    // next 必须真是量词：空字符串的 indexOf 是 0，整句只有一个「二」字时会被误判成「两」，
    // 数数就念成了「一、两、三」
    return next && (!prev || '第十百千万'.indexOf(prev)<0) && CN_MEAS.indexOf(next)>=0 ? '两' : m;
  });
}
// 数字念成中文，气泡里仍写阿拉伯数字（家长看得清楚，孩子听的是音）
function speakCn(text){ speak(cnText(text)); }
function stopVoice(){
  if(voiceEl){ try{ voiceEl.pause(); }catch(e){} }
  if(songEl){ try{ songEl.pause(); }catch(e){} }
}
// 暂停要把系统语音也掐掉：只 pause 掉 mp3，合成引擎还会把这一句念完
function hush(){
  stopVoice();
  // 跟唱的伴奏是 WebAudio 现合成的，pause 掉 <audio> 管不着它，得单独拆
  try{ AudioFX.endSong(); }catch(e){}
  try{ if('speechSynthesis' in window) speechSynthesis.cancel(); }catch(e){}
  try{ if(window.AndroidTts && window.AndroidTts.cancel) window.AndroidTts.cancel(); }catch(e){}
}
// 壳子里 onPause 时 JS 马上就被冻住，得留个入口让原生先把声音收掉
window.hush = hush;
function syncTtsRate(){
  try{ if(window.AndroidTts && window.AndroidTts.setRate) window.AndroidTts.setRate(S.age==='small' ? 0.85 : 0.95); }catch(e){}
}
const ORIENTS = [
  {id:'landscape', name:'固定横屏', hint:'转手机也不会竖过来，放在桌上或支架上玩最稳。'},
  {id:'portrait', name:'固定竖屏', hint:'单手握持、躺着看的时候不晃。'},
  {id:'auto-landscape', name:'自动·默认横屏', hint:'打开时先转成横屏，之后跟着手机随便转。'},
  {id:'auto-portrait', name:'自动·默认竖屏', hint:'打开时先转成竖屏，之后跟着手机随便转。'},
];
function applyOrient(){
  const mode = ORIENTS.some(o=>o.id===S.orient) ? S.orient : 'auto-landscape';
  S.orient = mode;
  // 安卓壳里靠原生改方向；网页版只有全屏状态才允许 lock，失败就当作系统控制
  try{ if(window.AndroidApp && AndroidApp.setOrient) AndroidApp.setOrient(mode); }catch(e){}
  try{
    const want = mode==='landscape' ? 'landscape' : mode==='portrait' ? 'portrait' : 'any';
    if(screen.orientation && screen.orientation.lock) screen.orientation.lock(want).catch(()=>{});
  }catch(e){}
}

/* ================= 彩带粒子 ================= */
const FX = (() => {
  const cv = $('#fx'), ctx = cv.getContext('2d');
  let parts=[], raf=0, W=0, H=0;
  function resize(){
    const dpr = Math.min(window.devicePixelRatio||1, 2);
    W = app.clientWidth; H = app.clientHeight;
    cv.width = W*dpr; cv.height = H*dpr;
    cv.style.width = W+'px'; cv.style.height = H+'px';
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  window.addEventListener('resize', resize);
  function loop(){
    raf = requestAnimationFrame(loop);
    ctx.clearRect(0,0,W,H);
    let w=0;
    for(let i=0;i<parts.length;i++){ const p=parts[i]; if(p.life>0 && p.y<H+40) parts[w++]=p; }
    parts.length=w;
    if(!parts.length){ cancelAnimationFrame(raf); raf=0; return; }
    for(const p of parts){
      p.vy += p.g; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life -= p.decay;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
      ctx.translate(p.x, p.y); ctx.rotate(p.r);
      ctx.fillStyle = p.c;
      if(p.shape==='circle'){ ctx.beginPath(); ctx.arc(0,0,p.s/2,0,Math.PI*2); ctx.fill(); }
      else ctx.fillRect(-p.s/2, -p.s/2, p.s, p.s*.62);
      ctx.restore();
    }
  }
  function burst(x,y,n,spread){
    if(REDUCED) return;
    n = Math.min(n||26, 60); spread = spread||1;
    if(parts.length>220) parts.splice(0, parts.length-160);
    for(let i=0;i<n;i++){
      parts.push({x,y,vx:rnd(-5,5)*spread,vy:rnd(-11,-3),g:.3,s:rnd(5,12),r:rnd(0,Math.PI*2),vr:rnd(-.25,.25),c:pick(PALETTE),life:1,decay:rnd(.01,.02),shape:Math.random()<.3?'circle':'rect'});
    }
    if(!raf) loop();
  }
  function burstAt(el,n,spread){
    if(!el) return;
    const a = app.getBoundingClientRect(), r = el.getBoundingClientRect();
    burst(r.left-a.left+r.width/2, r.top-a.top+r.height/2, n, spread);
  }
  resize();
  return {burst, burstAt, resize};
})();
