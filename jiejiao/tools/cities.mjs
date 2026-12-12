// Deterministic, graphics-free regression suite. Run with "node tools/cities.mjs".
import assert from 'node:assert/strict'
import {cities} from '../src/cities.js'
import {trackFor, activate, active, HALF} from '../src/track.js'
import {Race, cars, fleet, items, prizes, garageFor} from '../src/race.js'

const seconds=1/60, gas={gas:true,steer:0,drift:false,brake:false}
const near=(a,b,eps=1e-6)=>assert(Math.abs(a-b)<eps, a+' ≉ '+b)
const count=(r,type,who=r.p)=>r.events.filter(e=>e.type===type&&e.r===who).length
const run=(race,n,input=gas)=>{for(let k=0;k<n;k++)race.step(seconds,input)}
const garage=t=>garageFor(t.city)
const shapeKeys=new Set()
const expectedCities=['wh','bj','sh','cq','cd','gz','hrb','xa','hz','sy']
const tracks=expectedCities.map(id=>trackFor(id))
assert.deepEqual(cities.map(c=>c.id).sort(),[...expectedCities].sort())
assert.equal(new Set(fleet.map(c=>c.id)).size,16)
assert.equal(new Set(cities.map(c=>c.item[0])).size,10)
assert.equal(new Set(cities.map(c=>c.special[0])).size,10)

function course(t){
  const {city,frame,L,features,distance}=t,id=city.id
  assert.equal(trackFor(id),t)
  assert(L>0 && Number.isFinite(L))
  for(const key of ['x','y','z','rx','rz','grade','curve']) near(frame(0)[key],frame(L)[key])
  const route=Array.from({length:600},(_,i)=>frame(L*i/600))
  assert.equal(new Set(route.map((_,i)=>t.sector(L*i/600))).size,5)
  near(distance(.4,L-.4),.8)
  for(let i=0;i<600;i++){
    const s=L*i/600,a=route[i],b=frame(L-s,0,-1),p=route[(i+1)%600]
    assert(Number.isFinite(a.x+a.y+a.z+a.rx+a.rz+a.curve+a.grade+a.yaw))
    near(a.x,b.x);near(a.y,b.y);near(a.z,b.z)
    near(a.rx,-b.rx);near(a.rz,-b.rz);near(a.grade,-b.grade);near(a.curve,-b.curve)
    near(Math.hypot(a.rx,a.rz),1,.001)
    near(Math.hypot(a.x-p.x,a.z-p.z),L/600,.03)
    assert(Math.abs(a.curve)*HALF<1,id+' inner road edge folds over')
    assert(t.mapPos(a).every(Number.isFinite))
    // Non-adjacent portions of a road should leave clearance for both lanes.
    for(let j=i+1;j<600;j++){
      const along=L*Math.min(j-i,600-j+i)/600
      if(along<4*HALF)continue
      const p=route[j]
      assert(Math.hypot(a.x-p.x,a.z-p.z)>2*HALF,id+' intersects itself')
    }
  }
  // A sorted chord-length profile detects translated, mirrored, scaled or reversed copies.
  const chords=route.map((p,i)=>{
    const b=route[(i+83)%600]
    return Math.round(Math.hypot(p.x-b.x,p.z-b.z)/L*1000)
  }).sort((a,b)=>a-b).join(',')
  assert(!shapeKeys.has(chords),id+' duplicates an existing circuit')
  shapeKeys.add(chords)
  assert(features.some(f=>f.kind==='box'&&f.local))
  assert(features.some(f=>f.kind==='box'&&!f.local))
  assert(features.some(f=>f.kind==='pad')&&features.some(f=>f.kind==='ramp'))
  for(const dir of [-1,1]){
    const r=new Race(0,dir,2,9,t)
    assert.equal(r.slots.length,features.length)
    for(const [i,slot] of r.slots.entries()){
      const f=features[i],a=frame(f.d,f.x),b=frame(slot.d,slot.x,dir)
      near(a.x,b.x);near(a.y,b.y);near(a.z,b.z)
      assert.equal(f.kind,slot.kind)
      assert.equal(f.local,slot.local)
    }
  }
}

function fixture(t,foes=0,car=garage(t)[0],dir=1){
  const race=new Race(car.i,dir,2,8051+t.city.index,t)
  race.entries.length=foes+1
  race.slots=[];race.melons=[]
  for(const r of race.entries)Object.assign(r,{d:34+11*r.i,x:0,v:21,lane:0,ai:30})
  race.order()
  return race
}
function fire(r){
  const p=r.p,id=r.city.id
  p.item=id
  r.use()
  assert.equal(p.item,null,id+' failed to fire')
  assert.equal(p.used,1);assert.equal(p.specials,1)
  const e=r.events.find(e=>e.type==='power'&&e.r===p)
  assert(e&&e.kind===id&&e.msg===r.city.item[2])
  r.use()
  assert.equal(p.specials,1,'empty slot fired twice')
}
function drops(t){
  const id=t.city.id
  assert.equal(prizes[id][0],t.city.item[0])
  for(const car of [garage(t)[0],cars[1]])for(const dir of [-1,1]) {
    const r=fixture(t,0,car,dir),p=r.p
    const source=new Race(car.i,dir,2,679,t)
    // Even a regular first box should introduce this circuit's unique item.
    for(const local of [false,true]){
      const box=source.slots.find(s=>s.kind==='box'&&s.local===local)
      r.slots=[box]
      Object.assign(p,{d:box.d-.06,x:box.x,v:22,y:0,vy:0,item:null,roll:0})
      r.step(seconds,gas)
      assert.equal(p.item,id,id+' wrong box content')
      assert(box.cool>0&&p.roll>0)
      r.use()
      assert.equal(p.item,id,'roulette lock bypassed')
      run(r,37)
      if(local)fire(r)
    }
    assert.equal(p.pickups,2)
    const random=fixture(t,0,car,dir)
    const drawn=new Set()
    for(let k=0;k<250;k++){
      const a=random.p
      a.rank=1+k%6
      random.collect(a,{local:false})
      drawn.add(a.item)
      a.item=null
    }
    assert.deepEqual(drawn,new Set([...Object.keys(items),id]))
  }
}

function special(t){
  const id=t.city.id
  const r=fixture(t,5),p=r.p,[,a,b,c,d,e]=r.entries
  if(id==='hrb')a.d=p.d-12
  if(id==='hz'){
    for(const key of ['iced','flash','flour','stun','nap','slow','anchor'])p[key]=1.1
  }
  fire(r)
  switch(id){
    case 'wh':
      assert(p.boost>0 && p.hits===1 && a.anchor>0 && a.slow>0 && !b.anchor)
      break
    case 'bj':
      assert(p.glide>0&&p.immune>0&&p.boost>0)
      run(r,60)
      assert(p.y>2&&!r.hit(p,a,'shoe'))
      run(r,185)
      assert(!p.glide&&!p.y&&count(r,'land')===1)
      break
    case 'sh':
      assert([a,b,c].every(x=>x.flash>0&&x.slow>0&&x.v<21))
      assert(d.flash===0&&e.flash===0&&p.hits===3)
      break
    case 'cq':
      assert(a.stun&&b.stun&&!c.stun)
      run(r,148)
      assert.equal(count(r,'beat'),3)
      assert.equal(r.p.beats,0)
      break
    case 'cd':
      assert(p.boost>0&&!p.nap&&p.hits===5)
      assert([a,b,c,d,e].every(x=>x.nap>0&&x.slow>0))
      break
    case 'gz':
      assert.equal(r.shots.length,3)
      assert.deepEqual(r.shots.map(x=>x.target.i),[1,2,3])
      run(r,112)
      assert.equal(r.shots.length,0)
      assert.equal(p.hits,3)
      break
    case 'hrb':
      assert(p.trail>0&&p.boost>0)
      run(r,34)
      assert(r.traps.some(x=>x.ice&&x.by===p)&&a.iced>0&&a.slow>0)
      run(r,420)
      assert(!p.trail&&!r.traps.length&&!a.iced)
      break
    case 'xa':
      assert(p.v>p.car.top&&p.boost>0)
      run(r,145)
      assert.equal(count(r,'beat'),3)
      assert.equal(count(r,'boost'),3)
      break
    case 'hz': {
      assert(p.tea&&p.immune&&p.shield&&p.boost&&!r.hit(p,a,'shoe'))
      for(const key of ['iced','flash','flour','stun','nap','slow','anchor'])assert.equal(p[key],0)
      const plain=fixture(t)
      const turn={...gas,steer:.54,drift:true}
      run(r,19,turn);run(plain,19,turn)
      assert(p.charge>plain.p.charge*1.8)
      break
    }
    case 'sy':
      assert.deepEqual(r.shots.map(x=>Math.sign(x.x)),[-1,0,1])
      assert(p.boost)
      run(r,27)
      assert(p.hits>0&&a.stun)
      run(r,280)
      assert(!r.shots.length)
      break
    default:assert.fail('Missing city case '+id)
  }
  // Solo and first-place use cannot depend on the existence of a target.
  const solo=fixture(t)
  fire(solo)
  run(solo,35)
  assert(Number.isFinite(solo.p.d))
  if(['wh','gz'].includes(id))assert(solo.p.boost>0)
  if(['wh','sh','cq','cd','gz','hrb','sy'].includes(id)){
    const guarded=fixture(t,1),q=guarded.entries[1]
    if(id==='hrb')q.d=guarded.p.d-12
    q.item='bubble'
    guarded.use(q)
    assert(q.shield>0)
    fire(guarded)
    run(guarded,46)
    assert(!q.shield&&q.immune>0&&count(guarded,'shield',q)===2,id+' shield interaction')
    assert.equal(guarded.p.hits,0)
    assert(!q.stun&&!q.slow&&!q.anchor&&!q.flash&&!q.iced&&!q.nap)
  }
}

function passive(t){
  const id=t.city.id,r=fixture(t,1),p=r.p,a=r.entries[1]
  const control=fixture(t,1,cars[0]),other=control.p
  switch(id){
    case 'wh':
      r.collect(p,{local:true});control.collect(other,{local:true})
      assert(p.boost>0&&!other.boost)
      break
    case 'bj':
    case 'hrb':
      for(const test of [r,control])test.step(seconds,{...gas,steer:1})
      if(id==='bj')assert(p.steer>other.steer)
      else assert(p.vx>other.vx)
      break
    case 'sh':
    case 'cq':
      if(id==='cq'){
        const meter=Array.from({length:360},(_,i)=>i*t.L/360).find(d=>t.frame(d).grade>.06)
        assert(meter>0)
        p.d=meter
      }else assert(Math.abs(t.frame(p.d+2).curve)<.004)
      p.v=p.car.top
      r.step(seconds,gas)
      assert(p.v>p.car.top)
      break
    case 'cd':
      for(const race of [r,control]){
        race.p.v=29
        Object.assign(race.entries[1],{d:race.p.d+.4,v:11})
        race.step(seconds,gas)
        assert(race.p.bump>0)
      }
      assert(p.v>other.v&&p.v>=29)
      break
    case 'gz':
      for(const race of [r,control]){race.p.item='soda';race.use()}
      assert(p.boost>other.boost)
      break
    case 'xa':
      for(const race of [r,control]){
        race.melons=[{x:0,d:race.p.d,speed:0,phase:0,cool:0}]
        race.step(seconds,gas)
      }
      assert(p.boost&&!p.stun&&other.stun&&count(r,'smash')===1)
      break
    case 'hz':
      assert(r.hit(p,a,'shoe')&&control.hit(other,control.entries[1],'shoe'))
      assert(p.stun>0&&p.stun<other.stun)
      break
    case 'sy':
      r.jump(p,8);control.jump(other,8)
      assert(p.vy>other.vy)
      run(r,63)
      assert(count(r,'land')===1&&p.boost>0)
      break
  }
}

function pilot(r) {
  const p=r.p,curve=r.track.frame(p.d+10,0,r.dir).curve
  const e=curve*p.v*p.v*.066-p.x-p.vx*.24
  if(p.item&&!p.roll)r.use()
  return {...gas,steer:Math.abs(e)>.36?Math.sign(e):0,drift:Math.abs(curve)>.009&&p.charge<1.36}
}
function complete(t,car,dir){
  const r=new Race(car.i,dir,2,33001+t.city.index*101+car.i*7+dir,t)
  const id=t.city.id,label=id+'/'+car.id+'/'+dir,p=r.p
  assert.equal(r.track,t)
  assert.equal(r.entries.length,6)
  assert.equal(p.car,car)
  assert.equal(new Set(r.entries.map(x=>x.car.id)).size,6)
  assert.equal(r.entries.filter(x=>x.car.local).length,1)
  assert(r.entries.some(x=>x.car.id===id))
  let input=gas,laps=0,finishes=0,specials=0
  for(let tick=0;tick<60*180&&!p.finish;tick++){
    if(tick%6===0)input=pilot(r)
    const old=p.d
    r.step(seconds,input)
    assert(p.d>=old&&p.d<=r.goal,label)
    if(tick%6===0){
      for(const v of r.entries){
        assert(Number.isFinite(v.d+v.v+v.x+v.y+v.vy+v.vx+v.angle+v.charge),label)
        assert(v.v>=0 && v.y>=0 && Math.abs(v.x)+v.car.width/2<=HALF,label)
        if(v.item)assert(v.item===id||Object.hasOwn(items,v.item),label+' foreign drop')
      }
    }
    for(const e of r.events){
      if(e.type==='power')assert.equal(e.kind,id)
      if(e.r!==p)continue
      if(e.type==='power')specials++
      if(e.type==='lap')laps++
      if(e.type==='finish')finishes++
    }
    r.events.length=0
  }
  assert(p.finish>0&&p.finish<=r.time,label+' timed out')
  assert.equal(p.d,2*t.L)
  assert.equal(p.lap,2)
  assert.equal(laps,1)
  assert.equal(finishes,1)
  assert.equal(p.splits.length,2)
  near(p.splits[0]+p.splits[1],p.finish,seconds*1.5)
  assert.equal(r.sorted[p.rank-1],p)
  assert.deepEqual(r.sorted.map(x=>x.rank),[1,2,3,4,5,6])
  assert(p.used<=p.pickups&&p.specials<=p.used&&p.specials===specials,label)
  const time=r.time
  r.step(seconds,gas)
  assert.equal(r.time,time)
  return [p.finish,p.rank,p.specials,p.drifts,p.used]
}

for(const t of tracks){
  assert.equal(activate(t.city.id),t)
  assert.equal(active,t)
  assert.equal(new Race().city,t.city)
  const [host,...regular]=garage(t)
  assert(host.local&&host.id===t.city.id&&host.name===t.city.special[0])
  assert.deepEqual(regular,cars)
  course(t)
  drops(t)
  special(t)
  passive(t)
}
console.log('PASS   10 unique closed tracks, garages, pickups, 10 city abilities, signature effects and shields')
const summary=[]
for(const t of tracks){
  // Deliberately run against a different menu selection to catch accidental global-track reads.
  activate(cities[(t.city.index+1)%cities.length].id)
  const runs=garage(t).flatMap(car=>[1,-1].map(dir=>complete(t,car,dir)))
  const avg=i=>+(runs.reduce((s,x)=>s+x[i],0)/runs.length).toFixed(2)
  assert(runs.some(x=>x[2]>0)&&runs.some(x=>x[3]>0),t.city.id)
  summary.push({id:t.city.id,metres:Math.round(t.L),races:runs.length,meanSeconds:avg(0),meanRank:avg(1),
    meanCityItems:avg(2),meanDrifts:avg(3),meanItems:avg(4),noCityItems:runs.filter(x=>!x[2]).length})
}
activate('wh')
console.table(summary)
assert.equal(summary.reduce((s,row)=>s+row.races,0),140)
console.log('PASS   140 two-lap races across 10 circuits, 7 vehicles per circuit and both directions')
