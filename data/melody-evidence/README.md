# 儿歌曲谱证据库

第四十六批（2026-12-13）建。此前 `data/melody-sources.json` 里 `files[]` 记的那些原始谱面
只活在开发机的 `/tmp` 目录里，**仓库里 0 字节**——CI 和任何人都复核不了，账本等于自说自话。
这个目录把那批证据随仓库走。

判据在 `tools/_melody-check.mjs`：M14（v1 档整首不许零出处）、M15（同源转载只算一个谱站）、
M17（档位与站点级同源表双向对齐）、M18（账本站名必须能在该站入库谱面里逐音找到）、
M19（v1 档逐句出处覆盖率 ≥90%）、**M20（本文件里每条自报读数必须与磁盘、账本、构建脚本现算逐字相等）**；
各配牙齿 F8 / F9 / F11 / F12 / F13 / **F14**。目录里的证据份数由 M15 的基线 `BASE.evidence = 74` 守着，只增不减。

## 目录

下列「份数 · 字节」是 2026-12-13 用 `node` 逐文件 `fs.statSync` 现算的（字节＝各文件 apparent size 之和，
不含目录 inode 本身），**M20 每次跑门都会重算一遍并跟这张表逐字比**——表里错一个数字，第三十四道门当场红。

| 路径 | 内容 | 读数 |
|---|---|---|
| `scores/` | 账本 `files[]` 引用的原始谱面文本（头部一行 `% 出处 <URL>` 标明站点） | 75 份 · 62,515 字节 |
| `midi/` | 公有领域原曲 MIDI 原件：勃拉姆斯《Wiegenlied》Op.49 No.4、《Frère Jacques》、《Twinkle Twinkle in unison》 | 3 份 · 6,196 字节 |
| `session-b/` | 另一个会话回传的谱证包（文本部分）：逐首结论 JSON、24 个页面正文、report、MANIFEST、图片 sha256 清单、抓取脚本 | 36 份 · 157,198 字节 |
| **合计（不含本 README）** | 上面三档之外另有 `README.md` 自己（本文件，不计入合计——计入就成了自己引用自己的字节数，改一个字就对不上） | **114 个文件 · 225,909 字节** |

对账（本机现算，2026-12-13，同一把尺子由 M20 复核）：账本 40 首 435 句，`files[]` 里出现的谱文件名去重 **75 个**，
`scores/` 里 **75 份**——**引用而库里没有的 0 个，库里躺着没人引用的 0 个**。
站点命中总次数 **392**：jianpujia 212 · qupu123 113 · commons-midi 22 · fysongs 21 · jp114 20 · cnblogs-arduino 4。

**双向对账的口径范围要说死**：上面那两个 0 只在 `scores/` 内成立，因为 M15/M18 解析谱面时就以 `scores/` 为准。
`midi/` 那 3 份 `.mid` 原件与 `session-b/` 的 36 份是**支撑材料**，本来就不该出现在 `files[]` 里
（账本引的是 `scores/midi-*.txt` 那几份换算记录），把它们算成「没人引用」是口径用错，不是账实不符。

`scores/` 里 **4 份**不属于那四个谱站的 OCR 语料，其余 **71 份**来自 `Francium-223/jianpu-db`（`status=ocr`，各谱站 OCR 转写）：
- `blog-cnblogs-imgss-16414024.txt`（1,341 字节）：博客园 arduino 蜂鸣器实例，2026-12-13 本机 HTTP 200 取回，作者代码逐字抄在文件里；
- `midi-brahms-op49-no4.txt`（1,912 字节）：`midi/brahms-op49-no4-commons.mid` 的换算记录（逐轨唱名 + 八句命中表）；
- `midi-twinkle-unison.txt`（3,539 字节）：`midi/twinkle-in-unison-commons.mid` 的换算记录（第四十七批 R3 新增，含**四个被否掉的候选**）；
- `midi-frere-jacques.txt`（2,558 字节）：`midi/frere-jacques-commons.mid` 的换算记录（同上）。

## 这些文件进不进 APK（`android/app/build.gradle.kts` 当场解析，不是抄来的）

`syncWebApp` 的白名单：`index.html`、`manifest.webmanifest`、`sw.js`、`css`、`js`、`icons`、`audio` —— **`data/` 不在其中**，
所以本目录连同 `data/melody-sources.json` **一个字节都不进包**；孩子和家长在 APK 里看得见的只有
`js/rhyme.js` 里抄写的档位说明那一行，账本本身是开发期与 CI 的复核材料。
（这一段是第四十七批 R5 补的：此前本文件写着「APK 要把 `data/` 整份打进 assets」，那是假话——
白名单里没有 `data`，主 `README.md` 的 `android/` 那一行也从来没列它。M20 现在会去解析 gradle 再比这句话。）

## 图片为什么不入库

`session-b` 那边交来的谱面截图**只记清单不存原图**：`session-b/IMAGES-NOT-IN-REPO.sha256.csv`
（每行 `sha256,字节数,原路径`，无表头），2026-12-13 本机 `sha256sum` 现算。现算读数：**25 行**，
但**去重 sha256 只有 20 张**——有 5 对是同一张图挂在两个不同路径下（`hudie_0.png` ↔ `hudie_631308_1.png`、
`ylz_1180874_*` ↔ `ylz_639381_*` 四对）；逐行字节合计 **6,560,003**，去重后 **5,607,065** 字节（5.35 MiB）。
所以「25 张 6.4MB」这个旧说法两头都不准，别照它估体积。
哪天要复核图，按 sha256 找回原文件比对即可；对不上就是被换过。
真正的理由也跟上文一致：**包里没有 `data/`**，不存原图是为仓库体积与 CI checkout，不是为 APK 减肥。

## M15 是从两首歌逼出来的（读这两段再改账本）

1. **同一份稿子换个站再发一遍，站名就变成两个了。** 账本原来记《一二三四五》8 句都能在
   fysongs 与 jp114 命中、《蜗牛与黄鹂鸟》10 句都能在 qupu123 与 jianpujia 命中。
   把两边谱面逐行比（去空白后 ≥12 字符且含数字的整行完全相同）：
   《一二三四五》fysongs↔jp114 有 **1 条 83 字符逐字符相同**的谱行
   （`s3s56s6s5s3s1'6s5s3s5s6q1's1's1'q2'q3'q0s5s6s1's6q1'q55q1'q6q5s3s2q15---q66q5'.q1q2`），
   《蜗牛与黄鹂鸟》qupu123↔jianpujia 有 **3 条**（两条 76 字符、一条 20 字符）。
   两个互不隶属的站做 OCR，手误都不会撞出一模一样的 83 个字符——**同一上游制谱稿**。
   这两首已按新口径降 `v2 → v1`，并在账本里各写一条 `sameOrigin`。
   第四十七批 R2 把这件事从「逐句赌运气」升级成**站点级**同源表（见账本顶层 `_sameOriginSites`），
   因为转载抄的是同一份稿子，可每首歌各自被 OCR 出的噪声不同——同一对站在某一句上照样一个相同行都对不上。
2. **同一个扫描图重压缩一次，sha256 就变了，纯哈希查不出来。** session-b 交来的《六只小鸭子》两张图
   （`yazi_cn.jpg` 与 `yazi_jp114.jpg`）字节不同，但尺寸同为 622×639，逐像素 RMSE **8.33**，
   采样点只有 **0.38%** 差值 >32——是同一张谱面截图的两次压缩。它自己那包里 jp114 两页的 4 张图
   更是**逐字节相同**（交集 4 张）。所以查转载不能只算 sha256，得「尺寸 + 水印 + 感知哈希」；
   文本侧先用「整行相同」这条够用的尺子。

## 复核时的坑（2026-12-13 本机实测，别再照旧账去撞）

| 站点 | 现象 | 结论 |
|---|---|---|
| `qupu123.com` | 沙箱与 session-b **两边都 DNS 解不开** | 账本 113 句目前谁都复核不了，只能靠入库的 OCR 文本 |
| `jianpujia.com` | 站点 200，但搜索接口返回 1.3KB 空页 | 只能按已知条目 id 直取 |
| `jianpu.cn` / `123qupu.com` | 只通 http | https 直取会失败 |
| `gepuwang.net` | 自签证书 | 需关校验，且不作独立依据 |
| `blog.csdn.net` | HTTP **521**，站内检索定位不到作者号 `weixin_30338481` 名下这篇文章 | 《生日快乐》那处引用已撤下（账本 note 写明） |
| `moodle.tcavs.tc.edu.tw` | 两边都超时 | 已禁用作依据，摘要里的数字串不算证据 |
| `kuku.baidu.com` | 对 AI 问答做的 SEO 页，连《两只老虎》尾句都写错 | 已禁用作依据 |
| `jingyan.baidu.com` | 同上类 | 已禁用作依据 |
| `.eop` 二进制 / 整段-全路径 DP 锚定 | 会把伴奏与前奏算进旋律，给出「小星星→1535153」这类假阳性 | 已禁用作依据，只有逐句在单物理行内找证据那一版可信 |

## 《睡吧宝贝》的出处（M14 那条）

账本里它八句的 `sites` 都指向 `commons-midi`，谱文件写 `midi-brahms-op49-no4.txt#16`。
原始文件 `midi/brahms-op49-no4-commons.mid`：3,048 字节 ·
sha256 `c6419d7d354642f0c94e605c599640fd01ddeb775d5c15345d41ee0f18bcafdc` ·
sha1 `59340beef0af6e5eabba9e11ac91fa5fff20fce4`——与 Wikimedia Commons `imageinfo` API
自报的 sha1 **同值**，来源页 `File:Guten Abend, gut Nacht (Wiegenlied).mid`（pageid 95676787，
5 tracks · 384 tpqn · duration 62.98828125s）。track1 主旋律 51 个音、音域 MIDI 62..74，
整体移调 −2 半音落在 C 大调，折成首调唱名串后账本八句 **8/8 全部作为连续子串命中**。
谱站简谱仍只有 1 站或 0 站，所以它是 v1，不是 v2。

## 《两只老虎》《小星星》的第二上游（第四十七批 R3，M18 那条）

同一套 Commons 口径又取回两份**公有领域原曲 MIDI**，两份的本机 `sha1sum` 与 Commons `imageinfo` 自报值逐字相同：
- `midi/twinkle-in-unison-commons.mid`：1,208 字节 · sha1 `d2cbe2d01ec3bfb90a3cdf9bd4ed4bb85acbc4b1` ·
  sha256 `f434714d2a41668974dc7a3ad9e0e838325b9db0a5b7a55a76d5de8b2d06d06c` · `File:Twinkle_Twinkle_in_unison.mid`；
- `midi/frere-jacques-commons.mid`：1,940 字节 · sha1 `82c66c0eb730a47943a6803f5e887b7620a6c208` ·
  sha256 `964715dc4b5cfb963f1e1b6ee7a6d2f4dcaf83f7c7a5eb0e1ffa1e2c4f5f1d76` · `File:Frère_Jacques.mid`。

两首分别 8/8、6/6 句**逐音连续命中**（无需移调、无容差），因此 `tigers`/`stars` 抬回 `v2`；
`shishang`/`chongerfei` 仍在版权期内，找不到公有领域原曲，也没有第二家独立制谱，**留在 v1**。
被否掉的候选也记在换算记录里（avdm `do=D` 仅 4/6、1896 谱集 0/6、KV265 6,490 音挤一轨、
`Frère Jacques (pg)` `do=F` 6/8）——**没有一处是靠「看起来像」过关的**。
