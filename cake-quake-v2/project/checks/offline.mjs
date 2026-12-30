// Run from the game root after pnpm install. Uses Vite's pinned esbuild.
import { createRequire } from 'node:module'
import { writeFileSync, readFileSync } from 'node:fs'
const require = createRequire(import.meta.url)
const build = createRequire(require.resolve('vite'))('esbuild').buildSync
const result = build({
  stdin: {
    contents: `import {attach} from './src/play';import './src/game.css';attach(document.querySelector('.game'))`,
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  outdir: 'offline',
  minify: true,
  loader: { '.woff2': 'dataurl', '.mp3': 'dataurl' },
  define: { 'import.meta.env.DEV': 'false' },
})
const get = (ext) => result.outputFiles.find((f) => f.path.endsWith(ext)).text
const license = ['lilita-one', 'nunito']
  .map((f) => readFileSync('record/' + f + '-OFL.txt', 'utf8'))
  .concat(readFileSync('node_modules/three/LICENSE', 'utf8'))
  .join('\n')
writeFileSync(
  process.argv[2] || 'CakeQuake.html',
  `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"><title>Cake Quake!</title><style>body{margin:0}h1,p{margin:0}*{-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none}${get('.css')}</style><body><div class="game"></div><script>${get('.js').replaceAll('</script', '<\\/script')}</script><!--${license}--></body></html>`,
)
