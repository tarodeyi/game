// Loopit 直接加载打包后的页面，音频与触控都在同一文档内运行。
const fs = require('node:fs');
const path = require('node:path');
require('./build.cjs');
const dir = path.join(__dirname, 'dist');
fs.mkdirSync(dir, { recursive: true });
const page = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
if (/<iframe\b/i.test(page)) throw Error('发布入口不应含嵌套页面');
for (const file of fs.readdirSync(path.join(__dirname, 'assets'))) {
  const bytes = fs.readFileSync(path.join(__dirname, 'assets', file));
  if (!bytes.length || !page.includes(bytes.toString('base64'))) throw Error('未嵌入资源 ' + file);
}
fs.writeFileSync(path.join(dir, 'index.html'), page);
console.log('已检查全部图像和音频资源，已生成 dist/index.html');
