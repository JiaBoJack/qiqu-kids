// 用法：node tools/_selfcheck.mjs [A B C D E]     跑指定分组；跑不全分组时不盖章（退出码 2）
//       node tools/_selfcheck.mjs --list          只列清单不跑
//       node tools/_selfcheck.mjs --bump          收紧棘轮：只许把存量数字往小写，永不放大
//       SELFCHK_VERBOSE=1 node tools/_selfcheck.mjs   附上非 PASS 项的原始输出
// 每次运行都会把完整输出写进 tools/_selfcheck-last.log，报告里给路径，人可以直接打开核对。
// 判据写在下面 CHECKS 里。改判据等于改考卷：需用户同意并在 README 说明。
import { execFileSync } from "child_process";
import fs from "fs";
import path from "path";

const ROOT = path.join(import.meta.dirname, "..");
const BF = path.join(import.meta.dirname, "_selfcheck-baseline.json");
const LOG = path.join(import.meta.dirname, "_selfcheck-last.log");
const base = fs.existsSync(BF) ? JSON.parse(fs.readFileSync(BF, "utf8")) : {};
const GROUPS = ["A", "B", "C", "D", "E"];

// 这些键是"举例用的样本列表"或"规模统计"，本身不代表问题；真正的问题计数由各自判据负责。
const INFO_JSON = new Set(["主题表", "规模", "缺句例", "缺讲解例", "缺故事例", "孤儿例", "组词例外"]);
// 内容规模下限（数字来自 node tools/_audio-check.mjs 的「规模」段）：
// 删条目能让一堆检查同时变绿，所以条数缩水本身就是问题。往下调这些数＝改考卷，需用户同意。
const FLOOR = { 诗: 117, 词: 28, 讲解: 117, 故事: 64, 儿歌: 40, 真叫声: 14, "磁盘mp3": 1300 };
// 第六十批（2026-12-17）：这里原来还钉着两条下限——"真人演唱": 35 与 "磁盘ogg": 35，
// 守的是第四十八批装进来的那批 audio/v_<id>.ogg（55 条装进来、第四十九批按用户四条裁决下架 19 条、第五十批再按「大风车留一张真峰没削顶的」撤掉 dafengche（到 35 条）、第五十四批把下架的那 20 条整批放回（到 55 条）、第五十五批再撤同名削峰那张（**到 54 条，就是本批删掉的这个数**））。这批用户一句话整批删掉：
// 「删除录音，留曲谱，跟弹留着，存档不留」——54 个 v_*.ogg 与 js/recordings.js 一起从仓库里去掉，
// 两条下限随之撤销，不是把内容偷偷砍窄蒙过门：曲谱那 40 首（"儿歌": 40）一个字没动，
// 音乐屏的跟弹曲库（运行时从 RHYMES 取）也照原样。删掉的逐条账见 docs/当前状态.md §3.68，
// 出处底账 docs/儿歌录音来源.tsv 保持原样（55 行的判定与读数一个数字没改）。
// 上一轮留在这段的免责话仍然算数：往下调这些数＝改考卷，需用户同意并在 README 说明。
const STALE_MIN = 1296;

function num(t, re) {
  const m = t.match(re);
  return m ? +m[1] : null;
}
// 探针把结论打成 `键=值`；值后面可能紧跟 `(应N)`，所以匹配时允许 ( 或空白收尾。
function hasField(t, k, v) {
  const esc = (x) => String(x).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp("(?:^|\\s)" + esc(k) + "=" + esc(v) + "(?:\\(|\\s|$)").test(t);
}
function probeThrew(t) {
  const l = t.split("\n").find((x) => /探针异常|探针没输出/.test(x));
  return l ? l.trim().slice(0, 110) : null;
}
function runScript(file, args, ms) {
  const t0 = Date.now();
  let out = "", code = 0;
  try {
    out = execFileSync("node", [path.join(ROOT, "tools", file), ...(args || [])], {
      cwd: ROOT, encoding: "utf8", timeout: ms || 180000,
      stdio: ["ignore", "pipe", "pipe"], maxBuffer: 64 << 20,
    });
  } catch (e) {
    if (e.code === "ETIMEDOUT") return { text: "", code: -2, ms: Date.now() - t0 };
    out = (e.stdout || "") + (e.stderr || "");
    code = e.status == null ? -1 : e.status;
  }
  const text = out.split("\n")
    .filter((l) => !/^\[\d+:\d+:\d+\//.test(l) && !/^(node:|npm ERR)/.test(l))
    .join("\n");
  return { text, code, ms: Date.now() - t0 };
}
function readJson(text) {
  const s = text.indexOf("{"), e = text.lastIndexOf("}");
  if (s < 0 || e <= s) return null;
  try { return JSON.parse(text.slice(s, e + 1)); } catch { return null; }
}
// 递归到底：嵌套里的非空数组、非零数字、true、非空字符串都算问题信号。
function jsonIssues(node, trail, skipped, out) {
  if (Array.isArray(node)) { if (node.length) out.push(trail + " " + node.length + " 条→" + node.slice(0, 2).map((x) => typeof x === "object" ? "?" : x).join(",")); return; }
  if (node && typeof node === "object") {
    for (const [k, v] of Object.entries(node)) {
      if (INFO_JSON.has(k)) { skipped.push(trail + k); continue; }
      jsonIssues(v, trail ? trail + "." + k : k, skipped, out);
    }
    return;
  }
  if (typeof node === "number") { if (node) out.push(trail + "=" + node); return; }
  if (typeof node === "boolean") { if (node) out.push(trail + "=true"); return; }
  if (typeof node === "string") { if (node.trim()) out.push(trail + '="' + node.trim().slice(0, 40) + '"'); }
}

// 样本数：目标文件里到底有多少个图形，用来区分「查了没问题」和「压根没查到东西」
function sceneItemCount(files) {
  let n = 0;
  for (const f of files) {
    try { n += (fs.readFileSync(path.join(ROOT, f), "utf8").match(/\{k:'/g) || []).length; } catch { n = -1; }
  }
  return n;
}

// 场景图是嵌套 svg：<svg x=it.x y=it.y width=it.w height=it.w>（js/art.js:1087），
// 所以 x+w 就是右边界。_float-check.mjs 只判底边，左右出界过去没人管，这里补上。
// 画布尺寸从 js/art.js 的 viewBox 现读，画布改了判据跟着变，不写死。
function edgeScan(c) {
  let vb = null;
  try {
    const a = fs.readFileSync(path.join(ROOT, "js/art.js"), "utf8");
    // 认 sceneSVG 自己那圈 viewBox，别抓图标/相框的（js/art.js:1094 是 "0 0 300 170"）
    const at = a.indexOf("function sceneSVG(");
    const seg = at < 0 ? "" : a.slice(at, at + 3000);
    const m = seg.match(/viewBox="\s*0 0 (\d+)\s+(\d+)\s*"/);
    vb = m ? [+m[1], +m[2]] : null;
  } catch { vb = null; }
  if (!vb) return { text: "画布尺寸:没读到\n样本:0\n出界:0", code: 0 };
  const out = [];
  let n = 0;
  for (const f of c.args) {
    let s = null;
    try { s = fs.readFileSync(path.join(ROOT, f), "utf8"); } catch { out.push(f + " 读不到"); continue; }
    const re = /\{k:'([^']+)'[^}]*?x:(-?\d+(?:\.\d+)?)[^}]*?w:(-?\d+(?:\.\d+)?)/g;
    let m;
    while ((m = re.exec(s))) {
      n++;
      const x = +m[2], w = +(m[3] || 70);
      if (x < 0) out.push(m[1] + " x" + x + " 左边出界");
      if (x + w > vb[0]) out.push(m[1] + " x" + x + " w" + w + "=" + (x + w) + " 超出画布宽 " + vb[0]);
    }
  }
  return { text: "画布尺寸:" + vb[0] + "x" + vb[1] + "\n样本:" + n + "\n出界:" + out.length + "\n" + out.slice(0, 12).map((l) => "  " + l).join("\n"), code: 0 };
}

// 语法门：js/*.js 里任何一个解析不过，浏览器里那一整块功能都不执行，
// 而真链路探针只会表现成"收到 0 句"这种看不出原因的 UNKNOWN。
function syntaxScan() {
  const bad = [];
  let n = 0;
  for (const f of fs.readdirSync(path.join(ROOT, "js")).filter((x) => x.endsWith(".js"))) {
    n++;
    try {
      execFileSync("node", ["--check", path.join(ROOT, "js", f)], { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
    } catch (e) {
      const t = (e.stderr || "") + (e.stdout || "");
      const why = (t.split("\n").find((l) => /Error:/.test(l)) || "解析失败").trim();
      const where = (t.split("\n").find((l) => l.includes(path.join("js", f) + ":")) || "").trim().replace(ROOT + path.sep, "").replace(/\\/g, "/");
      bad.push(f + " @ " + where + " → " + why);
    }
  }
  return { text: "文件数:" + n + "\n语法错:" + bad.length + "\n" + bad.map((l) => "  " + l).join("\n"), code: 0 };
}

const AUDIT_EXPECT = ["图标", "data-action", "DOM id", "重复 id", "ART 键", "预缓存", "拼一拼完成句", "音乐完成句"];
// 动画名写错不会报错，只是那条 CSS 静默失效。提示光圈 hintGlow 就这么丢过一整版：
// 五处 .hint 都指着它，keyframes 却从没定义，答错两次屏幕上一点反应都没有
function animScan() {
  let css = "";
  try { css = fs.readFileSync(path.join(ROOT, "css", "app.css"), "utf8"); } catch { return { text: "动画名:0\n未定义:1\n  读不到 css/app.css", code: 0 }; }
  const names = new Set([...css.matchAll(/@keyframes\s+([\w-]+)/g)].map((m) => m[1]));
  const used = new Set();
  for (const m of css.matchAll(/animation(?:-name)?\s*:\s*([^;}]+)/g)) {
    for (const seg of m[1].split(",")) {
      const c = seg.trim().split(/\s+/)[0];
      if (c && /^[A-Za-z_][\w-]*$/.test(c) && !["none", "inherit", "initial", "unset"].includes(c)) used.add(c);
    }
  }
  const undef = [...used].filter((x) => !names.has(x));
  return { text: "动画名:" + used.size + "\n已定义:" + names.size + "\n未定义:" + undef.length + "\n" + undef.map((l) => "  " + l).join("\n"), code: 0 };
}
const CHECKS = [
  {
    id: "syntax", g: "A", name: "js/ 语法能否解析", local: syntaxScan,
    judge: (t) => {
      const n = num(t, /文件数:(\d+)/), bad = num(t, /语法错:(\d+)/);
      if (!n) return { unknown: "js/ 目录里一个 .js 都没扫到，等于没查" };
      if (bad == null) return { unknown: "没打印语法错计数" };
      return bad ? { fail: bad + "/" + n + " 个文件解析不过，那一整块在手机上根本不跑：" + t.split("\n").filter((l) => /^\s{2}\S/.test(l)).slice(0, 2).map((l) => l.trim()).join(" / ") }
        : { ok: n + " 个文件全部解析通过" };
    },
  },
  {
    id: "css-anim", g: "A", name: "CSS 动画名都有定义", local: animScan,
    judge: (t) => {
      const u = num(t, /未定义:(\d+)/);
      if (u == null) return { unknown: "没打印未定义计数" };
      return u ? { fail: u + " 个 animation 名字找不到 @keyframes，那几处提示/动效等于没写：" + t.split("\n").filter((l) => /^\s{2}\S/.test(l)).slice(0, 3).map((l) => l.trim()).join(" / ") }
        : { ok: "animation 名字与 @keyframes 全部对得上" };
    },
  },
  {
    id: "audit", g: "A", name: "静态体检（图标/动作/id/预缓存）", file: "_audit.mjs",
    expect: ["图标", "data-action", "DOM id", "重复 id", "ART 键", "预缓存"],
    judge: (t) => {
      const miss = AUDIT_EXPECT.filter((k) => !t.includes(k));
      if (miss.length) return { unknown: "少了结论行：" + miss.join("、") + "（脚本结构变了，判据得跟着改）" };
      if (/★/.test(t)) return { fail: "有 ★：" + t.split("\n").filter((l) => /★/.test(l)).slice(0, 2).join(" | ") };
      const susp = t.split("\n").filter((l) => /可疑赋值/.test(l));
      if (susp.length) return { fail: "可疑赋值 " + susp.length + " 处：" + susp.slice(0, 2).map((l) => l.trim().slice(0, 70)).join(" / ") };
      const bad = [...t.matchAll(/(?:缺失|没有分支处理的|两处都找不到的|重复 id：|磁盘上不存在|首页残留|旧预设档残留|旧长句残留)\s*(\d+)/g)].filter((m) => +m[1]);
      return bad.length ? { fail: bad.map((m) => m[0].trim()).join(" / ") } : { ok: "9 项计数全 0" };
    },
  },
  {
    id: "shell-keys", g: "A", name: "音频键与内容侧表", file: "_audit-shell-keys.mjs",
    judge: (t) => {
      const n = num(t, /结论:\s*有问题项\s*(\d+)\s*组/);
      if (n == null) return { unknown: "没打印「结论」行，脚本可能中途挂了" };
      return { n, label: "有问题项组数" };
    },
  },
  {
    id: "content-audit", g: "A", name: "内容数组完整性", file: "_content-audit.mjs",
    judge: (t) => {
      const j = readJson(t);
      if (!j) return { unknown: "输出里没解析到 JSON" };
      const need = ["重复id", "PD不对数", "字段缺失数", "HARD失效", "缺容器", "组词不含本字", "拼音格式", "诗句末无标点"];
      const miss = need.filter((k) => !(k in j));
      if (miss.length) return { unknown: "少了字段：" + miss.join("、") + "（脚本结构变了，判据得跟着改）" };
      const bad = [], skipped = [];
      jsonIssues(j, "", skipped, bad);
      return bad.length ? { fail: bad.slice(0, 5).join(" ; "), extra: "白名单跳过 " + skipped.length + " 项" }
        : { ok: need.length + " 个必需字段齐全，无问题字段" };
    },
  },
  {
    id: "ach", g: "A", name: "成就徽章是否都点得亮", file: "_ach-check.mjs", ms: 240000,
    judge: (t) => {
      const threw = probeThrew(t);
      if (threw) return { unknown: "探针自己抛错：" + threw };
      const need = ["A1 表", "A2 空白档", "A3 满档", "A4 文案门槛", "A5 徽章墙", "A6 增量上报"];
      const miss = need.filter((k) => !t.includes(k));
      if (miss.length) return { unknown: "少了结论行：" + miss.join("、") + "（探针结构变了，判据得跟着改）" };
      const cnt = num(t, /枚数=(\d+)/);
      if (!cnt) return { unknown: "没读到徽章枚数" };
      const bad = [];
      // 这些键的正常值都是 0（重复/死图标/脏文案/开机白送/格数不符/横向出界/末行被裁/格高不齐）
      for (const k of ["重复id", "重名", "图标没定义", "文案脏", "开机点亮", "achCount", "点不亮", "未点亮格", "横向出界格", "滚到底仍被裁", "格高差"]) {
        if (!hasField(t, k, "0")) bad.push(k + "≠0");
      }
      const lit = t.match(/点亮=(\d+)\/(\d+)/);
      if (!lit) bad.push("点亮 没打印"); else if (lit[1] !== lit[2]) bad.push("只点亮 " + lit[1] + "/" + lit[2]);
      const cell = t.match(/格子=(\d+)\(应(\d+)\)/);
      if (!cell) bad.push("格子 没打印"); else if (cell[1] !== cell[2]) bad.push("格子 " + cell[1] + " 应 " + cell[2]);
      if (!/test抛错\(空\/满\)=0\/0/.test(t)) bad.push("test() 有抛错");
      for (const [k, v] of [["标签齐全", "true"], ["第一次", "first"], ["第二次", "star50"], ["重复报同一枚", "false"], ["累计", "2"]]) {
        if (!hasField(t, k, v)) bad.push(k + "≠" + v);
      }
      return bad.length ? { fail: bad.slice(0, 5).join(" ; ") } : { ok: cnt + " 枚全部可得，空白档不多点亮" };
    },
  },
  {
    id: "talk", g: "B", name: "赏析两栏重复度", file: "_talk.mjs",
    judge: (t) => {
      const n = num(t, /平均两栏二字重叠[：:]\s*([\d.]+)\s*%/);
      if (n == null) return { unknown: "没读到重叠率数字" };
      const cnt = num(t, /[「"]?条数[」"]?\s*:?\s*(\d+)/);
      if (cnt != null && cnt < 50) return { unknown: "只量了 " + cnt + " 首（应有 100+），样本不对" };
      return n > 10 ? { fail: "均值 " + n + "%，README 口径应在个位数" } : { ok: "均值 " + n + "%" };
    },
  },
  {
    id: "species", g: "B", name: "动物习性文案", file: "species-check.mjs",
    judge: (t) => {
      const n = num(t, /可疑\s*(\d+)\s*处/);
      return n == null ? { unknown: "没打印「可疑 N 处」" } : n ? { fail: "可疑 " + n + " 处" } : { ok: "0 处" };
    },
  },
  {
    id: "stale-audio", g: "B", name: "录音文字是否还对得上", file: "stale-audio.mjs",
    // 播放优先 mp3（js/sound.js:297），所以「改了字没重录」不报错、只有孩子跟着念错才发现。
    // 判据要同时盯「结果数」和「查了几条」：把比过的条目删掉也能让结果归零，那是考卷被撕了不是及格。
    judge: (t) => {
      const n = num(t, /文字改了、音频还是老录音[：:]\s*(\d+)\s*条/);
      if (n == null) return { unknown: "没打印条数" };
      const cmp = num(t, /有文案并比过\s*(\d+)/);
      if (cmp == null) return { unknown: "没打印「有文案并比过 N」，覆盖数无法核对" };
      if (cmp < STALE_MIN) return { unknown: "只比了 " + cmp + " 条（应 ≥" + STALE_MIN + "），口径缩水＝这条判据瞎了" };
      const bad = num(t, /快照报错\s*(\d+)/);
      if (bad) return { fail: "读旧提交源码报错 " + bad + " 条，这部分等于没查" };
      if (n) return { fail: n + " 条 mp3 的字和正文对不上，要重录或删掉退回系统语音" };
      return { ok: "全对上", extra: "七族全覆盖（故事正文/故事报题/诗句/诗词报题/讲解），基准是每个 mp3 最后入库或重录的那个提交" };
    },
  },
  {
    id: "poly-mp3", g: "B", name: "成品录音里多音字待重录", file: "_poly.mjs", args: ["mp3"],
    judge: (t) => {
      const n = num(t, /待重录[：:]\s*(\d+)\s*条/);
      if (n == null) return { unknown: "没打印「待重录 N 条」" };
      return { n, label: "待重录条数" };
    },
  },
  {
    id: "poly-tts", g: "B", name: "TTS 多音字表全覆盖", file: "_poly-tts-check.mjs",
    judge: (t) => {
      if (/FAIL: sound\.js 里找不到/.test(t)) return { unknown: "sound.js 结构改了，_poly-tts-check 抓不到 TTS_POLY，等于没查" };
      const cov = t.match(/语料 (\d+) 窗、盯 (\d+) 个字、规则命中 (\d+) 字、白名单 (\d+) 字、未覆盖 (\d+) 处、功能探针 (\d+)\/(\d+) 过/);
      if (!cov) return { unknown: "没打印覆盖行，工具结构改了" };
      const win = +cov[1], cand = +cov[2], rule = +cov[3], wl = +cov[4], miss = +cov[5], pOk = +cov[6], pAll = +cov[7];
      if (cand < 90) return { unknown: "只盯 " + cand + " 个字（应 ≥90），候选清单缩水＝门瞎了" };
      if (win < 2000) return { unknown: "语料只有 " + win + " 窗（应 ≥2000），抽取口径缩水" };
      const missLines = t.split("\n").filter((l) => /^  /.test(l));
      if (miss) return { fail: "有 " + miss + " 处多音字上下文没审过（没规则也没白名单理由）：" + missLines.slice(0, 3).map((l) => l.trim()).join(" / ") };
      if (pOk !== pAll) return { fail: "功能探针只过 " + pOk + "/" + pAll + "（投诉句必须被改对、安全词不许误伤）" };
      return { ok: cand + " 字全审过（规则命中 " + rule + " 字、白名单 " + wl + " 字、探针 " + pAll + " 过）" };
    },
  },
  {
    id: "scene", g: "C", name: "正文点名物 vs 画面图形", file: "_scene-check.mjs",
    judge: (t) => {
      const total = num(t, /诗\/词共\s*(\d+)\s*首/), n = num(t, /图文对不上的\s*(\d+)\s*首/);
      if (n == null) return { unknown: "没打印「图文对不上的 N 首」" };
      if (total == null || total < FLOOR.诗) return { unknown: "只扫了 " + total + " 首（应 " + FLOOR.诗 + " 首），数组结构可能改了" };
      return { n, label: "图文对不上首数" };
    },
  },
  {
    id: "float", g: "C", name: "图形是否落地/出界", file: "_float-check.mjs", args: ["js/poem.js", "js/story.js", "js/rhyme.js"],
    judge: (t, c) => {
      const samples = sceneItemCount(c.args);
      if (samples < 1) return { unknown: samples === -1 ? "目标文件读不到" : "三个文件里一个图形都没扫到，等于没查" };
      // 认坐标行而不是认措辞：脚本把"没有悬空"改成别的说法也不会误判
      const bad = t.split("\n").filter((l) => /x-?\d+\s+y-?\d+\s+w\d+/.test(l) && /悬空|超出|裁/.test(l));
      return bad.length ? { fail: bad.length + " 个图形悬空或出界：" + bad.slice(0, 3).map((l) => l.trim().replace(/\s+/g, " ")).join(" / "), extra: "已扫 " + samples + " 个图形" }
        : { ok: "无悬空、无出界", extra: "已扫 " + samples + " 个图形" };
    },
  },
  {
    id: "edge", g: "C", name: "图形左右出画布", local: edgeScan, args: ["js/poem.js", "js/story.js", "js/rhyme.js"],
    judge: (t) => {
      if (!/画布尺寸:300x170/.test(t)) return { unknown: t.split("\n")[0] + "（画布尺寸和 _float-check 假设的 300x170 不一致，判据得跟着改）" };
      const n = num(t, /样本:(\d+)/), bad = num(t, /出界:(\d+)/);
      if (!n) return { unknown: "一个图形都没解析到，等于没查（格式可能改了）" };
      if (bad == null) return { unknown: "没打印出界数" };
      if (!bad) return { ok: "左右都不出界", extra: "已扫 " + n + " 个图形" };
      return { fail: bad + "/" + n + " 个图形出界：" + t.split("\n").filter((l) => /^\s{2}\S/.test(l)).slice(0, 3).map((l) => l.trim()).join(" / ") };
    },
  },
  {
    id: "narrow", g: "C", name: "360px 窄屏横向出界", file: "_narrow.mjs", ms: 180000,
    judge: (t) => {
      const threw = probeThrew(t);
      if (threw) return { unknown: "探针没输出：" + threw };
      const rows = [...t.matchAll(/^(\S+)\s+容器宽=(\d+)\s+屏clientW=(\d+)\s+横向可滚=(\S+)\s+越界元素=(\S+)/gm)];
      if (/打开就抛错|没有 active 屏/.test(t)) return { unknown: "有界面没打开：" + (t.split("\n").find((l) => /打开就抛错|没有 active 屏/.test(l)) || "").trim().slice(0, 90) };
      if (rows.length < 25) return { unknown: "只量到 " + rows.length + " 屏（应 25 屏），探针没扫全" };
      const bad = [];
      for (const [, id, w, cw, hs, ov] of rows) {
        if (+w !== 360) bad.push(id + " 容器宽 " + w + "（应 360）");
        if (hs !== "无") bad.push(id + " 横向可滚 " + hs);
        if (ov !== "0") bad.push(id + " 越界元素 " + ov);
        if (+cw < 300) bad.push(id + " 可视宽只剩 " + cw);
      }
      return bad.length ? { fail: bad.slice(0, 5).join(" ; ") } : { ok: rows.length + " 屏在 360px 下都不横向出界" };
    },
  },
  {
    id: "num-say", g: "D", name: "数字念法转换", file: "_num-say.mjs",
    judge: (t) => {
      if (/找不到 cnText/.test(t)) return { unknown: "sound.js 结构改了，_num-say 抓不到 cnText，等于没查" };
      const at = t.split("\n").findIndex((l) => /可疑的「两」/.test(l));
      return at >= 0 ? { fail: t.split("\n").slice(at, at + 4).join(" | ") }
        : /「两」/.test(t) ? { ok: "「两」都在量词前" } : { unknown: "没打印结论行" };
    },
  },
  {
    id: "say-log", g: "D", name: "语音引擎真正收到的句子", file: "_say-log.mjs", ms: 300000,
    judge: (t) => {
      const got = num(t, /语音引擎共收到\s*(\d+)\s*句/);
      if (got == null) return { unknown: "没打印收到句数，探针没跑起来" };
      if (got < 30) return { unknown: "只收到 " + got + " 句（正常 35 上下），小游戏没走通" };
      if (/没有阿拉伯数字漏网/.test(t)) return { ok: got + " 句，无数字漏网、无「两」误用" };
      const leak = t.split("\n").filter((l) => /^\s{2,}\S/.test(l) && /\d/.test(l));
      return { fail: "引擎收到带阿拉伯数字的句子：" + leak.slice(0, 3).map((l) => l.trim()).join(" / ") };
    },
  },
  {
    id: "animal", g: "D", name: "动物叫声离线渲染", file: "_animal.mjs", ms: 300000,
    judge: (t) => {
      const rows = [...t.matchAll(/(\w+)\s+峰值\s+([\d.]+)\s+RMS\s+[\d.]+\s+实测\s+([\d.]+)s\s*\/\s*上报\s+([\d.]+)s/g)];
      if (rows.length < 10) return { unknown: "只量到 " + rows.length + " 种（应有 15 种），离线渲染没跑完" };
      if (/FATAL/.test(t)) return { unknown: "渲染脚本自己报错：" + t.split("\n").filter((l) => /FATAL/.test(l))[0] };
      const bad = [];
      if (/←\s*削顶/.test(t)) bad.push("总峰值削顶，手机上会炸耳朵");
      for (const [, name, , dur, exp] of rows) if (+exp < +dur) bad.push(name + " 上报" + exp + "s<实测" + dur + "s（夸奖会压在叫声上）");
      return bad.length ? { fail: bad.slice(0, 4).join(" ; ") } : { ok: rows.length + " 种，未削顶，上报时长都够" };
    },
  },
  {
    id: "animal-live", g: "D", name: "叫完再念夸奖（真链路）", file: "_animal-live.mjs", ms: 300000,
    judge: (t) => {
      const call = num(t, /叫\s+\w+\s+@\s*(\d+)/), len = num(t, /这声\s*(\d+)ms/), say = num(t, /念\s+@\s*(\d+)/);
      if (call == null || len == null || say == null) return { unknown: "时间线不完整：叫@" + call + " 这声" + len + "ms 念@" + say };
      return say < call + len
        ? { fail: "念白 @" + say + " 早于叫声结束 @" + (call + len) + "，头几个字会埋在吼声里" }
        : { ok: "念白比叫声结束晚 " + (say - call - len) + "ms" };
    },
  },
  {
    id: "story-hl", g: "D", name: "故事念白真链路", file: "_story-hl.mjs", args: ["rabbit"], ms: 300000,
    judge: (t) => {
      const rows = [...t.matchAll(/页\s+(\d+)\s+高亮第\s+(\d+)\s+行\s+场景指纹\s+(\d+)/g)];
      if (rows.length < 3) return { unknown: "只录到 " + rows.length + " 句，念白接力可能断了" };
      const uniq = (i) => new Set(rows.map((r) => r[i])).size;
      const stuck = [];
      if (uniq(1) < 2) stuck.push("页码不动");
      if (uniq(2) < 2) stuck.push("高亮行不动");
      if (uniq(3) < 2) stuck.push("场景图不换");
      return stuck.length ? { fail: stuck.join("、") + "（声音在走、屏幕停着）" } : { ok: rows.length + " 句，页码/高亮/场景三者都在动" };
    },
  },
  {
    id: "hz-new", g: "D", name: "汉字岛新批次行为", file: "_hz-new.mjs", ms: 240000,
    judge: (t) => {
      const threw = probeThrew(t);
      if (threw) return { unknown: "探针自己抛错：" + threw };
      const tags = ["T0", "T1", "T2", "T3", "T4", "T5", "T6", "T7", "T8", "T9", "T10"];
      const L = {};
      const lines = t.split("\n");
      for (const tag of tags) L[tag] = lines.find((l) => l.trim().startsWith(tag + " ")) || "";
      const miss = tags.filter((tag) => !L[tag]);
      if (miss.length) return { unknown: "少了结论行：" + miss.join("、") + "（探针结构变了，判据得跟着改）" };
      const bad = [];
      const g = (s, re) => { const m = s.match(re); return m ? m[1] : null; };
      const zero = (s, re, label) => { const v = g(s, re); if (v == null) bad.push(label + " 没打印"); else if (v !== "0") bad.push(label + "=" + v); };
      const is = (s, re, label, want) => { const v = g(s, re); if (v == null) bad.push(label + " 没打印"); else if (v !== want) bad.push(label + "=" + v + "（应" + want + "）"); };
      const pair = (s, label) => { const m = s.match(new RegExp(label + "=(\\d+)\\(应(\\d+)\\)")); if (!m) bad.push(label + " 没打印"); else if (m[1] !== m[2]) bad.push(label + " " + m[1] + " 应 " + m[2]); };
      const hz = g(L.T0, /汉字=(\d+)/);
      if (hz == null) bad.push("汉字数 没打印"); else if (+hz < 54) bad.push("汉字只剩 " + hz + "（应≥54，删条目不等于修好）");
      for (const [k, lab] of [["重复id", "重复id"], ["重复字", "重复字"], ["缺图画", "缺图画"], ["缺古文字", "缺古文字"], ["新字没登记进阶", "新字没登记进阶"]]) zero(L.T0, new RegExp(k + "=(\\S+)"), lab);
      zero(L.T1, /新字漏进宝宝档=(\S+)/, "新字漏进宝宝档");
      is(L.T1, /新字都在大档=(\S+)/, "新字都在大档", "true");
      zero(L.T2, /问题=(\S+)/, "新字详情页问题");
      zero(L.T2, /古文字撞车的=(\S+)/, "古文字撞车");
      is(L.T3, /对得上=(\S+)/, "点三格念白对得上", "true");
      const done = g(L.T4, /用了=(-?\d+)/);
      if (done == null) bad.push("变一变 没用时"); else if (+done < 0) bad.push("变一变 等到超时");
      const sent = g(L.T4, /句数=(\d+)/);
      if (sent == null) bad.push("变一变 没句数"); else if (+sent < 3) bad.push("变一变 只念 " + sent + " 句");
      is(L.T4, /中途高亮过古文字=(\S+)/, "变一变 高亮古文字", "true");
      is(L.T5, /正确项在里=(\S+)/, "考考我 正确项在里", "true");
      is(L.T5, /标签是拼音=(\S+)/, "考考我 标签是拼音", "true");
      is(L.T5, /答错后完成\+(\d+)/, "考考我 答错后完成+", "0");
      is(L.T5, /答对后完成\+(\d+)/, "考考我 答对后完成+", "1");
      const learned = g(L.T5, /学会=(\S+)/);
      if (learned == null) bad.push("考考我 没学会"); else if (!learned.split(",").includes("quan")) bad.push("学会=" + learned);
      is(L.T5, /星星\+(\d+)/, "考考我 星星+", "4");
      pair(L.T6, "打勾格子");
      pair(L.T6, "标进阶");
      is(L.T6, /总数对=(\S+)/, "进度总数对", "true");
      is(L.T7, /抛错=(\S+)/, "随机/家长 抛错", "无");
      is(L.T7, /随机开到的字存在=(\S+)/, "随机开到的字存在", "true");
      is(L.T7, /家长列出汉字=(\S+)/, "家长列出汉字", "true");
      is(L.T8, /抛错=(\S+)/, "老存档 抛错", "无");
      zero(L.T8, /已学=(\d+)/, "老存档 已学");
      const said = g(L.T9, /念白\s*(\d+)\s*句/);
      if (said == null) bad.push("念白 没句数"); else if (+said < 6) bad.push("念白只 " + said + " 句");
      zero(L.T9, /脏的=(\S+)/, "念白脏句");
      is(L.T10, /末格没被裁掉=(\S+)/, "末格没被裁掉", "true");
      is(L.T10, /滚到底最后一格完整可见=(\S+)/, "滚到底末格可见", "true");
      return bad.length ? { fail: bad.slice(0, 6).join(" ; ") } : { ok: "6 个新字从数据到点三格/变一变/考考我全通" };
    },
  },
  {
    id: "puzzle-wait", g: "D", name: "拼一拼完成等待（C13）", file: "_continue-check.mjs", ms: 240000,
    judge: (t) => {
      const threw = probeThrew(t);
      if (threw) return { unknown: "探针没输出：" + threw };
      const line = t.split("\n").find((l) => /C13 拼一拼完成等待/.test(l));
      if (!line) return { unknown: "没打印 C13 结论行（探针在前面就断了，判据没下场）" };
      const g = (s, re) => { const m = s.match(re); return m ? m[1] : null; };
      const solved = g(line, /解开=(\S+)/), len = g(line, /字数=(\d+)/), d = g(line, /调度延时=(\d+)ms/);
      const say = (line.match(/句=「([^」]*)」/) || [])[1] || "";
      if (solved == null || len == null || d == null) return { unknown: "C13 行字段不全：" + line.trim() };
      const bad = [];
      if (solved !== "true") bad.push("拼图没解开（探针点块逻辑失效，结论不算数）");
      if (!/^拼好啦！\d+ 块拼成.+！$/.test(say) || +len > 14)
        bad.push("完成句退回旧长句：句=「" + say + "」字数=" + len + "（应 ≤14 且是「拼好啦！N 块拼成X！」）");
      if (+d > 5300) bad.push("调度延时 " + d + "ms > 5300（等待≈语音时长，句子长了孩子就干等）");
      return bad.length ? { fail: bad.join(" ; ") } : { ok: "完成句「" + say + "」" + len + " 字、调度延时 " + d + "ms ≤5300" };
    },
  },
  {
    id: "music-wait", g: "D", name: "音乐跟弹完成等待（C14）", file: "_continue-check.mjs", ms: 240000,
    judge: (t) => {
      const threw = probeThrew(t);
      if (threw) return { unknown: "探针没输出：" + threw };
      const line = t.split("\n").find((l) => /C14 音乐跟弹完成等待/.test(l));
      if (!line) return { unknown: "没打印 C14 结论行（探针在前面就断了，判据没下场）" };
      const g = (s, re) => { const m = s.match(re); return m ? m[1] : null; };
      const wan = g(line, /真弹完=(\S+)/), len = g(line, /字数=(\d+)/), d = g(line, /调度延时=(\d+)ms/);
      const same = g(line, /屏显同句=(\S+)/);
      const say = (line.match(/句=「([^」]*)」/) || [])[1] || "";
      if (wan == null || len == null || d == null || same == null) return { unknown: "C14 行字段不全：" + line.trim() };
      const bad = [];
      if (wan !== "true") bad.push("跟弹没弹完（探针按键逻辑失效，结论不算数）");
      if (!/^《.+》弹完啦！$/.test(say) || +len > 11)
        bad.push("完成句退回旧长句：句=「" + say + "」字数=" + len + "（应 ≤11 且是「《X》弹完啦！」）");
      if (+d > 4400) bad.push("调度延时 " + d + "ms > 4400（完成句念完才进结算，句子长了孩子就干等）");
      if (same !== "true") bad.push("#musicTxt 屏显和念的句子不一致");
      return bad.length ? { fail: bad.join(" ; ") } : { ok: "完成句「" + say + "」" + len + " 字、调度延时 " + d + "ms ≤4400、屏显一致" };
    },
  },
  {
    id: "audio-files", g: "E", name: "音频文件对账", file: "_audio-check.mjs", ms: 240000,
    judge: (t) => {
      const j = readJson(t);
      if (!j || !j["缺"]) return { unknown: "没解析到「缺」段" };
      // 第六十批（2026-12-17）：这一段原来还要求「缺」段里有"演唱实录"那一格（真人演唱 audio/v_<id>.ogg
      // 每一条都必须真有文件）。那批录音按用户裁决整批删除，`_audio-check.mjs` 不再打印这一格，
      // 于是这里也必须撤——留着就是拿一张已经不存在的考卷去判 UNKNOWN。"演唱"（r_ 一族有意留空）照旧在。
      const miss = ["诗句", "讲解", "故事页", "故事报题"].filter((k) => !(k in j["缺"]));   // 第六十批撤掉"演唱"格
      if (miss.length) return { unknown: "「缺」段少了：" + miss.join("、") + "（脚本结构变了，判据得跟着改）" };
      // 对账输出的每一段都得在：少一段等于那条判据悄悄不下场（以前「孤儿」就是这么被整条摘掉的）
      const lost = ["规模", "缺", "双路差异数", "未建模拼键", "空转族", "孤儿数", "PD", "报错"].filter((k) => !(k in j));
      if (lost.length) return { unknown: "对账输出少了「" + lost.join("、") + "」段，判据无法下" };
      // 规模守恒：把 POEMS/STORIES/RHYMES 剪短就能让多项检查一起变绿，所以条数本身要守
      const sh = j["规模"];
      const thin = Object.entries(FLOOR).filter(([k, v]) => (sh[k] ?? 0) < v).map(([k, v]) => k + " " + (sh[k] ?? 0) + "<" + v);
      if (thin.length) return { fail: "内容规模缩水（删条目不等于修好）：" + thin.join(" / ") };
      // 第六十批：这里原来要放过"演唱"那一格（r_ 一族「有意一条都不放」）。
      // 那族键已从口径里整条退出，"缺"段里不再有这么一格，缺什么都是缺——一条豁免都不留。
      const hard = Object.entries(j["缺"]).filter(([, v]) => v);
      if (hard.length) return { fail: "该有音频却缺：" + hard.map(([k, v]) => k + " " + v).join(" / ") };
      // 孤儿重新盖章。此前这行是「孤儿数不盖章：js/story.js:926 用 's_'+st.id+'_'+n 动态拼键，
      // 静态扫不到，会误报」——那句归因是错的：拼键点在 js/story.js:1104/1131/1138，探针跑的是真页面、
      // 不存在扫不到；真正的原因是探针自己没登记 s_<id>_0（64 条故事报题），于是把在用的录音
      // 报成孤儿，然后整条判据被拿去免责。藏掉一条报题文件实测门里仍是 0 缺 0 孤儿。
      if (j["孤儿数"]) return { fail: "audio/ 里有没人念的文件 " + j["孤儿数"] + " 个（跟着进 APK/Pages）：" + (j["孤儿例"] || []).slice(0, 6).join(" ") };
      if (j["双路差异数"]) return { fail: "页面真拼的键和 tools/audio-keys.mjs 的口径对不上 " + j["双路差异数"] + " 处：" + (j["双路差异例"] || []).slice(0, 4).join(" ") };
      if (j["未建模拼键"].length) return { fail: "源码里有拼音频键的写法没被口径登记：" + j["未建模拼键"].join(" ") };
      if (j["空转族"].length) return { fail: "口径登记的族在源码里已经没人拼了：" + j["空转族"].join(" ") };
      const pd = j["PD"];
      if (pd["无"] || pd["短"] || pd["零"]) return { fail: "PD 时长表覆盖不全：缺整首 " + pd["无"] + " · 比句数短 " + pd["短"] + " · 零值 " + pd["零"] + "（" + (pd["例"] || []).slice(0, 4).join(" ") + "）" };
      if (j["真叫声缺文件"]) return { fail: "CALL_FILE 点了名却没有真录音：" + j["真叫声缺文件"] + " 个" };
      if (j["叫声缺时长"]) return { fail: "CALL_FILE 有名字但 CALL_SECONDS 没配时长：" + j["叫声缺时长"] + " 个" };
      if (j["报错"].length) return { fail: "读取报错 " + j["报错"].length + " 条" };
      // 第六十批：这里原来是拿"缺.演唱"那一条走棘轮（存量 40，儿歌整曲有意不放音频）。
      // 那一格已经不在了，收成一个无条件 PASS——规模守恒（FLOOR 儿歌 40）仍在上面挡着删歌。
      return { ok: "音频对账全过（该有的一条不缺、没登记的一条不多）", extra: "孤儿 0 · 双路差异 0 · 拼键点 " + (sh["拼键点"] || 0) + " 处全覆盖 · 口径 " + (sh["口径键数"] || 0) + " 键 · PD " + sh["诗"] + " 首全覆盖 · 儿歌 " + sh["儿歌"] + " 首只有曲谱" };
    },
  },
];

function saveBase(extra) {
  const o = { ...base };
  delete o.flaky;
  if (extra && Object.keys(extra).length) o.flaky = extra;
  fs.writeFileSync(BF, JSON.stringify(o, null, 1) + "\n");
}
function ratchet(c, n, label) {
  if (!(c.id in base)) {
    return { n, label, status: "UNKNOWN", note: label + " " + n + " —— 基线里没有这一项，要放行得由人手工写 n 和 why" };
  }
  const b = base[c.id].n;
  if (n > b) return { n, label, status: "FAIL", note: label + " 现在 " + n + "，基线 " + b + "，多出 " + (n - b) + " → 本轮新增" };
  if (n < b) return { n, label, status: "PASS", note: label + " 现在 " + n + "，比基线 " + b + " 少了 " + (b - n) + "，可 --bump 收紧" };
  return { n, label, status: "KNOWN", note: label + " 存量 " + n + "，持平基线（不挡盖章，但没修掉）" };
}

const argv = process.argv.slice(2);
const bump = argv.includes("--bump");
const list = argv.includes("--list");
const badArg = argv.filter((a) => !a.startsWith("--") && !GROUPS.includes(a));
if (badArg.length) { console.log("不认识的参数：" + badArg.join(" ") + "（分组只有 " + GROUPS.join(" ") + "）"); process.exit(2); }
const pick = argv.filter((a) => GROUPS.includes(a));
const full = !pick.length || pick.length === GROUPS.length;
const todo = CHECKS.filter((c) => !pick.length || pick.includes(c.g));

if (list) {
  for (const c of todo) console.log(c.g + "  " + c.id.padEnd(14) + c.name + (c.info ? "（只统计）" : base[c.id] ? "（基线 " + base[c.id].n + "）" : "（无基线）"));
  process.exit(0);
}

const head = "项目体检 · " + new Date().toISOString().slice(0, 16).replace("T", " ") + " · " + todo.length + " 项" + (pick.length ? "（分组 " + pick.join("") + "）" : "（全组）");
console.log(head);
const results = [];
const flaky = base.flaky || {};
let dirty = false;

function verdictOf(c, r) {
  if (r.code === -2) return { status: "UNKNOWN", note: "超时（>" + Math.round((c.ms || 180000) / 1000) + "s）" };
  if (r.code !== 0) return { status: "UNKNOWN", note: "脚本自身退出码 " + r.code + "，它没跑完，不算过" };
  if (!r.text.trim()) return { status: "UNKNOWN", note: "输出为空——脚本崩了和没问题长得一样，不算过" };
  // 退出码 0 但脚本自己在页面里抛了错（_content-audit 就这样）：它打印的"没问题"不算数
  if (!c.local) {
    const threw = r.text.split("\n").find((l) => /^\s*(THROW|Uncaught|FATAL)\b|^\s*(Reference|Type|Syntax)Error:/.test(l));
    if (threw) return { status: "UNKNOWN", note: "脚本自己抛错，剩下的没查：" + threw.trim().slice(0, 90) };
  }
  const j = c.judge(r.text, c);
  let out;
  if (j.unknown) out = { status: "UNKNOWN", note: j.unknown };
  else if (j.fail) out = { status: c.info ? "INFO" : "FAIL", note: j.fail };
  else if (j.n != null) out = c.info ? { n: j.n, status: "INFO", note: j.label + " " + j.n } : ratchet(c, j.n, j.label);
  else out = { status: c.info ? "INFO" : "PASS", note: j.ok || "" };
  if (j.extra) out.note += "（" + j.extra + "）";
  return out;
}

function one(c) {
  if (!c.local) return runScript(c.file, c.args, c.ms);
  try { return { ...c.local(c), ms: 0 }; } catch (e) { return { text: String(e && e.message), code: -1, ms: 0 }; }
}

for (const c of todo) {
  const r = one(c);
  let out = verdictOf(c, r);
  if (out.status === "FAIL" && !c.info && !c.local) {
    const again = verdictOf(c, one(c));
    if (again.status !== "FAIL") {
      flaky[c.id] = (flaky[c.id] || 0) + 1;
      dirty = true;
      out = { status: flaky[c.id] >= 3 ? "FAIL" : "FLAKY", note: "首跑 FAIL、重跑变 " + again.status + "（累计 " + flaky[c.id] + "/3）｜" + out.note };
    }
  } else if (out.status === "PASS" && flaky[c.id]) { delete flaky[c.id]; dirty = true; }
  results.push({ c, out, raw: r.text, sec: (r.ms / 1000).toFixed(1) });
  console.log("  " + out.status.padEnd(8) + c.g + "  " + c.name.padEnd(24, " ") + out.note + "  [" + (r.ms / 1000).toFixed(1) + "s]");
}

const cnt = (s) => results.filter((r) => r.out.status === s).length;
const blocked = cnt("FAIL") + cnt("UNKNOWN");
const stamp = !full ? "不盖章" : blocked ? "不合格" : "合格";
console.log("\n盖章：" + stamp + " —— FAIL " + cnt("FAIL") + " · UNKNOWN " + cnt("UNKNOWN") + " · FLAKY " + cnt("FLAKY") +
  " · 存量 " + cnt("KNOWN") + " · PASS " + cnt("PASS") + " · 仅统计 " + cnt("INFO"));
if (!full) console.log("  只跑了分组 " + pick.join("") + "，缺 " + GROUPS.filter((g) => !pick.includes(g)).join("") + " 组；部分结果不能当成合格，全跑请去掉分组参数");
const cmdOf = (c) => (c.local ? "（盖章机内建扫描 edgeScan，无独立脚本）" : "node tools/" + c.file + (c.args ? " " + c.args.join(" ") : ""));
if (blocked) for (const r of results) if (r.out.status === "FAIL" || r.out.status === "UNKNOWN") console.log("  → " + r.c.name + "：" + cmdOf(r.c));

fs.writeFileSync(LOG, head + "\n" + results.map((r) => "  " + r.out.status.padEnd(8) + r.c.g + "  " + r.c.name + " " + r.out.note + " [" + r.sec + "s]").join("\n") +
  "\n\n盖章：" + stamp + "（退出码 " + (!full ? 2 : blocked ? 1 : 0) + "）" +
  results.filter((r) => r.out.status !== "PASS").map((r) => "\n\n===== " + r.c.name + " · " + cmdOf(r.c) + " 原始输出 =====\n" + r.raw).join("") + "\n");
console.log("完整日志：" + path.relative(ROOT, LOG));

if (bump) {
  const changed = [], refused = [];
  for (const r of results) {
    if (r.out.n == null) continue;
    const prev = base[r.c.id];
    if (!prev) { refused.push(r.c.id + " 基线里没有（新条目要人手写 n 和 why，脚本不代劳）"); continue; }
    if (r.out.n >= prev.n) { if (r.out.n > prev.n) refused.push(r.c.id + " 想从 " + prev.n + " 放宽到 " + r.out.n + "（放宽等于改考卷，--bump 不做这事）"); continue; }
    changed.push(r.c.id + ": " + prev.n + " → " + r.out.n);
    base[r.c.id] = { n: r.out.n, label: prev.label || r.c.name, why: prev.why && !/^TODO/.test(prev.why) ? prev.why : "TODO 写清为什么可以不修", at: new Date().toISOString().slice(0, 10) };
  }
  saveBase(flaky);
  console.log("--bump 收紧 " + (changed.length ? changed.join(" | ") : "无") + (refused.length ? "\n     拒绝 " + refused.join(" | ") : ""));
} else if (dirty) {
  saveBase(flaky);
}
process.exit(!full ? 2 : blocked ? 1 : 0);
