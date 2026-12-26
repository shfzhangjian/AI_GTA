(()=>{
'use strict'
const {clamp,dist,rand}=Raid, C=40,W=23,H=15,PI=Math.PI
const tanks=[
 {id:'L-7',name:'游隼',type:'轻型侦察坦克',ability:'霰弹',note:'扇形散射五发炮弹，近距离破阵',speed:151,hp:110,rate:.31,dmg:25,cd:4.5},
 {id:'M-12',name:'铁卫',type:'主战坦克',ability:'穿甲弹',note:'高速贯穿砖墙与敌车，钢墙可阻挡',speed:116,hp:165,rate:.49,dmg:48,cd:5.5},
 {id:'H-90',name:'雷锤',type:'双炮重型坦克',ability:'火箭巢',note:'发射三枚高爆火箭，范围破坏',speed:89,hp:225,rate:.78,dmg:39,cd:7}
]
// Western half including the centre lane. Both flanks get the same cover.
const arenas=[
 ['红砖要塞','巷战 · 砖墙',0x967158,0xbf5031,[
 '.##.#.##.##.','.##.#.##.##.','....#.SS....','S.#....#.##S','..#.##.#....','###.##...#O#',
 '....S..#....','.##...##.SS.','.##.#....##.','....#.##....','S.#...##.##.']],
 ['双桥渡口','水道 · 浮桥',0x7e9e53,0xbe6744,[
 '.tt.#..S.##.','....#..S....','~~..~~.#.tt.','....~..#.tt.','.#O.~....##S',
 '~~~~==~~~~~=','~~~~==~~~~~=','....tt......','.#S....##.O#','.#...#....S.','...tt#.##...']],
 ['松林伏击','树林 · 隐蔽',0x548451,0xad704d,[
 'tt..#..ttt..','...tt#.tt.S.','.S.tt.....S.','....t.#O#...','tt#...#...tt','tt..SS..#.tt',
 '...ttt..#...','.#..ttS...#.','.#O....tt.#.','...S.#.tt...','tt...#....S.']],
 ['极地哨所','冰面 · 惯性',0xb0cad6,0x6882a0,[
 '.##.iiii..#.','....iSSi..#.','iii.iiii....','iSi....#.iii','iii.##...iSi','..#.O#.#.iii',
 'S.#....#....','....iiiiiiS.','.##.i#O#ii..','....iiiiii#.','.S.##.....#.']],
 ['沙海油库','油桶 · 连爆',0xd7a959,0xb16a37,[
 '...O#..##...','.S.##..#O.#.','.#....S...#O','...##...S...','##.O#.#.S.##',
 '......#.....','.S.#O.#.O#S.','...##...##..','.#....S....O','.#O.#...##..','....#.O.##..']],
 ['钢铁工坊','钢墙 · 迂回',0x666b7b,0xcd6237,[
 '..SS.#..S...','.....#.OS.S.','.###...##.S.','..OS.S....#.','S..S.S.##...','.#...#.S..OS',
 '.#.###...S..','...O...S.S#.','SS..SS.#....','..#....#.#S.','..#.SS...#..']]
].map(([name,desc,soil,brick,rows])=>({name,desc,soil,brick,rows}))
const cell=(x,y)=>Math.floor(x/C)+Math.floor(y/C)*W,center=i=>({x:(i%W+.5)*C,y:(Math.floor(i/W)+.5)*C})
const home=13*W+11
function grid(index){
 const m=arenas[index-3],build=[],blocks=[],tiles=[]
 for(let row of ['............',...m.rows,'..........##','..........#B','..........##']){
  if(row.length!==12)throw Error(row)
  for(let ch of row+[...row.slice(0,-1)].reverse().join('')){
   const i=tiles.length;tiles.push(ch)
   const kind={'#':'brick',S:'steel',O:'oil'}[ch]
   if(!kind)continue
   const hp=kind==='brick'?52:kind==='oil'?20:999
   blocks[i]={...center(i),w:C,h:C,id:build.length,kind,hp,max:hp,hit:-9}
   build.push(blocks[i])
  }
 }
 return {m,build,blocks,tiles}
}
function drawGrid(c,g){
 c.fillStyle='#'+g.m.soil.toString(16);c.fillRect(0,0,58,42)
 g.tiles.forEach((ch,i)=>{
  c.fillStyle=({'#':'#893a26',S:'#29374a',O:'#ff5b14',t:'#1a5334','~':'#258bdd','=':'#ebbd71',i:'#efffff',B:'#ffcb18'})[ch]||'transparent'
  c.fillRect(Math.floor(i%W*2.52),Math.floor(i/W)*2.8,2.5,2.8)
 })
}
const adj=i=>[i+W,i-W,i%W?i-1:-1,i%W<W-1?i+1:-1].filter(j=>j>=0&&j<W*H)
const angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x)
const pos=(p,a,r)=>({x:p.x+r*Math.cos(a),y:p.y+r*Math.sin(a)})
const inBounds=(x,y,r=0)=>x>=r&&y>=r&&x<W*C-r&&y<H*C-r
class TankBattle{
 constructor(map,crew){
  this.land=grid(map);this.map=map;this.t=this.score=this.kills=this.stage=this.uid=0
  this.r=rand(811+map);this.inputs={};this.players=[];this.enemies=[];this.shots=[];this.fx=[];this.zones=[];this.drops=[]
  this.truck={...center(home),a:0,hp:320,max:320,kind:'base'}
  for(const u of crew){
   const p={id:u.id,slot:u.slot??this.players.length,ship:u.ship,name:u.name,kind:'tank',kills:0,up:[0,0,0]}
   this.inputs[p.id]={};this.revive(p);this.players.push(p)
  }
  this.route();this.wave()
 }
 revive(p){
  const hp=tanks[p.ship].hp
  Object.assign(p,center(W*13+[8,14,6,16][p.slot]),{vx:0,vy:0,hp,max:hp,a:-PI/2,tur:-PI/2,dead:0,immune:2,hit:-5,fired:-5,gun:0,alt:0,boost:0,sup:p.sup||0,ping:0})
 }
 say(msg){this.flash=msg;this.until=this.t+2.1}
 event(k,p,n=1){this.fx.push({id:++this.uid,k,x:p.x,y:p.y,t:this.t,n,a:p.a||0,unit:p.kind})}
 wave(){
  this.left=7+this.stage*3+(this.players.length-1)*4
  this.timer=this.stage?4:.55
  this.say(this.stage?'防线稳固 · 选择强化':'守住金星基地 · 阻截敌军')
 }
 // Reverse weighted path field. A breakable shortcut costs more than an open lane.
 route(){
  const g=this.land,d=this.cost=Array(W*H).fill(Infinity),q=[home]
  d[home]=0
  while(q.length){
   const i=q.shift()
   for(let j of adj(i)){
    const b=g.blocks[j]
    if(g.tiles[j]==='~'||b?.kind==='steel')continue
    const n=d[i]+(b?.hp?4:1)
    if(n<d[j]){d[j]=n;q.push(j)}
   }
  }
 }
 spawn(){
  const boss=this.stage===2&&this.left===1
  const type=boss?3:[0,1,0,2,1,0,2][(this.left+this.stage)%7]
  let i=[1,6,11,16,21][(this.uid+this.left*3+Math.floor(this.r()*5))%5]
  if(this.enemies.some(e=>dist(e,center(i))<40)){this.timer=.24;return}
  const hp=Math.round([46,85,145,480][type]*(1+.16*(this.players.length-1)))
  this.enemies.push({...center(i),id:++this.uid,kind:boss?'boss':'tank',type,max:hp,hp,a:PI/2,tur:PI/2,gun:.9,hit:-1,fired:-1,next:i})
  this.left--;this.timer=Math.max(.68,1.86-this.stage*.24-this.players.length*.16)
  if(boss)this.say('重装指挥坦克抵达')
 }
 wall(x,y){
  const b=this.land.blocks[cell(x,y)]
  return b?.hp?b:null
 }
 clear(p,e){
  const n=Math.ceil(dist(p,e)/7)
  for(let j=1;j<n;j++)if(this.wall(p.x+(e.x-p.x)*j/n,p.y+(e.y-p.y)*j/n))return false
  return true
 }
 move(p,dt){
  const r=13
  for(let key of ['x','y']){
   const before=p[key]
   p[key]+=p['v'+key]*dt
   for(let dx of [-r,r])for(let dy of [-r,r]){
    const x=p.x+dx,y=p.y+dy,i=cell(x,y)
    if(!inBounds(x,y)||this.land.tiles[i]==='~'||i===home||this.wall(x,y)){
     p[key]=before;p['v'+key]=0
    }
   }
  }
 }
 shot(p,a,dmg,style='shell',offset=0){
  const friendly=p.ship!==undefined
  const speed=style==='pierce'?670:friendly?495:196+this.stage*15
  this.shots.push({...pos(p,a+PI*.5,offset),a,dmg,speed,style,id:++this.uid,owner:friendly?p.id:0,ttl:2.3,through:[]})
  p.fired=this.t
 }
 control(p,dt){
  const v=this.inputs[p.id]||{},u=tanks[p.ship]
  for(let k of ['gun','alt','boost','sup','ping','immune'])p[k]=Math.max(0,p[k]-dt)
  if(p.dead){p.dead=Math.max(0,p.dead-dt);if(!p.dead)this.revive(p);return}
  if(v.mod>=1&&v.mod<=3&&p.up.reduce((a,b)=>a+b,0)<this.stage){
   p.up[v.mod-1]++
   if(v.mod===3){p.hp=p.max;p.sup=0}
  }
  if(v.dash&&!p.boost){p.boost=5;p.immune=Math.max(p.immune,.5)}
  let dx=v.x||0,dy=v.y||0,l=Math.hypot(dx,dy),k=u.speed*(p.boost>4.5?2:1)/Math.max(1,l)
  if(l>.1)p.a=Math.atan2(dy,dx)
  const grip=Math.min(1,dt*(this.land.tiles[cell(p.x,p.y)]==='i'?3:30))
  p.vx+=(dx*k-p.vx)*grip;p.vy+=(dy*k-p.vy)*grip;this.move(p,dt)
  let aim=v.manual?{x:p.x+v.ax,y:p.y+v.ay}:null
  if(!aim){
   const targets=this.enemies.filter(e=>e.hp).sort((a,b)=>dist(p,a)-dist(p,b))
   aim=targets.find(e=>this.clear(p,e))||targets[0]||pos(p,p.a,150)
  }
  const a=p.tur=angle(p,aim)
  if(v.alt&&!p.alt){
   p.alt=u.cd*(1-.21*p.up[1])
   this.event(p.ship===2?'launch':'cannon',p)
   if(!p.ship)for(let i=-2;i<=2;i++)this.shot(p,a+i*.17,44)
   if(p.ship===1)this.shot(p,a,160,'pierce')
   if(p.ship===2)for(let i=-1;i<=1;i++)this.shot(p,a+.12*i,82,'rocket')
  }else if(v.fire&&!p.gun){
   p.gun=u.rate/(1+p.up[0]*.32)
   this.event(['light','cannon','siege'][p.ship],p)
   for(let z of (p.ship===2?[-4,4]:[0]))this.shot(p,a,u.dmg,'shell',z)
  }
  if(v.ping&&!p.ping){this.zones.push({...aim,k:'ping',ttl:3});p.ping=2}
  if(!p.sup&&(v.heal||v.strike)){
   p.sup=20-4*p.up[2]
   if(v.heal){
    this.zones.push({x:p.x,y:p.y,k:'heal',ttl:5})
    this.say('维修圈生效 · 可修复基地')
   }else{
    for(let i=-2;i<=2;i++)this.zones.push({...pos(aim,a+PI/2,i*56),k:'strike',ttl:.96+i*.13,owner:p.id})
    this.event('launch',p)
   }
  }
  for(let item of this.drops)if(item.ttl>0&&dist(p,item)<26){
   item.ttl=0;p.hp=Math.min(p.max,p.hp+60);p.sup=Math.max(0,p.sup-5);this.event('heal',p)
  }
 }
 enemy(e,dt){
  const next=center(e.next),near=dist(next,e)<1.5
  if(near){
   Object.assign(e,next)
   const candidates=adj(e.next).filter(i=>this.cost[i]<this.cost[e.next])
   if(candidates.length)e.next=candidates[Math.floor(this.r()*candidates.length)]
  }
  const to=center(e.next),b=this.wall(to.x,to.y)
  const aim=this.players.filter(p=>!p.dead&&dist(p,e)<(this.land.tiles[cell(p.x,p.y)]==='t'?105:258)&&this.clear(e,p)).sort((a,b)=>dist(a,e)-dist(b,e))[0]
  const base=this.truck,goal=dist(base,e)<310&&this.clear(e,base)
  let target=goal?base:aim||b
  e.a=angle(e,to);e.tur=angle(e,target||to)
  if(!b&&!goal&&(!aim||dist(e,aim)>125)){
   let step=Math.min(dist(e,to),dt*[65,48,36,39][e.type])
   const n=pos(e,e.a,step)
   if(!this.enemies.some(other=>other!==e&&dist(n,other)<30&&dist(n,other)<dist(e,other)&&other.id<e.id))Object.assign(e,n)
  }
  e.gun-=dt
  if(target&&e.gun<=0){
   e.gun=[1.76,1.49,2.05,1.13][e.type]*(.93+this.r()*.15)
   this.event('enemy',e)
   this.shot(e,e.tur,[14,19,31,32][e.type])
   if(e.type===3)for(let n of [-1,1])this.shot(e,e.tur+n*.26,16)
  }
 }
 hurt(o,dmg,owner){
  if(!o?.hp||o.immune>0||o.kind==='steel')return
  o.hit=this.t;o.hp=Math.max(0,o.hp-dmg)
  if(o.hp){if(o.max&&o.w===undefined)this.event('hit',o);return}
  this.event('boom',o,o.kind==='oil'||o.kind==='boss'||o.kind==='base'?2.15:o.w?.55:1.23)
  if(o.w){
   o.destroyed=this.t;this.route()
   if(o.kind==='oil')this.blast(o,86,121,owner,true)
  }else if(o.ship!==undefined)o.dead=4
  else if(o!==this.truck){
   this.kills++;this.score+=[100,175,250,1500][o.type]
   const p=this.players.find(p=>p.id===owner)
   if(p){p.kills++;p.sup=Math.max(0,p.sup-1.3)}
   if(this.kills%4===0)this.drops.push({x:o.x,y:o.y,ttl:13})
  }
 }
 blast(q,r,dmg,owner,oil=false){
  for(let o of [...this.enemies,...this.land.build])if(o.hp&&dist(q,o)<r)this.hurt(o,dmg,owner)
  if(oil)for(let p of [...this.players,this.truck])if(dist(p,q)<r)this.hurt(p,38,0)
 }
 projectile(q,dt){
  if(q.ttl<=0)return
  q.ttl-=dt
  for(let j=0;j<2;j++){
   Object.assign(q,pos(q,q.a,q.speed*dt/2))
   if(!inBounds(q.x,q.y)){q.ttl=0;return}
   let b=this.wall(q.x,q.y)
   const other=this.shots.find(s=>!!s.owner!==!!q.owner&&s.ttl>0&&dist(s,q)<7)
   if(other){this.event('spark',q);q.ttl=other.ttl=0;return}
   const o=b||(q.owner?this.enemies:[...this.players,this.truck]).find(p=>p.hp&&dist(p,q)<(p.type===3?20:16))
   if(!o)continue
   if(q.style==='pierce'&&o.kind!=='steel'){
    const key=(b?'b':'e')+o.id
    if(!q.through.includes(key)){q.through.push(key);this.hurt(o,q.dmg,q.owner)}
    continue
   }
   q.ttl=0
   if(q.style==='rocket'){this.event('boom',q,.95);this.blast(q,55,q.dmg,q.owner)}
   else{this.hurt(o,q.dmg,q.owner);if(b&&b.hp)this.event('spark',q)}
   return
  }
 }
 tick(dt){
  if(this.end)return
  this.t+=dt;this.timer-=dt
  if(this.left&&this.timer<=0&&this.enemies.length<6+this.players.length*2)this.spawn()
  for(let p of this.players)this.control(p,dt)
  for(let e of this.enemies)if(e.hp)this.enemy(e,dt)
  for(let q of this.shots)this.projectile(q,dt)
  for(let z of this.zones){
   z.ttl-=dt
   if(z.k==='heal')for(let o of [this.truck,...this.players])if(o.hp&&dist(o,z)<=128)o.hp=Math.min(o.max,o.hp+dt*15)
   if(z.k==='strike'&&z.ttl<=0){this.event('boom',z,1.8);this.blast(z,74,145,z.owner)}
  }
  for(let d of this.drops)d.ttl-=dt
  for(let k of ['shots','zones','drops'])this[k]=this[k].filter(x=>x.ttl>0)
  this.fx=this.fx.filter(o=>o.t>this.t-.42)
  this.enemies=this.enemies.filter(o=>o.hp)
  if(!this.truck.hp)this.end='lose'
  else if(!this.left&&!this.enemies.length){
   if(++this.stage===3)this.end='win'
   else{this.truck.hp=Math.min(this.truck.max,this.truck.hp+36);this.wave()}
  }
 }
 snapshot(){
  const {players,truck,enemies,shots,fx,zones,drops,t,stage,score,kills,flash,until,end,left}=this
  const damage=this.land.build.filter(b=>b.hp<b.max).map(b=>[b.id,b.hp,b.max,b.hit,b.destroyed])
  return {players,truck,enemies,shots,fx,zones,drops,t,stage,score,kills,flash,until,end,left,damage}
 }
}
Object.assign(Raid,{tanks,arenas,grid,drawGrid,TankBattle})
})()
