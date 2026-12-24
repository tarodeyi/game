# 星轨律动 · Voyage 触控版

本目录是 Loopit 单人游戏工程源码。保留了模板的运行库、构建脚本、相对资源路径、版本锁文件和预览捕获入口。无需局域网启动程序。

## 在现有 Loopit 工程里引用

1. 复制完整的 `src/voyage/` 到目标项目的 `src/voyage/`。七张 PNG、样式和模板文件都要保留。已有项目保留自己的 App、main、vendor、配置和平台标识。
2. 在游戏组件中引用模块。父容器要有确定的宽和高。以下示例适用于使用同版运行库的项目。若上层已调用 `useGameReady`，将挂载状态合并到原有条件中，避免重复上报。
   
```tsx
import { useState } from 'react'
import { useGameRuntime, useGameReady } from '@seedleap/loopit-runtime'
import { Starline } from './voyage'

export function Game() {
  const { width, height, paused } = useGameRuntime()
  const [ready, setReady] = useState(false)
  useGameReady({ ready })
  return (
    <div style={{ width, height }}>
      <Starline paused={paused} onReady={() => setReady(true)} />
    </div>
  )
}
```

3. 本组件依赖 React、Three.js 和 Vite 的 `?raw` / `?url` 导入。本工程使用 React 18.2 和 Three.js 0.169。美术素材通过相对路径导入，音乐由 Web Audio 实时合成。这里使用模板的 three-stack，不依赖额外场景插件。
4. 希望直接挂载时可从 `./voyage/engine.js` 引用 `mountVoyage`，传入独立的空容器。返回对象提供 `setPaused(boolean)` 与 `destroy()`。组件使用 Shadow DOM 隔离内部布局。宿主暂停后回到游戏需玩家主动点“继续”，避免自动播放导致漏拍。

## 直接使用整套源码

在解压目录运行，使用 Node.js 20+ 及 pnpm 10.13.1。模板里的 `vendor` 和 `patches` 需保留。

```sh
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm run lint
node scripts/preview-local.mjs
```

最后一条命令在根目录生成独立的 `Starline-Touch.html`，可用支持 WebGL 2 的浏览器打开。它与 Loopit 版使用同一个 React 游戏组件。

平台构建沿用模板的 `pnpm run build`，该脚本使用 POSIX shell。在 Windows PowerShell 中可分别执行上面的检查命令，再运行以下两行。

```powershell
$env:LP_RUNTIME_MODE = 'external'
node scripts/build-game.mjs
```

平台构建的 dist 依赖宿主注入的运行库和项目参数。不要把 dist/index.html 当作独立试玩页。模板的项目 ID 与运行库 API 信息由目标 Loopit 环境提供，源码包未绑定正式项目，也未进行线上发布。

## 游玩

- 用左、中、右三枚按钮演奏。青色点按，金色长按，粉色同时按两键。按键提前变色，等音符到线再按。
- 绿色沿按钮箭头快滑，紫色按住并跨键拖动，红色在双环重合时松手。
- 分岔时点左或右，接着按住底部滑条横移追星。曲库提供六首固定曲和可用六位编号复现的随机曲。
- 暂停、选曲、重玩均由画面按钮控制。手机支持多指，普通单鼠标无法同时操作两条轨道。
- 成绩、图鉴和编号使用当前浏览器的本地存储，不含云存档和联网排行榜。

## 修改入口

- `src/Game.tsx` 连接 Loopit 的容器、暂停和就绪状态。
- `src/voyage/Starline.tsx` 管理挂载、卸载和宿主生命周期。
- `src/voyage/pads.js` 处理多指捕获和跨键拖动，`buttons.css` 决定按钮外观。
- `src/voyage/engine.js` 内搜索 `arrange`、`extraChart`、`randomSong`、`decorate`、`controls` 可定位编曲、谱面、随机模式、场景和提示。
- `checks/touch.mjs` 是可选的 Playwright 触控回归脚本。测试环境需单独提供 Playwright 和 Edge，先生成独立试玩页，再执行 `node checks/touch.mjs`。该脚本会模拟音频时钟，测试结果不代表实体设备延迟。

