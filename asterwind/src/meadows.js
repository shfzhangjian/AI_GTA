import * as T from 'three'
import {bells, springs, isles, rim, rel, top, clamp, treeSites, rng} from './land.js'

const {sin,cos,hypot,PI}=Math, circle=PI*2
const color=h=>new T.Color(h).toArray()
const flowers=[
  [0xffaf29,0xffefca,0xfffdf9], // daisy
  [0x692a24,0xb7251b,0xff5933], // poppy
  [0xe16812,0xffab02,0xfff070], // buttercup
  [0xffda72,0x464ac8,0x8cacff], // aster
  [0xffc94f,0xcd5689,0xffb0bb], // wild rose
  [0xfde8ae,0xad9d45,0xffed9c]  // seed plume
].map(p=>p.map(color))
// Tufts, flower beds, local flower mix, warmth of the grass, height.
const types=[
  [3210,24,[0,0,2,4],.46,1.04], [3490,26,[1,1,0,2],.55,1.03],
  [2460,21,[5,5,5,0,2],.64,1.13], [965,10,[4,4,0],.44,.98],
  [965,10,[2,2,0,5],.52,1.16], [965,10,[3,3,0],.30,.92],
  [1700,14,[0,0,3,3],.35,1.09], [965,10,[5,4,5,3],.37,1.18]
]
const wind = /*glsl*/ `
  vec2 separation = anchor.xy - traveler.xz;
  float reach = length(separation);
  float trample = (1.-smoothstep(.14,.76,reach)) *
                  (1.-smoothstep(.37,1.12,abs(position.y-anchor.z-traveler.y)));
  float phase = dot(anchor.xy,vec2(-1.42,-2.24))+3.47*windTime;
  float rush = sin(phase + .64*sin(.81*anchor.y+windTime)) +
               .43*sin(1.86*phase + anchor.x + 2.65*windTime);
  transformed.xz += anchor.z*(vec2(.235,-.054)*rush +
                             trample*separation/max(reach,.001));
  transformed.y -= anchor.z*(.70*trample + .078*rush);
  vColor.rgb *= 1.-.36*trample+.06*rush*anchor.z;
`

export function makeMeadows(scene,material){
  const random=rng(621717), roll=(a,b)=>a+random()*(b-a)
  const time={value:0}, feet={value:new T.Vector3()}
  const m=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,
    fog:material?.fog??true,toneMapped:false})
  m.onBeforeCompile=shader=>{
    shader.uniforms.windTime=time
    shader.uniforms.traveler=feet
    shader.vertexShader='attribute vec3 anchor; uniform vec3 traveler; uniform float windTime;\n'+
      shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+wind)
  }
  const clear=[...bells.map(({x,s})=>[x,s,1.4]),...springs.map(([x,s])=>[x,s,1.1])]
  const protectedArea=(x,s,padding)=>clear.some(([a,b,r])=>hypot(x-a,s-b)<r+padding)
  const meshes=[]
  for(let i=1;i<=8;i++){
    const [cx,cs,w,d,,name]=isles[i]
    const [tufts,beds,floral,warmth,height]=types[i-1]
    const points=[],colors=[],anchors=[],idx=[]
    function site(a,r){
      const q=r*rim(i,a)
      return [cx+q*w*cos(a),cs+q*d*sin(a)]
    }
    // Broad gaps among denser drifts leave a walkable route over each crest.
    for(let j=0;j<tufts;j++){
      const [x,s]=site(roll(0,circle),.955*Math.pow(random(),.45))
      if(protectedArea(x,s,.62)) continue
      const y=top(i,x,s)
      const noise=.22*sin(.86*x-.59*s)+.19*sin(2.4*x+1.86*s)+.15*cos(3.71*x-3.27*s)
      const tint=clamp(warmth+noise+roll(-.16,.15))
      const light=treeSites.some(([a,b,r])=>hypot(x-a+1,s-b+.5)<r*(3+noise))?.52:1
      const size=height*roll(.21,.425)*(1+.21*sin(x*3+s*2))
      const a=roll(0,circle)
      for(let k=0;k<5;k++){
        const angle=a+2.4*k, h=size*roll(.65,1.14)
        const xx=x+cos(angle)*.08, zz=-s+sin(angle)*.08
        const theta=roll(-1.49,1.49), breadth=roll(.025,.053)
        const u=breadth*cos(theta),v=breadth*sin(theta)
        const q=clamp(tint+roll(-.18,.18))
        points.push(xx-u,y-.054,zz-v, xx+u,y-.054,zz+v,
          xx+h*(.31+.45*cos(angle)),y+h,zz+h*.41*sin(angle))
        anchors.push(xx,zz,0, xx,zz,0, xx,zz,h)
        const dark=(.12*q+.008)*light
        colors.push(dark,(.13+.16*q)*light,.036, dark,(.13+.16*q)*light,.036,
          (.125+.82*q)*light,(.465+.395*q)*light,.085+.047*q)
        const n=points.length/3
        idx.push(n-3,n-2,n-1)
      }
    }
    function plant(x,s,style){
      if(rel(i,x,s)>.962 || protectedArea(x,s,.54))return
      const [heart,base,tip]=flowers[style], plume=style===5
      const y=top(i,x,s),h=height*roll(.34,.55)+(plume?.19:0)
      const X=x+h*roll(.06,.26), Y=y+h,Z=-s+h*roll(-.15,.15)
      const r=roll(.049,.095), a=roll(0,circle)
      function add(u,v,w,c,f=h){
        points.push(u,v,w); colors.push(...c); anchors.push(x,-s,f)
        return points.length/3-1
      }
      const low=[.045,.21,.046],high=[.31,.52,.076]
      const t=add(x-.009,y-.05,-s,low,0)
      add(x+.009,y-.05,-s,low,0)
      add(X-.005,Y,Z,high)
      add(X+.005,Y,Z,high)
      idx.push(t,t+1,t+2,t+2,t+1,t+3)
      if(plume){
        for(let j=0;j<7;j++){
          const k=j/7, u=X-(X-x)*(.3-.3*k),v=Y-h*(.3-.3*k),w=Z-(Z+s)*(.3-.3*k)
          const ox=(cos(a+j*2.4)+.93)*r*.76, oz=sin(a+j*2.4)*r*.72
          const p=add(u,v,w,base)
          add(u+ox-.032,v+r,w+oz,tip)
          add(u+ox,v+r*2,w+oz,heart)
          add(u+ox+.032,v+r,w+oz,tip)
          idx.push(p,p+1,p+2,p,p+2,p+3)
        }
        return
      }
      const tilt=roll(.33,1.14),yaw=roll(-2.48,2.48),u=cos(yaw),v=sin(yaw)
      const p=sin(tilt),q=cos(tilt)
      function petal(angle,len,side,lift,c){
        const L=cos(angle)*len-sin(angle)*side,F=sin(angle)*len+cos(angle)*side
        return add(X+r*(u*L+v*(q*F+p*lift)),Y+r*(q*lift-p*F),Z+r*(u*(q*F+p*lift)-v*L),c)
      }
      const center=petal(0,0,0,.41,heart)
      for(let j=0;j<5;j++){
        const angle=a+circle*j/5
        const n=petal(angle,0,0,0,base)
        petal(angle,.77,-.43,.20,tip)
        petal(angle,1.07,0,.35,tip)
        petal(angle,.77,.43,.20,tip)
        petal(angle,.39,0,.1,heart)
        idx.push(n,n+1,n+2,n,n+2,n+3,center,n+4,center+5*((j+1)%5+1))
      }
    }
    for(let j=0;j<beds;j++){
      const [x,s]=site(j*2.4+i,roll(.36,.86))
      const type=floral[Math.floor(random()*floral.length)]
      for(let k=0;k<8;k++){
        const a=random()*circle,r=roll(.045,.73)
        plant(x+r*cos(a),s+r*sin(a),k===7?5:type)
      }
    }
    const geometry=new T.BufferGeometry()
    geometry.setIndex(idx)
    for(const [attr,data] of [['position',points],['color',colors],['anchor',anchors]])
      geometry.setAttribute(attr,new T.Float32BufferAttribute(data,3))
    geometry.computeBoundingSphere()
    geometry.boundingSphere.radius+=.76
    const mesh=new T.Mesh(geometry,m)
    mesh.name=name+' • 风中野花'
    scene.add(mesh); meshes.push(mesh)
  }
  return (seconds,heroPosition)=>{
    time.value=seconds
    feet.value.copy(heroPosition)
    for(const mesh of meshes){
      // Hide individual stems when distant enough to become sub-pixel noise.
      mesh.visible=mesh.geometry.boundingSphere.center.distanceTo(heroPosition)<48
    }
  }
}
