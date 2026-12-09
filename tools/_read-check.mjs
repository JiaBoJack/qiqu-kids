// 用法：node tools/_read-check.mjs —— 故事/诗词/儿歌「用起来别扭」那几处的行为验证
// 只起一个 headless Chrome 走产品真实入口，打印 R1~R12；不改文件，不判定盖章。
import fs from 'fs';
import path from 'path';
import {execFileSync} from 'child_process';
const ROOT = path.join(import.meta.dirname, '..');
const CHROME = (process.env.CHROME_BIN || (typeof process.getBuiltinModule === "function" ? ["C:/Program Files/Google/Chrome/Application/chrome.exe","C:/Program Files (x86)/Google/Chrome/Application/chrome.exe","/usr/bin/chromium-browser","/usr/bin/chromium","/usr/bin/google-chrome","/snap/bin/chromium","/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((p) => process.getBuiltinModule("fs").existsSync(p)) : "chrome") || "chrome");
const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

const js = `
const out = [];
const say = (...a) => out.push(a.join(' '));
const wait = ms => new Promise(r=>setTimeout(r, ms));
(async function(){
try{
  S.sound = false;   // 只验状态，不真的放声音
  const p = POEMS.filter(x=>x.lines.length>=5)[0];
  const st = STORIES.filter(x=>x.pages.length>=4)[0];
  const r = RHYMES[0];
  const btn = sel => document.querySelector(sel);
  const backLabel = () => btn('#backBtn').getAttribute('aria-label');

  // R1 诗词念完后再点某一句：按钮要回到「继续」，done 放下，断点落到这一句
  go('poem'); openPoem(p.id); stopPoem();
  Poem.done = true; Poem.at = p.lines.length + 1;
  document.querySelector('#wrap-poem [data-pline="2"]').click();
  say('R1 念完点句  按钮=' + btn('#wrap-poem [data-action="p-read"]').textContent.trim() +
      ' done=' + Poem.done + ' at=' + Poem.at +
      ' 断点=' + JSON.stringify(S.resume) + ' 对=' + (Poem.at===3 && !Poem.done));
  stopPoem();

  // R2 整首自然念完：最后一句还亮着（不是全暗），按钮变「再听一遍」
  go('poem'); openPoem(p.id); stopPoem();
  poemRead(p, p.lines.length);
  await wait(4200);
  const last = document.querySelector('#wrap-poem .poem-line:nth-child(' + p.lines.length + ')');
  say('R2 念完收尾  最后一句亮=' + !!last.classList.contains('on') +
      ' 按钮=' + btn('#wrap-poem [data-action="p-read"]').textContent.trim() +
      ' done=' + Poem.done);
  stopPoem();

  // R3 故事念完：大按钮是「答题啦」，按下去真的进题，不是一个看起来像结果的死按钮
  go('story'); openStory(st.id);
  Story.seq++; Story.playing = false; Story.done = true; paintStoryBtn();
  const doneLabel = btn('#wrap-story [data-action="s-next"]').textContent.trim();
  btn('#wrap-story [data-action="s-next"]').click();
  say('R3 故事念完  按钮=' + doneLabel + ' 进题=' + $('#wrap-story').classList.contains('is-quiz') +
      ' 有选项=' + !!btn('#wrap-story [data-correct]'));

  // R4 详情页左上角回列表，列表左上角才回首页（返回键/安卓返回同一套）
  go('poem'); renderPoemList(); openPoem(p.id); stopPoem();
  const detailLabel = backLabel();
  backStep();
  const listLabel = backLabel();
  const inList = $('#wrap-poem').classList.contains('is-list');
  backStep();
  say('R4 返回分级  详情=' + detailLabel + ' 列表=' + listLabel +
      ' 回列表=' + inList + ' 再按到首页=' + (current==='home'));
  go('poem'); openPoem(p.id); stopPoem();
  const q = __qBack();
  say('R4b 安卓返回  结果=' + q + ' 回列表=' + ($('#wrap-poem').classList.contains('is-list')) + ' 当前=' + current);
  go('home');

  // R5 故事每一段本身是按钮（原来是个 div，点得着但读屏/键盘不认）
  go('story'); openStory(st.id);
  const tag = btn('#wrap-story .story-line').tagName;
  say('R5 故事段落语义  标签=' + tag + ' 是按钮=' + (tag==='BUTTON'));
  Story.seq++; Story.playing=false;

  // R6 跟唱旋律响着点「听演唱」：先把旋律停掉，不能只停不换；没有演唱文件时回到播放态
  S.sound = true; renderSoundBtn();   // 进详情会自动唱，这里临时开声走真实路径
  go('rhyme'); openRhyme(r.id);
  const playingText = btn('#wrap-rhyme [data-action="r-play"]').textContent.trim();
  const mode1 = Rhyme.mode;
  btn('#wrap-rhyme [data-action="r-song"]').click();
  say('R6 跟唱中切演唱  按前=' + playingText + '/' + mode1 +
      ' 按后播放=' + Rhyme.playing + ' 模式=' + JSON.stringify(Rhyme.mode) +
      ' 按钮=' + btn('#wrap-rhyme [data-action="r-play"]').textContent.trim());

  // R7 旋律响着回列表：歌必须停，按钮不能留在「停止」上
  btn('#wrap-rhyme [data-action="r-play"]').click();
  const before = Rhyme.playing;
  renderRhymeList();
  say('R7 回列表停歌  回前=' + before + ' 回后=' + Rhyme.playing + ' 模式=' + JSON.stringify(Rhyme.mode));
  S.sound = false; renderSoundBtn();

  // R8 换内容就从开头算新的一次：旧书签（哪怕指向另一篇）不能继续挂首页
  S.resume = {kind:'poem', id:p.id, at:3};
  openStory(st.id);
  say('R8 换故事清旧签  故事后=' + JSON.stringify(S.resume));
  Story.seq++; Story.playing=false;
  S.resume = {kind:'story', id:st.id, at:2};
  openPoem(p.id);
  say('R8b 换诗词清旧签  诗词后=' + JSON.stringify(S.resume));
  stopPoem();

  // R9 故事点第一段=从头听，旧位置放下
  go('story'); openStory(st.id, 2);
  Story.seq++; Story.playing=false;
  document.querySelector('#wrap-story [data-sline="0"]').click();
  say('R9 点第一段清签  resume=' + JSON.stringify(S.resume) + ' 页=' + Story.page);
  Story.seq++; Story.playing=false;

  // R10 从列表从头打开也会清掉旧签，不会出现「明明刚换了一篇，首页还接着上一篇」
  S.resume = {kind:'poem', id:p.id, at:4};
  openStory(st.id);
  say('R10 从头打开清签  故事=' + JSON.stringify(S.resume));
  Story.seq++; Story.playing=false;

  // R11 返回按钮图标：详情是箭头，列表是房子
  go('poem'); openPoem(p.id); stopPoem();
  const detailIcon = btn('#backBtn').innerHTML.indexOf('M20 12 H5') >= 0;
  renderPoemList();
  const listIcon = btn('#backBtn').innerHTML.indexOf('M3 11.5 L12 3.5') >= 0;
  say('R11 返回图标  详情箭头=' + detailIcon + ' 列表房子=' + listIcon);
}catch(e){ say('探针异常: ' + e.message + '\\n' + (e.stack||'').split('\\n').slice(0,3).join(' | ')); }
const pre = document.createElement('pre'); pre.id='geo'; pre.textContent = out.join('\\n');
document.body.appendChild(pre);
})();
`;

const file = path.join(ROOT, '_read-check.tmp.html');
fs.writeFileSync(file, src.replace('</body>', '<script>' + js + '<\/script>\n</body>'), 'utf8');
const dom = execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--allow-file-access-from-files',
  '--virtual-time-budget=45000', '--window-size=420,780', '--dump-dom', 'file:///' + file.replace(/\\/g, '/')], {maxBuffer: 1e8}).toString();
const m = dom.match(/<pre id="geo"[^>]*>([\s\S]*?)<\/pre>/);
console.log(m ? m[1].replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"') : 'UNKNOWN：探针没输出（页面可能崩了）');
fs.unlinkSync(file);
