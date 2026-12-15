# 英雄降临 · 3D 怪潮突围 · 重击版

在市集里迎战八波怪潮。十名英雄各有第三击，蓄力重击可以破防，完美闪避可接反击。另有无尽和限时模式。

**Three.js · WebGL 2** · 单人 · 推荐竖屏 · [操作与规则](PLAY.md)

<img src="screenshots/game.png" width="240" alt="英雄降临 · 3D 怪潮突围 · 重击版 · 游戏画面">
<img src="screenshots/detail.png" width="240" alt="英雄降临 · 3D 怪潮突围 · 重击版 · 操作场景">

## 直接试玩

下载并解压仓库，在现代浏览器里打开 `docs/index.html`。可单独复制这个文件离线游玩。首次操作后开启声音。需要浏览器支持 WebGL 2。

拖动摇杆即可自动攻击。长按金色按钮蓄力，打空石甲怪的蓝条后接上技能。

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
| [src/](src/) | game.js 管理战斗、强化和补给台，world.js 绘制立体场景与命中特效，app.js 处理输入与存档，audio.js 合成音乐与反馈。 |
| [src/build.mjs](src/build.mjs) | 打包运行脚本、样式和资源，生成单文件网页。 |
| [tests/verify.mjs](tests/verify.mjs) | 检查十名英雄、八波闯关、限时和无尽模式、蓄力反击与四处补给。 |
| [.github/workflows/check.yml](.github/workflows/check.yml) | 推送和拉取请求触发测试与构建，检查网页是否与源码同步。 |

如需为新增文字更新字体子集，请安装 FontTools 和 Noto Sans CJK Bold，设置 `GAME_FONT` 为对应 TTC 文件路径，再运行 `npm run build -- --font`。常规构建使用随附的字体。

本项目含复仇者联盟相关角色形象或名称。公开上传、发布网页或再分发前，请确认相应使用权，或替换未获授权的素材。

## 可选的 GitHub Pages 设置

确认发布权限后，打开仓库的 **Settings → Pages**。选择 **Deploy from a branch**，选定当前分支和 **/docs**，保存后等待 GitHub 显示站点地址。部署使用已提交的单文件网页，页面无需后端。自动检查工作流只读，不负责发布。

## 权利与依赖

字体和第三方资源的说明见 [NOTICE.md](NOTICE.md)。
