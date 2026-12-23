const fs=require('fs'),read=f=>fs.readFileSync(__dirname+'/'+f,'utf8')
const three=read('three.module.min.js').replace(/export\s*\{([^}]+)\}/,(_,s)=>'return {'+s.split(',').map(k=>k.trim().split(/\s+as\s+/).reverse().join(':')).join(',')+'}')
const round=read('RoundedBoxGeometry.js').replace(/import[^;]+;/,'const {BoxGeometry,Vector3}=T;').replace(/export[^;]+;/,'')
fs.writeFileSync(__dirname+'/index.html',read('shell.html').replace('/*bundle*/',()=> 'const T=(()=>{'+three+'})();\n'+round+'\n'+read('story.js')+'\n'+read('game.js')) )
