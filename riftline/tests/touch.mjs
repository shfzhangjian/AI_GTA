import {test} from 'node:test'
import assert from 'node:assert/strict'
import {bindTouch} from '../src/touch.js'

function fixture(native=true){
  const doc=new EventTarget()
  doc.defaultView=native?{ontouchstart:null}:{}
  const knob={style:{}}
  const stick={firstElementChild:knob,getBoundingClientRect:()=>({left:0,top:0,width:100,height:100})}
  doc.getElementById=id=>id==='stick'?stick:null
  const fire={dataset:{key:'fire'},classList:new Set()}
  fire.classList.remove=fire.classList.delete
  const canvas={},look=[]
  const game={life:new AbortController(),started:true,paused:false,edge:{},look:(x,y)=>look.push([x,y])}
  const pad=bindTouch(game,canvas,doc)
  const touch=(type,...changedTouches)=>{
    const e=new Event('touch'+type,{cancelable:true})
    Object.assign(e,{changedTouches,touches:[...live.values()]})
    doc.dispatchEvent(e)
    return e.defaultPrevented
  }
  const live=new Map()
  function finger(identifier,target,clientX=50,clientY=50){
    const point={identifier,target,clientX,clientY}
    live.set(identifier,point)
    return point
  }
  function up(point,cancel=false){
    live.delete(point.identifier)
    touch(cancel?'cancel':'end',point)
  }
  function pointer(type,id,target,x,y){
    const e=new Event(type,{cancelable:true})
    Object.defineProperty(e,'target',{value:target})
    doc.dispatchEvent(Object.assign(e,{pointerType:'touch',pointerId:id,clientX:x,clientY:y}))
  }
  return {pad,game,touch,finger,up,stick,fire,canvas,look,knob,pointer}
}

test('Multi-touch works in both orders and on grouped starts, and each release is independent',()=>{
  for(const order of ['stick','fire','group']){
    const {pad,game,touch,finger,up,stick,fire,knob}=fixture()
    const left=finger(0,stick,50,0),right=finger(21,fire)
    if(order==='group')touch('start',left,right)
    else for(const t of order==='stick'?[left,right]:[right,left])assert.ok(touch('start',t))
    assert.equal(pad.forward,1);assert.ok(pad.fire&&game.edge.fire)
    game.edge={}
    if(order==='fire'){
      up(left);assert.equal(pad.forward,0);assert.ok(pad.fire);up(right)
    }else{
      up(right);assert.equal(pad.forward,1);assert.ok(!pad.fire);up(left)
    }
    assert.equal(pad.forward,0);assert.ok(!pad.fire)
    assert.equal(knob.style.transform,'');assert.equal(fire.classList.size,0)
  }
})

test('Dragging the fire button turns the view, with smooth handoff to a third finger',()=>{
  const {pad,touch,finger,up,stick,fire,canvas,look}=fixture()
  const a=finger(2,stick,50,0),b=finger(5,fire)
  touch('start',a,b)
  touch('move',{...b,clientX:60})
  const c=finger(8,canvas)
  touch('start',c)
  touch('move',{...b,clientX:90},{...c,clientY:60})
  up(c)
  touch('move',{...b,clientX:100})
  assert.deepEqual(look,[[23.5,0],[0,23.5],[23.5,0]])
  assert.equal(pad.forward,1);assert.ok(pad.fire)
})

test('A cancelled contact stops only that control. Pause and disposal release everything',()=>{
  const {pad,game,touch,finger,up,stick,fire}=fixture()
  const l=finger(1,stick,0,50),r=finger(6,fire)
  touch('start',l,r)
  up(r,true)
  assert.ok(!pad.fire&&!game.edge.fire);assert.equal(pad.right,-1)
  touch('start',finger(6,fire));pad.reset()
  assert.equal(pad.right,0);assert.ok(!pad.fire)
  game.paused=true
  assert.equal(touch('start',l,r),false)
  game.paused=false
  touch('start',l,r)
  game.life.abort()
  assert.ok(!pad.fire);assert.equal(pad.right,0)
  assert.equal(touch('start',l,r),false)
})

test('Pointer-only controls still work when capture is unavailable',()=>{
  const {pad,stick,fire,pointer}=fixture(false)
  fire.setPointerCapture=()=>{throw new Error('capture unavailable')}
  pointer('pointerdown',1,stick,50,0);pointer('pointerdown',2,fire,80,80)
  assert.equal(pad.forward,1);assert.ok(pad.fire)
  pointer('lostpointercapture',1,stick,50,0)
  assert.equal(pad.forward,0);assert.ok(pad.fire)
  pointer('pointercancel',2,fire,80,80)
  assert.ok(!pad.fire)
})

test('Skill and slide stay independent of movement and sustained fire',()=>{
  const {game,pad,stick,fire,touch,finger,up}=fixture()
  const button=key=>({dataset:{key},classList:{add(){},remove(){}}})
  const move=finger(1,stick,50,0),shoot=finger(2,fire)
  const skill=finger(3,button('skill')),slide=finger(4,button('slide'))
  assert.ok(touch('start',move,shoot,skill,slide))
  assert.deepEqual(game.edge,{fire:true,slide:true,skill:true})
  game.edge={}
  touch('move',{...skill,clientX:78},{...slide,clientY:90})
  up(skill);up(slide)
  assert.deepEqual(game.edge,{})
  assert.ok(pad.fire);assert.equal(pad.forward,1)
  up(shoot);up(move)
  assert.ok(!pad.fire);assert.equal(pad.forward,0)
})
