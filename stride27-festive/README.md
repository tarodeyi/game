# 一脚跨年 · 全屏自适应版

直接运行 index.html 或 dist/index.html。竖屏用独立相机和全屏触控布局，横屏保留原有玩法。不要限制外层容器为 16:9，不要生成额外标题、分数栏和操作区。请允许 WebGL 2、JavaScript 和音频播放。

源码包含 adventure.js、base.tpl 和 assets。使用 Node.js 18+ 执行 node assemble.cjs 即可重新生成 dist/index.html。无需安装依赖。Loopit.html 为可选联网加载器，可能因沙盒设置而无法持久存档。

喜庆国乐版包含 30 秒原创循环音乐 assets/fest.mp3，并将它嵌入两个入口。点击开局后播放，右上角音符或 M 键切换声音。请保留原始 audio 元素和 Web Audio 支持。
