import track from './music/Kitchen-Capers.mp3?url'

// Vite emits a local asset in Creator and embeds a data URL in the offline build.
async function readTrack(){
 if(track.startsWith('data:')){
  const bytes=atob(track.slice(track.indexOf(',')+1))
  const data=new Uint8Array(bytes.length)
  for(let i=0;i<bytes.length;i++)data[i]=bytes.charCodeAt(i)
  return data.buffer
 }
 const response=await fetch(track)
 if(!response.ok)throw new Error('Music unavailable')
 return response.arrayBuffer()
}

export function createMusic(ctx:AudioContext,output:GainNode){
 let decoded:AudioBuffer, source:AudioBufferSourceNode, volume:GainNode
 let elapsed=0, ducked=false, active=false, disposed=false
 function start(){
  if(disposed||!active||!decoded||source)return
  source=ctx.createBufferSource()
  volume=ctx.createGain()
  source.buffer=decoded
  source.loop=true
  source.connect(volume).connect(output)
  volume.gain.value=0
  mix()
  source.start(0,elapsed%decoded.duration)
 }
 function mix(){
  volume.gain.setTargetAtTime(ducked ? .10 : .38,ctx.currentTime,ducked ? .025 : .10)
 }
 function stop(){
  if(!source)return
  const old=source, gain=volume
  gain.gain.setTargetAtTime(0,ctx.currentTime,.012)
  old.onended=()=>{old.disconnect();gain.disconnect()}
  old.stop(ctx.currentTime+.07)
  source=null
 }
 // Decode once, off the critical path. Late completion respects the most recent
 // pause, mute or teardown. The game and its cues can run without the track.
 void readTrack().then(data=>ctx.decodeAudioData(data)).then(buffer=>{
  decoded=buffer
  start()
 }).catch(()=>{if(!disposed)console.warn('Sneaky Feast music could not be decoded.')})
 return {
  sync(playing:boolean,seconds:number,danger:boolean){
   active=playing
   elapsed=seconds
   const changed=ducked!==danger
   ducked=danger
   if(!active)stop()
   else if(!source)start()
   else if(changed)mix()
  },
  dispose(){disposed=true;stop()}
 }
}
