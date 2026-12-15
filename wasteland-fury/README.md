# 末日狂途 · 破门远征

单人重卡远征。四章十二段路程，每段最后 750 米进入移动战斗，击败守门怪后在安全区升级。

**Three.js · WebGL 2** · 单人 · 推荐竖屏 · [操作与规则](PLAY.md)

<img src="screenshots/game.png" width="240" alt="末日狂途 · 破门远征 · 游戏画面">
<img src="screenshots/detail.png" width="240" alt="末日狂途 · 破门远征 · 操作场景">

## 直接试玩

下载并解压仓库，在现代浏览器里打开 `docs/index.html`。可单独复制这个文件离线游玩。首次操作后开启声音。需要浏览器支持 WebGL 2。

直路上收集黄箱。最后 750 米保留物资，等守门怪蓄力时先用霜锁打断，再衔接攻击。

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
| [src/](src/) | main.js 管理镜头和输入，run.js 处理比赛，course.js 构建路面，art.js 与 beasts.js 绘制场景和怪物，audio.js 播放四区音乐。 |
| [src/build.mjs](src/build.mjs) | 打包运行脚本、样式和资源，生成单文件网页。 |
| [tests/verify.mjs](tests/verify.mjs) | 检查四章首领、资源、连招、升级、超时和耐久。 |
| [.github/workflows/check.yml](.github/workflows/check.yml) | 推送和拉取请求触发测试与构建，检查网页是否与源码同步。 |

四首 MP3 已包含在源码内。如需重新生成，安装 NumPy、SciPy 和 FFmpeg 后执行 `python3 tools/score.py`。该命令会覆盖 `src/0.mp3` 至 `src/3.mp3`，并在仓库根目录生成试听文件 `preview.mp3`。

## 可选的 GitHub Pages 设置

确认发布权限后，打开仓库的 **Settings → Pages**。选择 **Deploy from a branch**，选定当前分支和 **/docs**，保存后等待 GitHub 显示站点地址。部署使用已提交的单文件网页，页面无需后端。自动检查工作流只读，不负责发布。

## 权利与依赖

字体和第三方资源的说明见 [NOTICE.md](NOTICE.md)。
