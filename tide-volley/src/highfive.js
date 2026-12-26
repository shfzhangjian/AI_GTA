import * as T from 'three'
import {smooth} from './motions.js'

export function createHighFive(scene){
 const g=new T.BufferGeometry()
 const verts=new Float32Array(80*18),colors=new Float32Array(80*18)
 g.setAttribute('position',new T.BufferAttribute(verts,3))
 g.setAttribute('color',new T.BufferAttribute(colors,3))
 const mesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,depthWrite:false,toneMapped:false}))
 mesh.visible=false;mesh.frustumCulled=false;mesh.renderOrder=15
 mesh.userData.inFocus=true;scene.add(mesh)
 const c=[new T.Color('#fffce7'),new T.Color('#ffca25'),new T.Color(),new T.Color()]
 const x=new T.Vector3(),y=x.clone(),pt=x.clone(),up=x.clone(),right=x.clone()
 const add=(p,a,b,sign,k,color)=>{
  verts[k]=p.x+sign[0]*a.x+sign[1]*b.x;verts[k+1]=p.y+sign[0]*a.y+sign[1]*b.y;verts[k+2]=p.z+sign[0]*a.z+sign[1]*b.z
  color.toArray(colors,k)
 }
 const diamond=[[1,0],[0,1],[-1,0],[-1,0],[0,-1],[1,0]]
 return (t,h,camera)=>{
  const beat=h?.steps?.findLast(s=>s.at<=t)
  const d=t-(beat?.at??h?.at)
  const finale=h?.at===beat?.at
  const height=({high:1.83,double:1.83,fist:1.29,low:.98,pat:1.42,hug:1.42,jump:1.76})[beat?.kind]??1.83
  const close=['hug','pat','jump'].includes(beat?.kind)
  mesh.visible=!h?.loss&&d>=0&&d<.68
  if(!mesh.visible)return
  right.set(1,0,0).applyQuaternion(camera.quaternion)
  up.set(0,1,0).applyQuaternion(camera.quaternion)
  c[2].set(h.colors[0]);c[3].set(h.colors[1])
  let k=0
  for(let i=0;i<(finale?43:18);i++){
   const a=i*2.39996,radial=!close&&i<9,fade=1-smooth(.08,radial?.244:.66,d)
   if(!fade)continue
   const v=radial?2.21:(1+Math.abs(Math.sin(i*8))*2.42)
   const side=close?-.32:beat?.kind==='double'?(i%2?.17:-.17):0
   const radius=((close?.3:.074)+v*d)*(radial?1:1.29)
   const spin=radial?a:a+d*(6+i%11)
   pt.set(h.x-h.uz*side,height,h.z+h.ux*side)
   pt.addScaledVector(right,Math.cos(a)*radius)
   pt.addScaledVector(up,Math.sin(a)*radius+(radial?0:2.75*d-5.02*d*d))
   x.copy(right).multiplyScalar(Math.cos(spin)).addScaledVector(up,Math.sin(spin)).multiplyScalar((radial?.064:.036)*fade)
   y.copy(right).multiplyScalar(-Math.sin(spin)).addScaledVector(up,Math.cos(spin)).multiplyScalar((radial?.013:.016)*fade)
   for(const sign of diamond){add(pt,x,y,sign,k,c[i%4]);k+=3}
  }
  g.setDrawRange(0,k/3);g.attributes.position.needsUpdate=true;g.attributes.color.needsUpdate=true
 }
}

// Compose in the local frame of the two partners. The opening cut looks
// past one shoulder. A wider two-shot preserves the shared contact plane.
export function fiveView(eye,look,ratio,h,t,angle=0){
 const f=t-h.meet,first=h.steps[0],last=h.steps.at(-1)
 const second=last!==first?smooth(first.end-.19,last.start+.19,t):0
 const u=smooth(h.start,h.meet,t)
 const wide=angle===2,reverse=angle===1
 const enter=h.start<h.meet&&t<h.meet-.065
 const exit=t>last.end-.055
 const detail=!wide&&!enter&&(reverse||exit||t<first.at-(h.loss?.38:.29))
 const jump=last.kind==='jump'?smooth(last.start,last.start+.39,t)*(1-smooth(last.at+.2,last.end,t)):0
 const hit=1-smooth(.042,.38,Math.abs(last.at-t))
 let az,span,cy,cx=0,dy
 if(enter||wide){
  az=.44-.38*u
  span=wide?3.08:3.93-1.62*u
  cy=1.04;dy=wide?.44:1.14-.87*u
 }else if(detail){
  const dir=(reverse?-1:1)*(exit&&h.loss?-1:1)
  az=-dir*(.91+.073*Math.sin(2*f))
  span=(reverse?1.18:exit?.83:.92)+.14*jump
  cy=(h.loss&&!exit?1.532:1.578)+.237*jump
  cx=dir*(reverse?.27:.342)
  dy=.072+.08*Math.cos(2*f)
 }else{
  const arc=smooth(h.meet,h.meet+h.score.length,t)
  const embrace=(first.kind==='hug'?1-second:0)+(last.kind==='hug'?second:0)
  az=(-.53+.83*arc)*(1-embrace)+(-.87+.31*arc)*embrace
  const size=k=>k==='low'?1.83:k==='hug'?1.29:k==='pat'?1.31:k==='fist'?1.43:1.5
  const center=k=>k==='low'?1.298:k==='fist'||k==='pat'?1.424:k==='hug'?1.47:1.559
  span=size(first.kind)*(1-second)+size(last.kind)*second-.063*hit+1.46*jump
  cy=center(first.kind)*(1-second)+center(last.kind)*second-.343*jump
  dy=.194-.246*arc-.197*jump
 }
 // Constrain the narrower dimension in portrait so both faces stay visible.
 span=Math.max(span,(detail?.91:wide||enter?1.93:1.62+.18*jump)/ratio)
 const fov=detail?33:enter||wide?46:38
 const length=span*.5/Math.tan(fov*Math.PI/360)
 const x=length*Math.sin(az),z=length*Math.cos(az)
 look.set(h.x+cx*h.ux,cy,h.z+cx*h.uz)
 eye.set(look.x+x*h.ux-z*h.uz,cy+dy,look.z+x*h.uz+z*h.ux)
 return {fov,roll:wide||h.loss?0:.012*Math.sin(4*f)*hit,blur:wide||enter?0:detail?.014:.0095*(1-smooth(.05,.85,jump))}
}
