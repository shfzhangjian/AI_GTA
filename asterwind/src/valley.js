import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {rng,mix,clamp,isles,top,height,land,bells,gate,springs,motes,pillars,rim,dist} from './land.js'
import {guarded} from './player.js'
import {makeGarden} from './garden.js'
const {sin,cos,PI,abs,hypot,max,min}=Math,TAU=PI*2
const V=T.Vector3, Color=T.Color, rand=rng(4704)
const base=new Color(0x85b541),tip=new Color(0xc5d759),path=new Color(0xe1c390),dark=new Color(0x48645e)
function island(i,scene,mat) {
 const [x,s,rx,rs]=isles[i],N=i?76:136,M=i?26:68
 let p=[],c=[],idx=[]
 function v(a,b,h,col){p.push(a,h,-b);c.push(col.r,col.g,col.b)}
 function grid(j,k,flip=false){
   let a=j*N+k,b=j*N+(k+1)%N
   idx.push(a,b,b+N,a,b+N,a+N)
 }
 for(let j=0;j<=M;j++){
  for(let k=0;k<N;k++){
   let a=TAU*k/N,r=(1-j/M)*rim(i,a)
   let u=x+rx*r*cos(a),w=s+rs*r*sin(a),h=top(i,u,w,1-j/M)
   let t=clamp(.4+.26*cos(.6*u)*sin(.75*w)+.16*cos(1.28*u+.65*w)+rand()*.24)
   let col=base.clone().lerp(tip,t)
   if(!i){
     let d=abs(u+2.12-1.75*sin(w*.23))
     let f=max(1-d*.91,1-hypot(u+2.12,w)*.64)
     col.lerp(path,clamp(f*1.6+.13*rand()))
   }else if(i===9)col.lerp(path,.48)
   v(u,w,h,col)
   if(j<M)grid(j,k)
  }
 }
 let rock=new Color(0x827e72)
 for(let j=0;j<5;j++)for(let k=0;k<N;k++){
   let a=k*TAU/N,r=rim(i,a),m=r*[1.012,1.005,1.023,1.04,1.12][j]
   let u=x+rx*m*cos(a),w=s+rs*m*sin(a),h=top(i,x+rx*r*cos(a),s+rs*r*sin(a),1)
   let y=[h-.17-rand()*.08,h-.44-rand()*.61,h-1.67-rand(),-8.9,-11.2][j]
   v(u,w,y,(j===0?base:rock).clone().lerp(dark,j*.24).multiplyScalar(.75+rand()*.26))
   let a1=j===0?0:(j+M)*N, b1=(M+1+j)*N,k1=(k+1)%N
   idx.push(a1+k,b1+k,b1+k1,a1+k,b1+k1,a1+k1)
 }
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(c,3))
 geo.setIndex(idx);geo.computeVertexNormals()
 let o=new T.Mesh(geo,mat);o.receiveShadow=true;o.castShadow=true;scene.add(o)
}
const flat=(c)=>new T.MeshBasicMaterial({color:c,side:T.DoubleSide})
const gold=flat(0xffdd77),mint=flat(0x81ffe8),white=flat(0xfff8bd)
function mesh(parent,geometry,m,x,y,z){
 const o=new T.Mesh(geometry,m);o.position.set(x,y,z);parent.add(o);return o
}
function torus(o,r,w,m,y,z=0){
 return mesh(o,new T.TorusGeometry(r,w,7,48),m,0,y,z)
}
function halo(o,col,size,y){
 let canvas=document.createElement('canvas');canvas.width=canvas.height=96
 let ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(48,48,0,48,48,47)
 g.addColorStop(0,'rgba(255,255,255,.74)');g.addColorStop(.28,'rgba(255,255,255,.32)');g.addColorStop(1,'rgba(255,255,255,0)')
 ctx.fillStyle=g;ctx.fillRect(0,0,96,96)
 let m=new T.SpriteMaterial({map:new T.CanvasTexture(canvas),color:col,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 let p=new T.Sprite(m);p.scale.setScalar(size);p.position.y=y;o.add(p);return p
}
export function makeValley(scene,material){
 let parts=[]
 function part(g,col,x,y,s,rot=0,tilt=0){
   if(g.index)g=g.toNonIndexed()
   g.deleteAttribute('uv')
   g.rotateZ(tilt);g.rotateY(rot);g.translate(x,y,-s)
   let colors=new Float32Array(g.attributes.position.count*3),q=new Color(col)
   for(let i=0;i<colors.length;i+=3)q.toArray(colors,i)
   g.setAttribute('color',new T.BufferAttribute(colors,3));parts.push(g)
 }
 const disk=(x,y,s,r,r0,h,col,n=12)=>part(new T.CylinderGeometry(r,r0,h,n),col,x,y,s)
 const box=(x,y,s,w,h,d,col,rot=0,t=0)=>part(new T.BoxGeometry(w,h,d),col,x,y,s,rot,t)
 function flush(){
    let g=mergeGeometries(parts)
    let o=new T.Mesh(g,material);o.castShadow=o.receiveShadow=true;scene.add(o);parts=[]
 }
 for(let i=0;i<isles.length;i++){
    island(i,scene,material)
    let [x,s,w,d]=isles[i]
    for(let j=0;j<(i?16:34);j++){
      const a=j*2.4,r=rim(i,a)*.983,u=x+w*cos(a)*r,v=s+d*sin(a)*r
      let h=top(i,u,v,1)-.4-rand()*2.3,k=.4+rand()*.77
      disk(u,(h-10.5)*.5,v,k,k*1.6,h+10.5,0x7b8277,7)
      disk(u,h,v,k*.94,k,.18,0xa2bd4b,7)
    }
    if(i&&i!==9){
      for(let j=0;j<42;j++){
        let a=j*2.4,q=.47+rand()*.42,u=x+w*cos(a)*q,v=s+d*sin(a)*q,r=.11+rand()*.2
        let y=height(u,v)
        if(y<-8) continue
        let g=new T.DodecahedronGeometry(r,0);g.scale(1.65,.74,1)
        part(g,[0x94b543,0xaaba62,0x78a53c,0x6d9845][j%4],u,y,v,a)
      }
    }
 }
 for(const [x,s,r] of pillars){
   let h=height(x,s)
   disk(x,h+.12,s,.66*r,.74*r,.36,0x89886e,8)
   disk(x,h+.38*r,s,.56*r,.65*r,.34*r,0xb7b28b,8)
   disk(x,h+1.74*r,s,.33*r,.46*r,2.55*r,0xd6cb9a,8)
   for(let j=0;j<4;j++)disk(x,h+(2.5+j*.17)*r,s,.42*r,.44*r,.13*r,[0x438689,0x1e6164,0xb78941,0xd1c696][j],8)
   disk(x,h+3.16*r,s,.39*r,.55*r,.29*r,0xb5c05a,8)
   let tri=new T.OctahedronGeometry(.21*r);tri.scale(.59,1,.36)
   part(tri,0x33c3b1,x,h+2.06*r,s-.397*r)
 }
 // The restored jetty rises gently toward the original Blender steps.
 for(let j=0;j<35;j++){
    let s=81.16+.38*j
    box(24.53,height(24.53,s)-.09,s,3.56,.18,.37,j%3?0xb58954:0xcc9c62)
 }
 for(let d of [-1,1]){
   let x=24.53+d*1.8
   for(let j=0;j<3;j++){
      let s=82.92+4.42*j,h=height(24.53,s)
      disk(x,(h-9.1)*.5,s,.162,.26,h+11.1,0x765031,8)
      disk(x,h+.84,s,.19,.19,.22,0xe2b65f,8)
      if(j===2)continue
      let pts=Array.from({length:14},(_,l)=>new V(x,h+.79-.32*sin(PI*l/13)+.29*l/13,-s-4.42*l/13))
      part(new T.TubeGeometry(new T.CatmullRomCurve3(pts),14,.046,5),0x684b37,0,0,0)
   }
   box(x-d*.44,-2.62,87.4,.23,.27,13.5,0x644736)
 }
 for(let i=0;i<24;i++){
   let s=-3.7+.68*i,x=-2.12+1.75*sin(s*.23)+.25*sin(i*2.5),y=height(x,s)
   if(Math.abs(s)<1.2)continue
   let g=new T.CylinderGeometry(.41,.47,.09,7);g.scale(1.6,1,.75)
   part(g,i%3?0xc6b582:0xd3c69d,x,y,s,rand()-.5)
 }
 const plinths=[{x:-2.12,s:0},...bells,...springs.map(([x,s])=>({x,s})),gate]
 for(const {x,s} of plinths){
   const y=height(x,s)
   for(let j=0;j<3;j++)disk(x,y-.135+j*.068,s,1.13-.09*j,1.18-.09*j,.072,[0xb1ae7c,0x847951,0xe6ce94][j],16)
   for(let j=0;j<12;j++){
      let a=TAU*j/12
      box(x+.82*cos(a),y+.043,s+.82*sin(a),.064,.011,j%3?.14:.28,0x866640,a)
   }
 }
 flush()
 let grass=makeGarden(scene,land,material)
 const toys=bells.concat(gate).map(({x,s},i)=>{
    let g=new T.Group();scene.add(g);g.position.set(x,height(x,s),-s)
    let body=new T.Group();g.add(body)
    let jewel=mesh(body,new T.OctahedronGeometry(.31),white,0,0,0);jewel.scale.set(.84,1.9,.85)
    let ring=torus(body,.62,.036,gold,0),ring2=torus(body,.51,.013,white,0)
    if(i!==3){
      let bronze=new T.MeshLambertMaterial({color:0xb58843})
      let bell=mesh(body,new T.CylinderGeometry(.125,.266,.36,10,1),bronze,0,.029,0)
      mesh(body,new T.CylinderGeometry(.313,.322,.063,10),gold,0,-.16,0)
      jewel.scale.set(.43,.63,.43);jewel.position.y=-.30
      torus(body,.09,.036,gold,.26)
    }
    for(let j=0;j<4;j++){
       let a=PI*j/2,k=mesh(body,new T.OctahedronGeometry(.115),gold,.63*sin(a),.63*cos(a),0)
       k.scale.set(.6,1.58,.65);k.rotation.z=-a
    }
    let bloom=halo(body,0xffc752,2.5,0)
    let wave=torus(g,.92,.028,gold,.075);wave.rotation.x=PI/2
    return {body,jewel,bloom,ring,ring2,wave}
 })
 const fireflies=motes.map(([x,s])=>{
    let g=new T.Group();scene.add(g);g.position.set(x,height(x,s),-s)
    let gem=mesh(g,new T.OctahedronGeometry(.198),mint,0,.93,0);gem.scale.y=1.85
    torus(gem,.26,.012,white,0)
    halo(g,0x70ffe9,1.42,.94);return {g,gem}
 })
 const jets=[...bells.map(b=>[b.x,b.s]),...springs].map(([x,s],i)=>{
   let g=new T.Group();g.position.set(x,height(x,s),-s);scene.add(g)
   for(let j=0;j<4;j++){
      let pts=Array.from({length:32},(_,n)=>new V(.94*sin(n*.14),n*.024,.94*cos(n*.14)))
      let o=mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts),30,.02,4),new T.MeshBasicMaterial({color:0xb1ffff,transparent:true,depthWrite:false}),0,0,0);o.rotation.y=j*1.57
   }
   return g
 })
 const shadow=new T.Mesh(new T.CircleGeometry(.41,32),new T.MeshBasicMaterial({color:0x151d28,transparent:true,opacity:.41,depthWrite:false}))
 shadow.rotation.x=-PI/2;scene.add(shadow)
 let birds=[]
 for(let i=0;i<9;i++){
    let bird=new T.Group()
    for(let d of [-1,1]){
      let w=new T.BufferGeometry();w.setAttribute('position',new T.Float32BufferAttribute([0,0,.23,.49*d,.19,-.1,1.19*d,.14,.4,.39*d,.085,.168,0,-.06,-.22],3))
      w.setIndex([0,1,3,1,2,3,0,4,1]);mesh(bird,w,flat(0x30485b),0,0,0)
    }
    scene.add(bird);birds.push(bird)
 }
 const leafGeo=new T.OctahedronGeometry(1);leafGeo.scale(1,.14,.4)
 const leaves=new T.InstancedMesh(leafGeo,flat(0xffffff),144)
 const dmy=new T.Object3D()
 for(let i=0;i<144;i++)leaves.setColorAt(i,new Color([0xf8e659,0x91bd35,0xfff4af,0xc6e464][i%4]))
 leaves.frustumCulled=false;scene.add(leaves)
 return (t,p)=>{
   grass(t,new V(p.x,p.y,-p.s))
   const floor=height(p.x,p.s)
   shadow.position.set(p.x,floor+.056,-p.s);shadow.material.opacity=.36/(1+max(0,p.y-floor)*.26)
   for(let [i,b] of toys.entries()){
     let on=(i===3?p.won:p.bells[i])&&!guarded(p,i)
     b.body.position.y=(on?3.05:1.68)+.12*sin(t*1.92+i);b.body.position.y+=clamp((1.65-dist(p.x,p.s,bells[i]?.x??gate.x,bells[i]?.s??gate.s))*.89)*1.26*(on?0:1);b.body.rotation.y=sin(t*1.1+i)*.38+i*.16
     // Keep the objective out of a duel's sightline, especially at the double encounter.
     const challenged=p.fight?.engaged&&guarded(p,i)
     b.body.scale.setScalar(challenged?.68:1)
     if(challenged)b.body.position.y=max(3.18,b.body.position.y)
     b.ring.material=b.wave.material=on?mint:gold
     b.ring2.rotation.x=.6*sin(t+i)
     b.bloom.material.color.set(on?0x50ffdb:0xffc452)
     b.bloom.material.opacity=.75+.18*sin(t*3.)
   }
   fireflies.forEach(({g,gem},i)=>{g.visible=!p.motes[i];gem.position.y=.94+.16*sin(t*2.48+i);gem.rotation.y=t*2.2+i})
   jets.forEach((g,i)=>{
     g.visible=i>=3||(p.bells[i]&&!guarded(p,i))
     if(!g.visible)return
     g.rotation.y=t*2
     g.children.forEach((o,j)=>{let k=(j*.25+t*.6)%1;o.position.y=k*3.65;o.scale.setScalar(.68+k*.52);o.material.opacity=.69*(1-k)})
   })
   birds.forEach((b,i)=>{
     let a=t*.115+i*.18
     b.position.set(4+sin(a)*20+i*1.31,10+i*.87+1.18*sin(i+a*3),-54-22*cos(a)-i)
     b.rotation.set(.07,a*.55,.33*sin(t*.48+i));b.children.forEach((o,j)=>o.rotation.z=(j?1:-1)*(.3*sin(t*5+i)+.11))
   })
   for(let i=0;i<144;i++){
     let d=i*1.899
     dmy.position.set(p.x+((d*20+t*1.5)%34)-17,p.y+1.45+sin(d*9.5+t*.81)*1.14+.7*cos(d*20),-p.s-6+15*cos(d*14)+cos(t+i))
     dmy.rotation.set(d+t,t*.42,i+t);dmy.scale.setScalar(i%3?.041:.018);dmy.updateMatrix()
     leaves.setMatrixAt(i,dmy.matrix)
   }
   leaves.instanceMatrix.needsUpdate=true
 }
}
