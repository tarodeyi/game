import { createRequire } from 'node:module'
import fs from 'node:fs'
const require=createRequire(import.meta.url)
const {buildSync}=createRequire(require.resolve('vite'))('esbuild')
const js=buildSync({stdin:{contents:"import {mount} from './src/tree.js';mount(document.body)",resolveDir:process.cwd()},loader:{'.wav':'dataurl'},bundle:true,minify:true,write:false,legalComments:'inline'}).outputFiles[0].text
fs.writeFileSync('Timber-Santa.html','<!doctype html><html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"><title>Timber, Santa! · 我的圣诞树长歪了</title><style>html,body{background:#211a2b;margin:0;height:100%;overflow:hidden}body{position:relative;margin:auto;max-width:70vh;max-width:70dvh;touch-action:none}</style><body><script>'+js.replaceAll('</script','<\\/script')+'</script></body></html>')

