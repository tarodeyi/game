function dialog(title,content,actions){
 $('dialog').hidden=false;$('card').innerHTML='<h2>'+title+'</h2>'+content+'<div class=row></div>'
 for(let [txt,fn] of actions){let b=document.createElement('button');b.textContent=txt;b.onclick=()=>{$('dialog').hidden=true;fn()};$('card').lastChild.append(b)}
}
function resetPose(){result=null;stats={};chain='';burst=-50;attack=last='';hit=hurt=block=lastAt=-50;particles=[];combo=0;fever=-1;showing='';$('msg').textContent=''}
function home(){
 mode='menu';silence();resetPose();$('menu').hidden=false;$('hud').hidden=true;$('dialog').hidden=true
 index=unlocked()
 if(chapters[index]?.tune!==chosen)compose(index);refresh()
 $('select').textContent='关卡卷轴 · 第 '+(index+1)+' 关'
 $('go').textContent=index?'再赴江湖':'踏入江湖'
 drawLand(4)
}
function list(){stopSample();
 dialog('江湖行迹','<div id=stages></div><p>每五关与师兄对招 · 重试保留谱面</p>',[['返回',home]])
 for(let i=unlocked();i>=0;i--){
 let b=document.createElement('button');b.className='stage'
 b.innerHTML='<b>第 '+(i+1)+' 关　'+(i%5===4?'问剑堂':'随机行旅')+'</b><span>'+(save.stars[i]?'★'.repeat(save.stars[i]):'挑战')+'</span>'
 b.onclick=()=>{compose(i);brief(i)};$('stages').append(b)
 }
}
let burst=-50;let chain=''
let training=false
function brief(i){stopSample();
 let s=chapters[i]||compose(i)
 dialog('第 '+(i+1)+' 关 · '+s.name,'<p>《'+s.song+'》　'+s.bpm+' BPM　'+Math.round(s.chart.length*60/s.bpm)+' 秒</p><p>'+s.tip+'</p><p>音符进入白圈时按键或点击招式<br>'+[...s.keys].map(a=>label[a]+' '+$(a).querySelector('small').textContent).join('　')+'</p>最高分　'+(save.scores[i]||0),[['回山',home],['免伤练习',()=>start(i,true)],['拔剑',()=>start(i,false)]])
}
$('go').onclick=()=>brief(index);$('select').onclick=list
$('help').onclick=()=>{stopSample();
 dialog('踏歌剑诀','<p>音符从右向左移动，进入白圈时出招。<br>左斩 A　格挡 S　右斩 D<br>突刺 F　横扫 H<br>也可点底部按钮。第 4 关起格挡。<br>第 7 关起 J 跃起、K 闪避。<br>第 16 关起 L 蓄力，按住一拍。</p><p>连续精准出招积攒剑意。满 12 点时觉醒 16 拍，得分翻倍并抵消一次失误。<br>失误扣一颗心，十次完美回复一颗。</p><p>判定偏移　<output id=delayVal>'+save.delay+'</output> ms<br><input id=delay type=range min=-150 max=150 step=5 value="'+save.delay+'"><br>经常慢拍可向右调整</p>',[['知道了',store]])
 $('delay').oninput=e=>{$('delayVal').textContent=save.delay=+e.target.value}
}
function status(){
 $('life').textContent=training?'练习': '♥'.repeat(life)+'♡'.repeat(5-life)+(shield?' ✦':'')
 $('score').textContent=String(score).padStart(5,'0')
 $('combo').textContent=combo>1?combo+' COMBO':''
}
function start(i,practice=training){
 if(!library[chapters[i].tune]){loadSong(chapters[i].tune).then(()=>start(i,practice));return}
 stopSample()

 training=practice
 index=i;stage=chapters[i];beat=60/stage.bpm;resetPose();initSound();drawLand(stage.scene);hold=null
 notes=[]
 for(let [n,a] of [...stage.chart].entries())if(a!=='-')notes.push({n,a,memory:stage.boss&&n>=40&&n<68,done:false})
 stepNo=score=peak=perfect=miss=quality=energy=parries=reply=0;life=5;shield=false
 notes.push(...stage.extra.map(o=>({...o,done:false})));notes.sort((a,b)=>a.n-b.n)
 for(let a of 'LGRFHJEC')$(a).hidden=!stage.keys.includes(a)
 $('name').textContent='第 '+(i+1)+' 关 · '+stage.name
 $('menu').hidden=$('dialog').hidden=true;$('hud').hidden=false
 $('tip').textContent=stage.tip;status()
 startTime=audio.currentTime+.2;mode='play';music()
}
function pause(){
 if(mode!=='play')return
 if(hold){hold=null}mode='pause';audio.suspend()
 dialog('暂歇','<p>'+stage.name+'　·　'+score+' 分</p><p>'+stage.tip+'</p>'+sliders(),[['回山',home],['重试',()=>start(index)],['继续',()=>{audio.resume();mode='play'}]]);hookVolume()
}
$('pause').onclick=pause
document.onvisibilitychange=()=>{if(document.hidden){stopSample();pause()}}
function finish(win){
 if(mode!=='play')return
 resumeTime=clock();mode='end';won=win;finishAt=performance.now();silence()
 $('hud').hidden=true
 let acc=quality/Math.max(1,notes.filter(x=>x.done).length),stars=acc>=.94?3:acc>=.78?2:1
 if(win&&!training){save.stars[index]=Math.max(save.stars[index]||0,stars);save.scores[index]=Math.max(score,save.scores[index]||0);store()}
 let opts=[['选关',()=>{home();list()}],['重试',()=>start(index)]]
 if(training)opts.push(['正式闯关',()=>start(index,false)])
 else if(win)opts.push(['下一关',()=>{chosen=(chosen+1)%songs.length;loadSong(chosen);refresh();compose(index+1);brief(index+1)}])
 else opts.push(['回山',home])
 setTimeout(()=>dialog(training?'练习结束':win?(stage.boss?'剑成出山':'胜 · '+stage.name):'惜败', (win&&!training?'<div style="color:#b75c12;font-size:4vmin">'+'★'.repeat(stars)+'</div>':'')+'<p>'+stage.song+'　·　'+score+' 分</p>准确率 '+(100*acc).toFixed(1)+'%　最高连击 '+peak+'<p>完美 '+perfect+'　弹反 '+parries+'　失误 '+miss+'</p><p>抢拍 '+(stats.抢拍||0)+'　慢拍 '+(stats.慢拍||0)+'　错招 '+(stats.错招||0)+'　漏招 '+(stats.漏招||0)+'　早放 '+(stats.早放||0)+'</p>'+(stage.boss?'对招命中 '+reply+' / 12':''),opts),840)
}
