#!/usr/bin/env node
// 用法：node tools/new-content.mjs --batch <草稿前缀> [--dry|--write] [--synth]
//                                         [--scene-table <json>] [--line-fix-table <json>]
//
// 把加一批内容要跑的那串脚本按固定顺序串成一趟：
//   merge-content → 验收图(_art/_scene/_hanzi) → 画面修正(_ground-fix/_scene-fix/_line-fix)
//   → audio-manifest → gen-audio.py → normalize-audio.py → poem-durations → audio-catalog
//   → 对账(_audio-check / stale-audio / _content-audit / species-check / _scene-check)
//
// 约定（和 docs/交接.md §3 的固定协议、§6 的开工命令一致）：
//   · 默认（--dry）只报不动文件；只有 --write 才真改。能自带 --dry 的脚本用它的 --dry，
//     天生只会写盘的脚本（manifest / PD / README / 合成）在 --dry 下只打印"将会跑"，不执行。
//   · 本工具**不新增任何判定标准**：每一步的结论就是那个脚本自己的输出/退出码。
//     真正盖章仍以 `node tools/_selfcheck.mjs`（全组）为准，本工具不重判、不改 CHECKS / FLOOR / 基线。
//   · 任一步非零退出就停下，原样打印它的输出，并指出差在哪一步。
//
// 草稿写法见 tools/merge-content.mjs：tools/<草稿前缀>-poems.mjs / -stories.mjs / -rhymes.mjs
// （可选 -hanzi.mjs 只用来出验收图，合并仍走各自专门的脚本）。默认前缀 _new。

import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
import { pathToFileURL } from 'url';

const ROOT = path.join(import.meta.dirname, '..');
const TOOLS = path.join(ROOT, 'tools');
const argv = process.argv.slice(2);
const has = (f) => argv.includes(f);
const val = (f) => { const i = argv.indexOf(f); return i >= 0 ? argv[i + 1] : undefined; };

if (has('--help') || has('-h')) {
  console.log([
    '用法：node tools/new-content.mjs --batch <草稿前缀> [--dry|--write] [--synth]',
    '      [--scene-table <json>] [--line-fix-table <json>]',
    '',
    '  --batch <前缀>      草稿前缀，读 tools/<前缀>-poems.mjs / -stories.mjs / -rhymes.mjs（默认 _new）',
    '  --dry               默认。只报不动文件（能自带 --dry 的脚本用它的；只写盘的脚本只打印命令）',
    '  --write             真改文件：合并草稿、生成清单、回写 PD、重写 audio/README.md',
    '  --synth             额外跑合成(edge-tts) + 响度对齐；需要项目内 _pkgs 和外网，默认不跑',
    '  --scene-table <f>   传给 _scene-fix.cjs 的表（相对仓库根）',
    '  --line-fix-table <f> 传给 _line-fix.cjs 的表（相对仓库根）',
    '',
    '退出码：0=已执行步骤都没报错；1=某一步非零退出（停在那一步）；2=参数/草稿有问题。',
    '最终判定只认 node tools/_selfcheck.mjs（全组）。',
  ].join('\n'));
  process.exit(0);
}

if (has('--dry') && has('--write')) {
  console.error('--dry 和 --write 不能同时给：默认就是 --dry。');
  process.exit(2);
}
const WRITE = has('--write');
const SYNTH = has('--synth');
const SCENE_TABLE = val('--scene-table');
const LINE_TABLE = val('--line-fix-table');

// 草稿前缀：既接受 `_new` 这种裸名，也接受 `tools/_new-poems.mjs` 这类路径
function normalizeBatch(v) {
  let b = v || '_new';
  const asPath = path.resolve(ROOT, b);
  if (fs.existsSync(asPath)) b = path.basename(asPath).replace(/-(poems|stories|rhymes|hanzi)\.mjs$/, '');
  if (!/^[A-Za-z0-9_.-]+$/.test(b)) { console.error('--batch 名不合法：' + b); process.exit(2); }
  return b;
}
const BATCH = normalizeBatch(val('--batch'));
const draftKinds = ['poems', 'stories', 'rhymes', 'hanzi']
  .filter((k) => fs.existsSync(path.join(TOOLS, `${BATCH}-${k}.mjs`)));
if (!draftKinds.length) {
  console.error(`找不到草稿：tools/${BATCH}-{poems,stories,rhymes}.mjs 一个都没有。`);
  process.exit(2);
}
// merge-content 只会写这三张表；落地修正也只碰本批真正改到的文件，
// 免得 --write 时代把别的文件里本来就该悬着的图形（如 balloon）一起拖到地上。
const DRAFT_FILE = { poems: 'js/poem.js', stories: 'js/story.js', rhymes: 'js/rhyme.js' };
const GROUND_TARGETS = draftKinds.map((k) => DRAFT_FILE[k]).filter(Boolean);

class StepFail extends Error {
  constructor(msg, out) { super(msg); this.out = out || ''; }
}

function fmtMs(t0) { return ((Date.now() - t0) / 1000).toFixed(1) + 's'; }

// 跑一个脚本：原样转出 stdout+stderr；非零退出抛 StepFail（由主循环停下）
// 无头 Chrome 每次都会往 stderr 倒一堆 dbus/ANGLE/EGL 噪声（它自己的 GPU 进程初始化失败），
// 和内容无关。只在成功时滤掉这些已知行；一旦非零退出就整段原样打出，免得把真错误滤没了。
const CHROME_NOISE = /(dbus\/bus\.cc|object_proxy\.cc|angle_platform_impl|gl_display\.cc|gl_ozone_egl\.cc|egl_util\.cc|DisplayVkXcb|xcb_connect|ANGLE Display::initialize|eglInitialize|Exiting GPU process|viz_main_impl|UPower)/i;
function cleanOut(s) {
  return s.split('\n').filter((l) => !(CHROME_NOISE.test(l) || /^\[\d+:\d+\/\d+:\d+:\d+\.\d+:ERROR:/.test(l) || /^ERR: /.test(l))).join('\n');
}
function must(cmd, args, opts = {}) {
  const t0 = Date.now();
  const r = spawnSync(cmd, args, {
    cwd: ROOT,
    encoding: 'utf8',
    maxBuffer: 128 << 20,
    env: { ...process.env, ...(opts.env || {}) },
  });
  const out = ((r.stdout || '') + (r.stderr || '')).replace(/\s+$/, '');
  const took = fmtMs(t0);
  if (r.error) { if (out) console.log(out); console.log(`  ✗ 启动失败（${took}）：${r.error.message}`); throw new StepFail(r.error.message, out); }
  if (r.status !== 0) { if (out) console.log(out); console.log(`  ✗ 退出码 ${r.status}（${took}）`); throw new StepFail(`退出码 ${r.status}`, out); }
  const shown = cleanOut(out).replace(/\s+$/, '');
  if (shown) console.log(shown);
  console.log(`  ✓ ${took}`);
  return out;
}
const node = (file, args = [], opts) => must(process.execPath, [path.join(TOOLS, file), ...args], opts);

// 读草稿里的新条目，只用来决定「验收图要出哪几个 id/图形」；不参与合并，也不做判断
async function loadDrafts() {
  const d = {};
  for (const k of draftKinds) {
    try { d[k] = await import(pathToFileURL(path.join(TOOLS, `${BATCH}-${k}.mjs`)).href); }
    catch (e) { throw new StepFail(`草稿 ${BATCH}-${k}.mjs 导入失败：${e.message}`, ''); }
  }
  return d;
}
function collectNew(d) {
  const poemIds = [], artKeys = new Set(), chars = [];
  for (const p of d.poems?.NEW_POEMS || []) {
    poemIds.push(p.id);
    if (p.cover) artKeys.add(p.cover);
    for (const it of p.scene?.items || []) if (it.k) artKeys.add(it.k);
    for (const o of p.quiz?.opts || []) if (o.art) artKeys.add(o.art);
  }
  for (const s of d.stories?.NEW_STORIES || []) {
    if (s.cover) artKeys.add(s.cover);
    for (const pg of s.pages || []) for (const it of pg.scene?.items || []) if (it.k) artKeys.add(it.k);
    for (const q of [s.quiz, s.quiz2]) for (const o of q?.opts || []) if (o.art) artKeys.add(o.art);
  }
  for (const r of d.rhymes?.NEW_RHYMES || []) {
    if (r.cover) artKeys.add(r.cover);
    for (const it of r.scene?.items || []) if (it.k) artKeys.add(it.k);
  }
  for (const h of d.hanzi?.NEW_HANZI || []) chars.push(h.char || h.id);
  return { poemIds, artKeys: [...artKeys], chars };
}
// ART 里已经有的键（新画还没写进 art.js 的，验收图里列出来，别硬画成红叉）
function existingArtKeys() {
  try {
    const a = fs.readFileSync(path.join(ROOT, 'js/art.js'), 'utf8');
    const seg = a.slice(a.indexOf('const ART = {'), a.indexOf('const ICONS = {'));
    return new Set([...seg.matchAll(/^\s{2}([A-Za-z][A-Za-z0-9]*)\s*[(:]/gm)].map((m) => m[1]));
  } catch { return new Set(); }
}

const stages = [];
const stage = (label, mode, fn) => stages.push({ label, mode, fn, state: 'todo' });

const MODE = WRITE ? '--write' : '--dry';

// 1) 合并草稿进 js 表
stage('合并草稿进 js/poem.js · js/story.js · js/rhyme.js', WRITE ? '--write' : '--dry', () => {
  node('merge-content.mjs', WRITE ? [] : ['--dry'], { env: { FRAG: BATCH } });
});

// 2) 验收图（人眼看画风/构图，机器不判）
stage('验收图 _art / _scene / _hanzi', WRITE ? '--write' : '--dry', async () => {
  if (!WRITE) return 'dry 不出图（--write 时按草稿里的新 id/图形出 _*.png）';
  const { poemIds, artKeys, chars } = collectNew(await loadDrafts());
  if (!poemIds.length && !artKeys.length && !chars.length) return '草稿里没有可出图的新 id/图形';
  const have = existingArtKeys();
  const drawable = artKeys.filter((k) => have.has(k));
  const missing = artKeys.filter((k) => !have.has(k));
  if (missing.length) console.log('  需先补进 js/art.js 的图形：' + missing.join(' '));
  if (poemIds.length) node('_scene-sheet.mjs', [poemIds.join(',')]);
  if (drawable.length) node('_art-sheet.mjs', [drawable.join(',')]);
  if (chars.length) node('_hanzi-sheet.mjs', [chars.join(',')]);
  if (!poemIds.length && !drawable.length && !chars.length) return '新图形都还没画，验收图无可出';
});

// 3) 画面落地（只碰本批草稿对应的文件：把悬空的地面图形挪到地平线）
stage('画面落地 _ground-fix（只碰本批对应的 js 文件）', WRITE ? '--write' : '--dry', () => {
  if (!GROUND_TARGETS.length) return '本批没有 poems/stories/rhymes 草稿，没有可落地的文件';
  for (const f of GROUND_TARGETS) {
    console.log(`  · ${f}`);
    must(process.execPath, [path.join(TOOLS, '_ground-fix.cjs'), f, ...(WRITE ? ['--write'] : [])]);
  }
});

// 4) 画面图形替换（需要人给表；默认跳过）
stage('画面图形替换 _scene-fix', SCENE_TABLE ? (WRITE ? '--write' : '--dry') : 'skip', () => {
  if (!SCENE_TABLE) return '未提供 --scene-table，跳过（这一步要人先写「哪个通用图形换成什么」的表）';
  must(process.execPath, [path.join(TOOLS, '_scene-fix.cjs'), '--table=' + SCENE_TABLE, ...(WRITE ? ['--write'] : [])]);
});

// 5) 逐行修正（需要人给表；默认跳过）
stage('逐行修正 _line-fix', LINE_TABLE ? (WRITE ? '--write' : '--dry') : 'skip', () => {
  if (!LINE_TABLE) return '未提供 --line-fix-table，跳过（这一步要人给 {find,replace} 表）';
  must(process.execPath, [path.join(TOOLS, '_line-fix.cjs'), LINE_TABLE, 'js/poem.js', ...(WRITE ? ['--write'] : [])]);
});

// 6) 音频清单（天生只写盘）。audio-manifest 管故事 + 诗词正文，poem-audio 补 p_<id>_0 报题目和 x_<id> 讲解；
//    两个脚本本来就是「先后各跑一次、往 _manifest.json 里追加」，少跑一个清单就不全。
stage('生成音频清单 _manifest.json（audio-manifest + poem-audio）', 'audio-manifest', () => {
  if (!WRITE) return '只写盘的步骤：--write 时执行 node tools/audio-manifest.mjs 再 node tools/poem-audio.mjs';
  node('audio-manifest.mjs');
  node('poem-audio.mjs');
});

// 7) 合成语音（外部：edge-tts + 外网）
stage('合成语音 gen-audio.py（edge-tts，外部）', SYNTH ? 'external' : 'skip', () => {
  if (!SYNTH) return '未加 --synth：要外网 + 项目内 _pkgs/edge-tts，默认不跑（云端/本机自备环境时可加 --synth）';
  const py = process.env.PYTHON || 'python3';
  if (!fs.existsSync(path.join(ROOT, '_pkgs', 'edge_tts'))) {
    throw new StepFail('--synth 已给，但 _pkgs/edge_tts 不存在：先 `python3 -m pip install --target=_pkgs edge-tts imageio-ffmpeg`', '');
  }
  must(py, [path.join(TOOLS, 'gen-audio.py')], { env: { PYTHONPATH: path.join(ROOT, '_pkgs') } });
});

// 8) 响度对齐（外部：ffmpeg）
stage('响度对齐 normalize-audio.py（ffmpeg，外部）', SYNTH ? 'external' : 'skip', () => {
  if (!SYNTH) return '未加 --synth：响度对齐要 imageio-ffmpeg，默认不跑';
  const py = process.env.PYTHON || 'python3';
  if (!fs.existsSync(path.join(ROOT, '_pkgs', 'imageio_ffmpeg'))) {
    throw new StepFail('--synth 已给，但 _pkgs/imageio_ffmpeg 不存在：先装 imageio-ffmpeg 到 _pkgs', '');
  }
  must(py, [path.join(TOOLS, 'normalize-audio.py')], { env: { PYTHONPATH: path.join(ROOT, '_pkgs') } });
});

// 9) 回写 PD 时长（天生只写盘；缺音频的条目会被它自己点名并跳过）
stage('回写 PD 时长 poem-durations', 'write-only', () => {
  if (!WRITE) return '只写盘的步骤：--write 时执行 node tools/poem-durations.mjs';
  node('poem-durations.mjs');
});

// 10) 重写 audio/README.md（天生只写盘）
stage('重写 audio/README.md audio-catalog', 'write-only', () => {
  if (!WRITE) return '只写盘的步骤：--write 时执行 node tools/audio-catalog.mjs';
  node('audio-catalog.mjs');
});

// 11) 对账（只读；结论仍以 _selfcheck.mjs 为准）
stage('对账 _audio-check / stale-audio / _content-audit / species-check / _scene-check', 'read-only', () => {
  for (const f of ['_audio-check.mjs', 'stale-audio.mjs', '_content-audit.mjs', 'species-check.mjs', '_scene-check.mjs']) {
    console.log(`  · ${f}`);
    node(f);
  }
  console.log('  注：上面只是各脚本自己的输出；是否盖章仍只由 node tools/_selfcheck.mjs（全组）判定。');
});

// ---- 主循环 ----
console.log(`内容流水线 · 草稿 tools/${BATCH}-*.mjs · 模式 ${MODE}` +
  (draftKinds.length ? ` · 命中 ${draftKinds.map((k) => BATCH + '-' + k + '.mjs').join(' ')}` : ''));
let failed = 0;
for (let i = 0; i < stages.length; i++) {
  const st = stages[i];
  console.log(`\n[${i + 1}/${stages.length}] ${st.label}  (${st.mode})`);
  try {
    const r = typeof st.fn === 'function' ? await st.fn() : undefined;
    if (typeof r === 'string') { console.log('  SKIP ' + r); st.state = 'skip'; }
    else st.state = st.mode === 'skip' ? 'skip' : 'ok';
  } catch (e) {
    if (e instanceof StepFail) {
      if (e.out) console.log(e.out);
      console.log(`  ✗ 失败：${e.message}`);
      console.log(`  停在第 ${i + 1} 步「${st.label}」，后面的没跑。`);
      st.state = 'fail';
      failed = 1;
      break;
    }
    throw e;
  }
}

console.log('\n===== new-content 汇总 =====');
for (const st of stages) {
  const mark = { ok: '✓ 跑过', skip: '- 跳过', fail: '✗ 失败', todo: '- 未跑' }[st.state];
  console.log(`  ${mark}  ${st.label}`);
}
if (!WRITE) console.log('\n--dry：没有改动任何受版本控制的文件（对账脚本的临时探针产物都在 .gitignore 内）。');
console.log('最终判定只认 `node tools/_selfcheck.mjs`（全组）；本工具不新增/不改任何判据。');
process.exit(failed ? 1 : 0);
