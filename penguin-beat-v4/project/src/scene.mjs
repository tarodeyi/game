import * as T from 'three'
import {clamp,lead,tier,moves,surfTime} from './chart.mjs'
const {sin,cos,PI,abs}=Math, tau=2*PI
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
const colors=[
 ['#44abff','#ffefda','#22d3dd','#0362bb','#aeefff','#74c1ee','#ffefad'],
 ['#4364df','#86f6ff','#169bd3','#224fb4','#8fcaff','#8294fd','#dbf7ff'],
 ['#15103c','#585ad8','#294499','#110f4b','#7777e4','#483398','#ffe884']
]
const ink='#192648',snow='#eff8ff',coral='#ff3349',orange='#ff9822'
const hat=['#00daaf','#a074ff','#ffae18','#fa5a95','#21b4ff']
const rgb=c=>new T.Color(c).convertLinearToSRGB()
export function world(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(45,1,.06,155)
 const uni={travel:{value:0},clock:{value:0},sky:{value:rgb('#ffffff')},haze:{value:rgb('#ffffff')},water:{value:rgb('#ffffff')},deep:{value:rgb('#ffffff')},zone:{value:0}}
 const vert=`
 varying vec3 P,N,C;
 void main(){
 vec4 p=instanceMatrix*vec4(position,1.);
 mat3 m=mat3(instanceMatrix);
 vec3 n=normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]));
 N=normalize(m*n);C=instanceColor;P=p.xyz;
 gl_Position=projectionMatrix*viewMatrix*p;}`
 const frag=`
 uniform vec3 haze; uniform float zone,travel; varying vec3 P,N,C;
 void main(){
 vec3 n=normalize(N),v=normalize(cameraPosition-P);
 float d=dot(n,normalize(vec3(-.55,.82,.44)));
 float r=pow(1.-abs(dot(n,v)),3.);
 vec3 col=C*(vec3(.71,.78,.91)+max(d,0.)*vec3(.32,.28,.2)+n.y*.036)
 +r*vec3(.19,.23,.26)+.14*pow(max(0.,dot(n,normalize(v+vec3(-.55,.82,.44)))),24.);
 float isIce=step(.92,C.r)*step(.95,C.g)*step(.96,C.b);
 vec2 p=P.xz-vec2(0.,travel);
 float flake=fract(sin(dot(floor(p*28.),vec2(48.3,74.1)))*136.87);
 col+=isIce*(.012+.017*sin(p.x*2.+p.y*3.)+.016*flake)*vec3(.4,1.,1.);
 col=mix(col,col*vec3(.82,.91,1.)+vec3(.035,.016,.063)*r,zone*.38);
 col+=vec3(.02,.055,.09)*(1.-C.r)*smoothstep(-.9,-.2,-n.y);
 col-=.075*isIce;
 col+=.10*r*vec3(1.,.87,.69);
 gl_FragColor=vec4(mix(col,haze,smoothstep(15.,87.,distance(P,cameraPosition))*.92),1.);}`
 const mat=new T.ShaderMaterial({uniforms:uni,vertexShader:vert,fragmentShader:frag})
 const cache=new Map(),batches=[],dummy=new T.Object3D(),obj=new T.Object3D()
 function batch(geo,count){
   const mesh=new T.InstancedMesh(geo,mat,count)
   mesh.setColorAt(0,new T.Color());mesh.frustumCulled=false;scene.add(mesh);batches.push(mesh)
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.instanceColor.setUsage(T.DynamicDrawUsage)
   return mesh
 }
 const ball=batch(new T.SphereGeometry(1,22,16),150),small=batch(new T.SphereGeometry(1,10,8),1600)
 const ice=batch(new T.CylinderGeometry(1,.94,1,16,1,false,.16),520)
 // Sculpted snow cap, soft beveled edge and gently split ice walls.
 function cap(segments){
   const geo=new T.LatheGeometry([[.005,-.5],[.89,-.5],[.98,-.32],[1,.04],[.99,.28],[.94,.49],[.8,.5],[.005,.5]].map(([x,y])=>new T.Vector2(x,y)),segments)
   const a=geo.attributes.position
   for(let i=0;i<a.count;i++){
     const x=a.getX(i),z=a.getZ(i),u=Math.atan2(x,z),k=1+.034*sin(5*u)+.022*cos(9*u)+.04*sin(3*u+1)
     a.setXYZ(i,x*k,a.getY(i),z*k)
   }
   geo.computeVertexNormals();return geo
 }
 const slab=batch(cap(32),60),distant=batch(cap(13),90)
 const gem=batch(new T.OctahedronGeometry(1,0),360)
 const trunk=batch(new T.CylinderGeometry(.8,1,1,9),130)
 let feeling=0,royal=0,clock=0
 const shard=batch(new T.CylinderGeometry(.14,1,1,6),380),box=batch(new T.BoxGeometry(),260)
 const ring=batch(new T.TorusGeometry(1,.045,6,48),100)
 let parent=null
 function put(m,c,x,y,z,w,h=w,d=w,rz=0,rx=0,ry=0){
    if(!rx&&!ry&&!rz)obj.matrix.makeScale(w,h,d).setPosition(x,y,z)
    else{
      obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(rx,ry,rz,'YXZ');obj.updateMatrix()
    }
    if(parent)obj.matrix.premultiply(parent)
    if(!cache.has(c))cache.set(c,rgb(c))
    m.setMatrixAt(m.count,obj.matrix);m.setColorAt(m.count++,cache.get(c))
 }
 const orb=(c,x,y,z,w,h,d,rz,rx,ry)=>put(small,c,x,y,z,w,h,d,rz,rx,ry)
 const plane=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
   uniforms:uni,depthWrite:false,depthTest:true,vertexShader:`
   varying vec3 ray;
   void main(){ray=vec3(position.x/projectionMatrix[0][0],position.y/projectionMatrix[1][1],-1.)*mat3(viewMatrix);gl_Position=vec4(position.xy,1.,1.);}`,
   fragmentShader:`
   uniform vec3 sky,haze,water,deep;
   uniform float clock,zone,travel;
   varying vec3 ray;
   float hash(vec2 p){return fract(sin(dot(p, vec2(43.37,71.17)))*4217.83);}
   void main(){
    vec3 v=normalize(ray);
    float t=clock;
    vec3 col=mix(haze,sky,smoothstep(-.02,.26,v.y));
    vec2 sun=v.xy-vec2(-.19,.127);
    col+=vec3(1.,.76,.44)*(.48*exp(-length(sun)*15.)+.75*(1.-smoothstep(.031,.035,length(sun))));
    if(zone<1.5)col+=.095*exp(-abs(v.y-.14)*10.)*max(0.,sin(v.y*128.+v.x*3.));
    if(zone>1.5){
      vec2 uv=v.xy;
      float w=uv.y-.081-.045*sin(uv.x*13.+t*.45)-.028*cos(uv.x*22.-t*.63);
      col+=vec3(.03,.71,.49)*exp(-abs(w)*16.)*(.74+.16*sin(uv.x*60.+t));
      col+=vec3(.48,.15,.6)*exp(-abs(w+.08)*23.);
      col+=step(.979,hash(floor(uv*89.)))*(1.-smoothstep(.04,.18,length(fract(uv*89.)-.5)));
    }
    if(v.y<0.){
     vec2 p=cameraPosition.xz-v.xz*(cameraPosition.y+.53)/v.y;
     p.y-=travel;
     float f=sin(p.x*1.1+p.y*.4+t)+sin(2.3*p.y-t*1.4+sin(p.x*1.6+t))*.68+cos(p.x*.35-t*.84+p.y*1.3);
     col=mix(deep,water,clamp(.75+v.y*.42+f*.102,0.,1.));
     float l=sin(p.x*2.75+f+sin(p.y*.91+t))*.42+sin(p.y*4.5+f+sin(p.x*1.4+t))*.54;
     col+=vec3(.04,.11,.14)*smoothstep(.45,.95,l)+.066*smoothstep(1.4,2.,f);
     col+=vec3(.22,.27,.35)*pow(max(0.,1.-abs(l-.25)),12.)*.45;
     col+=vec3(.8,.59,.34)*exp(-abs(v.x+.19+.05*l)*21.)*smoothstep(.39,.89,l)*.62;
     if(zone>1.5)col+=vec3(.13,.55,.53)*exp(-abs(v.x-.15*sin(v.y*12.+t*.24)-l*.073)*8.)*(.36+.21*l);
     vec2 q=vec2(p.x*1.5,p.y*4.+sin(p.x*3.+t));
     float glint=sin(t*2.+p.y*.6+hash(floor(q))*100.);
     col+=smoothstep(.91,1.,glint)*(1.-smoothstep(.09,.3,length(fract(q)-.5)))*.53;
     col=mix(col,haze,smoothstep(.0,.023,v.y+.023));
    }
    gl_FragColor=vec4(col,1.);
   }`
 }))
 plane.frustumCulled=false;plane.renderOrder=1000;scene.add(plane)
 const path=(z,l)=> (1+l*.11)*(2.72*sin(z*.087)+1.19*sin(z*.169))
  function floe(x,z,w,d,y=0,top=snow,angle=0){
   put(ice,'#73f0f5',x,y-.52,z,w*1.075,.095,d*1.075,0,0,angle)
   put(ice,'#207dc9',x,y-.36,z,w,.41,d,0,0,angle)
   put(ice,'#57d8fb',x,y-.23,z,w*1.011,.24,d*1.011,0,0,angle)
   put(z< -16||y<=-.28?distant:slab,top,x,y-.095,z,w*1.018,.195,d*1.018,0,0,angle)
   if(w>1.36&&z>-19)for(let j=0;j<5;j++){
     const th=j*.87+.04*sin(clock*2+j)
     orb('#b3f9fb',x+cos(th)*w*1.066,y-.48,z+sin(th)*d*1.07,.13+.05*cos(j+clock),.026,.095)
   }
 }
 function penguin(x,y,z,size,yaw,tilt,flap,step,squat,id,face,slide=0,menu=false,flip=0){
   const big=menu||id===0,body=big?ball:small,main=id===0,sc=main?coral:hat[(id-1)%5]
   const h=size*(1-squat*.22),w=size*(1+squat*.09)
   dummy.position.set(x,y+h*(1.04-.26*slide),z)
   dummy.rotation.set(slide*1.48+flip,yaw,tilt,'YXZ');dummy.scale.set(w,h,w);dummy.updateMatrix();parent=dummy.matrix
   put(body,ink,0,-.09,0,.835,.92,.742)
   put(body,ink,0,.445,0,.802,.766,.721)
   if(face){
     put(body,snow,0,-.234,.387,.704,.727,.423)
     for(const a of [-1,1]){
       put(body,snow,a*.245,.425,.469,.436,.46,.255,a*-.18)
       const blink=sin(clock*2.6+id*.35)>.993,eye=blink?.012:.123
       put(body,'#10182d',a*.314,.534,.705,.092,eye,.055)
       if(big){
         if(!blink){orb('#ffffff',a*.314-.023,.582,.756,.033);orb('#99dbff',a*.314+.019,.483,.756,.014)}
         if(feeling<0)put(body,ink,a*.31,.716,.64,.103,.019,.025,-a*.28)
         if(feeling===-2)orb('#3fc7ff',a*.354,.38-.24*((clock*1.1)%1),.744,.04,.069,.03)
         put(body,'#ff8c95',a*.471,.342,.694,.116,.054,.023,0,0,a*.32)
       }
     }
     put(body,'#ec601d',0,.263,.76,.146,.081,.105)
     put(body,'#ffb32b',0,.313,.775,.177,.083,.14)
   }
   for(const a of [-1,1]){
     put(body,ink,a*(.722+.24*flap),-.148+.245*flap,0,.159,.496,.235,a*(.35+flap*1.53),step*.28*a)
     put(body,orange,a*.358,-.957+Math.max(0,step*a)*.145,.18+step*a*.17,.254,.123,.36,0,-.09+a*step*.34,a*.13)
     if(big)for(const b of [-1,0,1])orb('#ffab21',a*.36+b*.116,-.96+Math.max(0,step*a)*.145,.452+step*a*.17,.092,.071,.11)
   }
   put(body,sc,0,.036,0,.87,.169,.853)
   if(main||menu){
     put(body,sc,-.47,-.178,.66,.146,.346,.074,-.24)
     put(body,'#ffcf6b',-.518,-.369,.684,.143,.049,.063,-.24)
     put(body,sc,-.69,.043,-.72,.236,.109,.497,.12,.24+step*.18,.65)
     put(body,sc,-.993,.116+step*.12,-1.06,.209,.084,.36,.12,-.18,.93)
     put(body,'#ffdd79',-1.154,.129+step*.12,-1.17,.218,.089,.049,.12,-.18,.93)
   }
   if(!main&&(menu||id%3===1)){
     put(body,sc,0,1.002,0,.625,.414,.581)
     put(body,sc,0,.946,0,.714,.139,.631)
     put(body,snow,.055,1.455,0,.157,.157,.157)
   }
   if(main&&royal>0){
     const y=1.215+2.2*(1-royal)
     put(trunk,'#ffac12',0,y,0,.449,.25,.449)
     put(ice,'#fff171',0,y+.095,0,.46,.09,.46)
     for(let k=0;k<6;k++)put(shard,'#ffcf22',.36*sin(k*PI/3),y+.232,.36*cos(k*PI/3),.165,.37,.16)
     put(gem,coral,0,y+.016,.446,.115,.144,.061)
   }
   if(!face)put(body,ink,0,-.622,-.626,.195,.146,.18)
   parent=null
 }
 const frustum=new T.Frustum(),vp=new T.Matrix4(),bounds=new T.Sphere()
 function visible(x,y,z,r){
   bounds.center.set(x,y,z);bounds.radius=r
   return frustum.intersectsSphere(bounds)
 }
 function scenery(t,l,menu,cz){
   camera.updateProjectionMatrix()
   camera.updateMatrixWorld()
   frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
   const pal=colors[l],night=l===2
   for(let i=0;i<34;i++){
     const a=i%2?1:-1,r=3.5+sin(i*8)*1.9
     const z=11-((i*41.87+1000-cz)%87+87)%87,x=a*(12+((i*47)%19)*.96)
     if(!visible(x,4,z,9))continue
     const h=5+sin(i*7)*2.6+(i%4)*1.78
     put(shard,pal[5],x,h*.5-.45,z,r,h,r*1.2,.12*a,0,i)
     put(shard,pal[4],x-.1*a,h*.742-.3,z,r*.64,h*.56,r*.75,.13*a,0,i)
     put(shard,night?'#d2c7ff':snow,x-.2*a,h*.91-.32,z,r*.37,h*.265,r*.44,.13*a,0,i)
   }
   if(!night){
     for(let i=0;i<8;i++){
       let x=-32+i*9+sin(t*.14+i)*2,y=4.2+sin(i*8)*2.9
       if(!visible(x,y,-36,5))continue
       for(let j=-2;j<=2;j++)orb('#fffaff',x+j*1.31,y+cos(j*1.4)*.68,-36,2,1.3-j*j*.16,1.6)
     }
   }
   for(let i=0;i<26;i++){
     const z=9-((i*7.33+2000-cz)%65)
     const a=i%2?1:-1,x=a*(7.7+sin(i*9)*1.8+(i%3)*2.7),r=1.27+.34*cos(i)
     if(!visible(x,.45,z,3.65))continue
     floe(x,z,r*1.8,r,-.28)
     if(l!==0){
       for(let j=-1;j<=1;j++)put(shard,[pal[4],'#67f9ff','#c784ff'][j+1],x+j*.74,1.05-.38*abs(j),z,.56,3.1-abs(j),.63,-j*.38,0,j)
     }else if(i%3){
       for(let j=0;j<2;j++){
         let h=1.1+j*.61
         for(let f=0;f<3;f++){
           put(shard,'#168ca3',x+j*1.3-.65,.1+f*h*.39,z,.62-f*.107,h*.79,.6-f*.105)
           put(shard,snow,x+j*1.3-.65,.25+f*h*.39,z,.57-f*.107,h*.78,.58-f*.105)
         }
       }
     }else{
       orb('#839ec2',x,.18,z,.94,.59,.55);orb('#abc5de',x-.53,.54,z,.55,.57,.55)
       orb(ink,x-.62,.68,z+.48,.067);orb(ink,x-.924,.52,z+.34,.105)
       orb('#f0fbff',x-.65,.47,z+.49,.255,.142,.116)
       orb(ink,x-.74,.52,z+.62,.073,.056,.05)
     }
   }
   for(let i=0;i<46;i++){
     const z=6-((i*2.49+2000-cz)%38),x=(i%2?1:-1)*(3.8+2.5*sin(i*6.1)+i%4)
     if(!visible(x,-.48,z,.69))continue
     if(!menu&&abs(path(cz-z,l)-x)<3.4)continue
     if(menu&&abs(x)<2.9) continue
     put(ice,pal[4],x,-.48+.046*sin(t*2+i),z,.32+i%3*.13,.18,.31,0,0,i)
   }
 }

 function fish(x,y,z,size,t){
   put(ball,'#ffad0b',x,y,z,.34*size,.24*size,.149*size,.09*sin(t*8))
   orb('#ffef7e',x,y-.076*size,z+.067*size,.26*size,.137*size,.097*size)
   put(gem,'#ff7017',x-.06*size,y+.207*size,z,.14*size,.125*size,.043*size,.4)
   put(small,'#fa7416',x-.32*size,y,z,.095*size,.16*size,.079*size,-.3)
   orb(ink,x+.157*size,y+.04*size,z+.153*size,.046*size)
 }
 function splash(x,z,t,sz){
    if(t<0||t>1)return
    put(ring,'#dbffff',x,-.49,z,(.12+t)*sz,(.12+t)*sz,.49,0,PI/2)
    for(let j=0;j<11;j++)orb('#b2ffff',x+cos(j*4)*t*sz,-.45+(1+j%4*.38)*4*t*(1-t),z+sin(j*4)*t*sz,.089*(1-t),.22*(1-t),.09*(1-t))
 }
 function whale(t,l){
   let u=clamp((t-(t<80?43:105))/5)
   if(u<=0||u>=1)return
   let x=(u-.5)*22,y=sin(u*PI)*7-1.2,z=-12
   splash(-9,z,u*3,3)
   put(ball,'#3268ae',x,y,z,3.4,1.59,1.6,.44*cos(u*PI))
   put(ball,'#b6eeff',x,y-.52,z+.43,2.86,1.23,1.23,.44*cos(u*PI))
   put(ball,'#3268ae',x-3.3,y-.2,z,1.63,.53,.86,-.5)
   orb('#224485',x-4.5,y+.51,z,.63,.19,1.56)
   orb(ink,x+1.9,y+.14,z+1.31,.165)
   put(ball,'#3268ae',x-.33,y-.4,z+1.45,1.29,.48,.44,.5)
 }
 // Only step down on sustained slow frames. Keep the HUD at native resolution.
 let quality=1,previous=0,sampleTime=0,slowTime=0
 function measure(time,active){
   const delta=time-previous
   previous=time
   if(!active||delta<=0||delta>.15){sampleTime=slowTime=0;return}
   if(quality<=.70)return
   sampleTime+=delta
   if(delta>.022)slowTime+=delta
   if(sampleTime<1.6)return
   if(slowTime>sampleTime*.34){
     quality=quality===1?.84:.70
     resize()
   }
   sampleTime=slowTime=0
 }
 function resize(){
   const w=canvas.clientWidth,h=canvas.clientHeight
   if(!w||!h)return
   renderer.setPixelRatio(Math.min(1.8,window.devicePixelRatio,Math.sqrt(750000/(w*h)))*quality)
   renderer.setSize(w,h,false);camera.aspect=w/h
 }
 resize();const ro=new ResizeObserver(resize);ro.observe(canvas)
 // The arrows are solid 3D chevrons, visible even on silent play.
 function arrow(x,y,z,dir,sz=1){
    const a={left:-PI/2,right:PI/2,up:0,down:PI}[dir]
    const color=moves[dir][2]
    orb('#135287',x,y,z,.595*sz,.595*sz,.13*sz)
    orb('#ffffff',x,y+.04,z+.025,.557*sz,.557*sz,.139*sz)
    orb(color,x,y+.04,z+.057,.49*sz,.49*sz,.157*sz)
    const stem=(dx,dy,r,w,h)=>put(box,'#ffffff',x+(cos(a)*dx+sin(a)*dy)*sz,y+.04+(cos(a)*dy-sin(a)*dx)*sz,z+.235*sz,w*sz,h*sz,.061*sz,r-a)
    stem(0,-.06,0,.135,.51)
    for(let side of [-1,1])stem(side*.135,.17,side*PI/4,.141,.391)
 }
 function draw(s,l,time,menu){
   measure(time,!menu&&s.t>0&&s.t<109&&s.t!==s.viewTime)
   batches.forEach(m=>m.count=0)
   const pal=colors[l],t=menu?time:s.t
   clock=t;royal=0;feeling=0;uni.travel.value=0;uni.clock.value=t;uni.zone.value=l
   for(const [i,k] of ['sky','haze','water','deep'].entries())uni[k].value.set(pal[i]).convertLinearToSRGB()
   const extra=Math.max(0,.65/camera.aspect-1)
   if(menu){
     camera.fov=43+extra*28;camera.position.set(0,2.56,8.32)
     camera.lookAt(0,1.08,0);scenery(t,l,true,0)
     for(let j=1;j<10;j++)floe(3.4*sin(j*.82),-j*3.7,1.42,1.34,-.06)
     floe(0,0,2.28,1.79)
     put(ice,'#accfea',0,.014,.18,1.01,.023,.69)
     for(let a of [-1,1]){
       const side=(1.94-extra*.51)*a
       floe(side,-1.82,1.05,.95,-.11)
       put(ice,'#a4d3eb',side,-.097,-1.82,.61,.016,.47)
       penguin(side,-.1,-1.82,.598,-.5*a,.12*sin(t*4+a),.34+.3*sin(t*4),sin(t*4),.15,2+(a+1)/2,true,0,true)
     }
     penguin(0,.005+.046*abs(sin(4*t)),.03,1.057,-.16,.08*sin(t*4),.47+.23*cos(4*t),sin(t*4),.26*abs(cos(4*t)),0,true,0,true)
   }else{
     const b=s.beat,last=s.notes.at(-1),final=last.at
     const flight=smooth((t-final)/3.12),celebrate=t-last.land,end=smooth((celebrate+.1)/1.36)
     const intro=t<0,enter=s.short?1:smooth((t+2.86)/1.14)
     let members=0
     for(let j=1;j<s.team;j++)members+=smooth((t-s.joins[j])/.66)
     const elapsed=t-s.viewTime
     const followView=elapsed>=0&&elapsed<.2
     s.viewTime=t
     const crew=followView?s.crew+(clamp(members/24)-s.crew)*(1-Math.exp(-elapsed*9)):clamp(members/24)
     s.crew=crew
     const pace=4.32/b,dist=Math.max(0,Math.min(t,final))*pace+flight*27
     uni.travel.value=dist
     const surf=surfTime(s,t)
     const drift=z=>l===0?0:smooth((z/pace-40.35)/1.26)*smooth((53.85-z/pace)/1.32)
     const cx=z=>path(z,l)*(1-smooth((z/pace-98)/7))*(1-drift(z)*.9)
     const first=Math.max(0,s.landed-7),limit=Math.min(s.notes.length,s.i+21)
     const offsets=[]
     for(let j=first;j<limit;j++){
       const n=s.notes[j]
       if((n.dir==='left'||n.dir==='right')&&n.at>=t-3&&n.at<t+7)offsets.push(n)
     }
     const lane=z=>{
       let x=cx(z)
       for(const n of offsets){
         const sec=z/pace-n.at
         x+=(n.dir==='right'?1:-1)*1.85*smooth(sec/(b*.62))*smooth((b*2.05-sec)/(b*1.29))
       }
       return x
     }
     const targetX=cx(dist)+.34*(lane(dist)-cx(dist))+.28*s.side
     const x0=followView?s.viewX+(targetX-s.viewX)*(1-Math.exp(-elapsed*16)):targetX
     s.viewX=x0
     const height=sin(flight*PI)*(s.launch?5.6:2.7)
     const camScale=1+crew*.41+extra*(.76+.35*crew)+flight*.28
     const turn=(cx(dist-3.05)-targetX)*crew*(1-flight)
     const follow=sin(flight*PI),swing=sin(celebrate*1.36)*end
     const fov=57+crew*3
     const back=8.1*camScale, high=5.46*camScale
     const zoom=1-end*(.475-.36*crew-Math.min(.18,extra*.38)*(1-crew))
     camera.fov=46+(fov-46)*enter;camera.position.set(x0+follow*4+turn*1.7+swing*.85,(high*zoom+height*.55)*enter+1.66*(1-enter),back*zoom*enter+5.42*(1-enter))
     camera.lookAt(x0+(cx(dist+5)-x0)*.19*(1-crew)+turn*.19,(2.15+.53*crew+height*.76)*(1-end)*enter+1.07*(1-enter)+end*(.87-.77*crew),0)
     scenery(t,l,false,dist)
     const next=s.notes[s.i],rest=t>40.6&&t<53.5||t>101&&t<final-2
     const charging=next?.hold&&(s.locked||s.down!==null)
     const rowWidth=z=>2.14+.76*crew+.25*sin(z*.055)
     // Fixed world positions, including the ice used for the tutorial and the glide.
     for(let i=first;i<limit;i++){
       const n=s.notes[i],p=s.notes[i-1]
       const start=p?p.land-.26*b:-1.3,end=n.at+(n.dir==='down'?.42:.09)*b
       if(end<t-2.5||start>t+8)continue
       const count=Math.max(1,Math.ceil((end-start)/(1.26*b)))
       for(let k=0;k<count;k++){
          const len=(end-start)/count*pace,z=start*pace+(k+.5)*len,dz=dist-z
          if(dz>8||dz< -49)continue
          const angle=-Math.atan((lane(z+1)-lane(z-1))*.35),wide=rowWidth(z)+drift(z)*3.32,slide=end-start>2.8*b
          const bounce=k===0&&p?clamp((t-p.land)/.34):0
          const onStep=p?.dir&&k===0
          floe(onStep?lane(p.land*pace):lane(z),dz,wide,len*(count===1?.54:.63),-.085*sin(bounce*PI),onStep?({left:'#a6ffdd',right:'#a6ffdd',up:'#e3c1ff',down:'#ffce9b'}[p.dir]||snow):n.hold&&k===count-1?'#ffe59c':slide?'#a2efff':snow,angle)
          if(slide&&k%2===1&&drift(z)<.3)for(const a of [-1,1])put(box,snow,cx(z)+a*.24,.023,dz,.62,.015,.135,0,0,-a*.48)
          if(!slide&&l===2)for(let q=0;q<3;q++)put(gem,hat[(i+q)%5],cx(z)+wide*.72,.041,dz+.32*(q-1),.1,.062,.109)
       }
     }
     for(let i=first;i<limit;i++){
       const n=s.notes[i],age=t-n.land,dt=n.at-t
       if(age>.6||dt>5.4)continue
       const target=(n.hold?n.at-.16*b:n.land)*pace,dz=dist-target,now=i===s.i
       const x=lane(target),gold=n.hold,base=gold?.96:.79
       if(n.dir==='down'&&dt<3.4&&age<.52){
          const depth=dist-(n.at+.38*b)*pace,mid=lane(dist-depth),radius=2.25+crew
          for(const side of [-1,1]){
            put(trunk,'#5598ed',mid+side*radius,.71,depth,.23,1.66,.28)
            put(gem,'#ff9a23',mid+side*radius,1.66,depth,.35,.55,.35)
          }
          put(box,'#ff8542',mid,1.37,depth,2*radius,.2,.22)
          for(let q=-3;q<=3;q++) put(box,'#fff9d8',mid+q*radius*.28,1.37,depth,.255,.207,.23)
       }
       if(n.dir&&dt>-.12&&dt<4)arrow(x,n.dir==='down'?2.17:1.13+.09*sin(6*t),dz,n.dir,now?1.26:1)
       const c=n.dir?moves[n.dir][2]:gold?'#ff850c':now?'#088ad3':'#50c7e4'
       if(age<.06&&(!gold||dt>-.12)){
          put(ring,c,x,.062,dz,base,base,1.65,0,PI/2)
          put(ice,gold?'#ffd437':now?'#74efff':'#bdf7ff',x,.029,dz,base*.93,.023,base*.94)
          if(gold)put(ring,'#ffad04',x,.072,dz,.69,.69,1.69,0,PI/2)
          if(now){
             let r=base+.82*clamp(dt/(gold?lead(n,s):b*1.35))
             put(ring,dt<.11?'#ffe244':gold?'#ff8822':'#138df5',x,.08,dz,r,r,1.43,0,PI/2)
             for(let j=0;j<8;j++)orb(gold?'#ffca14':'#ffffff',x+r*cos(j*PI/4),.1,dz+r*sin(j*PI/4),.065)
          }
          if(gold){
             for(const a of [-1,1])put(gem,'#ffad15',x+a*1.37,.41+.12*sin(8*t),dz,.205,.41,.21)
             if(!n.final)for(let q=0;q<7;q++){
               const f=(q+1)/8,z=target+f*(n.land*pace-target)
               orb('#ffd534',cx(z),.25+sin(PI*f)*1.46,dist-z,.075)
             }
          }
       }
       if(n.fish){
         if(age<0)fish(x,.82+.17*sin(t*6+i),dz,1.42,t)
         else if(n.grade){
           const a=clamp(age/.215)
           if(a<1)fish(x+(x0-x)*a+.58*sin(PI*a),.92+.69*sin(PI*a),dz*(1-a),1.38*(1-a*a),t)
           const u=clamp(age/.47)
           for(let j=0;j<14;j++)put(gem,j%2?'#ffa716':'#ffe937',x+cos(j*8)*u*2,.62+sin(PI*u)*(j%3+.72),dz+u*sin(j*8),.12*(1-u),.24*(1-u),.12*(1-u),j+t*6)
         }else{
           const a=clamp(age/.41)
           if(a<1)fish(x+3.44*a,.72+sin(PI*a)-a,dz,1,t)
           else splash(x+3.44,dz,(age-.41)*5,1)
         }
       }
     }
     if(l>0&&t>38&&t<53){
       for(const f of s.trail){
         const age=t-f.at, z=age*pace
         if(age>1.1||age< -3.45)continue
         const x=cx(f.at*pace)+f.x
         if(!f.done){
           put(ring,'#fbb526',x,.055,z,.56,.56,1.04,0,PI/2)
           fish(x,.61+.083*sin(t*7+f.at),z,1.42,t)
         }else if(f.caught&&age<.42){
           for(let j=0;j<9;j++)orb('#ffd327',x+age*2.4*cos(j*2.43),.17+sin(age*7.4),z+age*2.4*sin(j*2.43),.073)
         }else if(!f.caught&&age<.46)fish(x+Math.sign(f.x)*age*4,.3+sin(age*6.8),z,1-age*2,t)
       }
       if(surf)for(const side of [-1,1])for(let j=0;j<6;j++)orb(hat[j%5],cx(dist)+s.side+side*.61,.13,.58+j*.32,.06,.063,.26)
     }
     if(charging)for(let j=0;j<12;j++){
        const a=t*5+j*tau/12
        put(gem,'#ffbb19',x0+cos(a),.27+.23*sin(a*2),sin(a),.078,.17,.078,a)
     }
     if(t>final-3.8){
        let z=dist-final*pace-27
        floe(0,z,9.2,8.3,0,'#eafaff');put(ice,'#a9e8ff',0,.019,z,6.4,.037,5)
        for(let i=-6;i<=6;i++){
          const power=s.team>=20?1.4:1
          put(shard,l===0?'#79ccfb':l===1?'#b3aaff':hat[(i+10)%5],i*1.25,power+cos(i)*.43,z-5,.9,power*2.3+1.45*cos(i),.85,i*.11)
          orb('#fff7ad',i*.94,2.15+.062*i*i,z-4,.134)
        }
     }
     whale(t,l)
     // Crystal arches emerge ahead during the middle glide.
     if(l===1&&t>34&&t<56)for(let g=0;g<7;g++){
       let u=(40+g*2.03)*pace,z=dist-u
       if(z>6||z< -48)continue
       for(let a of [-1,1]){
         put(shard,g%2?'#8d87f8':'#53e8ff',cx(u)+a*5,3.85,z,1.25,9.6,1.25,a*.255)
         put(shard,'#98fcff',cx(u)+a*2.44,8.23,z,1.1,6.2,1,a*1.19)
       }
     }
     const ranks=[0,1,4,9,15,22,30]
     const row=i=>ranks.findIndex(a=>a>i)-1
     const mood=tier(s.team),joy=mood/4
     feeling=end>.65&&mood<2?mood-2:0
     royal=mood===4?smooth((celebrate-1.28)/.85):0
     function position(i){
        const r=row(i),base=ranks[r],off=i-base-(Math.min(ranks[r+1],Math.max(s.team,i+1))-base-1)*.5
        const lag=r*(.635+.054*crew),z=dist-lag
        const a=off*Math.min(.745,(rowWidth(z)-.08)*2/Math.max(1,ranks[r+1]-base-1))
        const dx=a*(1+.16*flight)
        const arc=(i-1)*tau/(s.team-1||1)
        const surfX=s.side*drift(z)*(1-r*.063)
        const slideX=lane(z)+surfX+dx*(1-.21*drift(z))
        const destX=mood===0?(i?(i%2?1:-1)*(i===3?1.72:1.06):0):mood===1?(i?1.91*cos(arc):0):a*1.17
        const destZ=mood===0?(i?-.45:0):mood===1?(i?1.15*sin(arc):0):i?lag*1.55-3.4-1.87*crew:2.38
        return [slideX*(1-end)+end*destX,lag*(1-end)+end*destZ]
     }
     let gapRow=-1,overGap=false
     for(let i=0;i<s.team;i++){
       const r=row(i),[x,z]=position(i),dt=t-s.joins[i],u=i?smooth(dt/.63):1
       if(dt<0)continue
       let y=0,stamp=5,flip=0,dive=0,bend=0
       for(let j=s.jumps.length-1;j>=0;j--){
         const jump=s.jumps[j],delay=r*.036*(1-flight),age=t-jump.at-delay
         if(age<0||jump.final)continue
         const p=clamp(age/(jump.land-jump.at))
         stamp=t-delay-jump.land
         const arc=4*p*(1-p)
         y=(jump.grade?(jump.high?2.28:1.11):.27)*arc
         if(jump.grade&&jump.dir){
            if(jump.dir==='up'){flip=-tau*smooth(p);y=2.52*arc}
            if(jump.dir==='down'){dive=smooth(p*3.3)*smooth((1-p)*3.3);y=0}
            if(jump.dir==='left'||jump.dir==='right')bend=(jump.dir==='right'?-1:1)*arc*.39
         }
         break
       }
       const a=i%2?-1:1,walk=t*tau/b,scale=i?.458-.044*crew+.08*end:.737
       const xx=x+(1-u)*a*4.3-bend*.28
       if(i&&dt<.65)splash(x+a*4.3,z,dt/.65,1)
       if(r!==gapRow){
         gapRow=r;overGap=false
         const footTime=(dist-z)/pace
         for(let j=first;!end&&j<=s.i&&j<limit;j++){
           const n=s.notes[j]
           if(footTime>n.at+.07*b&&footTime<n.land-.23*b){overGap=true;break}
         }
       }
       if(!overGap&&height<.01&&u===1&&y<.27)put(ice,'#8dc6e0',x,end>.4?.064:.02,z,scale*.87,.023,scale*.63)
       const slide=dive|| (rest?clamp(Math.min(t<60?t-40:t-101,t<60?53.5-t:final-2-t)*4):0)
       const hop=sin(walk*.5-r*.1),cheer=celebrate*tau/b-r*.93
       const up=height+end*joy*(.38+.06*mood)*Math.max(0,sin(cheer))+sin(PI*end)*(i?0:1.64)+sin(PI*u)*2.15-(1-u)*.7+y+.045+abs(sin(walk))*.048
       if(intro){
         const q=s.short?1:clamp((t+3.96)/.91)
         if(q<1)splash(0,-1.3,q,1.4)
         penguin(0,.036+1.75*sin(q*PI)-1.93*(1-q)**3+.06*abs(hop),-1.6*(1-q),scale,PI*enter,.14*hop+tau*(1-q),.5+.42*sin(t*9),sin(walk),.36*abs(hop),0,enter<.57)
       }else{
         const yaw=(PI+Math.atan((cx(dist-z+1)-cx(dist-z-1))*.5))
         const bow=mood===0?(.89+.11*sin(t*4)):mood===1?.3:0
         penguin(xx,up,z,scale,yaw*(1-end)+end*(mood===1?.58*cos(t*3+i):.19*sin(cheer*.5)),
           bend+.127*hop+.37*(1-u)*a+end*joy*.16*sin(cheer),
           (.24+.195*sin(walk)+clamp(y+height)*.55)*(1-end)+end*(.07+joy*(.5+.36*cos(cheer))),
           sin(walk)*(1-end+joy*end),charging?.99:.2*cos(walk)+end*bow+.31*clamp(1-abs(stamp)*9),i,end>.47||flip!==0,slide+end*bow*.23,false,flip)
       }
       if(!i&&stamp>=0&&stamp<.21)for(let j=0;j<10;j++){
          const a=stamp/.21
          orb('#ffffff',x+cos(j*7)*a*1.25,.1+sin(a*PI)*.29,z+sin(j*7)*a,.073*(1-a)+.008)
       }
       if(slide&&i%2===0)for(const a of [-1,1])orb(snow,x+a*.4,.14,z+.58+.2*cos(t*22),.069,.07,.24)
     }
     if(end>.8&&mood===0){
       const h=smooth((celebrate-1.08)/1.45)
       const x=s.team===1?1.25:-1.35
       orb('#75a7cb',x,h*1.33-.82,.4,.51,.58,.53)
       orb('#deefff',x,h*1.33-.89,.74,.33,.28,.31)
       for(const a of [-1,1])orb(ink,x+.196*a,h*1.33-.66,.85,.05)
       orb(ink,x,h*1.33-.83,1.07,.083,.055,.054)
       orb('#75a7cb',x*.69,h*1.33-.84+.11*sin(t*7),.41,.34,.124,.18,.36*sin(t*7))
     }
     for(const f of s.falls){
       let v=(t-f.at)/.57;if(v<0||v>2)continue
       const [x,z]=position(f.id),a=f.id%2?1:-1
       if(v<=1)penguin(x+a*3.9*v,1.7*sin(v*PI)-v*.98,z+v,.46,0,a*2.7*v,abs(sin(v*14)),0,0,f.id,true)
       else splash(x+a*3.9,z+1,v-1,1.18)
     }
     if(s.grade===3&&t-s.last<.46){
       let v=(t-s.last)/.46
       for(let j=0;j<12;j++)orb(j%2?snow:'#ffc527',x0+cos(j*7)*1.65*v,.2+sin(v*PI)*(1+j%3*.29),sin(j*7)*v,.076*(1-v)+.01)
     }
     if(celebrate>.43&&mood>=1)for(let j=0;j<mood*31;j++){
        put(box,hat[j%5],sin(98*j)*6.6,8-(j*1.61+t*3.54)%8,sin(153*j)*4,.092,.19,.046,j+t*4,t*5)
     }
     if(celebrate>.8&&mood>=3)for(let i=0;i<4;i++){
       let phase=(celebrate*.63+i*.25)%1
       for(let j=0;j<22;j++){
         const a=tau*j/22,R=2.1*phase
         put(gem,hat[(i+j%2)%5],(i%2?1:-1)*(2+i*.73)+R*sin(a),3.15+i*.23+R*cos(a)-phase*phase*1.21,-3.3,.096*(1-phase),.36*(1-phase),.09,-a)
       }
     }
     if(royal===1)for(let j=0;j<10;j++)fish(4.75*cos(t*1.6+j*tau/10),1.28+.55*sin(t*3+j),3.6*sin(t*1.6+j*tau/10)-1.1,.7,t)
   }
   for(const m of batches){
     m.visible=m.count>0
     if(!m.visible)continue
     const a=m.instanceMatrix,b=m.instanceColor
     a.clearUpdateRanges();a.addUpdateRange(0,m.count*16);a.needsUpdate=true
     b.clearUpdateRanges();b.addUpdateRange(0,m.count*3);b.needsUpdate=true
   }
   renderer.render(scene,camera)
 }
 return {draw,info:renderer.info,dispose(){ro.disconnect();batches.forEach(m=>{m.geometry.dispose();m.dispose()});mat.dispose();plane.material.dispose();plane.geometry.dispose();renderer.dispose()}}
}
