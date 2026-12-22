# 踏歌行 · 横版问剑

用新版 Chrome 或 Edge 打开 Tagexing-Side.html 即可试玩。音乐和美术资源已内嵌。

## 修改后构建

在解压后的项目目录中用 Python 3.12 执行以下命令。

```
python -m pip install -r requirements.txt
python build.py
```

构建会覆盖同目录的 Tagexing-Side.html。请在 src 中修改游戏逻辑。

## 文件说明

- src/template.html 和 styles.css 控制界面与布局。
- src/01-actors.js、02-landscape.js、08-render.js 控制人物动作、桥面场景与战斗渲染。00-soft.js 用于无 WebGL 的环境。
- src/00-feedback.js 和 07-input.js 控制判定反馈和按键。
- src/03-playlist.js、04-stages.js、05-sound.js 和 06-menu.js 管理曲目、谱面、声音与菜单。
- assets/music 中 0 至 7 依次为云上来信、桃花快马、破阵长风、雪落空庭、灯市游龙、潮生夜渡、踏火行军、星河御风。每首 96 拍。更换音轨时请同步调整曲速和谱面。
- assets 还包含背景、字体、字体许可和招式音效。vendor 包含 Three.js 与 MIT 许可。

## 可选的音频制作

通常构建会直接使用现有 MP3 和 bank.json。重新制作音频时另需 NumPy、SciPy 和 FFmpeg。进入 tools 目录执行 python songs.py、python arrange.py 和 python sounds.py，分别生成第 0–2 首、第 3–7 首和招式音效。bamboo.py 提供笛箫声部。将生成的 MP3 放入 assets/music，将 bank.json 放入 assets，再构建游戏。
