import assert from 'node:assert/strict'
import {recordFlight,sampleFlight,remoteTime} from '../src/flight-track.js'
import {recordRounds,roundAt,followRound} from '../src/chase.js'

const close=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' vs '+b)
const fighter=t=>Object.freeze({x:200*t,y:270+11*t,z:-35*t,yaw:t*.3,pitch:.1*t,roll:-.25*t})
const missile=(time,id=37)=>Object.freeze({id,source:12,x:time*380,y:42,z:0,
  tx:3800,ty:42,tz:0,vx:380,vy:0,vz:0})
// Sampling an actual rendered frame must not step forward and backward
// relative to the camera when one 20 Hz tick spans multiple frames.
for(const hz of [24,30,60,90,120])for(const speed of [.66,1,1.22,3]){
  let latest=-1,shot
  const plane={},tracks=new Map()
  for(let i=0;i<hz*3;i++){
    const t=i*speed/hz
    const tick=Math.floor(t*20+1e-8)
    if(tick>latest){
      latest=tick
      const time=tick*.05
      recordFlight(plane,fighter(time),time)
      recordFlight(plane,fighter(time),time)
      recordRounds(tracks,{time,missiles:[missile(time)]})
    }
    const when=t-.05,at=Math.max(0,when)
    const u=sampleFlight(plane,when),p=roundAt(tracks.get(37),when)
    for(const [k,v] of Object.entries(fighter(at)))close(u[k],v)
    shot=followRound(shot,12,[p],t,1/hz)
    close(shot.at.x,at*380)
    close(shot.dx,1)
  }
  assert(plane.flight.length<=9&&tracks.get(37).length<=9)
}
const plane={}
recordFlight(plane,{...fighter(0),yaw:Math.PI-.02,deck:'takeoff',deckProgress:.98},0)
recordFlight(plane,{...fighter(.05),yaw:-Math.PI+.02,deck:null},.05)
const mid=sampleFlight(plane,.025)
close(mid.yaw,Math.PI);close(mid.deckProgress,.99)
assert.equal(mid.deck,'takeoff')
assert.equal(sampleFlight(plane,.05).deck,null)
for(const interval of [.05,.1]){
  let prior,latest=0
  for(let i=0;i<360;i++){
    const wall=i/60
    if(wall-latest>interval+(i%4)*.004)latest+=interval
    const t=remoteTime(prior,latest,1/60,interval)
    if(prior!=null)assert(t>prior&&t-prior<.024)
    assert(t<=latest)
    prior=t
  }
  close(remoteTime(prior,latest,0,interval),prior)
  for(let i=0;i<100;i++)prior=remoteTime(prior,latest,1/60,interval)
  close(prior,latest)
}
let shot
const widths=[]
for(let i=0;i<=300;i++){
  const t=i/30,p=missile(t),next=missile(t,38)
  shot=followRound(shot,12,i===0?[p,next]:[next,p],t,1/30)
  assert.equal(shot.id,37)
  widths.push(shot.distance)
}
assert(widths[0]<widths[150]&&widths[150]>widths.at(-1))
for(let i=1;i<widths.length;i++)assert(Math.abs(widths[i]-widths[i-1])<2.1)
assert.equal(followRound(shot,12,[missile(10,38)],10,1/30).id,37)
assert.equal(followRound(shot,12,[],11,1/30),null)
console.log('20 flight cadence combinations, carrier launch, angle wrap, network jitter, volley camera and interception passed')
