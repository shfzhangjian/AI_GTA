import {Vector3} from 'three'
import {assembly,part,lit,finish,TAU} from './model-forge.js'
import {DECK_LANE as lane} from './scale.js'

// One shared pair of meshes for all closures. Keep both in hull coordinates
// so the exposed beams and the emergency lights roll with the flight deck.
let marker,rupture
const point=new Vector3()
const fract=x=>x-Math.floor(x)
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
const red=lit(0xff1705,1.8)

function damageModels(){
  const g=assembly(),m=part(g,'runwayClosed'),r=part(g,'deckRupture')
  for(const side of [-1,1]){
    const x=lane+side*10.665
    for(let j=0;j<31;j++)m.box(red,x,16.074,-123.55+8.22*j,.75,.07,2.3,.08)
    for(const dir of [-1,1])m.at(lane,16.16,side*113,0,dir*.7854,0,()=>{
      m.box(0x1b2128,0,0,0,2.69,.067,22.78,.3)
      m.box(red,0,.056,0,1.76,.052,21.94,.17)
    })
  }
  // Irregular soot and heat rings, split plating, a few bent girders.
  // Independent triangles keep the concave outline from self-intersecting.
  const n=32
  function edge(j,scale,y){
    const a=TAU*j/n,b=scale*(.67+.33*fract(j*13.3861))
    return [Math.cos(a)*b*16,y,Math.sin(a)*b*26]
  }
  for(let i=0;i<n;i++){
    const j=(i+1)%n,h=fract(17.349*i)
    r.face(i%3?0x292421:0x332d2b,[[0,0,0],edge(j,1,0),edge(i,1,0)])
    r.face(0x131011,[[0,.012,0],edge(j,.79,.012),edge(i,.79,.012)])
    r.face(lit(0x951d04,.85),[[0,.024,0],edge(j,.43,.024),edge(i,.43,.024)])
    r.face(0x0d0909,[[0,.038,0],edge(j,.37,.038),edge(i,.37,.038)])
    const a=edge(i,.56,.04),b=edge(j,.58,.04),c=edge(i,.36,h*2+.16)
    r.face(i%3?0x41383a:0x65554e,[a,c,b])
    r.face(0x271f20,[b,c,a])
    if(i%2===0)r.rod(i%4?0x1c1818:lit(0xf3410b,.96),a,c,.13,4,.065)
    const [x,,z]=edge(i,.59+h*.38,0)
    r.at(x,.04,z,h*.42,3*h,h*.24,()=>r.box(i%2?0x1f1d1c:0x3d3733,0,.05,0,.32+h,.16,1+h*2))
  }
  for(let i=-2;i<=2;i++)r.at(i*1.72,.34,0,-.048*i,.13*i,.04,()=>{
    r.box(0x211c1a,0,0,0,.47,.33,14,.07)
    r.box(0x514a44,0,.2,0,.7,.062,13.3)
  })
  ;[marker,rupture]=finish(g).children
}

function plume({mist,fire},root,x,z,t,s,age){
  point.set(x,16.36,z).applyQuaternion(root.quaternion).add(root.position)
  const {x:cx,y,z:cz}=point
  const pulse=.82+.12*Math.sin(t*14)+.06*Math.sin(t*23)
  fire(cx,y+2*s,cz,59*s,48*s,0,0xff5c0b,pulse*.72,2,1.46)
  const breezeX=36-19*Math.sin(root.rotation.y),breezeZ=9-19*Math.cos(root.rotation.y)
  // Roll growing smoke puffs downwind. A new hit has no smoke high overhead.
  for(let i=0;i<33;i++){
    const u=fract(t*.175+i*.5939)
    if(5.71*u>age)continue
    const d=18.21*i+u*2.1,w=s*(20+49*u)*(.8+.21*Math.sin(i*37.2))
    const a=s*u*(12+u*3)+4
    const px=cx+Math.cos(d)*a+s*breezeX*u*u,pz=cz+Math.sin(d)*a+s*breezeZ*u*u
    const h=y+s*(6+u*83)
    mist(px,h,pz,w,w*1.19,d+u*3,u<.16?0x271811:i%2?0x322f30:0x171619,
      .97*clamp((1-u)*2.2,0,1))
  }
  for(let i=0;i<18;i++){
    const u=fract(t*(.97+.36*fract(i*.431))+i*.674)
    const d=2.4*i+u*.42,f=s*(.48+.64*fract(i*.712))
    const px=cx+Math.sin(d)*s*6.1+f*4*u*u,pz=cz+Math.cos(d)*s*8.3
    const h=y+f*(1.6+u*21)
    fire(px,h,pz,f*(11-6*u),f*(21-8*u),.23*Math.sin(d),i%3?0xff4304:0xffa121,
      (1-u)*.89,0,1.49)
    const v=fract(t*.58+i*.832)
    fire(px+9*v*s,y+41*v*s,pz+Math.cos(d)*v*8,.25*s,1.16*s,.2,0xff9d3f,(1-v)*.92,1,2)
  }
}

export function deckFire(root,e,spray,t,visible){
  let damage=root.getObjectByName('runwayClosed')
  if(!e.deckDisabled){
    damage?.removeFromParent()
    return
  }
  if(!damage){
    if(!marker)damageModels()
    damage=marker.clone()
    damage.add(rupture.clone())
    // A spectator joining in progress sees the established fire.
    damage.userData.started=root.userData.newDeckHit?t:t-6
    root.userData.newDeckHit=false
    root.add(damage)
  }
  const z=clamp(e.deckHitZ??0,-81,81),x=clamp(e.deckHitX??lane,-25,25)
  damage.children[0].position.set(lane,16.19,z)
  if(!visible)return
  const age=t-damage.userData.started
  plume(spray,root,lane,z,t,1,age)
  if(Math.abs(x-lane)>11)plume(spray,root,x,z,t+3.2,.76,age)
  const pulse=.55+.41*Math.sin(t*6)
  for(const side of [-1,1]){
    point.set(lane,16.4,side*113).applyQuaternion(root.quaternion).add(root.position)
    spray.fire(point.x,point.y,point.z,28,18,0,0xff1906,pulse,2)
  }
}
