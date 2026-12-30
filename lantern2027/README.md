# 醒狮追岁

竖屏单人 3D 追逐游戏。在 45 秒内抓住 2026 五次，每五关迎战年兽。集齐青菜或连续抓捕可触发金狮觉醒，过关后醒狮登鼓贺岁。

![新春庙会](./preview.png)

## 导入 Loopit

- **从 GitHub 导入**。复制 [Loopit.txt](./Loopit.txt) 的内容到能读取仓库的创作助手。项目目录为 `lantern2027`，仓库根目录是另一个游戏。
- **复制 HTML 引用**。将 [embed.html](https://raw.githubusercontent.com/tarodeyi/game/main/lantern2027/embed.html) 全文粘贴到支持 JavaScript、iframe、srcdoc 和网络请求的 HTML 编辑区。它从 GitHub 下载[固定版本](https://raw.githubusercontent.com/tarodeyi/game/cbdfa1ebe94c6ad9257213a96ea2d06c7859277d/lantern2027/index.html)，约 9.5 MB。Raw 链接用于读取源码，直接访问时可能显示纯文本。嵌入模式运行在隔离的 iframe 中，重新加载后红包与皮肤可能无法保留。
- **离线工程**。下载 [Lantern2027-Loopit.zip](https://raw.githubusercontent.com/tarodeyi/game/main/lantern2027/Lantern2027-Loopit.zip)，在支持项目导入的编辑器中解压并导入。使用 Node.js 18 或更高版本，构建命令为 `node build-loopit.cjs`，发布目录为 `dist`，入口为 `dist/index.html`。不需要安装依赖。包内有预先构建的入口。
- **仅支持单文件时**。下载 [index.html](https://raw.githubusercontent.com/tarodeyi/game/main/lantern2027/index.html)，在浏览器中打开或将完整内容导入。此文件内嵌 Three.js、音乐和音效，不需要网络。

## 操作与运行条件

左侧拖动移动，右侧划动转镜头，点击扑击。桌面可用 WASD 或方向键移动，Q/E 或鼠标右键拖动转镜头，滚轮缩放，空格扑击，R 重试。点击狮装可以换装。

运行环境需支持 WebGL 2、内联脚本、Canvas 与 data URI 音频。第一次操作后播放音乐。独立运行时使用浏览器本地存储，不连接云存档或多人服务器。

## 源码

`src/base.html` 包含追逐规则、关卡、输入和主循环。`src/lion.js` 负责醒狮建模，`src/town.js` 搭建街景，`src/view.js` 控制镜头，`src/show.js` 负责随机事件和贺岁表演，`src/style.css` 负责界面。修改这些文件后重新构建。在线引用指向固定版本，发布新版本时需同步调整 embed.html 的地址。

Three.js r169 的 MIT 许可见 [THREE-LICENSE.txt](./THREE-LICENSE.txt)。鼓乐与鞭炮声保存在 drums.wav 和 pop.wav。
