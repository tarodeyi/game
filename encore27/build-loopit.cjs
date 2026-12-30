// 先生成游戏单文件，再将它嵌入会随宿主宽高旋转的离线入口。
require('./build.cjs');
const fs = require('node:fs');
const path = require('node:path');
const read = (name) => fs.readFileSync(path.join(__dirname, name), 'utf8');
const game = read('index.html');
const snippet = read('embed.html');
const begin = snippet.indexOf('  async function load()');
const end = snippet.lastIndexOf('})();');
if (begin < 0 || end <= begin) throw Error('embed.html 缺少加载器');
const header = '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>别把烦恼带进 2027</title><style>html,body{margin:0;overflow:hidden;background:#162e40}</style><body>';
const embedded = JSON.stringify(game).replaceAll('<', '\\u003c');
const load = [
  '  frame.onload = () => {',
  '    if (!frame.srcdoc) return;',
  "    status.style.display = 'none';",
  "    frame.style.visibility = 'visible';",
  '    fit();',
  '  };',
  '  frame.srcdoc = ' + embedded + ';',
].join('\n');
const page = header + snippet.slice(0, begin) + load + '\n' + snippet.slice(end) + '</body></html>';
const dist = path.join(__dirname, 'dist');
fs.mkdirSync(dist, {recursive: true});
fs.writeFileSync(path.join(dist, 'index.html'), page);
console.log('已生成独立离线入口 dist/index.html');
