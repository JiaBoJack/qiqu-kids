// 用法：node tools/_continue-check.mjs —— 「接着听 / 已学清理 / 汉字分母」的行为验证
// 只起一个 headless Chrome 走产品真实入口，打印 C1~C6；不改文件，不判定盖章。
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
  const p = POEMS.filter(x=>x.lines.length>=6)[0];

  // C1 手动暂停后按「继续」，从被停的那一句接着念（不是回到报题目）
  go('poem'); openPoem(p.id); stopPoem();
  document.querySelector('#wrap-poem [data-pline="3"]').click();
  stopPoem();
  const label = document.querySelector('#wrap-poem [data-action="p-read"]').textContent.trim();
  let heard = '';
  const realST = speakThen;
  speakThen = (t,k,o,m)=>{ if(!heard) heard = t; return realST(t,k,o,m); };
  document.querySelector('#wrap-poem [data-action="p-read"]').click();
  speakThen = realST;
  say('C1 诗词暂停后继续  按钮=' + label + ' 接的是「' + heard + '」 等于第4句=' + (heard===p.lines[3]) + ' at=' + Poem.at);
  stopPoem();

  // C2 整首念完再按，回到开头（先报题目），不能卡在最后一句
  Poem.done = true; Poem.at = p.lines.length + 1;
  heard = '';
  speakThen = (t,k,o,m)=>{ if(!heard) heard = t; return realST(t,k,o,m); };
  document.querySelector('#wrap-poem [data-action="p-read"]').click();
  speakThen = realST;
  say('C2 念完后再按=从头  先报题目=' + (heard===poemIntro(p)) + ' at=' + Poem.at);
  stopPoem();

  // C3 首页「接着听」出现，点了从存档位置接着念
  go('home');
  S.resume = {kind:'poem', id:p.id, at:5};
  renderHome();
  const chip = document.querySelector('#homeChips [data-resume]');
  say('C3 首页接着听  出现=' + !!chip + ' 文案=' + (chip ? chip.textContent.trim() : '—'));
  heard = '';
  speakThen = (t,k,o,m)=>{ if(!heard) heard = t; return realST(t,k,o,m); };
  if(chip) chip.click();
  speakThen = realST;
  say('C4 点接着听  到诗词屏=' + (current==='poem') + ' 接的是「' + heard + '」 等于第5句=' + (heard===p.lines[4]) + ' at=' + Poem.at);
  stopPoem();

  // C5 内容删掉后，旧 resume 不许再冒出按钮
  go('home');
  S.resume = {kind:'poem', id:'gone_poem', at:3};
  renderHome();
  say('C5 删掉的内容不显示接着听=' + !document.querySelector('#homeChips [data-resume]'));

  // C6 故事从存档页接着念（不是从第一页重来）
  const st = STORIES.filter(x=>x.pages.length>=4)[0];
  go('home');
  S.resume = {kind:'story', id:st.id, at:2};
  renderHome();
  const schip = document.querySelector('#homeChips [data-resume]');
  heard = '';
  speakThen = (t,k,o,m)=>{ if(!heard) heard = t; return realST(t,k,o,m); };
  if(schip) schip.click();
  speakThen = realST;
  say('C6 故事接着听  出现=' + !!schip + ' 到故事屏=' + (current==='story') + ' 页=' + Story.page +
      ' 接的是第3段=' + (heard===st.pages[2].text));
  Story.seq++; Story.playing=false; hush();

  // C7 汉字岛小档的分母：已认识不能超过当前档的总数
  S.age='small'; S.learned.hanzi = HANZI.map(h=>h.id); renderHanziList();
  const ratio = document.querySelector('#wrap-hanzi .chart-empty').textContent.match(/已认识\\s*(\\d+)\\s*\\/\\s*(\\d+)/);
  say('C7 汉字小档  已认识=' + ratio[1] + ' 分母=' + ratio[2] + ' 不超分母=' + (+ratio[1] <= +ratio[2]));

  // C8 已学数组去重 + 清掉删掉的内容（成就是按长度算的，虚高会提前点灯）
  S.learned.story = ['rabbit','rabbit','deleted_story'];
  const changed = reconcileLearned();
  say('C8 清理已学  结果=' + JSON.stringify(S.learned.story) + ' 有变化=' + changed);

  // C9 学完（包括直接答题完成）就清掉残留进度，首页不许再把孩子拉回半截
  S.resume = {kind:'story', id:st.id, at:2};
  markLearned('story', st.id);
  go('home'); renderHome();
  say('C9 学完清进度=' + (S.resume === null) + ' 首页无按钮=' + !document.querySelector('#homeChips [data-resume]'));

  // C10 屏幕上的旧按钮遇到存档已换目标，不许乱跳（防止点了跳到别的诗）
  const p2 = POEMS.filter(x=>x.id!==p.id)[0];
  S.resume = {kind:'poem', id:p.id, at:3}; renderHome();
  const stale = document.querySelector('#homeChips [data-resume]');
  S.resume = {kind:'poem', id:p2.id, at:2};
  if(stale) stale.click();
  say('C10 旧按钮不乱跳  还在首页=' + (current === 'home'));

  // C11 坏存档的「今天这批」写成字符串/数字/重复项，归一后首页仍能画出来
  S.today.picks = {story:'rabbit', poem:[123, null, 'x'], rhyme:{}, hanzi:['a','a','b','c']};
  S.today.rec = 42;
  normalize();
  const picksOK = ['story','poem','rhyme','hanzi'].every(k=>
    Array.isArray(S.today.picks[k]) && S.today.picks[k].every(x=>typeof x==='string'));
  let drew = true;
  try{ go('home'); renderHome(); }catch(e){ drew = false; }
  say('C11 坏 picks 归一=' + picksOK + ' 首页能画=' + drew);

  // C12 切到 2-3 岁后，指向进阶内容的旧「接着听」必须消失；
  // 就算 DOM 里残留一个旧按钮，点了也不能把隐藏内容放进来。
  // C12b 开关的位置：年龄档从首页挪进家长中心（第十五批）——首页不许再有一键切的入口，
  // 家长中心里才有；孩子要切档必须先过家长的 2 秒算术门
  const adv = POEMS.filter(x=>isHard('poem', x.id))[0];
  S.age='big'; S.resume={kind:'poem', id:adv.id, at:1}; renderHome();
  const bigChip = !!document.querySelector('#homeChips [data-resume]');
  const homePill = !!document.querySelector('[data-screen="home"] .age-pill');
  go('parent'); renderParent();
  document.querySelector('#agePill [data-age="small"]').click();
  const parentPill = !!document.querySelector('#agePill [data-age]');
  go('home'); renderHome();
  const afterChip = !!document.querySelector('#homeChips [data-resume]');
  document.querySelector('#homeChips').innerHTML = '<button class="hchip" type="button" data-resume="poem:'+adv.id+'">接着听</button>';
  document.querySelector('#homeChips [data-resume]').click();
  say('C12 切档藏进阶  大档有按钮=' + bigChip + ' 小档已消失=' + (!afterChip) + ' 残留按钮点不动=' + (current==='home'));
  say('C12b 年龄档在家长中心不在首页  首页还有开关=' + homePill + ' 家长中心有开关=' + parentPill);

  // C12c 屏幕时间加减号（第十六批）：每次 ±5 分钟、0（不限）与 120（2 小时）两头按住不动；
  // DOM 每次点击都整块重建，按钮必须每次重查——顺带把这条产品语义也钉住
  go('parent'); renderParent();
  S.limitMin=10; S.extraMin=0; save(); renderParent();
  const qStep = d => document.querySelector('#wrap-parent [data-limit-step="'+d+'"]');
  const val = () => (document.querySelector('#wrap-parent .limit-val')||{}).textContent || '';
  qStep(1).click();                              // 10 → 15
  const at15 = S.limitMin, v15 = val();
  for(let i=0;i<3;i++) qStep(-1).click();        // 15 → 10 → 5 → 0
  const at0 = S.limitMin, v0 = val();
  qStep(-1).click();                             // 0 再减：按住不动
  const still0 = S.limitMin, w0 = (document.querySelector('#wrap-parent .limit-val')||{}).textContent;
  for(let i=0;i<24;i++) qStep(1).click();        // 0 → 120（24 × 5）
  const at120 = S.limitMin, v120 = val();
  qStep(1).click();                              // 120 再加：按住不动
  const still120 = S.limitMin;
  say('C12c 限额加减号  10→15='+(at15===15)+' 显示='+v15+' →3下到不限='+(at0===0)+' 显示='+v0
      +' 下限按住='+(still0===0)+'（值='+w0+'） →24下到2小时='+(at120===120)+' 显示='+v120+' 上限按住='+(still120===120));

  // C13 拼一拼完成等待（第十八批）：语音是串行的（新 speak 会 cancel 旧句），「拼完→下一轮」的等待
  // 就是 later() 的调度延时 ≈ sayMs(完成句)。旧句「这是X，N 行 N 列，一共 M 块。」25~26 字要念 ~8 秒，
  // 孩子每轮拼完都得干等；改成「拼好啦！N 块拼成X！」13~14 字砍一半。真的解开一轮拼图，
  // 抓完成句与调度延时：短模板 ≤14 字、延时 ≤5300ms（小档最坏 5106；旧句最小 7579，一退回就红）
  const sched = [];
  const realLater = later;
  later = (fn, ms) => { sched.push(ms); return realLater(fn, ms); };
  const heardCn = [];
  const realCn = speakCn;
  speakCn = (t) => { heardCn.push(t); return realCn(t); };
  S.age='small';
  enterPuzzle();
  let guard13 = 0;
  while(Puzzle.slots.some((v,i)=>v!==i) && guard13 < 40){
    const mis = Puzzle.slots.findIndex((v,i)=>v!==i);
    const at13 = Puzzle.slots.indexOf(mis);
    document.querySelector('#puzzleGrid [data-pos="'+mis+'"]').click();
    document.querySelector('#puzzleGrid [data-pos="'+at13+'"]').click();
    guard13++;
  }
  const solvedOK = Puzzle.slots.every((v,i)=>v===i);
  const say13 = heardCn[heardCn.length-1] || '';
  const d13 = sched[sched.length-1] || 0;
  const shortOK = /^拼好啦！\\d+ 块拼成.+！$/.test(say13) && say13.length <= 14;
  later = realLater; speakCn = realCn;
  say('C13 拼一拼完成等待  解开=' + solvedOK + ' 句=「' + say13 + '」 字数=' + say13.length + ' 短模板=' + shortOK
      + ' 调度延时=' + d13 + 'ms ≤5300=' + (d13 <= 5300));

  // C14 音乐跟弹完成等待（第二十批）：跟弹最后一音到进结算，中间隔着完成句的朗读（语音串行，
  //     later 按 sayMs 调度）。旧句「《X》弹完啦，N 个音都对！」18 字实测小档 6329ms；
  //     改成「《X》弹完啦！」10 字、小档 3882ms。真弹一首最短的跟弹曲，抓完成句与调度延时：
  //     句 ≤11 字（名字最长 5 字）、延时 ≤4400ms（小档最坏 4188；旧句最小 5663，一退回就红）。
  //     这句和拼一拼不同：在 #musicTxt 有显示，屏上文字也得是同一句短句
  const sched2 = [];
  const realLater2 = later;
  later = (fn, ms) => { sched2.push(ms); return realLater2(fn, ms); };
  const heardCn2 = [];
  const realCn2 = speakCn;
  speakCn = (t) => { heardCn2.push(t); return realCn2(t); };
  S.age='small';
  go('music'); renderMusic();
  document.querySelector('#pickBtn').click();
  document.querySelector('#songPick [data-song="0"]').click();
  let guard14 = 0;
  while(Music.songMode && guard14 < 40){
    const want14 = Music.song.seq[Music.step];
    document.querySelector('#wrap-music .key[data-key-idx="'+want14+'"]').click();
    guard14++;
  }
  const wanOK = !Music.songMode && Music.step >= Music.song.seq.length;
  const say14 = heardCn2[heardCn2.length-1] || '';
  const d14 = sched2[sched2.length-1] || 0;
  const short14 = /^《.+》弹完啦！$/.test(say14) && say14.length <= 11;
  const txt14 = (document.querySelector('#musicTxt')||{}).textContent || '';
  later = realLater2; speakCn = realCn2;
  say('C14 音乐跟弹完成等待  真弹完=' + wanOK + ' 句=「' + say14 + '」 字数=' + say14.length + ' 短模板=' + short14
      + ' 调度延时=' + d14 + 'ms ≤4400=' + (d14 <= 4400) + ' 屏显同句=' + (txt14 === say14));
}catch(e){ say('探针异常: ' + e.message + '\\n' + (e.stack||'').split('\\n').slice(0,3).join(' | ')); }
const pre = document.createElement('pre'); pre.id='geo'; pre.textContent = out.join('\\n');
document.body.appendChild(pre);
})();
`;

const file = path.join(ROOT, '_continue-check.tmp.html');
fs.writeFileSync(file, src.replace('</body>', '<script>' + js + '<\/script>\n</body>'), 'utf8');
const dom = execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--allow-file-access-from-files',
  '--virtual-time-budget=40000', '--window-size=420,780', '--dump-dom', 'file:///' + file.replace(/\\/g, '/')], {maxBuffer: 1e8}).toString();
const m = dom.match(/<pre id="geo"[^>]*>([\s\S]*?)<\/pre>/);
console.log(m ? m[1].replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"') : 'UNKNOWN：探针没输出（页面可能崩了）');
fs.unlinkSync(file);
