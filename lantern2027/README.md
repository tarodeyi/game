# 醒狮追岁 1.1.0

竖屏单人 3D 追逐游戏。45 秒抓住 2026 五次，每五关挑战年兽。过关后醒狮登鼓贺岁。

![新春庙会](./preview.png)

## 首选完整包

下载 [Lantern2027-Loopit.zip](https://raw.githubusercontent.com/tarodeyi/game/main/lantern2027/Lantern2027-Loopit.zip)，完整解压后打开 index.html 即可离线游玩。所有运行资源均在包内。首次点击顶部“开声音”可以试听锣鼓，也可以直接操作醒狮启动音乐。按钮显示“静音”时点击可关闭声音；出现“点此开声”时再点击一次。若仍无声，请确认设备媒体音量、标签页或宿主预览器的静音设置。

### 给 Loopit 导入

1. 支持导入工程时，将包含 package.json 的目录设为项目根目录。Node.js 18 及以上运行 `node build-loopit.cjs`，发布目录为 `dist`，入口 `dist/index.html`。无须安装依赖，包内已预构建。若支持 GitHub 导入，可复制 [Loopit.txt](./Loopit.txt) 的导入说明。
2. 仅接受单文件时，直接使用 [index.html](./index.html) 或压缩包中的同名文件。它内嵌了两段 WAV 和 Three.js。浏览器需支持 WebGL 2，并允许内联脚本及用户操作后播放音频。
3. 支持 HTML、JavaScript、外网请求和 iframe 时，可复制 [embed.html](https://raw.githubusercontent.com/tarodeyi/game/main/lantern2027/embed.html) 的全部内容。该代码读取 GitHub 上固定版本的完整游戏，约 9.5 MB。嵌入窗口不能使用本地存储时，红包和皮肤仅在本次会话保留。禁止外网或 iframe 的环境请用完整包。

## 资源位置

| 文件 | 内容 |
| --- | --- |
| drums.wav | 30 秒舞狮锣鼓，48 kHz 双声道 PCM，游戏内循环 |
| pop.wav | 1.8 秒鞭炮声，踩中鞭炮或贺岁时触发 |
| src/audio.js | Web Audio、媒体元素备用播放和触摸解锁 |
| src/lion.js | 程序化醒狮、眼睛和绒毛、披风、动作 |
| src/town.js、src/view.js | 四个场景、镜头、装饰及运行时生成的贴图 |
| src/base.html、src/show.js、src/style.css | 玩法、界面、随机事件与贺岁演出 |
| three.js、THREE-LICENSE.txt | Three.js r169 及其 MIT 许可 |
| preview.png、screenshots/ | 首屏、追逐和结算实机截图 |

狮子模型和场景由代码创建，无需单独加载 GLB 或贴图。扑击、拾取等短促提示音由游戏代码合成。更新资源后请重新构建，替换在线引用时也要更新 embed.html 指向的版本。

左侧拖动或 WASD 移动，右侧滑动或 Q/E 转动镜头，点击扑击或按空格，R 重试。
