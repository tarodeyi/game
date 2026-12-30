/* Use the packaged PCM recordings. No network or media element is required for Web Audio. */
const tracks = {
  music: {url:'drums.wav', gain:.68, loop:true},
  fire: {url:'pop.wav', gain:.94, loop:false}
}
let wantMusic=false, outputBus, musicOffset=0, fallback=false, pendingTimer
function soundLabel(){
  const t=tracks.music
  const playing=fallback ? t.player && !t.player.paused && t.player.readyState>=2 :
    t.node && audio?.state==='running'
  const label=muted?'开声音':playing?'静音':wantMusic?'点此开声':'开声音'
  if(mute.textContent!==label)mute.textContent=label
}
function unlock(){
  if(fallback)return
  try {
    if(!audio){
      const Context=window.AudioContext||window.webkitAudioContext
      if(!Context)throw Error('Web Audio unavailable')
      audio=new Context()
      outputBus=audio.createGain()
      outputBus.connect(audio.destination)
      audio.onstatechange=()=>{
        if(audio.state==='running'&&wantMusic&&!muted&&!fallback&&!document.hidden)startTrack(tracks.music)
        soundLabel()
      }
    }
    if(audio.state!=='running')audio.resume().catch(()=>useMedia())
  }catch{useMedia()}
}
function stopTrack(t,rewind=false){
  if(t.node){
    if(t.loop)musicOffset=(audio.currentTime-t.started+t.buffer.duration)%t.buffer.duration
    t.node.onended=null
    t.node.stop()
    t.node.disconnect()
    t.node=null
  }
  if(t.player){
    t.player.pause()
    if(rewind)t.player.currentTime=0
  }
  if(t.loop&&rewind)musicOffset=0
}
function useMedia(){
  if(!fallback){
    for(const t of Object.values(tracks))stopTrack(t)
    fallback=true
  }
  if(wantMusic&&!muted&&!document.hidden)startTrack(tracks.music)
}
function readWav(t){
  if(!t.url.startsWith('data:'))return null
  const raw=atob(t.url.slice(t.url.indexOf(',')+1))
  const bytes=new Uint8Array(raw.length)
  for(let i=0;i<bytes.length;i++)bytes[i]=raw.charCodeAt(i)
  const view=new DataView(bytes.buffer)
  const channels=view.getUint16(22,true),rate=view.getUint32(24,true)
  if(view.getUint16(20,true)!==1||view.getUint16(34,true)!==16||view.getUint32(36)!==0x64617461)return null
  const pcm=new Int16Array(bytes.buffer,44)
  const result=audio.createBuffer(channels,pcm.length/channels,rate)
  for(let c=0;c<channels;c++){
    const samples=result.getChannelData(c)
    for(let i=0;i<samples.length;i++)samples[i]=pcm[i*channels+c]/32768
  }
  return result
}
function startTrack(t){
  if(muted||document.hidden||!t||(t.loop&&!wantMusic))return
  if(!t.loop)stopTrack(t,true)
  if(!fallback&&audio){
    try{
      if(t.node)return
      t.buffer??=readWav(t)
      if(t.buffer){
        if(!t.channel){
          t.channel=audio.createGain()
          t.channel.gain.value=t.gain
          t.channel.connect(outputBus)
        }
        const n=audio.createBufferSource()
        n.buffer=t.buffer
        n.loop=t.loop
        n.connect(t.channel)
        const offset=t.loop?musicOffset:0
        n.onended=()=>{if(t.node===n)t.node=null;n.disconnect()}
        n.start(0,offset)
        t.node=n
        t.started=audio.currentTime-offset
        soundLabel()
        return
      }
    }catch(e){console.warn('Web Audio',e.message)}
    if(t.loop){useMedia();return}
  }
  if(!t.player){
    t.player=new Audio(t.url)
    t.player.volume=t.gain
    t.player.loop=t.loop
    t.player.addEventListener('playing',soundLabel)
  }
  if(t.player.paused)t.player.play().catch(e=>{console.warn('Playback',e.message);soundLabel()})
}
function playMusic(){
  if(muted||document.hidden||paused)return
  wantMusic=true
  unlock()
  startTrack(tracks.music)
  clearTimeout(pendingTimer)
  if(!fallback&&audio?.state!=='running'){
    pendingTimer=setTimeout(()=>{if(wantMusic&&!muted&&!document.hidden&&audio?.state!=='running')useMedia()},1350)
  }
  soundLabel()
}
function playFire(){if(!muted)startTrack(tracks.fire)}
function pauseMusic(rewind=false){
  wantMusic=false
  clearTimeout(pendingTimer)
  stopTrack(tracks.music,rewind)
  soundLabel()
}
function quiet(rewind=false){
  pauseMusic(rewind)
  stopTrack(tracks.fire,true)
}
mute.onclick=()=>{
  if(mute.textContent==='静音'){
    muted=true
    if(outputBus)outputBus.gain.value=0
    quiet()
  }else{
    muted=false
    if(outputBus)outputBus.gain.value=1
    playMusic()
  }
}
// Some touch browsers only grant playback on release. Retry on that same gesture.
function resumeOnAction(e){
  if(e.target===mute||muted||paused||document.hidden||state===2)return
  if(state===1||wantMusic){
    if(!wantMusic||(!fallback&&audio?.state!=='running')||(fallback&&tracks.music.player?.paused))playMusic()
  }else if(e.target===renderer.domElement||e.target===dash)playMusic()
}
for(const event of ['pointerdown','pointerup','touchend','keydown','click'])document.addEventListener(event,resumeOnAction,true)
function sound(f){
  if(muted||!audio||audio.state!=='running'||!outputBus)return
  const o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime
  o.connect(v);v.connect(outputBus)
  o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(f*.28,t+.19)
  v.gain.value=.15;v.gain.exponentialRampToValueAtTime(.001,t+.21)
  o.start();o.stop(t+.22)
}
