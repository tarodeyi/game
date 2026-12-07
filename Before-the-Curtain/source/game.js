(() => {
  'use strict';
  const $=id=>document.getElementById(id),art=theatre($('stage')),music=orchestra();
  const padEls=[...document.querySelectorAll('.pad')],keyMap=['KeyA','KeyS','KeyD','KeyF'];
  let roomNumber=1,rule=0,upcoming=null;
  const sceneryBag=[],ruleBag=[];
  const lossText={wrong:'颜色按错了',early:'抢在落拍前按下了',late:'错过了落拍',rest:'休止拍发出了声音'};
  let mode='title',act=0,chart=[],first=0,next=0,schedule=0,firstPlayable=0;
  let perfect=0,landed=0,actPerfect=0,review=null,resumeMode='run',interEnd=0,pauseLeft=0;
  let cueKey='',nextEpilogue=0,endStamp=0,manualPreview=-1,previewUntil=0;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,stack=matchMedia('(max-width:560px) and (orientation:portrait)');
  const expected=i=>rule===1?3-chart[i]:chart[i];
  const period=()=>60000/roomTempo(roomNumber),at=i=>first+i*period();
  const perfNow=()=>performance.now(),frac=x=>x-Math.floor(x);
  function phase(m){mode=m;$('cabinet').dataset.mode=m;cueKey='';$('card').hidden=m==='run';$('hud').hidden=m!=='run';$('cue').hidden=m!=='run';
    $('pause').hidden=m!=='run'&&m!=='between';padEls.forEach(b=>b.disabled=m!=='run'&&m!=='title');}
  function panel(folio,title,story,rules,action,foot){
    $('folio').textContent=folio;$('title').textContent=title;$('story').textContent=story;$('rules').textContent=rules;
    $('action').firstChild.textContent=action+' ';$('cardFoot').textContent=foot;
  }
  function message(text){if($('feedback').textContent!==text)$('feedback').textContent=text;}
  function flash(i){const e=padEls[i];e.classList.add('pressed');clearTimeout(e.release);e.release=setTimeout(()=>e.classList.remove('pressed'),118);}
  function rail(fraction,color){$('rail').style.setProperty('--note',color);$('dotL').style.left=(50-43*fraction)+'%';$('dotR').style.left=(50+43*fraction)+'%';}
  function restartCount(n,t){
    firstPlayable=next;schedule=next-n;first=t+(n+.17)*period()-next*period();
    review=null;phase('run');message('预备');$('tempo').textContent=roomTempo(roomNumber)+' BPM';
    $('actNum').textContent='第 '+roomNumber+' 间 · '+RULES[rule].name;$('roomName').textContent=ROOMS[act].name;
    $('footerRight').textContent=RULES[rule].short;
  }
  function begin(t){
    music.stop();music.unlock();act=upcoming.scene;rule=upcoming.rule;roomNumber=upcoming.number;upcoming=null;
    chart=challengeChart(Math.min(16,8+2*Math.floor(roomNumber/2)),rule);next=0;actPerfect=0;
    $('steps').textContent='0 / '+chart.length+' 拍';restartCount(3,t);
  }
  function newShow(){perfect=0;landed=0;sceneryBag.length=ruleBag.length=0;
    ruleBag.push(1,2,3);upcoming={scene:nextChoice(sceneryBag,-1,ROOMS.length),rule:0,number:1};begin(perfNow());}
  function lose(reason,t,input){
    if(mode!=='run')return;phase('lose');music.stop();music.sting(false);endStamp=t;nextEpilogue=t+1380;
    const detail=reason==='rest'?'她举起了休止牌，你却敲响了按钮。':reason==='wrong'?'这一拍该按'+PADS[expected(next)].name+'，你按了'+PADS[input].name+'。':reason==='early'?'两点还没合上，指挥棒也还悬着。':'木槌落下，台下少了一声回应。';
    panel('第 '+roomNumber+' 间 · '+lossText[reason],'轮到你了','你想松开手。帷幕上方，那只戴手套的手却先动了。',detail+' 丝线勒住了你的手腕。你穿着自己的外套，在台上替她领拍。台下的椅子空着，等下一个幸运儿。','重新入场','本场跟中 '+landed+' 拍　／　完美 '+perfect+' 拍');
    $('footerRight').textContent='演出仍在继续';message(lossText[reason]);rail(0,'#c18478');
  }
  function complete(t){
    music.stop();
    upcoming??={scene:nextChoice(sceneryBag,act,ROOMS.length),rule:nextChoice(ruleBag,rule,RULES.length),number:roomNumber+1};
    phase('between');interEnd=t+11000;
    const r=RULES[upcoming.rule];
    panel('已穿过 '+roomNumber+' 间剧场',r.name,'下一间是「'+ROOMS[upcoming.scene].name+'」，节拍为 '+roomTempo(upcoming.number)+' BPM。',r.hint,'准备好了，入场','本房完美 '+actPerfect+' 拍');message('换景');
    rail(0,'#c5ac87');
  }
  function pause(){
    if(mode!=='run'&&mode!=='between')return;resumeMode=mode;pauseLeft=interEnd-perfNow();music.stop();phase('paused');
    panel('幕间暂停','暂时停拍','木偶的手停在半空。',resumeMode==='run'?'继续后会重新给出预备拍，再接回下一拍。':'继续后，换景倒数会从暂停处恢复。','继续演出','Esc 继续');message('暂停');
  }
  function resume(){music.unlock();if(resumeMode==='run'){if(next>=chart.length){complete(perfNow());return;}restartCount(2,perfNow());}
    else{complete(perfNow());interEnd=perfNow()+Math.max(0,pauseLeft);}}
  function eventTime(e){const n=perfNow();return Number.isFinite(e.timeStamp)&&Math.abs(e.timeStamp-n)<1500?e.timeStamp:n;}
  function press(i,t){
    if(mode==='title'){flash(i);manualPreview=i;previewUntil=t+520;message(PADS[i].name+' · '+PADS[i].key);return;}
    if(mode!=='run'||next>=chart.length)return;
    const target=at(next),p=period();
    // Ignore inputs during the numbered count-in. The first colour opens one beat before the strike.
    if(next===firstPlayable&&t<target-p)return;
    flash(i);if(chart[next]<0){lose('rest',t,i);return;}
    const result=verdict(expected(next),i,t-target,roomWindow(roomNumber));
    if(result!=='perfect'&&result!=='good'){lose(result,t,i);return;}
    landed++;if(result==='perfect'){perfect++;actPerfect++;}
    review={index:next,time:t,judgment:result};next++;
    $('steps').textContent=next+' / '+chart.length+' 拍';message(result==='perfect'?'完美落拍':'跟上了');
  }
  function scheduleNotes(t){
    if(!music.ready())return;
    while(schedule<chart.length&&at(schedule)<=t+155){
      if(at(schedule)>t-70){const intro=schedule<firstPlayable;
        music.beat(at(schedule),act,intro?-1:schedule,Math.max(0,chart[schedule]??0),period()/1000,chart[schedule]===-1&&!intro);}
      schedule++;
    }
  }
  function cue(tag,caption,shape,name,color){
    if(cueKey===tag)return;cueKey=tag;$('cueLabel').textContent=caption;$('cueShape').textContent=shape;$('cueName').textContent=name;$('cue').style.setProperty('--cue',color);
  }
  function tick(t){
    if(mode==='between'){const remain=Math.ceil((interEnd-t)/1000);if(remain<=0)begin(t);else $('cardFoot').textContent='下一间将于 '+remain+' 秒后开场';}
    if(mode==='lose'&&t+130>=nextEpilogue){
      if(nextEpilogue<t-70)nextEpilogue=endStamp+Math.ceil((t-endStamp)/690)*690;
      if(t+130>=nextEpilogue){music.epilogue(nextEpilogue);nextEpilogue+=690;}
    }
    if(mode!=='run')return;
    scheduleNotes(t);
    if(next===chart.length){if(t>=at(next-1)+Math.max(220,period()*.37))complete(t);return;}
    if(t>at(next)+roomWindow(roomNumber)+24){
      if(chart[next]!==-1){lose('late',t);return;}
      next++;review=null;$('steps').textContent=next+' / '+chart.length+' 拍';message('休止通过');
    }
    const pick=shown(t),p=period(),remaining=at(pick)-t;
    if(remaining>p){
      const n=Math.max(1,Math.min(3,Math.floor((remaining+1)/p)));
      cue('count'+n,'预备拍','',String(n),'#e2cba7');rail(Math.min(1,remaining/p-Math.floor(remaining/p)),'#d0b793');
    }else{
      const raw=chart[pick],covered=rule===3&&remaining<p*.48,rest=raw===-1;
      const pad=PADS[raw],color=covered||rest?'#c5b8b3':pad.color;
      cue('note'+pick+(covered?'hidden':''),RULES[rule].name,rest?'×':covered?'◈':pad.symbol,rest?'停':covered?'回想':pad.name,color);
      rail(Math.min(1,Math.abs(remaining)/p),color);
      if(review&&t-review.time>540)message('等落拍');
      else if(!review&&t>=at(next)-p)message('等落拍');
    }
  }
  function shown(t){if(review&&t<at(review.index)+Math.min(125,period()*.18))return review.index;return Math.min(next,chart.length-1);}
  function frame(t){
    tick(t);
    const live=mode==='run',failed=mode==='lose',p=period();
    const pick=live?shown(t):-1;
    const concealed=live&&rule===3&&at(pick)-t<p*.48;
    const pad=live&&at(pick)-t<=p&&!concealed?chart[pick]:mode==='title'&&t<previewUntil?manualPreview:-1;
    art.render({act,t:t/1000*(reduced?.64:1),side:!live,stack:stack.matches,human:failed,
      play:live||failed,phase:live?frac((t-first)/p):failed?frac((t-endStamp)/690):0,
      rest:live&&chart[pick]===-1&&at(pick)-t<=p,covered:concealed,pad,color:pad>=0?PADS[pad].color:null});
    requestAnimationFrame(frame);
  }
  $('action').onclick=()=>{if(mode==='title'||mode==='lose')newShow();else if(mode==='between')begin(perfNow());else if(mode==='paused')resume();};
  $('pause').onclick=pause;$('audio').onclick=()=>{const on=music.toggle();$('audio').textContent=on?'♪　声音开':'♪　静音';$('audio').setAttribute('aria-pressed',String(on));};
  padEls.forEach((el,i)=>{el.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();press(i,eventTime(e));});
    el.addEventListener('click',e=>{if(e.detail===0)press(i,eventTime(e));});});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(e.repeat)return;e.preventDefault();mode==='paused'?resume():pause();return;}
    const i=keyMap.indexOf(e.code);if(i<0)return;e.preventDefault();if(!e.repeat)press(i,eventTime(e));});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});window.addEventListener('blur',pause);
  requestAnimationFrame(frame);
})();
