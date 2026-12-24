const fs=require('node:fs'),path=require('node:path')
const {createRequire}=require('node:module')
const esbuild=createRequire(require.resolve('vite/package.json'))('esbuild')
const root=path.resolve(__dirname,'..')
process.chdir(root)
const js=esbuild.buildSync({entryPoints:['preview.mjs'],target:'es2020',format:'iife',minify:true,bundle:true,write:false}).outputFiles[0].text
const css=fs.readFileSync('src/index.css','utf8').replace('./lilita-one-latin-400-normal.woff2','data:font/woff2;base64,'+fs.readFileSync('src/lilita-one-latin-400-normal.woff2').toString('base64'))
const license=fs.readFileSync('src/LICENSE','utf8')+'\n'+fs.readFileSync('node_modules/three/LICENSE','utf8')
fs.writeFileSync('PenguinBeat.html','<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover"><title>企鹅节拍大冒险</title><link rel="icon" href="data:,"><style>'+css+'</style><body><div class="parade"></div><script>'+js.replace(/<\/script/gi,'<\\/script')+'</script><!--'+license+'--></body></html>')
