# Sneaky Feast · 谁在偷吃？

<img src="./cover.jpg" width="260" alt="Sneaky Feast 封面">

一部手机、四只小动物、一盘烤鸡。按住偷吃，松手缩回脖子，双击把盘子推给邻座。奶奶转身前别忘了把抢来的食物咽下去。可选 40 秒快速对局或三局杯赛，支持 1–4 位玩家，空位由电脑补齐。

## V2.1 音乐版

按住进食键开局，背景音乐《Kitchen Capers》随即响起。奶奶准备回头时音乐会自动降低，方便听清预警。右上角喇叭可同时静音音乐和音效。暂停后可按对局进度续播。

## 文件入口

|需要的内容|文件|
|---|---|
|完整可编辑工程|[Loopit 源码 ZIP](https://raw.githubusercontent.com/tarodeyi/game/main/sneaky-feast-v2/SneakyFeast-V2-Loopit.zip)|
|在线浏览源码|[工程目录](./project) 和 [构建说明](./project/README.md)|
|独立 HTML 源码|[index.html](https://raw.githubusercontent.com/tarodeyi/game/main/sneaky-feast-v2/index.html)|
|原创配乐（ZIP 内含，独立版已内嵌）|[Kitchen-Capers.mp3](./project/src/music/Kitchen-Capers.mp3)|
|竖版封面|[cover.jpg](./cover.jpg)|

在支持 ZIP 导入的环境中使用源码包，解压后 package.json 位于根层。按仓库路径读取时，以 sneaky-feast-v2/project 作为工程目录。若只能接收 HTML 文本，可使用同级的独立 index.html。GitHub Raw 提供文件内容，直接打开可能显示源码。下载后在支持 WebGL 2 的浏览器中打开即可试玩。

## 继续开发

请保留四座同屏、多点触控、松手后计分、随机菜单、三局杯赛、八张规则卡与印章收集。不要用本仓库根目录的其他小游戏替代本项目。封面在工程外单独提供。
