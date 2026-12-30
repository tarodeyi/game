# 这桌不能翻！ · Cake Quake! V2

四只小动物围着一张摇晃的生日桌。按住自己的角键抬桌，松开回力。蛋糕冲到桌沿时再按一次，就能把它弹回对面。支持 1–4 人同屏，空位由电脑补齐，每局 50 秒。

- [下载 Loopit 源码 ZIP](https://raw.githubusercontent.com/tarodeyi/game/main/cake-quake-v2/CakeQuake-V2-Loopit.zip)
- [查看可编辑工程与构建说明](./project/)
- [下载单文件试玩版](https://raw.githubusercontent.com/tarodeyi/game/main/cake-quake-v2/index.html) · 保存为 HTML 后用浏览器打开，按玩家角键开始并启用音乐。

## 在 Loopit 中继续开发

使用源码 ZIP 时，解压后直接以含有 package.json 的目录为工程根目录。如果从 GitHub 读取仓库，选择 main 分支下的 cake-quake-v2/project 子目录。外层的 index.html 仅用于独立试玩。

可复制以下内容给 Loopit。

```text
请读取并解压这个游戏源码包，基于原工程继续开发《这桌不能翻！》V2。
https://raw.githubusercontent.com/tarodeyi/game/main/cake-quake-v2/CakeQuake-V2-Loopit.zip

以 package.json 所在目录为根目录，保留 src/App.tsx 的 Loopit 接入、vendor 依赖、patches、锁文件和平台配置。沿用现有 3D 场景、英文界面、音乐和音效，保留 1–4 人同屏、电脑补位、六种模式、随机事件、连击反弹和复仇机制。先运行原工程，检查竖屏多点触控、首触发声、暂停恢复、结算和再开一局。遇到平台兼容问题请做最小修改，并说明修改内容。
```

如果编辑器无法下载外部 ZIP，可手动下载同一压缩包并上传，或直接提供上述工程子目录。

## 代码导航

| 文件 | 用途 |
| --- | --- |
| [src/App.tsx](project/src/App.tsx) | Loopit 接入 |
| [src/rules.ts](project/src/rules.ts) | 模式、倾斜物理、计分与事件 |
| [src/scene.ts](project/src/scene.ts) | Three.js 场景和角色 |
| [src/play.ts](project/src/play.ts) | 输入、界面、声音和对局流程 |
| [src/game.css](project/src/game.css) | 竖屏布局及界面样式 |
