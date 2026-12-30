// 仅使用 Node.js 内置模块。所有源文件在同一个脚本作用域中按顺序执行。
const fs = require('node:fs');
const path = require('node:path');
const root = __dirname;
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const encode = (file) => fs.readFileSync(path.join(root, 'assets', file)).toString('base64');
const modules = [
  'character',
  'world',
  'challenge',
  'audio',
  'panels',
  'controls',
  'scenery',
  'fireworks',
  'simulation',
  'hud',
  'loop',
];
const replaceOnce = (text, token, value) => {
  if (text.split(token).length !== 2) throw new Error('缺少或重复的构建标记 ' + token);
  return text.replace(token, () => value);
};
let code = modules.map((name) => read('src/' + name + '.js')).join('\n');
new Function(code);
for (const name of ['harbor', 'aurora', 'clocktower']) {
  code = replaceOnce(code, '__' + name.toUpperCase() + '__', encode(name + '.mp3'));
}
for (const name of ['armor', 'basket', 'spark']) {
  code = replaceOnce(code, '__' + name.toUpperCase() + '__', encode(name + '.wav'));
}
code = replaceOnce(code, '__VOICE__', encode('count.mp3'));
code = replaceOnce(code, 'skies.png', 'data:image/png;base64,' + encode('skies.png'));
const scripts = [read('vendor/three.r169.js'), code].map((text) => {
  if (/<\/script/i.test(text)) throw new Error('脚本包含 HTML 结束标签');
  return '<script>' + text + '</script>';
});
const html = replaceOnce(read('src/page.html'), '<!-- GAME_SCRIPTS -->', scripts.join('\n'));
fs.writeFileSync(path.join(root, 'index.html'), html);
console.log('已生成 index.html', Buffer.byteLength(html), 'bytes');
