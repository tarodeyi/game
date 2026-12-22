// Timed by the same clock as the score. No hit stop or audio ducking.
let result=null,stats={}
const keycaps={L:'A',R:'D',F:'F',H:'H',E:'K',J:'J',C:'L',G:'S'}
function feedback(x,a,d,ok,perfect,short){
 const ms=Math.round(Math.abs(d)*1000),early=d<0
 let word=perfect?'完美':ok?'命中':short?'早放':!a?'漏招':x.a!==a?'错招':early?'抢拍':'慢拍'
 let advice=short?'蓄力按住一拍':!a||x.a!==a?'应按 '+moves[x.a]+' '+keycaps[x.a]:ms<=12?'正中拍心':(early?'早 ':'晚 ')+ms+' ms'
 if(word==='抢拍')advice+=' · 稍等一瞬'
 if(word==='慢拍')advice+=' · 提前一点'
 stats[word]=(stats[word]||0)+1
 result={time:clock(),word,ok,perfect,a:x.a,color:perfect?'#ffe292':ok?'#8ffff0':'#ff967e',d}
 let box=$('msg')
 box.style.setProperty('--tint',result.color)
 box.innerHTML='<b>'+word+'</b><small>'+advice+'</small>'
 if(ok&&!['绝妙','命中'].includes(last))box.firstChild.insertAdjacentHTML('beforeend','<i> · '+last+'</i>')
 if(!ok&&last==='护体')box.firstChild.insertAdjacentHTML('beforeend','<i> · 护体</i>')
 box.style.opacity='1'
 let pad=$(x.a)
 pad.animate([{boxShadow:'0 0 0 3px '+result.color+',0 0 26px '+result.color},{boxShadow:'0 0 0 0 transparent'}],{duration:350})
 if(perfect){
  let h=stage.root*6
  note(audio.currentTime,h,.18,.085,'sine')
  note(audio.currentTime+.027,h*1.5,.16,.045)
 }else if(!ok)noise(audio.currentTime,.094,960,.21,310)
}
function showGrade(t){
 if(!result)return
 let {time,ok,perfect,color,a}=result,dt=t-time,p=clamp(dt/.5)
 $('msg').style.opacity=clamp((.72-dt)/.18)
 $('msg').style.marginTop=(1-clamp(dt/.12))*.68+'vh'
 if(p>=1)return
 let x=W*.5+V*.066,y=baseline()-V*.163
 fx.save()
 fx.globalAlpha=(1-p)**1.35
 fx.strokeStyle=fx.shadowColor=color;fx.lineWidth=2;fx.shadowBlur=6
 if(ok){
  fx.globalCompositeOperation='lighter'
  let r=V*(.027+.166*Math.sqrt(p))
  arc(x,y,r,0,2*PI,color,2,-.4)
  if(perfect){
   arc(x,y,r*.83,0,2*PI,'#fff6dc',1,.44)
   for(let k=0;k<12;k++){
    let rot=PI*k/6+p*.32
    fx.save();fx.translate(x+r*.76*cos(rot),y+r*.76*sin(rot));fx.rotate(rot)
    fx.fillStyle=k%2?'#fff4bf':color
    fx.beginPath();fx.moveTo(0,0);fx.lineTo(V*.017,-V*.005);fx.lineTo(V*(k%2?.032:.061),0);fx.lineTo(V*.017,V*.005);fx.fill();fx.restore()
   }
  }
 }else{
  let g=fx.createRadialGradient(W/2,H*.54,V*.22,W/2,H*.54,Math.max(W,H)*.57)
  g.addColorStop(0,'#ae190100');g.addColorStop(1,'#c22c1199')
  fx.fillStyle=g;fx.fillRect(0,0,W,H)
  fx.translate(W/2,H*.61)
  for(let sign of [-1,1]){
   fx.beginPath();fx.moveTo(sign*V*(.04+p*.066),-V*.05);fx.lineTo(sign*V*.018,0);fx.lineTo(sign*V*(.04+p*.066),V*.05);fx.stroke()
  }
 }
 fx.restore()
}
