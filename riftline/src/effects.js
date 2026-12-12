import * as T from 'three'
import {audio} from './sound.js'
import {ROLES} from './roles.js'

// An expanding, depth-tested energy front. The cylinder is open so the
// local player sees the same pulse leaving their position as other players.
const waveGeo=new T.CylinderGeometry(1,1,1,80,1,true)
function wave(role){
  const paint=new T.ShaderMaterial({
    uniforms:{hue:{value:new T.Color(ROLES[role].color)},phase:{value:0},kind:{value:role}},
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,forceSinglePass:true,
    vertexShader:`
      varying vec2 st;
      void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,
    fragmentShader:`
      varying vec2 st;
      uniform vec3 hue;
      uniform float phase;
      uniform float kind;
      void main(){
        float y=st.y;
        float u=st.x*(kind>1.5?40.:12.);
        float ridge=kind>2.5?.1+.085*sin(6.283*u+phase*9.):.08;
        float line=abs(y-ridge);
        float v=.7*exp(-line*26.)+.38*exp(-line*5.);
        v+=.2*exp(-abs(y-.35)*110.);
        float a=abs(fract(u)-.5);
        float b=abs(y-.48-.19*sin(phase*3.14));
        if(kind==2.){
          v+=.76*step(max(min(a,b),max(a,b)*.34),.047);
        }else if(kind==0.){
          v+=.19*step(.45,a)*(1.-y)+.26*exp(-abs(y-phase)*38.);
        }else{
          v+=.34*step(.46,a)*max(0.,1.-y*2.);
        }
        gl_FragColor=vec4(hue+vec3(.16,.20,.24)*v,clamp(v,0.,1.)*(1.-smoothstep(.44,1.,phase)));
        #include <colorspace_fragment>
      }
    `
  })
  return new T.Mesh(waveGeo,paint)
}

const rand=Math.random, v=(...a)=>new T.Vector3(...a), up=v(0,1,0)
function cloudMap(type){
  const c=document.createElement('canvas');c.width=c.height=192
  const g=c.getContext('2d')
  const gradient=g.createRadialGradient(96,96,2,96,96,96)
  const palette=type===0?['#ffffffff','#fff6afff','#ff92299e','#ff350000']:type===1?['#fffde9','#ffe972','#ff6c08cf','#c0340100']:['#fffa','#eaeabddd','#9998','#635e5700']
  palette.forEach((s,i)=>gradient.addColorStop([0,.21,.5,1][i],s))
  g.fillStyle=gradient;g.fillRect(0,0,192,192)
  if(type!==0){
    const pixels=g.getImageData(0,0,192,192)
    const noise=Array.from({length:256*256},rand),get=(x,y)=>noise[(x&255)+(y&255)*256]
    const mix=(a,b,r)=>a+r*(b-a)
    const n=(x,y)=>{
      const i=Math.floor(x),j=Math.floor(y)
      return mix(mix(get(i,j),get(i+1,j),x-i),mix(get(i,j+1),get(i+1,j+1),x-i),y-j)
    }
    for(let y=0;y<192;y++)for(let x=0;x<192;x++){
      const f=n(x/22,y/22)*.55+n(x/10,y/10)*.28+n(x/4,y/4)*.17
      const k=4*(x+192*y)
      pixels.data[k+3]*=Math.max(0,f*2.65-.55)
      for(let j=0;j<3;j++)pixels.data[k+j]*=.5+f
    }
    g.putImageData(pixels,0,0)
  }
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
  return tex
}
let textures, activeEffects=0
const tube=new T.CylinderGeometry(1,1,1,5), sphere=new T.SphereGeometry(.122,12,7)
const orange=new T.MeshBasicMaterial({color:0xff4d10})
// The rolling fire and ash use two channels of seamless fractal noise.
// Build this once, with no image requests and no per-frame texture uploads.
function turbulence(){
  const n=256, pixels=new Uint8Array(n*n*4)
  const tiles=Array.from({length:6},(_,i)=>{
    const side=4<<i
    return {side,field:Float32Array.from({length:side*side},rand)}
  })
  const smooth=t=>t*t*(3-2*t)
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    let large=0,fine=0
    for(let i=0;i<tiles.length;i++){
      const {side,field}=tiles[i],mask=side-1
      const sx=x*side/n,sy=y*side/n,j=sx|0,k=sy|0
      const a=smooth(sx-j),b=smooth(sy-k),next=(j+1)&mask,below=((k+1)&mask)*side
      const val=(field[j+k*side]*(1-a)+field[next+k*side]*a)*(1-b)+
        (field[j+below]*(1-a)+field[next+below]*a)*b
      large+=(val-.5)*.94*Math.pow(.62,i)
      if(i>1)fine+=(val-.5)*.87*Math.pow(.68,i-2)
    }
    const p=(x+y*n)*4
    pixels[p]=255*T.MathUtils.clamp(.5+large,0,1)
    pixels[p+1]=255*T.MathUtils.clamp(.5+fine,0,1)
    pixels[p+2]=rand()*255;pixels[p+3]=255
  }
  const t=new T.DataTexture(pixels,n,n)
  t.wrapS=t.wrapT=T.RepeatWrapping
  t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
  t.generateMipmaps=true;t.needsUpdate=true
  return t
}

const sheetVertex=`
  attribute vec4 centerSize, motion, looks;
  varying vec2 tile;
  varying vec4 style;
  void main(){
    tile=position.xy;
    style=looks;
    vec2 p=tile*centerSize.w*vec2(1.,motion.y);
    float c=cos(motion.x),s=sin(motion.x);
    p=mat2(c,s,-s,c)*p;
    vec4 eye=modelViewMatrix*vec4(centerSize.xyz,1.);
    if(motion.z>.5) eye+=viewMatrix*vec4(p.x,0.,p.y,0.);
    else eye.xy+=p;
    gl_Position=projectionMatrix*eye;
  }
`
const sheetFragment=`
  uniform sampler2D flow;
  varying vec2 tile;
  varying vec4 style;
  void main(){
    vec2 p=tile*2.;
    float d=length(p);
    if(d>1.)discard;
    float kind=style.x, time=style.y, power=style.z, seed=style.w;
    vec2 q=p*.31+vec2(seed,.87*seed);
    vec2 n=texture2D(flow,q*.72+vec2(time*.09,-time*.13)).rg-.5;
    vec2 f=texture2D(flow,q+vec2(-time*.115,time*.05)+n*.115).rg-.5;
    float whorl=n.x*.58+f.x*.39+f.y*.21;
    float edge=1.-smoothstep(.74,1.,d);
    float alpha=0.;
    vec3 col;
    #ifdef HOT
      if(kind<.5){
        float core=1.-smoothstep(.0,.34,d+whorl*.12);
        col=mix(vec3(1.,.19,.021),vec3(1.,.89,.52),core);
        alpha=power*(.77*core+.53*pow(1.-d,2.7))*edge;
      }else{
        float band=.839+whorl*.055;
        float delta=d-band;
        float crest=1.-smoothstep(.0,.029,abs(delta));
        float haze=1.-smoothstep(.0,.19,abs(delta+.045));
        float wake=1.-smoothstep(.0,.012,abs(d-band*.79));
        col=mix(vec3(1.,.32,.064),vec3(1.,.88,.58),crest);
        alpha=power*(.73*crest+.38*haze+.29*wake)*edge*(.77+whorl);
      }
    #else
      if(kind<.5){
        float cover=1.-d+whorl*.61;
        float heat=1.13-1.43*time+whorl*.88-.34*d;
        float flame=smoothstep(.16,.49,heat);
        float soot=clamp(.48+.28*p.y+.87*whorl+.16*f.y,.0,1.);
        col=mix(vec3(.019,.017,.016),vec3(.23,.206,.193),soot*soot);
        col=mix(col,vec3(.55,.039,.002),smoothstep(.05,.29,heat));
        col=mix(col,vec3(1.,.27,.01),flame);
        col=mix(col,vec3(1.,.79,.17),smoothstep(.51,.79,heat));
        col=mix(col,vec3(1.,.988,.79),smoothstep(.78,.99,heat));
        alpha=power*edge*smoothstep(.02,.48,cover);
      }else if(kind<1.5){
        float density=1.-d+whorl*.73;
        col=mix(vec3(.095,.069,.046),vec3(.56,.49,.4),clamp(.54+whorl+p.y*.16,.0,1.));
        col+=vec3(.49,.17,.023)*max(0.,1.-time*3.);
        alpha=power*edge*smoothstep(.01,.8,density);
      }else{
        float spokes=sin(43.*atan(p.y,p.x)+n.x*6.)*.036+whorl*.24;
        col=mix(vec3(.015,.011,.007),vec3(.125,.078,.041),f.y+.5);
        col+=vec3(1.,.069,.006)*smoothstep(.26,.42,f.y)*max(.0,1.-time*.81);
        alpha=power*edge*(1.-smoothstep(.23,.83,d+spokes));
      }
    #endif
    gl_FragColor=vec4(col,clamp(alpha,0.,1.));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

// One dynamic draw for all translucent billows, another for light fronts.
function sheets(scene,capacity,texture,hot){
  const plane=new T.PlaneGeometry(),geo=new T.InstancedBufferGeometry()
  geo.setIndex(plane.index);geo.setAttribute('position',plane.attributes.position)
  const buffers=['centerSize','motion','looks'].map(name=>{
    const a=new T.InstancedBufferAttribute(new Float32Array(capacity*4),4)
    geo.setAttribute(name,a.setUsage(T.DynamicDrawUsage))
    return a
  })
  const material=new T.ShaderMaterial({
    uniforms:{flow:{value:texture}},defines:hot?{HOT:1}:{},
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    blending:hot?T.AdditiveBlending:T.NormalBlending,
    vertexShader:sheetVertex,fragmentShader:sheetFragment
  })
  const mesh=new T.Mesh(geo,material)
  mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=hot?4:2
  scene.add(mesh)
  let count=0
  return {
    put(x,y,z,size,ratio,angle,ground,kind,age,alpha,seed){
      if(count>=capacity||alpha<.004)return
      buffers[0].setXYZW(count,x,y,z,size)
      buffers[1].setXYZW(count,angle,ratio,ground?1:0,0)
      buffers[2].setXYZW(count,kind,age,alpha,seed)
      count++
    },
    flush(){
      geo.instanceCount=count
      mesh.visible=count>0
      if(count)for(const b of buffers)b.needsUpdate=true
      count=0
    },
    dispose(){mesh.removeFromParent();geo.dispose();material.dispose()}
  }
}

const clamp01=x=>Math.max(0,Math.min(1,x))
const between=(a,b)=>a+rand()*(b-a)
const tau=2*Math.PI
function fragments(scene,capacity,glow){
  const geometry=glow?new T.CylinderGeometry(.18,1,1,5,1,true):new T.IcosahedronGeometry(1)
  const material=glow?new T.MeshBasicMaterial({blending:T.AdditiveBlending,transparent:true,depthWrite:false}):
    new T.MeshLambertMaterial({flatShading:true})
  const mesh=new T.InstancedMesh(geometry,material,capacity)
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=glow?5:0
  scene.add(mesh)
  const dummy=new T.Object3D(),color=new T.Color(),heading=v()
  let count=0
  return {
    put(p,t){
      if(count===capacity)return
      const tail=clamp01((1-t)*3.6)
      dummy.position.copy(p.pos)
      if(glow){
        const speed=p.vel.length()
        heading.copy(p.vel).multiplyScalar(1/Math.max(.0001,speed))
        dummy.quaternion.setFromUnitVectors(up,heading)
        const w=p.width*tail
        dummy.scale.set(w,.043+speed*p.trail*tail,w)
        color.setRGB(1,.081+(1-t)*.66,.005+(1-t)**4*.46).multiplyScalar(tail)
      }else{
        const w=p.width*tail
        dummy.scale.set(w*.72,w*1.34,w*.46)
        dummy.rotation.set(p.spin,p.spin*.77,p.spin*.46)
        const heat=(1-t)**6
        color.setRGB(.048+heat*.69,.038+.085*heat,.025)
      }
      dummy.updateMatrix()
      mesh.setMatrixAt(count,dummy.matrix);mesh.setColorAt(count,color);count++
    },
    flush(){
      mesh.count=count;mesh.visible=count>0
      if(count){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true}
      count=0
    },
    dispose(){mesh.removeFromParent();mesh.dispose();geometry.dispose();material.dispose()}
  }
}

class BlastField {
  constructor(scene){
    this.small=(globalThis.navigator?.maxTouchPoints||0)>0
    this.cap=this.small?3:5
    this.live=[]
    this.flow=turbulence()
    this.haze=sheets(scene,this.cap*42,this.flow,false)
    this.glow=sheets(scene,this.cap*8,this.flow,true)
    this.hot=fragments(scene,this.cap*64,true)
    this.rock=fragments(scene,this.cap*18,false)
  }
  spawn(origin,dist){
    if(this.live.length>=this.cap)this.live.shift()
    const light=this.small||dist>30||dist<3||this.live.length>=2
    const b={p:origin.clone(),age:0,seed:rand(),floor:origin.y<.9,puffs:[],bits:[]}
    const puff=(a,h,r,rise,w,life,delay,dust=false)=>{
      b.puffs.push({x:Math.cos(a)*r,z:Math.sin(a)*r,h,rise,w,life,delay,dust,
        seed:rand(),spin:between(-1.12,1.12)})
    }
    // Fire rolls outward, then lifts. Short-lived peripheral jets trace
    // separate plumes instead of expanding as a single spherical shell.
    const lobes=light?6:10,jets=light?3:5
    for(let j=0;j<lobes;j++){
      const a=tau*(j+rand()*.55)/lobes
      puff(a,between(.06,.36),between(1.3,2.52),between(1.3,3.3),
        between(2.6,3.97),between(1.65,2.95),rand()*.092)
    }
    puff(0,.41,.05,3.97,4.72,2.63,0)
    puff(2.25,.31,.68,3.27,3.32,2.31,.1)
    for(let j=0;j<jets;j++){
      const angle=tau*(j+rand()*.8)/jets,r=between(1.3,3.8),rise=between(1.9,4.68)
      for(let k=0;k<(light?2:3);k++){
        const t=.58+.21*k
        puff(angle,.12,r*t,rise*t,2-k*.31,1.27-.13*k,.032*k)
      }
    }
    if(b.floor){
      for(let j=0;j<(light?6:10);j++)puff(tau*(j+rand()*.48)/(light?6:10),
        -.24,between(3.5,5.13),between(.21,.73),between(2.58,4.7),between(1.1,1.84),.035,true)
    }
    const sparks=light?31:62,stones=light?9:17
    for(let i=0;i<sparks+stones;i++){
      const hot=i<sparks,a=tau*rand(),r=hot?between(3,16):between(2.7,8.8)
      const up=hot?between(1.3,16):between(2.3,10.4)
      b.bits.push({hot,pos:origin.clone(),vel:v(Math.cos(a)*r,up,Math.sin(a)*r),
        width:hot?between(.012,.033):between(.043,.146),
        life:hot?between(.48,1.38):between(1.14,2.08),spin:rand()*tau,
        trail:between(.014,.061),tumble:between(-19,19),bounces:0})
    }
    this.live.push(b)
  }
  update(dt){
    for(let i=this.live.length-1;i>=0;i--){
      const b=this.live[i],t=b.age+=dt,p=b.p
      if(t>5.1){this.live.splice(i,1);continue}
      if(b.floor)this.haze.put(p.x,.018,p.z,5.2,1,b.seed*tau,true,2,t,
        .78*clamp01((5.1-t)/2.4),b.seed)
      if(t>.02&&t<.56)this.glow.put(p.x,b.floor ? .071:p.y,p.z,1+15.5*(1-Math.exp(-t*4.8)),
        1,0,true,1,t,(1-t/.56)**1.35,b.seed)
      if(t<.71){
        this.glow.put(p.x,p.y+t,p.z,6.8+6*t,1,0,false,0,t,1.34*Math.exp(-t*5.15),b.seed)
        this.glow.put(p.x,p.y,p.z,9.1+t*7,.088,.015,false,0,t,1.11*Math.exp(-t*9),b.seed)
      }
      if(t<3.2)for(const f of b.puffs){
        const age=t-f.delay,u=age/f.life
        if(u<0||u>=1)continue
        const burst=1-Math.exp(-age*(f.dust?5.5:4.9))
        const x=p.x+f.x*burst+.63*age*age*.25
        const y=p.y+f.h+f.rise*(.7*burst+.3*u)+(!f.dust ? .29*age:0)
        const z=p.z+f.z*burst
        const size=f.w*(.21+.66*burst+.46*u)
        const alpha=clamp01(age*31)*clamp01((1-u)*1.45)*(f.dust ? .62:.93)
        const heat=age*(f.life<1.36?1.48:1.04)+.07*f.seed
        this.haze.put(x,y,z,size,f.dust ? .36:1.04,f.dust ? .13*f.spin:f.seed*tau+age*f.spin,
          false,f.dust?1:0,heat,alpha,f.seed)
      }
      if(t<2.1)for(const s of b.bits){
        const u=t/s.life
        if(u>=1||s.bounces>2)continue
        const drag=s.hot?1.52:.52
        const damping=Math.exp(-drag*dt),step=(1-damping)/drag
        s.pos.addScaledVector(s.vel,step)
        s.pos.y-=dt*dt*7.7
        s.vel.multiplyScalar(damping)
        s.vel.y-=step*15.4
        if(s.pos.y<s.width){
          s.pos.y=s.width
          s.vel.y*=-.36;s.vel.x*=.73;s.vel.z*=.73
          s.tumble*=-.56;s.bounces++
        }
        s.spin+=dt*s.tumble
        const batch=s.hot?this.hot:this.rock
        batch.put(s,u)
      }
      if(t>=2.1)b.bits.length=0
      if(t>=3.2)b.puffs.length=0
    }
    this.haze.flush();this.glow.flush();this.hot.flush();this.rock.flush()
  }
  dispose(){
    this.live.length=0
    this.haze.dispose();this.glow.dispose();this.hot.dispose();this.rock.dispose()
    this.flow.dispose()
  }
}

export class Effects{
  constructor(scene){
    textures??=[0,1,2].map(cloudMap)
    activeEffects++
    this.scene=scene;this.particles=[];this.grenades=new Map();this.waves=[]
    this.blasts=new BlastField(scene)
    this.flash=new T.PointLight(0xff7822,0,15)
    this.shake=0;this.scene.add(this.flash)
  }
  plume(at,tex,width,life,velocity=v(),strength=1){
    const mat=new T.SpriteMaterial({map:textures[tex],transparent:true,depthWrite:false,blending:tex===0?T.AdditiveBlending:T.NormalBlending,rotation:rand()*6})
    const obj=new T.Sprite(mat)
    obj.position.copy(at);obj.scale.setScalar(width*.5)
    this.scene.add(obj)
    this.particles.push({obj,life,age:0,velocity,width,strength,tex})
    return obj
  }
  line(a,b,color,r,life,velocity=null){
    const obj=new T.Mesh(tube,new T.MeshBasicMaterial({color,transparent:true,depthWrite:false}))
    obj.position.copy(a).lerp(b,.5)
    obj.scale.set(r,a.distanceTo(b),r)
    obj.quaternion.setFromUnitVectors(up,b.clone().sub(a).normalize())
    this.scene.add(obj)
    this.particles.push({obj,life,age:0,velocity,strength:1})
  }
  sparks(at,count,s){
    for(let j=0;j<count;j++){
      const vel=v(rand()-.5,rand()-.15,rand()-.5).normalize().multiplyScalar((.35+rand())*s)
      this.line(at,at.clone().addScaledVector(vel,.042),j%2?0xffac34:0xffefb0,.008+rand()*.013,.18+rand()*.45,vel)
    }
  }
  trigger(e,me,cam){
    const pos=v(e.x,e.y,e.z),delta=pos.clone().sub(cam.position)
    const dist=delta.length(),pan=delta.applyQuaternion(cam.quaternion.clone().invert()).normalize().x
    const gain=e.id===me.id?1:Math.min(.65,3.5/(3.5+dist))
    if(e.type==='skill'&&ROLES[e.role]){
      const role=e.role
      audio.skill(role,gain,e.id===me.id?0:pan)
      const obj=wave(role)
      const height=[2.12,1.28,1.35,1.58][role]
      obj.position.copy(pos);obj.position.y+=.04+height*.5
      obj.scale.set(.2,height,.2)
      this.scene.add(obj)
      this.waves.push({obj,life:[.61,.33,.85,.68][role],age:0,radius:[2.35,1.68,10,10][role]})
      return
    }
    if(e.type==='slide'){
      if(dist<18)audio.slide(gain,e.id===me.id?0:pan)
      if(e.id!==me.id&&dist<16){
        pos.y+=.11
        this.plume(pos,1,.92,.37,v(0,.31,0),.31)
      }
      return
    }
    if(e.type==='hit'&&e.broken){
      if(e.target===me.id)audio.shatter()
      else if(dist<22){
        for(let j=0;j<7;j++){
          const vel=v(rand()-.5,rand()*.8,rand()-.5).multiplyScalar(3.5)
          this.line(pos,pos.clone().addScaledVector(vel,.05),0x79ddff,.016,.24+rand()*.2,vel)
        }
      }
      return
    }
    if(e.type==='explode'){
      pos.y+=.3
      audio.explosion(Math.min(1,14/(4+dist)),pan)
      this.shake=Math.max(this.shake,Math.min(1,6/(1+dist)))
      this.flash.position.copy(pos);this.flash.position.y+=.84
      this.flash.intensity=182
      this.blasts.spawn(pos,dist)
    }
    if(e.type!=='shot')return
    const own=e.id===me.id
    audio.shot(e.weapon,own?1:Math.min(.52,3.5/(3.5+dist)),own?0:pan)
    const target=v(e.tx,e.ty,e.tz)
    const start=own?cam.localToWorld(v(me.ads?.018:.19,me.ads?-.04:-.15,-1.12)):pos.lerp(target,Math.min(.8,1.02/Math.max(pos.distanceTo(target),.1))).add(v(0,-.16,0))
    if(!own)this.plume(start,0,.94,.095)
    if(!own||!me.ads)this.line(start.clone().lerp(target,.09+rand()*.36),start.clone().lerp(target,.78+rand()*.2),0xffd384,.009,.072)
    if(target.distanceTo(cam.position)>.87){
      this.plume(target,0,.37,.13)
      if(dist<30||own){this.sparks(target,3,2.8);this.plume(target,2,.48,.41,v(0,.35,0),.55)}
    }
  }
  update(dt,state){
    this.blasts.update(dt)
    for(let i=this.waves.length-1;i>=0;i--){
      const pulse=this.waves[i],obj=pulse.obj
      const age=(pulse.age+=dt)/pulse.life
      if(age>=1){
        obj.removeFromParent();obj.material.dispose();this.waves.splice(i,1);continue
      }
      obj.scale.x=obj.scale.z=.27+(pulse.radius-.27)*(1-(1-age)**2)
      obj.material.uniforms.phase.value=age
    }
    this.shake*=Math.exp(-dt*5.7);this.flash.intensity*=Math.exp(-dt*7.9)
    for(let j=this.particles.length-1;j>=0;j--){
      const p=this.particles[j],{obj,velocity,width}=p
      p.age+=dt
      const t=p.age/p.life
      if(t>1){obj.removeFromParent();obj.material.dispose();this.particles.splice(j,1);continue}
      if(velocity)obj.position.addScaledVector(velocity,dt)
      if(width){
        obj.scale.setScalar(width*(.42+.95*Math.sqrt(t)))
        obj.material.rotation+=dt*.45
        velocity.multiplyScalar(Math.exp(-dt*1.15))
      }else if(velocity)velocity.y-=13*dt
      obj.material.opacity=(1-t)*p.strength*(p.tex===2?Math.min(1,3*t):1)
    }
    for(const g of state.grenades){
      let obj=this.grenades.get(g.id)
      if(!obj){
        obj=new T.Mesh(sphere,orange)
        const halo=new T.Sprite(new T.SpriteMaterial({map:textures[0],color:0xff3811,depthWrite:false,blending:T.AdditiveBlending}))
        obj.add(halo);this.scene.add(obj);this.grenades.set(g.id,obj)
      }
      obj.position.set(g.x,g.y,g.z)
      obj.children[0].scale.setScalar(.95+.38*Math.sin(state.time*29))
    }
    for(const [id,obj] of this.grenades)if(!state.grenades.some(g=>g.id===id)){
      obj.removeFromParent();obj.children[0].material.dispose();this.grenades.delete(id)
    }
  }
  dispose(){
    if(this.closed)return
    this.closed=true
    this.update(20,{grenades:[]})
    this.flash.removeFromParent()
    this.blasts.dispose()
    if(--activeEffects===0){
      for(const texture of textures)texture.dispose()
      sphere.dispose();orange.dispose();tube.dispose();waveGeo.dispose()
    }
  }
}
