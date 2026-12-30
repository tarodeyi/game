import {createRequire} from 'node:module'
import fs from 'node:fs'
const require=createRequire(import.meta.url)
const {buildSync}=createRequire(require.resolve('vite'))('esbuild')
const bundle=buildSync({stdin:{contents:"import {mount} from './src/party.js';mount(document.getElementById('game'))",resolveDir:process.cwd()},loader:{'.mp3':'dataurl'},bundle:true,minify:true,write:false,legalComments:'inline'})
const js=bundle.outputFiles[0].text
fs.writeFileSync('Your-Turn-Party.html','<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><title>轮到你啦！ · Your Turn Party!</title><style>html,body,#game{margin:0;width:100%;height:100%;overflow:hidden;background:#12243e}</style><body><div id="game"></div><script>'+js.replaceAll('</script','<\\/script')+'</script></body></html>')
