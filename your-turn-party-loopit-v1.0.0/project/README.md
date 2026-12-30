# 轮到你啦！ · Your Turn Party! v1.0.0

单机竖屏 3D 派对游戏。2～8 人共用一台设备，轮流点击准备。含十款游戏、随机抽取、自由选择、五局锦标赛、冠军宝箱、末位转盘和可跳过的自定义挑战。全员平局免奖惩，锦标赛按五局总积分结算。

## Loopit 工程

把本目录作为项目根目录，保留模板入口 src/main.tsx、src/App.tsx、src/Game.tsx 和 vendor 中的本地依赖。src/party.js 导出 mount(host)，使用 Three.js 创建场景，并通过 Shadow DOM 隔离界面。src/styles.js 为游戏样式，src/Club.mp3 是首次操作后开始循环的原创背景音乐。无需另加背景音乐或联机服务。

用 pnpm 10.13.1 执行 pnpm install --frozen-lockfile。开发检查可执行 pnpm run typecheck 和 pnpm run lint。运行时构建请将环境变量 LP_RUNTIME_MODE 设为 external，再执行 node scripts/build-game.mjs。由 Loopit 宿主配置项目标识、清单与运行时参数。Game.tsx 将宿主尺寸、暂停和资源就绪状态接入游戏。卸载时会释放 WebGL、音频与输入监听。

## 离线试玩

直接用支持 WebGL 2 的浏览器打开 Your-Turn-Party.html。修改工程后，在已安装依赖的项目根目录运行 node offline.mjs 可重新生成。游戏设置和自定义挑战保存在当前浏览器，换人数或刷新将清空奖励。平台构建的 dist 需要宿主环境。

本地验证覆盖平台构建、TS 检查、ESLint 和浏览器模拟触控。尚未在 Loopit 客户端或实体手机上验收。

