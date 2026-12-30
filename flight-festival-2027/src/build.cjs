const fs=require("fs"),path=require("path")
const root=path.resolve(process.env.GAME_LIBS || "node_modules")
const three=path.join(root,'three')
const es=require(require.resolve('esbuild',{paths:[root,path.join(root,'.pnpm/esbuild@0.21.5/node_modules')]}))
const assets=Object.fromEntries(fs.readdirSync('assets').map(f=>[f.split('.')[0],'data:'+(f.endsWith('.mp3')?'audio/mpeg':'image/jpeg')+';base64,'+fs.readFileSync('assets/'+f).toString('base64')]))
const js=es.buildSync({banner:{js:'const ASSETS='+JSON.stringify(assets)+';'},entryPoints:['game.js'],bundle:true,write:false,minify:true,alias:{three},legalComments:"none"}).outputFiles[0].text
fs.mkdirSync("dist",{recursive:true});fs.writeFileSync("dist/index.html",fs.readFileSync("shell.html","utf8").replace('/*GAME*/',()=> '/*'+fs.readFileSync(path.join(three,'LICENSE'),'utf8')+'*/\n'+js))




