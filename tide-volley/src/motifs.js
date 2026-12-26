// Reusable silhouettes in an arbitrary pair of local axes. All distances
// are world metres. Each stroke appends to the caller's existing draw call.
import {Vector3} from 'three'
const V=()=>new Vector3()
const {sin,cos,PI}=Math
export function createMotifs({stroke,facet,drop}){
 const a=V(),b=V(),c=V(),d=V(),r=V(),s=V(),p=V(),q=V()
 function prism(root,h,v,length,width,ink,alpha){
  a.copy(root).addScaledVector(h,length)
  b.copy(root).addScaledVector(h,length*.34)
  c.copy(b).addScaledVector(v,width)
  d.copy(b).addScaledVector(v,-width)
  facet(c,a,root,ink[1],ink[2],alpha)
  facet(a,d,root,ink[3],ink[5],alpha)
  facet(b,a,c,ink[4],ink[3],alpha*.79)
  stroke(true,root,v,0,ink,alpha)
  stroke(false,b,v,.31*width,ink,alpha)
  stroke(false,a,v,.013*width,ink,alpha)
  drop(c,h,v,.33*length,.097*width,ink,.86*alpha)
 }
 function lightning(root,h,v,length,amp,width,ink,alpha,phase,branches=0){
  for(let i=0;i<=10;i++){
   const u=i/10,zig=(i%2?1:-1)*(.74+.32*sin(7.71*i+phase))
   const x=u+(i<10&&i>0?(i%2?.067:-.066):0)
   const y=amp*zig*Math.sin(PI*u)**.47
   p.copy(root).addScaledVector(h,length*x).addScaledVector(v,y)
   stroke(!i,p,v,width*(1-u*.88),ink,alpha)
   if(i===3)a.copy(p)
   if(i===6)b.copy(p)
  }
  for(let j=0;j<branches;j++){
   const sign=j?-1:1
   for(let i=0;i<=4;i++){
    const u=i/4
    q.copy(j?b:a).addScaledVector(h,u*length*.25)
     .addScaledVector(v,sign*u*(amp*2.02+.033)+.46*amp*sin(8*u))
    stroke(!i,q,v,width*.55*(1-u),ink,alpha*.91)
   }
  }
 }
 // Two rounded lobes converge into a notch at the end of a cherry petal.
 function petal(root,h,v,length,width,ink,alpha){
  a.copy(root).addScaledVector(h,.46*length)
  for(let j=0;j<2;j++){
   const sign=j?1:-1
   for(let i=0;i<=11;i++){
    const u=i/11
    const bulge=Math.sin(PI*u)**.63
    const x=length*(u+.09*bulge)
    const y=sign*width*(bulge+.48*u)
    const notch=.24*length*u*u
    p.copy(root).addScaledVector(h,x-.48*notch).addScaledVector(v,y*.5)
    r.copy(v).multiplyScalar(sign).addScaledVector(h,.15*u)
    stroke(!i,p,r,.47*Math.abs(y),ink,alpha)
   }
  }
  drop(a,h,v,.44*length,.051*width,ink,alpha)
 }
 function star(root,h,v,radius,ink,alpha,phase=0,tips=5){
  for(let i=0;i<tips;i++){
   const th=phase+i*2*PI/tips
   r.copy(h).multiplyScalar(cos(th)).addScaledVector(v,sin(th))
   s.copy(v).multiplyScalar(cos(th)).addScaledVector(h,-sin(th))
   const size=radius*(tips===4&&i%2?.7:1)
   a.copy(root).addScaledVector(r,size)
   b.copy(root).addScaledVector(r,size*.23)
   c.copy(b).addScaledVector(s,size*.19)
   d.copy(b).addScaledVector(s,-size*.19)
   facet(a,c,root,ink[2],ink[3],alpha)
   facet(root,d,a,ink[4],ink[5],alpha)
   drop(b,r,s,.78*size,.155*size,ink,alpha)
  }
 }
 return {prism,lightning,petal,star}
}
