# 企鹅节拍大冒险 V4

## 直接游玩

解压后直接打开根目录的 **PenguinBeat.html**，无需安装依赖或连接网络。电脑用鼠标点击、按住、拖动和快速划动。宽屏上游戏区按 9∶16 居中，两侧显示深蓝色背景。手机竖握时按可用尺寸适配。游戏不会强制更改设备的方向锁定。

若要运行本机预览，使用 Node.js 在本目录执行 `node serve.cjs`，然后访问 http://127.0.0.1:5389/ 。端口已占用时可执行 `node serve.cjs 5390`。按 Ctrl+C 停止。仅监听本机。浏览器会按来源分别保存进度，直接打开文件时的存储策略取决于浏览器设置。

直接查看第三关可打开 http://127.0.0.1:5389/?preview=3 。该试玩入口临时开放选关，成绩不写入存档。回到普通链接即可继续正常解锁。

## 怎么玩

| 提示 | 操作与效果 |
| --- | --- |
| 蓝圈 | 跟着鼓点轻点，外圈与内圈重合时最准 |
| 金色双环 | 长按蓄力，重拍松开。蓄力有效后按住不放也能自动起跳 |
| 绿色左右箭头 | 顺着箭头方向划动，带领队伍横跳 |
| 紫色向上箭头 | 上滑，队伍依次空翻 |
| 橙色向下箭头 | 下滑，让企鹅趴下穿过冰桥 |
| 冰面冲浪 | 按住左右拖动追鱼，松开后回中，每 4 条增加一只企鹅 |

连续 5 次完美增加一只企鹅。普通鱼群每组三条，集齐后增加 3 或 5 只。最多 30 只。结局分为 5 档。三关各 112 秒，另有登场及庆祝演出。第一关练习横跳，第二关开始出现翻滚、俯冲和冲浪，第三关每分钟 135 拍。第 81.33 至 88.44 秒保持极光冰道，连续 9 个蓝圈每两拍点一次，之后滑向下一个金环。若耳机声音延迟，可在暂停页调节节拍偏移。

## 流畅度

普通蓝圈在按下时起跳，方向圈等待划动，金环保留蓄力。画面在每次刷新时根据实际经过的时间前进，逐帧跟随音频时钟修正。判定使用触摸事件的时间戳。队伍增减时镜头平缓缩放。

远处冰面减少细节。镜头之外的装饰跳过绘制，只上传本帧用到的实例数据。如果 1.6 秒内超过 34% 的时间花在间隔超过 22 毫秒的慢帧上，3D 渲染分辨率会从初始值降至 84%，持续缓慢时再降至 70%。文字和按钮不受影响，刷新页面可恢复初始画质。

## 工程

- src/App.tsx、Game.tsx、main.tsx 为 Loopit 模板入口，preview.mjs 为独立 HTML 的入口。
- src/chart.mjs 包含谱面、手势判定、冲浪和计分。src/parade.mjs 管理单指输入、中文界面和本地记录。
- src/scene.mjs 实现 Three.js 角色、环境、路径、动作、舞台及镜头。src/index.css 负责竖版容器及界面布局。src/music.mjs 复用 V2 音频引擎。
- 工程使用附带的 Loopit Runtime 0.11.34 和 Three.js 0.169.0。包含代码、配置、vendor 依赖包、字体及许可、测试、锁文件与成品。node_modules 和缓存可重新安装。
- dist 是 Loopit 平台外部运行时构建产物，保留项目元数据占位。离线使用根目录的 PenguinBeat.html。未绑定线上项目。

## 开发及验证

Node 20+，pnpm 10+。使用 Windows、Node 24 验证。重新安装开发依赖需要网络。PowerShell 命令如下。

```powershell
pnpm install --no-frozen-lockfile --ignore-scripts
node checks/rules.mjs
node checks/standalone.cjs
node node_modules/typescript/bin/tsc -p tsconfig.app.json --noEmit
node node_modules/eslint/bin/eslint.js src --quiet
$env:LP_RUNTIME_MODE='external'
node scripts/build-game.mjs
```

浏览器测试使用 Playwright 和 Chrome / Edge。安装 Playwright 后运行。

- `node checks/portrait.cjs portrait PenguinBeat.html` 检查七种尺寸的离线页面。
- `node checks/offline.cjs offline PenguinBeat.html` 断网测试第一关的点击、横跳、蓄力和收集。
- 启动 `node serve.cjs` 后，另开终端运行 `node checks/play.cjs test-output http://127.0.0.1:5389/`，三关原速触摸回放约需 6 分钟。
- 启动 `node node_modules/vite/bin/vite.js --host 127.0.0.1 --port 5397 --strictPort` 后，运行 `node checks/gallery.cjs` 查看不同队伍规模及动作构图。此项使用指定的场景状态。
- `node checks/benchmark.cjs bench.json` 以 390×844 视口和 2 倍设备像素比运行第三关 30 只队伍场景，预热 2 秒后采集第 60 至 78 秒的渲染统计。
- `node checks/motion.cjs PenguinBeat.html` 在独立浏览器环境中测试第三关的按下响应与移动均匀性。可以依次传入多版 HTML 比较，临时存档不影响实际玩家。
