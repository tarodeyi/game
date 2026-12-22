// Canvas fallback for browsers without a WebGL context.
function softRenderer(){
 const c=$('actors').getContext('2d'),cache=new Map()
 function path(p,color,line){
 c.fillStyle=color;c.beginPath();for(let a of p)c.lineTo(...a);c.closePath();c.fill()
 if(line){c.strokeStyle=line;c.lineWidth=.65;c.stroke()}
 }
 function bridge(){
 const m=W/2,y=H*.438,d=V*.64
 let g=c.createLinearGradient(0,y,0,H)
 g.addColorStop(0,night?'#7895ac':'#c5c8ab');g.addColorStop(1,night?'#263d58':'#506766')
 path([[m,y],[m+d,H],[m-d,H]],g)
 for(let i=19;i>=0;i--){
 let z=i+1-trackRoot.position.z%1,r=2.3/(z+1),a=d*r,b=y+(H-y)*r
 c.fillStyle='#10232b55';c.fillRect(m-a,b,2*a,1+r)
 for(let s of [-1,1]){
 let x=m+s*a,h=V*.28*r,w=h*.115
 if(i%2===0){
 c.fillStyle='#632821';c.fillRect(x-w,b-h,2*w,h)
 c.fillStyle='#dbad65';c.fillRect(x-w*1.25,b-h,2.5*w,w*.55)
 if(i%6===0){c.fillStyle='#f56a36';c.beginPath();c.ellipse(x,b-h-w*1.5,w*1.12,w*1.5,0,0,7);c.fill()}
 }
 }
 }
 for(let s of [-1,1])for(let k of [.09,.22]){
 path([[m,y],[m+s*d,H-V*k],[m+s*d,H-V*(k-.034)]],'#763324','#e6b876')
 }
 }
 function actor(){
 let items=[]
 world.traverse(o=>{
 if(!o.isMesh)return
 for(let p=o.parent;p;p=p.parent)if(!p.visible)return
 items.push(o)
 })
 items.sort((a,b)=>a.matrixWorld.elements[14]-b.matrixWorld.elements[14])
 for(let o of items){
 let e=o.matrixWorld.elements,x=W/2+e[12],y=H/2-e[13],color=o.material.color.getStyle()
 let geo=o.geometry
 if(geo===sphere){
 let a=e[0]**2+e[4]**2+e[8]**2,b=e[1]**2+e[5]**2+e[9]**2,u=-2*(e[0]*e[1]+e[4]*e[5]+e[8]*e[9]),v=Math.hypot(a-b,u)
 c.beginPath();c.ellipse(x,y,Math.sqrt((a+b+v)/2),Math.sqrt(Math.max(0,(a+b-v)/2)),Math.atan2(u,a-b)/2,0,7);c.fillStyle=color;c.fill();continue
 }
 let pos=geo.attributes.position,pts=[]
 if(geo.type==='PlaneGeometry'&&pos.count===69){
  for(let j of [0,2]){
   for(let i=j?68:0;i>=0&&i<69;i+=j?-3:3){
    let a=pos.getX(i),b=pos.getY(i),d=pos.getZ(i)
    pts.push([x+e[0]*a+e[4]*b+e[8]*d,y-e[1]*a-e[5]*b-e[9]*d])
   }
  }
  path(pts,color);continue
 }
 for(let i=0;i<pos.count;i++){
 let a=pos.getX(i),b=pos.getY(i),d=pos.getZ(i)
 pts.push([x+e[0]*a+e[4]*b+e[8]*d,y-e[1]*a-e[5]*b-e[9]*d])
 }
 pts.sort((a,b)=>a[0]-b[0]||a[1]-b[1])
 function half(p){
 let h=[]
 for(let q of p){while(h.length>1){let a=h[h.length-2],b=h[h.length-1];if((b[0]-a[0])*(q[1]-a[1])>(b[1]-a[1])*(q[0]-a[0]))break;h.pop()}h.push(q)}
 h.pop();return h
 }
 c.globalAlpha=o.material.opacity
 path(half(pts).concat(half(pts.reverse())),color,'#0f242a38')
 c.globalAlpha=1
 }
 }
 return {setSize(w,h){c.canvas.width=w*D;c.canvas.height=h*D;c.setTransform(D,0,0,D,0,0)},setPixelRatio(){},clear(){c.clearRect(0,0,W,H)},clearDepth(){},render(s){if(s===road)bridge();if(s===world)actor()}}
}
