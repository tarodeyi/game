# Timber, Santa! · 我的圣诞树长歪了 v0.3.1

[完整源码 ZIP](./Timber-Santa-Loopit-v0.3.1.zip) · [工程目录](./project/) · [单文件入口](./index.html) · [独立背景音乐](./Snowbells.mp3)

## 在 Loopit 中引用

复制下面的说明到 Loopit。也可以直接上传源码 ZIP，将解压后的工程目录作为项目根目录。

```text
请导入《我的圣诞树长歪了》v0.3.1 原版单人游戏，使用以下完整源码包。
https://raw.githubusercontent.com/tarodeyi/game/main/timber-santa-loopit-v0.3.1/Timber-Santa-Loopit-v0.3.1.zip

单文件 HTML 入口（已内嵌 Three.js 和 MP3）
https://raw.githubusercontent.com/tarodeyi/game/main/timber-santa-loopit-v0.3.1/index.html

如果选择工程方式，请保留 src/main.tsx、src/App.tsx、src/Game.tsx、src/tree.js 和 src/snowbells.js。以实际代码为准，保持随机五关、无尽模式、独立随机移动、竖直落下及超重直接倒树。旧策划稿中的自动救场已取消。
音乐在首次操作后循环播放，保留静音按钮和前后台暂停恢复。请勿重复播放两条音轨。只有内嵌音乐无法读取时才使用下方同一首 MP3。
https://raw.githubusercontent.com/tarodeyi/game/main/timber-santa-loopit-v0.3.1/Snowbells.mp3
```

## 开发

在 project 目录使用 pnpm 10.13.1 安装锁定依赖。运行 node offline.mjs 可生成 Timber-Santa.html。平台外部运行时构建请参见 [工程说明](./project/README.md)。
