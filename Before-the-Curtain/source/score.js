// One master timeline drives the baton, advance cues, judgment and metronome.
const PADS = [
  { name:'绯红',symbol:'●',key:'A',color:'#e46a5d',deep:'#873d38' },
  { name:'琥珀',symbol:'◆',key:'S',color:'#e4b25b',deep:'#805c34' },
  { name:'湖蓝',symbol:'■',key:'D',color:'#70abd0',deep:'#365975' },
  { name:'松绿',symbol:'▲',key:'F',color:'#89b897',deep:'#3e6551' }
];
const ROOMS = [
  {name:'丝绒小剧场',light:'#e0ae77'}, {name:'镜中包厢',light:'#9eb3bc'},
  {name:'停针钟楼',light:'#c4a066'}, {name:'提线人的阁楼',light:'#c18e98'}
];
const RULES = [
  {name:'同色落拍',short:'照牌按键',hint:'木偶举什么颜色，就在落拍时按那个颜色。'},
  {name:'镜面换色',short:'红 ⇄ 绿　黄 ⇄ 蓝',hint:'镜子调换了按钮。看见红按绿，看见绿按红；黄与蓝也互换。'},
  {name:'缄默休止',short:'看到「停」就松手',hint:'彩牌照常跟拍。木偶举起「停」时，整拍都要安静，等下一张彩牌。'},
  {name:'余光记谱',short:'记住颜色，暗下再按',hint:'色牌只在抬手时亮起，随后会被黑纱盖住。记住它，等指挥棒落下再按。'}
];
function nextChoice(bag,last,total){
  if(!bag.length)for(let i=0;i<total;i++)bag.push(i);
  const pool=bag.filter(i=>i!==last),choices=pool.length?pool:bag;
  const id=choices[Math.floor(Math.random()*choices.length)];bag.splice(bag.indexOf(id),1);return id;
}
function roomTempo(number){return Math.min(132,68+6*(number-1));}
function roomWindow(number){return Math.max(108,170-5*(number-1));}
function challengeChart(count,rule){
  const chart=compose(count);
  if(rule===2){for(let j=2+Math.floor(Math.random()*2);j<count-1;j+=3+Math.floor(Math.random()*2))chart[j]=-1;}
  return chart;
}
function compose(count,random=Math.random){
  const seq=[];let bag=[];
  while(seq.length<count){
    if(!bag.length){bag=[0,1,2,3];for(let i=3;i>0;i--){const j=Math.floor(random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]];}
      if(bag[0]===seq.at(-1))[bag[0],bag[1]]=[bag[1],bag[0]];}
    seq.push(bag.shift());
  }return seq;
}
function verdict(expected,pad,delta,w){
  if(pad!==expected)return 'wrong';if(delta< -w)return 'early';if(delta>w)return 'late';
  return Math.abs(delta)<=w*.46?'perfect':'good';
}

