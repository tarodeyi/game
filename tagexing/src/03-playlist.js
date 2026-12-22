const pick=a=>a[Math.floor(Math.random()*a.length)]
const songs=['云上来信','桃花快马','破阵长风','雪落空庭','灯市游龙','潮生夜渡','踏火行军','星河御风'],rates=[100,116,136,88,124,108,148,132],roots=[146.832,130.813,164.814,130.813,174.614,110,146.832,123.471]
const recordings={{MUSIC}}
const library=[],decoder=new OfflineAudioContext(2,1,32000)
let chosen=3,preview=null,playAfterLoad=false
const pending=[]
function loadSong(i){
 if(library[i])return Promise.resolve(library[i])
 if(!pending[i])pending[i]=decoder.decodeAudioData(Uint8Array.from(atob(recordings[i]),c=>c.charCodeAt(0)).buffer).then(track=>{
  pending[i]=null
  if(i===chosen){library.length=0;library[i]=track;refresh()}
  return track
 })
 return pending[i]
}
loadSong(chosen)
function refresh(){
 $('songname').textContent=songs[chosen]+' · '+rates[chosen]+' BPM'
 $('preview').textContent=preview?'Ⅱ 停止':library[chosen]?'▶ 试听':'载入中'
 $('preview').disabled=!library[chosen]
 $('go').disabled=!library[chosen]
}
function stopSample(){
 playAfterLoad=false;if(preview){preview.onended=null;preview.stop();preview=null}
 refresh()
}
function sample(){
 stopSample()
 if(save.muted){save.muted=false;soundIcon();store()}
 initSound()
 let src=preview=audio.createBufferSource()
 src.buffer=library[chosen];src.connect(mix)
 src.onended=()=>{if(src===preview){preview=null;refresh()}}
 src.start(0,4*60/rates[chosen],32*60/rates[chosen]);refresh()
}
function choose(k){
 let play=!!preview||playAfterLoad
 stopSample();chosen=(k+songs.length)%songs.length
 compose(index);refresh();drawLand(4)
 playAfterLoad=play
 let id=chosen
 loadSong(id).then(()=>{if(id===chosen&&playAfterLoad&&mode==='menu'&&!preview&&$('dialog').hidden)sample()})
}
$('songname').onclick=()=>{
 stopSample()
 dialog('笛箫剑谱','<div class="tracks"></div><p>选择曲目后试听八小节</p>',[['返回',refresh]])
 songs.forEach((song,i)=>{
  let btn=document.createElement('button')
  btn.className=i===chosen?'selected':''
  btn.innerHTML=song+'<small>'+['曲笛 · 古琴','梆笛 · 琵琶','洞箫 · 战鼓','洞箫 · 铃音','梆笛 · 锣鼓','洞箫 · 拨弦','梆笛 · 行军','曲笛 · 电音'][i]+' · '+rates[i]+' BPM</small>'
  btn.onclick=()=>{initSound();$('dialog').hidden=true;playAfterLoad=true;choose(i)}
  $('card').querySelector('.tracks').append(btn)
 })
}
$('backSong').onclick=()=>choose(chosen-1)
$('nextSong').onclick=()=>choose(chosen+1)
$('preview').onclick=()=>preview?stopSample():sample()
refresh()

const chapters=[]
