function cues(n){
 let y=H*.22,unit=Math.min(W*.169,H*.17),x=W*.5-unit*1.5,r=Math.min(V*.041,H*.039)
 let g=fx.createLinearGradient(x-unit,0,x+unit*4.5,0)
 g.addColorStop(0,'#112c2b00');g.addColorStop(.17,'#112c2bc0');g.addColorStop(.87,'#112c2bc0');g.addColorStop(1,'#112c2b00')
 fx.fillStyle=g;fx.fillRect(x-unit,y-r*.78,unit*5.5,r*1.56);fx.fillStyle='#ffda8c8a';for(let side of [-1,1])fx.fillRect(x,y+side*r*.78,unit*3.77,1)
 for(let z=0;z<=4;z++)circle(x+(z+Math.ceil(n)-n)*unit,y,2,'#fff7db')
 let flash=result&&clock()-result.time<.265
 circle(x,y,r*1.19,flash?result.color:'#10262fee')
 if(flash){
  circle(x,y,r*1.02,'#132633')
  txt(result.ok?'✓':'×',x,y,r*1.65,result.color)
 }
 for(let s of [-1,1]){
  fx.fillStyle=flash?result.color:'#ffe5a3';fx.beginPath()
  fx.moveTo(x,y+s*r*1.34);fx.lineTo(x-r*.22,y+s*r*1.66);fx.lineTo(x+r*.22,y+s*r*1.66);fx.fill()
 }
 circle(x,y,r*(1.23+.13*(1-n%1)), '#fffbe7',2.7)
 let upcoming=notes.find(o=>!o.done)
 for(let a of 'LGRFHJEC')$(a).classList.toggle('lit',!!upcoming&&upcoming.n-n<.81&&upcoming.a===a&&!upcoming.memory)
 for(let o of notes){
 let d=o.n-n
 if(o===hold?.x||o.done||d>4.36||d<-.6)continue
 let px=x+unit*d
 circle(px,y,r,'#132929')
 circle(px,y,r*.9,o.memory?'#fff3d2':colors[o.a])
 txt(o.memory?'?':label[o.a],px,y+r*.05,r*1.38,'#132829')
 }
 let demo=notes.find(o=>o.memory&&n>=o.n-4&&n<o.n-3)
 let show=stage.boss&&n>=36&&n<68&&Math.floor(n/4)%2===1
 let tip=hold?'蓄力 · 按住一拍':n<0?'凝神':n<3?'听鼓准备　'+(4-Math.floor(n)):show?'看师兄　'+(demo?label[demo.a]:'准备回招'):stage.boss&&n>=40&&n<68?'依次回招':training&&n<12?'免伤练习 · 不计进度':index===0&&n<12?'音符入白圈时出招 · 练习免伤':index===3&&n<10?'金圈按格挡 · 精准弹反':fever>clock()?'剑意觉醒 · 双倍得分':('剑意 '+Math.floor(energy)+' / 12　·　'+stage.bpm+' BPM')
 if(upcoming&&upcoming.n-n<2.4&&'FH'.includes(upcoming.a))tip=upcoming.a==='F'?'突刺 · F':'横扫 · H'
 else if(!stage.boss&&n>=stage.mid&&n<stage.mid+8)tip=stage.event+' · 跟随鼓点出剑'
 if(n>=stage.chart.length-5)tip='万剑归宗 · 最后一斩'
 if(showing!==tip){$('tip').textContent=showing=tip}
 $('fill').style.width=100*clamp(n/stage.chart.length)+'%'

 return demo
}
function arc(x,y,r,start,end,color,width,angle=0){
 fx.beginPath();fx.ellipse(x,y,r,r*.42,angle,start,end);fx.strokeStyle=color;fx.lineWidth=width;fx.stroke()
}
// Preserve the articulated hierarchy, submit opaque parts by geometry.
const crowd=new T.Scene(),parts=new Map()
for(const light of world.children.filter(x=>x.isLight))crowd.add(light.clone())
world.traverse(m=>{
 if(!m.isMesh||m.material.transparent||m.geometry.type==='PlaneGeometry')return
 if(!parts.has(m.geometry))parts.set(m.geometry,[])
 parts.get(m.geometry).push(m)
})
const draws=[]
for(const [geo,list] of parts){
 const batch=new T.InstancedMesh(geo,new T.MeshLambertMaterial({side:T.DoubleSide}),list.length)
 batch.frustumCulled=false;batch.instanceMatrix.setUsage(T.DynamicDrawUsage)
 list.forEach((m,i)=>{m.visible=false;batch.setColorAt(i,m.material.color)})
 batch.instanceColor.setUsage(T.DynamicDrawUsage)
 crowd.add(batch);draws.push({list,batch})
}
function renderFighters(){
 world.updateMatrixWorld()
 for(const {list,batch} of draws){
  let k=0
  for(const m of list){
   let par=m.parent
   while(par.visible&&par!==world)par=par.parent
   if(par!==world)continue
   batch.setMatrixAt(k,m.matrixWorld);batch.setColorAt(k++,m.material.color)
  }
  batch.count=k;batch.instanceMatrix.needsUpdate=batch.instanceColor.needsUpdate=true
 }
 gl.render(crowd,cam)
 gl.render(world,cam)
}

function frame(ms){
 requestAnimationFrame(frame)
 if(mode==='pause'||mode==='end'&&ms-finishAt>1200)return
 let menu=mode==='menu',end=mode==='end',t=menu?ms/1000:end?resumeTime+(ms-finishAt)*.001:clock(),n=(t-save.delay*.001)/beat
 if(mode==='play'){
 if(hold&&t-hold.t>=beat)release()
 for(let x of notes){
 if(x!==hold?.x&&!x.done&&(n-x.n)*beat>.245)judge(x,'',.25)
 if(mode!=='play')return
 }
 if(n>=stage.chart.length)return finish(true)
 }
 let x=menu?W*.47:laneX(),y=baseline(),size=V*(menu?.142:.137),awake=!menu&&fever>t
 fx.clearRect(0,0,W,H)
 let demo=mode==='play'?cues(n):null
 if(!menu&&!end&&stage.boss){
 let progress=notes.filter(o=>o.ok).length/notes.length
 let w=V*.32
 fx.fillStyle='#16292af0';fx.fillRect(x-w/2,H*.455,w,V*.012)
 fx.fillStyle='#e15439';fx.fillRect(x-w/2,H*.455,w*(1-progress),V*.012)
 }
 for(let [u,v,k,ang] of leaves){
 let xx=((u+t*.025*k)%1)*W,yy=((v+t*.064*k)%1)*H
 if(night){
 fx.fillStyle=k>1?'#ffde9ed1':'#e3fcffb6'
 fx.beginPath();fx.arc(xx+V*.043*sin(t+ang),yy,V*.0024*k,0,2*PI);fx.fill();continue
 }
 fx.fillStyle=k>1.15?'#fff3aeeb':k>.91?'#ffbabaee':'#ff6e50c4'
 fx.beginPath();fx.ellipse(xx+V*.03*sin(t*k+ang),yy,V*.011*k,V*.0043*k,t*1.8+ang,0,2*PI);fx.fill()
 }
 let lift=menu||stage.event!=='御剑穿云'?0:clamp(n-stage.mid)*clamp(stage.mid+8-n)
 y-=lift*V*.086
 skyBlade.visible=lift>.03
 if(skyBlade.visible){
 skyBlade.scale.setScalar(V*lift*.175);skyBlade.position.set(x-W/2,H/2-y-size*.03,120)
 skyBlade.rotation.z=-.19+.067*sin(4*t)
 }
 let age=t-hit,parry=t-block<.34,damage=sin(PI*clamp((t-hurt)/.32))
 let slowAge=parry?age*.6:age
 pose(player,x+damage*V*.014*sin(76*t),y,size,t,parry&&age>.14?'R':attack,slowAge,menu||end?0:1-.92*lift,damage)
 opponents.forEach(o=>o.root.visible=false)
 if(!menu&&!end){
 let visible=notes.filter(o=>o.n-n<=2.42&&(!o.done||t-o.at<.26))
 let boss=stage.boss
 if(boss){
 let a=visible.find(o=>!o.done&&!o.memory)
 let motion=demo?.a||a?.a||'G'
 pose(opponents[3],x+V*.43,y,V*.143,t,motion,demo?(n%1)*.4:a?Math.max(0,.2-(a.n-n)*beat):1,.3,0)
 }
 for(let o of visible.slice(0,3).reverse()){
 let d=o.n-n,p=clamp(1-d/2.42),q=p*p,dirX=dir[o.a],gone=o.ok?clamp((t-o.at)/.26):0
 let ox=x+V*(.393+gone*.31)+Math.max(0,d)*(W*.5-V*.1)/1.62,oy=y-gone*V*.12
 let sc=V*.123*(1-gone*.25)
 if(boss)ox=x+V*.43
 if(!boss){
 let type=index===0&&o.n<24||o.n%5===0?1:2
 let enemy=opponents.find(e=>!e.root.visible&&e.type===type)

 if(!enemy)continue

 pose(enemy,ox,oy,sc,t,o.a,Math.max(0,.22-d*beat),.8,o.ok?gone:0)
 enemy.rig.rotation.z-=gone*.9
 }
 if(o.done||o.memory||d>1.48||boss&&o!==visible.find(z=>!z.done))continue
 let py=boss?y-V*.408:oy-sc*2.91,r=V*.026
 circle(ox,py,r,'#12292b');circle(ox,py,r*(1+clamp(d/1.48)*1.4),colors[o.a],2.4)
 txt(label[o.a],ox,py,r*1.64,colors[o.a])
 }
 }
 fx.save();fx.globalCompositeOperation='lighter'
 if(age>=0&&age<.37&&attack&&!(result&&!result.ok&&result.time>=hit)){
 let p=age/.37,c=result?.perfect?'#ffcf59':result?.ok?'#65f4eb':colors[attack]
 fx.globalAlpha=1-p
 fx.shadowBlur=7;fx.shadowColor=c
 if(attack==='G'){circle(x,y-size*1.57,size*(.71+p),c,4)}
 if(attack==='F'){
 fx.strokeStyle=c;fx.lineWidth=5;fx.beginPath();fx.moveTo(x+size*.48,y-size);fx.lineTo(x+size*(2.5+1.35*p),y-size*1.41);fx.stroke()
 }else if(attack==='H'){
 arc(x,y-size*1.33,size*(1.6+p*1.45),0,2*PI,c,5,-.08)
 }else if(attack!=='G'||parry){
 let rot=attack==="L"?-.4:.4
 for(let i=0;i<3;i++)arc(x+size*.58,y-size*1.38,size*(1.68+p*.64+i*.07),-1.45+p,1.48+p,c,i===0?5:1,rot)
 }
 }
 if(!menu&&t-burst<.65){
 let p=clamp((t-burst)/.65)
 fx.globalAlpha=1-p
 for(let i of [-1,1])arc(x,y-size*1.6,V*(.09+p*.44),0,PI*2,'#ffe79a',4,i*.57)
 }
 if(combo>=5&&!menu){
 fx.globalAlpha=.69
 for(let j=0;j<Math.min(4,Math.floor(combo/5));j++)arc(x,y-size*.22,size*(1+j*.15),t*3+j*2,t*3+1.88+j*2,awake?'#ffc545':'#43cbbc',2)
 }
 particles=particles.filter(z=>t-z.t<.52)
 for(let z of particles){
 let dt=t-z.t;fx.globalAlpha=clamp(1-dt/.52);fx.lineWidth=V*.003;fx.strokeStyle=z.color
 fx.beginPath();fx.moveTo(z.x+dt*z.dx*V,z.y+V*(dt*z.dy+.32*dt*dt));fx.lineTo(z.x+dt*z.dx*V*.82,z.y+V*(dt*z.dy*.82+.32*dt*dt));fx.stroke()
 }
 fx.restore()
 if(!menu)showGrade(t)
 gl.clear()
 swords(t,n,menu);sideRoad(t,menu);gl.clearDepth()
 renderFighters()
}
onresize=resize;resize();home();soundIcon();requestAnimationFrame(frame)
