# 奇趣乐园 · 2-5 岁启蒙

给自家孩子用的离线启蒙小应用：网页内容层 + 安卓 WebView 壳。单文件、零外部依赖、零网络请求。

## 内容

- 认知小游戏：颜色、数字、形状、大小排序、影子配对、双属性找一找、听指令、喂食、拼图、找规律、记忆翻牌、比一比
- 听读学堂：31 个故事（小月龄短故事 6 页，其余 8 页）、50 首公版古诗词、22 首传统童谣
- 汉字岛：35 个象形字（图片 → 古字形 → 今字，每字一道选择测）
- 电子琴、星星小铺（主题换肤）、成就徽章、家长中心（时长限制 / 使用统计 / 屏幕方向）

四个列表（故事屋 / 诗词堂 / 儿歌园 / 汉字岛）顶上都有「随机」按钮，点一下直接随机开一个，不用一个个找。
内容按年龄分了层：2-3 岁只列简单的那一半（故事 16 / 诗 23 / 儿歌 14 / 字 15），4-5 岁全列，进阶的会标出「进阶」或小圆点；成就徽章仍按全部内容算，切换年龄不会让已拿到的徽章失效。

横屏是单独排过的一套装（首页五列、游戏区按屏高压尺寸），不是竖屏硬转过来。
每个游戏答对后都要讲一句"为什么对"（动物的习性、颜色对应什么东西、形状几个角、规律是哪一组在重复、两边各是多少），不只是夸一句就下一题。
家长中心「屏幕方向」有四个选择：固定横屏 / 固定竖屏 / 自动·默认横屏 / 自动·默认竖屏。
汉字岛的古文字全部照现代字的笔画骨架重画（日、井、米、中、目、雨一眼能看出和今字同一副架子），画不像的花、马换成了米、井、中、舟、大、小；「变一变」不再三格来回跳，而是古文字飘进最后一格，慢慢化成现在的字。
安卓包里由原生锁方向（`AndroidApp.setOrient`），浏览器里只有装了 PWA 并全屏时才生效，否则交给系统。

## 目录

- `index.html` —— 全部内容与逻辑（单文件）
- `manifest.webmanifest`、`sw.js`、`icons/` —— PWA 安装与离线缓存
- `android/` —— 极薄 WebView 壳（Kotlin，无第三方依赖），构建时自动把网页同步进 assets
- `audio/` —— 438 条朗读音频（约 7.6MB），命名规则见 `audio/README.md`；缺哪个文件就退回系统语音

## 本地试玩

- 直接用浏览器打开 `index.html`（`file://` 下可玩，但 PWA / 离线缓存不生效）
- 或起个静态服务器：`npx serve .`（需要 Node）

## 部署（PWA）

1. GitHub 仓库 Settings → Pages → Source 选 `Deploy from a branch` → `main` / `(root)` → Save
2. 手机 Chrome 打开 `https://<用户名>.github.io/qiqu-kids/`
3. 菜单 → 添加到主屏幕 / 安装应用

只有 HTTPS（或 localhost）下才会注册 Service Worker、才能离线。

## 更新内容

改完 `index.html` 后，把 `sw.js` 里的 `CACHE` 版本号递增再提交；手机上打开两次即更新到新版。

## 语音（已内置 438 条）

`audio/` 里已经放好朗读音频：故事 230 句 + 诗词 208 句 = 438 条，共 7.6MB（24kHz 单声道 mp3，24kbps）。
来源是微软 Edge 的免费网络语音（`zh-CN-XiaoyiNeural` 讲故事、`zh-CN-XiaoxiaoNeural` 读古诗，语速 -10%~-15%），
比手机自带的合成音自然得多，且不涉及版权问题——它是公开服务的输出，不是别人的录音。

- 故事每句、诗词每句：优先播 `audio/<key>.mp3`，文件不存在就自动退回系统 TTS，不会报错、也不会静默
- 儿歌：**故意不放合成音**。TTS 只会"念"歌词，孩子跟着学会把调子念歪，所以 `audio/r_*.mp3` 留空，页面只有原来的钢琴跟唱（旋律是对的）。要有人唱，只能放真人演唱的 `r_<儿歌id>.mp3`——放进来才会出现「听演唱」按钮
- 想换成家人自己的声音：按 `audio/README.md` 的文件名录同名 mp3 覆盖掉即可，代码不用改；删掉某个文件那一句就退回系统语音
- 批量重做（改文本后重新生成）：`pip install --target=_pkgs edge-tts imageio-ffmpeg`，用 `_manifest.json`（从 `STORIES/POEMS/RHYMES` 导出）
  跑 `edge-tts`，再用 bundled ffmpeg 压成 `ffmpeg -i in.mp3 -ac 1 -ar 24000 -b:a 24k out.mp3`

## 安卓 APK

不需要本机装工具链：推送到 GitHub 后，Actions 会自动跑 `.github/workflows/android.yml`，
在云端用 JDK 17 + Android SDK + Gradle 8.9 构建 debug APK，在 Actions 运行页的 Artifacts 里下载 `app-debug.apk`。

首次运行会生成一个固定签名文件（Artifact `keystore-save-once` 里的 base64），
把它存成仓库 Secret `QIKI_KEYSTORE_BASE64`，之后每次构建签名一致，新 APK 可以直接覆盖安装、存档不丢。
签名口令是写死的 `qiqu1234`，仅自用调试用。

从 Actions 下载的成品包统一放本地 `apk/` 目录（已在 `.gitignore` 里排除，只有目录本身入库）。

本机若要用 Android Studio 构建：`cd android && gradle assembleDebug`（仓库未含 wrapper jar）。

## 说明

- 仅供自用，不上架。
- 故事与儿歌为原创或公版童谣，诗词为公版唐诗；`audio/` 是网络语音的合成结果，不含他人录好的成品录音。
- 语音优先播 `audio/` 里的 mp3，缺失时才依赖手机系统的中文 TTS（文字转语音）引擎。