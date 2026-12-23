const http=require('http'),fs=require('fs'),path=require('path')
http.createServer((req,res)=>{
if(!['/','/index.html'].includes(req.url)){res.writeHead(req.url==='/favicon.ico'?204:404);res.end();return}
res.writeHead(200,{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store'})
fs.createReadStream(path.resolve(__dirname,'index.html')).pipe(res)
}).listen(8765,'0.0.0.0')

