'use strict';
// 3D 美术部件（沿用原版模型：房间、小人、雪橇礼堆）
window.Art=(function(){
const T=THREE,R=window.Keep,$=id=>document.getElementById(id);
const {sin,cos,PI,abs,min,max,random,round}=Math;
let clockSec=0;
 const renderer=new T.WebGLRenderer({canvas:$('gl'),antialias:true,alpha:true,powerPreference:'high-performance'});
 renderer.toneMapping=T.ACESFilmicToneMapping;
 renderer.toneMappingExposure=.97;renderer.outputEncoding=T.sRGBEncoding;
 const scene=new T.Scene();
 const cam=new T.PerspectiveCamera(43,9/16,0.3,120);

 // 参照 look.md 第 8 版：3/4 侧暖主光 + 干净冰蓝天光与暖雪地反光托底，通透不发灰！
 const hemiL=new T.HemisphereLight(0xf3f0ff,0x9179dc,0.52);
 const sunL=new T.DirectionalLight(0xffedcb,1.27);sunL.position.set(8,16,12);
 const rimL=new T.DirectionalLight(0x91deff,1.65);rimL.position.set(-10,8,-6);
 scene.add(hemiL,sunL,rimL);

 const G={
  box:toyBox(),
  cyl:new T.CylinderGeometry(0.5,0.5,1,18),
  sph:new T.SphereGeometry(0.5,14,12),
  cone:new T.ConeGeometry(0.5,1,12),
  oct:new T.OctahedronGeometry(0.5,0),
  tor:new T.TorusGeometry(0.5,0.12,10,22)
 };
 const matCache=new Map();
 function M(hex,r=0.55,m=0.05,e=0.03){
  const k=`${hex}_${r}_${m}_${e}`;
  if(!matCache.has(k)){
   const c=new T.Color(hex).convertSRGBToLinear();
   matCache.set(k,new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,emissive:c.clone().multiplyScalar(e)}));
  }
  return matCache.get(k);
 }
 function MB(hex,op=1){
  const k=`b_${hex}_${op}`;
  if(!matCache.has(k))matCache.set(k,new T.MeshBasicMaterial({color:new T.Color(hex).convertSRGBToLinear(),toneMapped:false,transparent:op<1,opacity:op}));
  return matCache.get(k);
 }
 function mesh(p,geo,mat,x=0,y=0,z=0,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0){
  const o=new T.Mesh(geo,mat);
  o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(rx,ry,rz);
  p.add(o);return o;
 }

 const faceTexCache=new Map();
 function getOfficialFaceTex(kind){
  if(faceTexCache.has(kind))return faceTexCache.get(kind);
  const cv=document.createElement('canvas');cv.width=256;cv.height=256;
  const c=cv.getContext('2d');
  c.clearRect(0,0,256,256);
  if(kind==='bandit'){
   // 笨贼黑白眼罩 + 坏笑线
   c.fillStyle='#1a2230';
   c.beginPath();c.roundRect?c.roundRect(36,84,184,52,24):c.fillRect(36,84,184,52);c.fill();
   c.fillStyle='#ffffff';
   c.beginPath();c.ellipse(92,110,13,17,0,0,PI*2);c.ellipse(164,110,13,17,0,0,PI*2);c.fill();
   c.fillStyle='#111';
   c.beginPath();c.ellipse(94,112,7,10,0,0,PI*2);c.ellipse(162,112,7,10,0,0,PI*2);c.fill();
   c.strokeStyle='#111';c.lineWidth=8;c.lineCap='round';
   c.beginPath();c.arc(130,152,24,0.15*PI,0.82*PI);c.stroke();
  }else if(kind==='yeti'){
   // 独眼攻城雪怪王：威严大竖瞳 + 獠牙口
   c.fillStyle='#fff';c.beginPath();c.ellipse(128,105,28,24,0,0,PI*2);c.fill();
   c.fillStyle='#d91e36';c.beginPath();c.ellipse(128,105,13,18,0,0,PI*2);c.fill();
   c.strokeStyle='#1b2838';c.lineWidth=10;c.lineCap='round';
   c.beginPath();c.moveTo(88,78);c.lineTo(168,86);c.stroke();
   c.fillStyle='#1b2838';c.fillRect(86,154,84,22);
   c.fillStyle='#fff';c.beginPath();c.moveTo(94,176);c.lineTo(104,156);c.lineTo(114,176);c.moveTo(142,176);c.lineTo(152,156);c.lineTo(162,176);c.fill();
  }else{
   // 官方标准方块小人：两只竖着的黑色小椭圆眼睛 + 一条向上弯的黑色细笑线！
   c.fillStyle='#141a24';
   c.beginPath();
   c.ellipse(96,108,10,16,0,0,PI*2);
   c.ellipse(160,108,10,16,0,0,PI*2);
   c.fill();
   c.strokeStyle='#141a24';c.lineWidth=8;c.lineCap='round';
   c.beginPath();c.arc(128,136,24,0.18*PI,0.82*PI);c.stroke();
  }
  const tex=new T.CanvasTexture(cv);
  tex.anisotropy=4;tex.encoding=T.sRGBEncoding;
  const mat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
  faceTexCache.set(kind,mat);
  return mat;
 }

 // 构建官方风格方块小人（用于房间内小精灵工匠 & 左右来袭的偷礼大盗）
 function buildBlockyChar(opts){
  const g=new T.Group();
  const skin=M(opts.skin||0xf7cf3c,0.52,0.03);
  const coat=M(opts.coat||0x1eb980,0.56,0.04);
  const pants=M(opts.pants||0x274472,0.6,0.03);
  const trim=M(opts.trim||0xffffff,0.5,0.03);

  // 并拢双腿 + 扁方块躯干
  const legL=mesh(g,G.box,pants,-0.09,0.14,0,0.16,0.28,0.16);
  const legR=mesh(g,G.box,pants,0.09,0.14,0,0.16,0.28,0.16);
  const body=mesh(g,G.box,coat,0,0.42,0,0.36,0.32,0.22);
  mesh(g,G.box,M(0x232a38,0.5),0,0.31,0,0.375,0.06,0.235); // 腰带
  mesh(g,G.box,M(0xffcf33,0.3,0.3),0,0.31,0.122,0.09,0.07,0.02); // 金扣

  // 左右可摆动长方块手臂
  const armL=mesh(g,G.box,coat,-0.25,0.42,0,0.12,0.3,0.14);
  const armR=mesh(g,G.box,coat,0.25,0.42,0,0.12,0.3,0.14);

  // 短脖子 + 竖圆柱脑袋 + 正面贴花脸
  mesh(g,G.cyl,skin,0,0.6,0,0.14,0.08,0.14);
  const headGrp=new T.Group();headGrp.position.set(0,0.74,0);g.add(headGrp);
  mesh(headGrp,G.cyl,skin,0,0,0,0.28,0.26,0.28);
  // 正面半圆柱贴花面片（防共面外扩 0.4%）
  const faceGeo=G.face||(G.face=new T.CylinderGeometry(0.142,0.142,0.25,14,1,true,-PI*0.36,PI*0.72));
  const faceM=new T.Mesh(faceGeo,getOfficialFaceTex(opts.face||'elf'));
  if(opts.hat!=='beanie'&&opts.hat!=='bucket')headGrp.add(faceM);

  // 标志性帽子（圣诞精灵尖帽 / 笨贼条纹绒帽 / 企鹅铁皮桶 / 雪怪冰角）
  let bucketMesh=null;
  if(opts.hat==='elf'){
   mesh(headGrp,G.cyl,trim,0,0.13,0,0.32,0.06,0.32);
   mesh(headGrp,G.cone,M(opts.hatCol||0xd91e3e,0.5),0,0.28,-0.02,0.28,0.28,0.28,-0.2,0,0);
   mesh(headGrp,G.sph,trim,0,0.41,-0.08,0.09);
  }else if(opts.hat==='beanie'){
   mesh(headGrp,G.cyl,M(0x2a9d5c,0.55),0,0.15,0,0.3,0.12,0.3);
   mesh(headGrp,G.sph,M(0x1f7a46,0.55),0,0.21,0,0.29,0.16,0.29);
  }else if(opts.hat==='bucket'){
   bucketMesh=mesh(headGrp,G.cyl,M(0x8fa3b8,0.32,0.45),0,0.16,0,0.34,0.24,0.34,0,0,0.08);
  }else if(opts.hat==='yeti'){
   for(const s of [-1,1])mesh(headGrp,G.cone,M(0x8be4ff,0.3,0.1),s*0.16,0.2,0,0.1,0.22,0.1,0,0,s*-0.35);
  }

  if(opts.hat==='bucket'){
   mesh(headGrp,G.sph,cream,0,-.018,.101,.255,.19,.12);
   for(const side of [-1,1])mesh(headGrp,G.sph,M(0x14152e),side*.06,.005,.154,.038,.055,.03);
   mesh(headGrp,G.cone,M(0xffa321),0,-.042,.192,.112,.125,.065,PI/2);
   mesh(headGrp,G.cyl,glaze,0,.087,0,.376,.03,.376);
   mesh(headGrp,G.sph,berry,0,.185,.17,.078);
  }
  headGrp.scale.setScalar(1.24);
  for(const s of [-1,1]){
   mesh(g,G.box,M(0x402538),s*.09,.056,.027,.175,.115,.23);
   mesh(g,G.sph,opts.hat==='elf'?berry:trim,s*.251,.273,0,.142);
  }
  mesh(g,G.box,opts.hat==='elf'?cream:berry,0,.565,0,.42,.081,.27);
  if(opts.hat==='beanie'){
   mesh(headGrp,G.cyl,M(0x182138),0,.01,0,.293,.102,.293);
   for(let side of [-1,1]){
    mesh(headGrp,G.sph,cream,.061*side,.017,.132,.079,.074,.035);
    mesh(headGrp,G.sph,M(0x1d1122),.061*side,.015,.15,.036,.05,.022);
   }
   mesh(headGrp,G.sph,M(0x92d861),0,-.04,.142,.078,.063,.083);
   mesh(headGrp,G.cyl,berry,0,.122,0,.326,.067,.326);
   mesh(headGrp,G.sph,cream,0,.307,0,.117);
  }
  if(opts.hat==='yeti'){
   for(let i=-2;i<=2;i++)mesh(g,G.sph,cream,i*.084,.545,.109,.124);
   for(const side of [-1,1])mesh(g,G.cone,cream,side*.098,.668,.144,.05,.113,.05);
  }
  g.userData={legL,legR,armL,armR,headGrp,body,bucketMesh};
  return g;
 }
 const envGrp=new T.Group();scene.add(envGrp);
 const sleighGrp=new T.Group();scene.add(sleighGrp);
 const baseGifts=[];

 // Shared chamfered toy mould. Normals follow the rounded edge, not the box faces.
 function toyBox(){
  const g=new T.BoxGeometry(1,1,1,4,4,4),p=g.attributes.position,n=g.attributes.normal;
  const v=new T.Vector3(),q=new T.Vector3();
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i);
   for(const k of ['x','y','z'])if(abs(v[k])===.25)v[k]*=1.6;
   q.copy(v).clampScalar(-.4,.4);v.sub(q).normalize();n.setXYZ(i,v.x,v.y,v.z);
   q.addScaledVector(v,.1);p.setXYZ(i,q.x,q.y,q.z);
  }
  return g;
 }
 // Bake stationary elements into one vertex-coloured draw per assembly.
 const moulds=new Map(), enamel=new T.MeshStandardMaterial({vertexColors:true,roughness:.47,metalness:.075});
 function bake(parent,key){
  const parts=[];
  parent.traverse(o=>{if(o.isMesh&&o.material.isMeshStandardMaterial)parts.push(o)});
  if(!moulds.has(key)){
   const pos=[],nor=[],rgb=[],idx=[],v=new T.Vector3(),normal=new T.Matrix3();
   parent.updateMatrixWorld(true);
   const inv=parent.matrixWorld.clone().invert();
   for(const m of parts){
    const mat=inv.clone().multiply(m.matrixWorld);normal.getNormalMatrix(mat);
    const p=m.geometry.attributes.position,n=m.geometry.attributes.normal,off=pos.length/3;
    const c=m.material.color;
    for(let i=0;i<p.count;i++){
     v.fromBufferAttribute(p,i).applyMatrix4(mat);pos.push(v.x,v.y,v.z);
     v.fromBufferAttribute(n,i).applyNormalMatrix(normal);nor.push(v.x,v.y,v.z);
     rgb.push(c.r,c.g,c.b);
    }
    for(const i of m.geometry.index.array)idx.push(off+i);
   }
   const b=new T.BufferGeometry();
   for(const [name,values] of [['position',pos],['normal',nor],['color',rgb]])b.setAttribute(name,new T.Float32BufferAttribute(values,3));
   b.setIndex(idx);moulds.set(key,b);
  }
  for(const m of parts)m.parent.remove(m);
  parent.add(new T.Mesh(moulds.get(key),enamel));
 }
 const plane=new T.PlaneGeometry(),glaze=M(0xf7a422,.29,.24,.13),cream=M(0xfff7e8,.45,0,.17);
 const berry=M(0xea123b,.36,.07),pine=M(0x008353),biscuit=M(0xad4c20);
 const tints={crossbow:'#248ef5',mint:'#f89918',bell:'#a253ee',mortar:'#ec4124',frost:'#00bdbf',balloon:'#ed2967'};
 function painted(draw){
  const cv=document.createElement('canvas');cv.width=cv.height=256;
  draw(cv.getContext('2d'));
  const map=new T.CanvasTexture(cv);map.encoding=T.sRGBEncoding;map.anisotropy=4;
  return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false});
 }
 const shade=painted(c=>{const g=c.createRadialGradient(128,128,1,128,128,128);g.addColorStop(0,'#100c38b8');g.addColorStop(1,'#17125c00');c.fillStyle=g;c.fillRect(0,0,256,256)});
 const lamp=painted(c=>{let grad=c.createRadialGradient(128,128,2,128,128,128);['#ffffef','#fff5a9','#ffac4699','#ff902500'].forEach((x,i)=>grad.addColorStop([0,.12,.28,1][i],x));c.fillStyle=grad;c.fillRect(0,0,256,256)});
 lamp.blending=T.AdditiveBlending;
 const backGlass=painted(c=>{
  let g=c.createRadialGradient(128,118,2,128,118,180);
  g.addColorStop(0,'#ffc060');g.addColorStop(.5,'#aa4424');g.addColorStop(1,'#401731');c.fillStyle=g;c.fillRect(0,0,256,256);
  for(let j=0;j<8;j++){c.fillStyle='#49132677';c.fillRect(0,j*36,256,4);c.fillRect(j%2?30:111,j*36,4,36)}
  c.fillStyle='#652134';c.beginPath();c.roundRect(51,24,154,180,[74,74,10,10]);c.fill();
  g=c.createLinearGradient(0,50,0,195);g.addColorStop(0,'#fffedb');g.addColorStop(.6,'#ffcb50');g.addColorStop(1,'#ff850f');c.fillStyle=g;
  c.shadowBlur=34;c.shadowColor='#ffd458';c.beginPath();c.roundRect(62,35,132,156,[64,64,5,5]);c.fill();c.shadowBlur=0;
  c.fillStyle='#a33f1b';c.fillRect(122,34,12,166);c.fillRect(60,103,140,12);
  c.fillStyle='#ffd27d';c.fillRect(43,190,170,10);
  c.fillStyle='#4a142899';c.fillRect(0,222,256,34);
 });
 function present(parent,x,y,z,scale,col){
  const box=new T.Group();box.position.set(x,y,z);box.scale.setScalar(scale);parent.add(box);
  mesh(box,G.box,M(col,.33),0,.42,0,1,.84,.9);
  mesh(box,G.box,M(col,.33),0,.83,0,1.08,.2,.96);
  mesh(box,G.box,glaze,0,.48,0,.19,.96,.995);
  mesh(box,G.box,glaze,0,.51,0,1.02,.14,.92);
  for(const s of [-1,1])mesh(box,G.tor,glaze,s*.18,1.04,.08,.36,.19,.34,0,0,s*.35);
  if(parent===sleighGrp)bake(box,"gift"+col);return box;
 }
 function buildSnowValley(){
  mesh(envGrp,plane,shade,0,-.59,.18,6.3,.57,1);
 }
 function rebuildSleighBase(halfW){
  sleighGrp.clear();baseGifts.length=0;
  const w=halfW*2,p=sleighGrp;
  mesh(p,G.box,M(0x861033),0,-.23,0,w,.48,1.18);
  mesh(p,G.box,berry,0,-.22,.59,w,.4,.12);
  for(let y of [-.42,-.045])mesh(p,G.box,glaze,0,y,.65,w+.08,.073,.085);
  for(let s of [-1,1]){
   mesh(p,G.tor,glaze,s*(halfW+.075),-.24,.49,.39,.39,.46);
   mesh(p,G.sph,berry,s*(halfW+.075),-.24,.49,.26);
   mesh(p,G.sph,cream,s*(halfW+.075),-.06,.5,.43,.125,.3);
   mesh(p,G.box,glaze,s*halfW*.8,-.51,0,.08,.22,.13,0,0,s*.35);
  }
  mesh(p,G.box,glaze,0,-.59,.15,w+.24,.065,.2);
  for(const side of [-1,1]){
   mesh(p,G.box,berry,side*(halfW-.16),-.135,.61,.32,.31,.16,0,0,-side*.24);
   mesh(p,G.sph,cream,side*(halfW-.16),.022,.61,.34,.086,.19);
   mesh(p,plane,lamp,side*(halfW+.08),-.2,.73,.38,.38,1);
  }
  for(let i=-5;i<=5;i++)mesh(p,G.sph,MB(0xffe996),i*halfW*.18,-.23,.67,.047);
  [0x9450ee,0x08bd83,0xff2342,0x0799ff,0xff3058].forEach((col,i)=>{
   baseGifts.push(present(p,(i-2)*.49,-.42,.86,[.32,.4,.47,.39,.32][i],col));
  });
 }
 buildSnowValley();
 // 3D 飘雪轻粒子
 const SNOW_N=185,snowArr=new Float32Array(SNOW_N*3);
 for(let i=0;i<SNOW_N;i++){snowArr[i*3]=(random()-0.5)*18;snowArr[i*3+1]=random()*12;snowArr[i*3+2]=(random()-0.5)*6;}
 const snowGeo=new T.BufferGeometry();snowGeo.setAttribute('position',new T.BufferAttribute(snowArr,3));
 const snowPts=new T.Points(snowGeo,new T.PointsMaterial({color:0xffffff,size:0.047,transparent:true,opacity:0.65}));
 scene.add(snowPts);

 // ---------- 6. 3D 立体娃娃屋剖面房间构建器 ----------
 const towerPivot=new T.Group();scene.add(towerPivot); // 承受全塔整体摇晃倾角 towerTilt
 const blocksGrp=new T.Group();towerPivot.add(blocksGrp);
 const weldsGrp=new T.Group();towerPivot.add(weldsGrp);
 const ghostGrp=new T.Group();scene.add(ghostGrp);
 const enemiesGrp=new T.Group();scene.add(enemiesGrp);
 const projGrp=new T.Group();scene.add(projGrp);
 const vfxGrp=new T.Group();scene.add(vfxGrp);
 function buildRoom3DMesh(roomId,normCells,isGhost=false){
  const rm=R.ROOMS[roomId],g=new T.Group(),cs=R.CS;
  const color=M(tints[roomId],.32,.09,.15),ink=M(0x55172a);
  const has=(x,y)=>normCells.some(([a,b])=>abs(a-x)<.01&&abs(b-y)<.01);
  const low=min(...normCells.map(c=>c[1]));
  const anchor=normCells.filter(c=>c[1]===low).sort((a,b)=>abs(a[0])-abs(b[0]))[0];
  normCells.forEach((cell,i)=>{
   const [x,y]=cell,X=x*cs,Y=y*cs;
   if(isGhost){
    mesh(g,G.box,MB(rm.color,.61),X,Y,0,cs*.96,cs*.96,.79);
    mesh(g,G.box,MB(0xffffea,.8),X,Y+.31,.41,.67,.05,.03);return;
   }
   mesh(g,G.box,biscuit,X,Y,-.23,cs+.01,cs+.01,.18);
   mesh(g,plane,backGlass,X,Y,-.13,cs,cs,1);
   for(let s of [-1,1]){
    if(!has(x+s,y)){
     mesh(g,G.box,ink,X+s*.334,Y,.01,.125,.787,.81);
     mesh(g,G.box,color,X+s*.333,Y,.418,.116,.77,.056);
     mesh(g,G.box,glaze,X+s*.279,Y,.43,.022,.72,.025);
    }
    if(!has(x,y+s)){
     mesh(g,G.box,ink,X,Y+s*.33,.02,.795,.122,.82);
     mesh(g,G.box,color,X,Y+s*.326,.447,.79,.112,.069);
     mesh(g,G.box,glaze,X,Y+s*.268,.473,.78,.022,.022);
     for(let a of [-1,1])mesh(g,G.sph,glaze,X+.317*a,Y+s*.322,.485,.055);
     if(s===1){
      mesh(g,G.box,cream,X,Y+.38,.13,.807,.064,.79);
      for(let j=-1;j<=1;j++)mesh(g,G.sph,cream,X+j*.16,Y+.357,.494,.14,j===0?.139:.082,.079);
     }
    }
   }
   // Peppermint corner posts and draped evergreen boughs.
   for(const side of [-1,1])if(!has(x+side,y)){
    for(let k=-1;k<=1;k++)mesh(g,G.box,cream,X+side*.33,Y+k*.159,.459,.104,.046,.028,0,0,.42);
   }
   if(!has(x,y+1)){
    for(let j=-2;j<=2;j++){
     const h=Y+.276+.012*j*j;
     mesh(g,G.sph,pine,X+.104*j,h,.491,.15,.067,.076,0,0,.18*j);
     mesh(g,G.sph,j%2?berry:glaze,X+.104*j,h-.024,.532,.052);
    }
   }
   if(cell!==anchor){
    if(i%3===0){present(g,X-.085,Y-.27,.19,.31,0xd71239);present(g,X+.145,Y-.27,.28,.21,0x09ac7b)}
    else if(i%3===1){
     mesh(g,G.tor,pine,X,Y,.14,.32,.32,.49);
     for(const s of [-1,1])mesh(g,G.sph,berry,X+s*.057,Y+.13,.25,.145,.09,.08,0,0,s*.48);
     mesh(g,G.sph,glaze,X,Y+.135,.29,.076);
    }else{
     mesh(g,G.box,biscuit,X,Y-.14,.09,.44,.27,.36);
     mesh(g,G.box,glaze,X,Y-.13,.28,.42,.055,.022);
     mesh(g,G.box,M(0x763321),X,Y-.14,.296,.086,.09,.03);
     mesh(g,G.sph,berry,X,Y+.115,.205,.093);
     for(let k=-1;k<=1;k++)mesh(g,G.sph,cream,X+k*.12,Y+.036,.19,.148);
    }
   }
   if(!has(x,y+1))mesh(g,plane,lamp,X-.21,Y+.28,.57,.39,.39,1);
  });
  if(isGhost)return g;
  bake(g,roomId+JSON.stringify(normCells));
  const interior=new T.Group();interior.position.set(anchor[0]*cs,anchor[1]*cs-.273,.16);g.add(interior);
  const elf=buildBlockyChar({coat:0x009552,hat:'elf',hatCol:roomId==='mortar'?0x009f6e:0xf01839});
  elf.scale.setScalar(.52);elf.position.set(-.112,0,.14);interior.add(elf);
  const prop=new T.Group();interior.add(prop);prop.position.set(.133,.185,.31);
  if(roomId==='crossbow'||roomId==='mortar'){
   const metal=M(0x192647,.3,.32);
   mesh(prop,G.box,color,0,-.11,0,.31,.13,.25);
   mesh(prop,G.cyl,metal,0,.018,.076,.207,.338,.207,1.2,0,0);
   mesh(prop,G.tor,glaze,0,.078,.228,.219,.219,.214,-.36,0,0);
   mesh(prop,G.sph,roomId==='mortar'?berry:cream,0,.08,.246,.139);
   if(roomId==='crossbow')mesh(prop,G.box,biscuit,0,.03,.124,.392,.044,.047);
  }else if(roomId==='mint')present(prop,0,-.17,.05,.31,0xe81029);
  else if(roomId==='frost'){mesh(prop,G.oct,M(0x3cdfff,.14,.14,.52),0,.08,0,.33,.42,.33);mesh(prop,G.tor,cream,0,0,0,.36,.36,.36,1.3)}
  else if(roomId==='bell'){
   mesh(prop,G.sph,glaze,0,.06,0,.286,.276,.28);
   mesh(prop,G.cyl,glaze,0,-.012,0,.34,.09,.34);
   mesh(prop,G.sph,berry,0,-.11,0,.105);
  }else{
   for(const s of [-1,1]){
    mesh(prop,G.cyl,cream,s*.096,.32,0,.018,.72,.018,0,0,-s*.25);
    mesh(prop,G.sph,s<0?berry:glaze,s*.2,.8+s*.08,0,.399,.506,.399);
   }
  }
  let barrel=null;
  if(roomId==='crossbow'||roomId==='mortar'){
   barrel=new T.Group();g.add(barrel);
   const tube=new T.Group();barrel.add(tube);
   const gun=roomId==='mortar',rad=gun?.304:.218;
   mesh(tube,G.cyl,M(0x22203f,.31,.2),.175,0,0,rad,.46,rad,0,0,-PI/2);
   for(const x of [.05,.376])mesh(tube,G.cyl,glaze,x,0,0,rad+.071,.067,rad+.071,0,0,-PI/2);
   mesh(tube,G.cyl,M(0x170d24),.421,0,0,rad*.78,.035,rad*.78,0,0,-PI/2);
   mesh(barrel,G.sph,glaze,0,0,0,.279);
   mesh(barrel,G.sph,color,0,0,.071,.207);
   const sorted=normCells.slice().sort((a,b)=>b[1]-a[1]);
   const left=sorted.reduce((a,b)=>a[0]<=b[0]?a:b),right=sorted.reduce((a,b)=>a[0]>=b[0]?a:b);
   barrel.userData={left,right,tube,side:0,fire:-10};
   pointGun(barrel,-1);
  }
  mesh(interior,plane,shade,0,.012,.22,.6,.13,1);
  g.userData={elf,prop,barrel};return g;
 }
 function pointGun(gun,side){
  const u=gun.userData;
  if(side===u.side)return;
  u.side=side;
  const [x,y]=side<0?u.left:u.right;
  gun.position.set((x+side*.39)*R.CS,y*R.CS,.524);
  gun.rotation.y=side<0?PI+.38:-.38;
  gun.rotation.z=.16;
 }
return {T,renderer,scene,cam,G,M,MB,mesh,buildBlockyChar,rebuildSleighBase,baseGifts,buildRoom3DMesh,pointGun,shade,sleighGrp,
 snowArr,snowGeo,SNOW_N,towerPivot,blocksGrp,enemiesGrp,projGrp,vfxGrp};
})();
