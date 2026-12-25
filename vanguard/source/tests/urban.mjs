import assert from 'node:assert/strict'
import {createGame,command,snapshot,step} from '../src/sim.js'
import {canStand,hasCover} from '../src/navigation.js'
import {windowArc,urbanCover} from '../src/urban.js'

const game=mapId=>createGame({mapId,races:[0,1],seed:42,ai:false})
const g=game(9)
const b=g.urban.lots[0],bid=b.bid
const foot=g.entities.filter(e=>e.team===0&&e.kind==='infantry').slice(0,4)
const red=g.entities.find(e=>e.team===1&&e.kind==='infantry')
const tank=g.entities.find(e=>e.team===1&&e.kind==='tank')
const post=u=>command(g,u.team,{type:'garrison',ids:[u.id],bid})
const leave=u=>command(g,u.team,{type:'exit',ids:[u.id]})
const control=(u,extra)=>command(g,u.team,{type:'control',id:u.id,dx:0,dz:0,yaw:Math.PI/2,...extra})
assert.ok(post(foot[0])) // Out of range
for(const [i,u] of [...foot,red].entries())Object.assign(u,{x:b.x-b.r-1,z:b.z+i*.4})
assert.ok(command(g,0,{type:'garrison',ids:[foot[0].id],bid:1.1}))
assert.equal(control(foot[0]),'')
assert.equal(post(foot[0]),'')
assert.ok(foot[0].control)
assert.equal(foot[0].garrison,bid)
assert.ok(windowArc(foot[0],red)&&!windowArc(foot[0],{x:b.x+40,z:b.z}))
assert.equal(leave(foot[0]),'')
assert.ok(foot[0].control&&canStand(g.nav,foot[0].x,foot[0].z,foot[0].r))
assert.equal(post(foot[0]),'')
assert.ok(post(red)) // Enemy cannot take a friendly seat
for(const u of foot.slice(1,3))assert.equal(post(u),'')
assert.ok(post(foot[3]))
assert.equal(new Set(foot.slice(0,3).map(u=>u.seat)).size,3)
const before=snapshot(g)
assert.equal(before.entities.filter(e=>e.garrison===bid&&e.cover&&e.y>=4).length,3)
assert.equal(command(g,0,{type:'move',ids:[foot[1].id],x:b.x-40,z:b.z}),'')
assert.ok(!foot[1].garrison)
assert.equal(post(foot[3]),'')
assert.equal(canStand(g.nav,b.x,b.z,.4),false)
Object.assign(tank,{aim:Math.PI/2,x:b.x-b.r-19,z:b.z,y:0})
for(let i=0;i<12&&!g.nav.fallen.has(bid);i++){
  tank.cooldown=0
  assert.equal(control(tank,{fire:true}),'')
  step(g)
  if(!i)assert.ok(g.urban.damage.has(bid))
}
assert.ok(g.events.some(e=>e.type==='collapse'&&e.bid===bid))
assert.ok(g.nav.fallen.has(bid)&&!g.opaque.some(e=>e.bid===bid))
assert.ok(foot.every(u=>!u.garrison))
assert.ok(canStand(g.nav,b.x,b.z,.4)&&urbanCover(g,b))
assert.ok(post(foot[0]))
assert.deepEqual(before.urban.rubble,[])
assert.ok(snapshot(g).urban.rubble.some(e=>e.id===bid))
assert.ok(!canStand(game(9).nav,b.x,b.z,.4))
for(const id of [18,19,21])assert.ok(game(id).urban.lots.length>80)
const city=game(21),p=city.map.city.barricades[0]
assert.ok(hasCover(city.nav,p.x,p.z+2,.4)&&!canStand(city.nav,p.x,p.z,.4))
assert.equal(city.map.city.landmarks.length,2)
assert.ok(!game(0).urban)
console.log('Urban combat passed: three window posts, both sides, manual tank fire, egress, rubble, cover and replay isolation.')
