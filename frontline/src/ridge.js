import * as T from 'three'
import {surface} from './art.js'

// Periodic value noise sampled in world coordinates keeps the ring seamless.
function hash(x,z){
  let v=Math.imul(x,1720413743)^Math.imul(z,2747636419)
  v=Math.imul(v^(v>>>16),0x45d9f3b)
  return ((v^(v>>>16))>>>0)/2147483648-1
}
const smooth=t=>t*t*(3-2*t)
const ramp=(a,b,v)=>smooth(Math.min(1,Math.max(0,(v-a)/(b-a))))
function noise(x,z){
  const i=Math.floor(x),j=Math.floor(z),u=smooth(x-i),v=smooth(z-j)
  return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v
}
const {sin,cos,abs}=Math
export function addRidges(scene){
  const steps=832,layers=66,w=steps+1,n=w*(layers+1)
  const vertices=new Float32Array(3*n),uv=new Float32Array(2*n),rgb=new Float32Array(3*n)
  const index=new Uint16Array(steps*layers*6)
  for(let i=0;i<=steps;i++){
    const angle=i/steps*Math.PI*2
    const dx=sin(angle),dz=-cos(angle)
    const dune=noise(dx*4.6+9,dz*4.6)
    const folds=noise(dx*13,dz*13+7)
    const crest=105+9*dune+5*folds
    const front=18+8*sin(angle*3.5+2.9)*cos(angle*2.5)+10*noise(dx*3-8,dz*3-7)+6*folds
    const gap=ramp(0,.58,1+dz+abs(dx)*.82)
    const upper=24+8*noise(dx*5+3,dz*5-18)+6*noise(dx*13+4,dz*13+24)
    for(let j=0;j<=layers;j++){
      const v=j*w+i
      const radius=76+j*1.22+Math.max(0,j-37)*.91
      const x=dx*radius,z=dz*radius
      const warp=noise(x*.064+47,z*.064)*3.15+noise(x*.17,z*.17+5)*1.6
      const a=noise((x+warp)*.086,(z-warp)*.086)
      const b=noise(x*.23,z*.23)
      const fractures=abs(noise(x*.39+2,z*.39-6))
      const ribs=2.5*(.44-abs(a))+.96*b+.35*noise(x*.78,z*.78)
      const incline=ramp(77,crest+1,radius+warp)
      const skirt=incline*(1-ramp(crest,crest+29,radius))
      const far=ramp(111,151,radius+warp*2)*(1-ramp(151,182,radius))
      const nearHeight=(front*(.35+.65*gap)+ribs*1.8)*skirt
      const farHeight=far*(upper+ribs*1.6)
      let h=Math.max(nearHeight,farHeight)+Math.min(nearHeight,farHeight)*.18
      const rough=ramp(76,91,radius)*(1-ramp(168,181,radius))
      h+=(.61*ribs+.29*noise(x*2,z*2)+.8)*rough
      // Resistant beds leave low horizontal benches beneath harder ledges.
      const strata=h+.74*sin(x*.12+z*.058)+.45*a
      const shelf=(.40*sin(strata*1.42)+.16*sin(strata*3.4))*rough
      const cliff=(ramp(12.5,16.4,strata)-.5)*3.45
      h+=shelf+cliff*rough-1.14*fractures*rough
      // Preserve the low, open corridor around the northern wind farm.
      const windFarm=(1-ramp(68,98,abs(x)))*ramp(32,53,-z)*(1-ramp(85,113,-z+warp))
      h*=1-windFarm
      h=.935*h-.45
      vertices[v*3]=x
      vertices[v*3+1]=h
      vertices[v*3+2]=z
      uv[v*2]=i/steps*54
      uv[v*2+1]=(radius*.68+h*.85+warp*.26)/7.8
      const bed=sin(h*1.28+z*.091)+.48*sin(h*3.42+x*.051)
      const grain=.862+.14*a+.115*b+.13*bed-.17*fractures
      const red=ramp(2,9,h)*(.78+.22*noise(x*.04,z*.04))
      rgb[3*v]=grain*(.94+.19*red)
      rgb[3*v+1]=grain*(.72-.31*red)
      rgb[3*v+2]=grain*(.42-.22*red)
      if(i<steps&&j<layers){
        const k=(j*steps+i)*6
        index[k]=v;index[k+1]=v+1;index[k+2]=v+w
        index[k+3]=v+1;index[k+4]=v+w+1;index[k+5]=v+w
      }
    }
  }
  // Bake concave erosion channels into the vertex colours.
  for(let j=3;j<layers-3;j++){
    for(let i=0;i<=steps;i++){
      const p=j*w+i,v=p*3
      const sum=(vertices[v+3*w+1]+vertices[v-3*w+1]+vertices[(j*w+(i+1)%steps)*3+1]+vertices[(j*w+(i+steps-1)%steps)*3+1])*.25
      const ambient=Math.max(.42,Math.min(1.09,.9+.48*(vertices[v+1]-sum)))
      rgb[v]*=ambient;rgb[v+1]*=ambient;rgb[v+2]*=ambient
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(vertices,3))
  geo.setAttribute('uv',new T.BufferAttribute(uv,2))
  geo.setAttribute('color',new T.BufferAttribute(rgb,3))
  geo.setIndex(new T.BufferAttribute(index,1))
  geo.computeVertexNormals()
  // The end columns have separate UVs but share one smooth shading normal.
  const normal=geo.attributes.normal, seam=new T.Vector3(), end=new T.Vector3()
  for(let j=0;j<=layers;j++){
    const first=j*w,last=first+steps
    seam.fromBufferAttribute(normal,first).add(end.fromBufferAttribute(normal,last)).normalize()
    normal.setXYZ(first,seam.x,seam.y,seam.z)
    normal.setXYZ(last,seam.x,seam.y,seam.z)
  }
  const mat=surface('wall',0xffffff,{vertexColors:true,normalScale:new T.Vector2(1.45,1.45)})
  const ridge=new T.Mesh(geo,mat)
  ridge.name='Red Mesa'
  scene.add(ridge)
  return ridge
}
