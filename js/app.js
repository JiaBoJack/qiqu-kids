// 奇趣乐园 · app.js —— 由 index.html 单文件按模块拆出，加载顺序见 index.html 底部的 script 标签
/* ================= 顶栏与全局事件 ================= */
$('#backBtn').innerHTML = icon('home',26);
$('#soundBtn').innerHTML = icon('soundOn',26);
$('#starIcon').innerHTML = icon('star',22);
$('#lockIcon').innerHTML = icon('lock',16);
$('#clockIcon').innerHTML = icon('clock',15);
$('#replayIcon').innerHTML = icon('refresh',20);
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
  if(!S.sound){ stopVoice(); try{speechSynthesis.cancel();}catch(e){} try{window.AndroidTts&&window.AndroidTts.cancel();}catch(e){} toast('已静音'); }
  else{ AudioFX.click(); toast('声音已开启'); }
});
$('#backBtn').addEventListener('click', ()=>{ AudioFX.click(); go('home'); });
$('#parentEntry').addEventListener('click', ()=>{ AudioFX.click(); openGate(()=>{ go('parent'); }); });
$('#gameGrid').addEventListener('click', e=>{
  const card = e.target.closest('[data-game]');
  if(!card) return;
  AudioFX.click();
  const id = card.dataset.game;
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
});
$('#agePill').addEventListener('click', e=>{
  const b = e.target.closest('[data-age]');
  if(!b || b.dataset.age===S.age) return;
  S.age = b.dataset.age; save(); renderAgePill(); syncTtsRate(); AudioFX.click();
  toast(S.age==='small'?'已切换：2-3岁 宝宝模式':'已切换：4-5岁 挑战模式');
});
$('#startBtn').addEventListener('click', ()=>{
  AudioFX.unlock(); AudioFX.success();
  go('home');
  if(!welcomed){ welcomed=true; speak('想玩什么？'); }
});
document.addEventListener('pointerdown', ()=>AudioFX.unlock(), {once:true});
// 安卓壳的返回键先交给这里：返回 'exit' 才真正退出
window.__qBack = function(){
  if(restActive) return 'stay';
  if($('#gate').classList.contains('show')){ closeGate(); return 'ok'; }
  if($('#celebrate').classList.contains('show')){ $('#celebrate').classList.remove('show'); go('home'); return 'ok'; }
  if(current==='home' || current==='start') return 'exit';
  AudioFX.click(); go('home'); return 'ok';
};

/* ================= 时间统计 ================= */
const KID_SCREENS = ['home','animals','colors','counting','shapes','pattern','compare','shadow','mix','order','listen','feed','puzzle','music','stickers','memory','story','poem','rhyme','hanzi','shop'];
const gateEl = $('#gate');
setInterval(()=>{
  if(document.hidden) return;
  if(S.today.date!==todayStr()){ archiveDay(); if(current==='home') renderHome(); }
  if(current==='parent'){ updateParentLive(); return; }
  if(restActive || gateEl.classList.contains('show')) return;
  if(!KID_SCREENS.includes(current)) return;
  S.today.seconds++;
  if(GAME_IDS.includes(current)) S.today.per[current].sec++;
  if(current==='home') renderHomeTime();
  if(S.today.seconds%10===0) save();
  const limit = S.limitMin>0 ? (S.limitMin+S.extraMin)*60 : 0;
  if(limit>0 && S.today.seconds>=limit) showRest();
}, 1000);
window.addEventListener('pagehide', saveNow);
document.addEventListener('visibilitychange', ()=>{ if(document.hidden) saveNow(); });

/* ================= 启动 ================= */
applyTheme();
syncTtsRate();
applyOrient();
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
