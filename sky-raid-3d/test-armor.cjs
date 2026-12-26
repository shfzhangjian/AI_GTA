const assert=require('node:assert/strict')
require('./game/world.js')
require('./game/tank.js')
const {TankBattle,tanks,arenas}=Raid
const battle=(map,count=1)=>new TankBattle(map,Array.from({length:count},(_,i)=>({id:i+1,slot:i,name:'P'+i,ship:(1+i)%3})))
function siege(map,count){
 const s=battle(map,count)
 const offset=count===4?0:[0,0,0,130,130,160][map-3]
 for(let j=0;j<60*165&&!s.end;j++){
  for(const p of s.players){
   const x=offset?s.truck.x+Math.sign(p.x-s.truck.x)*offset-p.x:0
   s.inputs[p.id]={x:Math.abs(x)>4?Math.sign(x):0,y:0,fire:true,alt:true,mod:1,strike:true}
  }
  s.tick(1/60)
 }
 assert.equal(s.end,'win',arenas[map-3].name+' '+count+' players')
 assert.equal(s.stage,3)
 assert.equal(s.kills,30+12*(count-1))
 assert.ok(s.players.every(p=>p.up[0]===2))
 const restored=Raid.grid(map)
 for(const [i,hp] of JSON.parse(JSON.stringify(s.snapshot())).damage)restored.build[i].hp=hp
 assert.deepEqual(restored.build.map(b=>b.hp),s.land.build.map(b=>b.hp))
 assert.ok(s.land.build.filter(b=>b.kind==='steel').every(b=>b.hp===b.max))
 console.log('PASS',arenas[map-3].name,count+'p',Math.round(s.t)+'s',s.kills,'kills')
}
for(let map=3;map<9;map++){
 const s=battle(map)
 for(const i of [1,6,11,16,21])assert.ok(Number.isFinite(s.cost[i]))
 for(let j=0;j<60*95&&!s.end;j++)s.tick(1/60)
 assert.equal(s.end,'lose')
 siege(map,1);siege(map,4)
}
{
 const s=battle(4),p=s.players[0]
 p.x=20;p.y=220;p.vy=125
 for(let i=0;i<60;i++)s.move(p,1/60)
 assert.ok(p.y<240)
 p.x=220;p.y=220;p.vy=125
 for(let i=0;i<60;i++)s.move(p,1/60)
 assert.ok(p.y>320)
 p.immune=0;s.hurt(p,400,0);assert.ok(p.dead)
 for(let i=0;i<245;i++)s.tick(1/60)
 assert.ok(!p.dead&&p.hp===tanks[p.ship].hp)
 s.truck.hp=130;s.inputs[1]={heal:true}
 for(let i=0;i<30;i++)s.tick(1/60)
 assert.ok(s.truck.hp>130)
}
{
 const s=battle(7),b=s.land.build.find(b=>b.kind==='oil')
 s.hurt(b,60,1);assert.ok(!b.hp)
 assert.ok(s.land.build.some(a=>a!==b&&!a.hp))
 const p=s.players[0]
 s.shot(p,0,20);s.shot({x:p.x+5,y:p.y},Math.PI,15)
 s.projectile(s.shots[0],1/60)
 assert.equal(s.shots[1].ttl,0)
}
console.log('PASS blocked river, bridge, respawn, field repair, oil blast, shell intercept')
