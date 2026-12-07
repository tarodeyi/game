// Painted scenery stays on a separate canvas. Only the joints, strings and lights move each frame.
function theatre(canvas){
  const g=canvas.getContext('2d'),back=document.createElement('canvas'),bg=back.getContext('2d');
  const W=1040,H=530;let c=g,profile='',pixelScale=1,offsetX=0,offsetY=0,width=1,height=1;
  const tau=2*Math.PI,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const poly=(pts,fill,edge=null,weight=1)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=weight;c.stroke();}};
  function path(fill,draw,edge=null,weight=1){c.beginPath();draw();c.closePath();c.fillStyle=fill;c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=weight;c.stroke();}}
  function line(col,w,pts){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke();}
  function oval(x,y,rx,ry,col,rot=0){c.fillStyle=col;c.beginPath();c.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),rot,0,tau);c.fill();}
  function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h);}
  function gradient(x,y,xx,yy,stops){const gr=c.createLinearGradient(x,y,xx,yy);stops.forEach(([p,v])=>gr.addColorStop(p,v));return gr;}
  function radial(x,y,r,stops){const gr=c.createRadialGradient(x,y,0,x,y,r);stops.forEach(([p,v])=>gr.addColorStop(p,v));return gr;}
  function light(x,y,r,col){oval(x,y,r,r,radial(x,y,r,[[0,col],[1,'rgba(0,0,0,0)']]));}
  function rng(seed){return()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);}
  function star(x,y,r,col){poly([[x,y-r],[x+r*.23,y-r*.22],[x+r,y],[x+r*.23,y+r*.2],[x,y+r],[x-r*.23,y+r*.2],[x-r,y],[x-r*.23,y-r*.22]],col);}
  function curtain(side,act){
    c.save();if(side){c.translate(W,0);c.scale(-1,1);}
    const base=['#672e37','#44313f','#574037','#432832'][act],bright=['#9e4a4f','#765060','#87604d','#74434c'][act];
    path(gradient(0,0,215,40,[[0,'#170f19'],[.38,base],[.60,bright],[.83,base],[1,'#281620']]),()=>{
      c.moveTo(-18,-8);c.lineTo(248,-8);c.bezierCurveTo(232,79,150,169,84,220);c.quadraticCurveTo(104,313,148,438);c.quadraticCurveTo(89,457,-18,446);});
    for(let i=0;i<11;i++){
      c.beginPath();c.moveTo(20+i*21,-8);c.quadraticCurveTo(32+i*12,117,45+i*3.5,222);
      c.quadraticCurveTo(47+i*4,317,7+i*13,442);c.strokeStyle=i%2?'#211520a8':'#ddb29a38';c.lineWidth=i%2?5:2;c.stroke();
    }
    for(let i=0;i<3;i++){c.beginPath();c.moveTo(0,193+i*3);c.quadraticCurveTo(49,231+i*3,86,215+i*3);c.strokeStyle=i===1?'#e3bd7c':'#705137';c.lineWidth=2;c.stroke();}
    line('#af8552',2,[[81,218],[94,244],[91,261]]);oval(91,261,3.4,6,'#c29a60');
    poly([[90,263],[84,283],[98,283],[93,263]],'#9b7547');
    c.restore();
  }
  function mirror(x,y,w,h){
    c.save();c.translate(x,y);const points=[[-w/2+10,-h/2],[w/2-10,-h/2],[w/2,-h/2+15],[w/2,h/2-12],[w/2-12,h/2],[-w/2+12,h/2],[-w/2,h/2-12],[-w/2,-h/2+15]];
    poly(points,'#56443b','#947858',2);c.scale(.91,.95);poly(points,gradient(0,-h/2,0,h/2,[[0,'#677776'],[.38,'#343e46'],[1,'#202029']]),'#211b23',3);
    c.save();c.clip();line('#a4b4aa29',9,[[-w,-h*.02],[w,-h*.36]]);line('#a4b4aa21',3,[[-w,h*.1],[w,-h*.24]]);
    oval(0,-12,12,18,'#2f2e36');poly([[-21,46],[-10,10],[10,10],[20,46]],'#2b2b35');line('#918c7b',1,[[-10,-24],[-16,-h/2]]);c.restore();c.restore();
  }
  function clockFace(x,y,r){
    oval(x,y,r+5,r+5,'#252026');oval(x,y,r+2,r+2,'#907953');oval(x,y,r,r,'#343137');oval(x,y,r*.91,r*.91,'#4a433e');
    for(let i=0;i<12;i++){const a=i*tau/12;line('#baa580',i%3?1:2,[[x+Math.sin(a)*r*.77,y+Math.cos(a)*r*.77],[x+Math.sin(a)*r*.89,y+Math.cos(a)*r*.89]]);}
    line('#d3b88c',2,[[x-r*.42,y-r*.28],[x,y],[x+r*.18,y-r*.64]]);oval(x,y,3,3,'#c1a36f');
  }
  function setPaint(act){
    const random=rng(133+act),tone=[['#3b343c','#25232a','#32232a'],['#35414a','#212831','#29232d'],['#4b4039','#2a292c','#32252a'],['#3b2d39','#29222e','#281b26']][act];
    rect(-16,-8,W+32,H+16,gradient(0,0,0,H,[[0,'#14131d'],[.34,tone[0]],[.76,tone[1]],[1,'#171319']]));
    for(let i=0;i<15;i++){
      const x=32+i*72;rect(x,0,2,390,'#0f10172b');rect(x+2,0,1,390,'#beae8722');
      for(let j=0;j<7;j++){let y=56+j*46+(i%2)*20;poly([[x+36,y-10],[x+41,y],[x+36,y+10],[x+31,y]],'#bdaf9220');}
    }
    if(act===0){
      for(const x of [288,520,752]){
        const r=x===520?49:35;line('#b59b6e53',1,[[x,52],[x,117-r]]);
        oval(x,117,r,r,'#ad925237');oval(x+7,112,r*.87,r*.87,tone[0]);
        for(let i=0;i<7;i++){const a=i*2.4;star(x+Math.sin(a)*(r+16),118+Math.cos(a)*(r+16),i%2?3:5,'#b79e73a0');}
      }
      for(let i=0;i<72;i++)star(112+random()*817,60+random()*247,1+random()*2.8,'#c3ad8760');
    }else if(act===1){
      for(const [x,y,w,h] of [[247,204,100,190],[390,190,119,218],[520,175,102,216],[663,190,119,218],[794,204,100,190]])mirror(x,y,w,h);
    }else if(act===2){
      for(const [x,y,r] of [[230,160,58],[362,107,36],[520,142,75],[680,110,42],[809,180,54]])clockFace(x,y,r);
    }else{
      for(let i=0;i<13;i++){const x=135+i*65,y=55+random()*100;line('#9e8f7959',1.3,[[x-10,34],[x,y]]);
        c.save();c.translate(x,y+15);c.rotate(Math.sin(i)*.2);oval(0,0,10,14,'#887772');oval(-4,-1,2.5,2,'#2b2430');oval(4,-1,2.5,2,'#2b2430');oval(0,6,2.5,2.2,'#47323b');c.restore();}
    }
    // Low footlights illuminate the front edges of the thrust stage.
    rect(0,362,W,116,gradient(0,362,0,478,[[0,tone[2]],[.22,'#4a3334'],[.6,'#76504a'],[1,'#38272c']]));
    for(let i=-12;i<=12;i++)line('#211b23aa',1.6,[[520+i*36,362],[520+i*80,478]]);
    for(const y of [369,381,400,425,458,475]){line('#211820',1.8,[[0,y],[W,y]]);line('#bc8d624b',1,[[0,y+2],[W,y+2]]);}
    for(let i=0;i<190;i++){const x=random()*W,y=365+random()*105;line('#b7947240',.8,[[x,y],[x+random()*21+2,y]]);}
    rect(0,477,W,53,gradient(0,477,0,530,[[0,'#765142'],[.12,'#ba9767'],[.18,'#37272c'],[.26,'#513638'],[1,'#1a151d']]));
    for(let j=0;j<13;j++){const x=30+j*82;oval(x,487,7,3,'#2d2226');oval(x,485,4,2,'#b6a175');}
    for(let i=0;i<21;i++){const x=(i-1)*58;oval(x,532+(i%3)*6,32,19,'#17141a');}
    curtain(0,act);curtain(1,act);
    rect(0,0,W,34,'#1c1720');
    for(let i=0;i<9;i++){
      const x=i*138-30;path(gradient(0,0,0,84,[[0,'#34212b'],[.65,act===1?'#60414c':'#74373e'],[1,'#34202a']]),()=>{c.moveTo(x,9);c.lineTo(x+161,9);c.bezierCurveTo(x+139,67,x+66,83,x,9);},'#ab8057',1.5);
      c.beginPath();c.moveTo(x+16,12);c.bezierCurveTo(x+64,63,x+125,53,x+150,13);c.strokeStyle='#ddb18a40';c.lineWidth=2;c.stroke();
    }
    rect(0,0,W,11,'#332829');rect(0,10,W,2,'#b3986b');rect(0,15,W,1,'#82694c');
    for(let i=0;i<11000;i++){const x=random()*W,y=random()*H;c.fillStyle=i%2?'#e7caae0a':'#140e180c';c.fillRect(x,y,1.2,1.2);}
  }
  const wood=()=>gradient(-12,0,12,0,[[0,'#6c4d42'],[.23,'#b18b6e'],[.54,'#d0a584'],[1,'#795349']]);
  function limb(ax,ay,bx,by,w,col){
    const len=Math.hypot(bx-ax,by-ay);c.save();c.translate(ax,ay);c.rotate(Math.atan2(by-ay,bx-ax)-Math.PI/2);
    path(col||wood(),()=>{c.moveTo(-w*.72,0);c.quadraticCurveTo(-w*1.12,len*.28,-w*.58,len-2);c.quadraticCurveTo(0,len+3,w*.56,len-2);c.quadraticCurveTo(w*.98,len*.33,w*.72,0);},'#392932',1.2);
    line('#f2ce9f50',1,[[-w*.45,3],[-w*.59,len*.43],[-w*.34,len-5]]);c.restore();
  }
  function joint(x,y,r){oval(x,y,r,r,'#4a3539');oval(x,y-1,r*.79,r*.74,'#bb946d');oval(x+.4,y-1,r*.25,r*.24,'#54414a');}
  function face(player,beat,t){
    const skin=gradient(-30,-45,27,25,[[0,'#88716b'],[.23,'#dbc6a8'],[.53,'#f6e5c6'],[.79,'#d6c2a8'],[1,'#8c756e']]);
    if(!player){
      path('#3c2833',()=>{c.moveTo(-28,-16);c.quadraticCurveTo(-45,-41,-53,-41);c.quadraticCurveTo(-48,-77,-18,-45);c.lineTo(0,-66);c.quadraticCurveTo(14,-95,26,-83);c.quadraticCurveTo(10,-69,20,-45);c.quadraticCurveTo(50,-74,56,-48);c.lineTo(41,-44);c.lineTo(27,-16);},'#c99971',1.3);
      poly([[-26,-30],[-11,-49],[1,-67],[5,-40],[15,-30]],'#a24a47');
      poly([[9,-37],[27,-52],[44,-60],[34,-44],[30,-24]],'#b19b78');
      for(const [x,y] of [[-52,-40],[25,-83],[56,-47]]){oval(x,y,4.3,5,'#bf9c66');oval(x-1,y-2,1.4,1.6,'#ead4a3');}
    }
    path(skin,()=>{c.moveTo(-29,-23);c.bezierCurveTo(-25,-48,21,-48,30,-25);c.bezierCurveTo(39,-6,23,22,7,30);c.quadraticCurveTo(-3,35,-14,23);c.bezierCurveTo(-24,16,-32,-2,-29,-23);},'#4a3840',1.7);
    if(player){path('#352d34',()=>{c.moveTo(-31,-7);c.bezierCurveTo(-41,-42,-14,-58,16,-43);c.quadraticCurveTo(40,-41,30,-9);c.lineTo(20,-24);c.lineTo(12,-18);c.lineTo(2,-27);c.lineTo(-18,-14);c.lineTo(-23,-19);});}
    else{poly([[-24,-13],[-14,-24],[-8,-11],[-14,0]],'#884441');poly([[5,-12],[14,-26],[23,-12],[14,1]],'#4b4752');}
    const blink=Math.sin(t*.96)>.998?.19:1;
    for(const side of [-1,1]){const x=side*13;oval(x,-11,7.2,(player?4.6:4.1)*blink,'#29232b',side*.11);oval(x+.9,-11,2,2*blink,'#e7c496');
      if(!player){oval(side*22,0,4.8,3.2,'#b37869',side*-.2);line('#66504d',1.2,[[side*9,6],[side*11,17],[side*9,23]]);}}
    poly([[-1,-9],[-5,1],[2,3],[5,0]],'#b39481');
    if(player){
      for(const side of [-1,1]){
        path('#5b4b547d',()=>{c.moveTo(side*21,-9);c.lineTo(side*6,-9);c.quadraticCurveTo(side*11,1,side*14,5);});
        line('#816971',1,[[side*12,-7],[side*16,-1],[side*15,4],[side*19,8]]);
      }
      path('#34242f',()=>{c.moveTo(-12,10);c.quadraticCurveTo(-2,7,12,9);c.lineTo(9,17+beat*6);c.quadraticCurveTo(-2,22+beat*6,-10,15);},'#776064',1);
      line('#cead92',1.3,[[-9,10],[-1,10],[8,10]]);
    }else path('#422b32',()=>{c.moveTo(-13,9);c.quadraticCurveTo(-1,13,14,6);c.quadraticCurveTo(3,18+beat*8,-7,15);});
    if(!player)line('#ead7ab',1.3,[[-8,10],[0,11],[8,9]]);else line('#8b6861',1,[[12,12],[10,22]]);
  }
  function conductor(x,y,scale,t,state){
    const human=state.human,hit=state.hit,phase=state.phase,bounce=state.impact;
    c.save();c.translate(x,y);c.scale(scale,scale);
    const sway=Math.sin(t*(human?2.2:1.23))*(human?4.7:2.6),up=state.lift;
    // Coordinates are local to the pelvis. The wrists and crown are the physical string anchors.
    const head={x:sway*.8,y:-102+4*bounce};
    const L={x:-62-sway,y:-52+Math.sin(t*2.1)*4+(human?-18*up:0)};
    const R={x:65+sway*.55,y:-47-69*up+13*bounce};
    const le={x:-41,y:-35+(human?-8*up:0)},re={x:47,y:-45-25*up};
    const kneeL={x:-19+Math.sin(t*1.8)*3,y:32-(human?13*bounce:0)},kneeR={x:18,y:34-(human?18*up:0)};
    const ankleL={x:-21,y:69-(human?23*bounce:0)},ankleR={x:22,y:68-(human?25*up:0)};
    for(const [xx,yy,dx] of [[L.x,L.y,-28],[head.x-13,head.y-34,-15],[head.x+13,head.y-34,12],[R.x,R.y,30],...(human?[[kneeL.x,kneeL.y,-61],[kneeR.x,kneeR.y,69]]:[])]){
      line(human?'#e1baa1c4':'#c4b29488',human?1.05:.85,[[xx,yy],[human?clamp(xx+dx,-71,72):xx+dx,human?-200:-285]]);
    }
    const pants=human?'#39424a':'#56404b',jacket=human?'#427268':'#813c42';
    for(const [k,a,side] of [[kneeL,ankleL,-1],[kneeR,ankleR,1]]){
      limb(side*11,1,k.x,k.y,9,pants);joint(k.x,k.y,5.4);limb(k.x,k.y+2,a.x,a.y,5.6);joint(a.x,a.y,3.3);
      oval(a.x+side*4,a.y+4,12,5.1,'#302832',side*.10);
    }
    for(const [e,w,sign] of [[le,L,-1],[re,R,1]]){
      limb(sign*19,-65,e.x,e.y,9.1,jacket);joint(e.x,e.y,5);
      limb(e.x,e.y,w.x,w.y,5.3);joint(w.x,w.y,3.7);
      oval(w.x+sign*2,w.y-1,5.7,7.2,human?'#cbaf91':'#e0cfb0',-.3*sign);
      for(let q=0;q<3;q++)line('#ae957b',1,[[w.x-2+q*2,w.y-4],[w.x-2+q*2,w.y+1]]);
    }
    if((state.pad>=0||state.rest||state.covered)&&!human){
      const emblem=state.rest?{color:'#d9c8bd',symbol:'×'}:state.covered?{color:'#bcb1ba',symbol:'◈'}:PADS[state.pad],px=L.x-3,py=L.y-23;
      line('#c3a77c',2.5,[[L.x,L.y-2],[px,py+7]]);
      poly([[px-12,py-10],[px+12,py-10],[px+15,py-7],[px+15,py+8],[px+12,py+11],[px-12,py+11],[px-15,py+8],[px-15,py-7]],'#302731','#ccab79',1.2);
      c.font='17px Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=emblem.color;c.fillText(emblem.symbol,px,py);
    }
    path(gradient(-25,0,23,0,[[0,human?'#2b4844':'#573039'],[.48,jacket],[1,human?'#608b77':'#b15950']]),()=>{c.moveTo(-19,-70);c.quadraticCurveTo(-29,-53,-18,-18);c.lineTo(-21,3);c.quadraticCurveTo(-8,9,0,1);c.lineTo(16,6);c.lineTo(20,-6);c.quadraticCurveTo(18,-30,25,-59);c.quadraticCurveTo(20,-69,12,-71);},'#342731',1.5);
    if(!human){for(let j=0;j<3;j++)for(let i=0;i<2;i++){const xx=-10+i*15+(j%2)*4,yy=-54+j*16;poly([[xx,yy-7],[xx+5,yy],[xx,yy+7],[xx-5,yy]],(i+j)%2?'#c9b08a':'#3e3e4a');}
      for(let i=0;i<11;i++){const a=Math.PI*i/10;const xx=Math.cos(a)*24,yy=-70+Math.sin(a)*7;poly([[xx-5,yy-4],[xx+5,yy-3],[xx+3,yy+7],[xx-2,yy+9]],i%2?'#c2b09c':'#e4d3b4','#786966',.6);}
    }else{poly([[-16,-69],[0,-54],[-5,-41],[-18,-58]],'#b0ae8c');poly([[14,-70],[0,-54],[4,-42],[18,-58]],'#748979');for(let j=0;j<3;j++)oval(1,-39+j*14,2,2,'#ccb38b');}
    c.save();c.translate(head.x,head.y);c.rotate((human?-.15:-.06)+sway*.016+bounce*.085);face(human,bounce,t);c.restore();
    // The baton tip strikes down when the timing ring closes.
    const angle=-.28-up*.86+bounce*.62;const tx=R.x+Math.cos(angle)*42,ty=R.y+Math.sin(angle)*42;
    line('#e2c49b',2.1,[[R.x,R.y],[tx,ty]]);oval(tx,ty,2.2,2.2,state.color||'#f2d3a0');
    if(hit>0){c.globalAlpha=hit;for(let i=0;i<5;i++){const a=i*.64-1.6;line(state.color||'#f1d09b',1.4,[[tx+Math.cos(a)*7,ty+Math.sin(a)*7],[tx+Math.cos(a)*14,ty+Math.sin(a)*14]]);}c.globalAlpha=1;}
    c.restore();
  }
  function master(x,y,t){
    c.save();c.translate(x,y);c.rotate(Math.sin(t*1.5)*.027);
    const glove=gradient(0,-30,0,57,[[0,'#15151d'],[.7,'#473c48'],[1,'#806567']]);
    path(glove,()=>{c.moveTo(-60,-55);c.lineTo(-8,-58);c.bezierCurveTo(1,-26,33,-16,41,-3);c.quadraticCurveTo(49,13,40,22);c.lineTo(29,8);c.lineTo(21,2);c.lineTo(27,23);c.quadraticCurveTo(29,37,18,39);c.lineTo(8,14);c.lineTo(7,32);c.quadraticCurveTo(7,47,-4,46);c.lineTo(-10,18);c.lineTo(-16,35);c.quadraticCurveTo(-22,44,-28,40);c.lineTo(-23,6);c.quadraticCurveTo(-48,-3,-60,-55);},'#99817b',1.3);
    line('#8c7169',5,[[-91,45],[86,58]]);line('#b49379',3,[[-44,67],[46,38]]);
    for(const [x,d] of [[-85,-5],[-36,0],[40,0],[79,6]])line('#c7ad8a9c',.85,[[x,54],[x+d,114]]);
    c.restore();
  }
  function render(v){
    const bounds=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2),w=Math.round(bounds.width*dpr),h=Math.round(bounds.height*dpr);
    if(!w||!h)return;
    if(width!==w||height!==h){width=w;height=h;canvas.width=w;canvas.height=h;}
    const compact=bounds.width<560,scale=Math.min(h/H,w/(compact?700:W));pixelScale=scale;offsetX=(w-W*scale)/2;offsetY=(h-H*scale)/2;
    const signature=v.act+':'+Math.round(scale*12);
    if(profile!==signature){profile=signature;const res=clamp(Math.ceil(scale*2)/2,1,2.5);back.width=W*res;back.height=H*res;c=bg;c.setTransform(res,0,0,res,0,0);setPaint(v.act);c=g;}
    c=g;c.setTransform(1,0,0,1,0,0);rect(0,0,w,h,'#15131a');
    c.setTransform(scale,0,0,scale,offsetX,offsetY);
    c.drawImage(back,0,0,W,H);
    const t=v.t,showSide=v.side&&!v.stack,x=showSide?667:520,ground=442;
    const lamp=ROOMS[v.act].light;
    c.save();c.beginPath();c.rect(0,20,W,455);c.clip();
    const top=x-55+Math.sin(t*.31)*6;
    path(gradient(top,25,x,ground,[[0,'#fbe6c91a'],[.72,'#e6cba012'],[1,'#efd1a423']]),()=>{c.moveTo(top-20,24);c.lineTo(top+19,24);c.lineTo(x+160,ground);c.quadraticCurveTo(x,ground+28,x-171,ground);});
    c.restore();
    oval(x,ground-4,117,13,'#e4c49c15');oval(x,ground-4,68,7,'#160f1e64');
    if(v.act===2)for(const [xx,yy,len] of [[230,161,124],[808,180,85]]){const a=Math.sin(t*2.1)*.15;const end=[xx+Math.sin(a)*len,yy+Math.cos(a)*len];line('#bd9d69',2,[[xx,yy],end]);oval(...end,8,12,'#a0835e');}
    if(v.act===1){
      for(const mx of [247,390,663,794]){const eyeY=mx===247||mx===794?191:177,dx=Math.sin(t*.6+mx)*1.8;
        for(const shift of [-4,4])oval(mx+shift+dx,eyeY,1.4,1,'#c6b4a480');}
    }
    if(v.act===3){
      for(let j=0;j<6;j++){const sx=175+j*135+Math.sin(t*.8+j)*4;
        line('#c6b6a547',.7,[[sx-4,46],[sx,180+j%3*25],[sx+2,224+j%3*25]]);}
    }
    if(v.human){
      c.save();c.beginPath();c.rect(0,17,W,458);c.clip();
      rect(0,18,W,459,gradient(0,18,0,477,[[0,'#100d1cce'],[.45,'#24172583'],[.82,'#3013207a'],[1,'#110f1a88']]));
      // The person in the upper gallery is only visible in silhouette. Light catches one eye.
      c.save();c.translate(x+103,3);c.rotate(-.17);
      path('#14131c',()=>{c.moveTo(-58,-13);c.bezierCurveTo(-64,44,-53,87,-28,107);c.quadraticCurveTo(-7,122,3,120);c.lineTo(24,110);c.quadraticCurveTo(53,67,61,-14);});
      path('#30232e',()=>{c.moveTo(-48,48);c.quadraticCurveTo(-23,55,-10,69);c.lineTo(-29,69);});
      line('#a7857a',1.5,[[-36,65],[-28,67],[-19,67]]);oval(-26,67,2,1.3,'#d3ac91');c.restore();
      c.restore();
    }
    if(v.act===3||v.human)master(x+4,v.human?53:4,t);
    const phase=v.phase,dist=1-phase;const lift=v.play?clamp((phase-.17)/.69,0,1)*clamp(dist/.095,0,1):.4+.30*Math.sin(t*1.65);
    const impact=v.play?Math.max(0,1-phase/.21):0;
    conductor(x,ground-90+(v.human?Math.sin(t*4.2)*2:Math.sin(t*1.2)*1.1),1.23,t,{human:v.human,phase,lift,impact,hit:v.play?impact:0,color:v.color,pad:v.pad,rest:v.rest,covered:v.covered});
    if(v.human){
      // A lit, vacant operator's chair waits just off stage, facing the new performer.
      const sx=x+(compact?-155:174);light(sx,455,44,'#e2b78835');line('#64504b',4,[[sx-13,462],[sx-15,487]]);line('#64504b',4,[[sx+14,461],[sx+17,487]]);
      poly([[sx-18,455],[sx+12,450],[sx+21,458],[sx-12,465]],'#956f55','#bc9270');poly([[sx+10,427],[sx+28,426],[sx+21,456],[sx+6,457]],'#51404a','#a17c64');
    }
    for(let i=0;i<33;i++){const px=90+(i*97.13+t*(i%3+1)*1.5)%855,py=65+(i*77+t*(i%4+1)*.7)%350;oval(px,py,.85+(i%3)*.25,.9,'#e5cda446');}
    for(const xx of [153,280,410,630,760,887]){light(xx,476,16,'#e4bd7940');oval(xx,477,3.5,2,'#dabb87');}
  }
  return {render};
}
