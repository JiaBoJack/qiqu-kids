# 儿歌曲谱证据库

第四十六批（2026-12-13）建。此前 `data/melody-sources.json` 里 `files[]` 记的那些原始谱面
只活在开发机的 `/tmp` 目录里，**仓库里 0 字节**——CI 和任何人都复核不了，账本等于自说自话。
这个目录把那批证据随仓库走。

判据在 `tools/_melody-check.mjs`：M14（v1 档整首不许零出处）、M15（同源转载只算一个谱站），
两条各配一颗牙齿 F8 / F9。目录里的文件数由 M15 的基线 `BASE.evidence = 72` 守着，只增不减。

## 目录

| 路径 | 内容 | 读数 |
|---|---|---|
| `scores/` | 账本 `files[]` 引用的原始谱面文本（含 `source=<站点>-<条目号>` 与 `% 出处 <URL>` 头） | 73 份 · 56,418 字节 |
| `midi/` | 公有领域原曲 MIDI（勃拉姆斯《Wiegenlied》Op.49 No.4） | 1 份 · 3,048 字节 |
| `session-b/` | 另一个会话回传的谱证包（文本部分）：逐首结论 JSON、24 个页面正文、report、MANIFEST、图片 sha256 清单、抓取脚本 | 36 份 · 157,198 字节 |

对账（本机现算，2026-12-13）：账本 40 首 435 句，`files[]` 里出现的谱文件名去重 **73 个**，
`scores/` 里 **73 份**——**引用而库里没有的 0 个，库里躺着没人引用的 0 个**。
站点命中总次数 **377**：jianpujia 211 · qupu123 114 · fysongs 20 · jp114 20 · cnblogs-arduino 4 · commons-midi 8。

`scores/` 里三份是这一批新加的、不属于 jianpu-db 语料：
- `blog-cnblogs-imgss-16414024.txt`：博客园 arduino 蜂鸣器实例，2026-12-13 本机 HTTP 200 取回，作者代码逐字抄在文件里；
- `midi-brahms-op49-no4.txt`：下面那份 MIDI 的换算记录（唱名串 + 八句命中表）；
- 其余 71 份来自 `Francium-223/jianpu-db`，`status=ocr`，是各谱站的 OCR 转写。

## 图片为什么不入库

`session-b` 那边一共 25 张谱面截图（6.4MB）。APK 要把 `data/` 整份打进 assets，
为几张截图给家长多塞 6MB 不值，所以**只记 sha256 不存原图**：`session-b/IMAGES-NOT-IN-REPO.sha256.csv`
（`sha256,字节数,原路径` 25 行，2026-12-13 本机 `sha256sum` 现算）。
哪天要复核图，按 sha256 找回原文件比对即可；对不上就是被换过。

## M15 是从两首歌逼出来的（读这两段再改账本）

1. **同一份稿子换个站再发一遍，站名就变成两个了。** 账本原来记《一二三四五》8 句都能在
   fysongs 与 jp114 命中、《蜗牛与黄鹂鸟》10 句都能在 qupu123 与 jianpujia 命中。
   把两边谱面逐行比（去空白后 ≥12 字符且含数字的整行完全相同）：
   《一二三四五》fysongs↔jp114 有 **1 条 83 字符逐字符相同**的谱行
   （`s3s56s6s5s3s1'6s5s3s5s6q1's1's1'q2'q3'q0s5s6s1's6q1'q55q1'q6q5s3s2q15---q66q5'.q1q2`），
   《蜗牛与黄鹂鸟》qupu123↔jianpujia 有 **3 条**（两条 76 字符、一条 20 字符）。
   两个互不隶属的站做 OCR，手误都不会撞出一模一样的 83 个字符——**同一上游制谱稿**。
   这两首已按新口径降 `v2 → v1`，并在账本里各写一条 `sameOrigin`。
2. **同一个扫描图重压缩一次，sha256 就变了，纯哈希查不出来。** session-b 交来的《六只小鸭子》两张图
   （`yazi_cn.jpg` 与 `yazi_jp114.jpg`）字节不同，但尺寸同为 622×639，逐像素 RMSE **8.33**，
   采样点只有 **0.38%** 差值 >32——是同一张谱面截图的两次压缩。它自己那包里 jp114 两页的 4 张图
   更是**逐字节相同**（交集 4 张）。所以查转载不能只算 sha256，得「尺寸 + 水印 + 感知哈希」；
   文本侧先用「整行相同」这条够用的尺子。

## 复核时的坑（2026-12-13 本机实测，别再照旧账去撞）

| 站点 | 现象 | 结论 |
|---|---|---|
| `qupu123.com` | 沙箱与 session-b **两边都 DNS 解不开** | 账本 114 句目前谁都复核不了，只能靠入库的 OCR 文本 |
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
