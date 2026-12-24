// Separate, portable browser test build. The Loopit build uses src/main.tsx.
import { build } from 'vite'
import { writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const result = await build({
  configFile: false,
  publicDir: false,
  define: { 'process.env.NODE_ENV': '"production"' },
  esbuild: { jsx: 'automatic' },
  build: {
    write: false, minify: false, target: 'es2020',
    lib: { entry: resolve('scripts/standalone.tsx'), name: 'VoyagePreview', formats: ['iife'] },
    rollupOptions: { output: { inlineDynamicImports: true } },
  }
})
const bundle = (Array.isArray(result) ? result[0] : result).output.find(o => o.type === 'chunk')
const header = '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no"><title>星轨律动 · Voyage</title><style>body{margin:0;overflow:hidden;background:#06142f}#game{position:absolute;inset:0}</style><div id="game"></div><script>'
await writeFile('Starline-Touch.html',header + bundle.code.replace(/<\/script/gi, '<\\/script') + '</script></html>')

