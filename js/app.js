// 奇趣乐园 · app.js —— 由 index.html 单文件按模块拆出，加载顺序见 index.html 底部的 script 标签
/* ================= 顶栏与全局事件 ================= */
$('#backBtn').innerHTML = icon('home',26);
$('#soundBtn').innerHTML = icon('soundOn',26);
$('#starIcon').innerHTML = icon('star',22);
$('#lockIcon').innerHTML = icon('lock',16);
$('#clockIcon').innerHTML = icon('clock',15);
$('#replayIcon').innerHTML = icon('refresh',20);
const modalNextIcon = $('#modalNextIcon');
if(modalNextIcon) modalNextIcon.innerHTML = icon('next',20);
$('#homeIcon2').innerHTML = icon('home',20);
$('#restLockIcon').innerHTML = icon('lock',20);
$('#restParentIcon').innerHTML = icon('lock',16);
$('#gateLock').innerHTML = icon('lock',56);
$('#startMascot').innerHTML = ART.bear('wave');
$('#homeMascot').innerHTML = ART.bear('happy');
const CHEER = ['你好呀！','一起玩吧！','点一点试试。','去认个字吧。','去比一比吧。','好多星星呀！','{n}，你来啦！','{n}今天想玩什么？'];
let mascotT = 0;
(function(){
  const el = $('#homeMascot');
  el.setAttribute('role','button');
  el.setAttribute('aria-label','和小熊打招呼');
  el.addEventListener('click', ()=>{
    el.innerHTML = ART.bear(pick(['cheer','wave']));
    AudioFX.pop(); FX.burstAt(el, 16, .85);
    speak(nm(pick(CHEER)));
    clearTimeout(mascotT);
    mascotT = setTimeout(()=>{ el.innerHTML = ART.bear('happy'); }, 1600);
  });
})();
$('#restMascot').innerHTML = ART.bear('sleep');
$('#restMoon').innerHTML = ART.moon();
$('#sceneSun').innerHTML = ART.sun();
$('#cloud1').innerHTML = ART.cloud();
$('#cloud2').innerHTML = ART.cloud();
$('#cloud3').innerHTML = ART.cloud();
$('#sceneHills').innerHTML = ART.hills();
(function sceneDots(){
  const scene = document.querySelector('.scene');
  for(let i=0;i<7;i++){
    const d = document.createElement('span');
    d.className='dot';
    const sz = rnd(10,26);
    d.style.cssText='width:'+sz+'px;height:'+sz+'px;left:'+rnd(2,94)+'%;top:'+rnd(8,80)+'%;background:'+pick(PALETTE)+';animation-delay:'+rnd(0,6)+'s';
    scene.appendChild(d);
  }
})();
function renderSoundBtn(){ $('#soundBtn').innerHTML = icon(S.sound?'soundOn':'soundOff',26); }
$('#soundBtn').addEventListener('click', ()=>{
  S.sound = !S.sound; save(); renderSoundBtn();
  if(!S.sound){
    // 静音是当场收声：跟唱旋律和成品演唱不走 speak/AudioFX 的同一把闸，
    // 单靠 hush 只停了 <audio>，Rhyme.playing 还挂着「停止」，演唱那条结算定时器
    // 到点还会发星星。先把这一屏的歌彻底停掉，按钮和奖励都落回未开始
    if(current==='rhyme') stopRhyme();
    hush(); toast('已静音');
  }
  else{ AudioFX.click(); toast('声音已开启'); }
});
$('#backBtn').addEventListener('click', ()=>{ AudioFX.click(); backStep(); });
$('#parentEntry').addEventListener('click', ()=>{ AudioFX.click(); openGate(()=>{ go('parent'); }); });
function launchGame(id){
  if(id==='stickers'){ go('stickers'); speak(nm('{n}的收藏册。')); }
  else if(id==='shop'){ go('shop'); speak(nm('{n}的星星小铺。')); }
  else if(id==='music'){ go('music'); renderMusic(); }
  else if(id==='memory'){ enterMemory(); }
  else if(id==='feed'){ enterFeed(); }
  else if(id==='puzzle'){ enterPuzzle(); }
  else if(id==='story'){ renderStoryList(); }
  else if(id==='poem'){ renderPoemList(); }
  else if(id==='rhyme'){ renderRhymeList(); }
  else if(id==='hanzi'){ renderHanziList(); }
  else enterGame(id);
}
$('#gameGrid').addEventListener('click', e=>{
  const card = e.target.closest('[data-game]');
  if(!card) return;
  AudioFX.click();
  launchGame(card.dataset.game);
});
// 小熊说的「今天推荐」得能直接点进去：推荐角标常常在屏幕外，
// 孩子只会戳脸旁边那句话，戳了没反应就以为坏了
$('#heroBubble').addEventListener('click', ()=>{
  const rec = S.today.rec;
  if(!rec) return;
  AudioFX.click();
  launchGame(rec);
});
// 题目上方那只小熊和气泡本身就是「再讲一遍」：孩子最先戳的是画，不是右边那个小喇叭。
// 气泡里答对后会换成「为什么对」，所以念的是当前气泡上的字，跟喇叭同一个口径
document.addEventListener('click', e=>{
  const row = e.target.closest('.prompt-row');
  if(!row || e.target.closest('[data-action="replay"]')) return;
  const b = row.querySelector('.prompt-bubble');
  if(!b) return;
  AudioFX.click();
  speak(b.textContent.trim());
});
$('#agePill').addEventListener('click', e=>{
  const b = e.target.closest('[data-age]');
  if(!b || b.dataset.age===S.age) return;
  // 换年龄档后，今天那批推荐（故事/诗/歌/字）是按旧档挑的，清掉等下次进列表重抽
  S.age = b.dataset.age; S.today.picks = {}; save(); renderAgePill(); renderHomeChips(); syncTtsRate(); AudioFX.click();
  toast(S.age==='small'?'已切换：2-3岁 宝宝模式':'已切换：4-5岁 挑战模式');
});
// 首页「接着听」：按钮上只写 kind:id，位置以存档里的 resume 为准（防止屏幕上的旧按钮点了跳到别处）
$('#homeChips').addEventListener('click', e=>{
  const b = e.target.closest('[data-resume]');
  if(!b) return;
  const r = S.resume;
  const cut = b.dataset.resume.indexOf(':');
  const kind = b.dataset.resume.slice(0, cut), id = b.dataset.resume.slice(cut + 1);
  // 按钮上的 id 只是线索，真正能不能去要按当前年龄档再核一次：
  // 切档后来不及重画、或别的入口留下的旧按钮，都不能把进阶内容放进来
  const rt = resumeTarget();
  if(!rt || rt.kind!==kind || rt.id!==id) return;
  if(!r || r.kind!==kind || r.id!==id) return;
  AudioFX.click();
  if(kind==='story'){ go('story'); openStory(id, r.at); }
  else if(kind==='poem'){ go('poem'); openPoem(id, r.at); }
});
// 两岁多的孩子第一反应是戳那只招手的小熊，不是读「点我开始玩」。
// 整个开机屏都当成开始按钮：戳哪儿都能进去，别让第一下就落空
function startApp(){
  if(current!=='start') return;
  AudioFX.unlock(); AudioFX.success();
  go('home');
  if(!welcomed){ welcomed=true; speak('想玩什么？'); }
}
$('#startBtn').addEventListener('click', startApp);
document.querySelector('[data-screen="start"]').addEventListener('click', startApp);
document.addEventListener('pointerdown', ()=>AudioFX.unlock(), {once:true});
// 安卓壳的返回键先交给这里：返回 'exit' 才真正退出
window.__qBack = function(){
  if(restActive) return 'stay';
  if($('#gate').classList.contains('show')){ closeGate(); return 'ok'; }
  if($('#celebrate').classList.contains('show')){ $('#celebrate').classList.remove('show'); go('home'); return 'ok'; }
  if(current==='home' || current==='start') return 'exit';
  AudioFX.click();
  backStep();
  return 'ok';
};

/* ================= 时间统计 ================= */
const KID_SCREENS = ['home','animals','colors','counting','shapes','pattern','compare','sort','math','shadow','mix','order','listen','feed','puzzle','music','stickers','memory','story','poem','rhyme','hanzi','shop'];
const gateEl = $('#gate');
// 时长按 performance.now() 的真实流逝累计，不再「一次 tick 加一秒」（审查第八批）：
// 主线程被语音引擎、音频解码或 GC 抢住时 setInterval 的迟到次会被合并掉，实测真实 20 秒里
// 一次卡死 5 秒只记进 16 秒（少算 4.0s = 20%），家长设的 15 分钟其实一路放到 18 分钟。补数上限 5 秒，
// 免得渲染进程被冻过一大段后回来一口气把几小时记进「今日已用」
let lastReal = perfMs(), realAcc = 0, saveAcc = 0;
setInterval(()=>{
  const now = perfMs();
  let dms = now - lastReal;
  lastReal = now;
  adoptIfRemote();   // 另一个窗口写过存档 → 先跟上那一份，再拿自己这份继续算时长（第九批）
  if(document.hidden){ realAcc = 0; return; }
  if(!(dms > 0)) dms = 0;
  if(dms > 5000) dms = 5000;
  if(S.today.date!==todayStr()){ rollDay(); if(current==='home') renderHome(); }
  if(current==='parent'){ updateParentLive(); realAcc = 0; return; }
  if(restActive || gateEl.classList.contains('show')){ realAcc = 0; return; }
  if(!KID_SCREENS.includes(current)){ realAcc = 0; return; }
  realAcc += dms;
  const add = Math.floor(realAcc / 1000);
  if(add <= 0) return;
  realAcc -= add * 1000;
  const firstSec = S.today.seconds === 0;
  S.today.seconds += add;
  if(firstSec) streakMark(todayStr());   // 当天第一次有使用就打卡，连击天数不再靠数归档
  if(GAME_IDS.includes(current)) S.today.per[current].sec += add;
  if(current==='home') renderHomeTime();
  saveAcc += add;
  if(saveAcc >= 10){ saveAcc = 0; save(); }
  const limit = S.limitMin>0 ? (S.limitMin+S.extraMin)*60 : 0;
  if(limit>0 && S.today.seconds>=limit) showRest();
}, 1000);
window.addEventListener('pagehide', saveNow);
// 切到后台、锁屏、下拉通知栏：声音不能还在念，壳子里 onPause 冻住 JS 之前就没人收声了。
// 光收声还不够：故事/诗词的接力、儿歌跟唱、汉字的演变都是定时器链，系统会把它们冻住再一起
// 放回来，回到屏幕时就会「没声地」往前跳一段。这里先断链、把按钮落回「继续」，回前台由孩子
// 自己按，不能默默往下念。答题屏（is-quiz）不动：答对后的完成回调还得靠它把星星补上。
function pauseForBackground(){
  try{
    if(current==='story'){ Story.seq++; Story.playing=false; paintStoryBtn(); }
    else if(current==='poem'){ Poem.seq++; Poem.playing=false; repeatStop(); paintPoemBtn(); }
    else if(current==='rhyme'){ stopRhyme(); }
    else if(current==='music'){ stopAuto(true); }
    else if(current==='hanzi' && !$('#wrap-hanzi').classList.contains('is-quiz')){
      clearTimers(); Hanzi.playing=false;
      // 变一变正好演到「古字飘过去」那一半：负责把 morph-a 摘掉的定时器被清了，
      // 回到前台会停在古文字盖住今字的半截画面。这里顺手收干净
      document.querySelectorAll('#wrap-hanzi .hz-stage.morph-a').forEach(el=>el.classList.remove('morph-a'));
    }
    // 拖到一半被系统切走时不一定派 pointercancel：ghost 和 taken 会留在原处，
    // 回来点食物全被 feedDrag 挡住。和休息屏一样当场收掉
    feedDrag = null;
    document.querySelectorAll('.feed-ghost').forEach(n=>n.remove());
    document.querySelectorAll('#wrap-feed .feed-food.taken').forEach(n=>n.classList.remove('taken'));
    const hotDrop = $('#feedDrop'); if(hotDrop) hotDrop.classList.remove('hot');
  }catch(e){}
  hush(); saveNow();
}
window.__qPause = pauseForBackground;   // 安卓壳 onPause 时直接调这个（老壳没有就退回 hush+saveNow）
// 另一个窗口写过存档、本窗口跟随那一份（审查第九批）。屏幕上的数当场要跟上：星星牌、皮肤花纹、
// 首页时长、家长中心那页都是渲染时从 S 现读的，不重渲就会一直显示接管前的旧数字
window.__qAdopt = function(){
  try{
    updateStars(true); applyTheme(); applyPattern(); renderSoundBtn();
    if(current==='parent') renderParent(); else if(current==='home') renderHome();
  }catch(e){}
};
// 后台标签的定时器会被浏览器压到一分钟一次，靠 tick 接管太慢；切回这一屏时当场对一次账
document.addEventListener('visibilitychange', ()=>{ if(document.hidden) pauseForBackground(); else adoptIfRemote(); });

/* ================= 启动 ================= */
applyTheme();
applyPattern();
syncTtsRate();
applyOrient();
reconcileLearned();
checkAch();
renderHome();
renderSoundBtn();
updateStars();
FX.resize();
/* 横屏检测：版式由 CSS 媒体查询自动切换，这里同步标记，便于排查与扩展 */
const landMQ = matchMedia('(orientation: landscape)');
function syncOrientation(){ document.documentElement.dataset.layout = landMQ.matches ? 'land' : 'port'; }
syncOrientation();
if(landMQ.addEventListener) landMQ.addEventListener('change', syncOrientation);
else if(landMQ.addListener) landMQ.addListener(syncOrientation);
window.addEventListener('resize', syncOrientation);
window.__q = {S, go, enterGame, completeGame, showRest, openGate, renderParent};
if('serviceWorker' in navigator && (location.protocol==='https:' || location.hostname==='localhost' || location.hostname==='127.0.0.1')){
  window.addEventListener('load', ()=>{ navigator.serviceWorker.register('sw.js').catch(()=>{}); });
}
