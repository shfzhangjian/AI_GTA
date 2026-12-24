// One clock drives the checkout restriction, countdown and all six shoppers.
// The lines feed in from the outer aisles, parallel to the conveyors. The
// central exit stays out of the way of the last row of displays.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {makeCart,rollCart} from './carts.js'
import {makePerson} from './people.js'

const cycle=17, service=[2.5,5.25,8], corner=1.68, radius=.95
const {smoothstep,lerp,clamp}=T.MathUtils
function phase(time,x){
  const t=time-(x<0?5:13.5)
  return t-cycle*Math.floor((t+4)/cycle) // -4..13 includes arrivals and exits
}

export function queueInfo(run,o){
  if(run.queues===true&&o&&(o.type==null||o.type==='cash')&&(!o.floor)){
    const t=phase(run.time,o.x)
    if(t>=0&&t<8){
      const count=t<service[0]?3:t<service[1]?2:1
      return {count,seconds:Math.ceil(8-t)}
    }
  }
  return {count:0,seconds:0}
}

// The three positions at successive stages reflect the different space
// occupied by a shopper with a cart, on foot and with a second cart.
const places=[[3.88],[4.96,3.24],[6.93,5.19,3.88]]
function distance(t,index){
  const stops=places[index]
  if(t<0){
    const span=-t, speed=1.95
    return stops[0]+speed*(span<.4?span*span/.8:span-.2)
  }
  let x=stops[0]
  for(let j=0;j<index;j++){
    const start=service[j]-.63
    x=lerp(x,stops[j+1],smoothstep(t,start,start+1.31))
  }
  // The last person crosses the edge of the payment lane exactly when
  // queueInfo releases the till, then follows the curve through the exit.
  const remaining=service[index]-t, travel=(stops[index]-corner)/1.85
  const elapsed=travel+.16-remaining
  const displacement=elapsed<=0?0:elapsed<.32?elapsed*elapsed/.64:elapsed-.16
  return x-1.85*displacement
}

// Packed paper shopping bag, merged into one draw. No external assets needed.
function parcel(){
  const parts=[]
  function piece(g,x,y,z,color,a=0){
    g.rotateZ(a).translate(x,y,z)
    const c=new T.Color(color),n=g.attributes.position.count
    const tint=new T.BufferAttribute(new Float32Array(n*3),3)
    for(let i=0;i<n;i++)tint.setXYZ(i,c.r,c.g,c.b)
    g.setAttribute('color',tint)
    parts.push(g)
  }
  piece(new T.BoxGeometry(.284,.326,.209),0,0,0,0xd7944f)
  piece(new T.BoxGeometry(.296,.036,.219),0,.153,0,0xf3bf7d)
  piece(new T.BoxGeometry(.27,.018,.187),0,.167,0,0x855133)
  for(const s of [-1,1]){
    piece(new T.TorusGeometry(.079,.01,5,10,Math.PI),0,.166,.09*s,0xa26632)
    piece(new T.BoxGeometry(.145,.095,.009),0,.005,.106*s,0x058775)
    piece(new T.BoxGeometry(.033,.061,.01),0,.005,.109*s,0xfff4ce)
    piece(new T.BoxGeometry(.069,.027,.01),0,.005,.109*s,0xfff4ce)
  }
  piece(new T.SphereGeometry(.066,9,6).scale(1,2.86,1),-.062,.232,0,0xe79437,.18)
  piece(new T.SphereGeometry(.082,9,6),.059,.198,.03,0xf04022)
  piece(new T.SphereGeometry(.048,8,5).scale(.5,1,.74),.091,.274,.019,0x599d39,-.65)
  const mesh=new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({vertexColors:true}))
  mesh.geometry.userData.owned=true
  return mesh
}

function customer(scene,side,i,bag){
  const name=(side<0?['mom','student','gran']:['man','gran','student'])[i]
  const person=makePerson(name),cart=i===1?null:makeCart(i===0?'swift':'classic')
  const group=new T.Group(),pack=bag.clone()
  group.name='Checkout_'+(side<0?'left_':'right_')+i
  group.add(person.root,pack)
  if(cart){
    group.add(cart)
    pack.position.set(-.03,i===0?.866:.765,.97)
    const second=pack.clone()
    second.position.set(.067,i===0?.79:.717,.75)
    second.rotation.y=.18
    group.add(second)
  }
  // The game bakes its static shadow map once. Ground contact for moving
  // customers follows the feet and wheels, avoiding a stale shadow imprint.
  const shadow=new T.Mesh(new T.CircleGeometry(1,24),new T.MeshBasicMaterial({
    color:0x62412a,transparent:true,opacity:.19,depthWrite:false}))
  shadow.geometry.userData.owned=true
  shadow.rotation.x=-Math.PI/2
  shadow.position.set(0,.028,cart?.58:.015)
  shadow.scale.set(.43,cart?1.03:.33,1)
  group.add(shadow)
  const materials=new Map()
  group.traverse(m=>{
    if(!m.isMesh)return
    m.castShadow=false
    if(!materials.has(m.material)){
      const unique=m.material.clone()
      unique.userData.owned=true
      materials.set(m.material,unique)
    }
    m.material=materials.get(m.material)
  })
  scene.add(group)
  return (t,dt)=>{
    const d=distance(t,i)
    const arc=clamp((corner-d)/radius,0,Math.PI/2)
    const straight=Math.max(0,corner-d-radius*Math.PI/2)
    const z=9.108+radius*(1-Math.cos(arc))+straight
    const fade=(1-smoothstep(d,9.67,10.94))*(1-smoothstep(z,10.7,11.77))
    group.visible=fade>0
    if(!group.visible)return
    for(const [source,m] of materials){
      m.opacity=source.opacity*fade
      const transparent=source.transparent||fade<1
      if(m.transparent!==transparent){
        m.transparent=transparent
        m.needsUpdate=true
      }
    }
    const move=distance(t-.012,i)-d,speed=Math.max(0,move/.012)
    const payment=service[i]-t
    const pay=smoothstep(payment,1.33,1.59)*(1-smoothstep(payment,1.95,2.23))
    const angle=side*(arc-Math.PI/2)
    group.position.set(side*(d>=corner?d:corner-radius*Math.sin(arc)),0,z)
    group.rotation.y=angle+(cart?0:side*.51*pay)
    person.update(dt,speed,!!cart,pay*.427,0,side)
    if(cart)rollCart(cart,speed*dt,arc>0&&arc<Math.PI/2?side:0)
    else{
      const hand=person.root.getObjectByName(name+'_hand'+(side<0?'L':'R'))
      pack.position.copy(hand.position)
      pack.position.x-=side*.073
      pack.position.y-=.27
      pack.rotation.x=.084*speed*Math.sin(6.1*t)
    }
  }
}

export function makeQueues(scene,run){
  if(run.queues!==true)return {update(){}}
  const bag=parcel()
  const lanes=[-1,1].map(side=>({side,shoppers:places.map((_,i)=>customer(scene,side,i,bag))}))
  function update(dt){
    for(const {side,shoppers} of lanes){
      const t=run.queues===true?phase(run.time,side):13
      for(const shopper of shoppers)shopper(t,dt)
    }
  }
  update(0)
  return {update}
}
