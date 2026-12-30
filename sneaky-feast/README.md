# 谁在偷吃？ · Sneaky Feast

下载 [index.html](index.html) 并用浏览器打开即可离线游玩。绘图、音乐和音效均内嵌，无需安装依赖。

选择 1～4 人，空位由电脑补齐。多人模式下每人按一次准备。按住偷吃，看到感叹号立即松开。每局 30 秒，三局累计得分最高者获胜。

| 玩家 | 位置 | 按键 |
|---|---|---|
| 1P 小黄 | 左下 | A 或空格 |
| 2P 小白 | 右下 | L |
| 3P 小桃 | 左上 | F |
| 4P 小蓝 | 右上 | J |

支持触屏和鼠标，R 重开本局。切换人数会清空本次比赛积分。

## 网页引用

将 [embed.html](embed.html) 全文放入允许 JavaScript 的网页正文。该示例联网读取固定版本，沙盒内无法保存跨会话最高分。更新时将链接中的提交号替换为新版提交号。

```html
<iframe id="sneaky-feast" title="谁在偷吃？" sandbox="allow-scripts" allow="autoplay" style="display:block;width:min(100%,55.55dvh);aspect-ratio:5/9;border:0;margin:auto"></iframe>
<script>
(async () => {
  const game = document.getElementById('sneaky-feast');
  game.srcdoc = '<p>游戏加载中…</p>';
  try {
    const response = await fetch('https://raw.githubusercontent.com/tarodeyi/game/7369ed13cadcaf9b0f97d2055f79b9ba160b72ef/sneaky-feast/index.html');
    if (!response.ok) throw Error(response.status);
    game.srcdoc = await response.text();
  } catch {
    game.srcdoc = '<p>加载失败，请检查网络后刷新页面。</p>';
  }
})();
</script>
```

也可以把整个 sneaky-feast 目录托管在自己的网站根目录，使用以下代码。

```html
<iframe title="谁在偷吃？" src="/sneaky-feast/index.html" style="width:min(100%,55.55dvh);aspect-ratio:5/9;border:0" allow="autoplay"></iframe>
```
