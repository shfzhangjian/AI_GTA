import * as T from 'three'
import {groundHeight} from './islands.js'
import {makeWreck} from './models.js'
import {citySmoke} from './city-smoke.js'
import {roomView} from './rooms-render.js'

export function addObstacles(map,m){
  for(const p of map.city.barricades||[]){
    const start=m.pos.length
    m.box(0,0,0,6,.4,1.07,0x656365,.08)
    m.box(0,.37,0,5.75,.9,.63,0xb2a896,.1)
    for(let j=-3;j<=3;j++){
      for(const k of [-1,1]){
        const x=.72*j,z=.328*k
        m.face([[x-.3*k,.45,z],[x+.08*k,.45,z],[x+.38*k,1.16,z],[x,1.16,z]],j%2?0x252735:0xf7a325)
      }
    }
    for(const sign of [-1,1]){
      m.box(sign*2.59,1.23,0,.16,.57,.16,0x252733)
      m.box(sign*2.59,1.77,0,.23,.23,.23,0xff531b,.05)
    }
    m.place(start,p.x,groundHeight(map,p.x,p.z)+.051,p.z,p.yaw)
  }
  for(const p of map.city.wrecks||[]){
    const a=m.pos.length
    m.box(0,.29,0,1.75,.61,3.87,0x382f29,.21)
    m.box(0,.84,0,1.54,.57,1.99,0x17181f,.21)
    m.box(0,1.41,0,1.56,.12,2.08,0x4c4641,.12)
    for(const sign of [-1,1]){
      m.box(sign*.69,.88,0,.18,.58,.15,0x362a29)
      m.box(sign*.57,.87,-.87,.12,.65,.14,0x423833)
      for(const side of [-1,1])m.box(sign*.76,.03,side*1.24,.31,.62,.61,0x211d1d,.1)
    }
    m.place(a,p.x,groundHeight(map,p.x,p.z)+.08,p.z,p.yaw)
  }
}
function brokenBlock(b,Batch,group,mat){
  const m=new Batch()
  let seed=(b.bid+1)*173
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const colors=[0x787067,0x837870,0x635e61,0x979080,0x84736d,0x5e5a55,0x664d44,0x927d69]
  const r=b.r
  m.box(0,0,0,b.w*.98,.28,b.d*.98,0x4a4441,2.5,0,4)
  // Fractured perimeter and exposed support bars. Broken slabs settle at
  // their own angles, leaving a low pile of masonry and exposed concrete.
  for(let i=0;i<14;i++){
    const angle=i/14*6.283
    const x=Math.sin(angle)*b.w*.44,z=Math.cos(angle)*b.d*.44
    const h=rand()**2*4.2+.76
    m.box(x,.1,z,1.28,h,1.07,0x625a57,.16)
    for(let j=-1;j<=1;j++)m.box(x+j*.22,h,z,.07,.32+1.13*rand(),.07,0x46352c)
    if(i%3===0){
      const k=m.pos.length
      m.box(0,.2,0,4.3,h,.54,0x898784,.12)
      m.place(k,x,0,z,angle)
    }
  }
  for(let i=0;i<115;i++){
    const a=rand()*6.283,u=Math.sqrt(rand()),d=r*(i<69?.87:1.27)*u
    const length=(.56+rand()**2*5.7)*(i<69?1:.51)
    const start=m.pos.length
    m.box(0,-length*.12,0,length,.24*length,length*(.43+.44*rand()),colors[i%colors.length],.081)
    const slope=(rand()-.5)*1.35,c=Math.cos(slope),s=Math.sin(slope)
    for(let k=start;k<m.pos.length;k+=3){
      const x=m.pos[k],y=m.pos[k+1]
      m.pos[k]=x*c-y*s;m.pos[k+1]=x*s+y*c
    }
    m.place(start,d*Math.sin(a),.21+(1-u)*Math.min(4.5,b.h*.28)+length*.12,
      d*Math.cos(a),rand()*6.28)
  }
  const model=m.flush(group,mat,true)
  model.position.set(b.x,b.y||0,b.z)
  return model
}

function darken(block,value){
  if(block.damage===value)return
  block.damage=value
  const attr=block.mesh.geometry.attributes.damage
  attr.array.fill(value,block.start,block.end)
  attr.addUpdateRange(block.start,block.end-block.start)
  attr.needsUpdate=true
}
// Preserve neighbourhood batching even when just one tower is destroyed.
// A falling facade temporarily gets its own local copy of the original mesh.
function hide(block,on){
  const {first,last,mesh}=block
  const index=mesh.geometry.index
  if(on){
    block.triangles=index.array.slice(first,last)
    index.array.fill(0,first,last)
  }else{
    index.array.set(block.triangles,first)
    block.triangles=null
  }
  index.addUpdateRange(first,last-first)
  index.needsUpdate=true
}
function shell(block,group,mat){
  const {mesh,b,start,end,triangles}=block
  const copy=new T.BufferGeometry()
  for(const [name,attr] of Object.entries(mesh.geometry.attributes)){
    const n=attr.itemSize
    copy.setAttribute(name,new T.BufferAttribute(attr.array.slice(start*n,end*n),n,attr.normalized))
  }
  copy.setIndex(new T.BufferAttribute(triangles.map(i=>i-start),1))
  copy.translate(-b.x,-(b.y||0),-b.z)
  const body=new T.Mesh(copy,mat)
  body.castShadow=body.receiveShadow=true
  group.add(body)
  return body
}
function discard(m){
  m.removeFromParent()
  m.geometry.dispose()
}
export function streetBattle(group,map,blocks,Batch,mat,atlas){
  const rooms=roomView(group,blocks,Batch,mat,atlas,hide)
  const fx=citySmoke(group),wrecks=new Map(),ruins=new Map()
  const cars=(map.city.wrecks||[]).map(a=>({...a,y:groundHeight(map,a.x,a.z)}))
  let prev=null,scars=new Set()
  function sync(data){
    const marked=new Set()
    for(const {id,hp} of data.scars){
      const b=blocks.get(id)
      if(b){darken(b,1-hp);marked.add(id)}
    }
    for(const id of scars)if(!marked.has(id))darken(blocks.get(id),0)
    scars=marked
    // Rewinding or replacing a recording must also restore batch indices.
    for(const [id,r] of ruins)if(!data.rubble.some(p=>p.id===id)){
      hide(r.block,false)
      if(!marked.has(id))darken(r.block,0)
      discard(r.heap)
      if(r.falling)discard(r.falling)
      ruins.delete(id)
    }
    for(const item of data.rubble){
      const block=blocks.get(item.id)
      if(!block||ruins.has(item.id))continue
      darken(block,1);hide(block,true)
      const heap=brokenBlock(block.b,Batch,group,mat)
      ruins.set(item.id,{block,heap})
    }
    const keep=new Set()
    for(const p of data.wrecks){
      const key=p.at+','+p.x+','+p.z
      keep.add(key)
      if(wrecks.has(key))continue
      const model=makeWreck(p.kind)
      model.position.set(p.x,groundHeight(map,p.x,p.z)+.08,p.z)
      model.rotation.y=p.yaw
      group.add(model)
      wrecks.set(key,model)
    }
    for(const [key,model] of wrecks)if(!keep.has(key)){model.removeFromParent();wrecks.delete(key)}
  }
  const update=world=>{
    const {urban,time}=world.state
    if(!urban)return
    rooms(world)
    if(urban!==prev){sync(urban);prev=urban}
    const {x,z,fps}=world.view
    const range=fps?610:Math.max(210,Math.max(world.width,world.depth)*.81)
    const near=p=>Math.abs(p.x-x)<range&&Math.abs(p.z-z)<range
    for(const [i,p] of cars.entries())if(near(p)){
      const active=i%3!==1
      fx.ground(p.x,p.y,p.z,1.72,active?1:0,time)
      if(active)fx.fire(p.x,p.y+.4,p.z,time,.94,i,.86)
    }
    for(const [i,p] of urban.wrecks.entries())if(near(p)){
      const r=p.kind==='scout'?1.21:1.85
      const y=groundHeight(map,p.x,p.z),intensity=Math.min(1,(95-time+p.at)/36)
      fx.ground(p.x,y,p.z,r*1.8,intensity,time)
      if(intensity>0)fx.fire(p.x,y+1,p.z,time-p.at,r,i,intensity)
    }
    for(const {id,hp} of urban.scars){
      const b=blocks.get(id)?.b
      if(!b||hp>.72||!near(b))continue
      const side=id%2?1:-1
      fx.fire(b.x+b.w*.19,(b.y||0)+b.h*.52,b.z+b.d*.5*side,time,1.75+1.8*(1-hp),id,Math.min(1,1.88*(1-hp)))
      if(hp<.33)fx.fire(b.x-b.w*.33,(b.y||0)+b.h+.2,b.z,time,3.1,id+2)
    }
    for(const record of urban.rubble){
      const r=ruins.get(record.id)
      if(!r)continue
      const b=r.block.b,age=Math.max(0,time-record.at),floor=b.y||0
      const fall=Math.sqrt((b.h+(b.crown?22:7))/5.5)
      if(age<fall){
        const body=r.falling??=shell(r.block,group,mat)
        const t=age/fall
        body.position.set(b.x,floor-5.5*age*age,b.z)
        body.rotation.z=t*t*(b.bid%2?-.25:.26)
        body.rotation.x=.19*t*t
      }else if(r.falling){discard(r.falling);r.falling=null}
      const growth=Math.min(1,.1+age*1.13)
      r.heap.scale.set(growth,growth,growth)
      if(!near(b))continue
      fx.ground(b.x,floor,b.z,b.r*.57,Math.min(1,(56-age)/29),time)
      fx.collapse(b,age,floor)
      if(age<118)fx.fire(b.x+2.8,floor+1.32,b.z-.8,age,3.2,b.bid,Math.min(1,(118-age)/58))
      if(age<24)fx.fire(b.x-5.3,floor+2.1,b.z+4.2,age,2.36,b.bid+17,Math.min(1,(24-age)/11))
    }
    fx.flush()
  }
  update.dispose=()=>{
    for(const model of wrecks.values())model.removeFromParent()
    fx.dispose()
    atlas?.dispose()
  }
  return update
}
