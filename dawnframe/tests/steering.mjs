// Run with node tests/steering.mjs. Drive the actual level 2 chassis via the
// ordinary input interface. Leave out scenery so no crate can hide a slide.
import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Scene,PerspectiveCamera} from 'three'
import {Battle} from '../src/battle.js'
import {missions,defaultData} from '../src/campaign.js'
import {createHero} from '../src/hero.js'
import {disposeFoes} from '../src/foes.js'

function drive(hz,form,scenario) {
  const scene = new Scene(), hero = createHero()
  scene.add(hero.root)
  const b = new Battle(scene,{obstacles:[]},new PerspectiveCamera(55,16/9,.1,500),
    hero,missions[1],{...defaultData,shake:false})
  function hold(seconds,x=0,z=0,{dash=false,pan=0,firing=false}={}) {
    const steps=Math.round(seconds*hz)
    for (let i=0;i<steps;i++) {
      b.step(1/hz,{x,z,turn:pan/steps,tilt:0,up:0,dash:dash && i===0,firing,pulse:false})
    }
  }
  try {
    if (form!==0) b.change(form)
    hold(1)
    assert.equal(b.form,form)
    assert.equal(b.phase,1)
    return scenario(b,hold)
  } finally {
    b.fx.dispose()
    hero.dispose()
    disposeFoes()
  }
}

const near = (v,expected,delta) => assert.ok(Math.abs(v-expected)<=delta,
  'Expected '+v.toFixed(4)+' within '+delta+' of '+expected.toFixed(4))
const heading = (a,b) => Math.atan2(b.x-a.x,a.z-b.z)

for (const hz of [60,120]) {
  const check = (name,fn) => test(hz+' Hz · '+name,fn)

  check('W+D follows a right arc and W+A mirrors it',()=>{
    const [right,left]=[1,-1].map(sign=>drive(hz,1,(b,hold)=>{
      const start = b.p.clone()
      hold(.25,sign,1)
      const mid = b.p.clone(), yaw = b.yaw
      hold(.25,sign,1)
      const end = b.p.clone()
      assert.ok(sign*b.yaw>.15 && sign*(b.yaw-yaw)>.05,'Chassis must turn progressively')
      assert.ok(sign*end.x>.1 && end.z<start.z-1,'Car must travel forward into the turn')
      assert.ok(sign*(heading(mid,end)-heading(start,mid))>.05,'Travel direction must curve with the chassis')
      return {x:end.x,z:end.z,yaw:b.yaw}
    }))
    near(left.x,-right.x,.02)
    near(left.z,right.z,.02)
    near(left.yaw,-right.yaw,.01)
  })

  check('W tracks straight and the first checkpoint does not turn the car',()=>drive(hz,1,(b,hold)=>{
    hold(.5,0,1)
    assert.ok(b.p.z<29)
    near(b.p.x,0,.01)
    near(b.yaw,0,.01)
    let before = b.yaw
    for(let i=0;i<3*hz && !b.done;i++) {
      before = b.yaw
      hold(1/hz,0,1)
    }
    assert.equal(b.done,1,'Reach the first gate under ordinary throttle')
    near(b.yaw,before,.01)
    hold(.2,0,1)
    near(b.yaw,0,.01)
    near(b.p.x,0,.04)
  }))

  check('A and D alone cannot translate a parked car',()=>{
    for(const sign of [-1,1]) drive(hz,1,(b,hold)=>{
      const start = b.p.clone()
      hold(.5,sign)
      near(b.p.distanceTo(start),0,.02)
    })
  })

  check('S+D swings the rear right as the nose turns left',()=>drive(hz,1,(b,hold)=>{
    hold(.6,1,-1)
    assert.ok(b.p.z>31 && b.p.x>.05,'Reverse must move backwards and to the right')
    assert.ok(b.yaw<-.08,'Reverse steering must invert chassis yaw')
  }))

  check('Steering engages even after a straight boost starts',()=>drive(hz,1,(b,hold)=>{
    hold(.1,0,1,{dash:true})
    assert.ok(b.dash>0)
    hold(.25,1,1)
    assert.ok(b.dash>0 && b.yaw>.04 && b.p.x>.03,'A boost should allow mid-course corrections')
  }))

  check('Releasing D straightens the wheels without resetting the heading',()=>drive(hz,1,(b,hold)=>{
    hold(.5,1,1)
    const released = b.yaw
    assert.ok(released>.15)
    hold(.15,0,1)
    const settled = b.yaw, start = b.p.clone()
    near(settled,released,.16)
    hold(.45,0,1)
    near(b.yaw,settled,.01)
    near(heading(start,b.p),settled,.01)
  }))

  check('Mouse aim pans independently during fire and recenters on release',()=>drive(hz,1,(b,hold)=>{
    hold(.25,0,1,{pan:.8,firing:true})
    near(-b.camera.rotation.y,.8,.04)
    hold(.65,0,1,{firing:true})
    near(-b.camera.rotation.y,.8,.04)
    near(b.yaw,0,.01)
    near(b.hero.root.rotation.y,0,.01)
    near(b.p.x,0,.01)
    assert.ok(b.p.z<24)
    hold(.9,0,1)
    near(-b.camera.rotation.y,b.yaw,.04)
    near(b.p.x,0,.01)
  }))

  check('Boost returns to cruising speed and normal steering',()=>drive(hz,1,(b,hold)=>{
    hold(.65,0,1)
    const cruise = b.speed
    hold(.35,0,1,{dash:true})
    assert.ok(b.dash>0 && b.speed>1.2*cruise)
    hold(.8,0,1)
    assert.equal(b.dash,0)
    near(b.speed,cruise,.3)
    hold(.35,-1,1)
    assert.ok(b.yaw<-.15 && b.p.x<-.1)
  }))

  check('Q assists one gate and manual steering cancels the next guide',()=>drive(hz,1,(b,hold)=>{
    b.focus()
    hold(1.35,0,1)
    assert.equal(b.done,1)
    assert.equal(b.guide,null)
    near(b.yaw,0,.01)
    b.focus()
    near(b.yaw,0,.01)
    hold(.2,0,1)
    assert.ok(b.yaw>.08,'Guidance should steer towards gate two')
    const guided = b.yaw
    hold(.4,-1,1)
    assert.equal(b.guide,null)
    assert.ok(b.yaw<guided-.1,'Manual left must override assisted right')
    hold(.15,0,1)
    const released = b.yaw
    hold(.25,0,1)
    near(b.yaw,released,.01)
    b.focus()
    hold(.1,0,-1)
    assert.equal(b.guide,null,'Braking also cancels gate guidance')
  }))

  for(const form of [0,2]) check((form===0?'Mech':'Helicopter')+' still strafes',()=>{
    for(const sign of [-1,1]) drive(hz,form,(b,hold)=>{
      hold(.5,sign)
      assert.ok(sign*b.p.x>1)
      near(b.p.z,30,.01)
      near(b.yaw,0,.01)
    })
  })
}

test('The same steering inputs give consistent paths at both frame rates',()=>{
  const [a,b]=[60,120].map(hz=>drive(hz,1,(car,hold)=>{
    hold(.5,1,1)
    return {x:car.p.x,z:car.p.z,yaw:car.yaw}
  }))
  near(a.yaw,b.yaw,.06)
  near(a.x,b.x,.35)
  near(a.z,b.z,.35)
})
