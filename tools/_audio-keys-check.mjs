// 用法：node tools/_audio-keys-check.mjs（要 CHROME_BIN，门内会跑一次 tools/_audio-check.mjs）
// 音频键对账与陈旧体检。这一门管的是「孩子听到的音和屏幕上是不是同一句话」——
// 此前全站没有任何一道门看过这件事，而审查第十二批实测到三个真窟窿：
//   ① 探针漏登记 s_<id>_0（64 条故事报题，js/story.js:1131 播的就是它）：
//      一边把在用的录音报成 64 个孤儿，一边对「报题录音丢了」全盲 —— 当场藏掉
//      audio/s_alibaba_0.mp3，改前门里 缺.故事页 仍是 0、孤儿数只从 64 变 63。
//      于是「孤儿」这项判据被整条摘掉不盖章，免责理由写的还是错的原因（说拼键静态扫不到）。
//   ② 陈旧检测只管故事正文：把《咏鹅》「曲项向天歌。」改成「曲项向天鸣。」，
//      stale-audio 报 0 条（它只看 485 条故事页）、audio-manifest / poem-audio 因「文件已存在」跳过、
//      键存在性对账也是 0 缺 0 孤儿 —— 播放优先 mp3（js/sound.js:297），孩子看着「鸣」听着「歌」。
//      把故事标题「阿里巴巴和四十大盗」改成「…与…」，老算法同样报 0 条。
//   ③ 键公式和报题文案手抄在四个工具里（探针 / stale-audio / audio-manifest / poem-audio），
//      各自漂一点；z_ 一族更是用 /^z_/ 一刀切放行，塞个没人念的 z_dinosaur.mp3 也查不出，
//      直接跟进 APK 和 Pages。
// 判据本身：每条都配一段注入样本（E 组、D6~D10、F2），证明它「必须命中」——判据写坏了这门立刻变红。
// 全过退出 0，有不过退出 1；它参与 check.yml 的强制门。
import fs from 'fs';
import path from 'path';
import {execFileSync} from 'child_process';
import {keyUniverse, keySites, reconcile, FAM_CLASS, calls, VOICE_OF, universeFrom, sourceMap, stories, poems, recordings, diskKeys} from './audio-keys.mjs';
import {staleReport, lastTouch} from './stale-audio.mjs';

const ROOT = path.join(import.meta.dirname, '..');
const rows = [];
function chk(id, name, pass, detail){ rows.push({id, name, ok: !!pass, detail: String(detail == null ? '' : detail)}); }

// 儿歌首数从 js/rhyme.js 现算。此处曾经把 48 抄死在 A1/A2/E7 三处，
// 第四十六批删掉 8 首没证据的歌时，门红的是「数字对不上手抄表」而不是产品坏了——
// 会随内容涨跌的量一律现算，只有和内容无关的固定基线（64 故事 / 117 诗 / 14 叫声）才留在门里。
const NRHY = (fs.readFileSync(path.join(ROOT, 'js', 'rhyme.js'), 'utf8').match(/^\s*\{id:'/gm) || []).length;
// 真人演唱条数同样从 js/recordings.js 现算（第四十八批）
const NREC = recordings().length;
const uni = keyUniverse();
const famCount = {};
uni.forEach(v => famCount[v.fam] = (famCount[v.fam] || 0) + 1);
// 磁盘口径必须两种后缀都看：只看 .mp3 的话，真人演唱那一族 .ogg 在这个门里根本不存在
const disk = diskKeys(path.join(ROOT, 'audio'));

// ---------- A 口径规模 ----------
const WANT = {'story-intro':64, 'story-page':485, 'poem-intro':117, 'poem-line':513, 'talk':117, 'song':NRHY, 'song-rec':NREC, 'call':14};
const WANT_SUM = Object.values(WANT).reduce((a, b) => a + b, 0);
chk('A1', `键总数 = 各族条数之和 ${WANT_SUM}`, uni.size === WANT_SUM, uni.size);
chk('A2', `八个族的条数一字不差（六族固定基线 + song 现算 ${NRHY} 首 + song-rec 现算 ${NREC} 首）`,
  Object.keys(WANT).every(k => famCount[k] === WANT[k]) && Object.keys(famCount).length === Object.keys(WANT).length,
  JSON.stringify(famCount));
const sum = Object.values(famCount).reduce((a, b) => a + b, 0);
chk('A3', '族内无重复键（分族相加=总数）', sum === uni.size, sum + ' vs ' + uni.size);
chk('A4', '磁盘音频（mp3+ogg）= 口径减有意留空的演唱族', disk.size === uni.size - famCount.song, disk.size + ' vs ' + (uni.size - famCount.song));
// 报题文案必须由 js/*.js 里那两个真函数现算：断言写成「含当前标题/作者、句式没漂」，
// 不锁死整句 —— 否则家长改个故事标题就得先来改门；但函数一旦不再带标题（漏传字段、
// 退成写死的一句），这里当场红
const st = stories().find(x => x.id === 'alibaba');
const st0 = uni.get('s_alibaba_0').text;
chk('A5', '故事报题由 storyIntro 现算（带当前标题）',
  !!st && /^故事，/.test(st0) && st0.includes(st.title) && /。$/.test(st0), st0);
const gp = poems().find(p => p.id === 'goose');
const pp = universeFrom(sourceMap()).get('p_goose_0').text;
chk('A6', '诗词报题由 poemIntro 现算（题目+朝代+作者都在）',
  !!gp && pp.includes(gp.title.split(/[（(]/)[0]) && gp.author.split(' · ').every(a => pp.includes(a)) && /。$/.test(pp), pp);
chk('A7', '该配音色语速的族都配了（song/song-rec/call 三族不是 TTS，不配）',
  Object.keys(WANT).filter(k => k !== 'song' && k !== 'song-rec' && k !== 'call').every(k => !!VOICE_OF[k]),
  Object.keys(VOICE_OF).join(','));

// ---------- B 三方对账（跑真浏览器探针） ----------
let au = null, auErr = '';
try{
  const out = execFileSync(process.execPath, [path.join(ROOT, 'tools', '_audio-check.mjs')],
    {cwd: ROOT, encoding: 'utf8', maxBuffer: 1e8, stdio: ['ignore', 'pipe', 'pipe']});
  au = JSON.parse(out.slice(out.indexOf('{')));
}catch(e){ auErr = String(e.stdout || e.stderr || e.message).slice(0, 300); }
chk('B1', '_audio-check 跑通并吐出对账结果', au && au.规模, auErr || 'ok');
if(au){
  chk('B2', '孤儿文件 0 个（没人念的录音不进包）', au.孤儿数 === 0, au.孤儿数 + ' ' + (au.孤儿例 || []).slice(0, 4).join(' '));
  chk('B3', '页面真拼的键 = 口径键（双路差异 0）', au.双路差异数 === 0,
    au.双路差异数 + ' ' + (au.双路差异例 || []).slice(0, 3).join(' '));
  chk('B4', '源码每个拼键点都被口径登记', au.未建模拼键.length === 0, au.未建模拼键.join(',') || '0 项');
  chk('B5', '口径里没有空转族（登记了却没人拼）', au.空转族.length === 0, au.空转族.join(',') || '0 项');
  const hard = Object.entries(au.缺).filter(([k, v]) => k !== '演唱' && k !== '报题缺文件' && v);
  const m2 = Object.entries(au.缺).filter(([k, v]) => k === '报题缺文件' && v);
  chk('B6', '该有音频的不缺（含 64 条故事报题）', hard.length === 0 && m2.length === 0,
    JSON.stringify(au.缺) + ' 例 ' + ((au.缺例 || {}).缺文件例 || []).slice(0, 4).join(' '));
  chk('B7', 'PD 时长表覆盖每一首每一句', !au.PD['无'] && !au.PD['短'] && !au.PD['零'],
    JSON.stringify(au.PD));
  chk('B8', '页面键数与口径键数相等', au.规模.页面键数 === au.规模.口径键数,
    au.规模.页面键数 + ' vs ' + au.规模.口径键数);
  chk('B9', 'CALL_FILE 点了名就有录音、有录音就有时长',
    au.真叫声缺文件 === 0 && au.叫声缺时长 === 0, au.真叫声缺文件 + '/' + au.叫声缺时长);
  chk('B10', '探针零页面报错', (au.报错 || []).length === 0, JSON.stringify((au.报错 || []).slice(0, 3)));
  const NRHY = (fs.readFileSync(path.join(ROOT, 'js', 'rhyme.js'), 'utf8').match(/^\s*\{id:'/gm) || []).length;
  chk('B11', `规模字段自洽（117 诗 / 64 故事 / ${NRHY} 儿歌 / 14 叫声）`,
    au.规模.诗 === 117 && au.规模.故事 === 64 && au.规模.儿歌 === NRHY && au.规模.真叫声 === 14, JSON.stringify(au.规模));
}

// ---------- C 陈旧检测（屏幕上改过的字，录音必须被点名重录） ----------
const touches = lastTouch();
const base = staleReport({touches, cur: uni});
chk('C1', '工作区无漂移（基线）', base.stale.length === 0, base.stale.length + ' 条 ' + JSON.stringify(base.stale.slice(0, 2).map(x => x.key)));
chk('C2', '有文案的 1296 条全部比到（不是只比故事页 485 条）', base.compared === 1296, base.compared);
chk('C3', '历史快照零报错', base.nogood.length === 0, base.nogood.length);
function injected(key, text){
  const cur = new Map(uni);
  cur.set(key, {...cur.get(key), text});
  return staleReport({touches, cur});
}
const cTitle = injected('s_alibaba_0', '故事，阿里巴巴与四十大盗。');
chk('C4', '注入「改故事标题」→ 报题为陈旧（改前漏族）',
  cTitle.stale.length === 1 && cTitle.stale[0].key === 's_alibaba_0', JSON.stringify(cTitle.stale.map(x => x.key)));
const cLine = injected('p_goose_2', '曲项向天鸣。');
chk('C5', '注入「改诗句」→ 诗句为陈旧（改前完全没人管）',
  cLine.stale.length === 1 && cLine.stale[0].key === 'p_goose_2', JSON.stringify(cLine.stale.map(x => x.key)));
const cTalk = injected('x_goose', '从前有个骆宾王。七岁写的。');
chk('C6', '注入「改讲解」→ 讲解为陈旧',
  cTalk.stale.length === 1 && cTalk.stale[0].key === 'x_goose', JSON.stringify(cTalk.stale.map(x => x.key)));
const cIntro = injected('p_goose_0', '咏鹅，宋，骆宾王。');
chk('C7', '注入「改诗题朝代」→ 报题为陈旧',
  cIntro.stale.length === 1 && cIntro.stale[0].key === 'p_goose_0', JSON.stringify(cIntro.stale.map(x => x.key)));
const cPage = injected('s_alibaba_3', '第三天，强盗们又来敲门。');
chk('C8', '注入「改故事正文」→ 仍抓得住（老能力没丢）',
  cPage.stale.length === 1 && cPage.stale[0].key === 's_alibaba_3', JSON.stringify(cPage.stale.map(x => x.key)));
// 撤销注入必须回到 0，证明 C4~C8 是注入造成的，不是恒红
const undo = injected('p_goose_2', uni.get('p_goose_2').text);
chk('C9', '撤销注入后回到 0 条（判据不恒红）', undo.stale.length === 0, undo.stale.length);

// ---------- D 手抄镜像：口径只许有一处 ----------
// REC = 会往 _manifest.json 里写文案的三个工具（探针 _audio-check 是「页面侧镜像」，允许自己拼键）
const REC = ['audio-manifest.mjs', 'poem-audio.mjs', 'stale-audio.mjs'];
const TOOLS = [...REC, '_audio-check.mjs'];
const srcs = Object.fromEntries(TOOLS.map(f => [f, fs.readFileSync(path.join(ROOT, 'tools', f), 'utf8')]));
// 判据要看的是代码，不是注释——这些文件里到处在注释里写「改前是怎么错的」（含 /^z_/、'故事，'），
// 连注释一起匹配的话判据会自己咬自己（D4 第一版就是这么红的）
const code = s => s.split('\n').filter(l => !l.trim().startsWith('//')).join('\n');
chk('D1', '四个工具都 import audio-keys', TOOLS.every(f => /from ['"]\.\/audio-keys\.mjs['"]/.test(code(srcs[f]))),
  TOOLS.filter(f => !/from ['"]\.\/audio-keys\.mjs['"]/.test(code(srcs[f]))).join(',') || 'ok');
// 手抄的样子：重打「故事，」那句、重打题目里的「·」换算、自己写 s_<id>_0 的键
const COPY = [/'故事，'/, /replace\(\/·\/g/, /`s_\$\{[^}]*\}_0`/];
const copied = REC.filter(f => COPY.some(re => re.test(code(srcs[f]))));
chk('D2', '三个录音工具没有第二份手抄的报题公式', copied.length === 0, copied.join(',') || 'ok');
// 探针必须既「登记」又「查存在」两件事都做，只登记不查等于改前那半边瞎
const HAS0 = /used\.add\('s_'\s*\+\s*st\.id\s*\+\s*'_0'\)[\s\S]{0,80}miss\.故事报题/;
const probe = code(srcs['_audio-check.mjs']);
chk('D3', '探针登记并核对故事报题 s_<id>_0', HAS0.test(probe), HAS0.test(probe) ? 'ok' : '漏登记或漏核对');
const NOBLANKET = !/\/\^z_/.test(probe);
chk('D4', 'z_ 一族按 CALL_FILE 点名，不再一刀切放行', NOBLANKET && /CALLK\.forEach/.test(probe),
  '一刀切正则 ' + (NOBLANKET ? '已删' : '还在') + ' · CALL_FILE 名 ' + calls().length + ' 个');
chk('D5', '口径族与拼键类一一对应',
  [...new Set(uni.values())].every(v => !!FAM_CLASS[v.fam]) &&
  keySites().every(s => [...uni.values()].some(v => FAM_CLASS[v.fam] === s.cls)),
  keySites().length + ' 处拼键 / ' + Object.keys(FAM_CLASS).length + ' 个族');
// 证伪要用「同一条判据」去跑改前的源码，不能另写一个更松的正则
const fakeCopy = code(srcs['audio-manifest.mjs']).replace("text: v.text", "text: '故事，'+v.text+'。'");
chk('D6', '证伪：把改前的手抄「故事，」塞回去 → D2 正则抓得住',
  COPY.some(re => re.test(fakeCopy)), COPY[0].test(fakeCopy) ? '抓到' : '漏了（判据是假的）');
const fakeCopy2 = code(srcs['poem-audio.mjs']) + "\nconst intro = (t) => t.replace(/·/g, '，');\n";
chk('D7', '证伪：把改前的手抄「·」换算塞回去 → D2 正则抓得住',
  COPY.some(re => re.test(fakeCopy2)), COPY[1].test(fakeCopy2) ? '抓到' : '漏了（判据是假的）');
const no0 = probe.replace(/used\.add\('s_'\s*\+\s*st\.id\s*\+\s*'_0'\)/, 'void 0');
chk('D8', '证伪：把探针里 s_<id>_0 删掉（改前的样子）→ D3 同一条判据当场不过',
  no0.length < probe.length && !HAS0.test(no0), '删了 ' + (probe.length - no0.length) + ' 字');
const noz = probe.replace('CALLK.forEach', '[...HAVE].filter(function(f){return /^z_.+\\.mp3$/.test(f)}).forEach');
chk('D9', '证伪：把 z_ 一刀切放行塞回去（改前的样子）→ D4 同一条判据当场不过',
  /\/\^z_/.test(noz) && !/CALLK\.forEach/.test(noz), '一刀切回来了，D4 会红');
// 剥注释不能变成「藏问题」：原文里那串 /^z_/ 必须只是注释，代码里确实没有
chk('D10', '剥掉的只是注释（原文提到 /^z_/，代码里没有）',
  /\/\^z_/.test(srcs['_audio-check.mjs']) && !/\/\^z_/.test(probe),
  '注释里提到 · 代码已无');

// ---------- F 判据接线：盖章门的那些正则/字段名必须还吃得住现在的输出 ----------
// 本轮串行重跑真栽过一次：stale-audio 换了话术（「文字变了」→「文字改了、音频还是老录音」），
// _selfcheck 的正则没跟着改，那条判据当场瞎成 UNKNOWN——工具没坏、判据先坏，而且是静默地坏。
// 判据写死在另一个文件里 = 改这边忘了那边就没人知道，所以在这道门里把「两边对得上」钉住。
const scSrc = fs.readFileSync(path.join(ROOT, 'tools', '_selfcheck.mjs'), 'utf8');
// 从 _selfcheck 里抠出某条判据用到的 num(t, /…/) 正则，逐条拿去量真输出
function judgeRe(id){
  const i = scSrc.indexOf('id: "' + id + '"');
  if(i < 0) return [];
  // 只吃这一条判据的函数体：切到下一条 CHECKS 项为止（第一版切固定 1600 字，把邻条的
  // /待重录[：:]/ 也捞进来了，F1 因此在自家门口判红——截取范围本身也要钉准）
  const nx = scSrc.indexOf('id: "', i + 10);
  const seg = scSrc.slice(i, nx > 0 ? nx : i + 1600);
  return [...seg.matchAll(/num\(t,\s*\/([\s\S]*?)\/\s*\)/g)].map(m => m[1]);
}
function grabOut(file){
  try{
    return execFileSync('node', [path.join(ROOT, 'tools', file)],
      {cwd: ROOT, encoding: 'utf8', timeout: 240000, stdio: ['ignore', 'pipe', 'ignore']});
  }catch(e){ return 'RUNFAIL ' + e.message.slice(0, 80); }
}
const stOut = grabOut('stale-audio.mjs');
const stRe = judgeRe('stale-audio');
const blind = stRe.filter(re => !new RegExp(re).test(stOut));
chk('F1', '盖章门 B 的正则都能量到 stale-audio 现在的输出',
  stRe.length >= 3 && blind.length === 0 && !/^RUNFAIL/.test(stOut),
  blind.length ? '判据已经吃不到：' + blind.map(x => '/' + x + '/').join(' ')
               : stRe.length + ' 条全中 · 输出 ' + stOut.length + ' 字节');
// 证伪：话术漂一次（本轮踩过的那种改法），F1 同一条判据必须当场判红
const driftRe = stRe.filter(re => !new RegExp(re).test('本轮没有漂移：0 条 · 覆盖 1296 条'));
chk('F2', '证伪：话术漂一次 → F1 同一条判据立刻判红', driftRe.length > 0,
  '漂后吃不到的正则 ' + driftRe.length + '/' + stRe.length + ' 条');
// E 音频对账靠 _audio-check 输出里的字段名下判，字段名一改判据同样会静默变瞎
const auRaw = grabOut('_audio-check.mjs');
const auOut = (() => { const a = auRaw.indexOf('{'), b = auRaw.lastIndexOf('}');
  try{ return a >= 0 && b > a ? JSON.parse(auRaw.slice(a, b + 1)) : null; }catch(e){ return null; } })();
chk('F3', '_audio-check 的字段名与 _selfcheck 的 E 判据一一对得上',
  !!auOut && ['缺', '规模', '双路差异数', '未建模拼键', '空转族', '孤儿数', 'PD', '报错'].every(k => k in auOut) &&
  ['诗句', '讲解', '故事页', '故事报题', '演唱', '演唱实录'].every(k => k in auOut['缺']),
  auOut ? Object.keys(auOut).length + ' 个顶层字段齐' : '解析不出 JSON');

// lastTouch 靠 --diff-filter=AM 认「这条录音哪次动过」。音频文件一旦改名，AM 看不到它，
// 基准会取到改名之前那个提交（甚至整个漏掉），陈旧判定就会拿旧文案比新键。历史里现在 0 次改名，
// 所以取 AM 够用；真有人改名时这条先响，而不是让判定悄悄错下去。
const ren = execFileSync('git', ['log', '--oneline', '--diff-filter=R', '--name-status', '--', 'audio/'],
  {cwd: ROOT, encoding: 'utf8', maxBuffer: 1e8, stdio: ['ignore', 'pipe', 'ignore']});
chk('F4', '音频历史里 0 次改名（lastTouch 的 AM 口径够用）', ren.trim() === '',
  ren.trim() ? '出现改名：' + ren.trim().split('\n').slice(0, 2).join(' / ') : '0 条');

// ---------- E 自我证伪：判据本身必须抓得住 ----------
function rec(override){
  return reconcile({browser: new Set(uni.keys()), disk, uni, ...override});
}
function dropFam(fam){
  const m = new Map();
  uni.forEach((v, k) => { if(v.fam !== fam) m.set(k, v); });
  return m;
}
const e1 = rec({uni: dropFam('story-intro')});
chk('E1', '口径漏掉 story-intro → 立刻报 64 孤儿 + 64 页面独有',
  e1.orphan.length === 64 && e1.browserOnly.length === 64, e1.orphan.length + '/' + e1.browserOnly.length);
const e2 = rec({uni: dropFam('poem-intro')});
chk('E2', '口径漏掉 poem-intro → 立刻报 117', e2.orphan.length === 117 && e2.browserOnly.length === 117,
  e2.orphan.length + '/' + e2.browserOnly.length);
const e3 = rec({disk: new Set([...disk, 'z_dinosaur'])});
chk('E3', '塞一个没人念的 z_dinosaur.mp3 → 判成孤儿（改前一刀切放行，判不出）',
  e3.orphan.length === 1 && e3.orphan[0] === 'z_dinosaur', e3.orphan.join(','));
const e4 = rec({disk: new Set([...disk, 's_ghost_1'])});
chk('E4', '塞一个多出来的 s_ghost_1.mp3 → 判成孤儿', e4.orphan.length === 1 && e4.orphan[0] === 's_ghost_1', e4.orphan.join(','));
const e5 = rec({disk: new Set([...disk].filter(k => k !== 's_alibaba_0'))});
chk('E5', '藏掉 s_alibaba_0.mp3 → 判成缺文件（改前 0 缺）',
  e5.missing.length === 1 && e5.missing[0] === 's_alibaba_0', e5.missing.join(','));
const e6 = rec({sites: [...keySites(), {at: 'game:1', cls: 'h/0'}]});
chk('E6', '新增一族拼键（h/0）而口径没登记 → 判成未建模',
  e6.unmodeled.length === 1 && e6.unmodeled[0] === 'h/0', e6.unmodeled.join(','));
const e7 = rec({uni: dropFam('song')});
chk('E7', '口径漏掉 song 一族 → 报「空转族」而不是悄悄变绿', e7.deadFam.includes('r/PLAIN') || e7.browserOnly.length === NRHY,
  'deadFam ' + e7.deadFam.join(',') + ' / 页面独有 ' + e7.browserOnly.length);
// reconcile 在什么都不缺时必须全 0，证明 E1~E7 是注入造成的
const e0 = rec({});
chk('E8', '口径完整时 reconcile 四项全 0（不恒红）',
  e0.orphan.length === 0 && e0.missing.length === 0 && e0.nodeOnly.length === 0 &&
  e0.browserOnly.length === 0 && e0.unmodeled.length === 0 && e0.deadFam.length === 0,
  JSON.stringify({孤儿: e0.orphan.length, 缺: e0.missing.length, 双路: e0.nodeOnly.length + e0.browserOnly.length,
    未建模: e0.unmodeled.length, 空转: e0.deadFam.length}));
// 两条内容撞同一个 id = 录音键撞车，后录的一条会盖掉前一条（孩子点 A 故事听到 B）。
// 注入办法：把 alibaba 的 id 改成已存在的 antbread，口径必须当场抛，而不是悄悄盖掉
let dup = '';
try{ universeFrom({...sourceMap(), story: sourceMap().story.replace("{id:'alibaba'", "{id:'antbread'")}); dup = '没抛'; }
catch(e){ dup = e.message; }
chk('E9', '两族撞同一个键 → 口径当场抛错', /音频键重复/.test(dup), dup.slice(0, 70));
// 第四十八批新增的真人演唱一族。它和 song 那族长得像（同一个字母表、都是「唱歌」），
// 但性质相反：r_ 一族是有意一条都不放，v_ 一族是每条都必须有文件。这两件事都得有牙齿。
const e10 = rec({uni: dropFam('song-rec')});
chk('E10', `证伪：口径漏掉 song-rec 一族 → 报 ${NREC} 孤儿 + ${NREC} 页面独有`,
  e10.orphan.length === NREC && e10.browserOnly.length === NREC, e10.orphan.length + '/' + e10.browserOnly.length);
// 藏的这条从当前表里现取，不写死 id：第四十八批这里钉的是 `v_stars`，第四十九批《小星星》被
// 用户裁决下架（曲名挂错那一组），于是这颗注入拿一个盘上根本不存在的键去藏，missing 恒为 0——
// 牙齿掉了门自己不会说，是跑起来 FAIL 才看得见。取首条即可，内容再怎么增减它都咬得住。
const recProbe = recordings()[0];
const e11 = rec({disk: new Set([...disk].filter(k => k !== 'v_' + recProbe))});
chk('E11', `藏掉一条 v_${recProbe}.ogg → 判成缺文件（这一族不许当「有意留空」放过）`,
  e11.missing.length === 1 && e11.missing[0] === 'v_' + recProbe, e11.missing.join(','));

// ---------- 汇总 ----------
const bad = rows.filter(r => !r.ok);
rows.forEach(r => console.log((r.ok ? '  PASS  ' : '  FAIL  ') + r.id.padEnd(4) + r.name.padEnd(46) + r.detail.slice(0, 90)));
console.log('\n音频键对账与陈旧门：' + (bad.length ? 'FAIL ' + bad.length + ' 项' : 'PASS 全部通过（' + rows.length + ' 项）'));
fs.writeFileSync(path.join(ROOT, '_aukeys.txt'), JSON.stringify({口径: famCount, 磁盘: disk.size, rows}, null, 1), 'utf8');
process.exit(bad.length ? 1 : 0);
