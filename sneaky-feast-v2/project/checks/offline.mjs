import {build} from 'vite'
import {readFile,writeFile} from 'node:fs/promises'
const result=await build({configFile:false,build:{lib:{entry:'checks/offline.ts',formats:['iife'],name:'SneakyFeast'},minify:'esbuild',write:false}})
const out=result[0].output
const js=out.find(f=>f.type==='chunk').code,css=out.find(f=>f.fileName.endsWith('.css')).source
const licenses=(await Promise.all(['record/Three-MIT.txt','record/Lilita-One-OFL.txt'].map(f=>readFile(f,'utf8')))).join('\n')
await writeFile(process.argv[2]||'SneakyFeast.html','<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><title>Sneaky Feast</title><style>'+css+'</style></head><body><div id="root"></div><script>'+js.replaceAll('</script','<\\/script')+'</script><script type="text/plain" id="licenses">'+licenses+'</script></body></html>')
