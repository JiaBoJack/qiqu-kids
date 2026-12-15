// 第三十四道强制门（第四十四批新增）：儿歌曲谱「有没有出处」的尺子
//
// 为什么要这一道：家长原话「我对你生成的儿歌曲子完全失望了……你根据什么生成的曲子呀」。
// 翻旧账：48 首的旋律是早期凭记忆手抄进 js/rhyme.js 的，仓库里一个出处都没记；此前 33 道门里
// _sing-check 的 A1~A13 全部只验「字、音、拍自洽」——它能让「唱得和我写的谱一致」变红，
// 却永远叫不出「这根本就不是那首歌」。本门把内容层的真实性接进硬门：
//   1) 每一首都必须登记核实等级，且只许四种：v2（≥2 个互不隶属谱站逐句命中）/ v1（只有 1 站）/
//      rhyme（童谣，本无固定曲谱）/ u（发表曲目但手头谱面证实不了）；「站」一律按上游算——
//      同一份制谱稿被两家转载只算一个来源（第四十七批 R2 的站点级同源表）；
//   2) 逐句首调唱名串必须与账本 data/melody-sources.json 一字不差 —— 谁改了调子没改账本就红；
//   3) 账本里 v2 的每一句都要真有 ≥2 个不同站点，虚报站点当场红；
//   4) 童谣档要真的在谱站里找不着 —— 有谱却挂「无固定曲谱」等同偷懒，也红；
//   5) 这些等级必须写在家长看得见的地方。第四十四批起是「歌曲页说明行 + 家长中心那句统计」两处；
//      第五十五批按用户「丁」改成**只写家长中心那一句**（孩子屏幕上不再出现这种文字），
//      于是 E1/E2 从「该标的都标了」改钉「跟唱页一首都不许有说明行」，M9 改钉三档措辞仍在家长中心。
// 三档计数有只减不增的基线：u（待核对）与 v1（单源）只许往下走。
//
// 第四十五批加三条（家长原话「歌词你别截断了，就整个都放上吧」「你一直检查，直到所有的歌曲都不再跑调」）：
//   M11 歌词全本——账本 lyric 维度记着这首歌的整首歌词（站外歌词本原文存 ref），库里的字少一行就红；
//   M12 单句封顶 12 拍——旧《睡吧宝贝》一句被拉成 17 拍（≈9.4 秒），孩子听感就是「唱到一半断了」；
//   M13 八度不许打架——唱名对不等于音高对：《幸福拍手歌》起音写成主音上方的 sol、第四句尾 587→329
//        往下砸 10 个半音，六段共十二处，这就是「扯淡」里机器量得着的那一半。
// 三条各配一发现场证伪（F5 / F6 / F7），改前数据必须判红才算数。
//
// 第四十六批加两条（用户「按你建议的做」2026-12-13，同一批把谱面证据接进仓库）：
//   M14 v1 档整首不许零出处——v1 的说法是「曲谱只找到一处谱站」，而全库此前没有任何一道门
//        看管这句话。实测《睡吧宝贝》挂 v1 却 8 句 sites/files 全空，账目自相矛盾；
//   M15 同源转载只算一个谱站——两个「站点」引用的谱面文件里存在逐字符相同的整行即同一上游，
//        双站读数作废。《一二三四五》fysongs↔jp114 一条 83 字符谱行完全相同、
//        《蜗牛与黄鹂鸟》qupu123↔jianpujia 三条（最长 76 字符），两首因此降 v1。
// 两条各配一颗牙齿（F8 / F9）。F9 是拿同一批数据跑「只数站名的旧口径」与「查同源的新口径」，
// 旧口径必须判绿、新口径必须判红——否则这条尺子等于没牙。
//
// R1 再加一条：M16「本无固定曲谱」只许说给真的民间童谣听——rhyme 档必须落在人手白名单 RHYME_OK 里。
// 立案依据：xingfu《如果感到幸福你就拍拍手》24 句整首零出处却挂 rhyme，而它是 If You're Happy and You Know It
// 的中文填词、fysongs 站内有两份署名谱（38990/49760）——对家长说了「本无固定曲谱」这句假话。本批把它降 u，
// 牙齿 F10 把 bday 挂进 rhyme 证明这条尺子抓得住。M7 管的是「童谣里不许出现双站命中」，管不到这种挂错档。
//
// R2 再加一条：M17 档位必须与**站点级**同源表双向对齐。
// 立案依据：M15 只在「同一句引用的那些谱文件」之间比相同谱行，还要靠人手声明 sameOrigin——转载抄的是
// 同一份制谱稿，可每首歌各自被 OCR 出的噪声不同，于是同一对站在 A 歌露馅、在 B 歌照样算「两个站」。
// 整库现算：jianpujia↔qupu123 有 4 条逐字符相同的整行（最长 76 字符），fysongs↔jp114 有 1 条（83 字符）。
// 结果 tigers / stars / shishang / chongerfei 四首的「双站」全是这一对，去同源后 0 句真有 2 个上游——
// 它们此前挂在 v2、详情页一个字都不标，家长以为已核实。本批四首降 v1，v1 那句说明改成
// 「曲谱只有一处独立来源，未做交叉核实」（原句「只找到一处谱站」对这四首不准确：站名有两个，是一个上游）。
// 牙齿 F11：同一批账本按旧口径（只认人手声明）判绿、按站点级同源表判红；反向把真有双上游的 bday
// 压成 v1，「低档埋没证据」那个方向也必须红。
// 基线随之 v2 6→2、v1+u 25→29（挤掉虚账的结果，代价与方向记在 §5）。
//
// 证据随仓库走：data/melody-evidence/{scores,midi}，份数由 BASE.evidence 只增不减地守着
// （证据目录被清空时 M15 不许静默变绿）。口径与踩过的坑写在 data/melody-evidence/README.md。
//
// 用法：node tools/_melody-check.mjs（要 Chromium，CHROME_BIN）；全过退出 0，有不过退出 1。
import fs from 'fs';
import path from 'path';
import os from 'os';
import http from 'http';
import { spawn } from 'child_process';

const ROOT = process.env.APPROOT || path.join(import.meta.dirname, '..');
const CHROME_BIN = process.env.CHROME_BIN || '/usr/bin/chromium';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const rows = [];
function chk(id, name, ok, detail) { rows.push({ id, name, ok: !!ok, detail: String(detail == null ? '' : detail) }); }

/* ================= 源码侧：曲谱与等级都从磁盘现读 ================= */
const RHY = fs.readFileSync(path.join(ROOT, 'js/rhyme.js'), 'utf8');
const META = fs.readFileSync(path.join(ROOT, 'js/meta.js'), 'utf8');
const nm = RHY.match(/^const N = \{([^}]*)\}/m);
if (!nm) throw new Error('读不到音高表 N');
const N = {};
for (const x of nm[1].matchAll(/([A-Za-z0-9]+):([\d.]+)/g)) N[x[1]] = +x[2];
const SEMI = { 0: 1, 2: 2, 4: 3, 5: 4, 7: 5, 9: 6, 11: 7 };

function closeBracket(s, i) {
  let dep = 0;
  for (let j = i; j < s.length; j++) {
    const c = s[j];
    if (c === "'") { j = s.indexOf("'", j + 1); if (j < 0) j = s.length; continue; }
    if (c === '[') dep++;
    else if (c === ']') { dep--; if (!dep) return j; }
  }
  return s.length;
}
function noteToks(s, pos) {
  const k = s.indexOf('notes:[', pos);
  if (k < 0) return null;
  const e = closeBracket(s, k + 6);
  const inner = s.slice(k + 7, e);
  const toks = [];
  let dep = 0, st = -1;
  for (let j = 0; j < inner.length; j++) {
    const c = inner[j];
    if (c === "'") { j = inner.indexOf("'", j + 1); if (j < 0) j = inner.length; continue; }
    if (c === '[') { if (!dep) st = j; dep++; }
    else if (c === ']') { dep--; if (!dep && st >= 0) { toks.push(inner.slice(st + 1, j)); st = -1; } }
  }
  return { end: e, toks };
}
// token -> 频率（Hz）；休止（0 或读不出数）记 0，M13 只量响音之间的跳进
function tokHz(t) {
  const head = /^\s*([^,'"\s\]]+)/.exec(t);
  if (!head) return 0;
  const f = head[1].startsWith('N.') ? N[head[1].slice(2)] : parseFloat(head[1]);
  return Number.isFinite(f) ? f : 0;
}
// token -> 首调唱名（1..7）；休止与转调外音（♭7 这类）记 0，账本生成时已按同一口径剔除
function tokDeg(t) {
  const head = /^[\s'"]*([^,'"\s\]]+)/.exec(t);
  if (!head) return '0';
  let f;
  if (head[1].startsWith('N.')) f = N[head[1].slice(2)];
  else f = parseFloat(head[1]);
  if (!Number.isFinite(f) || f === 0) return '0';
  const st = Math.round(12 * Math.log2(f / 261.63));
  return String(SEMI[((st % 12) + 12) % 12] || '?');   // 休止=0，转调外音（♯4 之类）=?，与账本同一口径
}
// 第四十五批新增：token -> 时值（拍）。八音盒是按 notes 里的时值逐个排的，所以某一行的拍数
// 就是这一句要唱多久；写成纯函数才能拿假数据证伪。缺时值按 1 拍算，与 js/rhyme.js 的默认一致。
function tokDur(t) {
  const m = /^[^,]*,\s*([.\d]+)/.exec(t);
  const d = m ? parseFloat(m[1]) : 1;
  return Number.isFinite(d) ? d : 0;
}
function lineBeats(toks) { return toks.reduce((a, x) => a + tokDur(x), 0); }
function stripLyric(s) { return String(s).replace(/[\s\p{P}\p{S}]/gu, ''); }
function parseSongs(text) {
  const body = text.slice(text.indexOf('const RHYMES'));
  const stop = text.indexOf('const MELODY_LV');
  const seg = stop > 0 ? text.slice(text.indexOf('const RHYMES'), stop) : body;
  const out = [];
  for (const p of seg.split(/id:/).slice(1)) {
    const mm = p.match(/^\s*'([a-z0-9_]+)',\s*title:'([^']+)'/);
    if (!mm) continue;
    const ls = p.slice(p.indexOf('lines:['));
    const lines = [];
    let pos = 0;
    for (;;) {
      const tk = ls.indexOf("text:'", pos);
      if (tk < 0) break;
      const te = ls.indexOf("'", tk + 6);
      const t = ls.slice(tk + 6, te);
      const r = noteToks(ls, te);
      if (!r) break;
      lines.push({ text: t, deg: r.toks.map(x => tokDeg(x)).join(''), beats: lineBeats(r.toks), hz: r.toks.map(tokHz).filter(f => f > 0) });
      pos = r.end + 1;
    }
    out.push({ id: mm[1], title: mm[2], lines });
  }
  return out;
}
const SONGS = parseSongs(RHY);
const LVSRC = RHY.match(/const MELODY_LV = Object\.assign\(([\s\S]*?)\);/);
if (!LVSRC) throw new Error('读不到 MELODY_LV');
const LV = {};
for (const m3 of LVSRC[1].matchAll(/([a-z0-9_]+):'(v2|v1|rhyme|u)'/g)) LV[m3[1]] = m3[2];
// 第五十五批「丁」：MELODY_NOTE 那个常量随跟唱页说明行一起删了，三档措辞现在只活在
// 家长中心那一句统计里（js/meta.js renderParent 的 step 5）。M9 因此改钉两处源码事实：
// 那三句话仍在家长中心这一句里，而 js/ 里再没有任何一处拼装 class="msv-note"。
const NOTE_HTML = fs.readdirSync(path.join(ROOT, 'js')).filter(f => f.endsWith('.js'))
  .filter(f => fs.readFileSync(path.join(ROOT, 'js', f), 'utf8').indexOf('class="msv-note"') >= 0);
const LED = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/melody-sources.json'), 'utf8'));

/* ================= 纯函数：所有判据都写成可对入参调用的形式，证伪时喂改过的数据 ================= */
/* 基线（第四十四批定案时的实际读数；只许往更好的方向改）
   R1 例外一处：v1u 24 → 25。理由 ——《如果感到幸福你就拍拍手》整首零谱却挂着 rhyme
   （屏上写「童谣：各地唱法不同，本无固定曲谱」），这是假话；降到 u（待核对）后
   v1+u 从 24 变 25。方向是「假话少一句」，代价是「待核对多一首」，不是内容退步。
   R2 例外两处：v2 6 → 2、v1u 25 → 29。理由 —— 站点级同源表现算 `jianpujia↔qupu123` 有
   4 条逐字符相同的整行（最长 76 字符），而 tigers / stars / shishang / chongerfei 四首的
   「两个互不隶属谱站」正是这一对：它们从来只有一个上游，v2 是虚账。挤掉虚账之后
   真 v2 只剩 2 首（bday、songbie），v1+u 涨到 29。**地板数字变小不是标准放松，是账算对了**；
   代价照实记：M6 从此拦不住「已核实的歌只有 2 首」这一格，要往回抬只能靠真去找第二家
   互不隶属的上游（Commons 公有领域原曲那一路，见账本四首的 note）。
   R3 例外四处：v2 2 → 4、u 9 → 8、v1u 29 → 27、evidence 72 → 74，并新增一个基线维度 miss 48。
   理由 —— 从 Wikimedia Commons 取回两份公有领域 MIDI（《Twinkle Twinkle in unison》《Frère Jacques》，
   sha1/sha256 双对、逐轨唱名已落在 data/melody-evidence/），tigers / stars 各拿到**真第二家独立上游**，
   按 R2 那条「要往回抬只能靠真去找第二家」的路子抬回 v2（u 少 1、v1 少 1，故 v1+u 29 → 27）；
   evidence 是「入库谱面份数」的下限，本批新增 2 份 MIDI 转写谱 73 → 75，地板取 74；
   miss 是新判据 M18 的账：389 条站点声称里仍有 48 条非 v2 句在该站入库谱面里对不上，
   本批先如实记进基线（只减不增），v2 档另设 0 不中的硬红线。
   R4 例外一处：u 8 → 12。理由 —— 新判据 M19 逐首量「v1 的逐句出处覆盖率」（阈值沿用库里
   已有的九成尺子，不是新发明的门槛），《春天在哪里》14/30（47%）、《找朋友》5/6、《小毛驴》8/9、
   《一分钱》7/8 四首达不到，挂在 v1 就是在对家长夸大证据（屏上「曲谱只有一处独立来源」听着像
   整首都有据），按 R1 那次的同一处理降到 u（待核对）：`v1+u` 仍是 27 一句没涨，涨的只是 u 的上界。
   方向照实记：这是「假话少四句」换「待核对多四首」，同一批还补回 2 处真命中（friends 第4句、
   xiaoyanzi 第13句），M18 现算 392 条声称、v2 档 0 不中、其余档 48 不中一条没涨。 */
const BASE = { v2: 4, u: 12, v1u: 27, lyric: 5, leap: 5, v1zero: 0, evidence: 74, rhyme: 9, miss: 48 };
const BEAT_CAP = 12;   // M12 单句拍数上限，第四十五批改谱后的全库实测最大值

function diffSongs(a, b) { const x = new Set(a), y = new Set(b); return [a.filter(i => !y.has(i)), b.filter(i => !x.has(i))]; }
function checkM1(songs, lv) {
  const miss = songs.filter(s => !lv[s.id]).map(s => s.id);
  const extra = Object.keys(lv).filter(i => !songs.some(s => s.id === i));
  return { ok: !miss.length && !extra.length, d: '曲目 ' + songs.length + ' 首 · 有等级 ' + Object.keys(lv).length + ' 个 · 缺 ' + miss.length + (miss.length ? '(' + miss.slice(0, 4).join(',') + ')' : '') + ' · 多出 ' + extra.length };
}
function checkM3(songs, led) {
  let cmp = 0, bad = 0, first = '';
  for (const s of songs) {
    const L = (led.songs || {})[s.id];
    if (!L) { bad++; first = first || s.id + ' 无账本条目'; continue; }
    if (L.lines.length !== s.lines.length) { bad++; first = first || s.title + ' 句数 ' + s.lines.length + ' 对不上账本 ' + L.lines.length; cmp += s.lines.length; continue; }
    s.lines.forEach((ln, i) => { cmp++; if (ln.deg !== L.lines[i].deg) { bad++; first = first || s.title + '第' + (i + 1) + '句 码 ' + ln.deg + ' 账 ' + L.lines[i].deg; } });
  }
  return { ok: bad === 0, bad, cmp, d: '逐句比 ' + cmp + ' 句 · 不符 ' + bad + ' 句' + (first ? ' · 首处：' + first : '') };
}
// v2 的门槛与本批分级口径一致：≥90% 的句子在 2 个以上互不隶属的谱站里逐音命中，
// 且每一句都至少 1 站有下落、sites 里没有把同一个站名重复列两遍来凑数。
function checkM4(led) {
  let v2 = 0, thin = 0, dup = 0, orphan = 0, worst = '', worstR = 1;
  for (const id of Object.keys(led.songs || {})) {
    const L = led.songs[id];
    if (LV[id] !== 'v2' && L.lv !== 'v2') continue;
    v2++;
    const ls = L.lines || [];
    let dual = 0;
    ls.forEach(ln => {
      const s = ln.sites || [];
      if (new Set(s).size !== s.length) dup++;
      if (new Set(s).size >= 2) dual++;
      else if (!s.length || !(ln.files || []).length) orphan++;
    });
    const r = ls.length ? dual / ls.length : 0;
    if (r < 0.9) { thin++; if (r <= worstR) { worstR = r; worst = L.title + ' ' + dual + '/' + ls.length + ' 句凑不满 2 站'; } }
  }
  return { ok: thin === 0 && dup === 0 && orphan === 0, v2, songBad: thin, lineBad: dup + orphan, worst: worst || '', worstR: Math.round(worstR * 100) / 100,
    d: 'v2 共 ' + v2 + ' 首 · 双站不足九成 ' + thin + ' 首' + (worst ? '（最低 ' + Math.round(worstR * 100) + '%：' + worst + '）' : '') +
      ' · 站名重复凑数 ' + dup + ' 句 · 整句一个出处都没有 ' + orphan + ' 句' };
}
function checkM6(lv, songs) {
  const c = { v2: 0, v1: 0, rhyme: 0, u: 0 };
  songs.forEach(s => c[lv[s.id] || 'u']++);
  return { ok: c.v2 >= BASE.v2 && c.u <= BASE.u && (c.v1 + c.u) <= BASE.v1u && (c.v2 + c.v1 + c.rhyme + c.u) === songs.length, d: 'v2 ' + c.v2 + ' · v1 ' + c.v1 + ' · rhyme ' + c.rhyme + ' · u ' + c.u + '（基线 v2≥' + BASE.v2 + '、u≤' + BASE.u + '、v1+u≤' + BASE.v1u + '）' };
}
// 童谣档的说法是「本无固定曲谱」，那就拿 v2 同一把尺子量它：只要有 2 个互不隶属的谱站
// 逐句对得上，就说明谱子是找得着的，挂童谣等于偷懒。三五个音的单站偶然命中（do-mi-sol 这类
// 通用动机哪个站里都有）不算证据，只作为观察值打出来，供后续批次继续攻谱。
function checkM7(led, lv) {
  const rhy = Object.keys(led.songs || {}).filter(id => lv[id] === 'rhyme');
  let dual = 0, sus = 0, worst = '', oneHit = 0, lineTot = 0;
  rhy.forEach(id => {
    const L = led.songs[id];
    const ls = L.lines || [];
    lineTot += ls.length;
    const d = ls.filter(ln => new Set(ln.sites || []).size >= 2).length;
    oneHit += ls.filter(ln => (ln.sites || []).length >= 1).length;
    dual += d;
    if (d) { sus++; worst = worst || L.title + ' 有 ' + d + '/' + ls.length + ' 句在 2 个以上谱站里对得上'; }
  });
  return { ok: sus === 0, sus, dual, oneHit, lineTot, n: rhy.length, worst: worst || '',
    d: '童谣档 ' + rhy.length + ' 首 · 双站命中 ' + dual + ' 句（判据）· 单站偶然命中 ' + oneHit + '/' + lineTot + ' 句（只作观察）· 不该挂童谣 ' + sus + ' 首' + (worst ? ' · ' + worst : '') };
}
/* 独立小抄：三首公认曲目按人耳/纸面手写死，防止账本被一次错误的重新生成整体污染 */
const PIN = { bday: ['556517', '556521', '5553176', '443121'], tigers: ['1231', '1231', '345', '345', '565431', '565431', '151', '151'], stars: ['1155665', '4433221', '5544332', '5544332', '1155665', '4433221'] };
function checkM8(songs, pin) {
  let n = 0, bad = 0, detail = [];
  Object.keys(pin).forEach(id => {
    const s = songs.find(x => x.id === id);
    if (!s) { bad++; detail.push(id + ' 不在库里'); return; }
    pin[id].forEach((d, i) => { n++; if ((s.lines[i] || {}).deg !== d) { bad++; detail.push(s.title + '第' + (i + 1) + '句 码 ' + (s.lines[i] || {}).deg + ' 手抄 ' + d); } });
  });
  return { ok: bad === 0, d: '手抄对照 ' + n + ' 句 · 不符 ' + bad + ' 句' + (detail.length ? ' · ' + detail.slice(0, 2).join(' | ') : '') };
}

/* M11 歌词全本（第四十五批新增）：家长原话「歌词你别截断了，就整个都放上吧」。
   「唱到一半断开」的真因多半不是音，而是库里只抄了半首歌。凡是账本里登记了 lyric 的曲子，
   产品每一行的字（去空格与标点）必须与账本 lyric.lines 完全一致，行数也必须相等；
   登记的曲目数只增不减。比的是「产品 vs 账本」：lyric.lines 是站外歌词本抄下来的独立文本，
   ref 存出处原文，异写在 note 里写明，所以不是自己对自己。 */
function checkM11(songs, led, base) {
  const reg = Object.keys(led.songs || {}).filter(id => (led.songs[id] || {}).lyric);
  let cmp = 0, bad = 0, first = '';
  for (const s of songs) {
    const y = ((led.songs || {})[s.id] || {}).lyric;
    if (!y) continue;
    cmp++;
    const want = (y.lines || []).map(stripLyric);
    const got = s.lines.map(l => stripLyric(l.text));
    if (!y.ref || !y.ref.length || !y.note) { bad++; first = first || s.title + ' 的 lyric 没记 ref/note，出处无从复核'; continue; }
    if (got.length !== want.length || got.join('') !== want.join('')) {
      bad++;
      if (!first) first = s.title + ' 库里 ' + s.lines.length + ' 行 / ' + got.join('').length + ' 字，歌词本 ' + want.length + ' 行 / ' + want.join('').length + ' 字' +
        (want.join('').length > got.join('').length ? '——缺的 ' + (want.join('').length - got.join('').length) + ' 个字就是唱到一半断掉的那半首' : '');
    }
  }
  return { ok: bad === 0 && reg.length >= base, reg: reg.length, cmp, bad,
    d: '登记全本歌词 ' + reg.length + ' 首（基线 ≥' + base + '）· 逐首比对 ' + cmp + ' 首 · 不符 ' + bad + ' 首' + (first ? ' · 首处：' + first : '') };
}
/* M12 单句拍数上限（第四十五批新增）：一句拖过 12 拍，孩子听到的就是「这句怎么还没唱完」。
   旧《睡吧宝贝》第一句被拉成 17 拍（约 9.4 秒）——这条判据在改谱之前就会当场红。
   上限取第四十五批改完全库后的实测最大值 12 拍（小燕子 / 世上只有妈妈好 / 我是小茶壶）。 */
function checkM12(songs, cap) {
  let n = 0, over = 0, frac = 0, worst = { b: 0, t: '' };
  for (const s of songs) for (const l of s.lines) {
    n++;
    if (Math.abs(l.beats * 2 - Math.round(l.beats * 2)) > 1e-9) frac++;
    if (l.beats > cap) { over++; if (l.beats >= worst.b) worst = { b: l.beats, t: s.title + '·' + l.text }; }
    else if (l.beats > worst.b) worst = { b: l.beats, t: s.title + '·' + l.text };
  }
  return { ok: over === 0 && frac === 0, n, over, frac, cap, worst,
    d: '全库 ' + n + ' 句 · 上限 ' + cap + ' 拍 · 超限 ' + over + ' 句 · 非半拍整数倍的句子 ' + frac + ' 句 · 实测最长 ' + worst.b + ' 拍（' + worst.t + '）' };
}

/* M13 八度打架（第四十五批新增）：家长说的「跑调 / 扯淡」，机器量得着的那一半就是八度写错——
   唱名（deg）对上不等于音高对，同一个 `5` 写成 C 还是 C5，谱面差一个八度，八音盒播出来就是乱跳。
   第四十五批《如果感到幸福你就拍拍手》就是这么写的：起音用 C5（主音 F 上方五度）而真谱是主音下方的 sol，
   第四句尾更出现 587→329（差 10 个半音）的下砸，六段重复十二处。判据两条：
   ① 句内相邻音头之间绝不允许跳过八度（>12 半音）——这是硬红线；
   ② ≥10 半音（大七度及以上）的大跳总数只减不增（第四十五批改完全库实测 5 处：《生日快乐》《睡吧宝贝》
      各有出处可查的八度跳、《春天在哪里》三处），多一处就红。 */
function checkM13(songs, base) {
  let big = 0, huge = 0, lines = 0, worst = { n: 0, t: '' };
  const per = {};
  for (const s of songs) {
    for (const l of s.lines) {
      lines++;
      const f = l.hz || [];
      let c = 0;
      for (let i = 1; i < f.length; i++) {
        const st = Math.abs(Math.round(12 * Math.log2(f[i] / f[i - 1])));
        if (st > 12) huge++;
        if (st >= 10) { big++; c++; }
      }
      per[s.id] = (per[s.id] || 0) + c;
      if (c > worst.n) worst = { n: c, t: s.title + '·' + l.text };
    }
  }
  const top = Object.entries(per).filter(e => e[1]).sort((a, b) => b[1] - a[1]).slice(0, 4).map(e => e[0] + ':' + e[1]).join(' ');
  return { ok: huge === 0 && big <= base, big, huge, lines, worst,
    d: '全库 ' + lines + ' 句 · 跳过八度（>12 半音）' + huge + ' 处 · ≥10 半音大跳 ' + big + ' 处（基线 ≤' + base + '）· 最集中的一句 ' + worst.n + ' 处（' + worst.t + '）· 分曲 ' + top };
}

/* ================= 第四十六批：谱面证据随仓库走 + 两条新尺子 =================
   data/melody-evidence/scores/*.txt 是账本 files[] 引用的原始谱面（每份头部一行
   source=<站点>-<条目号>），midi/ 是公有领域原曲 MIDI。此前这些证据只活在 /tmp，
   仓库里 0 字节——任何人在 CI 里都复核不了，等于账本自说自话。
   M14：v1 档整首不许一个出处都没有（v1 的说法是「只找到一处谱站」，零处就是记账错）；
   M15：同源转载只算一个谱站——两个「站点」引用的谱面文件里若存在逐字符相同的整行
        （去空白 ≥12 字符且含数字），判同一上游制谱稿，双站读数作废。
        这条尺子是第四十六批被《一二三四五》《蜗牛与黄鹂鸟》逼出来的：前者 fysongs↔jp114
        有一条 83 字符完全相同的谱行，后者 qupu123↔jianpujia 有 3 条（最长 76 字符）——
        OCR 手误让两家「碰巧」打出一模一样的 83 个字符，不可能；它们是同一份稿子的转载。 */
const EVD = path.join(ROOT, 'data/melody-evidence', 'scores');
const EV_FILES = fs.existsSync(EVD) ? fs.readdirSync(EVD).filter(f => f.endsWith('.txt')) : [];
function evNorm(txt) {
  const out = [];
  for (let l of txt.split('\n')) {
    l = l.trim();
    if (!l || l.startsWith('%') || /^[a-z_]+=/.test(l) || /^\d\/\d$/.test(l)) continue;
    const sq = l.replace(/\s+/g, '');
    if (sq.length >= 12 && /\d/.test(sq)) out.push(sq);
  }
  return out;
}
const evCache = new Map();
/* M18 用的「整份拼接流」：简谱 OCR 的换行是版面不是乐句，所以一整份谱面拼成一条流，
   只保留 1..7（休止符 0、附点、高音点、小节线都不算断链），再拿句子的音高序列去查连续子串。 */
function evFlow(txt) {
  const out = [];
  for (let l of txt.split('\n')) {
    l = l.trim();
    if (!l || l.startsWith('%') || /^[a-z_]+=/.test(l) || /^\d\/\d$/.test(l)) continue;
    out.push(l.replace(/[^1-7]/g, ''));
  }
  return out.join('');
}
function evFile(name) {
  if (!evCache.has(name)) {
    const p = path.join(EVD, name);
    if (!fs.existsSync(p)) evCache.set(name, null);
    else {
      const txt = fs.readFileSync(p, 'utf8');
      const m = /^source=(.+)-\d+\s*$/m.exec(txt);
      evCache.set(name, { site: m ? m[1] : '未知站点', lines: evNorm(txt), flow: evFlow(txt) });
    }
  }
  return evCache.get(name);
}
/* R2（第四十七批）：同源关系是**站点级**的，不是句子级的。
   M15 原先只在「同一句引用的那些谱文件」之间比相同谱行，还要靠人手在账本里声明 `sameOrigin`。
   这有洞：两家转载的是同一份制谱稿，可每首歌各自被 OCR 出来的噪声不同——某一首歌的某一句
   可能一个相同行都对不上，于是 M15 在那句上并不了站，两个站名照旧算「互不隶属」。
   整库口径实测：把 `scores/` 里全部谱面的规范化谱行按站点取交集，
   `jianpujia↔qupu123` 有 **4 条逐字符相同的整行**（最长 76 字符，见证 一分钱.txt || 一分钱_2.txt）、
   `fysongs↔jp114` 有 **1 条**（83 字符）。76 个字符连 q/s/'/-/~ 这些记号都错得一模一样，
   不可能是两次独立 OCR。所以这两个对**在整库任何一首歌里都只算一个上游**——不再逐句赌运气、不再等人声明。 */
function buildSiteSOP() {
  const bySite = new Map();
  for (const f of EV_FILES) {
    const e = evFile(f);
    if (!e) continue;
    if (!bySite.has(e.site)) bySite.set(e.site, new Map());
    const mp = bySite.get(e.site);
    for (const x of e.lines) if (!mp.has(x)) mp.set(x, f);
  }
  const names = [...bySite.keys()].sort();
  const out = new Map();
  for (let a = 0; a < names.length; a++) for (let b = a + 1; b < names.length; b++) {
    let n = 0, wit = '';
    for (const [line, fa] of bySite.get(names[a])) if (bySite.get(names[b]).has(line)) {
      n++; if (!wit) wit = fa + ' || ' + bySite.get(names[b]).get(line) + '（' + line.length + ' 字符逐字符相同）';
    }
    if (n) out.set([names[a], names[b]].sort().join('↔'), { n, wit });
  }
  return out;
}
const SITE_SOP = buildSiteSOP();
// strict=false 时退回旧口径（只认账本里人手声明过的那几对，不看站点级证据），F11 用它自证 M17 有牙
function aliveUpstreams(names, declaredKeys, strict) {
  const alive = [];
  for (const s of names) {
    let merged = false;
    for (const k of alive) {
      const key = [k, s].sort().join('↔');
      if ((strict && SITE_SOP.has(key)) || (declaredKeys && declaredKeys.has(key))) { merged = true; break; }
    }
    if (!merged) alive.push(s);
  }
  return alive;
}
/* M17（第四十七批 R2）：档位必须与站点级同源表对齐，**两个方向都查**。
   方向一「假 v2」：挂着 v2 却没有九成句子能落在 2 个独立上游上 → 详情页一个字都不标，家长以为已核实 → 红。
   方向二「埋没证据」：只有一处谱源的 v1 / 待核对 u / 童谣 rhyme，按同一把尺子其实已经有 ≥90% 双上游
   → 屏上那句「曲谱只有一处独立来源」就成了自我贬低，同样是不实 → 红。
   这条与 M15 的分工：M15 盯 v2 的**谱文件是否真在库里、是否同源**（证据层），M17 盯**全库每一首的档位
   与证据强度是否相称**（口径层），旧口径（句子级、要人声明）判绿而新口径判红的那些歌，就是 M15 的漏网。 */
function checkM17(lv, led, strict) {
  const over = [], under = [], rows = [];
  for (const id of Object.keys(led.songs || {})) {
    const S = led.songs[id];
    const declared = new Set((S.sameOrigin || []).map(p => [p[0], p[1]].sort().join('↔')));
    const ls = S.lines || [];
    let dual = 0;
    for (const ln of ls) {
      const names = [...new Set(ln.sites || [])];
      if (aliveUpstreams(names, declared, strict).length >= 2) dual++;
    }
    const r = ls.length ? dual / ls.length : 0;
    rows.push({ id, t: S.title, lv: S.lv || lv[id], r, dual, n: ls.length });
    if (r >= 0.9 && S.lv !== 'v2') under.push(id);
    if (r < 0.9 && S.lv === 'v2') over.push(id);
  }
  const list = arr => arr.map(i => (led.songs[i] || {}).title || i).join('、');
  return {
    ok: over.length === 0 && under.length === 0, over, under, rows,
    pairs: SITE_SOP.size,
    d: '按站点级同源表（' + SITE_SOP.size + ' 对：' + [...SITE_SOP.keys()].join(' · ') + '）逐首重算 '
      + rows.length + ' 首 · 假 v2 ' + over.length + ' 首' + (over.length ? '：' + list(over) + '——挂着 v2 却没有九成句子落在两个独立上游上，详情页不标说明等于骗家长' : '')
      + ' · 低档埋没证据 ' + under.length + ' 首' + (under.length ? '：' + list(under) + '——它们其实已有 ≥90% 双上游，屏上那句「只有一处来源」是假谦虚' : '')
  };
}
/* M16（第四十七批 R1）：`rhyme` 那句说明写的是「各地唱法不同，本无固定曲谱」——这是**关于这首歌本身的断言**，
   不是「我没查到谱」的委婉说法。M7 只拦「童谣里冒出双站命中」，拦不住「一首有固定曲谱的发表曲目被挂成童谣」：
   《如果感到幸福你就拍拍手》xingfu 正是这种（If You're Happy and You Know It 的中文填词，fysongs.cn 站内有
   两份署名谱 38990/49760，本批实测库里那四种句型在四份同名谱里逐句 0 命中），此前 24 句零出处还挂着童谣档，
   对家长说的是一句假话。口径：rhyme 档只许出现在下面这份**人手白名单**里（都是各地唱法确不同的民间童谣），
   白名单外的曲子挂 rhyme 就红；要往白名单里加歌得由人写理由，脚本不自动扩。 */
const RHYME_OK = ['mouse', 'lullaby', 'hama', 'laju', 'baitu', 'piqiu', 'sanlun', 'chengmen', 'pai'];
function checkM16(lv, led, base) {
  const rhy = Object.keys(lv || {}).filter(id => lv[id] === 'rhyme');
  const bad = rhy.filter(id => !RHYME_OK.includes(id));
  const gone = RHYME_OK.filter(id => lv[id] !== 'rhyme');
  return { ok: bad.length === 0 && rhy.length <= base, bad, gone, n: rhy.length,
    d: '童谣档 ' + rhy.length + ' 首（基线 ≤' + base + '）· 白名单外的 ' + bad.length + ' 首'
      + (bad.length ? '：' + bad.map(i => (led.songs[i] || {}).title || i).join('、') + '——它们有固定曲谱，不许躲在「本无固定曲谱」后面' : '')
      + (gone.length ? ' · 白名单里已不挂童谣的 ' + gone.length + ' 首：' + gone.map(i => (led.songs[i] || {}).title || i).join('、') : '') };
}
/* M18（第四十七批 R3）：账本每一句都写着「这串音在 X 站找到了」，可前面 34 道门里
   **没有一道回头去落盘的谱面里查一遍**。M15 只查 v2 句子的谱文件在不在库里、行不行得通，
   M17 只查站名的个数与同源关系——站名是**声称**，`scores/` 里的谱面才是**证据**，两者从不对账。
   本批实测这个洞有多大：377 条「某句命中于某站」的声称里有 **57 条**，在该站入库谱面里
   一个音都对不上（例如《送别》第 4/10 句 53517 写的是 jp114 的 `送别_3.txt`，
   真身在另一份稿 `送别_4.txt`；《小星星》第 2/6 句 4433221 声称 qupu123，
   而 qupu123 全库任何一份谱里都找不到这串音——那份是变奏谱）。
   口径：整份谱面拼成一条流、只留 1..7、要求逐句音高序列为**连续子串**；
   引用里的 `#N` 只是给人看的位置，不参与判定。
   硬红线两条：v2 档一句都不许不中；「声称某站却库里没有该站的谱」与「引用不存在的谱面文件」都为零。
   其余档位的非 v2 不中数走基线（只减不增），因为它们是 v1/rhyme 的历史账，本批先如实记账。 */
function checkM18(led, base) {
  let claims = 0, miss = 0, v2miss = 0, bare = 0, gone = 0;
  const per = {}, bad = [];
  for (const id of Object.keys(led.songs || {})) {
    const S = led.songs[id];
    (S.lines || []).forEach((ln, i) => {
      const d = String(ln.deg || '').replace(/[^1-7]/g, '');
      if (!d) return;
      for (const site of [...new Set(ln.sites || [])]) {
        claims++;
        per[site] = per[site] || { n: 0, hit: 0 };
        per[site].n++;
        let mine = 0, hit = false;
        for (const f of ln.files || []) {
          const e = evFile(String(f).split('#')[0]);
          if (!e) { gone++; continue; }
          if (e.site !== site) continue;
          mine++;
          if (e.flow.includes(d)) { hit = true; break; }
        }
        if (hit) per[site].hit++;
        else if (!mine) { bare++; bad.push(S.title + '第' + (i + 1) + '句→' + site + '（库里没有该站谱面）'); }
        else { miss++; if (S.lv === 'v2') v2miss++; bad.push(S.title + '第' + (i + 1) + '句 ' + d + '→' + site + '（查了 ' + mine + ' 份不中）'); }
      }
    });
  }
  const top = Object.entries(per).sort((a, b) => b[1].n - a[1].n)
    .map(e => e[0] + ' ' + e[1].hit + '/' + e[1].n).join(' · ');
  return { ok: v2miss === 0 && bare === 0 && gone === 0 && miss <= base, claims, miss, v2miss, bare, gone, per,
    d: '逐句回查落盘谱面：' + claims + ' 条「这句命中 X 站」的声称 · v2 档不中 ' + v2miss +
      '（硬红线 0）· 其余档不中 ' + miss + '（基线 ≤' + base + '）· 声称该站却无该站入库谱面 ' + bare +
      ' · 引用不存在的谱面文件 ' + gone + ' 处 · 分站命中 ' + top + (bad.length ? ' · 首处：' + bad[0] : '') };
}
/* M19（第四十七批 R4）：档位那句「曲谱只有一处独立来源」，账本里从来没有一个字段对着它量过。
   M4/M15/M17/M18 全部只看 v2，M14 只问「v1 这首歌整首有没有**至少一句**出处」——
   于是《春天在哪里》30 句里 16 句在任何谱面中都找不到（覆盖 47%），照样挂着 v1，
   详情页对家长的读数是「有一处独立来源」，听起来像整首都有据，实际一半是我记忆里凑的。
   口径沿用库里已有的那把「九成」尺子（M4 的 v2 双站率、M17 的档位对齐都是 ≥0.9），不是新发明：
   **v1 档要求整首逐句出处覆盖率 ≥90%**，达不到的挂 u（「曲谱待核对，可能与我记忆里的调子有出入」
   ——这句对半凭空造的歌才是实话）。补引的口径同时收紧：只认**同名谱文件**（文件名去 .txt 与
   _N 后缀等于歌名）里 ≥4 音的连续命中，跨歌命中与两三音的图案一律不算证据（防 M18 式的假命中）。
   u / rhyme 档不做覆盖率要求（它们本来就自认没核实），但逐首打出来当观察值，供后续批次继续攻谱。 */
const V1_COV = 0.9;
function checkM19(led) {
  const cov = l => { const ls = led.songs[l].lines || []; const n = ls.filter(x => (x.sites || []).length || (x.files || []).length).length; return { n, tot: ls.length, r: ls.length ? n / ls.length : 1 }; };
  const v1 = Object.keys(led.songs || {}).filter(id => (led.songs[id] || {}).lv === 'v1');
  const bad = v1.filter(id => cov(id).r < V1_COV);
  const worst = v1.map(id => Object.assign({ id }, cov(id))).sort((a, b) => a.r - b.r)[0] || { id: '', r: 1, n: 0, tot: 0 };
  const lo = k => Object.keys(led.songs || {}).filter(id => (led.songs[id] || {}).lv === k)
    .map(id => cov(id)).reduce((a, c) => [a[0] + c.n, a[1] + c.tot], [0, 0]);
  const pct = x => Math.round(x * 100) + '%';
  const g = {}; ['v1', 'u', 'rhyme', 'v2'].forEach(k => { const s = lo(k); g[k] = s[1] ? pct(s[0] / s[1]) : '—'; });
  return { ok: bad.length === 0, bad, worst, v1n: v1.length, g,
    d: '逐句出处覆盖率（判据只看 v1，阈值 ' + pct(V1_COV) + '，与 M4/M17 的九成同一把尺）· v1 ' + v1.length +
      ' 首里不满九成 ' + bad.length + ' 首' + (bad.length ? '：' + bad.map(i => led.songs[i].title + ' ' + cov(i).n + '/' + cov(i).tot + '（' + pct(cov(i).r) + '）').join('、') : '') +
      ' · 最低 ' + ((led.songs[worst.id] || {}).title || '无') + ' ' + worst.n + '/' + worst.tot + '（' + pct(worst.r) + '）' +
      ' · 分档全库 ' + ['v1', 'u', 'rhyme', 'v2'].map(k => k + ' ' + g[k]).join(' · ') };
}
/* ================= 第四十七批 R5：证据库那份说明书自己也得对过户 =================
   data/melody-evidence/README.md 是给复核者（以及下一次的我）看的入口文档，
   可此前 34 道门里没有任何一道读过它。于是 R3/R4 把 scores/ 从 73 份加到 75 份、midi/ 从 1 份加到 3 份、
   账本站点声称从 377 涨到 392，说明书照旧写 73 / 1 / 377；更糟的是它那句「APK 要把 data/ 整份打进 assets」
   与 android/app/build.gradle.kts 的 syncWebApp 白名单（index.html、manifest.webmanifest、sw.js、
   css、js、icons、audio——没有 data）直接矛盾。M20 把说明书里每条自报读数拿去跟
   fs 现算、账本现算、gradle 现解析逐字对齐：错一个数字就红，删一条声明也红。 */
const EVROOT = path.join(ROOT, 'data/melody-evidence');
const NUM = s => Number(String(s).replace(/,/g, ''));
function dirStat(dir) {
  const o = { n: 0, b: 0, files: new Set() };
  if (!fs.existsSync(dir)) return o;
  (function walk(rel) {
    for (const e of fs.readdirSync(path.join(dir, rel), { withFileTypes: true })) {
      const r = rel ? rel + '/' + e.name : e.name;
      if (e.isDirectory()) walk(r);
      else { o.n++; o.b += fs.statSync(path.join(dir, r)).size; o.files.add(r); }
    }
  })('');
  return o;
}
function checkM20(txt, led, mainTxt) {
  const bad = [], L = txt.split('\n');
  let wl = [];
  const img = { rows: 0, uniq: 0, sum: 0, usum: 0 };
  const ds = {};
  // 1) 三个子目录行「N 份 · M 字节」必须等于磁盘现算
  for (const d of ['scores', 'midi', 'session-b']) {
    ds[d] = dirStat(path.join(EVROOT, d));
    const row = L.find(x => x.indexOf('| `' + d + '/` |') === 0);
    const c = row ? /([\d,]+) 份 · ([\d,]+) 字节/.exec(row) : null;
    if (!c) { bad.push(d + '/ 那行没写「N 份 · M 字节」'); continue; }
    if (NUM(c[1]) !== ds[d].n || NUM(c[2]) !== ds[d].b)
      bad.push(d + '/ 说明书 ' + c[1] + ' 份·' + c[2] + ' 字节，磁盘现算 ' + ds[d].n + ' 份·' + ds[d].b + ' 字节');
  }
  // 2) 合计（不含本 README——含进去就成了自己引用自己的字节数，改一个字就对不上）
  const all = dirStat(EVROOT), rds = fs.statSync(path.join(EVROOT, 'README.md')).size;
  const tr = L.find(x => /^\| \*\*合计（不含本 README）\*\*/.test(x));
  const tc = tr ? /(\d[\d,]*) 个文件 · ([\d,]+) 字节/.exec(tr) : null;
  if (!tc) bad.push('合计那行缺失或没写「N 个文件 · M 字节」');
  else if (NUM(tc[1]) !== all.n - 1 || NUM(tc[2]) !== all.b - rds)
    bad.push('合计 说明书 ' + tc[1] + ' 个·' + tc[2] + ' 字节，现算（不含 README ' + rds + ' 字节）' + (all.n - 1) + ' 个·' + (all.b - rds) + ' 字节');
  // 3) 账本 ↔ scores/ 双向对账（这条不是比字符串：账本一改就得重算）
  const ref = new Set();
  for (const id of Object.keys(led.songs || {})) for (const x of (led.songs[id].lines || [])) for (const f of (x.files || [])) ref.add(String(f).split('#')[0]);
  const have = ds.scores ? ds.scores.files : new Set();
  const missing = [...ref].filter(f => !have.has(f)), orphan = [...have].filter(f => !ref.has(f));
  const c1 = /谱文件名去重 \*\*([\d,]+) 个\*\*/.exec(txt), c2 = /`scores\/` 里 \*\*([\d,]+) 份\*\*/.exec(txt);
  const c3 = /引用而库里没有的 (\d+) 个，库里躺着没人引用的 (\d+) 个/.exec(txt);
  if (!c1 || !c2 || !c3) bad.push('对账段三处读数缺一处');
  else {
    if (NUM(c1[1]) !== ref.size) bad.push('去重引用 说明书 ' + c1[1] + '，现算 ' + ref.size);
    if (NUM(c2[1]) !== have.size) bad.push('scores 份数 说明书 ' + c2[1] + '，现算 ' + have.size);
    if (NUM(c3[1]) !== missing.length) bad.push('引用而缺 说明书 ' + c3[1] + '，现算 ' + missing.length + (missing.length ? '（' + missing.slice(0, 3).join('、') + '）' : ''));
    if (NUM(c3[2]) !== orphan.length) bad.push('入库没人引用 说明书 ' + c3[2] + '，现算 ' + orphan.length + (orphan.length ? '（' + orphan.slice(0, 3).join('、') + '）' : ''));
  }
  // 4) 站点命中总次数与分站逐项
  const sf = {};
  for (const id of Object.keys(led.songs || {})) for (const x of (led.songs[id].lines || [])) for (const s of (x.sites || [])) sf[s] = (sf[s] || 0) + 1;
  const tot = Object.values(sf).reduce((a, b) => a + b, 0);
  const sc = /站点命中总次数 \*\*([\d,]+)\*\*：([^\n]+)/.exec(txt);
  if (!sc) bad.push('站点命中总次数那句缺失');
  else {
    const claim = {}; for (const m of sc[2].matchAll(/([a-z0-9-]+) ([\d,]+)/g)) claim[m[1]] = NUM(m[2]);
    if (NUM(sc[1]) !== tot) bad.push('总次数 说明书 ' + sc[1] + '，现算 ' + tot);
    for (const k of new Set([...Object.keys(sf), ...Object.keys(claim)]))
      if (NUM(claim[k] || 0) !== (sf[k] || 0)) bad.push(k + ' 说明书 ' + (claim[k] === undefined ? '未列' : claim[k]) + '，现算 ' + (sf[k] || 0));
  }
  // 5) 说明书引用的门内基线必须就是 BASE 里的值
  const bc = /BASE\.evidence = (\d+)/.exec(txt);
  if (!bc) bad.push('没写 BASE.evidence');
  else if (NUM(bc[1]) !== BASE.evidence) bad.push('BASE.evidence 说明书 ' + bc[1] + '，门里 ' + BASE.evidence);
  // 6) 被 DNS 挡住的站，账本句数也得跟着账本走（旧文档写 114，账本现算 113）
  const qc = /`qupu123\.com`[^\n]*?账本 (\d+) 句/.exec(txt);
  if (!qc) bad.push('qupu123 那行没记账本句数');
  else if (NUM(qc[1]) !== (sf.qupu123 || 0)) bad.push('qupu123 句数 说明书 ' + qc[1] + '，现算 ' + (sf.qupu123 || 0));
  // 7) 「进不进 APK」这句必须跟构建脚本对齐：当场解析 syncWebApp，不抄任何文档
  const gp = path.join(ROOT, 'android', 'app', 'build.gradle.kts');
  if (!fs.existsSync(gp)) bad.push('读不到 build.gradle.kts');
  else {
    wl = [...fs.readFileSync(gp, 'utf8').matchAll(/from\(web\.resolve\("([^"]+)"\)\)/g)].map(m => m[1]);
    const row = L.find(x => x.indexOf('syncWebApp` 的白名单：') >= 0) || '';
    const seg = row.slice(row.indexOf('的白名单：') + 5).split('——')[0];
    const claim = [...seg.matchAll(/`([^`]+)`/g)].map(m => m[1]);
    if (!claim.length) bad.push('没写 syncWebApp 白名单那一行');
    else if (claim.length !== new Set(claim).size || new Set(claim).size !== wl.length || wl.some(k => !claim.includes(k)))
      bad.push('白名单 说明书 ' + claim.join(',') + '，gradle 现解析 ' + wl.join(','));
    if (!/`data\/` 不在其中/.test(row)) bad.push('白名单那句没写明 data/ 不在其中');
  }
  // 假话可以留在文档里，但只能以「订正」的形式出现——同一行必须带着「假话」二字
  for (const l of L) if (/APK 要把 `data\/` 整份打进 assets/.test(l) && !/假话/.test(l)) bad.push('正文仍写着「APK 要把 data/ 整份打进 assets」');
  // 7b) 主 README 那句「构建时自动把 … 同步进 assets」也同一个来源：清单必须等于 gradle 现解析集合
  const MLP = path.join(ROOT, 'README.md');
  const MT = mainTxt !== undefined ? mainTxt : (fs.existsSync(MLP) ? fs.readFileSync(MLP, 'utf8') : '');
  if (!MT) bad.push('读不到主 README');
  else {
    const ml = (MT.split('\n').find(x => x.indexOf('同步进 assets') >= 0) || '');
    if (!ml) bad.push('主 README 没有那句同步清单');
    else {
      const seg2 = ml.slice(ml.indexOf('自动把') + 3, ml.indexOf('同步进 assets'));
      const mc = [...seg2.matchAll(/`([^`]+)`/g)].map(x => x[1].replace(/\/$/, ''));
      if (!mc.length) bad.push('主 README 那句没写出反引号清单');
      else if (mc.length !== new Set(mc).size || new Set(mc).size !== wl.length || wl.some(k => !mc.includes(k)))
        bad.push('主 README 同步清单 ' + mc.join(',') + '，gradle 现解析 ' + wl.join(','));
    }
  }
  // 8) 图片清单：行数 / 去重张数 / 逐行字节 / 去重字节
  const ip = path.join(EVROOT, 'session-b', 'IMAGES-NOT-IN-REPO.sha256.csv');
  if (!fs.existsSync(ip)) bad.push('读不到图片 sha256 清单');
  else {
    const rows = fs.readFileSync(ip, 'utf8').split('\n').filter(x => x.trim());
    const seen = new Set();
    for (const r of rows) { const q = r.split(','); const b = NUM(q[1] || 0); img.sum += b; if (!seen.has(q[0])) { seen.add(q[0]); img.uniq++; img.usum += b; } }
    img.rows = rows.length;
    const i1 = /现算读数：\*\*(\d+) 行\*\*/.exec(txt), i2 = /去重 sha256 只有 (\d+) 张/.exec(txt);
    const i3 = /逐行字节合计 \*\*([\d,]+)\*\*，去重后 \*\*([\d,]+)\*\*/.exec(txt);
    if (!i1 || !i2 || !i3) bad.push('图片清单三处读数缺一处');
    else {
      if (NUM(i1[1]) !== img.rows) bad.push('截图行数 说明书 ' + i1[1] + '，现算 ' + img.rows);
      if (NUM(i2[1]) !== img.uniq) bad.push('去重张数 说明书 ' + i2[1] + '，现算 ' + img.uniq);
      if (NUM(i3[1]) !== img.sum || NUM(i3[2]) !== img.usum) bad.push('截图字节 说明书 ' + i3[1] + '/' + i3[2] + '，现算 ' + img.sum + '/' + img.usum);
    }
  }
  return { ok: bad.length === 0, bad, n: Object.keys(sf).length,
    d: '说明书 ' + (bad.length ? '有 ' + bad.length + ' 条对不上现算' :
      '全部自报读数与现算逐字相等（比对 29 处：三个子目录的份数与字节 6 · 合计 2 · 账本双向对账 4 · 站点声称 1+6 · 门内基线 1 · qupu123 句数 1 · gradle 白名单与 data 声明 2 · 假话句 1 · 主 README 同步清单 1 · 截图清单 4）') +
      ' · scores ' + ds.scores.n + ' 份 · ' + ds.scores.b.toLocaleString('en') + ' 字节' +
      ' · midi ' + ds.midi.n + ' 份 · ' + ds.midi.b.toLocaleString('en') + ' 字节' +
      ' · session-b ' + ds['session-b'].n + ' 份 · ' + ds['session-b'].b.toLocaleString('en') + ' 字节' +
      ' · 合计（不含 README ' + rds.toLocaleString('en') + ' 字节）' + (all.n - 1) + ' 个 · ' + (all.b - rds).toLocaleString('en') + ' 字节' +
      ' · 引用去重 ' + ref.size + ' ↔ 入库 ' + have.size + ' · 引用而缺 ' + missing.length + ' · 没人引用 ' + orphan.length +
      ' · 声称 ' + tot + '（' + Object.keys(sf).map(k => k + ' ' + sf[k]).join(' · ') + '）' +
      ' · BASE.evidence ' + BASE.evidence + ' · gradle 白名单 ' + wl.join('/') +
      ' · 截图清单 ' + img.rows + ' 行 / 去重 ' + img.uniq + ' 张 / ' + img.sum.toLocaleString('en') + ' → 去重 ' + img.usum.toLocaleString('en') + ' 字节' +
      (bad.length ? ' —— 对不上的：' + bad.slice(0, 4).join('；') : '') };
}
function checkM14(led, base) {
  const v1 = Object.keys(led.songs || {}).filter(id => (led.songs[id] || {}).lv === 'v1');
  const zero = v1.filter(id => !(led.songs[id].lines || []).some(l => (l.sites || []).length || (l.files || []).length));
  const partial = v1.filter(id => { const ls = led.songs[id].lines || []; const n = ls.filter(l => (l.sites || []).length).length; return n && n < ls.length; });
  return { ok: zero.length <= base, n: v1.length, zero, partial: partial.length,
    d: 'v1 档 ' + v1.length + ' 首 · 整首零出处 ' + zero.length + ' 首（基线 ≤' + base + '）' + (zero.length ? '：' + zero.map(i => led.songs[i].title).join('、') : '') + ' · 部分句子有出处 ' + partial.length + ' 首' };
}
// strict=false 时退回第四十六批之前的旧口径（只数站名、不查转载），用来证明这条尺子真的有牙
function checkM15(led, strict, base) {
  const evN = EV_FILES.length;
  const v2 = Object.keys(led.songs || {}).filter(id => (led.songs[id] || {}).lv === 'v2');
  let songBad = 0, lineBad = 0, missing = 0, noFile = 0, collapsed = 0, siteCollapsed = 0;
  const pairs = {};
  let worst = { r: 2, t: '' };
  for (const id of v2) {
    const S = led.songs[id];
    const declared = new Set((S.sameOrigin || []).map(p => p.join('↔')));
    let dual = 0;
    (S.lines || []).forEach((ln, i) => {
      const bySite = {};
      (ln.files || []).forEach(f => {
        const base = String(f).split('#')[0];
        const e = evFile(base);
        if (!e) { missing++; return; }
        if (!bySite[e.site]) bySite[e.site] = new Set(e.lines);
        else e.lines.forEach(x => bySite[e.site].add(x));
      });
      const ks = Object.keys(bySite);
      if (!ks.length) noFile++;
      const alive = new Set(ks.length ? ks : [...new Set(ln.sites || [])]);
      if (strict) {
        for (let a = 0; a < ks.length; a++) for (let b = a + 1; b < ks.length; b++) {
          let sh = 0;
          for (const y of bySite[ks[b]]) if (bySite[ks[a]].has(y)) sh++;
          const key = [ks[a], ks[b]].sort().join('↔');
          if (sh || declared.has(key) || [...declared].some(d => { const p = d.split('↔'); return (p[0] === ks[a] && p[1] === ks[b]) || (p[0] === ks[b] && p[1] === ks[a]); })) {
            pairs[key] = Math.max(pairs[key] || 0, sh);
            alive.delete(ks[b]);
            collapsed++;
          }
        }
      }
      // 站点级同源表：同一对转载站在别的歌里被抓到逐字符相同谱行，本句照样只算一个上游
      if (strict) for (const key of SITE_SOP.keys()) {
        const p = key.split('↔');
        if (alive.has(p[0]) && alive.has(p[1])) {
          alive.delete(p[1]);
          siteCollapsed++;
          pairs[key] = Math.max(pairs[key] || 0, SITE_SOP.get(key).n);
        }
      }
      const n = strict ? alive.size : new Set(ln.sites || []).size;
      if (n >= 2) dual++; else lineBad++;
      const r = n;
      if (r < worst.r) worst = { r, t: S.title + '第' + (i + 1) + '句 去同源后剩 ' + r + ' 个上游（' + (ln.sites || []).join('+') + '）' };
    });
    if (dual / (S.lines || []).length < 0.9) songBad++;
  }
  /* 站点级同源表下重新量一遍：只挂着一对转载站就自称 v2 的，当场抓出来（降档前先让日志说出是谁） */
  const siteList = [];
  for (const id of strict ? Object.keys(led.songs || {}) : []) {
    const S = led.songs[id];
    if (S.lv !== 'v2') continue;
    const declared = new Set((S.sameOrigin || []).map(p => [p[0], p[1]].sort().join('↔')));
    const ls = S.lines || [];
    let d2 = 0;
    for (const ln of ls) if (aliveUpstreams([...new Set(ln.sites || [])], declared, true).length >= 2) d2++;
    if (ls.length && d2 / ls.length < 0.9) siteList.push(S.title + '（' + d2 + '/' + ls.length + ' 句真有 2 个独立上游）');
  }
  const siteBad = siteList.length;
  const pstr = Object.entries(pairs).sort((a, b) => b[1] - a[1]).map(e => e[0] + ' ' + e[1] + ' 行').join(' · ');
  // 降档之后 v2 只剩 bday/songbie，M15 不能再只审 v2——否则被降下去的那几首（正是靠转载站冒充双站的那几首）
  // 从此没人查谱文件在不在库里。这里把账本里所有非零出处的曲子都过一遍，v2 的九成红线仍只压 v2。
  let zeroFileSong = 0;
  const ledV2 = Object.keys(led.songs || {}).filter(i => led.songs[i].lv === 'v2');
  for (const id of Object.keys(led.songs || {})) {
    const S = led.songs[id];
    const anyFile = (S.lines || []).some(l => (l.files || []).length);
    if (!anyFile && (S.lines || []).some(l => (l.sites || []).length)) zeroFileSong++;
  }
  return { ok: songBad === 0 && siteBad === 0 && ledV2.length === v2.length && evN >= base, evN, songBad, siteBad, siteCollapsed, ledV2: ledV2.length, zeroFileSong, lineBad, collapsed, missing, noFile, pairs, worst,
    d: '库内谱面证据 ' + evN + ' 份（基线 ≥' + base + '）· 审 v2 档 ' + v2.length + ' 首（账本也记 v2 ' + ledV2.length + ' 首' + (ledV2.length === v2.length ? '' : '——**两处说的不是同一批曲子**') + ') · 逐句查同源 · 同一上游被并掉 ' + collapsed + ' 次' + (siteCollapsed ? ' + 按站点级同源表再并 ' + siteCollapsed + ' 次' : '') + (pstr ? '（' + pstr + '）' : '') +
      (siteBad ? ' · **只挂转载站就自称 v2 的 ' + siteBad + ' 首：' + siteList.join('、') + '**' : ' · 同源表下假 v2 0 首') +
      ' · 双站不满九成 ' + songBad + ' 首 · 掉到 1 个上游的句子 ' + lineBad + ' 句 · 引用的谱文件不在库里 ' + missing + ' 处 · 整句查不到谱文件 ' + noFile + ' 句' + (zeroFileSong ? ' · 有站名却没有一个谱文件引用的曲子 ' + zeroFileSong + ' 首' : '') };
}

const ids = SONGS.map(s => s.id);
const m1 = checkM1(SONGS, LV);
chk('M1', '每首都登记了曲谱核实等级，且等级表与曲目表不多不少', m1.ok, m1.d);
const [a1, a2] = diffSongs(ids, Object.keys(LED.songs || {}));
chk('M2', '账本 data/melody-sources.json 与曲谱是同一批曲子', !a1.length && !a2.length,
  '账本 ' + Object.keys(LED.songs || {}).length + ' 条 · 曲谱 ' + ids.length + ' 首 · 账本缺 ' + a1.length + (a1.length ? '(' + a1.slice(0, 3).join(',') + ')' : '') + ' · 账本多 ' + a2.length + (a2.length ? '(' + a2.slice(0, 3).join(',') + ')' : ''));
const m3 = checkM3(SONGS, LED);
chk('M3', '逐句唱名串与账本一字不差（改了调子没改账本就红）', m3.ok, m3.d);
const m4 = checkM4(LED);
chk('M4', 'v2 档名副其实：九成以上的句子能在 2 个以上互不隶属的谱站里对得上，站名不许重复凑数', m4.ok, m4.d);
const lvSync = Object.keys(LED.songs || {}).filter(id => LV[id] && LED.songs[id].lv && LV[id] !== LED.songs[id].lv);
chk('M5', '等级表与账本的 lv 一致（两处真源不许各说各话）', lvSync.length === 0,
  '读账本 ' + Object.keys(LED.songs || {}).length + ' 条 · 不一致 ' + lvSync.length + ' 首' + (lvSync.length ? ' · ' + lvSync.slice(0, 3).join(',') : ''));
const m6 = checkM6(LV, SONGS);
chk('M6', '待核对与单源曲目的数量只许减不许增', m6.ok, m6.d);
const m7 = checkM7(LED, LV);
chk('M7', '挂「童谣·本无固定曲谱」的曲子，确实没有 2 个以上谱站能对得上它的整句', m7.ok, m7.d);
const m8 = checkM8(SONGS, PIN);
chk('M8', '三首公认曲目按手抄独立复核（防账本被整体写坏后自我循环）', m8.ok, m8.d);
const M9WORDS = ['只有单一谱源', '本无固定曲谱的童谣', '待核对'];
const m9miss = M9WORDS.filter(w => META.indexOf(w) < 0);
chk('M9', '三档措辞仍写在家长中心那一句里，且 js/ 里没有第二处在拼装说明行（丁）',
  m9miss.length === 0 && NOTE_HTML.length === 0,
  '家长中心句命中 ' + (M9WORDS.length - m9miss.length) + '/' + M9WORDS.length + ' 档措辞' +
  (m9miss.length ? '（缺：' + m9miss.join('、') + '）' : '') + ' · 拼装 class="msv-note" 的文件 ' + NOTE_HTML.length + ' 个' +
  (NOTE_HTML.length ? '（' + NOTE_HTML.join('、') + '）' : ''));
const pm = META.indexOf('MELODY_COUNT.v2') >= 0;
chk('M10', '家长中心那句统计是从 MELODY_COUNT 现算的，不是写死的数字', pm && META.indexOf('儿歌曲谱') >= 0,
  'meta.js 引 MELODY_COUNT ' + (META.match(/MELODY_COUNT\.\w+/g) || []).length + ' 处 · 出现「儿歌曲谱」标题 ' + (META.indexOf('儿歌曲谱') >= 0 ? '是' : '否'));
const m11 = checkM11(SONGS, LED, BASE.lyric);
chk('M11', '歌词全本：登记了全本歌词的曲子，库里的字必须与歌词本一行不差（不许只放半首）', m11.ok, m11.d);
const m12 = checkM12(SONGS, BEAT_CAP);
chk('M12', '单句时长封顶 ' + BEAT_CAP + ' 拍，且每句拍数是半拍的整数倍（不许一句拖成十秒）', m12.ok, m12.d);
const m13 = checkM13(SONGS, BASE.leap);
chk('M13', '八度不许打架：句内音头之间不跳过八度，大七度以上的大跳总数只减不增', m13.ok, m13.d);
const m14 = checkM14(LED, BASE.v1zero);
chk('M14', 'v1 档整首不许一个谱面出处都没有（挂了「只有一处独立来源」就得真有一处）', m14.ok, m14.d);
const m15 = checkM15(LED, true, BASE.evidence);
chk('M15', '同源转载只算一个谱站：v2 的每一句都要能在两个不同上游的谱面里各自命中', m15.ok, m15.d);
const m16 = checkM16(LV, LED, BASE.rhyme);
chk('M16', '「本无固定曲谱」这句话只许说给真的民间童谣听：rhyme 档必须在人手白名单里', m16.ok, m16.d);
const m17 = checkM17(LV, LED, true);
chk('M17', '档位与站点级同源表双向对齐：挂着 v2 就得真有两个独立上游，真有独立上游的也不许躲在低档里', m17.ok, m17.d);
const m18 = checkM18(LED, BASE.miss);
chk('M18', '账本每句写的「这串音在 X 站找到了」，必须真能在 X 站入库的那份谱面里逐音找到——站名不许空头', m18.ok, m18.d);
const m19 = checkM19(LED);
chk('M19', '档位那句「只有一处独立来源」得整首都对得上：v1 的逐句出处覆盖率必须 ≥90%，做不到就挂「待核对」', m19.ok, m19.d);
const EVR = path.join(EVROOT, 'README.md');
const EVR_TXT = fs.existsSync(EVR) ? fs.readFileSync(EVR, 'utf8') : '';
const m20 = checkM20(EVR_TXT, LED);
chk('M20', '证据库那份说明书（data/melody-evidence/README.md）里每一条自报读数——份数、字节、双向对账、站点声称、基线、截图清单、乃至「这些文件进不进 APK」——都必须与磁盘现算、账本现算、build.gradle.kts 现解析逐字相等', m20.ok, m20.d);

/* ================= 页内：真页面里这些说明真的看得见 ================= */
const MIME = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.png': 'image/png', '.json': 'application/json', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg' };
const server = http.createServer((rq, res) => {
  const url = decodeURIComponent(rq.url.split('?')[0]);
  const f = path.join(ROOT, url.replace(/^\/+/, '') || 'index.html');
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('404'); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'melody-prof-'));
let chrome = null, pageOut = null;
const PERR = [];
try {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + server.address().port + '/';
  chrome = spawn(CHROME_BIN, ['--headless=new', '--disable-gpu', '--no-sandbox', '--no-first-run', '--mute-audio',
    '--autoplay-policy=no-user-gesture-required', '--user-data-dir=' + prof, '--remote-debugging-port=0', 'about:blank'],
    { stdio: ['ignore', 'ignore', 'pipe'] });
  let log = '';
  chrome.stderr.on('data', d => { log += d.toString('utf8'); });
  for (let i = 0; i < 250 && !/DevTools listening on ws:/.test(log); i++) await sleep(100);
  const mm2 = /DevTools listening on (ws:\/\/127\.0\.0\.1:\d+\/\S+)/.exec(log);
  if (!mm2) throw new Error('没拿到 CDP 端口：' + log.slice(-200));
  const ws = new WebSocket(mm2[1]);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('CDP ws 连不上')); });
  let seq = 0; const pend = new Map();
  ws.onmessage = ev => { const d = JSON.parse(ev.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } };
  const send = (method, params, sessionId) => new Promise((res, rej) => {
    const id = ++seq;
    pend.set(id, d => d.error ? rej(new Error(method + ': ' + JSON.stringify(d.error))) : res(d.result));
    ws.send(JSON.stringify({ id, method, params: params || {}, sessionId }));
    setTimeout(() => { if (pend.has(id)) { pend.delete(id); rej(new Error('CDP 超时 ' + method)); } }, 120000);
  });
  const { targetId } = await send('Target.createTarget', { url: base + 'index.html' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  await send('Runtime.enable', {}, sessionId);
  await send('Page.enable', {}, sessionId);
  let ready = false;
  for (let i = 0; i < 120; i++) {
    const w = await send('Runtime.evaluate', { expression: "(typeof RHYMES!=='undefined'&&typeof MELODY_LV!=='undefined'&&typeof MELODY_COUNT!=='undefined'&&typeof openRhyme==='function')?1:0", returnByValue: true }, sessionId);
    if (w.result && w.result.value === 1) { ready = true; break; }
    await sleep(250);
  }
  if (!ready) throw new Error('页面里 RHYMES/MELODY_LV/openRhyme 没就绪');
  ws.onmessage = ev => { const d = JSON.parse(ev.data); if (d.method === 'Runtime.consoleAPICalled' && (d.params.type === 'error' || d.params.type === 'warning')) PERR.push(d.params.type + ':' + (d.params.args || []).map(a => a.value || a.description || '').join(' ').slice(0, 160)); if (d.method === 'Runtime.exceptionThrown') PERR.push('exc:' + String((d.params.exceptionDetails.exception || {}).description || d.params.exceptionDetails.text || JSON.stringify(d.params.exceptionDetails).slice(0, 60)).replace(/\s+/g, ' ').slice(0, 160) + '@' + String((d.params.exceptionDetails.url || '').split('/').pop()) + ':' + d.params.exceptionDetails.lineNumber); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } };

  const INPAGE = `(function(){
  window.__melody = function(){
    return new Promise(function(resolve){
      var Kseen = {}, Kbad = [], Knote = [];
      var Klist = RHYMES.slice();
      function Kopen(i){
        if(i>=Klist.length){
          var Ktxt = '';
          try { go('parent'); } catch(e){}
          try { renderParent(); } catch(e){}
          var Kw = document.querySelector('#wrap-parent');
          Ktxt = Kw ? ((Kw.innerText && Kw.innerText.length > 60) ? Kw.innerText : (Kw.textContent || '')) : '';
          var Kcnt = {v2:0,v1:0,rhyme:0,u:0};
          Klist.forEach(function(r){ Kcnt[MELODY_LV[r.id]||'u']++; });
          var Kclaim = (Ktxt.match(/(\\d+)\\s*首里\\s*(\\d+)\\s*首[^、]*、\\s*(\\d+)\\s*首[^、]*、\\s*(\\d+)\\s*首[^、]*、\\s*(\\d+)\\s*首/)||[]);
          resolve(JSON.stringify({
            total: Klist.length, seen: Kseen, bad: Kbad, notes: Knote, cnt: Kcnt,
            parentHas: Ktxt.indexOf('儿歌曲谱')>=0,
            parentNums: Kclaim.length? [Kclaim[2],Kclaim[3],Kclaim[4],Kclaim[5]].map(Number):[],
            parentText: Ktxt.slice(Ktxt.indexOf('儿歌曲谱'), Ktxt.indexOf('儿歌曲谱')+180)
          }));
          return;
        }
        var Ks = Klist[i];
        try { openRhyme(Ks.id); } catch(e){ Kbad.push(Ks.title+' 打不开:'+e.message); }
        var Kt=0;
        function Kpoll(){
          Kt += 60;
          var Kel = document.querySelector('#wrap-rhyme .msv-note');
          var Ktxt = Kel ? (Kel.textContent||'') : '';
          // 第五十五批「丁」：跟唱页不许再出现任何说明行，期望值恒为空串（原来是按档位取 MELODY_NOTE）
          var Kexp = '';
          if(Kexp && !Ktxt && Kt<1200){ setTimeout(Kpoll,60); return; }
          if(!Kseen[Ktxt?'has':'none']) Kseen[Ktxt?'has':'none']=0;
          Kseen[Ktxt?'has':'none']++;
          if(Ktxt!==Kexp) Knote.push(Ks.title+'['+(MELODY_LV[Ks.id]||'?')+'] 屏上"'+Ktxt.slice(0,22)+'" 期望"'+String(Kexp).slice(0,22)+'"');
          // 说明行不该混进可唱字里：带 data-ci 的字数仍等于曲谱可唱字数
          // （页面上的标点是另一个 .rc，但没有 data-ci，不参与逐字点亮）
          var Krc = document.querySelectorAll('#wrap-rhyme .rhyme-line .rc[data-ci]').length;
          var Kch = 0; Ks.lines.forEach(function(ln){ Kch += [...ln.text].filter(function(c){ return /[^\\s\\p{P}\\p{S}]/u.test(c); }).length; });
          if(Krc!==Kch) Kbad.push(Ks.title+' 可唱字 '+Kch+' 对不上页面 .rc '+Krc);
          resolve2(i+1);
        }
        function resolve2(nx){ setTimeout(function(){ Kopen(nx); }, 10); }
        Kpoll();
      }
      Kopen(0);
    });
  };
  return 1;
})();`;
  const inj = await send('Runtime.evaluate', { expression: INPAGE, returnByValue: true }, sessionId);
  if (inj.result && inj.result.exceptionDetails) throw new Error('注入失败：' + JSON.stringify(inj.result.exceptionDetails).slice(0, 200));
  const t0 = Date.now();
  const rr = await send('Runtime.evaluate', { expression: 'window.__melody()', awaitPromise: true, returnByValue: true }, sessionId);
  if (rr.result && rr.result.exceptionDetails) throw new Error('页内异常：' + JSON.stringify(rr.result.exceptionDetails.exception || rr.result.exceptionDetails).slice(0, 300));
  pageOut = JSON.parse(rr.result.value);
  const took = Date.now() - t0;

  const hasN = pageOut.seen.has || 0, noN = pageOut.seen.none || 0;
  // 第五十五批「丁」（用户原话「跟唱页那行说明，内容就三句话 丁」）：档位那三句话
  // 从孩子看到的跟唱页撤掉，披露只剩家长中心那一句。E1 从此钉「40 首一首都不许有说明行」，
  // 而不是原来那把「该标的都标了」的尺子——判据变严不变松：以前只要求 v2 那几首干净。
  chk('E1', '真页面逐首开一遍：跟唱页一首都不许出现说明行（丁·披露只在家长中心）', pageOut.bad.length === 0 && hasN === 0 && noN === pageOut.total,
    '共 ' + pageOut.total + ' 首 · 屏上有说明行 ' + hasN + ' 首（应 0）· 干净 ' + noN + ' 首 · 文字不符 ' + pageOut.notes.length + ' 首 · 其它异常 ' + pageOut.bad.length + ' 条 · 实测 ' + took + 'ms' +
    (pageOut.bad.length ? ' · 首处：' + pageOut.bad[0] : '') +
    (pageOut.notes.length ? ' · 残留首处：' + pageOut.notes[0] : ''));
  const badN = pageOut.notes.length;
  chk('E2', '屏上残留的说明文字与期望（全空）逐首比对：出现任何一个字就红', badN === 0, '逐首比对 ' + pageOut.total + ' 首 · 不一致 ' + badN + ' 首' + (badN ? ' · ' + pageOut.notes[0] : ''));
  const pn = pageOut.parentNums || [];
  chk('E3', '家长中心那句统计与页面现算的等级计数一致', pageOut.parentHas && pn.length === 4 && pn[0] === pageOut.cnt.v2 && pn[1] === pageOut.cnt.v1 && pn[2] === pageOut.cnt.rhyme && pn[3] === pageOut.cnt.u,
    '屏上 ' + (pn.length ? pn.join('/') : '没抓到') + ' · 真值 ' + [pageOut.cnt.v2, pageOut.cnt.v1, pageOut.cnt.rhyme, pageOut.cnt.u].join('/') + ' · 家长中心出现「儿歌曲谱」：' + (pageOut.parentHas ? '是' : '否'));

  /* E4：改过调子的《生日快乐》仍能真唱出来（真定时器 + 真 DOM 变化，不许靠假数据） */
  const E4 = await send('Runtime.evaluate', {
    expression: `(function(){ return new Promise(function(res){
      var Ko = RHYMES.filter(function(r){ return r.id==='bday'; })[0];
      if(!Ko) return res(JSON.stringify({err:'库里没有 bday'}));
      var KwantN=0, KwantC=0;
      Ko.lines.forEach(function(ln){ KwantN += (ln.notes||[]).length;
        KwantC += [].slice.call(ln.text).filter(function(c){ return /[^\\s\\p{P}\\p{S}]/u.test(c); }).length; });
      var Kbeat = Ko.beat || .48, KexpT = 0;
      Ko.lines.forEach(function(ln){ (ln.notes||[]).forEach(function(nt){ KexpT += (nt[1]||1)*Kbeat; }); });
      var Kplan = AudioFX.arrange(Ko.lines, Ko.beat?{beat:Ko.beat}:null);
      try{ go('rhyme'); }catch(e){}
      try{ openRhyme('bday'); }catch(e){ return res(JSON.stringify({err:e.message})); }
      var Kseen={}, K0=performance.now();
      var Kob=new MutationObserver(function(ms){ ms.forEach(function(m){
        var el=m.target; if(!el.classList||!el.classList.contains('lit')) return;
        var ci=el.getAttribute('data-ci'); if(ci===null) return;
        var li=0, p=el; while(p && !p.classList.contains('rhyme-line')){ p=p.parentElement; }
        var all=document.querySelectorAll('#wrap-rhyme .rhyme-line');
        for(var i=0;i<all.length;i++){ if(all[i]===p){ li=i; break; } }
        var key=li+'-'+ci; if(Kseen[key]===undefined) Kseen[key]=Math.round(performance.now()-K0);
      }); });
      Kob.observe(document.querySelector('#wrap-rhyme'), {subtree:true, attributes:true, attributeFilter:['class']});
      var Kwait=Date.now(), Kcap=Math.max(6000, Kplan.total*1000+6000);
      (function Kpoll(){
        var Kg=Object.keys(Kseen).length;
        if(Kg<KwantC && Date.now()-Kwait<Kcap) return setTimeout(Kpoll,60);
        Kob.disconnect();
        var Klast=0; Object.keys(Kseen).forEach(function(k){ if(Kseen[k]>Klast) Klast=Kseen[k]; });
        res(JSON.stringify({wantN:KwantN, wantC:KwantC, got:Object.keys(Kseen).length,
          pl:Kplan.starts.length, ll:Ko.lines.length,
          total:Math.round(Kplan.total*1000), expT:Math.round(KexpT*1000), last:Klast,
          waited:Date.now()-Kwait}));
      })(); }); })();`,
    awaitPromise: true, returnByValue: true
  }, sessionId);
  const o4 = E4.result && E4.result.value ? JSON.parse(E4.result.value) : {};
  const srcBday = SONGS.find(s => s.id === 'bday') || { lines: [] };
  const srcNotes = srcBday.lines.reduce((a, l) => a + l.deg.length, 0);
  const srcChars = srcBday.lines.reduce((a, l) => a + [...l.text].filter(c => /[^\s\p{P}\p{S}]/u.test(c)).length, 0);
  const srcLines = srcBday.lines.length;
  chk('E4', '《生日快乐》改谱后仍能真唱：排期对得上谱面，逐字点亮一个不漏',
    !o4.err && o4.pl === srcLines && o4.ll === srcLines && o4.wantN === srcNotes && o4.wantC === srcChars &&
    Math.abs(o4.total - o4.expT) <= 2 && o4.got === o4.wantC,
    '源码现算 ' + srcNotes + ' 音 / ' + srcLines + ' 句 / ' + srcChars + ' 个可唱字 · 页内谱面 ' + (o4.wantN || 0) + ' 音 · 排期 ' + (o4.pl || 0) + ' 句 · 时值 ' + (o4.total || 0) + 'ms（按谱算 ' + (o4.expT || 0) + 'ms）· 真亮 ' + (o4.got || 0) + '/' + (o4.wantC || 0) + ' 字 · 末字实测 ' + (o4.last || 0) + 'ms · 实等 ' + (o4.waited || 0) + 'ms' + (o4.err ? ' · 异常 ' + o4.err : ''));

  /* 三组现场证伪：只在内存里改数据喂给判据，产品文件一字节不动 */
  const base3 = checkM3(SONGS, LED);
  const fake3 = JSON.parse(JSON.stringify(LED));
  const lb = fake3.songs.bday.lines[2];
  lb.deg = lb.deg.split('').reverse().join('') + (lb.deg === lb.deg.split('').reverse().join('') ? 'x' : '');
  const f3 = checkM3(SONGS, fake3);
  chk('F1', '自证 M3 有牙齿：把账本里《生日快乐》第三句倒着写，必须当场判红', !f3.ok && f3.bad === base3.bad + 1,
    '改前不符 ' + base3.bad + ' 句（共比 ' + base3.cmp + ' 句）· 改后不符 ' + f3.bad + ' 句 · 首处：' + (f3.d.split('首处：')[1] || '无') + ' · 产品文件零改动');
  const fake4 = JSON.parse(JSON.stringify(LED));
  fake4.songs.songbie.lines.forEach(ln => { ln.sites = [ln.sites[0]]; });
  const f4 = checkM4(fake4);
  chk('F2', '自证 M4 有牙齿：把《送别》各句削到只剩 1 个站点，必须当场判红', !f4.ok && f4.songBad === m4.songBad + 1,
    '改前 ' + m4.d + ' · 削后「' + LED.songs.songbie.title + '」（' + LED.songs.songbie.lines.length + ' 句，每句削到 1 站）→ 不达标 ' + f4.songBad + ' 首 · 最低双站比例 ' + f4.worstR + ' · 产品文件零改动');
  const fake7 = JSON.parse(JSON.stringify(LED));
  fake7.songs.baitu.lines.forEach(ln => { ln.sites = Array.from(new Set((ln.sites || []).concat(['made-up-site']))); });
  const f7 = checkM7(fake7, LV);
  chk('F4', '自证 M7 有牙齿：给《小白兔》每句凭空补一个站名，让它变成“两站可对”，必须当场判红', !f7.ok && f7.sus === m7.sus + 1,
    '改前 ' + m7.d + ' · 改后不该挂童谣 ' + f7.sus + ' 首 · 双站命中 ' + f7.dual + ' 句 · 首处：' + (f7.worst || '无') + ' · 产品文件零改动');
  const f6base = checkM6(LV, SONGS);
  const sv = BASE.v1u, su = BASE.u; BASE.v1u = 1; BASE.u = 0;
  const f6 = checkM6(LV, SONGS);
  BASE.v1u = sv; BASE.u = su;
  chk('F3', '自证 M6 有牙齿：把「待核对」基线压到 u≤0、v1+u≤1，现在的真实分布必须判红', !f6.ok,
    '真实分布 ' + f6base.d + ' → 判 ' + (f6base.ok ? '绿' : '红') + ' · 临时把基线收成 u≤0、v1+u≤1 后同一批数据判 ' + (f6.ok ? '绿（说明判据没牙齿）' : '红') + ' · 基线已还原为 ' + JSON.stringify(BASE));

  /* 第四十五批新增两条判据的牙齿自证 */
  const fake11 = JSON.parse(JSON.stringify(LED));
  if (!(((fake11.songs || {}).friends || {}).lyric || {}).lines) {
    // 牙齿样本本身没了（账本里 friends 的 lyric 维度被删）——不许静默变绿，直接判红说清楚
    chk('F5', '自证 M11 有牙齿：把《找朋友》歌词本削成五句（等于允许库里只放半首），必须当场判红', false,
      '牙齿样本缺失：账本 songs.friends.lyric.lines 不存在，M11 比对不到任何一行，判红');
  } else {
  const cut = fake11.songs.friends.lyric.lines.slice(0, -1);      // 装作歌词本只到第五句
  const keepRef = fake11.songs.friends.lyric.ref;
  fake11.songs.friends.lyric.lines = cut; fake11.songs.friends.lyric.ref = cut;
  const f11 = checkM11(SONGS, fake11, BASE.lyric);
  fake11.songs.friends.lyric.ref = keepRef;
  chk('F5', '自证 M11 有牙齿：把《找朋友》歌词本削成五句（等于允许库里只放半首），必须当场判红', !f11.ok && f11.bad === m11.bad + 1,
    '改前 ' + m11.d + ' · 削后 ' + f11.d + ' · 产品文件零改动');
  }
  const fake12 = JSON.parse(JSON.stringify(SONGS));
  const stretch = fake12.find(s => s.id === 'shuibaobei');
  const oldB = stretch.lines[0].beats;
  stretch.lines[0].beats = oldB + BEAT_CAP;   // 复原旧《睡吧宝贝》那种一句拖过上限的写法
  const f12 = checkM12(fake12, BEAT_CAP);
  chk('F6', '自证 M12 有牙齿：把《睡吧宝贝》第一句拍数加 ' + BEAT_CAP + ' 拍（旧谱就是这么长），必须当场判红', !f12.ok && f12.over === 1,
    '真实读数 ' + m12.d + ' · 第一句 ' + oldB + ' 拍改成 ' + (oldB + BEAT_CAP) + ' 拍后：超限 ' + f12.over + ' 句 · 最长 ' + f12.worst.b + ' 拍（' + f12.worst.t + '）· 产品文件零改动');
  /* 把《幸福拍手歌》六段第四句的音高还原成本批改之前的写法（一齐拍拍手 = 523/587 之后再掉回 329），
     即家长投诉的那处八度打架，M13 必须当场抓住 */
  const fake13 = JSON.parse(JSON.stringify(SONGS));
  const xf = fake13.find(s => s.id === 'xingfu');
  const OLD4 = [329.63, 349.23, 392, 392, 349.23, 329.63, 523.25, 587.33, 329.63, 349.23];
  let back = 0;
  xf.lines.forEach(l => { if (l.text.indexOf('看哪大家一齐') === 0) { l.hz = OLD4.slice(); back++; } });
  const f13 = checkM13(fake13, BASE.leap);
  chk('F7', '自证 M13 有牙齿：把《幸福拍手歌》六段第四句的音高改回改之前那版（八度乱跳），必须当场判红', !f13.ok && f13.big > m13.big && f13.big > BASE.leap,
    '真实读数 ' + m13.d + ' · 还原 ' + back + ' 段第四句后 ≥10 半音大跳 ' + m13.big + ' → ' + f13.big + ' 处（基线 ≤' + BASE.leap + '）· 最集中的一句 ' + f13.worst.n + ' 处（' + f13.worst.t + '）· 产品文件零改动');
  /* 第四十六批新增两条判据的牙齿自证 */
  const f14on = Object.keys(LED.songs).filter(id => LED.songs[id].lv === 'v1' && LED.songs[id].lines.some(l => (l.sites || []).length));
  const v1pick = f14on.find(id => LED.songs[id].lines.every(l => (l.sites || []).length)) || f14on[0];
  const fake14 = JSON.parse(JSON.stringify(LED));
  fake14.songs[v1pick].lines.forEach(l => { l.sites = []; l.files = []; });
  const f14 = checkM14(fake14, BASE.v1zero);
  chk('F8', '自证 M14 有牙齿：把《' + LED.songs[v1pick].title + '》记为 v1 却删掉全部谱面出处，必须当场判红', !f14.ok && f14.zero.length === m14.zero.length + 1,
    '真实读数 ' + m14.d + ' · 拿有出处的 v1 曲《' + LED.songs[v1pick].title + '》（' + fake14.songs[v1pick].lines.length + ' 句）把 sites/files 清空后：整首零出处 ' + m14.zero.length + ' → ' + f14.zero.length + ' 首 · 账本与产品文件零改动');
  /* 同源这条尺子的牙齿：把降回 v1 的两首按旧账（v2、站名照旧）喂进去，
     旧口径（只数站名）判绿、新口径（查整行相同的转载）必须判红 */
  const fake15 = JSON.parse(JSON.stringify(LED));
  ['dashu', 'woniu'].forEach(id => { fake15.songs[id].lv = 'v2'; });
  const f15strict = checkM15(fake15, true, BASE.evidence);
  const f15plain = checkM15(fake15, false, BASE.evidence);
  chk('F9', '自证 M15 有牙齿：《一二三四五》《蜗牛与黄鹂鸟》按旧账挂 v2，只数站名的旧口径判绿、查同源的新口径必须判红',
    !f15strict.ok && f15plain.ok && f15strict.songBad === f15plain.songBad + 2,
    '同一批数据 · 旧口径（只数站名）不达标 ' + f15plain.songBad + ' 首 → 判' + (f15plain.ok ? '绿' : '红') +
    '；新口径（同源只算一站）不达标 ' + f15strict.songBad + ' 首 → 判' + (f15strict.ok ? '绿（说明判据没牙齿）' : '红') +
    ' · 并掉的同一上游 ' + f15strict.collapsed + ' 次（' + Object.entries(f15strict.pairs).map(e => e[0] + ' ' + e[1] + ' 行').join(' · ') + '）· 最惨的一句：' + (f15strict.worst.t || '无') + ' · 本批真实读数 ' + m15.d);
  /* M16 的牙齿（第四十七批 R1）：把一首白名单外的发表曲目挂进 rhyme 档——
     「本无固定曲谱」这句话立刻就被说给了有固定曲谱的歌听，M16 必须当场抓住 */
  const fake16 = Object.assign({}, LV);
  fake16.bday = 'rhyme';
  const f16 = checkM16(fake16, LED, BASE.rhyme);
  chk('F10', '自证 M16 有牙齿：把《生日快乐》挂进 rhyme 档（它是人人都会唱的发表曲目，不是无谱童谣），必须当场判红',
    !f16.ok && f16.bad.length === m16.bad.length + 1 && f16.bad.indexOf('bday') >= 0,
    '真实读数 ' + m16.d + ' · 把 bday 改成 rhyme 后：白名单外 ' + f16.bad.length + ' 首（' + f16.bad.join(',') + '）→ 判' + (f16.ok ? '绿（说明判据没牙齿）' : '红') + ' · 等级表与产品文件零改动（只在内存里改）');
  /* M17 的牙齿（第四十七批 R2 立，R3 改）：把两首靠转载站冒充双站的歌按**改档之前**的账（挂 v2）喂进去，
     跑两种口径——旧口径（只认账本里人手声明过的同源对）：《世上只有妈妈好》《虫儿飞》各拿
     jianpujia+qupu123 当「两个互不隶属的谱站」，M17 看不见，判绿；站点级同源表立刻让它们变成假 v2，判红。
     R2 那四首里的《两只老虎》《小星星》本批已经用 Commons 公有领域 MIDI 挣到真第二上游，不能再拿来当靶子；
     于是加第三向自证：把 commons-midi 从这两首的站名里抹掉，它们必须立刻跌回假 v2——
     证明本批的 v2 靠的是真落盘的第二家，不是把转载站再数一遍。最后反向注入：把真有两个独立上游的
     《生日快乐》压成 v1，「低档埋没证据」那个方向也必须红。 */
  const fake17 = JSON.parse(JSON.stringify(LED));
  const v2back = ['shishang', 'chongerfei'].filter(i => fake17.songs[i]);
  v2back.forEach(i => { fake17.songs[i].lv = 'v2'; });
  const o17 = checkM17(LV, fake17, false);
  const n17 = checkM17(LV, fake17, true);
  const fake17c = JSON.parse(JSON.stringify(LED));
  let stripped = 0;
  ['tigers', 'stars'].forEach(id => {
    if (!fake17c.songs[id]) return;
    fake17c.songs[id].lines.forEach(ln => { const b = (ln.sites || []).length; ln.sites = (ln.sites || []).filter(s => s !== 'commons-midi'); if (ln.sites.length !== b) stripped++; });
  });
  const c17 = checkM17(LV, fake17c, true);
  const fake17b = JSON.parse(JSON.stringify(LED));
  fake17b.songs.bday.lv = 'v1';
  const u17 = checkM17(LV, fake17b, true);
  chk('F11', '自证 M17 有牙齿：靠转载站冒充双站的歌，旧口径（只认人手声明的同源对）判绿、站点级同源表必须判红；抹掉本批新挣来的 commons-midi，抬回 v2 的两首得立刻跌回假 v2；再把真有双上游的《生日快乐》压成 v1，「埋没证据」那个方向也得红',
    v2back.length === 2 && o17.over.length === 0 && n17.over.length === 2 && c17.over.length === 2 && !c17.ok && stripped > 0 && u17.under.indexOf('bday') >= 0 && !u17.ok,
    '同一批数据 · 旧口径假 v2 ' + o17.over.length + ' 首 → 这四首一个字都看不见（这就是 M15 漏检的那一格），可它在「埋没证据」那一向反倒报出 ' + o17.under.length + ' 首（' + o17.under.map(i => (LED.songs[i] || {}).title || i).join('、') + '）——全是转载站撑起来的假双站，旧口径两头都算不对'
      + '；新口径假 v2 ' + n17.over.length + ' 首 → 判' + (n17.ok ? '绿（说明判据没牙齿）' : '红') + '（' + n17.over.map(i => (LED.songs[i] || {}).title || i).join('、') + '）· 埋没证据 ' + n17.under.length + ' 首'
      + ' · 抹掉 commons-midi（' + stripped + ' 句）后抬回 v2 的两首：假 v2 ' + c17.over.length + ' 首（' + c17.over.map(i => (LED.songs[i] || {}).title || i).join('、') + '）→ 判' + (c17.ok ? '绿（说明这轮的 v2 不是靠真上游挣的）' : '红')
      + ' · 反向把 bday 压成 v1：低档埋没证据 ' + u17.under.length + ' 首（' + u17.under.join(',') + '）→ 判' + (u17.ok ? '绿（说明判据没牙齿）' : '红')
      + ' · 本批真实读数 ' + m17.d + ' · 账本与产品文件零改动（只在内存里改）');
  /* M18 的牙齿（第四十七批 R3）：在内存里把账本还原成改之前的两处空头声称——
     ①《送别》第 4/10 句 53517 只引 jp114 的 `送别_3.txt`（真身在另一份稿 `送别_4.txt`，本批补引）；
     ②《小星星》第 2 句把 qupu123 的站名挂回去（该站那份是变奏谱，全库找不到 4433221）；
     ③再给《送别》第 9 句凭空加一个库里没有对应谱面的站名，验「有站名无该站文件」那条硬红线。
     真实账本判绿、还原后的账本必须当场判红，且红的就是 v2 硬红线那一格。 */
  const fake18 = JSON.parse(JSON.stringify(LED));
  const sb = fake18.songs.songbie.lines;
  let reverted = 0;
  [3, 9].forEach(i => { const b = (sb[i].files || []).length; sb[i].files = (sb[i].files || []).filter(f => String(f).split('#')[0] !== '送别_4.txt'); if ((sb[i].files || []).length !== b) reverted++; });
  const st = fake18.songs.stars.lines;
  if (st[1].sites.indexOf('qupu123') < 0) st[1].sites.push('qupu123');
  st[1].files.push('小星星.txt#4');
  fake18.songs.songbie.lines[8].sites.push('jianpujia');
  const f18 = checkM18(fake18, BASE.miss);
  chk('F12', '自证 M18 有牙齿：把《送别》两句的补引撤掉、把《小星星》那句 qupu123 的空头站名挂回去、再凭空多写一个库里没有谱面的站名，必须当场判红',
    m18.ok && !f18.ok && f18.v2miss === m18.v2miss + reverted + 1 && f18.bare === m18.bare + 1,
    '真实读数 ' + m18.d + ' · 还原后（撤 ' + reverted + ' 处补引 + 挂回 1 句 qupu123 + 凭空加 1 个站名）：v2 档不中 ' + m18.v2miss + ' → ' + f18.v2miss +
      ' · 有站名却无该站入库谱面 ' + m18.bare + ' → ' + f18.bare + ' → 判' + (f18.ok ? '绿（说明判据没牙齿）' : '红') + ' · 账本与谱面文件零改动（只在内存里改）');
  /* M19 的牙齿（第四十七批 R4）：两个方向都咬——
     ① 把本批刚降到 u 的《春天在哪里》按降档前的账挂回 v1（30 句只有 14 句有出处），必须红；
     ② 拿现存 v1 里句子最少的那首，删掉它任意一句的出处（覆盖率跌破九成），也必须红——
        这条防的是「以后有人拿短句歌蒙过去：整首七八句、漏两句照样 87%」。 */
  const fake19 = JSON.parse(JSON.stringify(LED));
  fake19.songs.chuntianzaina.lv = 'v1';
  const t19a = checkM19(fake19);
  const tiny = Object.keys(LED.songs).filter(id => LED.songs[id].lv === 'v1')
    .sort((a, b) => LED.songs[a].lines.length - LED.songs[b].lines.length)[0];
  const fake19b = JSON.parse(JSON.stringify(LED));
  fake19b.songs[tiny].lines[0].sites = []; fake19b.songs[tiny].lines[0].files = [];
  const t19b = checkM19(fake19b);
  chk('F13', '自证 M19 有牙齿：把刚降到「待核对」的《春天在哪里》挂回 v1（14/30 句有出处），必须当场判红；再删掉最短那首 v1 曲一句出处，覆盖率跌破九成也得红',
    m19.ok && !t19a.ok && t19a.bad.indexOf('chuntianzaina') >= 0 && !t19b.ok && t19b.bad.indexOf(tiny) >= 0 && t19b.worst.r < V1_COV,
    '真实读数 ' + m19.d + ' · 把 chuntianzaina 挂回 v1：不满九成 ' + t19a.bad.length + ' 首（' + t19a.bad.map(i => LED.songs[i].title).join('、') + '）→ 判' + (t19a.ok ? '绿（说明判据没牙齿）' : '红') +
      ' · 删《' + LED.songs[tiny].title + '》第 1 句出处（' + (LED.songs[tiny].lines.length - 1) + '/' + LED.songs[tiny].lines.length + ' 句）：最低覆盖率降到 ' + Math.round(t19b.worst.r * 100) + '% → 判' + (t19b.ok ? '绿（说明判据没牙齿）' : '红') + ' · 账本与产品文件零改动（只在内存里改）');
  /* M20 的牙齿（第四十七批 R5）：三个方向都咬——
     ① 把说明书还原成「R3/R4 动过证据之后没改文档」那一份（scores 73 份、midi 1 份、声称 377、
        BASE.evidence 72、qupu123 114 句），必须红——这正是本轮真实发现的状态；
     ② 把「这些文件进不进 APK」那一节整节删掉、图片段改回「APK 要把 data/ 整份打进 assets」，
        必须红两处（白名单没声明 + 假话仍在）；
     ③ 账本（只在内存里）给某句加一个库里没有的谱文件，README 声称「引用而缺 0」就得红——
        证明那一格是真算出来的，不是抄上去的。 */
  const t20a = checkM20(EVR_TXT
    .replace('75 份 · 62,515 字节', '73 份 · 56,418 字节')
    .replace('3 份 · 6,196 字节', '1 份 · 3,048 字节')
    .replace('谱文件名去重 **75 个**', '谱文件名去重 **73 个**')
    .replace('`scores/` 里 **75 份**', '`scores/` 里 **73 份**')
    .replace('站点命中总次数 **392**：jianpujia 212 · qupu123 113 · commons-midi 22 · fysongs 21',
      '站点命中总次数 **377**：jianpujia 211 · qupu123 114 · commons-midi 8 · fysongs 20')
    .replace('BASE.evidence = 74', 'BASE.evidence = 72')
    .replace('账本 113 句', '账本 114 句'), LED);
  const t20b = checkM20(EVR_TXT
    .replace(/## 这些文件进不进 APK[\s\S]*?(?=\n## )/, '')
    .replace('`session-b` 那边交来的谱面截图**只记清单不存原图**',
      '`session-b` 那边一共 25 张谱面截图（6.4MB）。APK 要把 `data/` 整份打进 assets，为几张截图给家长多塞 6MB 不值，所以**只记清单不存原图**'), LED);
  const fake20 = JSON.parse(JSON.stringify(LED));
  fake20.songs.bday.lines[0].files = (fake20.songs.bday.lines[0].files || []).concat('不存在的谱.txt#1');
  const t20c = checkM20(EVR_TXT, fake20);
  /* ④ 主 README 那句同步清单还原成第四十六批那五项（漏了 manifest.webmanifest 与 sw.js）→ 必须红 */
  const MAIN = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
  const t20d = checkM20(EVR_TXT, LED, MAIN.replace('`index.html`/`manifest.webmanifest`/`sw.js`/`css`/`js`/`icons`/`audio` 同步进 assets', '`index.html`/`css`/`js`/`audio`/`icons` 同步进 assets'));
  chk('F14', '自证 M20 有牙齿：把说明书还原成 R3/R4 改完证据却没改文档的那一份必须红；删掉「进不进 APK」那节并写回「APK 要把 data/ 整份打进 assets」必须红；账本里凭空多引用一个没入库的谱文件必须红；主 README 那句同步清单少列两项也必须红',
    m20.ok && !t20a.ok && t20a.bad.length >= 5 && !t20b.ok && t20b.bad.some(x => /白名单/.test(x)) && t20b.bad.some(x => /打进 assets/.test(x)) &&
      !t20c.ok && t20c.bad.some(x => /引用而缺/.test(x)) && !t20d.ok && t20d.bad.some(x => /主 README 同步清单/.test(x)),
    '还原旧说明书：' + t20a.bad.length + ' 条对不上（' + t20a.bad.slice(0, 3).join('；') + '）→ 判' + (t20a.ok ? '绿（说明判据没牙齿）' : '红') +
      ' · 删节 + 写回假话：' + t20b.bad.length + ' 条（' + t20b.bad.join('；') + '）→ 判' + (t20b.ok ? '绿（说明判据没牙齿）' : '红') +
      ' · 账本内存里加一个没入库的谱文件：' + t20c.bad.length + ' 条（' + t20c.bad.join('；') + '）→ 判' + (t20c.ok ? '绿（说明判据没牙齿）' : '红') +
      ' · 主 README 同步清单还原成那五项：' + t20d.bad.length + ' 条（' + t20d.bad.join('；') + '）→ 判' + (t20d.ok ? '绿（说明判据没牙齿）' : '红') + ' · README、账本、gradle 零改动（只在内存里改）');
  chk('E5', '全程零控制台报错、零未捕获异常', PERR.length === 0, '遍历 ' + pageOut.total + ' 首 + 家长中心 · 异常 ' + PERR.length + ' 条' + (PERR.length ? ' · ' + PERR.slice(0, 2).join(' | ') : ''));
} catch (e) {
  chk('E0', '门自身跑完（页面、CDP、注入都没卡死）', false, String(e && e.message || e).slice(0, 220));
} finally {
  if (chrome) try { chrome.kill('SIGKILL'); } catch (e) { }
  try { server.close(); } catch (e) { }
  try { fs.rmSync(prof, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch (e) { }
}

const bad = rows.filter(r => !r.ok);
rows.forEach(r => console.log((r.ok ? '  OK  ' : '  FAIL') + ' ' + r.id.padEnd(4) + ' ' + r.name.padEnd(44) + ' · ' + r.detail));
fs.writeFileSync(path.join(ROOT, '_melodycheck.txt'), JSON.stringify({
  结论: bad.length ? 'FAIL' : 'PASS',
  计数: SONGS.map(s => s.id + ':' + (LV[s.id] || '?')),
  读数: rows.map(r => (r.ok ? 'OK ' : 'NO ') + r.id + ' ' + r.name + ' · ' + r.detail)
}, null, 1), 'utf8');
console.log('\n曲谱出处门：' + rows.length + ' 项，非 success ' + bad.length + ' 个 → ' + (bad.length ? 'FAIL' : 'PASS'));
process.exit(bad.length ? 1 : 0);
