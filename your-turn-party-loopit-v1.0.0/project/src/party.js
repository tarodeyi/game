import * as THREE from 'three'
import track from './Club.mp3'
import styles from './styles.js'

// Keep Loopit and game DOM, CSS and event routing independent.
export function mount(host) {
 const dom=host.shadowRoot || host.attachShadow({mode:'open'})
 host.style.containerType='size'
 const lifetime=new AbortController()
 let suspended=false, disposed=false, raf=0, scheduled=[]
 dom.innerHTML='<style>'+styles+'</style>'+ "<main><div id=sky></div><canvas></canvas><div id=\"boats\"></div><div id=\"ui\"></div><div id=fx style=\"pointer-events:none;position:absolute;inset:0\"></div><div id=\"toast\"></div></main>"
 function later(fn,ms){scheduled.push({id:token,fn,due:clock+ms/1000})}
 function flush(){
   const due=scheduled.filter(job=>job.due<=clock)
   scheduled=scheduled.filter(job=>job.id===token&&job.due>clock)
   for(const job of due)if(job.id===token)job.fn()
 }

const T=THREE,canvas=dom.querySelector('canvas'),ui=dom.querySelector('#ui'),toast=dom.querySelector('#toast'),r=new T.WebGLRenderer({canvas,alpha:true,antialias:true}),scene=new T.Scene(),cam=new T.OrthographicCamera(-5,5,5,-5,.1,100),root=new T.Group(),ray=new T.Raycaster(),PI=Math.PI,rand=n=>Math.floor(Math.random()*n),pick=a=>a[rand(a.length)],colors=['#ff4667','#388dff','#ffad12','#20c896','#ed66cf','#9760ff','#ff7733','#405070'],ink='#30204c',cream='#fff3d5',gold='#ffbf26',red='#ff4254',blue='#49caff'
scene.add(root,new T.HemisphereLight(0xfffaff,0xb199ea,1.8));r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;let sun=new T.DirectionalLight(0xffefcf,2.3);sun.position.set(-6,10,6);scene.add(sun);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.4,far:28});sun.shadow.normalBias=.028;sun.shadow.bias=-.00045;r.outputColorSpace=T.SRGBColorSpace
let n=4,g=-1,p,t,a=[],k,m,phase,history=[],targets=[],tick=()=>{},sound=true,ac,token=0,angle=0,aim,score=[],series=0,round=0,board,drag,view,high,center,scale,notice
function beep(f=520,d=.1){if(!sound||suspended)return;try{ac??=new AudioContext();ac.resume();let o=ac.createOscillator(),v=ac.createGain();o.frequency.value=f;o.connect(v);v.connect(ac.destination);v.gain.setValueAtTime(.08,ac.currentTime);v.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.start();o.stop(ac.currentTime+d)}catch{}}
function msg(s){toast.innerText=s;clearTimeout(notice);notice=setTimeout(()=>toast.innerText='',1100)}
function group(parent=root,x=0,y=0,z=0){let b=new T.Group();parent.add(b);b.position.set(x,y,z);return b}
const geo={},mat={}
function mesh(b,type,c,x,y,z,w,h=w,d=w,id){let key=type,shape=geo[key]??=(type=='s'?new T.SphereGeometry(.5,32,20):type=='b'?new T.BoxGeometry():new T.CylinderGeometry(.5,.5,1,type=='hex'?6:48)),material=mat[c]??=new T.MeshStandardMaterial({color:c,roughness:.38,transparent:c=='#c3faff',opacity:c=='#c3faff'?.23:1,depthWrite:c!='#c3faff'}),o=new T.Mesh(shape,material);o.position.set(x,y,z);o.scale.set(w,h,d);o.castShadow=c!="#c3faff"&&w>.19;o.receiveShadow=true;b.add(o);if(id!=null){o.userData.id=id;targets.push(o)}return o}
const ball=(b,...q)=>mesh(b,'s',...q),box=(b,...q)=>mesh(b,'b',...q),disc=(b,...q)=>mesh(b,'d',...q)
function face(b,y,z,s){for(let i of [-1,1]){ball(b,ink,i*.24*s,y,z,.126*s,.17*s,.11*s);ball(b,'white',i*.24*s-.016*s,y+.034*s,z+.05*s,.042*s);ball(b,'#ff8490',i*.38*s,y-.1*s,z-.044*s,.16*s,.08*s,.08*s)}ball(b,ink,0,y-.08*s,z+.04*s,.1*s,.066*s,.08*s)}
function pet(b,x,y,z,c,s=1,bird=false){let q=group(b,x,y,z);q.scale.setScalar(s);ball(q,c,0,.53,0,1,1.12,.94);ball(q,cream,0,.44,.29,.82,.86,.44);face(q,.63,.48,.91);if(bird)ball(q,gold,0,.52,.56,.24,.14,.19);for(let i of [-1,1]){if(!bird)ball(q,c,i*.35,.97,0,.34);ball(q,bird?gold:c,i*.24,.09,.18,.36,.2,.42);ball(q,c,i*.46,.48,.04,.2,.52,.31).rotation.z=i*.38}return q}
function resize(){let w=canvas.clientWidth,h=canvas.clientHeight;r.setPixelRatio(Math.min(devicePixelRatio,2));r.setSize(w,h,false);let H=Math.max(view*h/w,high);scale=H/h;cam.left=-scale*w/2;cam.right=-cam.left;cam.top=H*center;cam.bottom=cam.top-H;cam.updateProjectionMatrix()}
function setup(v=9,e=.6,c=.48,h=14){dom.getElementById("boats").innerHTML="";root.clear();root.rotation.set(0,0,0);root.position.set(0,0,0);root.scale.setScalar(1);tick=()=>{};targets=[];view=v;center=c;high=h;cam.position.set(0,25*Math.sin(e),25*Math.cos(e));cam.lookAt(0,0,0);cam.updateMatrixWorld();resize()}
function btn(s,f,c=''){return '<button class="'+c+'" data-action="'+f+'">'+s+'</button>'}
const names=['危险叠叠乐','企鹅大跳台','鳄鱼拔牙','气球大爆炸','汉堡叠叠高','海盗轰轰岛','极光记忆岛','炸弹拆除','海岛争夺战','弹射碰碰乐'],icons=['🧱','🧊','🐊','🎈','🍔','🏴‍☠️','🐧','💣','🏝️','🎯'],rules=['点抽一块积木，别让上层重心失去支撑','按住蓄力，松开起跳 · 绿区 2 分，金心 3 分','按一颗牙，别让鳄鱼咬到你','选择打气量，别把气球撑爆','看准时机点击落下食材，别让汉堡倒下','点船换目标，指针进绿区打轻炮，进金区打重炮','先看闪光，再按相同顺序点企鹅','根据提示剪一根线，避开引爆线','上下左右走一格 · 金点占地，白圈回走也用一步','后拉金圈角色 · 每撞到一只 +1，撞出再 +2']

// Lobby meshes and materials are cached separately from the ten game boards.
function home(){
 ceremony=null;paused=false;task={};clearFx();token++;phase='home';series=round=0;g=-1
 setup(10,.135,.419,17.15)
 lobbyShowcase()
 menu()
}
function lobbyShowcase(){
 const host=group(),red='#f32f44',berry='#b41c43',orange='#ff9038',honey='#ffb521',lemon='#ffdc58',milk='#fff6dc',night='#342039',teal='#0089a7',aqua='#22c2ce'
 const live=[],eyes=[],shine=[],bulbs=[]
 function finish(parent,key,factory,c,x,y,z,rough=.33,metal=0,unlit=false){
  let shape=geo['show:'+key]??=factory(),id=['show',c,rough,metal,unlit].join(':')
  let paint=mat[id]??=(unlit?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,roughness:rough,metalness:metal}))
  let o=new T.Mesh(shape,paint);parent.add(o);o.position.set(x,y,z);o.receiveShadow=o.castShadow=!unlit;return o
 }
 function orb(b,c,x,y,z,w,h=w,d=w,rough=.37){
  let seg=w>=1.1?36:w>=.4?24:w>=.14?16:12;let o=finish(b,'showS'+seg,()=>new T.SphereGeometry(.5,seg,Math.round(seg*.67)),c,x,y,z,rough);o.scale.set(w,h,d);if(w<.28){o.castShadow=false;o.receiveShadow=false}return o
 }
 function glint(b,x,y,z,w,h=w,angle=0,c='#fffdf0'){
  let o=finish(b,'showS12',()=>new T.SphereGeometry(.5,12,8),c,x,y,z,0,0,true)
  o.scale.set(w,h,.025);o.rotation.z=angle;return o
 }
 function lathe(b,c,y,profile,rough=.285,metal=.035){
  return finish(b,'lathe'+profile,()=>new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),profile.some(([r])=>r>1)?72:32),c,0,y,0,rough,metal)
 }
 function trim(b,c,y,r,h,bevel=Math.min(.07,h*.42),rough=.32,metal=.045){
  let d=h*.5,e=Math.min(bevel,r*.62)
  return lathe(b,c,y,[[0,-d],[r-e,-d],[r-e*.36,-d+e*.15],[r-e*.09,-d+e*.53],[r,-d+e],[r,d-e],[r-e*.09,d-e*.53],[r-e*.36,d-e*.15],[r-e,d],[0,d]],rough,metal)
 }
 function stroke(b,c,pts,w,flat=false){
  return finish(b,'tube'+pts+w,()=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v))),20,w,9,false),c,0,0,0,.35,0,flat)
 }
 function star(b,c,x,y,z,size,tips=5){
  const o=finish(b,'star'+tips,()=>{
   const path=new T.Shape(),vs=[]
   for(let j=0;j<tips*2;j++){let angle=PI/2+j*PI/tips,r=j%2?(tips==4?.3:.555):1;vs.push(new T.Vector2(Math.cos(angle)*r,Math.sin(angle)*r))}
   path.moveTo(...vs[0].clone().lerp(vs.at(-1),.19).toArray())
   for(let j=0;j<vs.length;j++){let v=vs[j],a=v.clone().lerp(vs[(j+1)%vs.length],.19),t=vs[(j+1)%vs.length].clone().lerp(v,.19);path.quadraticCurveTo(v.x,v.y,a.x,a.y);path.lineTo(t.x,t.y)}
   return new T.ExtrudeGeometry(path,{depth:.22,bevelEnabled:true,bevelSize:.065,bevelThickness:.065,bevelSegments:4})
  },c,x,y,z,.24,.055);o.scale.setScalar(size);return o
 }
 function softShadow(b,x,y,z,w,d,amount=.36){
  if(!mat.showShadow){
   let data=new Uint8Array(96*96*4)
   for(let j=0;j<96;j++)for(let i=0;i<96;i++){
    let dx=(i-47.5)/47.5,dz=(j-47.5)/47.5
    data.set([255,255,255,Math.round(255*Math.max(0,1-dx*dx-dz*dz)**2)],4*(j*96+i))
   }
   let tex=new T.DataTexture(data,96,96);tex.magFilter=T.LinearFilter;tex.needsUpdate=true
   mat.showShadow=new T.MeshBasicMaterial({map:tex,color:'#512039',transparent:true,depthWrite:false})
  }
  const paint=mat['occlude'+amount]??=mat.showShadow.clone();paint.opacity=amount
  let o=new T.Mesh(geo.lobbyPlane??=new T.PlaneGeometry(),paint);b.add(o);o.position.set(x,y,z);o.rotation.x=-PI/2;o.scale.set(w,d,1);return o
 }
 function bow(b,x,y,z,s,c){
  let q=group(b,x,y,z);q.scale.setScalar(s)
  for(let f of [-1,1]){orb(q,c,.205*f,0,0,.4,.35,.26).rotation.z=.34*f;orb(q,'#ff9282',f*.264,.067,.11,.13,.065,.04).rotation.z=f*.3}
  orb(q,'#ffb522',0,0,.1,.235,.23,.2);return q
 }
 function sweetEyes(b,y,z,gap,r,wink=false){
  let s=group(b,0,y,z);eyes.push(s)
  for(let f of [-1,1]){
   let x=f*gap
   if(wink&&f<0){stroke(s,night,[[x-r*.95,-.01,0],[x,.057,.02],[x+r*.96,-.01,.04]],.031);continue}
   orb(s,night,x,0,0,r*1.87,r*2.31,r*1.35,.21)
   glint(s,x-.025,.041,r*.675,r*.67);glint(s,x+.026,-.035,r*.64,r*.28)
  }
 }
 function bear(b){
  let q=group(b,0,.68,1.27),h=group(q,0,.245,0),caramel='#ffb331',light='#ffce62'
  orb(q,caramel,0,-.47,-.08,1.18,.97,.9)
  orb(q,milk,0,-.54,.28,.84,.65,.38)
  for(let f of [-1,1]){
   orb(h,caramel,f*.715,.57,-.037,.665,.7,.49)
   orb(h,'#fa855c',f*.728,.565,.154,.408,.415,.18)
   orb(h,'#ffb684',f*.73,.593,.187,.275,.25,.136)
  }
  orb(h,caramel,0,0,0,1.96,1.62,1.32,.43)
  orb(h,light,0,.135,.465,1.51,1.087,.357)
  orb(h,'#ffe7a2',0,-.103,.542,1.62,.89,.29)
  for(let f of [-1,1]){
   orb(h,'#ff8a72',f*.605,-.183,.64,.269,.146,.057)
   glint(h,f*.598-.037,-.165,.674,.055,.026)
  }
  sweetEyes(h,.035,.675,.371,.119)
  orb(h,milk,0,-.171,.684,.629,.423,.18)
  orb(h,'#542336',0,-.087,.798,.211,.145,.09)
  glint(h,-.032,-.066,.848,.051,.021)
  orb(h,'#702638',0,-.25,.777,.188,.174,.036)
  orb(h,'#ff6f77',0,-.282,.799,.134,.073,.02)
  for(let f of [-1,1]){
   stroke(h,night,[[0,-.126,.805],[.089*f,-.195,.803],[.176*f,-.144,.792]],.019)
   let paw=group(q,f*.75,-.295,.56)
   orb(paw,caramel,0,0,0,.439,.486,.41)
   orb(paw,'#ffdb88',0,.02,.13,.334,.37,.16)
   orb(paw,'#f98b72',0,-.038,.215,.168,.128,.044)
   for(let j=-1;j<=1;j++)orb(paw,'#f98b72',j*.092,.081-.033*Math.abs(j),.207,.073)
  }
  bow(q,0,-.57,.636,.98,'#ff4059')
  live.push(u=>{h.rotation.z=.06*Math.sin(u*1.63);q.position.y=.699+.046*Math.sin(u*2.26)})
 }
 function penguin(b,side){
  let rootBird=group(b,side*3.097,-2.794,1.48),q=group(rootBird),h=group(q,0,1.057,0)
  rootBird.rotation.y=-side*.215
  let pink=side===1,c=pink?'#ff79ab':'#36b6ec',deep=pink?'#eb478e':'#0d92d7'
  for(let f of [-1,1])orb(rootBird,orange,.302*f,.105,.18,.509,.236,.602).rotation.y=.28*f
  orb(q,c,0,.888,0,1.56,1.603,1.324)
  orb(q,milk,0,.734,.33,1.30,1.251,.841)
  for(let f of [-1,1]){
   orb(h,milk,f*.235,.03,.478,.755,.641,.449)
   orb(h,'#ff9686',f*.46,-.067,.644,.196,.102,.08)
   let a=group(q,f*.676,.91,0);orb(a,deep,0,-.252,.071,.308,.77,.405)
   live.push(u=>a.rotation.z=f*(f==side?1.53+.33*Math.sin(3.18*u+side):.365+.16*Math.sin(2*u)))
  }
  sweetEyes(h,.071,.707,.271,.098,pink)
  orb(h,orange,0,-.11,.779,.308,.197,.197)
  orb(h,'#ffce54',0,-.076,.809,.325,.133,.175)
  if(pink){
   bow(h,.409,.528,.344,1.012,'#ee275c').rotation.z=-.34
   for(let f of [-1,1])orb(h,'#ffe59e',.409+.19*f,.54-.069*f,.478,.069)
  }else{
   let hat=group(h,-.25,.538,.04);hat.rotation.z=.31
   lathe(hat,'#ffad28',0,[[0,0],[.307,0],[.309,.062],[.025,.626],[0,.633]])
   lathe(hat,cream,0,[[.27,.16],[.225,.26]])
   lathe(hat,'#ff5544',0,[[.186,.34],[.136,.45]])
   ring(hat,milk,.013,.009,0,.312,.047)
   orb(hat,red,0,.65,0,.207)
  }
  bow(q,0,.604,.735,.605,pink?'#9c60f9':'#e33e51')
  softShadow(b,side*3.08,-2.788,1.48,2.27,1.58,.51)
  live.push(u=>{q.rotation.z=side*.049*Math.sin(2*u+side);q.position.y=.021+.036*Math.sin(2.37*u+side)})
 }

 // Enamel drum with a floating glass globe and two-tone capsules.
 function capsule(b,x,y,z,d,c,roll){
  let q=group(b,x,y,z);q.scale.setScalar(d);q.rotation.z=roll;q.rotation.x=.11
  for(let half=0;half<2;half++){
   let o=finish(q,'half',()=>new T.SphereGeometry(.5,32,16,0,2*PI,0,PI/2),half?'#fff2d6':c,0,half?-.018:.018,0,.22)
   if(half)o.rotation.x=PI
  }
  trim(q,c,0,.508,.066,.022);ring(q,milk,0,.023,0,.499,.012)
  glint(q,-.202,.279,.369,.115,.053,.58)
  live.push(u=>{q.rotation.z=roll+.058*Math.sin(1.5*u+x)})
 }
 function globe(b){
  const g=geo.globe??=new T.SphereGeometry(2.54,80,54)
  const glass=mat.glassShow??=new T.ShaderMaterial({
   transparent:true,depthWrite:false,
   vertexShader:'varying vec3 n;void main(){n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
   fragmentShader:`varying vec3 n;
    void main(){
      vec3 N=normalize(n);
      float edge=pow(1.0-max(N.z,0.0),2.8);
      float top=smoothstep(.41,.88,N.y);
      float rim=smoothstep(.858,1.0,length(N.xy));
      float gleam=pow(max(0.,dot(N,normalize(vec3(-.65,.55,.50)))),32.);
      gl_FragColor=vec4(.79+.19*gleam,.976,1.,.024+.59*edge+.115*top+.13*rim+.25*gleam);
    }`
  })
  let glassBall=new T.Mesh(g,glass);b.add(glassBall);glassBall.position.y=.595;glassBall.renderOrder=3
  function shimmer(x,y,w,h,zrot){
   let z=Math.sqrt(2.54**2-x*x-y*y)
   let light=glint(b,x,y+.595,z+.065,w,h,zrot,'#efffff')
   light.renderOrder=5;shine.push(light)
  }
  shimmer(-2.181,.92,.123,.537,-.44);shimmer(-2.018,1.239,.116,.125,-.4)
  shimmer(2.254,.342,.092,.435,.22);shimmer(2.27,.024,.09,.109,.21)
  for(let side of [-1,1]){
   let a=[]
   for(let i=0;i<=12;i++){let u=-.49+.092*i;a.push([side*2.491*Math.cos(u),.595+2.491*Math.sin(u),.57])}
   stroke(b,'#d4fcff',a,.026,true)
  }
 }
 function machine(){
  let q=group(host,0,0,-.13)
  softShadow(host,0,-2.78,-.13,6.82,5.35,.56)
  trim(q,berry,-2.66,2.482,.274,.10)
  trim(q,red,-2.459,2.56,.34,.12)
  trim(q,honey,-2.303,2.481,.087)
  lathe(q,red,0,[[0,-2.31],[2.38,-2.31],[2.38,-2.18],[2.325,-1.9],[2.31,-1.56],[2.33,-1.21],[2.423,-.972],[0,-.972]])
  trim(q,berry,-1.067,2.451,.119)
  trim(q,honey,-.93,2.57,.24,.081)
  trim(q,milk,-.812,2.55,.158,.069)
  trim(q,'#ffbb67',-.738,2.334,.082)
  let switchBase=group(q,0,-1.641,2.285);switchBase.scale.setScalar(.9);switchBase.rotation.x=PI/2
  trim(switchBase,berry,0,.78,.238)
  trim(switchBase,milk,.136,.709,.159)
  trim(switchBase,'#6e243b',.24,.57,.122)
  trim(switchBase,honey,.338,.508,.218)
  let handle=group(q,0,-1.641,2.731);handle.scale.setScalar(.9)
  orb(handle,orange,0,0,-.04,.956,.36,.176)
  orb(handle,lemon,0,.042,.034,.865,.285,.087)
  star(handle,milk,0,.024,.092,.168)
  live.push(u=>handle.rotation.z=.53+.103*Math.sin(1.36*u))
  for(let s of [-1,1]){
   let badge=group(q,1.335*s,-1.64,1.925);badge.rotation.y=.58*s
   star(badge,'#ffdc76',0,0,.015,.297).rotation.z=-s*.17
   for(let j of [-1,1])orb(badge,milk,j*.437,.02,-.013,.113)
   orb(q,red,s*1.534,2.626,0,1.24,1.282,.733)
   orb(q,'#ffb052',s*1.562,2.697,.279,.868,.892,.334)
   orb(q,'#ff705c',s*1.536,2.696,.393,.658,.663,.195)
  }
  let capsuleColors=['#20b9c5','#fe5586','#8079fa','#ffc62a','#50a4fa','#ff7f39']
  for(let i=0;i<4;i++)capsule(q,(i-1.5)*1.045,-.17,-.72,1.07,capsuleColors[i],i*.85)
  for(let s of [-1,1]){capsule(q,1.17*s,.841,-.71,1.265,s<0?'#ffab19':'#35bcfe',s*.3);capsule(q,.625*s,1.674,-.22,1.16,s<0?'#ff8691':'#63d8a8',s*.64)}
  for(let s of [-1,1]){
   capsule(q,1.69*s,.22,.52,1.155,s<0?'#ef568e':'#ffbd2b',s*1.12)
   capsule(q,1.561*s,1.315,.314,1.119,s<0?'#10c2c7':'#a679fc',-s*.53)
   capsule(q,1.227*s,-.192,1.347,.99,s<0?'#51a1fd':'#ff5e98',s*.48)
  }
  bear(q)
  capsule(q,-.448,-.29,1.959,.941,'#ff8346',-.32)
  capsule(q,.473,-.297,1.987,.918,'#2fc6bb',.44)
  globe(q)
  trim(q,'#fb923b',2.34,1.973,.17)
  trim(q,milk,2.43,2.015,.121)
  lathe(q,red,0,[[0,2.472],[1.94,2.472],[1.996,2.538],[1.982,2.673],[1.89,2.811],[1.674,2.972],[1.433,3.058],[.86,3.174],[.28,3.207],[0,3.213]])
  ring(q,'#ff6a50',0,2.738,0,1.913,.038)
  for(let j=-5;j<=5;j++){
   let u=j*.278
   bulbs.push(orb(q,milk,1.993*Math.sin(u),2.579,1.993*Math.cos(u),.117))
  }
  let crest=group(q,0,2.741,1.963);crest.rotation.x=-.13
  orb(crest,berry,0,0,0,1.041,1.025,.28)
  orb(crest,lemon,0,.011,.037,.943,.953,.293)
  star(crest,milk,0,.03,.192,.359)
  trim(q,honey,3.2,.413,.149)
  orb(q,lemon,0,3.352,0,.572,.392,.572)
  live.push(u=>{q.rotation.y=.043*Math.sin(.97*u)})
 }
 function flags(){
  for(let s of [-1,1]){
   let pole=group(host,3.772*s,-2.83,-1.76)
   trim(pole,milk,2.451,.052,4.951)
   orb(pole,honey,0,4.948,0,.261)
   orb(pole,lemon,0,4.996,.038,.164)
   let path=[]
   for(let i=0;i<=16;i++){let x=i*.145;path.push([-s*x,4.86-.68*x+.141*x*x,0])}
   stroke(pole,'#fff5d1',path,.027)
   for(let j=0;j<4;j++){
    let x=.317+.551*j,q=group(pole,-s*x,4.86-.68*x+.141*x*x,0)
    q.rotation.z=s*(.547-.22*x)
    let f=finish(q,'bunting',()=>{
     let shape=new T.Shape();shape.moveTo(-.242,0);shape.lineTo(.242,0);shape.lineTo(.04,-.527);shape.quadraticCurveTo(0,-.602,-.04,-.527);shape.closePath()
     return new T.ExtrudeGeometry(shape,{depth:.036,bevelThickness:.007,bevelSize:.014,bevelSegments:2})
    },[red,lemon,'#00bfac','#ff7085'][j],0,0,.04)
    live.push(u=>f.rotation.x=.18+.181*Math.sin(2.67*u+s+j*.67))
   }
  }
 }
 trim(host,'#005e88',-3.353,4.422,.292,.097)
 trim(host,teal,-3.226,4.547,.344,.089)
 trim(host,aqua,-3.081,4.595,.18,.071)
 trim(host,honey,-3.006,4.621,.11,.044)
 trim(host,milk,-2.901,4.561,.201,.081)
 ring(host,'#ffd88a',0,-2.799,0,4.263,.041)
 for(let j=-9;j<=9;j++){
  let u=j*.164
  let light=orb(host,j%2?milk:lemon,4.543*Math.sin(u),-3.21,4.543*Math.cos(u),.126)
  bulbs.push(light)
 }
 flags();machine();penguin(host,-1);penguin(host,1)
 for(let i=0;i<6;i++){
  const [x,y,s]=[[-3.125,.52,.274],[3.283,1.165,.225],[2.81,.414,.108],[-2.661,2.88,.18],[2.83,2.97,.26],[-3.977,-.23,.128]][i]
  let twinkle=star(host,i%2?milk:lemon,x,y,.27,s,4)
  live.push(u=>{twinkle.position.y=y+.1*Math.sin(2*u+i);twinkle.rotation.z=.21*Math.sin(u*1.7+i);twinkle.scale.setScalar(s*(.88+.145*Math.sin(3*u+i)))})
 }
 const key=new T.DirectionalLight(0xffe9cd,1.01);key.position.set(3,3,5);host.add(key)
 const edge=new T.DirectionalLight(0xfff6f2,1.6);edge.position.set(3,5,-5);host.add(edge)
 tick=u=>{
  for(let fn of live)fn(u)
  eyes.forEach((o,j)=>{let z=(u+j*1.27)%4.21;o.scale.y=1-.952*Math.max(0,1-Math.abs(z-.131)/.093)})
  bulbs.forEach((o,j)=>{let s=.123+.019*Math.cos(4.9*u-j*.92);o.scale.setScalar(s)})
 }
}


function overlay(s){ui.innerHTML='<div class=shade><div class="modal card">'+s+'</div></div>'}
function list(){if(perks.game!=null){start(perks.game);return}overlay('<h2>'+n+' 人 · 自由选择</h2><div class=grid>'+names.map((s,i)=>btn(icons[i]+' '+s,'start('+i+')')).join('')+'</div>'+btn('返回','menu()'))}
function draw(){token++;phase='draw';let id=perks.game??pick(names.map((_,i)=>i).filter(i=>!history.includes(i)&&!([2,7].includes(history[0])&&[2,7].includes(i))));let count=0;function spin(){let j=count++<9?rand(10):id;overlay('<small style="color:#8657ce">'+n+' 人派对</small><div style="font-size:72px">'+icons[j]+'</div><h2>'+names[j]+'</h2>');beep(320+count*42);if(count<10)later(spin,55+count*9);else later(()=>start(id),550)}spin()}

let bad,limit,used,info='',moves,first,tilt,weight,radius,vel,playing,paused=false
function start(i){ceremony=null;if(perks.game!=null){i=perks.game;perks.game=null}actionText="";task={};stats=Array(n).fill(0);reason="";clearFx();theme(i);token++;g=i;history=[i,...history].slice(0,3);phase='ready';paused=false;drag=null;toast.innerText='';t=0;p=first=rand(n);applyPerks();k=Math.floor((n-1)/2);m=[8,12,18,24][k];a=[];angle=0;used=[];bad=rand(m);limit=[12,20,30,40][k]+rand(4+k*2);moves=[8,5,4,3][k];tilt=0;weight=1+rand(3);radius=3.25+n*.1;info='';round++
if(g==1)task.spans=[4.32+rand(6)*.07,5.02+rand(6)*.07,5.75+rand(6)*.07]
if(g==0){m=[9,12,15,18][k];a=Array(m*3).fill(1)}

if(g==8){m=[4,5,6,8][k];a=Array(m*[3,4,5,5][k]).fill(-1);let last=a.length-1;task.cells=[0,last,m-1,last-m+1,Math.floor(m/2),last-Math.floor(m/2),2*m,3*m-1].slice(0,n);task.cells.forEach((j,i)=>a[j]=i)}
if(g==9)task.laps=3
render();hud()}


function confirmHome(){canvas.onpointercancel();cancelCharge();if(!["play","ready"].includes(phase))return;paused=true;overlay('<h2>退出本局？</h2><p>当前进度将清除</p>'+btn('继续玩','resumeGame()')+'　'+btn('回首页','home()'))}




function near(i){return [i-m,i+m,...(i%m?[i-1]:[]),...(i%m<m-1?[i+1]:[])].filter(j=>j>=0&&j<a.length)}
function land(i,player=p){return near(task.cells[player]).includes(i)&&(a[i]===-1||a[i]===player)}
function islandHint(){
 let cells=near(task.cells[p]).filter(i=>land(i))
 if(!cells.some(i=>a[i]===-1))return '前方没有空地，点白圈回走一格'
 if(!cells.some(i=>a[i]===p))return '从戴皇冠的角色出发，点相邻金点占地'
 return rules[8]
}
function walkIsland(i){
 let old=task.cells[p]
 if(!land(i)){
  noise(180,90,.18)
  return msg(i==old?'你已经在这里了':!near(old).includes(i)?'只能从角色脚下走相邻一格':'不能走进对手的领地')
 }
 let back=a[i]===p
 phase='busy'
 task.cells[p]=i
 a[i]=p
 let pawn=task.pawn,x=pawn.position.x,z=pawn.position.z
 let dx=i%m-old%m,dz=Math.floor(i/m)-Math.floor(old/m),since=clock
 noise(back?365:530,back?255:990,.22)
 tick=u=>{
  let f=Math.min(1,(u-since)/.31),ease=f*f*(3-2*f)
  pawn.position.set(x+dx*ease,.34+.47*Math.sin(f*PI),z+dz*ease)
  pawn.rotation.z=-dx*.18*Math.sin(f*PI)
 }
 later(()=>{
  stats=colors.slice(0,n).map((_,j)=>a.filter(v=>v==j).length)
  render()
  if(t+1>=moves*n||!a.includes(-1)||!task.cells.some((cell,j)=>near(cell).some(i=>land(i,j)))){
   reason='地盘最多获胜 · 每格计 1 分'
   return end(stats.flatMap((v,j)=>v==Math.max(...stats)?[j]:[]))
  }
  next(back?'沿原路返回':'占领成功！',(p+1)+' 号 · '+stats[p]+' 块领地'+(back?' · 本步不加分':' · +1 分'))
 },330)
}
function render(){
setup();let b=group();board=b;info='第 '+(Math.floor(t/n)+1)+' 圈';let total=a.length;if([1,5,6].includes(g))return setupSkill()
if(g==0){setup(8,.29,.47,Math.max(17,m*.92+5));b=board=group();b.rotation.y=angle+.47;podium(b,-m*.265-.16,6.2);a.forEach((on,i)=>{let j=i/3|0;if(!on)return;let q=group(b,0,(j-(m-1)/2)*.53,0);q.rotation.y=j%2*PI/2;box(q,[gold,'#ff8851','#ffe39a'][j%3],i%3-1,0,0,.96,.51,2.98,j<m-1?i:null)});info='剩余 '+(3*m-t)+' 块 · 顶层不可抽'}

if(g==2){setup(9.3,.86,.46,15.4);b=board=group();shade(b,0,-1.48,0,7.5,7);ball(b,'#42cc72',0,-.6,0,7.6,2.2,7.5);ball(b,'#aa3051',0,.1,0,6.7,1.3,6.6);ball(b,'#ff7790',0,.68,.7,3.7,.32,3.2);for(let i of [-1,1]){ball(b,'#52dc77',i*1.6,1.14,-2.56,2.36);ball(b,cream,i*1.6,1.56,-1.86,1.48);ball(b,ink,i*1.6,1.92,-1.34,.72);ball(b,'white',i*1.6-.12,2.13,-1.11,.22)}
for(let i=0;i<m;i++){let u=(i/(m-1)-.5)*4.65;ball(b,a.includes(i)?'#bb6879':cream,2.88*Math.sin(u),a.includes(i)?.29:.77,2.8*Math.cos(u),Math.min(1.06,12.5/m),a.includes(i)?.36:1.18,Math.min(1.06,12.5/m),i)}extraCroc(b);info=t<n?'首圈安全 · 放心按':'剩下 '+(m-t)+' 颗牙'}
if(g==3){let d=2.8+3.7*total/limit;podium(b,-4.02,5.5);shade(b,0,-3.85,0,3.3,2);ball(b,red,0,.36,0,d,d*1.12,d);face(b,.33,d*.48,d*.6);ball(b,'#ffb0b5',-d*.24,d*.65,d*.31,d*.13,d*.2,d*.09);disc(b,red,0,.36-d*.56,0,.52,.33);disc(b,cream,0,-d*.56-.53,0,.05,1.62);tick=u=>{b.position.x=Math.sin(u*22)*.14*(total/limit)**4;b.rotation.z=.04*Math.sin(u*2)};info=(total/limit>.78?'快撑不住了！':total/limit>.48?'有点紧了':'还能充气')+' · 每人仅一次 +1'}
if(g==4){let h=.32*total;setup(9,.27,.45,Math.max(15,h*1.8+8));b=board=group( root,0,-h*.5-1,0);podium(b,-.66,6);disc(b,cream,0,-.35,0,5.3,.28);bun(b);function food(x,y,i){foodLayer(b,x,y,i)}a.forEach((x,i)=>food(x,.4+i*.32,i));food(0,h+2,total);aim=b.children.at(-1);tick=u=>aim.position.x=Math.sin(u*(1.65+t*.12))*3;info='已叠 '+total+' 层 · 对准上一层'}



if(g==7){setup(9.5,1.18,.46,15.6);b=board=group();let rows=Math.ceil(m/4);consoleBase(b,rows);for(let i=0;i<m;i++){let x=(i%4-1.5)*1.9,z=(Math.floor(i/4)-(rows-1)*.5)*1.15;for(let j of [-1,1])box(b,'#aab8e9',x+j*.72,.06,z,.28,.36,.6);wire(b,x,z,i)}
info=t<n?'首圈安全 · 剪掉任意线':'引爆线在'+(bad%4<2?'左':'右')+'半边'+(t>=n+2?'，位于第 '+(1+Math.floor(bad/4))+' 排':'')}
if(g==8){setup(m+1.4,1.1,.46,Math.max(9,(m+1)*1.5));b=board=group();islands(b);info='全场剩 '+(moves*n-t)+' 步 · 你有 '+a.filter(v=>v==p).length+' 块地'}
if(g==9)poolTable()
}

function act(i,pos){toast.innerText='';if(phase!='play'||paused)return;beep(420);let lose=false
if(g==0){if(!a[i])return;a[i]=0;let j=i/3|0,row=a.slice(j*3,j*3+3);lose=!row[1]&&(!row[0]||!row[2]);if(t<n&&lose){a[i]=1;return msg('首圈保护 · 换一层抽')}render()}

if(g==2||g==7){if(a.includes(i))return msg('这个已经选过了');a.push(i);if(t==n-1)bad=pick(Array.from({length:m},(_,j)=>j).filter(j=>!a.includes(j)));lose=t>=n&&i==bad;render()}
if(g==3){actionText="充气 +"+i;if(i==1)used[p]=true;a.push(...Array(i).fill(1));lose=a.length>=limit;render()}
if(g==4){let x=aim.position.x;lose=Math.abs(x-(a.at(-1)||0))>1.45+.15*k||Math.abs(x)>2.5;if(t<n&&lose){x=(a.at(-1)||0);lose=false;actionText='首圈救援！'}a.push(x);render();aim.visible=false;if(a.length>=24&&!lose){reason="成功叠满 24 层！";return end([])}}


if(g==8)return walkIsland(i)
if(lose){failure();end()}else {localEffect(i);next(actionText)};actionText=""}
function pointer(e){let q=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-q.left)/q.width*2-1,1-(e.clientY-q.top)/q.height*2),cam);scene.updateMatrixWorld();return ray.intersectObjects(targets,false)[0]}
canvas.onpointerdown=e=>{if(paused||phase!='play'||!e.isPrimary)return;if(g==4)return act(0);let hit=pointer(e);if(!hit)return;let i=hit.object.userData.id;if(g==5)return targetBoat(i);if(g==6)return tapMemory(i);if(g==9){if(a[i].i!=p)return msg('请选择金圈角色');canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,o:a[i],line:box(root,gold,0,.33,0,.13,.13,1)};return}act(i,hit.point)}
function pullVector(e){
 let dx=(drag.x-e.clientX)*scale,dz=(drag.y-e.clientY)*scale/Math.sin(1.08)
 let len=Math.hypot(dx,dz),strength=Math.min(1,len/1.78)
 return {dx:dx/(len||1),dz:dz/(len||1),len,strength}
}
canvas.onpointermove=e=>{
 if(!drag||!e.isPrimary)return
 let {dx,dz,strength}=pullVector(e),{line,o}=drag
 let length=3.4*strength
 line.position.set(o.x+dx*length/2,.25,o.z+dz*length/2)
 line.scale.set(.094,.1,Math.max(.02,length));line.rotation.y=Math.atan2(dx,dz)
}
canvas.onpointercancel=()=>{if(drag)root.remove(drag.line);drag=null}
function poolTable(){
 const lap=Math.floor(t/n)
 setup(9.7,1.08,.456,16.5)
 let b=board=group()
 radius=3.98
 rink(b)
 // Every player breaks from the same spot against the same rack for this lap.
 const slots=[
  [[0,-.52],[-.69,-1.53],[.69,-1.53],[-1.86,-.83],[1.86,-.83],[-1.34,-2.49],[1.34,-2.49]],
  [[-.75,-.47],[.76,-.47],[0,-1.65],[-1.69,-1.54],[1.69,-1.54],[-.72,-2.74],[.72,-2.74]],
  [[-1.23,-.48],[1.23,-.48],[0,-1.8],[-2.23,-1.34],[2.23,-1.34],[-.94,-2.51],[.94,-2.51]]
 ][lap]
 let spots=[[0,2.55],...slots.slice(0,Math.max(3,n-1))]
 a=spots.map(([x,z],j)=>{
  let id=j?(p+1+(j-1)%(n-1))%n:p
  let node=group(b,x,.08,z),bird=pet(node,0,0,0,colors[id],.92,true)
  bird.rotation.x=-.48;shade(node,0,.014,0,.99)
  if(!j){ring(node,'#ff911c',0,.045,0,.68,.108);ring(node,cream,0,.05,0,.81,.032)}
  node.traverse(l=>{if(l.isMesh){l.userData.id=j;targets.push(l)}})
  return {x,z,i:id,v:0,w:0,on:true,q:node}
 })
 info='第 '+(lap+1)+'/3 杆 · 自己出界本杆 0 分'+
 '<div class=poolScores>'+stats.map((s,id)=>'<span class="'+(id==p?'now':'')+'" style="--tint:'+colors[id]+'"><i></i>'+s+'</span>').join('')+'</div>'
}
canvas.onpointerup=e=>{
 if(!drag||paused||e.isPrimary===false)return
 let {dx,dz,len,strength}=pullVector(e),o=drag.o
 canvas.onpointercancel()
 if(len<.12)return
 phase='busy';noise(285,95,.13,'triangle',.21)
 o.v=dx*strength*.315;o.w=dz*strength*.315
 let steps=0,contacts=new Set(),outs=0
 tick=()=>{
  for(let sub=0;sub<3;sub++){
   steps++
   for(let u of a)if(u.on){
    u.x+=u.v;u.z+=u.w;u.v*=.962;u.w*=.962
   }
   for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){
    let u=a[i],v=a[j]
    if(!u.on||!v.on)continue
    let x=v.x-u.x,z=v.z-u.z,d=Math.hypot(x,z)||.001
    if(d>=.96)continue
    x/=d;z/=d
    let penetration=(.96-d)*.5
    u.x-=x*penetration;u.z-=z*penetration;v.x+=x*penetration;v.z+=z*penetration
    let force=((u.v-v.v)*x+(u.w-v.w)*z)*.98
    if(force<=0)continue
    u.v-=force*x;u.w-=force*z;v.v+=force*x;v.w+=force*z
    if(!contacts.has(v)&&v!==o||!contacts.has(u)&&u!==o)noise(520,250,.1,'triangle',.18)
    if(v!==o)contacts.add(v)
    if(u!==o)contacts.add(u)
   }
   for(let u of a)if(u.on){
    u.q.position.set(u.x,.08,u.z)
    if(Math.hypot(u.x,u.z)>radius){
     u.on=false;u.q.visible=false
     if(u!==o){contacts.add(u);outs++;noise(730,1450,.19)}
     else noise(240,65,.28)
    }
   }
  }
  if(steps<135&&a.some(u=>u.on&&Math.hypot(u.v,u.w)>.002))return
  tick=()=>{}
  let points=o.on?contacts.size+2*outs:0
  let why=!o.on?'自己出界，本杆无分':!contacts.size?'没碰到对手':'撞到 '+contacts.size+' 只 · 撞出 '+outs+' 只'
  finishSkill(points,why,!points)
 }
}


const stage=dom.querySelector('main'),music=new Audio(track.replace('data:application/octet-stream;base64,','data:audio/mpeg;base64,'))
music.loop=true;music.volume=.38
let unlocked=false,clock=0,dt=0,last=0,particles=[],stats=[],task={},timer=0,fxClock=0,actionText='',reason='',feedback,actor,autoResume=false
const animal=['红熊','蓝鲸','黄鸭','绿蛙','粉兔','紫猫','橙狐','黑熊'],emoji=['🐻','🐳','🐥','🐸','🐰','🐱','🦊','🐼']
function unlock(){if(suspended||disposed)return;unlocked=true;if(sound&&music.paused&&!document.hidden)music.play().catch(()=>{});if(ac?.state=='suspended')ac.resume()}
function mute(el){sound=!sound;if(sound)unlock();else music.pause();el.innerText=sound?'♫':'静音'}
function soundBtn(){return btn(sound?'♫':'静音','mute(this)','plain corner right')}
function chromeUI(){return btn('退出','confirmHome()','plain corner')+soundBtn()}
function noise(f,z,len=.22,kind='sine',vol=.13,delay=0){
 if(!sound)return;try{ac??=new AudioContext();const at=ac.currentTime+delay,o=ac.createOscillator(),v=ac.createGain();o.type=kind;o.frequency.setValueAtTime(f,at);o.frequency.exponentialRampToValueAtTime(z,at+len);v.gain.setValueAtTime(vol,at);v.gain.exponentialRampToValueAtTime(.0001,at+len);o.connect(v);v.connect(ac.destination);o.start(at);o.stop(at+len)}catch{}
}
function hitFX(fail=false){if(fail){noise(290,42,.72,'sawtooth',.14);noise(100,29,.5,'triangle',.45);noise(450,66,.52,'square',.06,.25);navigator.vibrate?.([70,60,100]);music.volume=.09}else{noise(370,980,.15);noise(800,1350,.17,'sine',.09,.09);navigator.vibrate?.(14)}}
function theme(i){
 const palette=[['#ffbd76','#fff2c8'],['#57c5f9','#e2ffff'],['#4cceb7','#fcf3ae'],['#eb96ba','#ffebd2'],['#ffc669','#fff8da'],['#39bdef','#9afaff'],['#9c95ff','#dfe7ff'],['#8da1db','#ffcbab'],['#58cdf5','#b5fff2'],['#75bbff','#dcfafa']][i]||['#48c4f7','#c9f8ff']
 stage.style.setProperty('--sky',palette[0]);stage.style.setProperty('--low',palette[1])
 dom.querySelector('#sky').innerHTML=Array.from({length:12},(_,j)=>'<i style="width:'+(4+j%3)+'dvh;height:'+(2+j%3)+'dvh;left:'+((j%2?81:-10)+j%4*2)+'%;top:'+(9+j*7.4)+'%;animation-delay:-'+j+'s"></i>').join('')+Array.from({length:16},(_,j)=>'<span style="left:'+((j*61+7)%96)+'%;top:'+((j*47+8)%91)+'%;animation-delay:-'+j*.43+'s">'+(j%3?'✦':'·')+'</span>').join('')
}
function ring(b,c,x,y,z,R,h=.04){let key='r'+R+'_'+h;if(!geo[key])geo[key]=new T.TorusGeometry(R,h,10,56);let o=mesh(b,key,c,x,y,z,1);o.rotation.x=PI/2;return o}
function shade(b,x,y,z,w,d=w){let o=disc(b,'#193857',x,y,z,w,.012,d);o.castShadow=false;o.material=mat.sh??=new T.MeshBasicMaterial({color:'#143851',transparent:true,opacity:.18,depthWrite:false});return o}
function podium(b,y,w){disc(b,'#066d92',0,y-.36,0,w,.45);disc(b,'#15afd0',0,y-.18,0,w+.1,.32);disc(b,'#ffdd83',0,y,0,w,.15);disc(b,cream,0,y+.1,0,w-.26,.08);for(let i=0;i<26;i++){let u=i*PI/13;ball(b,cream,w*.5*Math.sin(u),y-.19,w*.5*Math.cos(u),.145)}}
function menu(){theme(-1);ui.innerHTML=partyButton()+soundBtn()+'<header><small class=logo>★　PARTY CLUB　★</small><h1>轮到你啦！</h1></header><footer><div class=ticket><div style="font-size:2.05dvh">几位玩家一起玩？</div><div class=row>'+Array.from({length:7},(_,i)=>btn(i+2,'playerCount('+(i+2)+')',n==i+2?'on':'')).join('')+'</div>'+btn(perks.game!=null?'开玩 · '+names[perks.game]:'随机开玩　➜','draw()','go')+'<div class=row>'+btn(perks.game!=null?'指定游戏':'自由选游戏','list()')+btn('5 局锦标赛','startTournament()')+'</div></div></footer>'}
function clearFx(){feedback=null;dom.querySelector('#fx').innerHTML='';toast.innerText='';canvas.style.transform='';music.volume=.38}
function burst(label,sub,fail=false){
 let out=(fail?'<div class=warning></div>':'')+'<div class=stamp><strong class=verdict>'+label+'</strong><b>'+sub+'</b></div>'
 for(let j=0;j<42;j++){let u=j*2.4,d=10+rand(30);out+='<i class=burst style="width:'+(5+rand(8))+'px;height:'+(7+rand(13))+'px;background:'+(fail?pick(['#ff4842','#ff8d28','#ffe29a']):pick([gold,blue,cream,'#00cf92']))+';--x:'+Math.sin(u)*d+'dvh;--y:'+Math.cos(u)*d+'dvh"></i>'}
 dom.querySelector('#fx').innerHTML=out;fxClock=clock;feedback=fail?'bad':'good';hitFX(fail)
}
function nextPlayer(){
 if(g==9||g==1){
  let step=t+1,lap=Math.floor(step/n)
  return (first+lap+step%n)%n
 }
 let j=p;for(let z=0;z<n;z++){j=(j+1)%n;if(g==8&&!near(task.cells[j]).some(i=>land(i,j)))continue;return j}return p}
function hud(){
 stage.style.setProperty('--pc',colors[p]);let ready=phase=='ready',up=nextPlayer(),who=p+1,brief=series?'锦标赛 '+round+'/5'+(turnBonus[p]?' · 双倍':''):task.laps?'第 '+(1+Math.floor(t/n))+'/'+task.laps+' 轮 · '+stats[p]+' 分':'第 '+(t+1)+' 手'
 ui.innerHTML=chromeUI()+'<header><h2>'+names[g]+'</h2><div class=turn><div class=badge>'+who+'</div><div><small>'+brief+' · '+animal[p]+'</small><b>'+(ready?'请交给 ':'正在操作 · ')+who+' 号</b></div><em>'+(task.laps&&t+1===task.laps*n?'最后一手':('下一位 '+(up+1)+' 号 '+emoji[up]))+'</em></div></header><footer><div class=hint><div id=status>'+info+'</div><p id=guide>'+(g==8?islandHint():rules[g])+'</p></div>'+(ready?btn(who+' 号准备好了　➜','beginTurn()','go pass'):controls())+'</footer>'
}
function beginTurn(){if(phase!='ready'||paused)return;phase='play';hud();noise(310,680);task.begin?.()}
function controls(){
 if(g==1)return '<button class="go hold" data-hold>按住蓄力 · 松开跳</button>'
 if(g==5)return '<div class="row guns">'+btn('轻炮 · 1 伤害','fireCannon(false)')+btn('重炮 · 2 伤害','fireCannon(true)')+'</div>'
 if(g==3)return '<div class=row>'+[1,2,3,5].map(j=>'<button '+(j==1&&used[p]?'disabled':'')+' data-action="act('+j+')">+'+j+'</button>').join('')+'</div>'
 if(g==4)return btn('放下食材','act(0)','go')
 if(g==0)return btn('↻　转动积木塔','rotateTower()','plain')
 return ''
}
function next(label,sub,fail=false){
 phase='busy';burst(label||['抽出来了！','','安全！','还没爆！','接住了！','','','剪对了！','占领成功！','漂亮一击！'][g],sub||((p+1)+' 号完成 · 接下来 '+(nextPlayer()+1)+' 号'),fail)
 let id=nextPlayer();t++;later(()=>{p=id;phase='ready';clearFx();render();hud()},fail?1500:970)
}
function end(winners=null){
 if(phase=='end'||phase=='party')return
 phase='end';let win=winners!==null,title=win?(winners.length?winners.length==n?'全员平局':winners.map(i=>i+1).join('、')+' 号获胜！':'全员平局'):(p+1)+' 号中招啦！'
 let why=reason||['下层失去支撑，积木塔倒了！','','按到了鳄鱼的痛牙！','最后一泵把气球撑爆了！','食材偏出，汉堡倒了！','','','剪到了引爆线！','领地最多的玩家获胜','每人三杆，总分最高获胜'][g]
 burst(win?'比赛结束！':(p+1)+' 号失手！',why,!win)
 partyEnd(winners,title,why)
}
function finishSkill(points,why,fail=false){
 phase='busy';stats[p]+=points
 let more=t+1<n*task.laps
 if(more)return next(fail?'哎呀，失手了！':'+'+points+' 分',(p+1)+' 号 · '+why,fail)
 burst(fail?'哎呀，失手了！':'+'+points+' 分',(p+1)+' 号 · '+why,fail)
 later(()=>{reason=g==9?'每人三杆，累计得分最高获胜':'每人 '+task.laps+' 次挑战，累计得分最高获胜';end(stats.flatMap((v,i)=>v==Math.max(...stats)?[i]:[]))},1400)
}
function status(s){info=s;let el=dom.querySelector('#status');if(el)el.innerHTML=s}
function frame(u){
 dt=Math.min(.05,(u-last)/1000);last=u
 if(disposed)return;if(!suspended&&!paused&&!document.hidden){clock+=dt;flush();tick(clock);let f=clock-fxClock;if(feedback){let b=feedback=='bad';canvas.style.transform=f<.55?(b?'translate('+Math.sin(f*83)*9*(1-f/.55)+'px,'+Math.cos(f*64)*5*(1-f/.55)+'px)':'scale('+(1+.035*Math.sin(f*PI/.55))+')'):'';if(f>.56)feedback=null}}
 if(!suspended)r.render(scene,cam);raf=requestAnimationFrame(frame)
}


function setupSkill(){
 if(g==1){task={laps:3,spans:task.spans,step:0};return penguin()}
 task={laps:n<=3?3:n<=5?2:1,step:0};if(g==5){if(t)a=a.map(h=>h||2);seaBattle()}if(g==6)memory()}
function ice(b,x,y,z,w){
 let q=group(b,x,y,z);mesh(q,'hex','#249bc9',0,-.39,0,w*.9,.51,w*.9);mesh(q,'hex','#7fdfff',0,-.17,0,w,.36,w);mesh(q,'hex','#f2ffff',0,0,0,w,.13,w);return q
}
function water(){
 disc(root,'#277bcc',0,-.96,0,9.3,.5,7.7);disc(root,'#23c2eb',0,-.69,0,9.3,.15,7.7)
 for(let j=0;j<32;j++){let x=Math.sin(j*2.4)*(2+j%3),z=Math.cos(j*2.4)*(1.4+j%3);ball(root,'#c5ffff',x,-.61,z,.12+(j%4)*.14,.035,.1)}
 for(let j=0;j<5;j++)ice(root,(j-2)*1.35,-.2-(j%2)*.3,-2.65+Math.abs(2-j)*.16,1.58-j%2*.5)
}
function penguin(){
 setup(10,.62,.46,13.8);water()
 let q=task,lap=Math.floor(t/n),span=q.spans[lap],goal=span-3.35
 q.max=7.55;q.span=span;q.margin=[1.15,.88,.66][lap]-.022*k
 q.center=q.margin*.365;q.rate=[.68,.87,1.06][lap]+.012*k;q.power=0
 const target=group(root,goal,0,.51)
 ice(root,-3.35,0,.51,2.48);ice(target,0,0,0,q.margin*2.31)
 disc(target,'#18bf87',0,.1,0,q.margin*2,.08)
 disc(target,gold,0,.16,0,q.center*2,.055)
 disc(target,cream,0,.195,0,q.center*.87,.024)
 q.hero=pet(root,-3.35,.06,.51,'#18314f',1.5,true);q.hero.rotation.y=1;let shadow=shade(root,-3.35,.078,.51,1.6,1.15)
 let mast=group(target,0,.06,-.48);disc(mast,'#24618a',0,1,0,.075,2);ball(mast,gold,0,2,0,.2);box(mast,red,.43,1.6,0,.83,.48,.09);box(mast,cream,.4,1.6,.058,.12,.36,.04)
 let targetWidth=200*q.margin/q.max
 info='第 '+(lap+1)+'/3 轮 · '+['宽冰台','冰台缩小，蓄力加速','移动冰台，松手锁定'][lap]+
 '<div class="meter jumpGauge"><i id=zone style="width:'+targetWidth+'%;left:'+100*(span-q.margin)/q.max+'%"></i><b id=needle></b></div>'
 q.begin=()=>q.epoch=clock
 tick=u=>{
 if(q.landed)return
 if(lap===2&&phase=='play'&&!q.jumping){
  q.span=span=q.spans[lap]+.43*Math.sin((u-q.epoch)*2.7)
  target.position.x=span-3.35
  let zone=dom.getElementById('zone')
  if(zone)zone.style.left=100*(span-q.margin)/q.max+'%'
 }
 if(q.jumping){let f=Math.min(1,(u-q.jumping)/.72),hit=Math.abs(q.power*q.max-span)<=q.margin
 q.hero.position.x=-3.35+q.power*q.max*f;q.hero.position.y=.15+Math.sin(f*PI)*2.6;q.hero.rotation.z=-Math.sin(f*PI)*.5;shadow.position.x=q.hero.position.x;shadow.position.y=f<.12?.08:f>.87&&hit?.215:-.59
 if(f>=1){q.jumping=0;q.landed=hit;let err=q.power*q.max-span,points=hit?(Math.abs(err)<=q.center?3:2):0
 if(!hit){q.splash=u;for(let i=0;i<10;i++)ball(q.hero,'#a5faff',Math.cos(i*2.4),.95+i%3*.2,Math.sin(i*2.4),.19)}
 finishSkill(points,hit?(points==3?'正中靶心！':'稳稳落地！'):err<0?'跳短了，掉进水里':'跳过头了，掉进水里',!hit)}return}
 if(q.splash){q.hero.position.y=-Math.min(2,(u-q.splash)*4);return}
 if(q.hold){q.power=1-Math.abs(1-((u-q.hold)*q.rate)%2);let el=dom.querySelector('#needle');if(el)el.style.left=q.power*100+'%';q.hero.scale.y=1.5-q.power*.48}else q.hero.position.y=.08+Math.sin(u*4)*.038
 }}
function charge(e){if(!e.isPrimary||phase!='play'||paused||task.hold)return;e.target.setPointerCapture(e.pointerId);task.power=0;task.hold=clock;noise(250,550)}
function cancelCharge(){
 task.hold=0
 if(g==1&&task.hero){task.hero.scale.y=1.5;let el=dom.getElementById('needle');if(el&&phase=='play')el.style.left='0%'}
}
function jump(){if(!task.hold||paused||phase!='play')return;phase='busy';cancelCharge();task.jumping=clock;noise(170,1050,.39)}
function seaBattle(){
 setup(10,.78,.448,17.6)
 if(!t)a=Array(n).fill(2)
 const q=task={laps:n==2?4:n<=4?3:2,boats:[],offset:1,aiming:false,flight:null,selected:(p+1)%n}
 let deck=group(),ocean=group(),waves=[]
 disc(ocean,'#1973ad',0,-.46,0,10.12,.76,11.5)
 disc(ocean,'#16bfdb',0,-.08,0,10.22,.13,11.64)
 ring(ocean,'#7eedee',0,0,0,4.87,.04).scale.y=1.13
 for(let i=0;i<52;i++){let u=i*2.4,d=1.7+(i%9)*.36
 let w=ball(ocean,i%3?'#7eeaf2':'#d6fff8',Math.sin(u)*d,.002,Math.cos(u)*d*1.08,.16+.09*(i%5),.044,.073);waves.push(w)}
 for(let s of [-1,1]){
 let is=group(ocean,s*3.93,0,2.46);ball(is,'#ffcf73',0,.02,0,2.05,.62,2.53);ball(is,'#96d840',.09,.26,0,1.4,.4,1.54)
 let trunk=group(is,0,.34,.1);trunk.rotation.z=-s*.17
 disc(trunk,'#ad5b2d',0,.79,0,.215,1.6)
 for(let j=0;j<7;j++){let leaf=group(trunk,0,1.54,0);leaf.rotation.y=j*.898;ball(leaf,j%2?'#1daa76':'#77df35',0,0,.53,.52,.24,1.6).rotation.x=.22}
 for(let j of [-1,1])ball(trunk,'#a4532c',j*.17,1.35,.19,.35)
 }
 for(let j=0;j<6;j++)box(deck,j%2?'#d87939':'#ffac4b',(j-2.5)*.73,.13,4.37,.7,.29,2.58)
 for(let s of [-1,1])for(let z of [3.42,5.3]){disc(deck,'#7c4034',s*2,.32,z,.36,.91);disc(deck,cream,s*2,.61,z,.384,.14)}
 let base=group(deck,0,.34,4.18);disc(base,ink,0,.14,0,2.18,.32);disc(base,colors[p],0,.39,0,1.94,.38);ring(base,gold,0,.59,0,.92,.065)
 for(let s of [-1,1]){ball(base,ink,s*1.42,.24,.48,.53);ball(base,ink,s*1.38,.26,-.23,.49);ball(base,cream,s*1.48,.35,.61,.11)}
 let cannon=group(base,0,.83,0),tube=group(cannon);tube.rotation.x=PI/2+.36
 ball(tube,'#293e57',0,0,0,1.11);disc(tube,'#253756',0,-.71,0,.92,1.45);disc(tube,gold,0,-1.35,0,1.11,.29);disc(tube,'#111c39',0,-1.51,0,.84,.046);disc(tube,'#ef8740',0,-.47,0,.97,.13)
 for(let s of [-1,1])disc(cannon,gold,s*.53,0,0,.56,.14).rotation.z=PI/2
 let count=n-1,rows=count>3?2:1,back=Math.ceil(count/rows),size=n<=3?1.34:n<=4?1.12:n<=7?.99:.89
 for(let j=0;j<count;j++){
 let id=(p+j+1)%n,far=j<back,col=far?j:j-back,len=far?back:count-back
 let x=(col-(len-1)/2)*Math.min(3.24,8.55/len),z=rows==1?-1.55:far?-3.02:.48
 let ship=group(root,x,0,z);ship.scale.setScalar(size)
 let c=colors[id];shade(ship,0,.012,0,2.04,1.65)
 ball(ship,'#85402a',0,.23,0,2.08,.84,1.56);disc(ship,'#ffad4f',0,.48,0,2.03,.22,1.58)
 disc(ship,c,0,.57,0,2.11,.18,1.64);disc(ship,'#ffdc8a',0,.68,0,1.79,.08,1.37)
 for(let s of [-1,1]){ball(ship,ink,.64*s,.41,.56,.24);ball(ship,gold,.64*s,.41,.605,.175)}
 let pirate=pet(ship,0,.68,.06,c,.94);pirate.rotation.x=-.27
 disc(pirate,ink,0,1,0,1.22,.14);disc(pirate,ink,0,1.14,0,.95,.26);ball(pirate,cream,0,1.14,.47,.23,.21,.09)
 let marker=ring(ship,'#fff593',0,.071,0,1.13,.088);marker.scale.y=.91
 ship.traverse(o=>{if(o.isMesh){o.userData.id=id;targets.push(o)}})
 q.boats.push({id,x,z,ship,pirate,marker})
 }
 let cross=group(root);ring(cross,cream,0,0,0,.45,.056).rotation.x=-.78
 for(let j=0;j<4;j++){let line=box(cross,red,0,0,0,.34,.09,.09);let u=j*PI/2;line.position.set(.48*Math.cos(u),.48*Math.sin(u)*.71,.48*Math.sin(u)*.7);line.rotation.order='XZY';line.rotation.x=.78;line.rotation.z=u}
 let ballShot=ball(root,ink,0,0,0,.54);ballShot.visible=false
 let dots=Array.from({length:8},()=>ball(root,'#fffaaf',0,0,0,.105))
 let spray=Array.from({length:22},(_,i)=>{let v=ball(root,i%3?'#e3ffff':'#53d8ff',0,0,0,.135+i%4*.056);v.visible=false;return v})
 let flash=ball(root,'#ffe585',0,0,0,.9);flash.visible=false
 q.cross=cross;q.cannon=cannon;q.shot=ballShot
 info='每人 '+q.laps+' 炮 · 按伤害计分 · 击沉加 1 分'
 q.begin=()=>{q.aiming=true;q.since=clock;targetBoat(q.selected)}
 const labels=dom.getElementById('boats')
 labels.innerHTML=q.boats.map(b=>'<button id="boat'+b.id+'" data-action="targetBoat('+b.id+')" style="--boat:'+colors[b.id]+'"></button>').join('')
 q.boats.forEach(b=>b.tag=dom.getElementById('boat'+b.id))
 function place(b){
 let v=new T.Vector3(b.x,0.05+size*1.95,b.z-.28).project(cam)
 b.tag.style.left=(v.x+1)*50+'%';b.tag.style.top=(1-v.y)*50+'%'
 let s=(b.id+1)+'号 <span>'+(a[b.id]==2?'♥♥':a[b.id]?'♥♡':'×')+'</span>'
 if(b.text!=s)b.tag.innerHTML=b.text=s
 b.marker.visible=b.id==q.selected;b.tag.classList.toggle('marked',b.marker.visible)
 }
 function curve(v,from,to,f){v.lerpVectors(from,to,f);v.y+=Math.sin(f*PI)*1.88}
 tick=u=>{
 waves.forEach((o,i)=>o.scale.x=.27+.18*Math.sin(i+u*2))
 for(let b of q.boats){b.ship.position.y=.04+.05*Math.sin(u*3+b.id);b.ship.rotation.z=.044*Math.sin(u*2.9+b.id);place(b)}
 let b=q.boats.find(b=>b.id==q.selected),f=q.flight
 if(!f){
 if(q.aiming)q.offset=Math.cos((u-q.since)*(2.52+.13*k+.18*Math.floor(t/n)))
 let dx=q.offset*1.13,tx=b.x+dx
 q.impact=new T.Vector3(tx,.54,b.z)
 cannon.rotation.y=Math.atan2(-tx,4.18-b.z);cross.position.set(tx,1.15,b.z+.62)
 let col=Math.abs(q.offset)<.255?'#ffbc18':Math.abs(q.offset)<.57?'#24f08c':cream
 cross.children[0].material=mat[col]??=new T.MeshBasicMaterial({color:col});cross.visible=q.aiming
 q.muzzle=tube.localToWorld(new T.Vector3(0,-1.53,0))
 dots.forEach((o,j)=>{o.visible=q.aiming;curve(o.position,q.muzzle,q.impact,(j+1)/10)})
 let needle=dom.getElementById('sight');if(needle)needle.style.left=(49+q.offset*48)+'%'
 return
 }
 let elapsed=u-f.at,h=Math.min(1,elapsed/.64)
 dots.forEach(o=>o.visible=false);cross.visible=false;ballShot.visible=h<1
 cannon.position.z=.34*Math.sin(Math.min(1,h*2)*PI)
 flash.visible=elapsed<.14;flash.position.copy(f.from);flash.scale.setScalar(1.3-h*3)
 curve(ballShot.position,f.from,f.to,h)
 if(h<1)return
 if(!f.landed){
 f.landed=true;let hit=f.damage>0
 a[b.id]=Math.max(0,a[b.id]-f.damage);f.sunk=!a[b.id]
 f.points=f.damage+(f.sunk?1:0)
 noise(hit?160:430,hit?32:76,.42,'triangle',.4);if(hit)navigator.vibrate?.(50)
 }
 let v=Math.min(1,(elapsed-.64)/.76)
 if(f.damage){b.ship.rotation.z=(f.sunk?1.65:.47)*Math.sin(v*(f.sunk?1.57:PI));b.ship.position.y=(f.sunk?-2.75*v*v:.48*Math.sin(v*PI));b.pirate.position.y=.68+Math.sin(v*PI)*1.46}
 spray.forEach((o,i)=>{let rad=v*(.74+i%4*.4);o.visible=v<1;o.position.set(f.to.x+rad*Math.sin(i*2.4),.11+Math.sin(v*PI)*(1+i%5*.39),f.to.z+rad*Math.cos(i*2.4))})
 if(v>.38&&!f.paid){
 f.paid=true;let id=b.id+1,why=f.sunk?id+' 号沉船！额外 +1':f.damage?id+' 号还剩 1 颗心':'炮弹落水，'+id+' 号逃过一劫'
 finishSkill(f.points,why,!f.damage)
 }
 }
 tick(clock)
}
function targetBoat(id){
 if(phase!='play'||paused||g!=5||!task.aiming)return
 task.selected=id;noise(360,700,.09)
 info='<div>瞄准 '+(id+1)+' 号 · 还剩 '+a[id]+' 颗心</div><div class="meter aimbar"><i></i><b id=sight></b></div>'
 status(info);tick(clock)
}
function fireCannon(heavy){
 let q=task;if(g!=5||phase!='play'||paused||!q.aiming)return
 phase='busy';q.aiming=false
 let hit=Math.abs(q.offset)<=(heavy?.255:.57),b=q.boats.find(v=>v.id==q.selected)
 q.flight={at:clock,from:q.muzzle.clone(),to:hit?new T.Vector3(b.x,.5,b.z):new T.Vector3(b.x+Math.sign(q.offset)*1.13,0,b.z+1.14),damage:hit?(heavy?2:1):0}
 noise(185,32,.37,'sawtooth',.26);noise(880,120,.42,'sine',.08);navigator.vibrate?.(26)
 dom.querySelectorAll('.guns button').forEach(b=>b.disabled=true)
}

function memory(){
 setup(9.55,.96,.465,15);let q=task;q.pads=[];q.seq=[];q.lit=-1;q.round=0
 water();let size=3+Math.floor(t/n)+Math.min(1,k);for(let i=0;i<size;i++){let j=rand(6);if(j==q.seq.at(-1))j=(j+1+rand(5))%6;q.seq.push(j)}
 for(let i=0;i<6;i++){let x=(i%3-1)*2.67,z=i<3?-1.22:1.63,b=ice(root,x,0,z,2.84);let pad=disc(b,['#ff5a5e','#ffb124','#37cb95','#39a0fa','#a86afa','#f578b2'][i],0,.12,0,2.13,.18);let bird=pet(b,0,.24,0,ink,1.12,true);bird.rotation.x=-.28;let halo=ring(b,cream,0,.26,0,1.09,.105);q.pads.push({b,pad,bird,halo});b.traverse(o=>{if(o.isMesh){targets.push(o);o.userData.id=i}})}
 info='记住 '+size+' 次闪光 · 按顺序点企鹅'
 q.begin=()=>{q.show=true;q.time=clock+.48;status('先看闪光　·　共 '+size+' 次')}
 tick=u=>{if(q.show&&u>=q.time){if(q.lit!=-1){q.lit=-1;q.time=u+.18}
 else if(q.round==size){q.show=false;q.input=true;status('轮到你点　·　0 / '+size);noise(520,1120)}
 else{q.lit=q.seq[q.round++];q.time=u+.61-.04*k;noise(320+q.lit*90,390+q.lit*90,.29)}}
 for(let [i,v] of q.pads.entries()){let active=q.lit==i;v.b.position.y=active?.46:0;v.pad.scale.y=active?.38:.18;v.halo.visible=active;v.bird.position.y=active?.46:.23;v.bird.rotation.z=active?.15*Math.sin(u*23):0}}
}
function tapMemory(i){
 let q=task;if(!q.input)return msg('先看完，再按顺序点')
 q.input=false;q.lit=i
 if(i!=q.seq[q.step]){q.lit=q.seq[q.step];return finishSkill(q.step,'顺序错了，亮起的是正确位置',true)}
 q.step++;noise(320+i*90,390+i*90,.3);status('答对了　·　'+q.step+' / '+q.seq.length)
 if(q.step==q.seq.length)return finishSkill(q.step+2,'全部记对，额外 +2')
 later(()=>{q.input=true;q.lit=-1},210)
}


function foodLayer(b,x,y,i){
 let q=group(b,x,y,0),w=2.9+k*.3
 if(i%4==0){disc(q,'#59b83f',0,0,0,w,.23);for(let j=0;j<16;j++)ball(q,j%2?'#7ace39':'#9de647',Math.cos(j*PI/8)*w*.46,0,Math.sin(j*PI/8)*w*.46,.54,.27,.57)}
 if(i%4==1){disc(q,'#74341e',0,0,0,w,.32);ring(q,'#aa582b',0,.033,0,w*.481,.08);for(let j=-2;j<=2;j++)box(q,'#4c2017',0,.161,.46*j,w*.67,.025,.135)}
 if(i%4==2){disc(q,'#e93826',0,0,0,w,.27);disc(q,'#ff8560',0,.15,0,w*.86,.04);for(let j=0;j<7;j++)ball(q,'#ffdaa2',Math.sin(j*.9)*.82,.18,Math.cos(j*.9)*.82,.17,.02,.1)}
 if(i%4==3){let o=box(q,'#ffb315',0,0,0,w*.9,.22,w*.9);o.rotation.y=.37;for(let j of [-1,1])ball(q,gold,j*w*.36,-.1,w*.36,.3,.38,.26)}
}
function consoleBase(b,rows){
 let h=rows*1.15+.82
 box(b,'#344161',0,-.62,0,8.26,.9,h+.27);box(b,'#19283c',0,-.17,0,8,.35,h)
 for(let x of [-3.9,3.9])for(let z of [-h*.46,h*.46])disc(b,'#96b5bc',x,.04,z,.19,.12)
 box(b,'#253853',0,-.22,-h*.5-.43,4,.61,1.12)
 for(let i=-2;i<=2;i++){disc(b,t<n?'#2eed97':'#ff4c29',i*.61,.14,-h*.5-.4,.39,.14);ball(b,cream,i*.61-.04,.23,-h*.5-.43,.12)}
}
function wire(b,x,z,i){
 if(a.includes(i)){for(let s of [-1,1])box(b,'#bd8d54',x+s*.42,.25,z,.39,.12,.12).rotation.y=s*.42;return}
 let q=group(b,x,.16,z)
 for(let j=0;j<5;j++){let u=(j-2)*.29;box(q,colors[i%4],u,.26-.6*u*u,0,.36,.25,.29,i).rotation.z=-u}
 for(let j of [-1,1])disc(q,cream,j*.7,.22,0,.105,.02)
}
function islands(b){
 let h=a.length/m;box(b,'#318ed6',0,-.64,0,m+.42,.84,h+.42);box(b,'#5ed5f0',0,-.24,0,m+.45,.2,h+.45)
 a.forEach((v,i)=>{let x=i%m-(m-1)/2,z=Math.floor(i/m)-(h-1)/2
 box(b,v<0?(land(i)?cream:'#79bba7'):colors[v],x,v<0?0:.13,z,.93,.43,.93,i)
 if(land(i)){
  if(v===-1)disc(b,'#ffb11b',x,.237,z,.34,.05,.34,i)
  else ring(b,'#fffdf2',x,.374,z,.252,.062)
 }
 if(v>=0&&task.cells[v]===i){
  let q=pet(b,x,.34,z,colors[v],.71);q.rotation.x=-.54
  if(v===p){
   task.pawn=q
   ring(b,'#ffdc39',x,.37,z,.442,.049)
   let crown=group(q,0,1.11,0)
   disc(crown,gold,0,0,0,.68,.18)
   for(let j of [-1,0,1])ball(crown,'#ffea65',j*.24,.125,0,.18,j?.32:.46,.18)
  }
  q.traverse(o=>{if(o.isMesh){o.userData.id=i;targets.push(o)}})
 }
 })
}
function rink(b){
 let w=radius*2;disc(b,'#207fbd',0,-.35,0,w,.6);disc(b,'#c6f6ff',0,0,0,w,.15);ring(b,'#fc5266',0,.085,0,Math.max(.1,radius-.12),.06);ring(b,'#45b3da',0,.079,0,Math.max(.1,radius*.37),.04);box(b,'#79d2f4',0,.079,0,w,.01,.072)
 for(let j=0;j<14;j++){let u=j*PI/7;disc(b,cream,Math.sin(u)*radius*.93,.087,Math.cos(u)*radius*.93,.09,.02)}
}
function failure(){
 let start=clock,parts=board.children.map(o=>[o,o.position.clone(),Math.random()-.5,Math.random()-.5]),jaw
 if(g==2){jaw=group(root,0,0,-2.1);ball(jaw,'#34c66b',0,0,2.3,7.36,2.18,6.7);for(let s of [-1,1])ball(jaw,'#155d48',s*1.04,.93,3.78,.48,.26,.55)}
 tick=()=>{let f=Math.min(1,(clock-start)/.89)
 if(g==3)root.scale.setScalar(f<.2?1+f:0)
 else if(g==2){jaw.rotation.x=-1.5*Math.max(0,1-f*4);jaw.position.y=1.25+Math.abs(Math.sin(12*f))*(1-f)}
 else if(g==7){root.scale.setScalar(Math.max(.01,1-2.7*f));root.rotation.y=f*4}
 else for(let [o,v,x,z] of parts){o.rotation.z=x*f*5;o.position.set(v.x+x*f*7,v.y+f*(2+z*4)-f*f*10,v.z+z*f*6)}
 }}

function bun(b){
 let w=3+k*.3;ball(b,'#ed872c',0,-.029,0,w,.6,w);disc(b,'#ffc967',0,.09,0,w*.97,.23);disc(b,'#f2a147',0,.21,0,w*.9,.022)
 for(let i=0;i<18;i++){let x=Math.sin(i*2.4)*Math.sqrt(i)*.29,z=Math.cos(i*2.4)*Math.sqrt(i)*.29;ball(b,cream,x,.265,z,.14,.103,.072).rotation.y=i}
 for(let i of [-1,1]){let q=group(b,i*2.15,-.37,-.64);disc(q,red,0,.44,0,.56,.83);ball(q,red,0,.82,0,.56,.28,.56);disc(q,gold,0,1,0,.18,.26);disc(q,cream,0,.46,0,.573,.29)}
}
function localEffect(i){
 let at=clock
 if(g==4){let item=board.children.at(-2),y=item.position.y
 tick=u=>{let f=Math.min(1,(u-at)*3.8);item.position.y=y+1.54*(1-f*f);item.scale.y=1-.18*Math.sin(PI*f);if(f==1){noise(135,50,.18,'triangle',.32);tick=()=>{}}}}
 if(g==0){let j=Math.floor(i/3),q=group(board,0,(j-(m-1)*.5)*.53,0);q.rotation.y=j%2*PI/2;let o=box(q,[gold,'#ff8851','#ffe39a'][j%3],i%3-1,0,0,.96,.51,2.98);tick=u=>{let f=Math.min(1,(u-at)*2.3);o.position.z=5*f;o.position.y=-3*f*f;o.scale.multiplyScalar(f>.68?.76:1);board.rotation.z=.035*Math.sin(f*PI*4)*(1-f)}}
 if(g==3){let old=tick;tick=u=>{old(u);let f=Math.min(1,(u-at)*2);bump(f)};noise(130,530,.3,'triangle',.19)}
 if(g==2){let spin=board;tick=u=>{let f=Math.min(1,(u-at)*2.2);spin.rotation.y=.08*Math.sin(f*PI*3)*(1-f)}}
 if(g==7)noise(870,95,.13,'sawtooth',.06)
}
function bump(f){board.scale.setScalar(1-.1*Math.cos(f*PI*3)*(1-f))}
function extraCroc(b){for(let s of [-1,1]){for(let j=0;j<3;j++)ball(b,'#78e57b',s*(3.62-.22*j),-.08,.4+j*.6,.4,.35,.44);let q=group(b,s*3.4,-.42,1.3);ball(q,'#31b456',0,0,0,1.22,.84,1.72);for(let j=-1;j<=1;j++)ball(q,cream,j*.29,.04,.72,.23,.3,.54)}for(let j=-1;j<=1;j++)ball(b,'#ff93a7',j*.53,.789,1.45,.47,.08,.4)}



// Party settings persist on this device. Perks belong to the current group only.
const partyDefaults={on:true,gifts:true,dares:true,retry:true,wheel:true,level:0,custom:''}
let party={...partyDefaults},perks,ceremony,turnBonus=[]
try{let data=JSON.parse(localStorage.getItem('turn-party-v1')||'{}')
 for(let key in partyDefaults)if(typeof data[key]===typeof party[key])party[key]=data[key]
 if(![0,1,2,3].includes(party.level))party.level=0
}catch{}
const packs=[
 ['学小猫叫三声','用手比一个大大的爱心','做个鬼脸，保持三秒','用三个词夸夸自己','给自己起个可爱的外号','用小鸭子的声音说「轮到你啦」','模仿企鹅挥挥翅膀','摆出你最得意的拍照姿势'],
 ['用机器人语气播报本局结果','现场表演十秒钟的慢动作','假装刚中了头奖，庆祝五秒','给空气里的汉堡拍一条广告','用歌剧腔念出游戏名字','模仿一只刚睡醒的小熊','给下一局配一段开场解说','用夸张的表情演出酸甜苦辣'],
 ['夸一夸右手边的朋友','说出一件最近让你开心的小事','给大家推荐一种喜欢的零食','分享你最想去旅行的地方','给全场玩家取个队名','分享一个无伤大雅的小糗事','说出一件你想学会的新技能','选一位朋友，和对方隔空击掌']
]
const levels=['轻松','搞笑','社交挑战','仅自定义']
function resetPerks(){
 perks={first:null,game:null,shield:Array(n).fill(0),retry:Array(n).fill(0),double:Array(n).fill(0)}
}
resetPerks()
function playerCount(num){if(num!==n){n=num;resetPerks()}noise(380,700);menu()}
function partyButton(){return btn('派对奖惩 '+(party.on?'开':'关'),'partyOptions()','partySwitch'+(party.on?' enabled':''))}
function partyPanel(html,cls='partyResult'){overlay(html);ui.querySelector('.card').classList.add(cls)}
function partyOptions(){
 const sw=(key,title)=>'<label>'+title+'<input type=checkbox id="opt_'+key+'" '+(party[key]?'checked':'')+' data-sync></label>'
 partyPanel('<small>PARTY CLUB</small><h2>派对奖惩</h2>'+sw('on','开启派对模式')+
 '<div id=partyFields>'+sw('gifts','冠军奖励宝箱')+sw('dares','末位挑战')+
 '<div id=dareFields><label>挑战类型<select id=opt_level>'+levels.map((v,i)=>'<option value="'+i+'" '+(i==party.level?'selected':'')+'>'+v+'</option>').join('')+'</select></label>'+
 sw('retry','允许换一个挑战')+sw('wheel','3D 命运转盘')+
 '<details id=customArea><summary>自定义挑战 · 每行一条</summary><p>默认混入所选题库。选「仅自定义」可只抽自己写的内容。</p><textarea aria-label="自定义挑战" id=opt_custom rows=3 maxlength=1800 placeholder="例如，模仿一只打哈欠的小猫"></textarea></details></div></div>'+
 '<p id=partyNote>挑战随时可跳过。设置存本机，换人数或刷新会清空奖励。</p><div class=row>'+btn('取消','menu()')+btn('保存设置','saveParty()','go')+'</div>','partyOptions')
 dom.getElementById('opt_custom').value=party.custom
 dom.getElementById('opt_level').onchange=syncPartyOptions
 syncPartyOptions()
}
function syncPartyOptions(){
 let el=id=>dom.getElementById(id)
 el('partyFields').hidden=!el('opt_on').checked
 el('dareFields').hidden=!el('opt_dares').checked
 if(el('opt_level').value=='3')el('customArea').open=true
}
function customLines(s){return [...new Set(s.split(/\r?\n/).map(v=>v.trim()).filter(Boolean))]}
function saveParty(){
 let updated={}
 for(let key in partyDefaults){
  let el=dom.getElementById('opt_'+key)
  updated[key]=key=='level'?Number(el.value):key=='custom'?el.value.trim():el.checked
 }
 let lines=customLines(updated.custom)
 function warn(s){let note=dom.getElementById('partyNote');note.textContent=s;note.style.color='#bc3030';note.scrollIntoView({block:'nearest'})}
 if(updated.on&&!updated.gifts&&!updated.dares)return warn('请至少开启一项，或者关闭派对模式。')
 if(updated.on&&updated.dares&&updated.level==3&&!lines.length)return warn('请先写一条挑战，或选择内置题库。')
 if(lines.some(s=>Array.from(s).length>60))return warn('每条挑战最多 60 个字，请分行填写。')
 party=updated
 if(!party.on||!party.gifts)resetPerks()
 try{localStorage.setItem('turn-party-v1',JSON.stringify(party))}catch{msg('设置仅本次有效')}
 menu()
}
function startTournament(){series=5;round=0;score=Array(n).fill(0);draw()}
function applyPerks(){
 turnBonus=Array(n).fill(false)
 if(!party.on||!party.gifts)return
 if(perks.first!=null){first=p=perks.first;perks.first=null}
 if(series&&round===0)for(let i=0;i<n;i++)if(perks.double[i]){turnBonus[i]=true;perks.double[i]--}
}
function rankIds(values,method){let v=method(...values);return values.flatMap((s,i)=>s===v?[i]:[])}
function partyRanks(winners,done){
 let best=[],worst=[]
 if(!series || done){
  if(!series&&winners===null)worst=[p]
  else if(done||winners.length&&winners.length<n){
   let totals=done?score:stats
   if(Math.max(...totals)!==Math.min(...totals)){
    best=rankIds(totals,Math.max);worst=rankIds(totals,Math.min)
   }
  }
 }
 return {best,worst}
}
function partyEnd(winners,title,why){
 let done=Boolean(series&&round>=series)
 if(series)score=score.map((s,i)=>{
  let add=winners===null?(i===p?0:2):(!winners.length||winners.length===n)?2:winners.includes(i)?3:1
  return s+add*(turnBonus[i]?2:1)
 })
 let {best,worst}=partyRanks(winners,done),queue=[]
 if(party.on){
  if(party.gifts)for(let id of best)queue.push({id,gift:true})
  if(party.dares)for(let id of worst)queue.push({id,gift:false})
 }
 ceremony={queue,done,best,worst,title,why,winners,log:[],unique:new Set(),at:0}
 later(()=>{clearFx();partySummary()},1680)
}
const idsText=ids=>ids.map(i=>i+1).join('、')+' 号'
function partyTable(arr){return '<div class=scores>'+arr.map((s,i)=>'<span class="'+(s==Math.max(...arr)?'best':'')+'">'+(i+1)+'号 '+s+'分</span>').join('')+'</div>'}
function partySummary(){
 let c=ceremony,{done,queue,best,worst}=c
 let title=done?(best.length?idsText(best)+' 总冠军！':'总分平局'):c.title
 let top='<div class=prizeIcon>'+(done||c.winners!==null?'🏆':emoji[p])+'</div><h2>'+title+'</h2><p>'+(done?'五局锦标赛 · 最终积分':c.why)+'</p>'
 if(!done&&[1,5,6,8,9].includes(g))top+=partyTable(stats)
 if(series)top+=(done?'':'<b>总积分 · 第 '+round+' 局</b>')+partyTable(score)+(turnBonus.some(Boolean)?'<p>本局双倍积分已结算 · '+idsText(turnBonus.flatMap((x,i)=>x?[i]:[]))+'</p>':'')
 let pending=queue.length>c.at
 if(pending){
  top+='<div class=prizeList>'+(party.gifts&&best.length?'<p>🏆 '+idsText(best)+(done?' · 超级宝箱':' · 奖励宝箱')+'</p>':'')+(party.dares&&worst.length?'<p>🎯 '+idsText(worst)+' · 趣味挑战</p>':'')+'</div>'
  top+=btn('进入派对奖惩　➜','partyNext()','go violet')+btn('跳过奖惩','skipParty()','plain')
 }else if(c.log.length)top+='<div class=prizeList>'+c.log.map(s=>'<p>'+s+'</p>').join('')+'</div>'
 else if(party.on&&series&&!done)top+='<p class=mini>第 5 局后按总积分抽奖惩</p>'
 let another=series&&!done
 let main=another?'下一局':perks.game!=null?'下一局 · '+names[perks.game]:'原人数随机再来'
 if(!pending){
  if(done)top+=btn('再来五局','startTournament()','go')+btn(main,'newSingle()','plain')
  else top+=btn(main,'draw()','go')
  if(!series&&perks.double.some(Boolean))top+=btn('开启锦标赛 · 使用双倍积分','startTournament()','plain')
 }
 top+='<div class=row>'+(!series&&perks.game==null?btn('重玩本项','start(g)','replay'):'')+btn('重新选人数','home()')+'</div>'
 partyPanel(top)
}
function skipParty(){ceremony.at=ceremony.queue.length;partySummary()}
function partyNext(){
 if(wheelFace){wheelFace.removeFromParent();wheelFace.material.map.dispose();wheelFace.material.dispose();wheelFace.geometry.dispose();wheelFace=null}
 let c=ceremony,entry=c.queue[c.at]
 clearFx();phase='party';token++
 if(!entry){setup();phase='end';partySummary();return}
 stage.style.setProperty('--pc',colors[entry.id])
 if(entry.gift)showChest(entry)
 else showWheel(entry)
}
function completeEntry(note){
 let c=ceremony,entry=c.queue[c.at]
 c.log.push((entry.id+1)+' 号 · '+note)
 c.at++;partyNext()
}
function partyUI(entry,title,body){
 let c=ceremony
 ui.innerHTML=soundBtn()+'<header class=partyHead><div class=who>'+emoji[entry.id]+' '+(entry.id+1)+' 号 · '+animal[entry.id]+'</div><h2>'+title+'</h2><small>派对奖惩　'+(c.at+1)+' / '+c.queue.length+'</small></header><footer class=partyFoot><section>'+body+'</section></footer>'
}
function cardFooter(html){ui.querySelector('.partyFoot section').innerHTML=html}
function partySkip(){completeEntry('已跳过')}
function partyConfetti(){
 hitFX()
 let html=''
 for(let j=0;j<40;j++){let u=j*2.4,d=12+rand(23);html+='<i class=burst style="width:9px;height:13px;background:'+pick([gold,blue,cream,red,'#00cf92'])+';--x:'+Math.sin(u)*d+'dvh;--y:'+Math.cos(u)*d+'dvh"></i>'}
 dom.getElementById('fx').innerHTML=html
}

const rewardTypes=[
 ['👑','国王特权','指定下一局的先手。'],
 ['🛡️','免罚金牌','下次轮到你抽挑战时，自动免除一次。'],
 ['🎮','游戏主宰','由你选择下一局玩什么。'],
 ['🎲','命运逆转','下次抽挑战时，多一次换题机会。'],
 ['⚡','双倍积分','下一场五局锦标赛的首局积分翻倍。'],
 ['🎬','导演特权','邀请一位朋友模仿你做的动作，对方可跳过。']
]
function availableGifts(){
 let c=ceremony
 return rewardTypes.flatMap((_,i)=>{
  if((i==0||i==2)&&c.unique.has(i))return []
  if(!party.dares&&(i==1||i==3||i==5))return []
  if(i==3&&(party.retry||party.level==3&&customLines(party.custom).length<2))return []
  return [i]
 })
}
function showChest(entry){
 theme(4);stage.style.setProperty('--sky','#ee8648')
 setup(10,.28,.43,16.9)
 podium(root,-2.06,7.36);shade(root,0,-1.9,0,6.1,4.2)
 let chest=group(),lid=group(chest,0,.1,-1.57),spark=group(chest)
 let orange='#f39520',yellow='#ffce38',brass='#ffed8a'
 box(chest,orange,0,-.93,0,5.3,1.88,3.22)
 box(chest,'#9b482c',0,.035,0,5.19,.13,3.15)
 box(chest,yellow,0,-1.76,0,5.55,.32,3.47)
 box(chest,brass,0,-.04,0,5.55,.26,3.49)
 box(lid,orange,0,.65,1.57,5.36,1.23,3.3)
 box(lid,yellow,0,1.18,1.57,5.46,.28,3.42)
 for(let s of [-1,1]){
  box(chest,yellow,s*2.15,-.88,0,.49,1.8,3.46)
  box(lid,brass,s*2.15,.65,1.57,.49,1.36,3.47)
  for(let h of [-1.43,-.37,.39,.94])ball(h>0?lid:chest,'#a34d24',s*2.15,h,h>0?3.34:1.77,.15)
  box(lid,red,0,1.37,1.57,.68,.16,3.48)
  box(lid,red,0,.69,3.26,.68,1.36,.16)
  ball(lid,red,s*.63,1.79,1.62,1.42,.81,.95).rotation.z=.29*s
  ball(lid,'#ff9981',s*.83,1.94,1.99,.44,.22,.14)
 }
 ball(lid,'#f64542',0,1.69,1.64,.82)
 disc(chest,'#fff2ab',0,-.52,1.77,1.13,.27).rotation.x=PI/2
 ball(chest,ink,0,-.4,1.94,.29,.29,.12);box(chest,ink,0,-.64,1.94,.16,.36,.1)
 let prize=pet(spark,0,.02,0,colors[entry.id],1.84);disc(prize,gold,0,1.1,0,.66,.16)
 for(let i=-1;i<=1;i++)ball(prize,brass,.24*i,1.21,0,.16,.35,.17)
 spark.visible=false
 let state={chest,lid,spark,at:null}
 entry.art=state
 tick=u=>{
  let f=state.at==null?0:Math.min(1,(u-state.at)/.82)
  chest.rotation.y=.17*Math.sin(1.8*u)
  chest.position.y=.04*Math.sin(3*u)
  if(state.at!=null){
   lid.rotation.x=-1.8*(1-(1-f)**3)
   spark.visible=f>.2;spark.scale.setScalar(Math.max(.01,Math.min(1,(f-.2)*1.5)))
   spark.position.y=.29+.22*Math.sin(f*PI)
   if(f>=1&&!state.revealed){state.revealed=true;partyConfetti();revealGift(entry)}
  }
 }
 partyUI(entry,ceremony.done?'总冠军超级宝箱':'冠军奖励宝箱','<h2>恭喜赢得本场比赛！</h2><p>'+(ceremony.done?(party.dares?'领取奖励时额外获得一枚免罚金牌。':'领取奖励时额外获得一次双倍积分。'):'打开宝箱，抽取你的派对特权。')+'</p>'+btn('打开宝箱','openChest()','go golden')+btn('跳过','partySkip()','plain'))
}
function currentEntry(){return ceremony.queue[ceremony.at]}
function openChest(){
 let e=currentEntry();if(e.art.at!=null)return
 e.art.at=clock;noise(190,710,.39);cardFooter('<h2>宝箱开启中…</h2>')
}
function revealGift(e){
 let c=ceremony
 e.type=pick(availableGifts())
 let [icon,label,desc]=rewardTypes[e.type]
 let body='<h2>'+icon+' '+label+'</h2><p>'+desc+'</p>'
 if(e.type==0||e.type==5){
  body+=btn(e.type==0?'挑选先手':'选择搭档','choosePlayer()','go golden')
 }else if(e.type==2)body+=btn('挑选游戏','chooseGame()','go golden')
 else body+=btn('领取奖励','claimGift()','go golden')
 cardFooter(body+btn('放弃奖励','partySkip()','plain'))
}
function choosePlayer(){
 let e=currentEntry()
 partyPanel('<h2>'+(e.type==0?'谁先操作？':'邀请谁模仿？')+'</h2><div class=optionGrid>'+emoji.slice(0,n).map((icon,i)=>e.type==5&&i==e.id?'':btn(icon+' '+(i+1)+' 号','claimGift('+i+')')).join('')+'</div>'+btn('跳过','partySkip()','plain'))
}
function chooseGame(){
 partyPanel('<h2>下一局玩什么？</h2><div class=optionGrid>'+names.map((s,i)=>btn(icons[i]+' '+s,'claimGift('+i+')')).join('')+'</div>'+btn('跳过','partySkip()','plain'))
}
function claimGift(choice){
 let e=currentEntry(),id=e.id,label=rewardTypes[e.type][1]
 if(e.claimed)return
 e.claimed=true
 if(ceremony.done){if(party.dares)perks.shield[id]++;else perks.double[id]++}
 switch(e.type){
 case 0:perks.first=choice;ceremony.unique.add(0);label='指定 '+(choice+1)+' 号先手';break
 case 1:perks.shield[id]++;break
 case 2:perks.game=choice;ceremony.unique.add(2);label='下局玩'+names[choice];break
 case 3:perks.retry[id]++;break
 case 4:perks.double[id]++;break
 case 5:
  partyPanel('<h2>🎬 小导演开拍</h2><p>'+(id+1)+' 号做个动作，请 '+(choice+1)+' 号模仿。</p>'+btn('表演完成','finishAct(true)','go')+btn('跳过','finishAct(false)','plain'));return
 }
 completeEntry(label+(ceremony.done?(party.dares?' ＋ 免罚金牌':' ＋ 双倍积分'):''))
}
function finishAct(ok){completeEntry((ok?'导演挑战完成':'导演挑战已跳过')+(ceremony.done?' ＋ 免罚金牌':''))}
const wheelPalette=['#eb3e88','#8054dd','#27b2ba','#ff9558','#e359ad','#466add','#0eab90','#ef7454']
let wheelFace=null
function wheelDisc(labels){
 if(wheelFace){wheelFace.removeFromParent();wheelFace.material.map.dispose();wheelFace.material.dispose();wheelFace.geometry.dispose();wheelFace=null}
 let art=document.createElement('canvas');art.width=art.height=1024
 let ctx=art.getContext('2d'),arc=2*PI/labels.length
 ctx.translate(512,512)
 for(let i=0;i<labels.length;i++){
  ctx.save();ctx.rotate(i*arc)
  ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,510,-PI/2-arc/2,-PI/2+arc/2);ctx.closePath()
  ctx.fillStyle=wheelPalette[i];ctx.fill();ctx.strokeStyle='#ffeeb8';ctx.lineWidth=6;ctx.stroke()
  ctx.fillStyle='#fff9cc';ctx.beginPath();ctx.arc(0,-450,13,0,PI*2);ctx.fill()
  ctx.fillStyle='white';ctx.shadowColor='#38135488';ctx.shadowOffsetY=5;ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.font='900 54px "Microsoft YaHei",sans-serif'
  let chars=Array.from(labels[i]);let text=chars.slice(0,4)
  if(chars.length>4)text.push('…')
  text.forEach((ch,j)=>ctx.fillText(ch,0,-383+j*55))
  ctx.restore()
 }
 let map=new T.CanvasTexture(art);map.colorSpace=T.SRGBColorSpace
 wheelFace=new T.Mesh(new T.CircleGeometry(3.12,96),new T.MeshBasicMaterial({map}))
 return wheelFace
}
function makeWheel(e){
 let items=e.pool.filter(x=>x!==e.last)
 if(!items.length)items=e.pool.slice()
 for(let i=items.length-1;i>0;i--){let j=rand(i+1);[items[i],items[j]]=[items[j],items[i]]}
 e.items=Array.from({length:8},(_,i)=>items[i%items.length])
 setup(9.3,.095,.415,16.65)
 let frame=group(),rotor=group(frame);frame.rotation.x=-.09
 disc(root,'#4c2776',0,-3.98,-.25,5.25,.36,2.62);disc(root,gold,0,-3.78,-.25,4.89,.13,2.39)
 box(root,'#522574',0,-2.85,-.39,.75,2.2,.57)
 disc(frame,'#48216d',0,0,-.24,7.16,.7).rotation.x=PI/2
 disc(frame,'#ffc144',0,0,.073,6.98,.22).rotation.x=PI/2
 ring(frame,cream,0,0,.2,3.15,.068).rotation.x=0
 let face=wheelDisc(e.items);face.position.z=.212;rotor.add(face)
 for(let j=0;j<32;j++){let u=j*PI/16;ball(rotor,j%2?'#fff7c1':'#fc8143',3.34*Math.sin(u),3.34*Math.cos(u),.22,.179)}
 disc(frame,cream,0,0,.28,1.67,.27).rotation.x=PI/2
 disc(frame,'#552878',0,0,.44,1.42,.19).rotation.x=PI/2
 let mascot=pet(frame,0,-.53,.59,'#aa67ff',1.06)
 for(let s of [-1,1]){
  let horn=mesh(mascot,'hex','#ff658c',s*.41,1.08,0,.24,.45,.27);horn.rotation.z=-s*.47
 }
 const tip=new T.Mesh(geo.arrow??=new T.ConeGeometry(.44,1.08,3),mat[red]??=new T.MeshStandardMaterial({color:red}))
 tip.rotation.z=PI;tip.position.set(0,3.36,.58);frame.add(tip);ball(frame,cream,0,3.59,.91,.32)
 e.rotor=rotor;e.motion=null
 tick=u=>{
  if(!e.motion){if(!e.revealed)rotor.rotation.z=.045*Math.sin(u*2);return}
  let f=Math.min(1,(u-e.motion.time)/2.7),m=e.motion
  rotor.rotation.z=m.from+(m.to-m.from)*(1-(1-f)**3)
  let section=Math.floor((rotor.rotation.z+PI/8)/(PI/4))
  if(m.click!==section){m.click=section;noise(920,480,.08,'triangle',.1)}
  if(f>=1){e.motion=null;revealDare(e)}
 }
}
function showWheel(e){
 theme(6);stage.style.setProperty('--sky','#7147cc');stage.style.setProperty('--low','#c8a7fb')
 let id=e.id
 if(perks.shield[id]>0){perks.shield[id]--;setup();tick=()=>{};partyPanel('<div class=prizeIcon>🛡️</div><h2>'+ (id+1)+' 号免罚金牌生效</h2><p>本次挑战已免除。</p>'+btn('继续','useShield()','go'));return}
 let custom=customLines(party.custom)
 e.pool=[...new Set([...(packs[party.level]||[]),...custom])]
 if(!e.pool.length)e.pool=packs[0]
 prepareDare(e)
}
function useShield(){completeEntry('使用免罚金牌')}
function prepareDare(e){
 e.revealed=false;e.motion=null
 if(party.wheel)makeWheel(e)
 else{
  setup(10,.18,.41,17);let pal=pet(root,0,-1.56,0,colors[e.id],3.04);podium(root,-1.73,5.22)
  tick=u=>pal.rotation.y=.35*Math.sin(u*2)
 }
 partyUI(e,party.wheel?'命运转盘':'趣味挑战','<h2>'+levels[party.level]+' · '+e.pool.length+' 张挑战卡</h2><p>自愿参与，不想做就跳过。</p>'+btn(party.wheel?'转动转盘':'抽一张','spinWheel()','go violet')+btn('跳过挑战','partySkip()','plain'))
}
function spinWheel(){
 let e=currentEntry();if(e.motion||e.revealed)return
 if(!party.wheel){e.last=pick(e.pool.filter(x=>x!==e.last));return revealDare(e)}
 let j=rand(e.items.length)
 e.last=e.items[j]
 e.motion={from:e.rotor.rotation.z,to:PI*8+j*PI/4,time:clock}
 cardFooter('<h2>转起来了！</h2>'+btn('跳过挑战','partySkip()','plain'))
}
function revealDare(e){
 e.revealed=true;noise(485,1200,.25)
 let canRetry=(party.retry||perks.retry[e.id]>0)&&e.pool.length>1
 cardFooter('<h2>轮到 '+(e.id+1)+' 号！</h2><div class=challengeText id=dareText></div>'+btn('挑战完成','finishDare()','go violet')+'<div class=row>'+(canRetry?btn(party.retry?'换一个':'用换题卡','rerollDare()'):'')+btn('跳过','partySkip()')+'</div>')
 dom.getElementById('dareText').textContent=e.last
}
function finishDare(){completeEntry('完成挑战')}
function rerollDare(){
 let e=currentEntry()
 if(!party.retry){if(!perks.retry[e.id])return;perks.retry[e.id]--}
 prepareDare(e)
}




// No global functions, eval or inline JavaScript event handlers.
const actions={start,menu,home,confirmHome,draw,list,playerCount,startTournament,beginTurn,fireCannon,act,
 partyOptions,saveParty,partyNext,skipParty,openChest,partySkip,choosePlayer,chooseGame,claimGift,
 finishAct,useShield,spinWheel,finishDare,rerollDare,targetBoat,mute,
 rotateTower(){if(phase==='play'){angle+=PI/2;render()}},
 resumeGame(){paused=false;hud()},newSingle(){series=round=0;draw()}}
function listen(target,type,fn,capture=false){
 target.addEventListener(type,fn,{signal:lifetime.signal,capture})
}
listen(dom,'click',e=>{
 if(suspended)return
 const button=e.target.closest('[data-action]')
 if(!button)return
 const [name,value]=button.dataset.action.slice(0,-1).split('(')
 if(!Object.hasOwn(actions,name))return
 const arg=value==='this'?button:value==='true'?true:value==='false'?false:value==='g'?g:value===''?undefined:Number(value)
 actions[name](arg)
})
listen(dom,'change',e=>{if(e.target.hasAttribute('data-sync'))syncPartyOptions()})
listen(dom,'pointerdown',e=>{if(!suspended&&e.target.hasAttribute('data-hold'))charge(e)})
listen(dom,'pointerup',e=>{if(e.target.hasAttribute('data-hold'))jump()})
listen(dom,'pointercancel',e=>{if(e.target.hasAttribute('data-hold'))cancelCharge()})
listen(dom,'pointerdown',unlock,true)
listen(dom,'keydown',unlock,true)
let hostPaused=false
function syncPause(){
 suspended=hostPaused||document.hidden
 if(suspended){
  host.inert=true;canvas.onpointercancel();cancelCharge();music.pause();ac?.suspend().catch(()=>{})
 }else{
  host.inert=false;last=performance.now();if(unlocked)unlock()
 }
}
listen(document,'visibilitychange',syncPause)
const observer=new ResizeObserver(()=>{if(!disposed&&canvas.clientWidth&&canvas.clientHeight){canvas.onpointercancel();resize()}})
home()
observer.observe(host)
raf=requestAnimationFrame(frame)
return {
 set paused(value){hostPaused=!!value;syncPause()},
 dispose(){
  disposed=true;token++;scheduled=[];clearTimeout(notice);cancelAnimationFrame(raf)
  lifetime.abort();observer.disconnect();host.inert=false;music.pause();music.removeAttribute('src');music.load()
  ac?.close().catch(()=>{})
  const shapes=new Set(Object.values(geo)),paints=new Set(Object.values(mat))
  scene.traverse(o=>{if(o.geometry)shapes.add(o.geometry);if(o.material)paints.add(o.material)})
  for(const shape of shapes)shape.dispose()
  for(const paint of paints){paint.map?.dispose();paint.dispose()}
  sun.shadow.dispose();r.dispose();dom.replaceChildren()
 }
}
}

