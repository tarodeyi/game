# 末日拉力 · 移动堡垒

驾驶卡车与三名电脑对手竞速。四处岔路各有取舍，绕路救人、搜集物资或抢先冲进基地。

**Canvas 2D** · 单人 · 推荐竖屏 · [操作与规则](PLAY.md)

<img src="screenshots/game.png" width="240" alt="末日拉力 · 移动堡垒 · 游戏画面">
<img src="screenshots/detail.png" width="240" alt="末日拉力 · 移动堡垒 · 操作场景">

## 直接试玩

下载并解压仓库，在现代浏览器里打开 `docs/index.html`。可单独复制这个文件离线游玩。首次操作后开启声音。

先选锈港封锁区。左手打方向，在第一个岔路左转进入救援土路，接到队员后切回主路。

## 从源码构建

使用 Node.js 22 或更新版本，推荐 Node.js 24。在包含 `package.json` 的仓库根目录执行以下命令。

```sh
npm ci
npm test
npm run build
```

首次安装依赖可能需要联网。修改 `src/` 后重新构建，将生成的 `docs/index.html` 与源码一起提交。请在 `src/` 中修改游戏，手动编辑成品会在下次构建时被覆盖。

| 位置 | 内容 |
| --- | --- |
| [src/](src/) | layout.html 提供绘图工具，road.js 管理路线和对手，paint.js 与 poster.js 绘图，play.js 处理输入与存档。 |
| [src/build.mjs](src/build.mjs) | 打包运行脚本、样式和资源，生成单文件网页。 |
| [tests/verify.mjs](tests/verify.mjs) | 检查三张地图、四个岔口、队员与物资数量以及固定路线的复现。 |
| [.github/workflows/check.yml](.github/workflows/check.yml) | 推送和拉取请求触发测试与构建，检查网页是否与源码同步。 |

原版 Python 拼装脚本已改为等效的 Node.js 脚本。构建只依赖 Node.js 内置模块。

## 可选的 GitHub Pages 设置

确认发布权限后，打开仓库的 **Settings → Pages**。选择 **Deploy from a branch**，选定当前分支和 **/docs**，保存后等待 GitHub 显示站点地址。部署使用已提交的单文件网页，页面无需后端。自动检查工作流只读，不负责发布。

## 权利与依赖

字体和第三方资源的说明见 [NOTICE.md](NOTICE.md)。
