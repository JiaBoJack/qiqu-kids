// 奇趣乐园 · core.js —— 由 index.html 单文件按模块拆出，加载顺序见 index.html 底部的 script 标签

'use strict';
/* ================= 基础工具 ================= */
const $ = s => document.querySelector(s);
const app = $('#app');
const PALETTE = ['#FF6B6B','#FF9F1C','#FFC53D','#6BCB3D','#4CC9F0','#4361EE','#9B5DE5','#FF70A6'];
const REDUCED = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const INK = '#4A3B32';
const rnd = (a,b) => a + Math.random()*(b-a);
const pick = arr => arr[Math.floor(Math.random()*arr.length)];
const shuffle = arr => { const a = arr.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; };
// 每轮各抽各的，7 个动物抽 5 轮很容易连着重复；改成抽完一袋再重新洗，同一局里不重样
const _bags = {};
function bagPick(key, arr){
  let b = _bags[key] || (_bags[key] = []);
  if(!b.length || !arr.includes(b[b.length-1])){
    b = _bags[key] = shuffle(arr);
    const t = b[b.length-1];
    if(b.length > 1 && t === _bags[key+'#last']){ b[b.length-1] = b[0]; b[0] = t; }
  }
  const v = b.pop();
  _bags[key+'#last'] = v;
  return v;
}
// 必须用本地日期：toISOString 是 UTC，东八区会在早上 8 点才换天
const ymd = d => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const todayStr = () => ymd(new Date());

/* ================= 主题 ================= */
const THEMES = [
  {id:'cream', name:'奶油乐园', desc:'暖暖的阳光底色', cost:0,  sw:['#FFF3D9','#FFC53D','#8FD3FF'], c:'var(--sunny)', cd:'var(--sunny-d)'},
  {id:'ocean', name:'海洋世界', desc:'清凉的海风和浪花', cost:20, sw:['#DBF0FB','#4CC9F0','#2EC4B6'], c:'var(--sky)',   cd:'var(--sky-d)'},
  {id:'forest',name:'森林小屋', desc:'绿绿的树叶和草地', cost:30, sw:['#E6F4D6','#6BCB3D','#B07B4F'], c:'var(--grass)', cd:'var(--grass-d)'},
  {id:'grape', name:'葡萄夜空', desc:'紫紫的星星和月亮', cost:45, sw:['#E9DDF9','#9B5DE5','#FF70A6'], c:'var(--grape)', cd:'var(--grape-d)'}
];
function applyTheme(){
  const t = THEMES.find(x=>x.id===S.theme) || THEMES[0];
  document.documentElement.dataset.palette = t.id;
  const meta = document.querySelector('meta[name="theme-color"]');
  if(meta) meta.setAttribute('content', t.sw[1]);
}

/* ================= 状态 ================= */
let saveTimer = 0, saveBlocked = false;
const GAME_IDS = ['animals','colors','counting','shapes','pattern','compare','shadow','mix','order','listen','feed','puzzle','music','memory','story','poem','rhyme','hanzi'];
function freshToday(){ const per = {}; GAME_IDS.forEach(id => per[id]={sec:0,correct:0,done:0}); return {date:todayStr(),seconds:0,correct:0,completions:0,bonus:false,items:[],per}; }
let S = {
  stars:0, earned:0, stickers:[], age:'small', sound:true, limitMin:15, extraMin:0, orient:'auto-landscape',
  name:'柠檬',
  learned:{story:[],poem:[],rhyme:[],hanzi:[]},
  skill:{}, history:[], themes:['cream'], theme:'cream', ach:{},
  today:freshToday()
};
function archiveDay(){
  const t = S.today;
  if(t && t.date){
    S.history.push({date:t.date, sec:t.seconds, correct:t.correct, done:t.completions, skill:Object.assign({}, S.skill)});
    if(S.history.length>90) S.history = S.history.slice(-90);
  }
  S.today = freshToday(); S.extraMin = 0; save();
}
function streakDays(){
  const days = new Set(S.history.filter(h=>h.sec>0).map(h=>h.date));
  if(S.today.seconds>0) days.add(S.today.date);
  const d = new Date();
  if(!days.has(ymd(d))) d.setDate(d.getDate()-1);
  let n = 0;
  while(days.has(ymd(d))){ n++; d.setDate(d.getDate()-1); }
  return n;
}
try{
  const raw = localStorage.getItem('qiqu-v1');
  if(raw){ const d = JSON.parse(raw); S = Object.assign(S,d);
    if(!Array.isArray(S.history)) S.history = [];
    if(!S.today || S.today.date !== todayStr()){
      if(S.today && S.today.date) archiveDay();
      else { S.today = freshToday(); S.extraMin = 0; }
    }
    if(typeof S.today.bonus!=='boolean') S.today.bonus = false;
    if(!Array.isArray(S.today.items)) S.today.items = [];
    if(!S.learned) S.learned = {story:[],poem:[],rhyme:[],hanzi:[]};
    ['story','poem','rhyme','hanzi'].forEach(k=>{ if(!Array.isArray(S.learned[k])) S.learned[k]=[]; });
    if(!S.skill || typeof S.skill!=='object') S.skill = {};
    if(typeof S.earned!=='number') S.earned = S.stars||0;
    if(!Array.isArray(S.themes)) S.themes = ['cream'];
    S.themes = S.themes.filter(id=>THEMES.some(t=>t.id===id));
    if(!S.themes.includes('cream')) S.themes.unshift('cream');
    if(!S.themes.includes(S.theme)) S.theme = 'cream';
    if(!S.ach || typeof S.ach!=='object') S.ach = {};
    if(typeof S.name!=='string' || !S.name.trim()) S.name = '柠檬';
    GAME_IDS.forEach(id => { if(!S.today.per[id]) S.today.per[id]={sec:0,correct:0,done:0}; });
  }
}catch(e){}
function writeSave(){
  if(saveBlocked) return;
  try{ localStorage.setItem('qiqu-v1', JSON.stringify(S)); }catch(e){}
}
function save(){
  if(saveTimer) return;
  saveTimer = setTimeout(()=>{ saveTimer=0; writeSave(); }, 200);
}
function saveNow(){ clearTimeout(saveTimer); saveTimer=0; writeSave(); }
// 孩子的名字：语音和文案里都会叫她名字，家长中心可改（默认「柠檬」）
function nick(){ const n = (S.name||'柠檬').trim().slice(0,6); return n || '柠檬'; }
function nm(t){ return String(t).replace(/\{n\}/g, nick()); }
// 名字是家长手输的，进 HTML 前必须转义
function esc(t){ return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
const PRAISE = ['{n}真棒！','对啦！','{n}厉害！','找到了！'];
const ENCOURAGE = ['再试试。','再找找。','{n}再看看。'];
function skillOf(id){ return S.skill[id]==null ? .6 : S.skill[id]; }
function recordSkill(id, ok){ S.skill[id] = Math.round((skillOf(id)*.7 + (ok?1:0)*.3)*1000)/1000; }
function levelOf(id){ const v = skillOf(id); return v>=.8 ? 2 : (v<=.45 ? 0 : 1); }
function adapt(id){
  const lv = levelOf(id), small = S.age==='small';
  return {
    opts: small ? (lv===2?3:2) : (lv===0?3:4),
    countMax: small ? (lv===2?4:3) : (lv===0?5:10),
    shapePool: small ? (lv===2?4:3) : (lv===0?4:5),
    pairs: small ? (lv===2?4:3) : (lv===0?3:(lv===2?5:4))
  };
}
