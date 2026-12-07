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
    const chain = [];
    const mk = (type,f,q,g)=>{ const n=c.createBiquadFilter(); n.type=type; n.frequency.value=f; if(q!=null) n.Q.value=q; if(g!=null) n.gain.value=g; return n; };
    if(o.lp) chain.push(mk('lowpass',o.lp,o.q));
    // fm：共振峰提升（鼻音、喉音的"像"靠它）。原先用 bandpass 做，能量被整段切掉——实测鸭叫的峰值只剩
    // 设定音量的四分之一，各动物响度差到 10 倍，手机上就是熊炸耳朵、鹅听不见。peaking 只顶中心频点，整体电平保得住
    if(o.fm) chain.push(mk('peaking',o.fm,o.q==null?2:o.q,o.fmg==null?12:o.fmg));
    else if(o.bp) chain.push(mk('bandpass',o.bp,o.q==null?4:o.q));
    if(chain.length){ chain.forEach((n,i)=>{ (i?chain[i-1]:osc).connect(n); }); chain[chain.length-1].connect(g); }
    else osc.connect(g);
    // trem：吼/咆哮的"颤抖"。一条匀速下滑的音调听着像马达，加上二三十赫兹的幅度抖动才像喉咙里出来的
    if(o.trem){
      const l = c.createOscillator(), lg = c.createGain();
      l.type = 'sine'; l.frequency.value = o.trem;
      lg.gain.value = (o.vol||.4)*(o.tremd||.3);
      l.connect(lg); lg.connect(g.gain);
      l.start(t); l.stop(t+(o.dur||.2)+.06);
    }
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
  // 动物叫声的配方表。键是 ANIMALS[].sound，值是一段声的先后顺序（n:1 的是噪声层，其余走 tone）。
  // 仿声的两个要点：① **主体必须有音高**——一条下滑的锯齿波像喉咙，一段白噪声只像嘶嘶，所以噪声一律
  // 降到 .08 以下当毛刺；② **各动物要一样响**，vol 是按 tools/_animal.mjs 离线渲染量出来的峰值调平的
  // （全部落在 .2~.28，原来鹅只有猫的 1/7、熊却是猫的 2 倍）。吼类加 trem 做颤抖，鼻音加 fm 顶共振峰。
  // 整段不超过 .8 秒；animal() 返回这声有多长，调用方拿它决定什么时候开口念句子。
  const CALLS = {
    cat: [
      {f:640,f2:940,type:'sine',dur:.2,vol:.22,attack:.04},
      {f:940,f2:430,type:'sine',dur:.32,vol:.2,attack:.02,delay:.2},
      {f:1300,f2:1900,type:'sine',dur:.18,vol:.05,attack:.05},
    ],
    dog: [
      {f:250,f2:130,type:'sawtooth',dur:.13,vol:.15,fm:780,q:2.5,fmg:14},
      {f:230,f2:120,type:'sawtooth',dur:.15,vol:.14,fm:720,q:2.5,fmg:14,delay:.19},
      {n:1,dur:.07,vol:.07,f:1500,f2:520},
      {n:1,dur:.08,vol:.06,f:1400,f2:480,delay:.19},
    ],
    duck: [0,.15,.3].map(d=>({f:540,f2:300,type:'sawtooth',dur:.11,vol:.11,fm:950,q:2,fmg:16,delay:d})),
    cow: [
      {f:190,f2:120,type:'sawtooth',dur:.66,vol:.11,attack:.06,lp:900,trem:7,tremd:.25},
      {f:95,f2:62,type:'sine',dur:.68,vol:.12,attack:.06},
      {f:380,f2:250,type:'sine',dur:.46,vol:.03,attack:.08,delay:.05},
    ],
    frog: [0,.07,.14,.21,.29].map((d,i)=>({f:i%2?185:140,type:'square',dur:.055,vol:.12,fm:430,q:3,fmg:12,delay:d})),
    lion: [
      {f:122,f2:64,type:'sawtooth',dur:.72,vol:.16,attack:.07,lp:700,trem:26,tremd:.4},
      {f:62,f2:45,type:'sine',dur:.76,vol:.14,attack:.08},
      {n:1,dur:.42,vol:.05,f:620,f2:180,delay:.1,ftype:'bandpass',q:1.2},
    ],
    bear: [
      {f:150,f2:80,type:'square',dur:.56,vol:.1,attack:.05,lp:520,trem:18,tremd:.45},
      {f:76,f2:54,type:'sine',dur:.58,vol:.1,attack:.06},
      {n:1,dur:.26,vol:.04,f:520,f2:170,delay:.05},
    ],
    tiger: [
      {f:235,f2:96,type:'sawtooth',dur:.58,vol:.12,attack:.04,lp:1100,trem:32,tremd:.5},
      {f:118,f2:62,type:'sine',dur:.58,vol:.09,attack:.05},
      {n:1,dur:.34,vol:.05,f:1200,f2:280,delay:.04,ftype:'bandpass',q:.8},
    ],
    bird: [0,.09,.19].map((d,i)=>({f:i%2?2600:2150,f2:i%2?1900:2950,type:'sine',dur:.07,vol:.24,delay:d})),
    goose: [0,.22].map(d=>({f:385,f2:300,type:'square',dur:.17,vol:.11,fm:660,q:2.5,fmg:16,trem:14,tremd:.3,delay:d})),
    rabbit: [
      {f:1150,f2:1550,type:'sine',dur:.06,vol:.22},
      {f:1450,f2:1000,type:'sine',dur:.07,vol:.2,delay:.11},
    ],
    fish: [0,.11,.22].map((d,i)=>({f:260+i*90,f2:440+i*70,type:'sine',dur:.09,vol:.24,attack:.006,delay:d})),
    monkey: [0,.08,.17,.27].map((d,i)=>({f:620+i*140,f2:1000+i*200,type:'sawtooth',dur:.07,vol:.12,fm:1400,q:2.5,fmg:14,delay:d})),
    horse: [
      {f:420,f2:760,type:'sawtooth',dur:.2,vol:.17,fm:1200,q:2.5,fmg:12,attack:.02},
      {f:760,f2:280,type:'sawtooth',dur:.38,vol:.15,fm:1100,q:2.5,fmg:12,delay:.2,trem:34,tremd:.4},
      {n:1,dur:.1,vol:.07,f:900,f2:300,delay:.58},
    ],
    pig: [
      {f:205,f2:132,type:'sawtooth',dur:.14,vol:.14,fm:540,q:2.5,fmg:14,trem:40,tremd:.5},
      {f:190,f2:126,type:'sawtooth',dur:.15,vol:.13,fm:520,q:2.5,fmg:14,trem:40,tremd:.5,delay:.23},
      {n:1,dur:.1,vol:.07,f:820,f2:280},
      {n:1,dur:.1,vol:.06,f:780,f2:260,delay:.23},
    ],
  };
  // ===== 真动物叫声 =====
  // audio/z_<name>.mp3 是从 Wikimedia Commons 下的真实录音（来源与许可见 README「声音来源」）。
  // 有录音就放录音；文件缺失、解码失败或静音时退回上面的合成仿声，玩法不受影响。
  const CALL_FILE = {cat:1,dog:1,duck:1,cow:1,frog:1,lion:1,bear:1,rabbit:1,tiger:1,bird:1,goose:1,monkey:1,horse:1,pig:1};
  // 每条录音剪好的实际时长（秒）：元数据还没到时用它，夸奖才不会被叫声压住
  const CALL_SECONDS = {cat:1.93,dog:1.93,duck:1.93,cow:1.25,frog:1.83,lion:2.04,bear:2.04,rabbit:2.04,tiger:2.04,bird:2.04,goose:1.83,monkey:2.04,horse:2.32,pig:.71};
  const callEls = {}, callDur = {};
  function callEl(name){
    if(callEls[name] !== undefined) return callEls[name] || null;
    if(typeof Audio === 'undefined'){ callEls[name] = null; return null; }
    const a = new Audio('audio/z_'+name+'.mp3');
    a.preload = 'auto';
    a.addEventListener('loadedmetadata', ()=>{ if(isFinite(a.duration) && a.duration>0) callDur[name]=a.duration; });
    a.addEventListener('error', ()=>{ delete CALL_FILE[name]; delete callEls[name]; });
    callEls[name] = a;
    return a;
  }
  function preloadCalls(){
    if(!S.sound) return;
    Object.keys(CALL_FILE).forEach(callEl);
  }
  function stopCalls(){
    Object.keys(callEls).forEach(k=>{
      const a = callEls[k]; if(!a) return;
      try{ a.pause(); a.currentTime = 0; }catch(e){}
    });
  }
  return {
    unlock(){ ensure(); preloadCalls(); },
    arrange, endSong, stopCalls, hasReal(name){ return !!CALL_FILE[name]; },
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
    // 动物叫声优先放 audio/z_<name>.mp3 的真实录音；这张表是合成仿声的兜底（小鱼没有录音，其他文件损坏时也走这里）。
    // 每张表最后的 n:1 是噪声层，只用来加一点"毛刺"，主体必须是带音高的滑音——早先狗/狮/虎/熊几乎全靠白噪声滤波，
    // 手机上放出来就是嘶嘶一片，谁都听不出是什么动物。这里统一压到峰值 .26 以下，免得撞 maxing 的总线和音效糊成一团。
    // 返回整段有多长（秒）：调用方要等叫完再开口念句子，否则「狮子！」头两个字会被吼声盖掉。
    animal(name){
      if(!S.sound) return 0;
      if(CALL_FILE[name]){
        const a = callEl(name);
        if(a){
          stopCalls();
          try{
            a.currentTime = 0; a.volume = .85;
            const pr = a.play();
            if(pr && pr.catch) pr.catch(()=>{ delete CALL_FILE[name]; delete callEls[name]; });
          }catch(e){ delete CALL_FILE[name]; delete callEls[name]; }
          // 元数据还没到时用剪好的实际时长，宁可多等半拍，也别让夸奖压在叫声上
          return callDur[name] || CALL_SECONDS[name] || 1.7;
        }
      }
      const seq = CALLS[name]; if(!seq) return 0;
      seq.forEach(o=>{ if(o.n) noise(o); else tone(o); });
      return seq.reduce((m,o)=>Math.max(m,(o.delay||0)+(o.dur||(o.n?.15:.2))+.06),0);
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
// （1064 条实测，脚本 tools/audio-silence.mjs）。接力时刻得把这截静音刨掉，调用方给的间隔才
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
  // 静音也要按真实朗读时长走，否则整首诗半秒一句刷完，孩子来不及看也来不及跟。
  // 这里等的是"这句话本来该念多久"，不是引擎倍速下的时长，所以用不除 rate 的那个数
  if(!S.sound){ arm(ms ? sayCut(key,ms) : sayMsBase(text)); return; }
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
  text = ttsPoly(cnText(text));   // 数字换成汉字、多音字换成同音单音字，都是进引擎前这一步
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
// 连着报一串（数鱼「一条、两条、三条」）要用排队，不能用 speakTts：安卓那边是 QUEUE_FLUSH，
// 后一句会把前一句拦腰掐掉。一句要念多久随字数和语速变，JS 里算的间隔开多大都总会撞上一次的
// 「尾巴还没念完」，听着就是「条」字只念一半。排队交给引擎自己接，间隔只管和动画对齐，
// 念得比动画慢也只是整体往后拖一点，不会切字。暂停/换页调的 cancel 会连队列一起清掉。
function speakSeq(text){
  if(!S.sound) return;
  text = ttsPoly(cnText(text));
  if(window.AndroidTts && window.AndroidTts.enqueue){ try{ window.AndroidTts.enqueue(text); return; }catch(e){} }
  if(!('speechSynthesis' in window)) return;
  try{
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'zh-CN'; if(zhVoice) u.voice = zhVoice;
    u.rate = S.age==='small' ? .85 : .95; u.pitch = 1.25; u.volume = 1;
    speechSynthesis.speak(u);   // 不 cancel，浏览器自己会排着念完
  }catch(e){}
}
// 下一题的语音会把上一句拦腰截断（TTS 是 flush 模式），所以停留时间要按字数留够。
// 引擎是按年龄压过速的（small .85 / big .95），估时得同样除回来：不补偿的话 2-3 岁档
// 每句都短估约 18%，下一句正好压在上一句的尾巴上，「一条、两条」就念成「一条、两」
function sayMsTts(text){ return Math.round(sayMsBase(text) / (S.age==='small' ? .85 : .95)); }
// 合成录音是按 Edge 的 -12% 做的，跟 S.age 那个倍速没关系。仓库里 PD 表实测 291 条正文句：
// 真实时长和 sayMsBase 的平均差 0.5%，除上倍速就多算 17.6%，静音档会让每页多站两秒
function sayMsBase(text){ return 700 + text.length*260; }
// 静音时根本没有任何声音要等（speak/speakSeq 直接 return），除倍速就是白等：small 档一句 12 字的
// 夸奖要多站约 670ms，答题、汉字岛、音乐结算全都受影响。所以这里跟着开关走，别指望每个调用点自己记得
function sayMs(text){ return Math.round(S.sound ? sayMsTts(text) : sayMsBase(text)); }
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
/* 多音字纠音。系统中文引擎认不出「一个动作、一个名物」两读的字：实测把「数星星数到几」
   第二个数念成 shù（四声），孩子跟着学就把音学错了。做法是进引擎前把该念某个音的那个字，
   换成**同音且只有一个读音**的字（数→鼠、朝→招、还→环…），屏幕上仍是原字，只有语音受影响；
   字字等长，sayMs 的估时也不变。
   规则只写「这个搭配在这本内容里基本不可能有第二种读法」的，宁可漏掉也别改错——改错是把本来
   念对的那句念坏。所以每条都盯死上下文（数后跟「到/星/不…」才算动词，「数字」「两位数」不动）。
   注意：故事/诗词的正文走的是 audio/ 里的成品录音，纠音表管不到已经合成好的那 1064 条。 */
const TTS_POLY = [
  // 数 shǔ＝清点；数字、数据、两位数、计数器还是 shù，不进表
  // 补的三个：鸭/蛤是《数鸭子》《数蛤蟆》两个标题（走 TTS，念成 shù 就成名词了），
  // 着是「数着自己的脚步」「数着小星星」两句故事正文（缺录音回退 TTS 时才会用到）
  [/数(?=[星一到来不完过清颗去呀啊鸭蛤着什越])/g, '鼠'],
  [/鼠一数/g, '鼠一鼠'],
  [/(再|要|去|头|没|的)数(?=$|[，。！？、；：])/g, '$1鼠'],
  // 朝 zhāo＝清晨；朝向、都朝它挥手还是 cháo
  [/朝([辞日露烟发])/g, '招$1'],
  [/春朝(?=$|[，。！？])/g, '春招'],
  // 还 huán＝回来；还在、还有、还是、欲说还休都是 hái
  [/([一未])还(?=$|[，。！？])/g, '$1环'],
  // 种 zhòng＝栽；种子、三种、每种还是 zhǒng
  [/种(?=[下地田瓜豆树菜花粮一])/g, '众'],
  // 重 chóng＝又、层；太重、花重锦官城还是 zhòng
  [/重(?=[复新来逢叠])/g, '虫'],
  [/万重/g, '万虫'],
  // 少 shào＝年少；多少、减少还是 shǎo
  [/少(?=[年小壮])/g, '绍'],
  // 长 zhǎng＝生长、辈分；很长、长江、长城还是 cháng
  [/长(?=[大辈出高])/g, '掌'],
  [/成长/g, '成掌'],
  // 乐 yuè＝音乐；快乐、乐园、朝日乐相乐还是 lè
  [/音乐/g, '音月'],
  [/乐([府曲器谱])/g, '月$1'],
  // 曲 qū＝弯；歌曲、一曲新词还是 qǔ。先吃叠词，否则「弯弯曲曲」会被下面的规则咬掉中间两字
  [/弯弯曲曲/g, '弯湾区区'],
  [/弯曲/g, '湾区'],
  [/曲项/g, '区项'],
  // 行 háng＝队列；不行、行走、运行还是 xíng
  [/一行白/g, '一杭白'],
  // 拼一拼：cnText 会把「2 行 2 列」写成「两行两列」，这里的行是 háng
  [/行(?=\s*[一二三四五六七八九十两]+\s*列)/g, '杭'],
  // 零星几处：磨坊 mò fáng（「坊」单看常被念 fāng，换「莫房」两个字的音都不会错）、
  // 声声不应人 yìng、牙齿结实 jiē
  [/磨坊/g, '莫房'],
  [/不应人/g, '不硬人'],
  [/结实/g, '接实'],
];
function ttsPoly(t){
  t = String(t);
  for(const [re,to] of TTS_POLY) t = t.replace(re,to);
  return t;
}
function stopVoice(){
  if(voiceEl){ try{ voiceEl.pause(); }catch(e){} }
  if(songEl){ try{ songEl.pause(); }catch(e){} }
}
// 暂停要把系统语音也掐掉：只 pause 掉 mp3，合成引擎还会把这一句念完
function hush(){
  stopVoice();
  // 跟唱的伴奏是 WebAudio 现合成的，pause 掉 <audio> 管不着它，得单独拆
  try{ AudioFX.endSong(); }catch(e){}
  // 真动物叫声是 <audio> 放的，离开那一屏/开始念句子时也要收掉
  try{ AudioFX.stopCalls(); }catch(e){}
  // 跟读录的是麦克风，不是 <audio>：退屏、锁屏、休息屏都要把轨道关掉
  try{ if(typeof repeatStop==='function') repeatStop(); }catch(e){}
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
