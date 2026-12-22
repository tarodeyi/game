function compose(i){
 let boss=i%5===4,scene=boss?3:i===0?4:pick([0,1,2,4].filter(x=>x!==chapters[i-1]?.scene))
 let tune=chosen,bpm=rates[tune],bars=24
 let keys='L'+(i>=3?'G':'')+'RFH'+(i>=6?'JE':'')+(i>=15?'C':'')
 let chart='----',extra=[]
 for(let b=1;b<bars-1;b++){
 let part=pick(['L-R-','R-L-','L-LR','R-RL','LR-L','RL-R'])
 if(i===0&&b<3)part=b===1?'L-L-':'R-R-'
 else if(i>0&&Math.random()<Math.min(.94,.22+i*.07))part=pick(['LRRL','RLLR','LLRR','RLRL','LRLR'])
 if(i===0&&b===3)part='LLR-'
 if(i===0&&b===4)part='RRL-'
 if(i>=3&&b%2)part='G'+part.slice(1)
 if(i>=6&&b%3===2)part=part.slice(0,2)+(b%2?'E':'J')+'-'
 if(i>=15&&b%6===3)part='C--R'
 if(b>=5&&part[0]!=='C'){
 let accents=[[5,8,10,13,17,20,22],[5,7,9,12,14,17,19,21],[5,6,9,11,14,17,18,21,22],[5,8,9,13,16,21],[5,7,8,10,13,15,17,19,22],[5,8,11,12,15,18,20,22],[5,6,8,9,11,13,14,17,19,20,22],[5,7,8,9,12,14,16,17,20,21]][tune]
 if(accents.includes(b))part=(accents.indexOf(b)%2?'H':'F')+part.slice(1)
 if(i===0&&b===5)part='F-L-'
 if(i===0&&b===8)part='H-R-'
 if(i===0&&b>=17&&b%2===1)part=part[0]+'RLR'
 }
 if(boss&&b>=9&&b<=16)part=b%2?'----':pick(['LRG-','RGL-','GLL-','RRG-','LGR-'])
 else if(i>=10&&b%Math.max(2,6-Math.floor(i/5))===0&&part[3]==='-')extra.push({n:b*4+2.5,a:pick('LR')})
 chart+=part
 }
 chart+='L---'
 return chapters[i]={name:['竹海听风','落英渡','飞泉涧','问剑堂','云海问剑'][scene],mid:Math.floor(bars/2)*4,event:boss?'听剑回招':i===0?'御剑穿云':pick(['御剑穿云','落英剑阵']),scene,boss,keys,bpm,chart,extra,tune,root:roots[tune],song:songs[tune],tip:boss?'师兄示范三招，记住顺序，下一小节回招':i>=15?'蓄力按住一拍，剑气自动释放':i>=10?'留意半拍连斩':i>=6?'跃起越障，闪身避剑':i>=3?'金圈格挡，精准命中自动弹反':'蓝色「刺」按 F，粉色「扫」按 H'}
}
compose(0)
let index=0,stage=chapters[0],save={stars:[],scores:[],delay:0,muted:false,bgm:100,fx:54}
try{Object.assign(save,JSON.parse(localStorage.tagexing2||'{}'))}catch{}
const store=()=>{try{localStorage.tagexing2=JSON.stringify(save)}catch{}}
const unlocked=()=>save.stars.filter(Boolean).length
index=unlocked();if(index)compose(index)
let mode='menu',notes=[],audio,master,mix,beat,startTime,stepNo,timer,buffer
let score,combo=0,peak,life,perfect,miss,quality,parries,energy,fever=-1,shield,reply
let attack='',hit=-50,hurt=-50,block=-50,last='',lastAt=-50,particles=[],resumeTime=0,finishAt,won,showing='',msgColor=''
const label={F:'刺',H:'扫',J:'跃',E:'闪',C:'蓄',L:'左',R:'右',G:'挡'},colors={F:'#94dfff',H:'#f8a5e6',J:'#a1dbff',E:'#debaff',C:'#ffbc77',L:'#70fce6',R:'#ff9070',G:'#ffdb75'},dir={F:0,H:1,J:0,E:-1,C:1,L:-1,G:0,R:1}
const clock=()=>audio.currentTime-startTime
