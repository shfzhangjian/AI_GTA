import * as T from 'three'
import {clamp} from './data.js'
const V=(x,y,z)=>new T.Vector3(x,y,z)
const rand=(a,b)=>a+Math.random()*(b-a)
function plume(seed,glow=false){
  const cv=document.createElement('canvas'),w=192
  cv.width=cv.height=w
  const c=cv.getContext('2d'),d=c.createImageData(w,w)
  function f(x,y){let v=Math.sin(x*43+y*177.9+seed)*43758.5453;return v-Math.floor(v)}
  function n(x,y){
    const a=Math.floor(x),b=Math.floor(y)
    let i=x-a,j=y-b
    i=i*i*(3-2*i);j=j*j*(3-2*j)
    return (f(a,b)*(1-i)+f(a+1,b)*i)*(1-j)+(f(a,b+1)*(1-i)+f(a+1,b+1)*i)*j
  }
  for(let y=0;y<w;y++)for(let x=0;x<w;x++){
    const u=x/w,v=y/w,r=Math.hypot(u-.5,v-.5)*2,k=4*(y*w+x)
    let t=0
    for(let i=3,m=.54;i<185;i*=2,m*=.5)t+=m*n(u*i,v*i)
    const a=glow?Math.exp(-r*r*8)*Math.max(0,1-r):clamp((1-r*1.24+(t-.47)*1.34)*1.75,0,1)*clamp(7*(1-r),0,1)
    const l=glow?255:clamp(60+240*t+65*(.55-v),0,255)
    d.data.set([l,l,l,255*a],k)
  }
  c.putImageData(d,0,0)
  const tex=new T.CanvasTexture(cv)
  tex.colorSpace=T.SRGBColorSpace
  return tex
}
export function createFx(scene){
  const maps=[plume(1),plume(3),plume(7)],glow=plume(0,true),pool=[],parts=[],embers=[]
  const rockGeo=new T.DodecahedronGeometry(.12,0),rockMat=new T.MeshStandardMaterial({color:0x362821})
  const streakMat=new T.MeshBasicMaterial({color:0xffbd68,toneMapped:false})
  const streakGeo=new T.BoxGeometry(.03,.03,.48)
  const light=new T.PointLight(0xffaf59,0,26)
  scene.add(light)
  let kick=0
  function puff(p,v,s,b,life,color,density,hot=false,drag=.9){
    let m=pool.pop()
    if(!m){
      m=new T.Sprite(new T.SpriteMaterial({transparent:true,depthWrite:false,fog:true}))
      scene.add(m)
    }
    m.visible=true;m.position.copy(p);m.scale.setScalar(s)
    m.material.color.set(color)
    m.material.map=hot===true?glow:maps[Math.floor(rand(0,3))]
    m.renderOrder=hot?2:1
    m.material.toneMapped=!hot
    m.material.blending=hot?T.AdditiveBlending:T.NormalBlending
    m.material.rotation=rand(-3.14,3.14)
    m.material.opacity=density
    parts.push({m,v,s,b,life,density,hot,t:0,rot:rand(-.55,.55),drag})
  }
  function blast(p,scale=1,smoke=false,muzzle=false){
    const k=scale*(muzzle?.64:1)
    if(!smoke){
      kick=Math.min(.46,kick+.27*k)
      light.position.copy(p);light.position.y+=1;light.intensity=780*k
      puff(p,V(0,.5,0),9*k,28*k,.42,0xffce84,1,true)
      for(let i=0;i<12;i++){
        let v=V(rand(-7,7),rand(.3,12),rand(-7,7)).multiplyScalar(k)
        puff(p,v,rand(1,3)*k,rand(4,12)*k,rand(.32,.93),i%3?0xff6711:0xffefa9,1,true,2.6)
      }
      for(let i=0;i<(muzzle?3:16);i++){
        const a=i*2.4
        const v=V(Math.cos(a)*5,rand(2,12),Math.sin(a)*5).multiplyScalar(k)
        puff(p,v,1.1*k,rand(2.5,6.4)*k,rand(.46,1.25),i%3===0?0xffdd6b:0xf64c07,.88,2,1.52)
      }
      for(let i=0;i<(muzzle?4:42);i++){
        let spark=i%3===0||muzzle
        const m=new T.Mesh(spark?streakGeo:rockGeo,spark?streakMat:rockMat)
        m.position.copy(p);m.scale.setScalar(rand(.3,1.7)*k)
        scene.add(m)
        embers.push({m,v:V(rand(-10,10),rand(2,17),rand(-10,10)).multiplyScalar(k),life:rand(.4,1.95),spark})
      }
    }
    for(let i=0;i<(muzzle?10:28);i++){
      const a=i*2.4,h=i%3===1,rad=rand(1.4,11)*k
      const v=V(rad*Math.cos(a),h?rand(.1,1.6):rand(2,12),rad*Math.sin(a))
      const c=smoke?0xeeeeea:muzzle?0xe5dbc5:h?0xbb9673:i%2?0x53443a:0x2b2824
      puff(p,v,.6*k,rand(4,10)*k*(smoke?1.55:1),smoke?rand(12,21):rand(3,8)*(muzzle?.55:1),c,.88,false,1.55)
    }
    if(!smoke&&!muzzle)for(let i=0;i<8;i++){
      const v=V(rand(-8,8),rand(6,17),rand(-8,8)).multiplyScalar(k)
      for(let j=1;j<8;j++)puff(p,v.clone().multiplyScalar(j/6),.34,rand(.7,2.2)*k,rand(1.25,2.45),0x695241,.95,false,1.7)
    }
  }
  function fire(p,size=1){
    const v=V(rand(-.2,1.3),rand(1.6,2.8),rand(-.45,.45))
    puff(p,v.clone().multiplyScalar(1.52),1.34*size,2.4*size,rand(.63,.95),Math.random()<.75?0xff5c0c:0xffb92d,.93,2)
    puff(p,v,1.3*size,5*size,rand(4,8),Math.random()<.5?0x282522:0x4d4742,.84,false,.15)
  }
  function trail(p,rocket){
    puff(p,V(.2,.16,0),.16,rocket?1.53:.62,rocket?2.6:1.4,0xeee4d0,rocket?.8:.38)
    puff(p,V(0,0,0),rocket?2:.77,.14,.16,0xff9947,.82,true)
  }
  function update(dt){
    kick*=Math.exp(-8*dt);light.intensity*=Math.exp(-10*dt)
    for(let i=parts.length-1;i>=0;i--){
      const b=parts[i],{m,v}=b
      b.t+=dt
      if(b.t>b.life){m.visible=false;pool.push(m);parts.splice(i,1);continue}
      const q=b.t/b.life
      m.position.addScaledVector(v,dt)
      v.multiplyScalar(Math.exp(-dt*b.drag))
      if(!b.hot){v.x+=dt*.78;v.y+=dt*.44}
      m.scale.setScalar(b.s+(b.b-b.s)*(1-Math.pow(1-q,3)))
      m.material.opacity=b.density*(b.hot?(1-q)**1.7:1-q**1.32)
      m.material.rotation+=dt*b.rot
    }
    for(let i=embers.length-1;i>=0;i--){
      const e=embers[i]
      e.life-=dt
      if(e.life<0){scene.remove(e.m);embers.splice(i,1);continue}
      e.v.y-=15*dt
      e.m.position.addScaledVector(e.v,dt)
      if(e.spark)e.m.lookAt(e.m.position.clone().add(e.v))
      else {e.m.rotation.x+=dt*8;e.m.rotation.y+=dt*5}
    }
  }
  function clear(){
    for(let b of parts){b.m.visible=false;pool.push(b.m)}
    for(let e of embers)scene.remove(e.m)
    parts.length=embers.length=0;kick=light.intensity=0
  }
  return {blast,puff,trail,fire,update,clear,get kick(){return kick}}
}
