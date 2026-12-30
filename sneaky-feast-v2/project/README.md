# Sneaky Feast V2 · 谁在偷吃？

1–4 人同屏的竖屏派对游戏。Three.js、React、TypeScript 和 Vite。场景由几何体生成，使用本地字体和即时合成音效。电脑补位，标准杯赛三局，每局 40 秒。

## 工程入口

本目录是 Loopit 单机工程根目录。导入时保留 package.json、pnpm-lock.yaml、vendor、patches、public 和 src 的相对位置。宿主入口是 src/main.tsx 和 src/App.tsx，src/Game.tsx 连接运行时与游戏逻辑。平台项目标识由宿主构建时注入。项目中的 index.html 是 Vite 源入口，浏览器独立版本请使用上级游戏目录的 index.html。

## 玩法与修改

- 按住进食，松手并缩颈才入账。双击推盘。红灯时保持不动。四个座位使用 A、S、K、L 键，空格也可控制一号位。支持多点触摸。
- 点 1P 可切换人数、三局杯赛或快速单局，以及 Classic、Bluff、Chaos 桌规。杯赛按名次和任务加分，落后真人从两张卡中选择下一局规则。
- src/rules.ts 负责计时、得分、奶奶检查及电脑行为。src/cup.ts 管理任务、规则卡、排名和本地印章。src/scene.ts 绘制三维场景，src/play.ts 和 src/ui.css 负责操作及界面，src/sfx.ts 生成短音效。
- 游戏使用 WebGL 2。若浏览器禁止本地存储，收集进度仅保留在当前会话中。未接入网络房间或全局存档。

## 复查

建议 Node.js 24 和 pnpm 10.13.1。安装依赖需要可访问 npm 注册表。不要替换已锁定的本地依赖与补丁。

```sh
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm run build
node --test checks/rules.test.mjs checks/cup.test.mjs
node checks/offline.mjs SneakyFeast.html
```

独立版使用 checks/offline.ts 调用相同的游戏逻辑。可选的浏览器检查需要另行安装 Playwright 与 Chromium，运行 node checks/cup-browser.mjs SneakyFeast.html 和 node checks/review-shots.mjs SneakyFeast.html。测试使用 #review 读取状态。浏览器测试不能替代 Creator 导入和真机测试。
