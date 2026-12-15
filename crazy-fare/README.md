# 最后一辆出租车

每天完成三趟城市载客任务。面对 12 类乘客，自选路线、回应特殊要求，争取准时抵达和更高小费。

**Three.js · WebGL 2** · 单人 · 推荐竖屏 · [操作与规则](PLAY.md)

<img src="screenshots/game.png" width="240" alt="最后一辆出租车 · 游戏画面">
<img src="screenshots/detail.png" width="240" alt="最后一辆出租车 · 操作场景">

## 直接试玩

下载并解压仓库，在现代浏览器里打开 `docs/index.html`。可单独复制这个文件离线游玩。首次操作后开启声音。需要浏览器支持 WebGL 2。

点击「出车接单」选择乘客。左手控制方向，驶入黄圈后踩住刹车半秒，停稳完成订单。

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
| [src/](src/) | taxi.js 管理界面，taxiSim.js 计算驾驶和任务，city.js 构建道路，rider.js 处理乘客，kit.js 提供渲染和声音。 |
| [src/build.mjs](src/build.mjs) | 打包运行脚本、样式和资源，生成单文件网页。 |
| [tests/verify.mjs](tests/verify.mjs) | 检查12 个出发点与 12 类乘客的组合、停车、偏好和失败结果。 |
| [.github/workflows/check.yml](.github/workflows/check.yml) | 推送和拉取请求触发测试与构建，检查网页是否与源码同步。 |

## 可选的 GitHub Pages 设置

确认发布权限后，打开仓库的 **Settings → Pages**。选择 **Deploy from a branch**，选定当前分支和 **/docs**，保存后等待 GitHub 显示站点地址。部署使用已提交的单文件网页，页面无需后端。自动检查工作流只读，不负责发布。

## 权利与依赖

字体和第三方资源的说明见 [NOTICE.md](NOTICE.md)。
