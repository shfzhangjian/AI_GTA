import {river,width,theme,plots} from './layout.mjs'

const sizes={cottage:[2.08,1.98],mill:[1.29],beacon:[1.13],fence:[.89,.13],choco:[.89,.13],
 bench:[.84,.42],arch:[1.05,.23],apple:[.34],cherry:[.34],lime:[.34],fir:[.33],palm:[.31],
 pot:[.5],snowman:[.45],well:[.76],lamp:[.24],mail:[.39],candy:[.21],parasol:[.24]}

// The deck's long axis is local +X. Fit both ends against the actual banks
// (including a moved stream), then check its footprint and walk-off clearance.
export function bridgeSpots(fixed=[],props=[],pets=[]){
 if(!theme.bridge)return []
 const bodies=[]
 const add=(x,z,a,w,d=w)=>bodies.push([x,z,Math.cos(a),Math.sin(a),w,d])
 for(const [k,x,z,a=0,s=1] of [...fixed,...props]){
  if(sizes[k])add(x,z,a,...sizes[k].map(n=>n*s))
 }
 for(const [k,x,z,a=0,s=1,hidden] of pets)
  if(!hidden)add(x,z,a,(k==='sheep'?.56:k==='bunny'?.38:.3)*s)
 for(const [x,z] of plots)add(x,z,0,.8)
 const out=[]
 for(let z=-8;z<=8.5;z+=.25){
  const x=river(z)
  const normal=Math.atan((river(z+.7)-river(z-.7))/1.4)
  for(const delta of [0,-.15,.15,-.31,.31]){
   const a=normal+delta,c=Math.cos(a),s=Math.sin(a)
   function reaches(scale){
    for(const side of [-1,1])for(const across of [-.37,0,.37]){
     const u=side*1.99*scale,v=across*scale
     const px=x+c*u+s*v,pz=z-s*u+c*v
     if(side*(px-river(pz))<width(pz)+.255)return false
    }
    return true
   }
   let scale=.91
   while(scale<=1.46&&!reaches(scale))scale+=.025
   if(scale>1.46)continue
   const l=2.019*scale,d=.96*scale
   if(Math.abs(x)+(l+.4)*Math.abs(c)>11.45||Math.abs(z-.25)+(l+.4)*Math.abs(s)>9.2)continue
   const blocked=bodies.some(([px,pz,cc,ss,w,h])=>{
    const dx=px-x,dz=pz-z
    if(Math.abs(dx)>l+d+w+h+.6||Math.abs(dz)>l+d+w+h+.6)return false
    const k=Math.abs(cc*c+ss*s),j=Math.abs(cc*s-ss*c)
    const overlap=(u,v)=>Math.abs(c*dx-s*dz)<u+k*w+j*h&&Math.abs(s*dx+c*dz)<v+j*w+k*h&&
      Math.abs(cc*dx-ss*dz)<w+k*u+j*v&&Math.abs(ss*dx+cc*dz)<h+j*u+k*v
    return overlap(l,d)||overlap(l+.56,.285)
   })
   if(blocked)continue
   out.push([x,z,a,scale])
   break
  }
 }
 return out
}
