# 百万首负 · 动物派对 2.1

3D 同屏派对游戏，2～4 人轮流操作，空位由电脑补齐。每人开局 100 万，最先把净资产降到零或以下的人胜出。

## 在 Loopit 中使用

1. 如果编辑器支持单文件 HTML 导入，选择根目录的 `index.html`。如果提供完整 HTML 源码输入框，可复制该文件全部内容。它包含 Three.js、样式、棋盘、动物、背景音乐和音效，无需访问外部素材地址。
2. 如果编辑器支持自定义 Web 项目 ZIP，使用整个压缩包，入口选根目录的 `index.html`。支持 Node 构建的环境可执行 `npm ci` 和 `npm run build`，输出目录为 `dist`，预览命令为 `npm run dev -- --host 0.0.0.0`。如果只接受指定官方模板，请先用该模板新建 Web 项目，再把入口替换为本项目 HTML。
3. 如果已经有 HTML 容器且允许同源 iframe，将游戏入口放到项目的 `million/index.html`，在容器中引用下面的代码。将容器设为手机卡片大小，建议先用 400 × 580 测试。

```html
<iframe title="百万首负" src="./million/index.html" allow="autoplay"
  style="display:block;width:100%;height:100%;border:0"></iframe>
```

源码下载地址应作为文件来源。GitHub 文件浏览页和以纯文本返回的 Raw 地址不能充当游戏托管页面。宿主需要允许 JavaScript、内联脚本和 data URL 资源。首次点“♫ 播放音乐”或掷骰子可启动 60 秒循环配乐。如果之前保存过静音，点“♫ 已静音”恢复。只有启动成功才显示“♫ 音乐开”。本版配乐完全由 synth.js 合成，主通道直接播放 PCM，不依赖 MP3、音频解码或网络。备用通道使用同一段合成音频在内存里生成 WAV。若已显示“音乐开”但仍无声，可在左上角菜单点击“切换音乐播放方式”，同时检查设备媒体音量与宿主静音状态。WebGL 不可用时自动切换固定全景。可在网址末尾加入 `#lite` 强制使用兼容模式。

这是独立 Web 项目，采用本地存档。未接入 Loopit 联机房间、云存档或排行榜，尚未通过 Creator 官方导入测试。

## 交给 Loopit 的编辑说明

请以我提供的 index.html 为单文件 Web 入口，保留《百万首负》中文 3D 动物派对游戏的全部逻辑和内嵌资源。将游戏适配到父容器，保留顶部宿主胶囊安全区、跟随相机、全景、触控、主动技能、道具、转盘、全场事件、声音开关和兼容模式。先运行现有源码并验证首轮，避免重写玩法或替换资源。

## 本地调试

安装 Node.js 20 或更新版本。运行随包成品只需 `node serve.cjs`，在浏览器打开 http://127.0.0.1:5173/ 。编辑后运行 `npm ci`、`npm run build` 并刷新。构建依赖版本锁定在 package-lock.json，首次安装通常需要访问 npm。

| 文件 | 用途 |
| --- | --- |
| index.html | 可直接运行的单文件游戏 |
| game.js、animals.js | 规则、界面交互、3D 场景和八只动物的建模源码 |
| page.html | 页面模板和内嵌 CSS，构建时追加游戏脚本 |
| board.webp、coords.json、pet0.webp 至 pet7.webp | 兼容模式棋盘、坐标和角色头像 |
| audio.js | 音乐启动、循环、静音和后台暂停 |
| synth.js | 原创 144 BPM 派对音乐的谱面、乐器合成及内存 WAV 输出 |
| dice.mp3、pop.mp3、coins.mp3 | 掷骰、道具和金币短音效 |
| build.cjs、serve.cjs、package*.json | 构建和本地预览 |
| Three-LICENSE.txt | Three.js 许可 |
| PLAY.md | 玩法、人数、回合和存档说明 |
