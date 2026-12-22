const moon=new Image()
let night=false
moon.onload=()=>drawLand(mode==='menu'?4:stage.scene)
moon.src='data:image/webp;base64,{{MOON}}'
const art=new Image()
art.onload=()=>drawLand(mode==='menu'?4:stage.scene)
art.src='data:image/webp;base64,{{PEAKS}}'
function drawLand(id){
 night=[3,5,7].includes(chosen)
 document.body.classList.toggle('night',night)
 let backdrop=night?moon:art
 if(!backdrop.naturalWidth)return
 sunset.color.set(night?0x80baff:0xffcf89)
 road.children[0].color.set(night?0x91b6ed:0xfff4dd)
 road.children[0].intensity=night?1.35:1.85
 rim.color.set(night?0x84ddff:0xffc273)
 sun.color.set(night?0xffdebd:0xffebc7)
 let w=Math.max(W,H*.87),h=Math.max(H,W/2.25)
 paper.filter=night?(chosen===7?"hue-rotate(19deg)":"none"):['hue-rotate(28deg) saturate(.85)','hue-rotate(-16deg)','hue-rotate(170deg) saturate(.65)','brightness(.59) hue-rotate(-34deg)','none'][id]
 paper.drawImage(backdrop,(W-w)/2,(H-h)*.52,w,h)
 paper.filter='none'
 let g=paper.createLinearGradient(0,0,0,H)
 g.addColorStop(0,'#19183c16');g.addColorStop(.62,'#ffd48b00');g.addColorStop(1,'#0e1d3ca6')
 paper.fillStyle=g;paper.fillRect(0,0,W,H)
}
const road=new T.Scene(),lens=new T.PerspectiveCamera(54,1,.1,90)
lens.position.y=1.7
road.fog=new T.Fog(0xdce1cf,8,46)
road.add(new T.HemisphereLight(0xfff4dd,0x697a80,1.85))
const sunset=new T.DirectionalLight(0xffcf89,1.82)
sunset.position.set(4,3,-3);road.add(sunset)
const spans=[]
for(let j=0;j<22;j++){
 let span=group(road)
 for(let i of [-1,1]){
 box(span,pickTone(j,i),i*1.12,-.08,0,2.236,.14,1.986)
 box(span,0x76251b,i*2.24,.11,0,.13,.26,2)
 box(span,0xa52c18,i*2.24,.52,0,.085,.11,2)
 box(span,0x7b2920,i*2.24,.36,.93,.19,.86,.19)
 box(span,0xffb644,i*2.24,.59,0,.091,.028,2)
 ball(span,gold,i*2.24,.85,.93,.097,.123,.097)
 box(span,0xffb644,i*2.24,.68,.93,.21,.043,.21)
 box(span,0x995231,i*1.92,-.005,0,.034,.012,2)
 if(j%4===0){
 box(span,0x372823,i*2.24,1,.93,.091,2.13,.091)
 box(span,0x9b4523,i*2.45,2,.93,.69,.066,.085)
 tube(span,gold,i*2.62,1.94,.93,.021,.18,.02)
 let lamp=ball(span,red,i*2.62,1.64,.93,.19,.27,.19)
 lamp.material=new T.MeshLambertMaterial({color:0xf44118,emissive:0x972203})
 for(let y of [1.57,1.7])tube(span,0xff9517,i*2.62,y,.93,.217,.019,.214)
 for(let y of [1.42,1.86])tube(span,gold,i*2.62,y,.93,.14,.052,.14)
 tube(span,red,i*2.62,1.28,.93,.034,.27,.034)
 }
 }
 spans.push(span)
}
function pickTone(j,i){return [0x87958c,0x98a396,0xa9b1a0,0x91a398][(j*3+i+4)%4]}
// Batch repeated bridge details once. Only the parent moves during play.
const trackRoot=group(road), batches=new Map()
for(let j=0;j<20;j++){
 let span=spans[j]
 span.position.z=-2*j;span.updateMatrixWorld(true)
 span.traverse(m=>{
  if(!m.isMesh)return
  let key=m.geometry.uuid+m.material.color.getHex()+(m.material.map?.uuid||'')
  if(!batches.has(key))batches.set(key,{geo:m.geometry,mat:m.material,poses:[]})
  batches.get(key).poses.push(m.matrixWorld.clone())
 })
}
spans.forEach(x=>road.remove(x))
for(let {geo,mat,poses} of batches.values()){
 let batch=new T.InstancedMesh(geo,mat,poses.length)
 poses.forEach((m,i)=>batch.setMatrixAt(i,m))
 batch.frustumCulled=false
 trackRoot.add(batch)
}
function renderRoad(n){
 if(lens.aspect!==W/H){lens.aspect=W/H;lens.updateProjectionMatrix()}
 road.fog.color.set(night?0x4973a0:[0xdce1cf,0xe9cfbf,0xabcecf,0x747e8a,0xf4e2c8][stage.scene])
 road.fog.near=4;road.fog.far=27
 let dist=mode==='menu'?3.05:Math.max(0,n)*(stage.bpm<=108?1.38:1.12)
 trackRoot.position.z=1+dist%8
 lens.position.y=1.7+.005*sin(n*(stage.bpm<=108?4:3)*PI)
 gl.render(road,lens)
}
gl.autoClear=false
// Speckled stone, damp seams and slanting washes of reflected sky.
for(let tint of [0x87958c,0x98a396,0xa9b1a0,0x91a398]){
 let tile=document.createElement('canvas');tile.width=tile.height=256
 let c=tile.getContext('2d')
 c.fillStyle='#d6e6e7';c.fillRect(0,0,256,256)
 for(let i=0;i<2000;i++){
  c.fillStyle=pickPigment()
  c.fillRect(rand(0,256),rand(0,256),rand(1,32),rand(.3,3))
 }
 for(let y of [0,128,255]){
  c.fillStyle='#1730359e';c.fillRect(0,y,256,2)
  c.fillStyle='#fff8ddcc';c.fillRect(0,y+2,256,1)
 }
 c.strokeStyle='#133634aa';c.lineWidth=3;c.strokeRect(0,0,256,256)
 for(let i=0;i<14;i++){
  let x=rand(0,256),y=rand(0,256)
  c.fillStyle=i%2?'#dcc874b0':'#274c3e94';c.beginPath();c.ellipse(x,y,rand(4,11),1.6,rand(0,PI),0,PI*2);c.fill()
 }
 let mat=materials[tint];mat.map=new T.CanvasTexture(tile);mat.map.colorSpace=T.SRGBColorSpace;mat.color.set(0xb9af97)
}
function pickPigment(){return Math.random()<.55?'#17333112':'#ffffff47'}
const blades=Array.from({length:12},()=>{
 let g=group(world)
 mesh(g,cone,0xffeb93,0,.5,0,.065,1,.034)
 box(g,gold,0,0,0,.26,.053,.06)
 tube(g,red,0,-.12,0,.03,.2,.03)
 return g
})
function swords(t,n,menu){
 let fly=!menu&&stage.event==='御剑穿云'&&n>=stage.mid&&n<stage.mid+8
 let storm=!menu&&n>=stage.chart.length-5
 let rain=!menu&&stage.event==="落英剑阵"&&n>=stage.mid&&n<stage.mid+8;let count=menu?0:storm||rain?12:fly?8:combo>=12?10:combo>=6?6:0
 blades.forEach((g,i)=>{
 g.visible=i<count;if(!g.visible)return
 let a=2*PI*i/count+t*1.9,shoot=storm?clamp(n-stage.chart.length+4):Math.max(0,sin(PI*clamp((t-hit)*2.8)))*.44
 g.position.set(-V*.209+V*.24*cos(a)*(1-shoot),H*(-.19+.058*sin(a)+.22*shoot),100+99*sin(a))
 g.scale.setScalar(V*.104*(1-.86*shoot));g.rotation.z=-cos(a)*.74
 })
}

const skyBlade=group(world)
box(skyBlade,0xbafaff,.13,0,0,1.69,.084,.058)
box(skyBlade,0x34cbdc,.13,.026,.03,1.68,.032,.02)
box(skyBlade,ink,-.92,0,0,.47,.065,.059)
box(skyBlade,gold,-.71,0,0,.07,.27,.08)
mesh(skyBlade,cone,0xe3ffff,1.08,0,0,.053,.24,.033).rotation.z=-PI/2
const deck=document.createElement('canvas'),rail=deck.getContext('2d')
$('actors').before(deck)
function baseline(){return H*(mode==='menu'?(aspect<=1.3?.704:.78):aspect<=1&&stage.keys.length>5?.73:.77)}
function laneX(){return W*.5-V*.209}
function sideRoad(t,menu){
 const c=rail,y=baseline(),speed=menu?0:t/(beat||.6)*(stage.bpm>125?.75:1)*.245
 if(deck.width!==Math.floor(W*D)||deck.height!==Math.floor(H*D)){deck.width=W*D;deck.height=H*D}
 c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,W,H)
 c.translate(0,y);c.scale(V,V)
 const w=W/V
 function rect(x,y,a,b,color){c.fillStyle=color;c.fillRect(x,y,a,b)}
 function gradient(x,y,u,v,colors){let g=c.createLinearGradient(x,y,u,v);colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));return g}
 rect(0,-.056,w,.139,gradient(0,-.056,0,.083,night?['#374661','#839bb3','#4b6382']:['#746758','#c2bba0','#86796a']))
 for(let i=0;i<4;i++){
 let h=-.056+i*.034;rect(0,h,w,.002,'#18273874')
 for(let j=-1;j<w/.26+2;j++){
 let x=j*.26-speed%.26+i*.07
 c.fillStyle='#18243880';c.beginPath();c.moveTo(x,h);c.lineTo(x+.003,h);c.lineTo(x+.014,h+.034);c.lineTo(x+.011,h+.034);c.fill()
 rect(x+.019,h+.003,.215,.0014,'#fff8d080')
 }
 }
 rect(0,.083,w,1,gradient(0,.083,0,.24,['#533338','#171c32','#0c1626']))
 for(let h of [-.075,-.135,.082,.115]){
 rect(0,h,w,.018,'#631f24');rect(0,h,w,.004,'#efa758');rect(0,h+.014,w,.005,'#321823')
 }
 for(let j=-1;j<w/.25+5;j++){
 let x=j*.25-(speed*.91)%1
 rect(x,-.178,.032,.124,gradient(x,0,x+.032,0,['#45171d','#b53a26','#4b2121']))
 for(let h of [-.18,-.155,-.074])rect(x-.006,h,.044,.009,'#e5a452')
 rect(x,-.194,.032,.014,'#442c2b')
 if(j%4)continue
 c.save();c.translate(x+.016,-.17)
 rect(-.006,-.29,.012,.29,'#35222b');rect(-.035,-.29,.156,.012,'#692e28');rect(.083,-.28,.003,.04,'#dda15d')
 c.translate(.084,-.2);c.rotate(.09*sin(t*2+x))
 let halo=c.createRadialGradient(0,0,.013,0,0,.104)
 halo.addColorStop(0,'#ffd66ada');halo.addColorStop(1,'#ff642000')
 rect(-.105,-.105,.21,.21,halo)
 c.fillStyle=gradient(-.036,0,.036,0,['#9f1615','#ff6734','#ffb349','#da2720','#6c171e'])
 c.beginPath();c.ellipse(0,0,.036,.046,0,0,PI*2);c.fill()
 for(let h of [-.046,.04])rect(-.02,h,.04,.007,'#48281d')
 rect(-.002,.046,.004,.033,'#f3ac43');rect(-.004,.068,.008,.018,'#bd201c');c.restore()
 }
}
