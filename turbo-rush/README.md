# 进化飞车 · 飞跃弯道

六车同场争夺 2300 米赛道冠军。利用腾空换道、入弯漂移和氮气冲刺甩开对手，赛后用积分改装赛车。

**Three.js · WebGL 2** · 单人 · 推荐竖屏 · [操作与规则](PLAY.md)

<img src="screenshots/game.png" width="240" alt="进化飞车 · 飞跃弯道 · 游戏画面">
<img src="screenshots/detail.png" width="240" alt="进化飞车 · 飞跃弯道 · 操作场景">

## 直接试玩

下载并解压仓库，在现代浏览器里打开 `docs/index.html`。可单独复制这个文件离线游玩。首次操作后开启声音。需要浏览器支持 WebGL 2。

点按左右方向键换道。靠近跳台后起跳，在空中调整车道，落地接漂移。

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
| [src/](src/) | race.js 管理比赛与镜头，course.js 生成路线，art.js 构造场景，garage.js 管理商店，sound.js 合成声音。 |
| [src/build.mjs](src/build.mjs) | 打包运行脚本、样式和资源，生成单文件网页。 |
| [tests/verify.mjs](tests/verify.mjs) | 检查20 条生成赛道的长度、坡度、连续性和终点方向。 |
| [.github/workflows/check.yml](.github/workflows/check.yml) | 推送和拉取请求触发测试与构建，检查网页是否与源码同步。 |

另附 [Loopit 移植设计稿](guides/loopit.md)。

## 可选的 GitHub Pages 设置

确认发布权限后，打开仓库的 **Settings → Pages**。选择 **Deploy from a branch**，选定当前分支和 **/docs**，保存后等待 GitHub 显示站点地址。部署使用已提交的单文件网页，页面无需后端。自动检查工作流只读，不负责发布。

## 权利与依赖

字体和第三方资源的说明见 [NOTICE.md](NOTICE.md)。
