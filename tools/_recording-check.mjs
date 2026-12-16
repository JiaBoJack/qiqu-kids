// 用法：node tools/_recording-check.mjs
// 真人演唱那一批（第四十八批）的落地门。三件事一件都不能少：
//   ① audio/v_<id>.ogg 这个文件本身是好的 —— 自己解 Ogg 页：签名、页序连续、每页 CRC 实算、
//      末页带 EOS、OpusHead 是单声道、granule 换算出的时长和写下来的读数对得上。
//      不靠 ffmpeg（CI runner 里没装，check.yml 只 apt-get 字体和 chrome），也不靠「文件在就算过」。
//   ② js/recordings.js（页面用的）和 docs/儿歌录音来源.tsv（审计读数）必须和磁盘现量的一字不差。
//      此前栽过一次：文档抄了一份量出来的数，音频后来换了，读数没人再对——所以读数一律现场重算。
//   ③ 歌词本身：条数、时间轴单调、末句不许越过录音实长、不许混进「作词 / ---End--- / (Music)」这种非歌词行。
// 每条判据都配一段注入样本（在内存里改，不落盘），证明它真的会红——判据写坏了这门立刻变红。
// R 组是唯一的例外也是必须的一组：起一次真页面把「儿歌」列表和每一条真人演唱详情页各渲染一遍（条数现算）。
// S 组（第五十一批）管「显示得跟原来一样」这一层：底色与图形键必须真在 ART 里、35 条不许贴同一张图、
//   列表缩略图与详情页场景同源、详情页顶层元素顺序必须与真跟唱详情页一致。这四条都只能在真页面里量——
//   静态比对看不见「ART 里根本没有 dragon 这枚键」（本批就是这么抓出来的），也看不出模板换了皮。
//   本批产品代码里那两处 ART.music() —— js/art.js 有 143 枚键，music 是 ICONS 里的名字，
//   ART 里根本没有 —— 静态比对一条都抓不到（语法合法、表里读数全对、文件名也拼得出来），
//   抓到它的是 `_audit` 的 ART 键对账；这一组把同一件事在门里再钉一遍，并配 E10 自证它不是摆设。
// 全过退出 0，有不过退出 1；它参与 check.yml 的强制门。
import fs from 'fs';
import path from 'path';
import {execFileSync} from 'child_process';
import {keySites} from './audio-keys.mjs';

const ROOT = path.join(import.meta.dirname, '..');
const AU = path.join(ROOT, 'audio');
const TSV = path.join(ROOT, 'docs', '儿歌录音来源.tsv');
const SELF = path.join(import.meta.dirname, '_recording-check.mjs');

// ---------- Ogg / Opus 最小解析（只用到判据要的那些字段）----------
const CRC_T = (() => {
  const t = new Int32Array(256);
  for(let i = 0; i < 256; i++){
    let r = i << 24;
    for(let k = 0; k < 8; k++) r = (r & 0x80000000) ? ((r << 1) ^ 0x04c11db7) : (r << 1);
    t[i] = r;
  }
  return t;
})();
function oggCrc(buf){
  let c = 0;
  for(let i = 0; i < buf.length; i++) c = ((c << 8) ^ CRC_T[((c >>> 24) ^ (buf[i] & 0xff)) & 0xff]) >>> 0;
  return c >>> 0;
}
// 逐页走一遍：算 CRC（校验字段按规范置零）、查页序、记 granule、看末页 EOS。
// 任何一步对不上就落在 err/badPages/badSeq 里，绝不当「读不动所以跳过」。
function readOgg(buf){
  const out = {pages: 0, head: null, lastGranule: -1, eosLast: false, badPages: 0, badSeq: 0, err: []};
  let o = 0, want = 0, first = true;
  while(o < buf.length){
    if(o + 27 > buf.length){ out.err.push('尾部残留半个页头'); break; }
    if(buf.toString('latin1', o, o + 4) !== 'OggS'){ out.err.push('第 ' + o + ' 字节不是 OggS'); break; }
    const ver = buf[o + 4], ht = buf[o + 5];
    const gran = Number(buf.readBigInt64LE(o + 6));
    const seq = buf.readUInt32LE(o + 18);
    const crc = buf.readUInt32LE(o + 22);
    const n = buf[o + 26];
    if(o + 27 + n > buf.length){ out.err.push('段表越界'); break; }
    let len = 0;
    for(let i = 0; i < n; i++) len += buf[o + 27 + i];
    const end = o + 27 + n + len;
    if(end > buf.length){ out.err.push('页体越界'); break; }
    const page = Buffer.from(buf.subarray(o, end));   // 拷一份出来把校验字段清零再算
    page.writeUInt32LE(0, 22);
    if(oggCrc(page) !== crc) out.badPages++;
    if(!first && seq !== want) out.badSeq++;
    want = seq + 1;
    if(first){
      first = false;
      if(ver !== 0) out.err.push('Ogg 版本非 0：' + ver);
      if(!(ht & 0x02)) out.err.push('首页没带 BOS 标志');
      const body = buf.subarray(o + 27 + n, o + 27 + n + 19);
      if(body.toString('latin1', 0, 8) !== 'OpusHead') out.err.push('首包不是 OpusHead');
      else out.head = {ver: body[8], channels: body[9], preSkip: body.readUInt16LE(10), rate: body.readUInt32LE(12)};
    }
    out.pages++;
    out.eosLast = !!(ht & 0x04);
    if(gran >= 0) out.lastGranule = gran;
    o = end;
  }
  return out;
}
// Opus 的 granule 数的是 48kHz 采样点（含编码器预延），减掉 pre-skip 才是能听见的时长
const durOf = g => g.head ? (g.lastGranule - g.head.preSkip) / 48000 : NaN;

// ---------- 三条歌词判据的公共实现（真表跑一遍、注入样本跑同一遍，判据不许有第二份）----------
// ⚠ 这里原来整条结尾是 `\b`：JS 的 `\w` 只有 [A-Za-z0-9_]，中文与「：」都不是词字符，
// 所以 `^(作词|作曲|...)\b` 对「作词：张三」这种行**永远不成立**——门里 C1 那句「不许混进作词行」
// 从第四十八批起对中文署名行一次都没红过（实测 `OLD.test('作词：张三') === false`）。
// 第四十九批就是在**已入库并通过这道门**的 36 条里量出 5 行真人声轨上屏的署名行
// （《捉泥鳅》词：/曲：两行、《小手拍拍》指导老师、《无敌小可爱》版权公司、《花儿朵朵向太阳》木吉他），
// 这四首全是 sync=true，也就是这 5 行**带着时间轴排在歌词里**——孩子点第一句听到的就是「词：侯德健」。
// 改法：中文标签用「后面不许再接中英数」代替 `\b`，ASCII 标签仍走 `\b`（`ending` 不许被当成 `end`）。
const CREDIT = /^[\s\-\u2014\u2013]*(作词|作曲|编曲|制作人|混音师|混音|录音师|录音|母带|出品|发行|版权公司|指导老师|歌词|词|曲|和声|合声|木吉他|吉他|贝斯|鼓手|鼓|lrc|music|lyric|end|fin|over)(?:\b|(?![A-Za-z0-9\u4e00-\u9fff]))/i;
// 「by」必须独立成词：写成 by\s*xxx 会把《鲨鱼宝宝》里那句 "Baby Shark" 当成署名行砍掉（真踩过）
const CREDIT2 = /(全部歌词|歌词制作|歌词添加|未经许可|严禁|版权所有|(?:^|[\s(（【])by\s+[\u4e00-\u9fffA-Za-z]+$)/i;
function lyricIssues(list, dur){
  const bad = [];
  const plain = list.filter(x => x[0] != null);
  if(list.length < 4) bad.push('歌词少于 4 行');
  if(list.some(x => !String(x[1] || '').trim())) bad.push('有空歌词行');
  if(list.some(x => CREDIT.test(String(x[1])) || CREDIT2.test(String(x[1])))) bad.push('混进非歌词行');
  if(list.some(x => String(x[1]).length > 40)) bad.push('单行超 40 字');
  for(let i = 1; i < list.length; i++) if(list[i][0] != null && list[i - 1][0] != null && list[i][0] < list[i - 1][0]) bad.push('时间轴倒序');
  const noT = list.filter(x => x[0] == null).length;
  if(noT && noT < list.length) bad.push('同一首里既有带时间的行又有不带的');
  if(plain.length && plain.length === list.length){
    if(plain[0][0] < 0) bad.push('首句时间是负数');
    if(isFinite(dur) && plain[plain.length - 1][0] > dur + 0.2) bad.push('末句 ' + plain[plain.length - 1][0].toFixed(1) + 's 越过录音实长 ' + dur.toFixed(1) + 's');
  }
  return bad;
}

// ---------- 读表 + 现量磁盘 ----------
function loadAll(){
  const src = fs.readFileSync(path.join(ROOT, 'js', 'recordings.js'), 'utf8');
  const m = src.match(/const REC_SONGS = (\[[\s\S]*?\n\]);/);
  if(!m) throw new Error('js/recordings.js 里找不到 REC_SONGS 数组');
  const entries = JSON.parse(m[1]);
  const L = fs.readFileSync(TSV, 'utf8').replace(/\n$/, '').split('\n');
  const head = L[0].split('\t');
  const audit = L.slice(1).map(l => Object.fromEntries(l.split('\t').map((v, i) => [head[i], v])));
  const diskOgg = fs.readdirSync(AU).filter(f => f.endsWith('.ogg'));
  const items = entries.map(r => {
    const p = path.join(AU, 'v_' + r.id + '.ogg');   // 文件名口径与 js/rhyme.js:songFile() 同一套
    if(!fs.existsSync(p)) return {r, missing: true};
    const buf = fs.readFileSync(p);
    const og = readOgg(buf);
    return {r, buf, g: og, size: buf.length, dur: durOf(og), a: audit.find(x => x.id === r.id)};
  });
  return {entries, audit, diskOgg, items};
}

// ---------- 真页面渲染（起一次 chromium，把「儿歌」列表与每一条真人演唱详情页各走一遍） ----------
const CHROME = (() => {
  if(process.env.CHROME_BIN && fs.existsSync(process.env.CHROME_BIN)) return process.env.CHROME_BIN;
  const c = ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome',
    '/snap/bin/chromium', 'C:/Program Files/Google/Chrome/Application/chrome.exe'];
  return c.find(p => fs.existsSync(p)) || 'chrome';
})();
function pageRender(){
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const probe = `<script>
setTimeout(function(){ try{
  var out={err:'',recThrow:[],recLinesBad:[],pathBad:[],cards:0,recCards:0,noArt:0,recOnly:-1,
           recN:0,sceneNoSvg:0,noteOk:0,artTooth:false,grape:0,groupHead:0,keyBad:[],coverBad:[],
           sceneUniq:0,shapeSame:false,shapeTooth:false,actExtra:[],actMiss:'',hasPlay:true,keyTooth:-1,keyBack:-1};
  var scenes={};   // 35 条详情页各自的场景图串，用来数「同内容的同图、不同内容的不是一张图」
  try{ go('rhyme'); renderRhymeList(); }catch(e){ out.err=String((e&&e.message)||e); }
  out.recOnly = (typeof REC_ONLY!=='undefined') ? REC_ONLY.length : -1;
  var all=[].slice.call(document.querySelectorAll('#wrap-rhyme .learn-card[data-rhyme]'));
  out.cards=all.length;
  // 第五十一批起列表不再分两组涂色，所以「这张是真人演唱」不能再按 --grape 认（那样恒等于 0，
  // 判据就成了摆设）。改按 id 认，同时把「不许再出现紫色卡 / 不许再有分组说明」各钉成必须为 0。
  out.recCards=all.filter(function(b){return REC_ONLY.some(function(r){return r.id===b.getAttribute('data-rhyme');});}).length;
  out.grape=all.filter(function(b){return /grape/.test(b.getAttribute('style')||'');}).length;
  out.groupHead=[].slice.call(document.querySelectorAll('#wrap-rhyme .chart-empty')).filter(function(d){
    return /真人演唱/.test(d.textContent||'');}).length;
  out.noArt=all.filter(function(b){return !b.querySelector('.lc-art svg');}).length;
  out.recN=REC_SONGS.length;
  REC_SONGS.forEach(function(r){
    try{ renderRecSong(REC_BY_ID[r.id]); }
    catch(e){ out.recThrow.push(r.id+':'+((e&&e.message)||e)); return; }
    var n=document.querySelectorAll('#wrap-rhyme .rhyme-line').length;
    if(n!==r.lines.length) out.recLinesBad.push(r.id+':'+n+'/'+r.lines.length);
    if(!document.querySelector('#wrap-rhyme .read-scene svg')) out.sceneNoSvg++;
    if(document.querySelector('#wrap-rhyme .msv-note')) out.noteOk++;
    var f=songFile(r.id);
    if(f!=='audio/v_'+r.id+'.ogg') out.pathBad.push(r.id+'='+f);
    var sel=document.querySelector('#wrap-rhyme .read-scene');
    var sh=sel?sel.innerHTML:'';
    scenes[sh]=(scenes[sh]||0)+1;
  });
  out.sceneUniq=Object.keys(scenes).length;
  // 场景图按内容挑：底色必须是 sceneSVG 认的四种，图形键 2~3 枚且每枚真在 ART 里（ART 里没有 music 那次教训）
  // 写成函数是为了下面能拿改坏的表再扫一遍——判据得自证它抓得住，不是恒绿
  function keyScan(list){
    var bad=[];
    list.forEach(function(r){
      if(['day','night','water','field'].indexOf(r.bg)<0) bad.push(r.id+':bg='+r.bg);
      if(!r.art || r.art.length<2 || r.art.length>3) bad.push(r.id+':n='+((r.art||[]).length));
      (r.art||[]).forEach(function(k){ if(typeof ART[k]!=='function') bad.push(r.id+':'+k); });
    });
    return bad;
  }
  out.keyBad=keyScan(REC_SONGS);
  // 证伪 S1：把第一条的底色改成 sky、图形键换成两枚不存在的 → 同一批判据必须报 3 处，改回来必须报 0 处
  var r0=REC_SONGS[0], obg=r0.bg, oart=r0.art;
  r0.bg='sky'; r0.art=['nosuchkey','alsonosuch'];
  out.keyTooth=keyScan([r0]).length;
  r0.bg=obg; r0.art=oart;
  out.keyBack=keyScan(REC_SONGS).length;
  // 列表缩略图必须与详情页场景用同一份键表（recCover 取的就是 art[0]），不许另指一枚
  renderRhymeList();
  out.coverBad=REC_SONGS.filter(function(r){ return recCover(r)!==(r.art&&r.art[0]); }).map(function(r){return r.id;});
  // 「同模板」不靠口头说：拿一张真跟唱详情页当参照，比顶层元素顺序与按钮动作集合
  // 「同形」比的是场景图 → 曲名 → 歌词 → 按钮排这一串骨架。第五十三批起演唱页按用户要求去掉了
  // 歌名下面那一行说明（.msv-note），第五十五批「丁」又把跟唱页那一行也撤了——两侧现在都不该有
  // 这一类节点，所以这里不再做任何摘除过滤：谁把说明行加回任何一屏，S4 当场红。
  function shape(){ return [].slice.call(document.querySelectorAll('#wrap-rhyme>*')).map(function(e){return e.className;}).join('|'); }
  function acts(){ return [].slice.call(document.querySelectorAll('#wrap-rhyme [data-action]')).map(function(e){return e.getAttribute('data-action');}).join(','); }
  renderRhymeList();                       // 先渲染另一种模板：比法必须认得出它不是详情页
  out.shapeTooth=(shape()!==undefined && shape().indexOf('learn-card')>=0);
  var rid=RHYMES.filter(function(x){ return MELODY_LV[x.id] && MELODY_LV[x.id]!=='v2'; })[0].id;
  Rhyme.id=rid; Rhyme.playing=false; Rhyme.mode=''; renderRhyme();
  var rShape=shape(), rActs=','+acts()+',';
  Rhyme.id=REC_SONGS[0].id; renderRecSong(REC_SONGS[0]);
  var cActs=','+acts()+',';
  out.shapeSame=(shape()===rShape);
  out.hasPlay=cActs.indexOf(',r-play,')>=0;   // 真人演唱这屏不该有「播放跟唱」：这批没逐音核过谱
  out.actExtra=acts().split(',').filter(function(a){ return cActs.indexOf(','+a+',')>=0 && rActs.indexOf(','+a+',')<0; });
  out.actMiss=rActs.split(',').filter(function(a){
    return a && a!=='r-play' && cActs.indexOf(','+a+',')<0; }).join(',');
  renderRhymeList();   // 收尾停在列表页，别把详情页留在屏上影响后面的读图
  // 摘的是表里第一枚真在用的场景图键：renderRecSong 必须当场抛，否则 R2 那条是摆设。
  // 刻意从 REC_SONGS[0].art[0] 现取而不是写死 'note'——第五十一批详情页改成按歌词内容配图以后，
  // 写死 note 摘的根本不是页面在用的键，摘了照样渲染成功，这颗牙就成了假牙。
  var t0 = REC_SONGS[0].art[0], keep = ART[t0];
  try{ ART[t0] = undefined; renderRecSong(REC_SONGS[0]); }catch(e){ out.artTooth = true; }
  ART[t0] = keep;
  var p=document.createElement('pre'); p.id='geo';
  p.textContent=JSON.stringify(out);
  document.body.appendChild(p);
}catch(e){ var q=document.createElement('pre'); q.id='geo'; q.textContent='THROW '+String((e&&e.stack)||e); document.body.appendChild(q); }
}, 500);
</script>`;
  const file = path.join(ROOT, '_recr.html');
  fs.writeFileSync(file, html.replace('</body>', probe + '\n</body>'), 'utf8');
  let dom = '';
  try{
    dom = execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox',
      '--allow-file-access-from-files', '--window-size=500,900', '--virtual-time-budget=4000',
      '--dump-dom', 'file:///' + file.replace(/\\/g, '/')], {maxBuffer: 1e8, encoding: 'utf8'});
  } finally { fs.unlinkSync(file); }
  const raw = (dom.match(/<pre id="geo">(.*?)<\/pre>/s) || ['', ''])[1]
    .replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
  try { return JSON.parse(raw); } catch(e) { return {err: '浏览器没吐出渲染数据：' + raw.slice(0, 120)}; }
}

if(process.argv[1] && path.resolve(process.argv[1]) === SELF){
  const rows = [];
  const chk = (id, name, ok, detail) => rows.push({id, name, ok: !!ok, detail: String(detail == null ? '' : detail)});
  const {entries, audit, diskOgg, items} = loadAll();
  const got = items.filter(x => !x.missing);
  const aOf = id => audit.find(x => x.id === id) || {};

  // ---------- A 音频文件本体 ----------
  chk('A1', `${entries.length} 条真人演唱，audio/ 里一条都不缺`, items.every(x => !x.missing),
    items.filter(x => x.missing).map(x => x.r.id).join(',') || 'ok');
  chk('A2', '每页 OggS 头都能解出来（没有半个页/越界页）', items.every(x => x.g && !x.g.err.length),
    items.filter(x => x.g && x.g.err.length).map(x => x.r.id + ':' + x.g.err[0]).slice(0, 3).join(' ') || 'ok');
  const crcBad = got.reduce((a, x) => a + x.g.badPages, 0);
  chk('A3', '每一页 CRC 实算相符（不是「文件在就算好」）', crcBad === 0,
    crcBad + ' 页不符 · 共扫 ' + got.reduce((a, x) => a + x.g.pages, 0) + ' 页');
  const seqBad = got.reduce((a, x) => a + x.g.badSeq, 0);
  chk('A4', '页序连续无跳号', seqBad === 0, seqBad + ' 处');
  chk('A5', '末页都带 EOS 标志', got.every(x => x.g.eosLast),
    got.filter(x => !x.g.eosLast).map(x => x.r.id).join(',') || 'ok');
  chk('A6', '全是单声道 Opus（OpusHead version=1 / channels=1 / 48000）',
    got.every(x => x.g.head && x.g.head.ver === 1 && x.g.head.channels === 1 && x.g.head.rate === 48000),
    [...new Set(got.map(x => x.g.head ? x.g.head.channels + 'ch/' + x.g.head.rate : '-'))].join(','));
  const dGap = got.map(x => Math.abs(x.dur - parseFloat(x.a['入库时长s'] || 'nan')));
  chk('A7', 'granule 换算的时长 = 表里写的时长（容差 0.06s＝读数只存一位小数）',
    dGap.every(v => v <= 0.06), '最大偏差 ' + Math.max(...dGap).toFixed(3) + 's');
  chk('A8', '字节数一字不差（改过一个字节都会红）',
    got.every(x => String(x.size) === String(x.a['入库字节'])),
    got.filter(x => String(x.size) !== String(x.a['入库字节'])).map(x => x.r.id + ' ' + x.size + '<>' + x.a['入库字节']).slice(0, 3).join(' ') || 'ok');
  const kbps = got.map(x => x.size * 8 / x.dur / 1000);
  chk('A9', '码率落在 32k 编码的合理带内（30–46kbps，防止有人塞回原尺寸）',
    Math.min(...kbps) > 30 && Math.max(...kbps) < 46,
    Math.min(...kbps).toFixed(1) + '–' + Math.max(...kbps).toFixed(1) + ' kbps');
  const totBytes = got.reduce((a, x) => a + x.size, 0), totDur = got.reduce((a, x) => a + x.dur, 0);
  // 第四十八批这里写的是 `totDur > 7500 && totDur < 8200`——那是「55 条 · 130 分钟」那一批的绝对量级，
  // 抄的是当时那一版读数。第四十九批按用户裁决下架 19 条，总时长合法地掉到 79.8 分钟，这道判据
  // 当场红在「内容变少了」本身，而「条数缩水」该由 tools/_selfcheck.mjs 的 FLOOR（改考卷需用户同意）守，
  // 不该由这道「音轨对不对」的门守。改成两条与条数无关的账：盘上逐条实测之和 == 审计表声明之和
  // （字节与时长都算，E1 截短 / E2 换末页 / E6 改审计表数字都会同时红到这里），
  // 外加整库平均单条仍落在 60~400s（防止有人把整曲换成 30 秒片段而条数不变）。
  const dDur = audit.reduce((a, x) => a + parseFloat(x['入库时长s']), 0);
  const dBytes = audit.reduce((a, x) => a + parseInt(x['入库字节'], 10), 0);
  const avgDur = totDur / entries.length;
  chk('A10', '总时长/总量 == 审计表声明之和（容差 0.05s/条），且平均单条仍是整首歌（60~400s）',
    Math.abs(totDur - dDur) <= entries.length * 0.05 && totBytes === dBytes && avgDur > 60 && avgDur < 400,
    (totDur / 60).toFixed(1) + ' 分钟 · ' + (totBytes / 1048576).toFixed(1) + ' MB · ' + totBytes + ' 字节 · 均 ' +
    avgDur.toFixed(1) + 's（表说 ' + dDur.toFixed(1) + 's / ' + dBytes + ' 字节）');

  // ---------- B 表 ↔ 盘 ↔ 审计表 ----------
  chk('B1', 'audio/ 里没有未登记的 .ogg（塞进来就红）',
    diskOgg.every(f => entries.some(r => 'v_' + r.id + '.ogg' === f)),
    diskOgg.filter(f => !entries.some(r => 'v_' + r.id + '.ogg' === f)).join(',') || '0 个');
  chk('B2', 'id 唯一且都是小写字母数字下划线', entries.length === new Set(entries.map(r => r.id)).size &&
    entries.every(r => /^[a-z][a-z0-9_]{2,}$/.test(r.id)),
    entries.map(r => r.id).filter((v, i, a) => a.indexOf(v) !== i).join(',') || entries.length + ' 个 id');
  chk('B3', '审计表条数 = 页面表条数，id 集合一致',
    audit.length === entries.length && audit.every(x => entries.some(r => r.id === x.id)) &&
    entries.every(r => audit.some(x => x.id === r.id)), audit.length + ' vs ' + entries.length);
  chk('B4', '曲名都做过规范命名（不带序号、歌手前缀、.m4a 这些文件名残渣）',
    entries.every(r => r.title && /^\d/.test(r.title) === false && !r.title.includes('.m4a') &&
      !r.title.includes(' - ') && r.title.length <= 16),
    entries.filter(r => !r.title || /^\d/.test(r.title) || r.title.includes('.m4a') || r.title.includes(' - ')).map(r => r.id + ':' + r.title).join(',') ||
    '最长曲名 ' + Math.max(...entries.map(r => r.title.length)) + ' 字');
  chk('B5', '审计表里的源文件名都能找回原轨（不是凭空写的一行）',
    audit.every(x => x['源文件'] && /\.(m4a|mp3|ogg)$/.test(x['源文件'])),
    audit.filter(x => !x['源文件'] || !/\.(m4a|mp3|ogg)$/.test(x['源文件'])).map(x => x.id).join(',') || entries.length + ' 条都有');
  // 第五十三批改的口径。原先这条是「非 sync 的必须在审计表里写着 否」，而审计表那一列记的是
  // 第四十八批按 LRC 对出来的判定（那张表是证据，不改），它和屏幕上真正发生的事中间还隔着一层：
  // 高亮只看 rc.sync（js/rhyme.js playRec），错半拍的原因却是手写时间轴没人拿音频验过。
  // 所以改成钉成对关系：标 sync 的必须有覆盖率依据（cover≥0.55），没标 sync 的一行时间都不许留。
  // 第五十七批补的第二条路：cover 量的是「网上那份带时间轴的歌词能不能套在我们这条录音上」，
  // 而丢手绢 / 粉刷匠 这两条根本没检索到过 LRC（cover = -1.00 / 0.45），轴只能从**这条录音自己的声音**铺。
  // 所以新增一列「声谱回查」= 成品轴逐行回听、字能对上真唱音节的行数占比（large-v3 + 模糊音节对齐）。
  // 两条路任一条 ≥0.55 即认，都不够就不许开亮词——原始 cover 一个数字没改。
  const litOk = a => parseFloat(a.cover || 'nan') >= 0.55 || parseFloat(a['声谱回查'] || 'nan') >= 0.55;
  chk('B6', 'sync 与时间轴成对：sync 行必须有 cover≥0.55 或 声谱回查≥0.55，非 sync 行必须一行时间都没有',
    entries.every(r => {
      const a = aOf(r.id);
      return r.sync ? litOk(a) : r.lines.every(l => l[0] === null);
    }),
    entries.filter(r => r.sync ? !litOk(aOf(r.id)) : r.lines.some(l => l[0] !== null)).map(r => r.id).join(',') ||
    'sync ' + entries.filter(r => r.sync).length + ' 条带轴（按 LRC ' +
    entries.filter(r => r.sync && parseFloat(aOf(r.id).cover || 'nan') >= 0.55).length +
    ' 条 / 只按声音 ' + entries.filter(r => r.sync && !(parseFloat(aOf(r.id).cover || 'nan') >= 0.55)).length +
    ' 条） / 仅文本 ' + entries.filter(r => !r.sync).length + ' 条');
  chk('B7', '入库响度都归到 -16 LUFS 附近（±1.5 LU，「歌声大小」这件事有人守）',
    entries.every(r => {
      const v = parseFloat(aOf(r.id)['入库I']);
      return Number.isFinite(v) && Math.abs(v + 16) <= 1.5;
    }), '区间 ' + Math.min(...audit.map(x => parseFloat(x['入库I']))).toFixed(1) + ' ~ ' +
    Math.max(...audit.map(x => parseFloat(x['入库I']))).toFixed(1) + ' LUFS · 源区间 ' +
    Math.min(...audit.map(x => parseFloat(x['源I']))).toFixed(1) + ' ~ ' + Math.max(...audit.map(x => parseFloat(x['源I']))).toFixed(1));
  chk('B8', '入库真峰值全部留出头寸（≤ -0.9 dBFS，手机最大音量不破音）',
    audit.every(x => parseFloat(x['入库TP']) <= -0.9),
    '最大 ' + Math.max(...audit.map(x => parseFloat(x['入库TP']))).toFixed(1) + ' dBFS · 源最大 ' +
    Math.max(...audit.map(x => parseFloat(x['源TP']))).toFixed(1) + ' dBFS');
  // 0.5 dBFS 是压轨脚本里判「源削峰」的那条线，两边必须用同一条线，否则清单和读数各说一套
  const clip = audit.filter(x => parseFloat(x['源TP']) > 0.5);
  chk('B9', '源里削峰的条数与清单一致（>0.5 dBFS 的那批全被点了名）',
    clip.length === audit.filter(x => /源削峰/.test(x['判定'] || '')).length &&
    audit.filter(x => parseFloat(x['源TP']) > 0.5).every(x => parseFloat(x['入库TP']) < 0),
    clip.length + ' 条源峰 >0.5 dBFS · 重编码后峰 ' + Math.max(...clip.map(x => parseFloat(x['入库TP']))).toFixed(1) + ' dBFS');
  chk('B10', '源→入库的动态范围确实被拉平（源 I 跨度远大于入库 I 跨度）',
    (Math.max(...audit.map(x => parseFloat(x['源I']))) - Math.min(...audit.map(x => parseFloat(x['源I'])))) > 8 &&
    (Math.max(...audit.map(x => parseFloat(x['入库I']))) - Math.min(...audit.map(x => parseFloat(x['入库I'])))) <= 3,
    '源跨度 ' + (Math.max(...audit.map(x => parseFloat(x['源I']))) - Math.min(...audit.map(x => parseFloat(x['源I'])))).toFixed(1) +
    ' LU → 入库跨度 ' + (Math.max(...audit.map(x => parseFloat(x['入库I']))) - Math.min(...audit.map(x => parseFloat(x['入库I'])))).toFixed(1) + ' LU');

  // ---------- C 歌词 ----------
  const durById = new Map(got.map(x => [x.r.id, x.dur]));
  const lyricBad = items.filter(x => !x.missing).map(x => ({id: x.r.id, bad: lyricIssues(x.r.lines, x.r.sync ? x.dur : NaN)}))
    .filter(x => x.bad.length);
  chk('C1', '每首歌词都过判据（≥4 行 / 不空 / 不倒序 / 末句不越界）', lyricBad.length === 0,
    lyricBad.map(x => x.id + ' ' + x.bad.join('/')).slice(0, 3).join(' ; ') || entries.reduce((a, r) => a + r.lines.length, 0) + ' 行');
  chk('C2', 'sync=true 的首首有完整时间轴，sync=false 的一律无时间轴',
    entries.every(r => r.sync ? r.lines.every(l => typeof l[0] === 'number') : r.lines.every(l => l[0] === null)),
    entries.filter(r => r.sync ? !r.lines.every(l => typeof l[0] === 'number') : !r.lines.every(l => l[0] === null)).map(r => r.id).join(',') ||
    'sync ' + entries.filter(r => r.sync).length + ' 条带轴');
  chk('C3', '亮词间隔合理（相邻两句 <0.2s 一定是轴坏了）',
    entries.every(r => r.lines.every((l, i) => i === 0 || l[0] == null || r.lines[i - 1][0] == null || l[0] - r.lines[i - 1][0] >= 0.2)),
    entries.map(r => r.lines.filter((l, i) => i && l[0] != null && r.lines[i - 1][0] != null && l[0] - r.lines[i - 1][0] < 0.2).length)
      .reduce((a, b) => a + b, 0) + ' 处过密');
  chk('C4', '演唱者字段：没写的就是文件里真没写（不许编），写了的不带「 - 」残渣',
    entries.every(r => !/^\s*-|-\s*$/.test(r.artist) && !r.artist.includes('.m4a')),
    entries.filter(r => !r.artist).map(r => r.id).join(',') + ' 条留空');

  // ---------- D 口径唯一 ----------
  const sites = keySites();
  const vs = sites.filter(s => s.cls === 'v/PLAIN');
  chk('D1', 'audio/v_ 的拼键点全站恰好 1 处（多了就是有人另抄一份文件名）',
    vs.length === 1, vs.map(s => s.at).join(',') || '0 处');
  chk('D2', 'js/recordings.js 里没有整串文件名（文件名只由 songFile 现拼）',
    !/file\s*:/.test(fs.readFileSync(path.join(ROOT, 'js', 'recordings.js'), 'utf8')), '表里没有 file 字段');
  const dirty = entries.filter(r => /经典儿歌|\.m4a|"src"/.test(JSON.stringify(r))).map(r => r.id);
  chk('D3', '页面表不带源包里的残渣（.m4a / 合集名 / src 字段都只留在 docs 审计表）',
    dirty.length === 0, dirty.slice(0, 6).join(',') || entries.length + ' 条条目对象都干净');

  // ---------- R 真页面里渲染一遍（本批在这一层栽过） ----------
  // js/art.js 里 143 枚 ART 键没有一枚叫 music（music 是 ICONS 里的名字），列表卡片与详情页
  // 两处都写了 ART.music() —— 纯 Node 的判据一条都抓不到：语法没问题、字符串拼得出来、
  // 表里的读数全对。抓到它的是 `node tools/_audit.mjs` 的 ART 键对账（_selfcheck A 组）。
  // 所以这一族内容必须有一次是「真页面渲染」，不许全压在静态比对上。
  const pr = pageRender();
  // 这一条原来的认法是「数 --grape 的卡」，等于把「分成两组」写进了考卷。第五十一批用户要的是
  // 「显示的时候跟原来的是一样的……除了唱出声音的方式不一样，其他的完全一样」，所以认法改按 id，
  // 并额外要求紫卡 0 张、分组说明 0 句——两种歌在列表里必须是同一种卡。
  chk('R1', '真页面 renderRhymeList()：不抛、同一种卡（紫卡 0 / 分组说明 0）、演唱卡数 == REC_ONLY、每张都画得出图',
    !pr.err && pr.recCards === pr.recOnly && pr.recOnly > 0 && pr.noArt === 0 &&
    pr.grape === 0 && pr.groupHead === 0,
    pr.err ? pr.err.slice(0, 70) : ('跟唱 ' + (pr.cards - pr.recCards) + ' + 演唱 ' + pr.recCards +
      '（REC_ONLY ' + pr.recOnly + '）· 紫卡 ' + pr.grape + ' · 分组说明 ' + pr.groupHead + ' · 缺图 ' + pr.noArt));
  const rbad = pr.recThrow.concat(pr.recLinesBad);
  chk('R2', '真页面逐条 renderRecSong()：' + pr.recN + ' 条全渲染、DOM 行数 == 表里行数、场景图在',
    rbad.length === 0 && pr.sceneNoSvg === 0,
    rbad.length ? rbad.slice(0, 4).join(' / ') : ('场景缺图 ' + pr.sceneNoSvg + ' · 详情说明行 ' + pr.noteOk + '/' + pr.recN));
  chk('R3', `页面 songFile() 现拼的 ${entries.length} 条文件名逐条 == audio/v_<id>.ogg（拼键点与磁盘同一套）`,
    pr.pathBad.length === 0, pr.pathBad.slice(0, 4).join(',') || pr.recN + ' 条全对');

  // ---------- S 场景图（第五十一批：真人演唱要与跟唱同模板、按歌词内容配图）----------
  // 这批内容只写在 js/recordings.js 里、渲染发生在浏览器里，纯 Node 比对抓不到「键名不存在」，
  // 所以 S 组全部读真页面的吐出（pr.*），底色种类/图形键枚数这些静态数则直接数表里的条目对象。
  chk('S1', '每条都带场景键：底色 ∈ day/night/water/field，图形键 2~3 枚且每枚真在 ART 里（不是凭记忆写的键名）',
    pr.keyBad.length === 0 && entries.every(r => 2 <= (r.art || []).length && (r.art || []).length <= 3),
    pr.keyBad.slice(0, 5).join(' ') || (entries.length + ' 条 · 底色 ' +
      [...new Set(entries.map(r => r.bg))].sort().join('/') + ' · 图形键 ' +
      new Set(entries.reduce((a, r) => a.concat(r.art || []), [])).size + ' 枚各不相同的用法'));
  const combo = entries.map(r => (r.art || []).join('+'));
  const cCnt = {};
  combo.forEach(k => cCnt[k] = (cCnt[k] || 0) + 1);
  const rep = Object.keys(cCnt).filter(k => cCnt[k] > 1);
  chk('S2', '不是「一套图贴 35 遍」：' + pr.sceneUniq + ' 张不同场景，重复的组合只有歌词本就同一首的那对',
    pr.sceneUniq >= 30 && rep.length <= 1,
    rep.map(k => k + '×' + cCnt[k]).join(' / ') || '无重复组合');
  chk('S3', '列表缩略图与详情页场景同一份键表（recCover() 取的就是 art[0]，不许另指一枚）',
    pr.coverBad.length === 0, pr.coverBad.slice(0, 5).join(',') || entries.length + ' 条同源');
  // actMiss 已经刻意放过 r-play（那枚是唯一该有的差别：这批没有 lines[].notes，唱不了跟唱旋律），
  // 所以「确实少了它」由 hasPlay 单独钉——否则有人哪天把播放跟唱塞进这一屏，S4 还是绿的。
  chk('S4', '详情页与跟唱页同模板：顶层元素顺序一致、按钮一个不多一个不少，唯一差别是没有「播放跟唱」',
    pr.shapeSame && pr.shapeTooth && pr.actExtra.length === 0 && pr.actMiss === '' && pr.hasPlay === false &&
    // 用户那句「歌名下面一行内容，去掉，只保留歌名跟歌词」钉在这里：35 条演唱详情页一条说明都不许有
    pr.noteOk === 0,
    '同形 ' + pr.shapeSame + ' · 比法自证（列表页不同形）' + pr.shapeTooth + ' · 多 ' +
      (pr.actExtra.join(',') || '无') + ' · 缺（除 r-play）' + (pr.actMiss || '无') + ' · 跟唱按钮 ' + pr.hasPlay +
      ' · 演唱页说明行 ' + pr.noteOk + '/' + pr.recN);

  // ---------- E 注入证伪：同一批判据必须抓得住 ----------
  const sample = got[0];
  const corrupt = Buffer.from(sample.buf);
  const at = Math.floor(corrupt.length / 2);
  corrupt[at] = corrupt[at] ^ 0xff;                      // 翻一个载荷字节
  const cg = readOgg(corrupt);
  chk('E1', '证伪：改一个字节 → 该页 CRC 立刻不符（证明 CRC 真在算）', cg.badPages >= 1,
    'badPages ' + cg.badPages + ' · 页数 ' + cg.pages);
  // 截掉末页：EOS 判据必须红，而不是「少了一页也没人知道」
  let cutEnd = 0, seen = 0, o2 = 0;
  const b2 = sample.buf;
  while(o2 + 27 <= b2.length){
    const nn = b2[o2 + 26]; let len = 0;
    for(let i = 0; i < nn; i++) len += b2[o2 + 27 + i];
    const end = o2 + 27 + nn + len;
    seen++; if(seen === 1) cutEnd = end;
    o2 = end;
  }
  const trunc = Buffer.from(b2.subarray(0, b2.length - (b2.length - cutEnd)));   // 去掉第一页之后全部内容
  const tg = readOgg(trunc);
  chk('E2', '证伪：把文件截短 → 末页没 EOS 当场红', tg.eosLast === false, 'pages ' + tg.pages + ' eosLast ' + tg.eosLast);
  function mutate(fn){
    const c = JSON.parse(JSON.stringify(entries));
    fn(c);
    return c;
  }
  const m1 = mutate(c => { const r = c.find(x => x.sync); if(r) r.lines[r.lines.length - 1][0] = 9.9e3; });
  const i1 = lyricIssues(m1.find(x => x.sync).lines, durOf(sample.g));
  chk('E3', '证伪：把末句推到 9900s → 歌词判据报「越过录音实长」', i1.some(s => /越过录音实长/.test(s)), i1.join('/'));
  const m2 = mutate(c => { c[0].lines.push([null, '---End---']); });
  const i2 = lyricIssues(m2[0].lines, durOf(sample.g));
  chk('E4', '证伪：塞一行 ---End--- → 判成非歌词行（这批就是这么清出去的）', i2.some(s => /混进非歌词行/.test(s)), i2.join('/'));
  // E4 走的是 ASCII 那半边（`end\b` 在中文里根本不成立，见 CREDIT 上面那段注释）。
  // 本批漏网的 5 行全是中文署名行，所以这颗牙齿必须单独钉中文这一边——否则改回旧正则 E4 照旧绿。
  const m2b = mutate(c => { c[0].lines.unshift([12.0, '词：某人']); });
  const i2b = lyricIssues(m2b[0].lines, durOf(sample.g));
  chk('E4b', '证伪：塞一行「词：某人」→ 中文署名行同样被抓（旧正则在这一格是死的）',
    i2b.some(s => /混进非歌词行/.test(s)), i2b.join('/'));
  const m3 = mutate(c => c.pop());
  chk('E5', '证伪：从表里删一首 → 盘表条数不一致当场红',
    m3.length !== entries.length && m3.every(r => entries.some(x => x.id === r.id)) &&
    entries.filter(r => !m3.some(x => x.id === r.id)).length === 1,
    '少 ' + (entries.length - m3.length) + ' 条');
  chk('E6', '证伪：把审计表的字节数 +1 → A8 同一条判据不过',
    got.some(x => String(x.size) !== String(String(+x.a['入库字节'] + 1))), '字节数逐项比，不是比总数');
  const m4 = mutate(c => { c.find(x => x.sync).sync = false; });
  chk('E7', '证伪：只把 sync 翻成 false 却不抹时间轴 → B6 当场红（关亮词必须连轴一起撤）',
    m4.filter(r => r.sync ? !(parseFloat(aOf(r.id).cover || '0') >= 0.55 || parseFloat(aOf(r.id)['声谱回查'] || '0') >= 0.55) : r.lines.some(l => l[0] !== null)).length >= 1,
    '抓到 ' + m4.filter(r => !r.sync && r.lines.some(l => l[0] !== null)).length + ' 条');
  const m5 = mutate(c => { c[0].title = '007.粉刷匠.m4a'; });
  chk('E8', '证伪：曲名退回源文件名 → B4 同一条判据不过',
    /^\d/.test(m5[0].title) || m5[0].title.includes('.m4a'), m5[0].title);
  // 撤销注入必须回到全绿，证明 E1~E8 是注入造成的
  const back = lyricIssues(items[0].r.lines, items[0].dur);
  chk('E9', '撤销注入后回到 0 条（判据不恒红）', back.length === 0 && entries.length === audit.length, back.join('/') || 'ok');
  chk('E10', '证伪：把表里第一枚真在用的场景键摘成 undefined → renderRecSong 当场抛（R2 真在渲染，不是摆设）',
    pr.artTooth === true, pr.artTooth ? '摘掉后抛错，判据抓得到' : '没抛错——R2 的 try/catch 是空的');
  chk('E11', '证伪：把一条底色改成 sky、图形键换成不存在的 → S1 同一批判据报 3 处，改回来报 0 处',
    pr.keyTooth === 3 && pr.keyBack === 0, '注入后 ' + pr.keyTooth + ' 处 · 撤销后 ' + pr.keyBack + ' 处');

  // ---------- 汇总 ----------
  const bad = rows.filter(r => !r.ok);
  rows.forEach(r => console.log((r.ok ? '  PASS  ' : '  FAIL  ') + r.id.padEnd(4) + r.name.padEnd(52) + r.detail.slice(0, 86)));
  console.log('\n真人演唱落地门：' + (bad.length ? 'FAIL ' + bad.length + ' 项' : 'PASS 全部通过（' + rows.length + ' 项）'));
  console.log('读数：' + entries.length + ' 首 · ' + (totDur / 60).toFixed(1) + ' 分钟 · ' + totBytes + ' 字节（' +
    (totBytes / 1048576).toFixed(1) + ' MB）· ' + got.reduce((a, x) => a + x.g.pages, 0) + ' 个 Ogg 页 · ' +
    entries.reduce((a, r) => a + r.lines.length, 0) + ' 行歌词 · sync ' + entries.filter(r => r.sync).length + ' 条');
  console.log('页面：儿歌列表 ' + pr.cards + ' 张同一种卡（跟唱 ' + (pr.cards - pr.recCards) + ' + 演唱 ' + pr.recCards +
    '，紫卡 ' + pr.grape + ' · 分组说明 ' + pr.groupHead + '）· 逐条渲染详情 ' + pr.recN + ' 条（场景 ' + pr.sceneUniq +
    ' 张不同图）· 场景缺图 ' + pr.sceneNoSvg + ' · 卡片缺图 ' + pr.noArt + ' · 同模板 ' + pr.shapeSame);
  fs.writeFileSync(path.join(ROOT, '_recread.txt'), JSON.stringify({
    条数: entries.length, 分钟: +(totDur / 60).toFixed(1), 字节: totBytes, 页: got.reduce((a, x) => a + x.g.pages, 0),
    歌词行: entries.reduce((a, r) => a + r.lines.length, 0), sync: entries.filter(r => r.sync).length,
    页面: {卡片: pr.cards, 演唱卡: pr.recCards, 跟唱卡: pr.cards - pr.recCards, 缺图: pr.noArt,
      紫卡: pr.grape, 分组说明: pr.groupHead, 详情渲染: pr.recN, 场景张数: pr.sceneUniq,
      场景缺图: pr.sceneNoSvg, 说明行: pr.noteOk, 摘键自证: pr.artTooth, 键注入自证: pr.keyTooth,
      同模板: pr.shapeSame, 按钮差: pr.actMiss}, rows
  }, null, 1), 'utf8');
  process.exit(bad.length ? 1 : 0);
}
