const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8')
fs.writeFileSync('GoalPop.html',read('page.txt').replace('ENGINE',()=>read('three.js')).replace('GAMEJS',()=>read('game.js').replace('/*SYNTH*/',()=>read('synth.js'))))
