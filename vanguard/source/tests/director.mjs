import assert from 'node:assert/strict'
import {Director} from '../src/director.js'
import {createGame,step,snapshot,DEFS} from '../src/sim.js'

// Real world projection, without a WebGL context, WebRTC or a model server.
function harness(state,map={obstacles:[],trees:[]},w=1440,h=900){
  const view={x:0,z:0,zoom:1,fps:0,yaw:0,up:0,aim:false}
  const world={
    w,h,map,view,team:0,
    focus(x,z){view.x=x;view.z=z},
    lens(){
      this.height=Math.max(31,Math.min(47,48*h/w))/view.zoom
      this.width=this.height*w/h
    },
    enter(e){
      assert.ok(!view.fps&&this.units.has(e.id))
      Object.assign(view,{fps:e.id,up:0,yaw:e.yaw})
    },
    leave(){view.fps=0;view.aim=false}
  }
  const a={world,team:0,observing:true,ids:[],hud:{mode(){}},
    issue(){assert.fail('Observer issued an order')},
    action(){assert.fail('Observer used a gameplay action')}}
  const director=new Director(a)
  const accept=s=>{
    a.state=s
    world.units=new Map(s.entities.map(e=>[e.id,{e}]))
    director.observe(s)
  }
  const advance=(seconds,s=a.state)=>{
    if(a.state!==s)accept(s)
    for(let i=0;i<Math.round(seconds*20);i++){
      director.update(s,.05)
      for(const key of ['x','z','up','yaw','zoom'])assert.ok(Number.isFinite(view[key]),key)
      if(view.fps){
        assert.equal(world.units.get(view.fps)?.e.team,a.team)
        assert.deepEqual(a.ids,[view.fps])
      }
    }
  }
  accept(state)
  return {director,a,world,view,accept,advance}
}
function unit(id,kind,team,x,z,extra={}){
  const def=DEFS[kind]
  return Object.freeze({id,team,kind,x,z,y:0,yaw:0,aim:0,
    hp:def.hp,maxHp:def.hp,progress:1,moving:false,
    air:!!def.air,naval:!!def.naval,...extra})
}
const frame=(entities,time=0,events=[])=>Object.freeze({entities:Object.freeze(entities),time,events:Object.freeze(events),winner:null})
const blue=unit(1,'tank',0,0,0,{target:2})
const red=unit(2,'scout',1,1,-95)
const pair=frame([blue,red])

{
  const {director:d,a,view:v,advance}=harness(pair)
  a.observing=false
  d.start();advance(7)
  assert.equal(d.active,false)
  assert.deepEqual([v.x,v.z,v.zoom,v.fps],[0,0,1,0])
}
{
  const {director:d,a,view:v,advance}=harness(pair)
  d.start()
  assert.ok(d.active)
  advance(3.8)
  assert.equal(v.fps,0,'a stable establishing shot comes first')
  advance(.9)
  assert.equal(v.fps,blue.id)
  assert.ok(Math.abs(v.yaw-Math.atan2(1,-95))<.001)
  assert.ok(v.up<0)
  const first=v.yaw
  const shifted={...red,x:-1}
  advance(.5,frame([blue,shifted],1))
  assert.ok(v.yaw>first&&v.yaw-first<.03,'follow across the yaw wrap without a full turn')
  const frozen={...v}
  for(let i=0;i<160;i++)d.update(a.state,0)
  assert.deepEqual(v,frozen,'paused frame does not advance the broadcast')
  advance(.05,frame([shifted],2,[{...blue,type:'death',x:16}]))
  assert.equal(v.fps,0)
  assert.deepEqual(a.ids,[])
  assert.ok(Math.abs(v.x-16)<1)
  d.stop()
  assert.equal(d.active,false)
  assert.equal(d.label,'自由视角')
}
{
  // A rock between the opponents blocks a first-person shot. Aircraft looking
  // across that same ridge at altitude have an unobstructed line of sight.
  const terrain={obstacles:[{x:0,z:-48,h:28,r:14}]}
  const blocked=harness(pair,terrain)
  blocked.director.start();blocked.advance(8)
  assert.equal(blocked.view.fps,0)
  const airborne=harness(frame([
    unit(4,'heli',1,0,0,{target:8,y:90,yaw:Math.PI}),unit(8,'fighter',0,0,-95,{y:108})
  ]),terrain)
  airborne.director.start();airborne.advance(4.8)
  assert.equal(airborne.view.fps,4)
  assert.equal(airborne.a.team,1)
  assert.ok(airborne.view.up>.1)
  airborne.director.stop()
  assert.equal(airborne.view.fps,0)
  assert.ok(airborne.view.z<-90,'orthographic return compensates for altitude')
}
{
  for(const [width,height] of [[1440,810],[390,844]]){
    const carrier=unit(6,'carrier',0,600,700)
    const {director:d,view:v,world:w}=harness(frame([carrier]),{},width,height)
    d.start()
    assert.ok(w.width>DEFS.carrier.length)
    assert.ok(w.height>DEFS.carrier.length*Math.sin(.693))
    assert.ok(v.z<carrier.z)
  }
}
{
  const ship=unit(9,'carrier',1,-2500,-1100)
  const remote=unit(10,'tank',1,3100,2100)
  const events=[{...remote,type:'shot',damage:12},...Array.from({length:6},()=>({...blue,type:'shot',damage:56,target:red.id}))]
  const {director:d,advance,view:v,accept}=harness(frame([remote,blue,red,ship],1,events))
  d.start()
  assert.ok(Math.abs(v.x)<200,'mass fire beats isolated activity')
  advance(2)
  // Two simulation snapshots may arrive before the next camera tick.
  accept(frame([remote,blue,red],3,[{...ship,type:'death'}]))
  advance(.05,frame([remote,blue,red],3.05))
  assert.equal(v.x,ship.x)
  assert.match(d.label,/航空母舰/)
  const hq=unit(5,'hq',0,4800,1300)
  const ended={...frame([remote],8,[{...hq,type:'death'}]),winner:1}
  advance(6,ended)
  assert.equal(v.x,hq.x)
  assert.equal(v.fps,0)
  assert.equal(d.label,'红方获胜')
}
{
  const {director:d,advance,view:v}=harness(frame([blue,red]))
  d.start();advance(4.8)
  assert.equal(v.fps,1)
  advance(.05,frame([{...blue,evac:true},red],1))
  assert.equal(v.fps,0,'release wounded or unavailable subjects')
  d.stop()
  const prior={...v}
  advance(20)
  assert.deepEqual(v,prior)
}
{
  const hq=unit(45,'hq',0,4200,1900)
  const factory=unit(46,'factory',1,-3500,700)
  const {director:d,view:v,advance}=harness(frame([hq,factory]))
  d.start();advance(2)
  assert.equal(v.x,hq.x)
  // A spectator relay can skip packets. Damage still selects the factory
  // even when no shot or impact event reached the viewer.
  advance(.9,frame([hq,{...factory,hp:280}],5))
  assert.equal(v.x,factory.x)
  assert.equal(d.label,'防线受击')
  const strike={...frame([hq,factory],6),missiles:[{target:hq.id,x:hq.x-90,z:hq.z,vx:280,vz:0}]}
  const inbound=harness(strike)
  inbound.director.start()
  assert.equal(inbound.director.label,'飞弹来袭')
  assert.equal(inbound.view.x,hq.x)
}
// Reserve room for the HUD. Verify a complete local formation on both
// screens, without zooming all the way out to include remote headquarters.
function onScreen(w,e){
  const y=(e.z-w.view.z)*Math.sin(.693)-(e.y+DEFS[e.kind].height*.48)*Math.cos(.693)
  return Math.abs(e.x-w.view.x)<w.width*.47&&Math.abs(y)<w.height*.34
}
for(const [width,height] of [[1600,900],[390,844]]){
  for(const [mapId,blueMin,redMin] of [[0,45,0],[1,12,12],[3,45,13],[6,19,0],[7,7,7]]){
    const g=createGame({mapId,seed:42,races:[0,1],ai:true}),s=snapshot(g)
    const open=classic=>{
      const {director,world}=harness(s,g.map,width,height)
      world.classic=classic
      director.start()
      return world
    }
    const w=open(true)
    const shown=s.entities.filter(e=>onScreen(w,e))
    assert.ok(shown.filter(e=>e.team===0).length>=blueMin,'blue coverage on map '+mapId)
    assert.ok(shown.filter(e=>e.team===1).length>=redMin,'red coverage on map '+mapId)
    assert.ok(w.width<(mapId===7?3800:650),'stay local on map '+mapId)
    if(mapId===6)assert.equal(shown.filter(e=>e.order==='attackMove').length,19)
    const original=open(false)
    if(mapId===1||mapId===3||mapId===7){
      assert.ok(s.entities.filter(e=>onScreen(original,e)).length<shown.length/2)
    }
  }
}
{
  const {director:d,view:v,advance}=harness(pair)
  d.start()
  const initial={...v}
  const passer=unit(7,'fighter',1,200,180,{y:275})
  advance(1,frame([blue,red,passer],1))
  assert.equal(v.x,initial.x)
  assert.equal(v.z,initial.z)
  assert.ok(Math.abs(v.zoom/initial.zoom-1)<.02,'a late fly-by must not reframe the shot')
}
{
  const {director:d,view:v,world:w,advance}=harness(frame([blue,{...red,x:90,z:0}]))
  w.classic=false
  d.start()
  const zoom=v.zoom
  w.classic=true
  advance(2)
  assert.ok(v.zoom<zoom*.75,'widen during a continuous shot')
  w.classic=false
  advance(1)
  assert.ok(v.zoom>zoom*.95,'restore original camera scale')
}
for(const mapId of [0,1,3,7,8]){
  const game=createGame({mapId,seed:42,races:[0,1],ai:true})
  const {director:d,advance,view:v}=harness(snapshot(game),game.map)
  d.start()
  let fp=false,back=false
  for(let i=0;i<250;i++){
    step(game,.05)
    const state=snapshot(game)
    const before=JSON.stringify(state)
    advance(.05,state)
    assert.equal(JSON.stringify(state),before)
    if(v.fps)fp=true
    if(fp&&!v.fps)back=true
  }
  assert.ok(fp&&back,'expected a camera cycle on map '+mapId)
}
console.log('Director passed: event priority, line of sight, classic and real-scale framing on desktop and portrait, camera transitions, read-only simulation on five maps.')
