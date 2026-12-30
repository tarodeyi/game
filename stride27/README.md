# 一脚跨年 · 八大世界

解压后双击 dist/index.html 即可离线游玩。三个操作键为空格蓄力与补跨、方向下键闪避、R 随机重开。双人模式按 A 和 L 接力。触屏支持点按、长按和下滑。

## 源码与构建

使用 Node.js 18 或更高版本，在本目录执行 node assemble.cjs，也可运行 npm run build。无需联网或额外安装依赖。

- adventure.js 为游戏逻辑和关卡，base.tpl 为基础模型及页面模板
- assemble.cjs 组装 game.tpl，build.cjs 嵌入 assets 内的 Three.js 和原创配乐
- dist/index.html 是最终入口
- history 保留打包时 games/stride27 的全部文件，包括旧版本、开发期脚本和测试截图。历史脚本依赖原开发环境，不参与正式构建。

## Loopit

优先导入完整 ZIP，使用 dist/index.html。若编辑器支持 HTML、脚本、iframe 和联网，可粘贴 Loopit.html 全文。引用方式从 GitHub 获取完整页面，竖屏自动旋转。沙盒可能限制本地存档。两种入口都需要 WebGL 2。
