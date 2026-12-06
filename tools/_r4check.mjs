// 用法：node tools/_r4check.mjs —— 第四轮改动的行为验证（音乐结算补发/诗词断点/静音估时/纠音表/图形兜底）
// 规矩同 _r1check：临时 html 必须落在仓库根（相对路径 js/… 才不 404）、走产品真实入口、
// 判据写死在这里、退出码不经过管道
import fs from 'fs';
import path from 'path';
import {execFileSync} from 'child_process';
const ROOT = path.join(import.meta.dirname, '..');
const CHROME = (process.env.CHROME_BIN || (typeof process.getBuiltinModule === "function" ? ["C:/Program Files/Google/Chrome/Application/chrome.exe","C:/Program Files (x86)/Google/Chrome/Application/chrome.exe","/usr/bin/chromium-browser","/usr/bin/chromium","/usr/bin/google-chrome","/snap/bin/chromium","/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((p) => process.getBuiltinModule("fs").existsSync(p)) : "chrome") || "chrome");
const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

const js = `
const out = [];
const say = (...a) => out.push(a.join(' '));
const snap = () => ({c:S.today.completions, m:S.today.per.music.done, st:S.stars});
(async function(){
try{
  // ===== M 音乐弹完那一笔，休息屏和换屏都吞不掉 =====
  go('music'); renderMusic();
  Music.songMode = true; Music.step = Music.song.seq.length - 1; updateSongUI();
  const b0 = snap();
  pressKey(Music.song.seq[Music.step]);          // 真入口：按下最后一个该按的键
  say('M 弹完瞬间  槽已挂=' + (typeof musicPending==='function') + ' 按钮数=' + document.querySelectorAll('#wrap-music .key').length);
  showRest(); hideRest(); resumeAfterRest();
  const b1 = snap();
  say('M1 休息解锁补发  完成数+' + (b1.c-b0.c) + ' 音乐done+' + (b1.m-b0.m) +
      ' 星星+' + (b1.st-b0.st) + ' 庆祝面板=' + $('#celebrate').classList.contains('show') +
      ' 槽已消费=' + (musicPending===null));
  // 保险丝和补发只能有一个生效：定时器再跑一次不许重复记账
  await new Promise(r=>setTimeout(r, 6000));
  const b2 = snap();
  say('M2 保险丝没重复发奖  多算=' + (b2.c-b1.c) + ' 多星=' + (b2.st-b1.st));

  // M3 换屏这条路：旁白还没念完就跳走，奖励同样不能丢
  go('music'); renderMusic();
  Music.songMode = true; Music.step = Music.song.seq.length - 1; updateSongUI();
  const b3 = snap();
  pressKey(Music.song.seq[Music.step]);
  go('home');
  const b4 = snap();
  say('M3 跳走仍补发  完成数+' + (b4.c-b3.c) + ' 槽已消费=' + (musicPending===null));
  $('#celebrate').classList.remove('show');
  await new Promise(r=>setTimeout(r, 6000));
  say('M3 定时器没再发第二次  多算=' + (snap().c-b4.c));

  // ===== P 同屏 go() 也必须清掉 quizPending =====
  // renderStoryList/renderPoemList 第一句就是同屏 go()：定时器被 clearTimers 掐了，
  // 槽如果只在「真正换屏」分支里清，就会留在原地等下一次休息解锁来替它记账
  go('story');
  let fired = 0;
  quizPending = ()=>{ fired++; };
  renderStoryList();
  say('P 故事屏同屏刷列表  槽已清=' + (quizPending===null) + '（漏清时这里 false）');
  showRest(); hideRest(); resumeAfterRest();
  say('P1 随后一次休息解锁  旧回调执行次数=' + fired + ' 应为 0');
  go('poem');
  quizPending = ()=>{ fired++; };
  renderPoemList();
  showRest(); hideRest(); resumeAfterRest();
  say('P2 诗词屏同屏刷列表  槽已清=' + (quizPending===null) + ' 旧回调执行次数=' + fired + ' 应仍为 0');
  // P3 反向保险：真正换屏那条路照常清（别把清早的那行改成只在同屏清）
  go('story');
  quizPending = ()=>{ fired++; };
  go('home');
  say('P3 跨屏照旧清=' + (quizPending===null) + ' 清理两处不冲突=' + (fired===0));

  // ===== Q 补发之后，刚落地那屏显示的是发奖后的数 =====
  go('music'); renderMusic();
  // 芯片的「今日目标」封顶 3，先把账面压到 1，否则发奖前后都显示 3/3，判据没有区分度
  S.today.completions = 1;
  Music.songMode = true; Music.step = Music.song.seq.length - 1; updateSongUI();
  pressKey(Music.song.seq[Music.step]);
  const preP = S.today.completions;                 // 补发还没跑，这是发奖前的账
  go('parent');
  const card = Array.prototype.slice.call(document.querySelectorAll('#wrap-parent .stat-card'))
      .filter(c=>/完成挑战/.test(c.textContent))[0];
  const shown = card ? card.querySelector('.v').textContent : '找不到卡片';
  say('Q 跳家长中心补发  发奖前账面=' + preP + ' 发奖后=' + S.today.completions +
      ' 屏幕显示=' + shown + ' 显示的是发奖后=' + (String(S.today.completions) === shown));
  $('#celebrate').classList.remove('show');

  go('music'); renderMusic();
  S.today.completions = 0;                          // 芯片封顶 3/3，压到 0 这格才有区分度
  Music.songMode = true; Music.step = Music.song.seq.length - 1; updateSongUI();
  pressKey(Music.song.seq[Music.step]);
  const preH = S.today.completions;
  go('home');
  const chip = ($('#homeChips')||{}).textContent || '';
  const goalNow = Math.min(3, S.today.completions), goalOld = Math.min(3, preH);
  say('Q2 跳首页补发  发奖前=' + preH + ' 发奖后=' + S.today.completions + ' 芯片=「' + chip.trim() +
      '」 新数在屏上=' + (chip.indexOf('今日目标 ' + goalNow + '/3') >= 0) +
      (goalNow===goalOld ? '（数值没变，判据无区分度）' : ' 旧数已不在=' + (chip.indexOf('今日目标 ' + goalOld + '/3') < 0)));
  $('#celebrate').classList.remove('show');

  // ===== K 点第几句就从第几句接着念（Poem.at 的语义是 step(i) 的 i，不是 0 基句号）=====
  const p = POEMS.filter(x=>x.lines.length>=6)[0];
  go('poem'); openPoem(p.id);
  document.querySelector('#wrap-poem [data-pline="5"]').click();
  say('K 点第6句  Poem.at=' + Poem.at + ' 应为6 高亮=' +
      (document.querySelectorAll('#wrap-poem .poem-line')[5].classList.contains('on')));
  showRest(); hideRest();
  let heard = '';
  const realST = speakThen;
  speakThen = (t,k,o,m)=>{ if(!heard){ heard = t; } return realST(t,k,o,m); };
  resumeAfterRest();
  speakThen = realST;
  say('K2 解锁后接的是  「' + heard + '」  等于第6句=' + (heard===p.lines[5]) + ' 句号=' + Poem.at);
  stopPoem();
  // 点第一句不该回到报题目
  document.querySelector('#wrap-poem [data-pline="0"]').click();
  say('K3 点第1句  Poem.at=' + Poem.at + ' 应为1（0 会退回报题目）');
  stopPoem();

  // ===== L 静音档不许按引擎倍速空等 =====
  const t = '一二三四五六七八九十';
  const base = 700 + t.length*260;
  S.age='small';
  S.sound=false; const mute = sayMs(t);
  S.sound=true;  const open = sayMs(t);
  say('L 估时  静音=' + mute + ' 应=' + base + ' 出声=' + open + ' 应=' + Math.round(base/0.85) +
      ' 静音档少等=' + (open-mute) + 'ms');

  // ===== N 纠音表：标题和正文里的动词「数」都要管，名词不能误伤 =====
  const poly = s => ttsPoly(s);
  say('N 数鸭子→' + poly('数鸭子') + ' 数蛤蟆→' + poly('数蛤蟆') + ' 数着脚步→' + poly('数着脚步') +
      ' 两位数乘法→' + poly('两位数乘法') + ' 拍数走→' + poly('拍数走') + ' 磨坊→' + poly('磨坊') +
      // 漏掉的两处：题目「小猫在数什么东西？」（题目没有 mp3，永远走引擎）和正文「越数越困」
      ' 数什么→' + poly('小猫在数什么东西') + ' 越数越困→' + poly('一颗两颗越数越困') +
      ' 墙角数枝梅(名词不许动)→' + poly('墙角数枝梅'));

  // ===== O 无参调用不能再画空盒子/写字面 undefined =====
  const empty = [];
  Object.keys(ART).forEach(k=>{
    if(typeof ART[k]!=='function') return;
    let s=''; try{ s = ART[k](); }catch(e){ empty.push(k+'(抛错)'); return; }
    if(!s || s.length<60 || /undefined|NaN/.test(s)) empty.push(k);
  });
  say('O 无参会画不出东西或写出 undefined 的 ART 方法=' + (empty.length?empty.join(','):'0 个'));
}catch(e){ say('探针异常：' + e.message + ' @ ' + (e.stack||'').split('\\n')[1]); }
document.getElementById('geo').textContent = out.join('\\n');
})();
`;

const file = path.join(ROOT, '_r4check.tmp.html');
fs.writeFileSync(file, src.replace('</body>', '<pre id="geo">…</pre>\n<script>' + js + '<\/script>\n</body>'), 'utf8');
const dom = execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--allow-file-access-from-files',
  '--autoplay-policy=no-user-gesture-required', '--virtual-time-budget=90000', '--window-size=420,780',
  '--dump-dom', 'file:///' + file.replace(/\\/g, '/')], {maxBuffer: 1e8}).toString();
const m = dom.match(/<pre id="geo"[^>]*>([\s\S]*?)<\/pre>/);
console.log(m ? m[1].replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"') : 'UNKNOWN：探针没输出（页面可能崩了）');
fs.unlinkSync(file);
