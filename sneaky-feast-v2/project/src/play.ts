import {Match,seats,colors,names,duration,modes,descriptions} from './rules'
import {kitchen} from './scene'
import {createSound} from './sfx'
import {Album,badges,Cup,goals,twists,sets,costs} from './cup'
import './ui.css'

const svg=(body:string,size=24)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">'+body+'</svg>'
const audioIcon=(silent:boolean)=>svg('<path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/>'+(silent?'<path d="m16 10 5 5m0-5-5 5"/>':'<path d="M16 8q4 4 0 8m3-11q7 7 0 14"/>'),21)
const hand=svg('<path fill="white" stroke="#50303b" stroke-width="1.6" d="M8 12V3a2 2 0 0 1 4 0v5c1-2 4-1 4 1 2-1 3 0 3 1 2-1 3 1 3 3l-1 5-2 4H10L3 13c-1-2 1-4 3-2l2 2Z"/>',30)
const friends=svg('<circle cx="9" cy="7" r="4" fill="currentColor"/><path d="M2 20v-2a7 6 0 0 1 14 0v2z" fill="currentColor"/><path d="M16 4a4 4 0 0 1 0 7m2 3q4 1 4 6h-3"/>',24)
const clock=svg('<circle cx="12" cy="13" r="8.5"/><path d="M12 8v5l3 2M10 1h4"/>',21)
const flame=svg('<path fill="#ff6325" stroke="#c73220" stroke-width="1" d="M6 4q0 5 2 6Q14 6 12 0q8 4 6 11l3-3q5 15-9 15Q-1 21 6 4Z"/><path fill="#fff366" stroke="none" d="M12 12q10 10 0 11Q5 22 12 12"/>',42)
export function mount(root:HTMLElement){
 const sound=createSound()
 root.classList.add('feast')
 root.innerHTML=`<div class="sf">
 <canvas aria-label="Sneaky Feast"></canvas><div class="shade"></div><div class="flare" hidden></div>
 <div class="hud">
 <div class="you">YOU</div>
 ${seats.map(([x,y],i)=>`<div class="tag" style="left:${x}px;top:${y+(i===1||i===2?48:55)}px;--tint:${colors[i]}"><i></i><b>0</b><span></span></div><div class="fly" style="left:${x}px"></div><div class="fire" style="left:${x<200?x+55:x-55}px;top:${y-22}px">${flame}</div>`).join('')}
 <div class="alert" hidden><span></span><i></i></div>
 <div class="hint"></div></div>
 <div class="logo">SNEAKY<b>FEAST</b><em>✦</em></div>
 <div class="bar" hidden><div class="clock">${clock}<span>40</span></div>
 <button data-do="pause" aria-label="Pause">${svg('<path stroke-width="4" d="M8 5v14M16 5v14"/>',20)}</button><button data-do="audio" aria-label="Sound">${audioIcon(false)}</button></div>
 <div class="timer" hidden><div></div></div>
 <div class="perk"></div><div class="caption"></div>
 <button class="book" data-do="album" aria-label="Stamp book"></button><div class="roundtag"></div><div class="rule"></div>
 <div class="deck"></div><div class="mask" hidden><div class="card"></div></div>
 </div>`
 const $=(s:string)=>root.querySelector<HTMLElement>(s)!
 const sf=$('.sf'), deck=$('.deck'),card=$('.card'), mask=$('.mask'),hint=$('.hint')
 let view:ReturnType<typeof kitchen>
 try{view=kitchen($('canvas') as HTMLCanvasElement)}
 catch(e){root.innerHTML='<p style="padding:80px 24px;color:white">This kitchen needs WebGL 2. Enable hardware acceleration, then reopen the game.</p>';throw e}
 let mode=0,humans=1,muted=false,modal='',hostPaused=false,streak=0,record=0,rounds=0,coach=0
 let game=new Match(humans,Math.random,sfx),time=0,frame=0,prev=performance.now(),step=0
 const keys=['KeyA','KeyS','KeyK','KeyL'], held=new Map<number|string,number>()
 const tags=Array.from(root.querySelectorAll<HTMLElement>('.tag'))
 const flies=Array.from(root.querySelectorAll<HTMLElement>('.fly'))
 const flames=Array.from(root.querySelectorAll<HTMLElement>('.fire'))
 function sfx(s:string,i:number){if(i<humans||['bonk','burp','fire','push'].includes(s))sound.play(s)}
 function resize(){
  let w=root.clientWidth,h=root.clientHeight
  if(!w||!h)return
  const scale=Math.min(w/400,h/580), H=Math.min(910,h/scale),ext=H-580
  sf.style.height=H+'px';sf.style.transform='translate(-50%,-50%) scale('+scale+')'
  sf.style.setProperty('--dy',ext*.44+'px')
  // Keep the action strip next to the touch controls on taller devices.
  hint.style.top=(454+ext*.56)+'px'
  $('.caption').hidden=ext<112
  $('.caption').style.bottom=(107+ext*.28)+'px'
  view.size(400*scale,H*scale,ext)
  view.draw(game,time,0)
 }
 const obs=new ResizeObserver(resize);obs.observe(root)
 const who=(i:number)=>i>=humans?'CPU':humans===1?'YOU':'P'+(i+1)
 const pill=(a:string,t:string,green=false)=>'<button class="pill '+(green?'green':'')+'" data-do="'+a+'">'+t+'</button>'
 function cancelAll(){
  held.forEach(i=>game.release(i,true));held.clear()
  game.p.forEach(a=>a.last=-10)
 }
 const trophy=svg('<path fill="#ffcf49" stroke="#532636" stroke-width="1.5" d="M6 3H2v3q0 6 6 6m10-9h4v3q0 6-6 6M6 2h12v5q0 6-5 8v3h4v3H7v-3h4v-3Q6 13 6 7Z"/><path fill="#fff9cb" stroke="none" d="m12 4 1 2 2 .4-1.6 1.5.4 2.4-1.8-1-2 1 .5-2.4L9 6.4l2-.4Z"/>',25)
 const star=svg('<path fill="#ffd349" stroke="#623130" stroke-width="1.4" d="m12 1 3.3 6.7L23 9l-5.6 5.4 1.4 7.6-6.8-3.5L5.2 22l1.3-7.6L1 9l7.6-1.3z"/>',18)
 const album=new Album()
 let isCup=true,cup=new Cup(),settled=false,newStamps:number[]=[],returnTo='',lastGoal=false
 const idName=(i:number)=>i<humans?who(i):names[i]
 const idBadge=(i:number)=>'<i class="dot" style="background:'+colors[i]+';font-style:normal">'+who(i)+'</i>'
 const goalText=()=>goals[cup.goal].label
 const book=$('.book')
 const rule=$('.rule')
 const roundTag=$('.roundtag')
 function finish(){
  if(settled)return
  settled=true
  if(isCup)cup.settle(game)
  newStamps=album.award(game,isCup?cup:null)
  record=Math.max(record,game.p[0].score);rounds++
  streak=game.winners.length===1&&game.winners[0]<humans?streak+1:0
 }
 function cupStandings(){
  return cup.cumulativeOrder.map((i,k)=>{
   const rank=1+cup.cumulativeOrder.findIndex(j=>cup.points[j]===cup.points[i]&&cup.total[j]===cup.total[i])
   return `<div class="line standing ${rank===1?'first':''}"><b>#${rank}</b>${idBadge(i)}<span>${names[i]}</span><small>${game.p[i].score} bites</small><em>+${cup.last[i]}${cup.cleared(game.p[i])?star:''}</em><strong>${cup.points[i]}</strong></div>`
  }).join('')
 }
 function syncMusic(){
  sound.sync(game.phase==='play'&&!modal&&!hostPaused&&!document.hidden,game.t,game.granny!=='cook')
 }
 function panel(type:string){
  modal=type;mask.hidden=!type;syncMusic()
  if(!type)return
  cancelAll()
  card.className='card '+type
  const row=(s:string)=>'<div class="row">'+s+'</div>'
  if(type==='help'||type==='pause'){
   card.innerHTML=`<h2>${type==='pause'?'Paused':'How to play'}</h2>
   ${isCup?'<p>3 rounds • 4 / 3 / 2 / 1 points<br>'+goalText()+' for 1 extra point.</p>':'<p>Most bites banked in 40s wins!</p>'}
   <div class="line"><span><b>Hold</b> to eat. <b>Release</b> to bank. A long neck takes longer to hide.</span></div>
   <div class="line"><span><b>Yellow?</b> Let go or risk a bluff. Red costs your unbanked bites.</span></div>
   <div class="line"><span><b>Double tap</b> to bait the next seat. Bite ${mode===2?3:5} steals. Hot pepper spits fire on bite 3.</span></div>
   <div class="line"><span>${game.twist?'<b>'+twists[game.twist][0]+'</b> · '+twists[game.twist][1]:'<b>Bite 8</b> makes you burp! Bank before the timer hits zero.'}</span></div>
   ${row(pill('audio',muted?'Sound off':'Sound on')+pill('home',game.phase==='play'||cup.round>1?'Leave':'Seats')+pill('close',type==='pause'?'Resume':'Got it',true))}`
  }else if(type==='leave'){
   card.innerHTML='<h2>Leave the table?</h2><p>Your current '+(isCup?'cup':'round')+' will end.<br>Your stamps stay yours.</p>'+row(pill('abandon','Leave')+pill('pause','Back',true))
  }else if(type==='seats'){
   card.innerHTML='<h2>Table for…</h2><p>Players on this phone</p>'+row([1,2,3,4].map(i=>pill('set'+i,i+'P',i===humans)).join(''))+
   row(pill('cup','3-round cup',isCup)+pill('solo','Quick game',!isCup))+
   '<p>'+(isCup?'Earn points over 3 rounds.<br>Trailing player picks the next rule.':'One round. Most bites wins!')+'</p><p>House rules</p>'+
   row(modes.map((m,i)=>pill('mode'+i,m,i===mode)).join(''))+'<p style="min-height:43px">'+descriptions[mode]+'</p>'+row(pill('album','Stamps')+pill('close','Done',true))
  }else if(type==='album'){
   card.innerHTML='<h2>Stamp book</h2><p>'+album.collected.size+' / 9 stamps · Best '+album.best+' · Cups '+album.cups+'</p><div class="stampgrid">'+badges.map(([title,sub],i)=>
    '<div class="stamp '+(album.collected.has(i)?'got':'')+'">'+(i===6?trophy:star)+'<b>'+title+'</b><small>'+(i===8?album.seen.size+'/5 rule cards':sub)+'</small></div>').join('')+
   '</div><p>Tablecloths · unlock with stamps</p><div class="cloths">'+sets.map((name,i)=>'<button data-do="cloth'+i+'" class="'+(i===album.cloth?'chosen':'')+'" '+(costs[i]>album.collected.size?'disabled':'')+'><i></i>'+(costs[i]>album.collected.size?costs[i]+' stamps':name)+'</button>').join('')+'</div>'+
   '<p class="storage">'+(album.persistent?'Shared on this device':'Session only · storage unavailable')+'</p>'+row(pill('back','Back',true))
  }else if(type==='pick'){
   card.innerHTML='<h2>Pick a twist</h2><p>'+(humans===1?'You choose':idName(cup.chooser)+' chooses')+' for round '+(cup.round+1)+'</p><p>One rule for everyone</p>'+
   cup.offers.map((id,i)=>'<button class="pickcard" data-do="pick'+id+'"><i>'+(i?'B':'A')+'</i><span><b>'+twists[id][0]+'</b>'+twists[id][1]+'</span></button>').join('')+row(pill('results','Back'))
  }else if(type==='end'){
   finish()
   const winner=game.winners,top=winner[0],champ=cup.winners
   const last=cup.round===3
   const title=isCup&&last?(champ.length>1?'Cup tied!':idName(champ[0])+' won the cup!'):(winner.length>1?'Round tied!':idName(top)==='YOU'?'You win!':idName(top)+' wins!')
   let rows=isCup?cupStandings():[0,1,2,3].sort((i,j)=>game.p[j].score-game.p[i].score).map(i=>`<div class="line ${winner.includes(i)?'first':''}"><b>#${1+game.p.filter(a=>a.score>game.p[i].score).length}</b>${idBadge(i)}<span>${names[i]}</span><strong>${game.p[i].score}</strong> bites</div>`).join('')
   const stamps=newStamps.length?'New · '+badges[newStamps[0]][0]+(newStamps.length>1?' +'+(newStamps.length-1):''):'Stamps '+album.collected.size+'/9'
   card.innerHTML='<h2>'+title+'</h2>'+(isCup?'<div class="subhead">'+trophy+' CUP '+cup.round+'/3 · '+(last?'FINAL':'STANDINGS')+'</div><div class="cols">Round bites &nbsp; +Pts &nbsp; Total</div>':'')+rows+
   (isCup?'<p class="bonus">'+star+' '+goalText()+' = +1 point</p><p class="fine">'+(last?'Ties use total bites · '+cup.cumulativeOrder.map(i=>cup.total[i]).join(' / '):'Place points · 4 / 3 / 2 / 1')+'</p>':'<p>Best '+record+' · Win streak '+streak+'</p>')+
   '<button class="gain" data-do="album">'+stamps+' ›</button>'+row(pill('home','Seats')+(isCup?(last?pill('newcup','New cup',true):pill('pick','Next round',true)):pill('again','Play again',true)))
  }
 }
 function reset(n=humans,go=false,keepCup=false){
  if(!keepCup)cup=new Cup()
  settled=lastGoal=false;newStamps=[]
  cancelAll();if(n!==humans){rounds=streak=record=0}
  humans=n;game=new Match(n,Math.random,sfx);game.mode=mode;game.twist=isCup?cup.twist:0;game.cloth=album.cloth;coach=keepCup?3:0;step=0;panel('')
  deck.className='deck'+(n>1?' multi':'')
  deck.innerHTML=(n===1?`<button class="side" data-do="seats" aria-label="Players">${friends}1P</button>`:'')+Array.from({length:n},(_,i)=>
   `<button class="pad" data-seat="${i}" aria-label="Eat ${i+1}" style="--tint:${colors[i]}"><div>${n===1?hand:''}<span></span></div><small></small><div class="meter" hidden><i></i></div></button>`).join('')+
   (n===1?'<button class="side" data-do="help" aria-label="Help"><div style="font-size:26px">?</div>Help</button>':'')
  tags.forEach((el,i)=>{el.querySelector('i')!.textContent=who(i)})
  if(go)game.phase='play'
  paint();prev=performance.now()
 }
 const show=(e:HTMLElement,on:boolean)=>{if(e.hidden===on)e.hidden=!on}
 function txt(el:Element,str:string){if(el.textContent!==str)el.textContent=str}
 function paint(){
  syncMusic()
  const m=game,ready=m.phase==='ready',warn=m.granny==='warn',look=m.granny==='look'
  show($('.logo'),ready);show($('.bar'),!ready);show($('.timer'),!ready);show($('.you'),ready&&humans===1)
  if(ready&&humans>1){
   show($('.bar'),true);$('.bar').style.top='88px';show($('.bar .clock'),false)
  }else{$('.bar').style.top='12px';show($('.bar .clock'),true)}
  show(book,ready);show(roundTag,isCup);show(rule,isCup&&m.twist>0)
  if(ready){
   book.style.top=humans===1?'89px':'136px'
   if(book.dataset.n!==String(album.collected.size)){
    book.dataset.n=String(album.collected.size);book.innerHTML=star+' '+album.collected.size+'/9'
   }
  }
  if(isCup){
   const goal=goals[cup.goal],done=cup.cleared(m.p[0])
   if(!lastGoal&&done&&humans===1)sound.play('dish')
   lastGoal=done
   const progress=humans===1?(done?'Done!':Math.min(goal.need,goal.count(m.p[0]))+'/'+goal.need):m.p.map((a,i)=>cup.cleared(a)?idName(i):'').filter(Boolean).join(' ')
   const label='<b>'+trophy+' CUP '+cup.round+'/3</b><span>'+goal.label+'</span><small>'+(progress||'Bonus +1')+'</small>'
   if(roundTag.dataset.content!==label){roundTag.dataset.content=label;roundTag.innerHTML=label}
   roundTag.classList.toggle('done',humans===1&&done)
   if(m.twist)txt(rule,twists[m.twist][0])
  }
  txt($('.clock span'),''+Math.ceil(m.remaining));$('.clock').style.color=m.remaining<=5?'#ff766b':'#fff5d7'
  $('.timer div').style.width=m.remaining/duration*100+'%'
  show($('.flare'),look)
  const alert=$('.alert')
  show(alert,warn||look||m.msg>0||!!m.menu)
  alert.classList.toggle('red',look)
  txt($('.alert span'),look?'FREEZE!':warn?'GRANNY?!':m.msg>0?m.banner:m.menu)
  show($('.alert i'),look||warn);$('.alert i').style.width=100*m.clock/m.span+'%'
  txt($('.perk'),m.menu&&(warn||look)?m.menu:'')
  const stats=$('.caption')
  let caption=ready?'<b>'+modes[mode]+' • 40 seconds</b><br>'+(isCup?'Round points · 4 / 3 / 2 / 1':'Most bites wins'):m.p.map((a,i)=>'<div><b style="color:'+colors[i]+'">'+(i<humans?who(i):names[i])+'</b><br>'+a.score+'</div>').join('')
  if(stats.dataset.v!==caption){stats.innerHTML=caption;stats.dataset.v=caption;stats.classList.toggle('race',!ready)}
  m.p.forEach((a,i)=>{
   const t=tags[i],f=flies[i]
   txt(t.querySelector('b')!,String(a.score));txt(t.querySelector('span')!,a.bag?'+'+a.bag:'')
   let label=a.stun>0&&a.flash===0?'* * *':a.flash>0?a.label:''
   show(f,!!label);show(flames[i],a.fire>0)
   if(a.fire>0){
    // Carry the fireball from the moving muzzle to the rim beside the next seat.
    const progress=1-a.fire/.65, side=i<2?1:-1, near=i===1||i===2
    const x0=seats[i][0]+side*((near?49:85)*a.neck+19)
    const y0=seats[i][1]+(near?-51:-6)*a.neck+12
    const [x1,y1]=[[110,277],[85,326],[220,355],[305,294]][m.target(i)]
    const dx=x1-x0,dy=y1-y0
    const f=flames[i];f.style.left=(x0+progress*dx)+'px';f.style.top=(y0+progress*dy+Math.sin(progress*Math.PI)*13)+'px'
    f.style.transform='translate(-50%,-50%) rotate('+(Math.atan2(dy,dx)+Math.PI/2)+'rad) scale('+(.4+.7*Math.sin(progress*Math.PI))+')'
   }
   if(label){
    const front=i===1||i===2
    f.style.top=(front?377:187)-9*(1-a.flash)+'px'
    f.style.left=(front?(i===1?55:345):seats[i][0])+'px'
    f.style.color=a.stun?'#ff9776':'#ffe359';txt(f,label)
   }
   if(i>=humans)return
   const btn=$('[data-seat="'+i+'"]')
   btn.dataset.down=a.held?'1':'0';btn.dataset.stun=a.stun?'1':'0'
   txt(btn.querySelector('span')!,humans===1?(a.stun?'DIZZY!':a.ret?'HIDING':a.held?'LET GO':'HOLD TO EAT'):'P'+(i+1))
   txt(btn.querySelector('small')!,a.stun?'Wait…':a.ret?'Banking…':a.held?(humans===1?'Hide in '+m.recovery(a.age).toFixed(2)+'s':'+'+a.bag+' bites'):a.cd>0?'Push in '+Math.ceil(a.cd)+'s':humans===1?'Double tap to push':'Hold')
   const meter=btn.querySelector<HTMLElement>('.meter')!
   show(meter,!!(a.held||a.ret||a.stun))
   const v=a.stun?a.stun/1.35:a.ret?a.ret/a.total:Math.min(1,a.age/2.4)
   meter.firstElementChild!.setAttribute('style','width:'+v*100+'%;background:'+(v>.72?'#ff6043':'#ffe35a'))
  })
  if(m.p[0].bag)coach=Math.max(coach,1)
  if(m.p[0].score)coach=Math.max(coach,2)
  if(m.checks>0&&m.granny==='cook')coach=3
  let tip=ready&&m.twist?twists[m.twist][2]:ready&&mode!==0?modes[mode]+(mode===1?' • Beat a bluff for +4':' • Steal on bite 3'):look?'Stay still!':warn?'Release to hide!':m.perk||((humans>1)?'Hold to eat • Tap twice to push':
    coach===0?'Hold to take a bite':coach===1?'Let go to bank':coach===2?'Hide when she turns':m.twist?twists[m.twist][2]:m.p[0].held?'Longer hold, slower hide':'Double tap to bait Bao')
  if(m.twist===5&&m.p[0].held&&humans===1&&!look&&!warn)tip='Bite '+m.p[0].combo+' • Stop at 7 for +7'
  let count=!(ready&&mode!==0)&&humans===1&&coach<3&&!m.perk?'<b>'+(coach+1)+'/3</b>':''
  const str=count+'<span>'+tip+'</span>'
  if(hint.innerHTML!==str)hint.innerHTML=str
 }
 const events=new AbortController()
 function on(el:EventTarget,event:string,fn:(e:any)=>void){el.addEventListener(event,fn,{signal:events.signal})}
 on(root,'click',e=>{
  const task=e.target.closest('button')?.dataset.do
  if(!task)return
  sound.enable();sound.play('ui')
  if(task==='audio'){muted=!muted;sound.mute(muted);syncMusic();$('.bar [data-do="audio"]').innerHTML=audioIcon(muted);if(modal)panel(modal)}
  else if(task==='again'){reset(humans,true)}
  else if(task==='newcup'){reset()}
  else if(task==='album'){returnTo=modal;panel('album')}
  else if(task==='back')panel(returnTo)
  else if(task.startsWith('cloth')){
   const id=+task.slice(-1)
   if(costs[id]<=album.collected.size){
    album.cloth=game.cloth=id;album.save();view.draw(game,time,0);panel('album')
   }
  }
  else if(task==='results')panel('end')
  else if(task==='pick')panel('pick')
  else if(task.startsWith('pick')&&cup.choose(+task.slice(4))){reset(humans,false,true)}
  else if(task==='close')panel('')
  else if(task==='home'&&(game.phase==='play'||(game.phase==='ready'&&isCup&&cup.round>1)))panel('leave')
  else if(task==='home'||task==='abandon'){reset();panel('seats')}
  else if(task==='cup'||task==='solo'){isCup=task==='cup';reset();panel('seats')}
  else if(task.startsWith('set')){reset(Number(task.slice(-1)));panel('seats')}
  else if(task.startsWith('mode')){if(mode!==+task.slice(-1))rounds=streak=record=0;mode=+task.slice(-1);reset();panel('seats')}
  else panel(task)
 })
 function down(key:string|number,i:number){
  if(modal||hostPaused||i<0||i>=humans||held.has(key)||[...held.values()].includes(i))return
  sound.enable();if(game.phase==='ready')prev=performance.now();held.set(key,i);game.start(i);paint()
 }
 function up(k:string|number,cancel=false){
  const i=held.get(k);if(i===undefined)return
  held.delete(k);game.release(i,cancel);paint()
 }
 on(deck,'pointerdown',e=>{
  const b=e.target.closest('[data-seat]')
  if(!b||e.button!==0)return
  e.preventDefault();b.setPointerCapture(e.pointerId);down(e.pointerId,+b.dataset.seat)
 })
 on(deck,'pointermove',e=>{
  const i=held.get(e.pointerId);if(i===undefined)return
  const r=$('[data-seat="'+i+'"]').getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)up(e.pointerId,true)
 })
 for(let ev of ['pointerup','pointercancel','lostpointercapture'])on(deck,ev,e=>up(e.pointerId,ev!=='pointerup'))
 on(root,'contextmenu',e=>e.preventDefault())
 on(window,'keydown',e=>{
  if(e.repeat)return
  if(e.code==='Escape'){if(!modal&&game.phase==='play')panel('pause');else if(modal==='pause')panel('');return}
  if(e.code==='Space'||keys.includes(e.code)){e.preventDefault();down(e.code,e.code==='Space'?0:keys.indexOf(e.code))}
 })
 on(window,'keyup',e=>up(e.code))
 function suspend(){cancelAll();if(!modal&&game.phase==='play')panel('pause')}
 on(window,'blur',suspend)
 on(document,'visibilitychange',()=>{if(document.hidden)suspend()})
 function loop(now:number){
  frame=requestAnimationFrame(loop)
  let d=Math.max(0,Math.min(.5,(now-prev)/1000));prev=now
  if(modal||hostPaused)return
  time+=d
  if(game.phase==='play'){
   step+=d
   while(step>=1/120){game.tick(1/120);step-=1/120}
   paint()
  }
  view.draw(game,time,d)
  if(game.phase==='end')panel('end')
 }
 reset();resize();frame=requestAnimationFrame(loop)
 if(location.hash==='#review'){
  Object.defineProperty(root,'review',{configurable:true,value:()=>({game,cup,album,isCup,camera:view.camera.matrixWorld.elements.slice(),modal})})
 }
 return {pause(v:boolean){hostPaused=v;if(v)suspend();syncMusic()},stop(){cancelAnimationFrame(frame);obs.disconnect();events.abort();view.dispose();sound.close();root.replaceChildren()}}
}
