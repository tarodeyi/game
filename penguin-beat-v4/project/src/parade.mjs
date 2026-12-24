import {fresh,advance,press,release,tracks,bpm,lead,clamp,tier,names,swipe,steer,moves,surfTime} from './chart.mjs'
import {Band} from './music.mjs'
import {world} from './scene.mjs'
const icon=(p,w=24)=>'<svg width="'+w+'" height="'+w+'" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.1">'+p+'</svg>'
const play=icon('<path d="M6 4L20 12 6 20Z"/>')
const back=icon('<path fill="none" stroke-width="4" d="M15 5L8 12 15 19"/>')
const sound=on=>icon('<path d="M3 10H7L12 5V19L7 14H3Z"/>'+(on?'<path fill="none" d="M16 8Q20 12 16 16M19 5Q25 12 19 19"/>':'<path d="M16 10L21 15M21 10L16 15"/>'))
const lock=icon('<rect x="5" y="11" width="14" height="10" rx="2"/><path fill="none" d="M8 11V8a4 4 0 1 1 8 0v3"/>')
const bird=icon('<path fill="#142d59" d="M4 14C4 -1 20 -1 20 14Q20 21 12 21T4 14Z"/><path fill="white" stroke="none" d="M6 14Q6 6 12 10Q18 6 18 14A6 6 0 0 1 6 14"/><circle cx="9" cy="12" r=".35"/><circle cx="15" cy="12" r=".35"/><path stroke="orange" d="M11 14H13L12 15Z"/>',29)
const arrows={left:180,right:0,up:-90,down:90}
const badge=d=>'<b class="badge" style="--c:'+moves[d][2]+'">'+('<svg viewBox="0 0 32 32" style="transform:rotate('+arrows[d]+'deg)"><path d="M5 16H26M16 6L26 16L16 26" stroke="white" fill="none" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/></svg>')+'</b>'
export function mount(root,previewThird=false){
 root.innerHTML=`<canvas></canvas><div class="ui">
 <button id="sound" class="round"></button>
 <section id="home">
 <div class="logo"><span>企鹅节拍</span><b>大冒险</b><i>♫</i><i>♪</i><em>✦</em><em>✦</em></div>
 <div class="select">
 <div class="line"><button class="round" id="prev" aria-label="上一关">${back}</button>
 <div class="track"><small id="level"></small><strong id="name"></strong></div>
 <button class="round" id="next" aria-label="下一关">${back}</button></div>
 <div class="dots"></div>
 <button id="play" class="yellow"></button>
 </div></section>
 <section id="hud" hidden>
 <div class="tools"><button class="round" id="pause" aria-label="暂停">${icon('<path d="M7 5H9V19H7ZM15 5H17V19H15Z"/>')}</button>
 <div class="count">${bird}<span id="count"></span></div></div>
 <div class="bar"><div></div></div>
 <div id="countdown"></div><button id="skip">跳过出场 ›</button><div id="catch"></div><div id="award"></div><div id="flash"></div><div id="gems"></div>
 <div id="mode"></div><div class="prompt"><div id="action"></div><div id="special"></div><div id="cue"></div>
 <div class="meter"><div></div><i></i></div></div>
 </section>
 <button id="endSkip" hidden>跳过演出 ›</button><section id="overlay" hidden><div class="card"><div id="result"></div><button class="yellow" id="resume"></button><div class="actions"><button id="retry">重新挑战</button><button id="levels">选关</button></div></div></section>
 </div>`
 const nodes=Object.fromEntries(Array.from(root.querySelectorAll('[id]'),el=>[el.id,el]))
 const $=id=>nodes[id]||root.querySelector('#'+id)
 const meter=root.querySelector('.meter'),bar=root.querySelector('.bar div')
 const badges=Object.fromEntries(Object.keys(arrows).map(d=>[d,badge(d)]))
 $('gems').innerHTML='<i></i>'.repeat(5)+'<span></span>'
 const gems=$('gems').children
 let visual,frameStamp=0
 const view=world(root.querySelector('canvas')),band=new Band()
 let l=previewThird?2:0,mode='home',s=null,raf,muted=false,pointer=null,prev=0,lastPaint=-1
 let records=[null,null,null]
 try{const data=JSON.parse(localStorage.getItem('penguin-beat-v1'));if(data?.length===3)records=data}catch{}
 const unlocked=()=>previewThird||records.findIndex(x=>!x)<0?2:records.findIndex(x=>!x)
 const stars=x=>x>=25?3:x>=15?2:1
 function volume(){
    $('sound').innerHTML=sound(!muted)
    $('sound').setAttribute('aria-label',muted?'打开声音':'静音')
    if(band.master)band.master.gain.value=muted?0:.82
 }

 let offset=0,ended=false
 try{offset=clamp(Number(localStorage.getItem('penguin-delay'))||0,-200,300)}catch{}
 function screens(m){
   if(m==='play')visual=undefined
   mode=m;root.dataset.screen=m;pointer=null
   $('home').hidden=m!=='home';$('sound').hidden=m==='play'||m==='ending'
   $('overlay').hidden=m!=='paused'&&m!=='result';$('hud').hidden=m!=='play'
   $('endSkip').hidden=m!=='ending'
 }
 function home(){
   band.stop();screens('home');s=null
   $('level').textContent='第'+'一二三'[l]+'关  ·  每分钟 '+bpm[l]+' 拍'
   $('name').textContent=tracks[l]
   root.querySelector('.dots').innerHTML=tracks.map((_,i)=>'<i class="'+(l===i?'on':'')+'"></i>').join('')
   $('play').disabled=l>unlocked()
   $('play').innerHTML=l>unlocked()?lock+'先完成第'+'一二'[l-1]+'关':play+' 开始游戏'
   if(previewThird)$('level').textContent='第'+'一二三'[l]+'关  ·  试玩不保存成绩'
   else if(records[l])$('level').textContent='第'+'一二三'[l]+'关  ·  '+'★'.repeat(stars(records[l].team))+'  最佳 '+records[l].team+' 只'
 }
 function start(short=false){
   if(l>unlocked())return
   ended=false;s=fresh(l);s.sound=(...args)=>band.sfx(...args);s.chime=n=>band.chime(n)
   s.short=short;band.start(s,short?3.25*s.beat:4);band.offset=offset/1000;volume();screens('play');lastPaint=-1
   s.t=band.heard();paint()
 }
 function pause(){
   if(mode!=='play')return
   $('retry').hidden=false;band.ctx.suspend()
   if(s.down!=null&&s.t-s.down>=.16)s.locked=true
   s.dragging=false;s.down=null;screens('paused')
   $('result').innerHTML='<small>'+tracks[l]+'</small><h1>暂停中</h1><p>蓝圈点击，金圈长按蓄力<br>绿箭头左右滑，紫箭头上滑<br>橙箭头下滑，冲浪时拖动追鱼</p><label for="delay">节拍微调　<span id="ms"></span></label><input type="range" id="delay" min="-200" max="300" step="10" value="'+offset+'"><small class="hint">声音比画面慢时，向右调</small>'
   $('delay').oninput=()=>{offset=+$('delay').value;$('ms').textContent=offset+' 毫秒';band.offset=offset/1000;try{localStorage.setItem('penguin-delay',offset)}catch{}}
   $('delay').oninput();$('resume').innerHTML=play+' 继续游戏'
 }
 function save(){
   if(previewThird)return
   const old=records[l]||{}
   records[l]={team:Math.max(s.team,old.team||0),best:Math.max(s.best,old.best||0),score:Math.max(s.points,old.score||0)}
   try{localStorage.setItem('penguin-beat-v1',JSON.stringify(records))}catch{}
 }
 function finish(){
   if(mode==='result')return
   band.stop();screens('result');s.t=Math.max(s.t,114.5)
   const k=tier(s.team)
   const lines=['下次多带些伙伴回来吧！','伙伴虽少，快乐不少！','我们是快乐的好伙伴！','企鹅派对，正式开始！','全员到达，一起欢呼吧！']
   $('result').innerHTML='<div class="top"><h1>'+names[k]+'</h1><div class="stars">'+'★'.repeat(stars(s.team))+'<span>'+'★'.repeat(3-stars(s.team))+'</span></div><small>'+lines[k]+'</small></div><strong>'+bird+' '+s.team+' / 30　'+s.points.toLocaleString()+' 分</strong><p>完美 '+s.perfect+'　最高连击 '+s.best+'　小鱼 '+s.total+'<br>滑动成功 '+s.swipes+(l?'　冲浪收集 '+s.surfCount:'')+'</p>'
   $('resume').innerHTML=play+(l<2?' 下一关':' 再来一次')
   $('retry').hidden=l===2
 }
 $('play').onclick=()=>start();$('prev').onclick=()=>{l=(l+2)%3;home()};$('next').onclick=()=>{l=(l+1)%3;home()}
 $('pause').onclick=pause;$('sound').onclick=()=>{muted=!muted;volume()}
 $('resume').onclick=()=>{
   if(mode==='paused'){band.ctx.resume();screens('play')}
   else {if(l<2)l++;start()}
 }
 $('retry').onclick=()=>{ $('retry').hidden=false;start(true)};$('levels').onclick=home
 $('skip').onclick=()=>start(true);$('endSkip').onclick=finish
 function down(e){
   if(mode!=='play'||e.target.closest('button,input')||pointer||s.t<0)return
   const t=band.heard(e.timeStamp)
   advance(s,t)
   const n=s.notes[s.i],w=root.clientWidth
   pointer={id:e.pointerId,x:e.clientX,y:e.clientY,w,i:s.i,dir:n?.dir,
     surfing:surfTime(s,t),start:s.side,hold:!!n?.hold}
   root.setPointerCapture?.(e.pointerId)
   if(pointer.surfing)steer(s,s.side)
   else if(n&&!n.dir){
     press(s,t)
     pointer.done=!n.hold
   }
 }
 function move(e){
   const p=pointer
   if(!p||mode!=='play'||p.id!==e.pointerId||p.done||p.hold)return
   const dx=e.clientX-p.x,dy=e.clientY-p.y,t=band.heard(e.timeStamp)
   if(p.surfing){
     if(surfTime(s,t))steer(s,p.start+dx*8.8/p.w)
     return
   }
   if(Math.max(Math.abs(dx),Math.abs(dy))<clamp(p.w*.065,15,30))return
   const d=Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'up':'down'
   if(d===p.dir&&swipe(s,t,d,p.i))p.done=true
 }
 function up(e){
   const p=pointer
   if(mode!=='play'||p?.id!==e.pointerId)return
   move(e)
   const t=band.heard(e.timeStamp)
   if(p.surfing)s.dragging=false
   else if(p.hold)release(s,t)
   pointer=null
 }
 function paint(){
   const t=s.t,n=s.notes[s.i],dt=n?n.at-t:0
   let phase=0,cue='',special=''
   const label=(id,txt)=>{const el=$(id);if(el.textContent!==String(txt))el.textContent=txt}
   const count=Math.ceil(-t/s.beat)
   $('skip').hidden=s.short||count<=3
   label('countdown',count>3?'':t<0?count:t<.56?'出发！':'')
   if(t<.57)$('countdown').style.transform='scale('+(1+clamp(1-(t/s.beat+count)*3)*.24)+')'
   if(n&&t>=0){
      const duration=n.hold?lead(n,s):s.beat*1.35
      if(dt<=duration){
        phase=clamp(1-dt/duration)
        if(n.hold){
          cue=s.locked?'已蓄满':s.down===null?'长按蓄力':dt<.12?'松开！':'蓄力中'
          special=n.final?'终极飞跃':s.down==null?'金色双环':'重拍松手，按住也能跳'
        }else if(s.i<6)cue=dt<=.11?'跳！':'跟着鼓点点击'
      }else if(t>40&&t<53.5||t>100)cue='滑行中'
   }
   const surf=surfTime(s,t),direction=n?.dir&&dt<=1.95*s.beat
   let title='',show=''
   if(surf){
      title='冰面冲浪　'+s.surfCount+' / '+s.trail.length
      cue=s.dragging?'追着小鱼滑':'按住左右拖动'
      special='每收集 4 条，招募 1 只'
      phase=0
   }else if(direction){
      show=n.dir;cue=moves[n.dir].slice(0,2).join('')
      special='';phase=clamp(1-dt/(1.95*s.beat))
   }
   if(s.level>0&&t>52.8&&t<53.4)cue='准备跳跃'
   const panel=$('action')
   if(panel.dataset.steps!==show){
     panel.dataset.steps=show;panel.innerHTML=badges[show]||''
   }
   label('mode',title)
   label('cue',cue);label('special',special);label('count',s.team)
   $('cue').style.color=n?.hold?'#ffe147':'#fff'
   meter.style.visibility=phase?'visible':'hidden'
   meter.firstElementChild.style.transform='scaleX('+phase+')'
   bar.style.transform='scaleX('+clamp(t/112)+')'
   const f=$('flash'),age=t-s.last
   label('flash',s.flash)
   f.style.color=!s.grade?'#ffaca5':s.grade===3?'#ffeb56':'white'
   f.style.opacity=clamp((.46-age)*6)
   if(age<.47)f.style.transform='translateY('+(-clamp(age)*22)+'px) scale('+(1+.16*clamp(1-age*6))+')'
   label('award',t-s.newAt<.92?(s.team===30?'全员到齐！':'伙伴 +'+s.add):'')
   const incoming=s.notes[s.landed]
   const target=incoming?.fish?incoming:n
   const collected=t-s.pick<1.26&&s.fish>0
   label('catch',surf?'':collected?'小鱼 +1　'+s.fish+'/3':target?.fish?'收集小鱼　'+(target.fish===1?0:s.fish)+'/3':'')
   if(lastPaint!==s.i){
      lastPaint=s.i
      const lit=s.streak%5||(s.streak?5:0)
      for(let j=0;j<5;j++)gems[j].classList.toggle('lit',j<lit)
      gems[5].hidden=s.streak<5
      gems[5].textContent='×'+s.streak
   }
 }
 function frame(ts){
    raf=requestAnimationFrame(frame)
    if(mode==='play'||mode==='ending'){
      // Smooth the block-wise audio clock for display. Input uses the actual event timestamp.
      const audio=band.heard(ts),dt=(ts-frameStamp)/1000
      if(!Number.isFinite(visual)||dt<=0||dt>.12||Math.abs(audio-visual-dt)>.06)visual=audio
      else{
        visual+=dt
        visual+=clamp((audio-visual)*.09,-.00065,.00065)
      }
      frameStamp=ts
      const t=Math.max(s.t,visual)
      advance(s,t)
      if(t>=s.notes.at(-1).land&&!ended){ended=true;save();screens('ending')}
      if(t>=112&&!s.fanfare){s.fanfare=true;band.ending(tier(s.team))}
      if(t>=s.notes.at(-1).land+5)finish()
      if(mode==='play')paint()
    }else if(ts-prev<32)return
    else if(mode==='result')s.t+=Math.min(.1,(ts-prev)/1000)
    prev=ts
    view.draw(s,l,ts/1000,mode==='home')
 }
 const hide=()=>{if(document.hidden)pause()}
 const cancel=()=>{if(pointer){pointer=null;if(s){s.dragging=false;s.down=null}}}
 root.addEventListener('pointerdown',down)
 window.addEventListener('pointermove',move)
 window.addEventListener('pointerup',up)
 window.addEventListener('pointercancel',cancel)
 document.addEventListener('visibilitychange',hide)
 window.addEventListener('blur',pause)
 volume();home();raf=requestAnimationFrame(frame)
 return {pause,destroy(){
 cancelAnimationFrame(raf);band.stop();band.ctx?.close();view.dispose()
 root.removeEventListener('pointerdown',down);window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up)
 window.removeEventListener('pointercancel',cancel);document.removeEventListener('visibilitychange',hide);window.removeEventListener('blur',pause);root.innerHTML=''
 }}
}
