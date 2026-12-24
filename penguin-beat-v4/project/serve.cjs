const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const port=Number(process.argv[2]||5389),host='127.0.0.1'
const game=path.join(__dirname,'PenguinBeat.html')
if(!fs.existsSync(game))throw Error('请先执行 node checks/standalone.cjs')
const srv=http.createServer((req,res)=>{
 if(!['/','/PenguinBeat.html'].includes(req.url.split('?')[0])){res.writeHead(404);res.end();return}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'})
 fs.createReadStream(game).pipe(res)
})
srv.on('error',err=>{console.error(err.code==='EADDRINUSE'?'端口已占用，可用 node serve.cjs 5390 改换端口':err.message);process.exitCode=1})
srv.listen(port,host,()=>console.log('打开 http://'+host+':'+port+'/ 试玩，按 Ctrl+C 停止。'))
