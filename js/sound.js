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
  // ===== 跟唱编曲：八音盒现场合成（照 WorkBuddy 流程 B 的配方：正弦基频 + 2/3 次谐波，
  // 短起音、指数衰减、按音符时值收尾，一条短延迟给"叮咚"余韵）。纯旋律、不垫和弦不拍手——
  // 之前垫三和弦+拍手反而把调子糊住，听不出旋律。全现场合成，一个字节音频都不占 =====
  let songTrack = null;
  function kill(n){ try{ if(n.stop) n.stop(0); }catch(e){} try{ n.disconnect(); }catch(e){} }
  function beginSong(){
    const c = ensure(); if(!c) return null;
    endSong();
    const out = c.createGain(); out.gain.value = 1;
    let head = out;
    if(c.createDynamicsCompressor){
      const k = c.createDynamicsCompressor();
      k.threshold.value = -10; k.ratio.value = 2.5;
      out.connect(k); head = k;
    }
    head.connect(master);
    // 八音盒余韵：一条短延迟（约 55ms、反馈很小），给每个音拖一点"叮咚"尾巴
    const echo = c.createDelay(1.0); echo.delayTime.value = .055;
    const fb = c.createGain(); fb.gain.value = .18;
    const wet = c.createGain(); wet.gain.value = .22;
    out.connect(echo); echo.connect(fb); fb.connect(echo); echo.connect(wet); wet.connect(out);
    songTrack = {c, t0:c.currentTime+.14, out, nodes:[echo, fb, wet]};
    return songTrack;
  }
  // 收尾时先淡出再拆节点，不然最后一个音还没响完就被掐掉
  function endSong(){
    const tr = songTrack; if(!tr) return;
    songTrack = null;
    try{
      const t = tr.c.currentTime;
      tr.out.gain.setValueAtTime(tr.out.gain.value,t);
      tr.out.gain.linearRampToValueAtTime(.0001,t+.3);
    }catch(e){}
    const nodes = tr.nodes; tr.nodes = [];
    setTimeout(()=>{ nodes.forEach(kill); try{ tr.out.disconnect(); }catch(e){} },420);
  }
  // 一个音 = 敲一下钢片琴：基频 + 2、3 次谐波（幅度 1 / .35 / .15，WorkBuddy 配方）不动。
  // 改的只有包络。原来从峰值一路指数衰减到 .0005，落点在 dur+.15 —— 实测（第三十八批）一个音
  // 在自己的时值走到 55% 时就已经掉到峰值的 10%（−20dB），句内相邻两音之间的包络谷中位数只剩
  // 峰值的 0.7%（≈−43dB）：音还没到下一拍就先哑了，旋律听成一截一截的「哒、哒、哒」，
  // 每一拍后面都拖着半拍的空档——家长说的「不要加额外的停顿」「不像歌」有一半是这个。
  // 现在把「时值末尾的地板」抬到峰值的 MBOX_SUSTAIN 倍（打击乐质感靠的还是那 3ms 起音和
  // 谐波配比，没动），尾音照旧在 dur+.15 收干净，音头之间仍能分辨（第二十二道门 R1/R2 实测）。
  const MBOX_SUSTAIN = .06;
  function musicbox(tr,f,at,dur,vol){
    const c = tr.c, t = tr.t0+at;
    const end = t + dur + .15;
    [[1,1],[2,.35],[3,.15]].forEach(pt=>{
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.value = f*pt[0];
      g.gain.setValueAtTime(.0001,t);
      g.gain.linearRampToValueAtTime(vol*pt[1], t+.003);
      g.gain.exponentialRampToValueAtTime(vol*pt[1]*MBOX_SUSTAIN, t+dur);
      g.gain.exponentialRampToValueAtTime(.0005, end);
      o.connect(g); g.connect(tr.out); o.start(t); o.stop(end+.03);
      tr.nodes.push(o,g);
    });
  }
  function arrange(lines, opt){
    const o = opt || {};
    const beat = o.beat || .48;
    // 停顿一律由谱面给：音符的音高写 0/null 就是休止——不敲琴、不亮字，写几拍停几拍。
    // 第三十八批删掉了原来「句末自动补到整拍」那两行：实测 48 首里有 56 处这样凭空多出来的
    // 空档、合计 15.4 秒、平均每处 275ms（卖报歌一首就 15 处），孩子听到的「唱一句断一下」
    // 就是它。补齐整拍改成曲谱自己的事（每句时值总和必须是整拍，第二十二道门 S4/S5 守着），
    // 想停就明明白白写在谱上，代码不再替歌决定哪儿该停。
    const tr = beginSong();
    const starts = [];
    let t = 0;
    for(const ln of lines){
      starts.push(t);
      for(const nt of ln.notes){
        const dur = (nt[1]||1)*beat;
        if(nt[0] && tr) musicbox(tr,nt[0],t,dur,.4);
        t += dur;
      }
    }
    return {starts, total: t};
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
  // 每条录音解出来量到的实际峰值（dBFS，越负越轻）：家长中心「声音来源」那句拿它向家长
  // 承诺峰值上限，所以重录/换文件必须连同这张表一起复核（tools/_sound-credit-check.mjs V13/V14
  // 逐条把它对回 audio/z_*.mp3 的真实字节，说假话或随手放宽都当场红）。
  const CALL_PEAK_DB = {cat:-4.47,dog:-4.12,duck:-4.36,cow:-4.37,frog:-4.45,lion:-4.22,bear:-4.45,rabbit:-4.74,tiger:-4.07,bird:-4.54,goose:-4.29,monkey:-4.36,horse:-4.42,pig:-3.47};
  // ===== 人声仿声 =====
  // 第四十批给每只动物加了一条**人声**的叫声（走现成 TTS 管线：APK 里是系统中文语音，pitch 已抬到 1.2），
  // 因为那 14 条录音里狮子 125Hz、小鸟 727Hz、兔子 696Hz 音高落在童声区外头，孩子天生跟不了
  // （f0 表见 docs/当前状态.md §2.57 ⑦）。第四十一批用户定夺「**只留人声，录音先去掉**」：
  // 动物乐园与喂一喂里孩子听到的"这一声"就是下面这个人声，`audio/z_*.mp3` 仍在包内、清单与署名照旧，
  // 只在系统语音根本不可用时才退回录音/合成音（见 `call()`）。
  // 键集必须与 CALL_FILE 一字不差（tools/_cry-check.mjs C1 钉住）：漏一条，那一屏就没声音了。
  // 小鱼不在这两张表里，也不该在：真鱼不发这种声，给孩子编一个「鱼叫」就是教错他。
  const CALL_CHANT = {
    cat:['喵喵','喵喵'],
    dog:['汪汪','汪汪'],
    duck:['嘎嘎','嘎嘎'],
    goose:['哦哦','哦哦'],
    cow:['哞哞','哞哞'],
    pig:['哼哼','哼哼'],
    horse:['哒哒','哒哒'],
    frog:['呱呱','呱呱'],
    bird:['叽叽','喳喳'],
    monkey:['吱吱','吱吱'],
    lion:['吼','吼'],
    tiger:['嗷呜','嗷呜'],
    bear:['嗷嗷','嗷嗷'],
    rabbit:['咕噜','咕噜'],
  };
  // 第一声前的起手空 / 两声之间留给孩子跟着叫的一拍。一声该占多久由字数和这一档的语速算：
  // 小档引擎被压到 0.85 倍速，同样的「汪汪」要念得更久，不留够下一声就叠上去了
  // （第四十一批按用户定夺从 620 收到 420：三声改两声 + 气口缩短，一局少等约 2.4 秒）
  const CRY_LEAD_MS = 140, CRY_GAP_MS = 420;
  function cryMs(w){ return Math.round((180 + w.length*260) / ttsRate()); }
  // 放一遍仿声，返回它占用的毫秒数（不含 at 那段起始延迟）。at 用来排在录音/夸奖之后——
  // 早叫完再开口，「吼」的头一个字才不会埋在录音尾巴里（和第三十八批那条同一形状）
  function chant(name, at){
    const ws = CALL_CHANT[name];
    if(!ws || !S.sound) return 0;
    const lead = at || 0;
    let t = lead + CRY_LEAD_MS;
    for(let i = 0; i < ws.length; i++){
      const w = ws[i], when = t;
      later(()=>{ if(S.sound) speakSeq(w + '！'); }, when);
      t += cryMs(w) + (i === ws.length - 1 ? 0 : CRY_GAP_MS);
    }
    return Math.round(t - lead);
  }
  // 这台设备有没有可用的朗读引擎：APK 里是原生那座桥（`AndroidTts`），网页/浏览器里是 speechSynthesis。
  // 判的是"能不能开口"（对象在、speak 是个函数）而不是"in window"——有的 WebView 挂了个空壳上去，
  // 按 in 判会以为有嗓子、结果一声不出，录音那条兜底就永远走不到。
  // 系统语音被禁用/没装中文包时原生桥仍在但念不出（MainActivity 会弹那条「系统语音引擎不可用」），
  // JS 侧探不到那一步——所以这里只管"有没有桥"，真机听不听得见归 §4.1 那条清单
  function ttsReady(){ return !!window.AndroidTts || !!(window.speechSynthesis && typeof window.speechSynthesis.speak === 'function'); }
  // 「这一声动物叫」的总入口（第四十一批，用户定夺「只留人声，录音先去掉」）：
  // 人声仿声优先 → 没有朗读引擎才退回真录音 → 连录音都放不出才退回合成的仿叫声。
  // 返回占用的毫秒数（0 = 一声不出），调用方拿它排后面的夸奖与下一题
  function call(name, at){
    if(!S.sound) return 0;
    if(ttsReady() && CALL_CHANT[name]) return chant(name, at);
    // 必须写 AudioFX.animal 而不是裸 animal()：animal 只是下面那个 return {} 上的方法名，
    // 在本 IIFE 里根本没有这个变量——裸调是 ReferenceError，`node --check` 查不出来，
    // 只有真走到这条兜底（设备没有朗读引擎）才炸，所以在这儿钉一行
    const go = ()=>AudioFX.animal(name);
    if(!at){ return Math.round(go()*1000); }
    later(go, at);
    return Math.round((CALL_SECONDS[name] || 1.7) * 1000);
  }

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
    // 人声仿声：动物乐园/喂一喂答对后带孩子跟一遍（真录音孩子跟不了，见上面那张表的注释）
    chant, call, ttsReady, cryStats(){ return { table:CALL_CHANT, lead:CRY_LEAD_MS, gap:CRY_GAP_MS, one:cryMs }; },
    // 家长中心「声音来源与许可」那一句要照着这两张表说话（不是 hasReal：那一张会在文件读坏时被删条目）
    callStats(){ return {seconds: CALL_SECONDS, peakDb: CALL_PEAK_DB}; },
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
            // 被下一声 stopCalls 掐掉时 play() 会抛 AbortError：那只是这一声被抢了，
            // 文件本身好好的。照旧当「文件坏了」删表，这只动物整局就再也放不出真录音了
            if(pr && pr.catch) pr.catch(e=>{ if(isAbort(e)) return; delete CALL_FILE[name]; delete callEls[name]; });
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
  // 真实毫秒：墙钟一倒拨，now-lastSayAt 变成大负数，同一句会被判成「刚刚念过」而吞掉
  // （第九批实测：倒拨一小时后的第一句「对啦」直接不出声，且这个标记要等墙钟追回来才更新）
  const now = perfMs();
  const dup = !!t && t===lastSay && now-lastSayAt<900;
  lastSay = t; lastSayAt = now;
  return dup;
}
// play() 被新的 src 抢掉时抛 AbortError：那一句其实已经在播了，再退回系统语音就成了两句叠着念
function isAbort(e){ return !!(e && e.name==='AbortError'); }
/* ================= 「这一句真念完了」 ================= */
// 审查第四十三批（用户定夺走 TTS 完成回调那条路）。此前全站几十处「等念完再往下走」只有一个来源：
// sayMs() 按字数估（长句实测偏 8~9%）——估短了下一句压上一句的尾字，估长了就是第四十二批实测那
// 4~8 秒干等。现在两边都接真信号：网页版听 SpeechSynthesisUtterance 的 onstart/onend/onerror，
// APK 里由 MainActivity 的 UtteranceProgressListener 回抛 window.__ttsNote(号,'s'|'e')。
// 两条纪律：① 只认「先报过 onStart 的那一句」的结束——设备上压根没造出嗓子时有的实现会直接派一个
// onend，认了就当场跳题（数数屏会把「三条」念成「三」）；② 保险丝按估时排的那个数**一字没动**，
// 引擎不回报也只是退回改前的行为，绝不会停死在一屏。被掐掉的那一句（换题、暂停、hush）不算念完。
let ttsUid = 0, ttsStart = [], ttsPend = {};
function ttsId(){ return 't' + (++ttsUid); }
// 调用方手里的那个小把手：speakCn(text, h) 把号写进去，sayNext(..., h) 再把收尾函数挂上，
// 两头谁先到都不挑顺序（动物乐园那句夸奖是等叫声放完才开口的，号比等待晚到）
function speakHandle(){ return {id:0, fn:null}; }
function ttsWatch(sp, fn){
  if(!sp || !fn) return;
  if(typeof sp === 'object'){ if(sp.id) ttsPend[sp.id] = fn; else sp.fn = fn; }
  else ttsPend[sp] = fn;
}
function ttsVoid(){ ttsPend = {}; }
function ttsNote(id, kind){
  if(!id) return;
  const at = ttsStart.indexOf(id);
  if(kind === 's'){ if(at < 0) ttsStart.push(id); if(ttsStart.length > 12) ttsStart.shift(); return; }
  if(at < 0) return;                      // 没开过口的「结束」不当成念完
  ttsStart.splice(at, 1);
  const fn = ttsPend[id];
  delete ttsPend[id];
  if(fn) try{ fn(); }catch(e){}
}
window.__ttsNote = ttsNote;
// 递一句给引擎，返回这一句的号（0 = 这条路没走通，等待方就只按估时走）
function ttsSend(text, h, addMode){
  const id = ttsId();
  if(h){ h.id = id; if(h.fn) ttsPend[id] = h.fn; }
  const A = window.AndroidTts;
  if(A){
    // 老壳子没有 ...Cb 那两个方法：照旧走不带回调的 speak/enqueue，等待方退回估时，行为同改前
    const cb = A[addMode ? 'enqueueCb' : 'speakCb'];
    const plain = addMode ? A.enqueue : A.speak;
    try{
      if(typeof cb === 'function'){ cb.call(A, text, id); return id; }
      if(typeof plain === 'function'){ plain.call(A, text); return id; }
      // 桥在却没这两个方法（或抛了）：照改前那样落回网页版那条路，别在这儿把句子吞掉
    }catch(e){}
  }
  if(!('speechSynthesis' in window)) return 0;
  try{
    if(!addMode) speechSynthesis.cancel();   // 排队那一串不能 cancel，cancel 会连队列一起清掉
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'zh-CN'; if(zhVoice) u.voice = zhVoice;
    u.rate = ttsRate(); u.pitch = 1.25; u.volume = 1;
    u.onstart = ()=>ttsNote(id, 's');
    u.onend = ()=>ttsNote(id, 'e');
    u.onerror = ()=>ttsNote(id, 'e');
    speechSynthesis.speak(u);
    return id;
  }catch(e){ return 0; }
}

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
function speak(text, key, h){
  if(!S.sound) return 0;
  if(dupSay(text)) return 0;
  hush();
  // 真人音频优先：audio/<key>.mp3 存在就播它，加载失败自动退回系统 TTS
  if(key){
    try{
      if(!voiceEl) voiceEl = new Audio();
      offVoice();
      voiceEl.src = 'audio/'+key+'.mp3';
      const pr = voiceEl.play();
      // mp3 这条路自己有 onended 可用，不占这个号（调用方要等的是这条音频，交给 speakThen）
      if(pr && pr.catch) pr.catch(e=>{ if(!isAbort(e)) speakTts(text, h); });
      return 0;
    }catch(e){}
  }
  return speakTts(text, h);
}
// 整首连着放时用音频真实时长接力：按字数估会把句间拖出长空白，宝宝就走了神
// 合成音频两头是静音：诗词那条声音尾巴 0.63~0.69s、故事那条 0.90~0.98s，开头还各有约 0.2s
// （1296 条实测，脚本 tools/audio-silence.mjs）。接力时刻得把这截静音刨掉，调用方给的间隔才
// 等于孩子真正听到的空白。扣掉的数按最短的几条取，宁可多空一点也不削掉尾字。
const SAY_MUTE = { s:1000, d:810 };
function sayCut(key, full){
  const cut = SAY_MUTE[key && key.charAt(0)==='s' ? 's' : 'd'];
  return Math.max(400, Math.round(full) - cut);
}
function speakThen(text, key, onEnd, ms){
  let settled=false, h=null;
  const vh = speakHandle();   // 走 TTS 兜底时这一句的号：真念完就提前接力，报不回来仍有保险丝
  const fin=()=>{ if(settled) return; settled=true; if(h){ clearTimeout(h); h=null; } if(onEnd) onEnd(); };
  const arm=mm=>{ if(h) clearTimeout(h); h=later(fin, mm); };
  const off=offVoice;
  const back=()=>{ off(); speakTts(text, vh); arm(sayMs(text)); ttsWatch(vh, fin); };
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
  speakTts(text, vh);
  arm(sayMs(text));
  ttsWatch(vh, fin);
}
function speakTts(text, h){
  text = ttsPoly(cnText(text));   // 数字换成汉字、多音字换成同音单音字，都是进引擎前这一步
  // 系统语音不会自己去动 <audio>：正在念的 mp3 和正在唱的歌都得先停下，否则两句并一句
  stopVoice();
  return ttsSend(text, h, false);
}
// 连着报一串（数鱼「一条、两条、三条」）要用排队，不能用 speakTts：安卓那边是 QUEUE_FLUSH，
// 后一句会把前一句拦腰掐掉。一句要念多久随字数和语速变，JS 里算的间隔开多大都总会撞上一次的
// 「尾巴还没念完」，听着就是「条」字只念一半。排队交给引擎自己接，间隔只管和动画对齐，
// 念得比动画慢也只是整体往后拖一点，不会切字。暂停/换页调的 cancel 会连队列一起清掉。
function speakSeq(text, h){
  if(!S.sound) return 0;
  text = ttsPoly(cnText(text));
  return ttsSend(text, h, true);   // addMode：不 cancel，浏览器/引擎自己排着念完
}
// 下一题的语音会把上一句拦腰截断（TTS 是 flush 模式），所以停留时间要按字数留够。
// 引擎是按年龄压过速的（small .85 / big .95），估时得同样除回来：不补偿的话 2-3 岁档
// 每句都短估约 18%，下一句正好压在上一句的尾巴上，「一条、两条」就念成「一条、两」
function sayMsTts(text){ return Math.round(sayMsBase(text) / (ttsRate())); }
// 合成录音是按 Edge 的 -12% 做的，跟 S.age 那个倍速没关系。仓库里 PD 表实测 291 条正文句：
// 真实时长和 sayMsBase 的平均差 0.5%，除上倍速就多算 17.6%，静音档会让每页多站两秒
function sayMsBase(text){ return 700 + text.length*260; }
// 静音时根本没有任何声音要等（speak/speakSeq 直接 return），除倍速就是白等：small 档一句 12 字的
// 夸奖要多站约 670ms，答题、汉字岛、音乐结算全都受影响。所以这里跟着开关走，别指望每个调用点自己记得
function sayMs(text){ return Math.round(S.sound ? sayMsTts(text) : sayMsBase(text)); }
// 等语音念完再往下走的那一截要登记给 ui.js 的 waitSkip：孩子戳一下屏幕就该立刻推进，不用干等
// （run 里先摘登记，到点自己走完的情况才不会留下一个能多推一题的旧钩子）
// 第四个参数 sp 是说话那一句还回来的号（speakCn/speak 的返回值，或 speakHandle() 那个把手）：
// 引擎真念完就提前走。不传、或引擎不回报、或那一句根本没开过口——一律照改前按 sayMs 估时走。
function sayNext(next, text, min, sp){
  let done=false, t=0;
  const run = ()=>{ if(done) return; done=true; clearTimeout(t); dropWait(); next(); };
  t = later(run, Math.max(min||0, sayMs(text)));
  setWait(t, run);
  ttsWatch(sp, run);
}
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
// 返回这一句的朗读号（0 = 没递出去），调用方拿它去接「念完就走」：sayNext(next, 那句, 地板, 号)
function speakCn(text, h){ return speak(cnText(text), '', h); }
/* 多音字纠音。系统中文引擎认不出「一个动作、一个名物」两读的字：实测把「数星星数到几」
   第二个数念成 shù（四声），孩子跟着学就把音学错了。做法是进引擎前把该念某个音的那个字，
   换成**同音且只有一个读音**的字（数→鼠、朝→招、还→环…），屏幕上仍是原字，只有语音受影响；
   字字等长，sayMs 的估时也不变。
   规则只写「这个搭配在这本内容里基本不可能有第二种读法」的，宁可漏掉也别改错——改错是把本来
   念对的那句念坏。所以每条都盯死上下文（数后跟「到/星/不…」才算动词，「数字」「两位数」不动）。
   注意：故事/诗词的正文走的是 audio/ 里的成品录音，纠音表管不到已经合成好的那 1296 条。 */
const TTS_POLY = [
  // 数 shǔ＝清点；数字、数据、两位数、计数器还是 shù，不进表
  // 补的三个：鸭/蛤是《数鸭子》《数蛤蟆》两个标题（走 TTS，念成 shù 就成名词了），
  // 着是「数着自己的脚步」「数着小星星」两句故事正文（缺录音回退 TTS 时才会用到）
  [/数(?=[星一到来不完过清颗去呀啊鸭蛤着什越])/g, '鼠'],
  [/鼠一数/g, '鼠一鼠'],
  [/(再|要|去|头|没|的)数(?=$|[，。！？、；：])/g, '$1鼠'],
  // 数数＝shǔ shù（头一个数是清点动词）；「数数划掉的还剩几个」引擎容易把头一个念成 shù
  [/数(?=数)/g, '鼠'],
  // 弹 tán＝弹奏（弹完啦、弹下去，都是 TTS-only 的游戏话术）；子弹、弹弓、炮弹还是
  // dàn，语料里没有，但规则仍钉死上下文，不碰 dàn 词
  [/弹(?=[完下])/g, '谈'],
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
  ttsVoid();      // 被掐掉的这一句不许再当成「念完了」把流程往前推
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
// 朗读语速只跟年龄档走：这四个数原先散写在四处（两次 u.rate、一次估时、一次原生 setRate），
// 改一处漏三处。家长中心那张「分龄适配」卡写的 0.85 / 0.95 现在引 TTS_RATE 现算，
// _design-check T9 对账（并禁止这四处再散写字面量）、_skill-check S9 钉住「语速只跟年龄档走」
const TTS_RATE = {small:.85, big:.95};
function ttsRate(){ return S.age==='small' ? TTS_RATE.small : TTS_RATE.big; }
function syncTtsRate(){
  try{ if(window.AndroidTts && window.AndroidTts.setRate) window.AndroidTts.setRate(ttsRate()); }catch(e){}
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
