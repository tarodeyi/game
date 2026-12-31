// Names and advice come from the packed items, with pair-specific readings.
const readings={
 brave:['勇','说出那句在心里排练了很久的话。'],bolt:['劲','把最想做的一件事，放在今天的第一格。'],
 cat:['暖','回家那一刻，先给小猫和自己一个拥抱。'],joy:['喜','把普通的星期二也过成小小的节日。'],
 wealth:['丰','赚到的第一笔钱，留一点犒劳自己。'],luck:['福','顺路去看看那家一直想进的小店。'],
 ice:['静','遇到难题，先喝完一杯茶再回答。'],free:['风','留一个没有安排的周末，想走就走。'],
 love:['缘','把想念说出口，让一个人知道。'],dream:['梦','给搁置的心愿定一个出发日期。'],
 pc:['巧','把重复的事交给工具，给好奇心留点时间。'],pie:['饱','把没兑现的大饼，换成一顿热饭。'],
 bill:['盈','理清旧账，给下一次旅行存下第一笔钱。'],cloud:['晴','有些问题，睡一觉再想就轻了。'],
 health:['安','今晚早些睡，明早去晒一会儿太阳。'],shield:['稳','把不愿意做的事，温柔而坚定地拒绝。'],
 mind:['明','给新想法留一页空白，慢慢写。'],chain:['恒','每天多走一步，也记得回头看看来路。'],
 hope:['光','明天再试一次，换一条路也可以。'],speed:['快','趁兴致正好，迈出第一步。'],
 crit:['星','让一次小小的冒险，打破熟悉的日常。'],food:['甜','和喜欢的人，好好吃一顿饭。']
}
const pairs=[
 ['brave','bolt','雷火开路','积攒的勇气有了去处，第一步就带风。'],
 ['wealth','luck','金玉满堂','好运落进你的口袋，也留一枚给远方。'],
 ['cat','joy','猫爪生花','小爪印一路开花，寻常日子也有烟火。'],
 ['ice','dream','冰河揽星','等湖面静下来，你会看清想追的星星。'],
 ['free','brave','乘风破浪','勇气撑起帆，自由会给你指路。'],
 ['love','cat','温柔满屋','你给出的拥抱，会变成回家时的灯光。']
]
const pairVariations=[
  ['等心里的雷声散去，勇气会替你掌灯。','别等最后一刻，现在就能点亮第一颗星。'],
  ['把烦心事放下，腾出双手接住好运。','这一班好运列车，刚好为你留了座。'],
  ['有猫咪守着夜晚，心事也会慢慢睡着。','再忙也别错过，猫咪等你回家的时间。'],
  ['看清水里的月亮，就知道梦该往哪儿走。','梦想没有截止日，慢慢走也算数。'],
  ['把纠结交给风，给勇气一个新去处。','顺着自己的风，不必追别人的时刻表。'],
  ['让一声呼噜，把心里的小雨哄停。','留一段不赶时间的傍晚，给爱和陪伴。']
]
const themes=[null,
 {paper:'#fff2d3',ink:'#862337',accent:'#bf2739',gold:'#ffdc80',bg:'#a21429',edge:'#ed5c38',label:'花灯祈福签',wish:'宜准点下班',titles:['鸿运当头','春风得意','福气叩门','花开有时','喜乐常在','百事从欢']},
 {paper:'#e2fff1',ink:'#154956',accent:'#137873',gold:'#b7f8dd',bg:'#103359',edge:'#238988',label:'月下解忧签',wish:'宜放过自己',titles:['云开月明','自在如风','清梦无忧','星河入怀','风轻心安','万事舒展']},
 {paper:'#fff0e4',ink:'#4a235e',accent:'#923574',gold:'#ffda70',bg:'#301852',edge:'#b33770',label:'午夜启程票',wish:'宜按自己的节奏',titles:['好事在途','恰逢其时','新程如愿','一路生花','前路有光','此刻出发']}
]
export function fortune(stage,bag){
  const theme=themes[stage],ids=bag.map(q=>q.id).sort()
  const match=pairs.find(([a,b])=>ids.includes(a)&&ids.includes(b))
  let seed=stage*97
  for(const id of ids)for(const ch of id)seed=(seed*31+ch.charCodeAt(0))%9973
  const index=seed%Math.max(1,ids.length)
  const chosen=ids[index],other=ids[(index+1)%ids.length]
  const line=match?(stage===1?match[3]:pairVariations[pairs.indexOf(match)][stage-2]):chosen?readings[chosen][1]:['','空着手也好，给新年留些惊喜。','心里空出来的地方，刚好安放月光。','轻装上车，下一站慢慢选。'][stage]
  const title=match&&stage===1?match[2]:chosen?theme.titles[seed%6]:'轻装上阵'
  const seal=chosen?readings[other][0]:'新'
  return {theme,stage,title,line,seal,num:String(seed).padStart(4,'0'),items:bag.map(q=>q.name).join(' · ')||'轻装出发'}
}
export function renderSlip(canvas,data,score){
  const {theme:t,stage:n,title,line,items,num,seal}=data
  canvas.width=1000;canvas.height=992
  const c=canvas.getContext('2d')
  const rect=(x,y,w,h,r,col)=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
  const circle=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
  const draw=(s,x,y,size,col,max=888,font='Microsoft YaHei',weight=900)=>{
    c.textAlign='center';c.textBaseline='middle';c.fillStyle=col
    c.font=weight+' '+size+'px "'+font+'", sans-serif';c.fillText(s,x,y,max)
  }
  const path=(pts,color,w)=>{c.strokeStyle=color;c.lineWidth=w;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}
  const g=c.createLinearGradient(0,0,820,520);g.addColorStop(0,t.bg);g.addColorStop(1,t.edge)
  rect(1,1,998,990,49,t.gold);rect(8,8,984,976,43,g)
  c.save();c.beginPath();c.roundRect(12,12,976,968,41);c.clip()
  for(let i=0;i<45;i++){
    const x=(i*149+77)%971,y=i*87%345
    if(x<270||x>730)circle(x,y,1+(i%4),t.gold)
  }
  if(n===1){
    for(const x of [139,861]){
      path([[x,0],[x,321]],t.gold,5)
      for(let i=0;i<4;i++){
        c.beginPath();c.ellipse(x,160,91-i*21,86,0,0,Math.PI*2)
        if(!i){c.fillStyle='#f6362e';c.fill()}
        c.strokeStyle='#ffb643';c.lineWidth=4;c.stroke()
      }
      for(const y of [65,240])rect(x-38,y,76,16,6,t.gold)
      for(let i=-2;i<=2;i++)path([[x+i*6,270],[x+i*7,309]],t.gold,3)
    }
  }else if(n===2){
    circle(819,149,92,'#fff5be');circle(784,122,80,'#226179')
    for(let i=0;i<4;i++){
      c.beginPath();c.moveTo(0,380)
      for(let x=0;x<1020;x+=4)c.lineTo(x,245+i*25+33*Math.sin(x*.009+i*1.34)+16*Math.sin(x*.021))
      c.lineTo(1000,390);c.closePath();c.fillStyle=['#63afae','#439597','#2b778a','#1f596d'][i];c.fill()
    }
    for(const x of [88,126,172])path([[x,129],[x+12,138],[x+25,123]],t.gold,4)
  }else{
    for(const x of [142,858]){
      circle(x,164,91,t.gold);circle(x,164,83,t.bg)
      for(let i=0;i<12;i++)circle(x+69*Math.cos(i*Math.PI/6),164+69*Math.sin(i*Math.PI/6),5,t.gold)
      path([[x-40,133],[x,164],[x,107]],t.gold,8)
    }
    for(let j=0;j<2;j++)path([[0,283+j*14],[1000,283+j*14]],t.gold,3)
  }
  draw('2 0 2 7    /    新 年 命 运 签',500,86,36,t.gold,520)
  draw(t.label,500,190,72,'#fff9df',525,'SimSun')
  rect(38,330,924,622,n===3?8:31,t.paper)
  rect(54,346,892,590,18,t.accent);rect(58,350,884,582,16,t.paper)
  draw('第 '+num+' 签     ✦     '+t.wish,500,412,35,t.accent)
  draw(title,465,535,110,t.ink,649,'SimSun')
  c.save();c.translate(846,529);c.rotate(.1);rect(-43,-43,86,86,12,t.accent);draw(seal,0,1,57,t.paper,75,'SimSun');c.restore()
  draw(line,500,656,40,t.ink,817,'Microsoft YaHei',700)
  c.setLineDash([10,10]);path([[100,734],[900,734]],t.accent,2);c.setLineDash([])
  draw('行李    '+items,500,791,37,t.accent,805)
  draw(score,500,870,33,t.ink,811)
  if(n===3)for(const x of [12,988])circle(x,732,29,t.bg)
  c.restore()
}
