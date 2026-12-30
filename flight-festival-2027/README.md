# 飞向 2027 · 环球跨年夜

下载 index.html 后直接用浏览器打开，配乐和音效均已内嵌。

## 网页与 Loopit 引用

复制“引用源码.txt”全文到允许 HTML、JavaScript、iframe 和 fetch 的页面。embed.html 是示例，可直接下载打开。默认从本仓库 main 分支获取游戏，需要联网。沙箱内的最高分和护照可能无法跨会话保存。

自托管时，将 index.html 与网页放在同一目录，使用以下代码。

```html
<iframe src="./index.html" title="飞向 2027" allow="autoplay; fullscreen" style="width:100%;height:100dvh;border:0;display:block"></iframe>
```

## 操作

按住蓄力，松开发射。按住屏幕、鼠标或空格升高，松开下降。下滑重砸，D 冲刺，最后三秒按住蓄力撞碎锁牌。P 暂停，R 重开。

## 修改和构建

安装 Node.js 和 npm，在 src 目录运行 npm install 和 npm run build。将 dist/index.html 复制到项目根目录替换 index.html。游戏逻辑在 game.js，页面模板在 shell.html，音频位于 assets。
