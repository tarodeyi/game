# 进化飞车 · 极速巡回

在原 Three.js 单人项目上扩展的离线版本。支持 8 条车道和 8、12、20 车同场，除玩家外均为电脑对手。中文操作和原有本地存档键保持不变。

打开 [离线入口](docs/index.html) 即可游玩。推荐使用竖屏和支持 WebGL 2 的浏览器。无需服务器或账号。操作、计分和存档说明见 [玩法指南](PLAY.md)。

<img src="screenshots/game.png" width="270" alt="追尾视角下的八车道竞速">
<img src="screenshots/detail.png" width="270" alt="环境事件与车道预警">

## 构建与复查

请使用 Node.js 22 或更高版本。从项目根目录运行以下命令。

```sh
npm ci
npm test
npm run build
```

构建器将字体、许可和游戏代码内联到单文件网页。所有修改从源码构建。普通测试覆盖道路几何、48 款障碍的模型边界与碰撞、随机通道和各档名次奖励。设置环境变量 `CHECK_SCENERY=1` 可以额外遍历 12 条赛道的分段加载与回收。

可选的浏览器检查需要本地 Playwright 和相应的 Chromium。如果 Playwright 已在项目外安装，可以通过 `PLAYWRIGHT_MODULE` 指向其绝对路径。测试工具不进入成品。

```sh
node checks/review-shots.mjs
node checks/offline.mjs
```

第一个脚本仅为检查在内存中注入可控比赛时钟，测试 12 站和四种竖屏尺寸。第二个脚本直接用触控和键盘操作构建出的 HTML，验证购买、刷新、比赛、结算和下一站。截图和指标位于 `.scratch/review/`。本次检查记录见 [验收说明](.scratch/review/review.md)。

## 代码位置

| 文件 | 职责 |
| --- | --- |
| src/race.js | 操作、镜头、比赛、碰撞后果、电脑决策、结算 |
| src/tour.js | 车道、主题表、障碍排布、碰撞计算、奖励 |
| src/course.js | 随机弯道、坡度、道路坐标 |
| src/art.js | 车辆、路面、分段场景和共享几何 |
| src/models.js | 主题地标及障碍物模型 |
| src/effects.js | 事件危险带、环境粒子 |
| src/garage.js | 改装、购买、积分与原版存档 |
| src/sound.js | 本地合成音乐和音效 |

原工程不包含 Loopit Starter Kit、Dock、Colyseus 或官方构建脚本。保留了原版离线入口，未接入真人联机或云存档。[原移植设计稿](guides/loopit.md) 记录旧版规则，当前玩法以本版源码和玩法指南为准。授权信息见 [NOTICE.md](NOTICE.md)。
