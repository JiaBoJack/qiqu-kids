// 用法：node tools/_r1check.mjs —— 第一轮改动的同步行为验证（首页刷新/脏档/quizPending/克隆件/推荐锁死）
import fs from 'fs';
import path from 'path';
import {execFileSync} from 'child_process';
const ROOT = path.join(import.meta.dirname, '..');
const CHROME = (process.env.CHROME_BIN || (typeof process.getBuiltinModule === "function" ? ["C:/Program Files/Google/Chrome/Application/chrome.exe","C:/Program Files (x86)/Google/Chrome/Application/chrome.exe","/usr/bin/chromium-browser","/usr/bin/chromium","/usr/bin/google-chrome","/snap/bin/chromium","/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((p) => process.getBuiltinModule("fs").existsSync(p)) : "chrome") || "chrome");
const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

const js = `
const out = [];
const say = (...a) => out.push(a.join(' '));
(async function(){
try{
  // A. 回首页是否整块重建（贴纸数/星星数/已学角标跟着变）
  S.stickers = STICKERS.slice(0,3).map(x=>x.id);
  S.stars = 42;
  S.learned.story = ['rabbit','bridge'];
  go('animals'); go('home');
  const grid = document.querySelector('#gameGrid');
  const txt = grid.textContent;
  say('A 首页刷新  卡片数=' + grid.children.length +
      ' 贴纸3出现=' + /贴纸\\s*3\\s*\\//.test(txt) +
      ' 星星42出现=' + /有\\s*42\\s*颗/.test(txt) +
      ' 已学2角标=' + (txt.match(/已学\\s*2/g)||[]).length);

  // B. 脏 skill 值清洗后首页还能不能渲染（原来一个字符串就整块崩白）
  const dirty = [{animals:'abc'},{animals:NaN},{animals:Infinity},{animals:-1},{animals:2},null];
  dirty.forEach((d,i)=>{
    S.skill = d===null ? null : Object.assign({}, d);
    normalize();
    const bad = Object.keys(S.skill||{}).filter(k=>typeof S.skill[k]!=='number'||!isFinite(S.skill[k])||S.skill[k]<0||S.skill[k]>1);
    let n = -1, err = '';
    try{ renderHome(); n = document.querySelector('#gameGrid').children.length; }catch(e){ err = e.message; }
    say('B 脏档#' + i + ' 输入=' + JSON.stringify(d) + ' 残留脏键=' + bad.length + ' 卡片数=' + n + (err?' 抛错:'+err:''));
  });

  // C. quizPending 切屏是否清掉（原来会在首页替故事屋补结一次账）
  go('story');                       // 必须先在故事屏：go 只在真正换屏时收这个槽
  quizPending = ()=>{ say('C 不该被调用的回调真的被调用了!!'); };
  go('home');
  say('C 换屏后 quizPending 已清=' + (quizPending===null));
  // C2. 休息屏是浮层不换屏，这条合法链路不能被上面的清理误伤
  go('story');
  quizPending = ()=>{ say('C2 休息解锁后补结成功'); };
  showRest(); hideRest(); resumeAfterRest();
  say('C2 休息槽仍在=' + (quizPending===null) + '（true 表示已被合法消费）');

  // D. 形状拼图：答对后立刻切屏，飞行克隆件不能留在 app 上
  enterGame('shapes');
  const piece = document.querySelector('#wrap-shapes [data-correct="1"]');
  say('D 找到正确块=' + !!piece);
  if(piece){
    piece.click();
    say('D 点击瞬间克隆件=' + document.querySelectorAll('.fly-clone').length);
    go('home');
    say('D 立刻切屏后克隆件=' + document.querySelectorAll('.fly-clone').length +
        ' 定时器池已清=' + (typeof timers==='object' ? timers.length : '?'));
  }

  // E. 当天推荐锁死：权重变了推荐也不能换
  go('home');
  const first = dailyPick().id;
  GAMES.forEach(g=>recordSkill(g.id, true));
  S.today.per[first] && (S.today.per[first].done = 9);
  const second = dailyPick().id;
  S.today.rec = '';                       // 对照组：没有锁死时推荐会不会当场跳走
  const unlocked = dailyPick().id;
  S.today.rec = '不存在的id';
  const third = dailyPick().id;
  say('E 推荐锁死 首次=' + first + ' 刷权重后=' + second + ' 相同=' + (first===second) +
      ' 无锁对照=' + unlocked + ' 确实会跳=' + (unlocked!==first) +
      ' 脏rec回落=' + third + ' 已写回=' + S.today.rec);

  // F. 隐藏时是否真的落盘（pagehide/visibilitychange 挂钩）
  const before = localStorage.getItem('qiqu-v1');
  S.stars = 777; save();            // 只排 200ms 防抖，不立即写
  const mid = localStorage.getItem('qiqu-v1');
  Object.defineProperty(document, 'visibilityState', {configurable:true, get:()=>'hidden'});
  Object.defineProperty(document, 'hidden', {configurable:true, get:()=>true});
  document.dispatchEvent(new Event('visibilitychange'));
  const after = localStorage.getItem('qiqu-v1');
  say('F 防抖期未落盘=' + (mid===before) + ' 隐藏立即落盘=' + (after!==before) +
      ' 存档含777=' + /"stars":777/.test(after||''));
  S.stars = 888; save();
  window.dispatchEvent(new Event('pagehide'));
  say('F2 pagehide 落盘含888=' + /"stars":888/.test(localStorage.getItem('qiqu-v1')||''));

  // G. 拼图落位不再依赖动画收尾：等 900ms，看定时器有没有把这一步补完
  const sleep = ms => new Promise(r=>setTimeout(r,ms));
  go('home');
  const stars0 = S.stars;
  enterGame('shapes');
  const gp = document.querySelector('#wrap-shapes [data-correct="1"]');
  if(gp){
    gp.click();
    await sleep(900);
    const hole = document.querySelector('#shapeHole');
    say('G 定时器补完  落位=' + hole.classList.contains('filled') +
        ' 图形已换=' + !!hole.querySelector('svg') +
        ' 克隆件已回收=' + document.querySelectorAll('.fly-clone').length +
        ' 仍锁着=' + Round.locked + ' 第几题=' + Round.i +
        ' 星星+' + (S.stars-stars0));
    const t0 = Date.now();
    let waited = -1;
    for(let i=0;i<40;i++){ await sleep(300); if(Round.i===1){ waited = Date.now()-t0; break; } }
    say('G2 换题等待  用时=' + waited + 'ms 仍锁着=' + Round.locked + ' 第几题=' + Round.i);
  }

  // H. 喂一喂：没拿食物就去点动物的脸，要出声引导且不结算
  enterFeed();
  const speakLog = [];
  const realSpeak = window.speak;
  window.speak = (t,k)=>{ speakLog.push(t); };
  const stars1 = S.stars, round1 = Feed.round;
  document.querySelector('#feedDrop').click();
  await sleep(120);
  window.speak = realSpeak;
  say('H 空手喂  引导=' + JSON.stringify(speakLog) +
      ' 没结算=' + (S.stars===stars1 && Feed.round===round1 && Feed.locked===false) +
      ' 没做吞咽表情=' + !document.querySelector('#feedDrop').classList.contains('nom'));

  // I. 演变动画中途离开：playing 标记必须复位，否则按钮永久按不动
  go('home');
  openHanzi(HANZI[0].id); go('hanzi');   // 真实流程里 current 就是 hanzi，返回键才会走换屏分支
  const ev = document.querySelector('[data-action="h-evolve"]');
  ev.click();
  const started = Hanzi.playing;
  go('home');
  const left = Hanzi.playing;
  go('hanzi');
  document.querySelector('[data-action="h-evolve"]').click();
  const alive = Hanzi.playing;
  say('I 汉字岛  开演=' + started + ' 离开瞬间残留=' + left + ' 再进按钮可用=' + alive);
  Hanzi.playing = false; clearTimers();

  // J. 自动弹中途离开：autoOn 不能留在 true（按钮会显示「停止」却已经没声音）
  go('home');
  go('music'); renderMusic();
  const ab = document.querySelector('#autoBtn');
  if(ab){
    ab.click();
    const on1 = autoOn, lit1 = ab.classList.contains('on');
    go('home');
    say('J 音乐  开启=' + on1 + ' 按钮亮=' + lit1 + ' 离开后 autoOn 残留=' + autoOn);
  } else say('J 音乐  找不到自动弹按钮');
}catch(e){ say('探针异常: ' + e.message + '\\n' + (e.stack||'').split('\\n').slice(0,3).join(' | ')); }
const pre = document.createElement('pre'); pre.id='geo'; pre.textContent = out.join('\\n');
document.body.appendChild(pre);
})();
`;

const file = path.join(ROOT, '_r1check.tmp.html');
fs.writeFileSync(file, src.replace('</body>', '<script>' + js + '<\/script>\n</body>'), 'utf8');
const dom = execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--allow-file-access-from-files',
  '--virtual-time-budget=40000', '--window-size=420,780', '--dump-dom', 'file:///' + file.replace(/\\/g, '/')], {maxBuffer: 1e8}).toString();
const m = dom.match(/<pre id="geo"[^>]*>([\s\S]*?)<\/pre>/);
console.log(m ? m[1].replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"') : 'UNKNOWN：探针没输出（页面可能崩了）');
fs.unlinkSync(file);
