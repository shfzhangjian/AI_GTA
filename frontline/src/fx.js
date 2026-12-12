import * as T from 'three'
import { V, clamp, rand, rng } from './math.js'

const TAU = Math.PI * 2
const forward = V(0,0,1)
const matrix = new T.Matrix4(), orientation = new T.Quaternion(), rot = new T.Quaternion()
const scale = V(), scratch = V(), direction = V(), axis = V(), normal = V()
const MIST = 0, FIRE = 1, HALO = 2, STREAK = 3, WAVE = 4, FLAME = 5
const ringQ = new T.Quaternion().setFromAxisAngle(V(1,0,0),-Math.PI/2)
let turbulence

// Periodic fractal noise, generated once per session. Two independent channels
// give each expanding billow an animated internal flow and a broken silhouette.
function makeNoise() {
  if(turbulence) return turbulence
  const n=256, data=new Uint8Array(n*n*4), random=rng(3992)
  function field() {
    const sum=new Float32Array(n*n)
    for(let k=4; k<=128; k*=2) {
      const samples=Float32Array.from({length:k*k},()=>random()-.5)
      const amp=Math.pow(4/k,.74)
      for(let y=0;y<n;y++) {
        const yy=y*k/n, a=Math.floor(yy), b=(a+1)%k
        let v=yy-a
        v=v*v*(3-2*v)
        for(let x=0;x<n;x++) {
          const xx=x*k/n,c=Math.floor(xx),d=(c+1)%k
          let u=xx-c
          u=u*u*(3-2*u)
          sum[y*n+x]+=amp*((samples[a*k+c]*(1-u)+samples[a*k+d]*u)*(1-v)+(samples[b*k+c]*(1-u)+samples[b*k+d]*u)*v)
        }
      }
    }
    return sum
  }
  const a=field(),b=field()
  for(let i=0;i<a.length;i++) {
    data[4*i]=255*clamp(.5+a[i]*.76)
    data[4*i+1]=255*clamp(.5+b[i]*.76)
    data[4*i+2]=255*clamp(.5+(a[i]-a[(i+2*n+2)%a.length])*3.8)
    data[4*i+3]=255
  }
  turbulence=new T.DataTexture(data,n,n)
  turbulence.wrapS=turbulence.wrapT=T.RepeatWrapping
  turbulence.magFilter=T.LinearFilter
  turbulence.minFilter=T.LinearMipmapLinearFilter
  turbulence.generateMipmaps=true
  turbulence.needsUpdate=true
  return turbulence
}

const vert = `
  attribute vec4 tint;
  attribute vec3 state;
  varying vec4 shade;
  varying vec3 mode;
  varying vec2 st;
  #include <fog_pars_vertex>
  void main() {
    shade=tint; mode=state; st=uv;
    vec4 mvPosition=modelViewMatrix*instanceMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
  }`
const frag = `
  uniform sampler2D field;
  varying vec4 shade;
  varying vec3 mode;
  varying vec2 st;
  #include <fog_pars_fragment>
  void main() {
    vec2 p=st*2.-1.;
    float rr=dot(p,p);
    vec4 value=shade;
    float age=mode.y;
    vec2 offset=vec2(mode.z,mode.z*.373);
    if(mode.x<1.5 || mode.x>4.5) {
      if(rr>1.) discard;
      if(mode.x>4.5) {
        // Taper and bend the top while keeping the source of the flame anchored.
        p.x=(p.x+.14*sin(age*7.+mode.z+p.y*5.)*st.y)*(.92+.5*st.y);
        rr=dot(p,p);
      }
      vec2 uv=p*.28+offset-vec2(.022,mode.x>4.5?.45:.22)*age;
      vec3 tex=texture2D(field,uv).rgb;
      vec2 detail=texture2D(field,uv*2.43+vec2(.09,-.14)*age+tex.rg*.12).rg;
      float n=tex.r*.55+tex.g*.19+detail.r*.18+detail.g*.08;
      float d=.52-rr+1.54*(n-.5);
      float edge=1.-smoothstep(.65,1.,rr);
      if(mode.x<.5) {
        value.a*=edge*smoothstep(-.24,.46,d);
        float relief=.55+tex.b*.5+detail.g*.34+.21*p.y-.43*d;
        value.rgb*=max(.31,relief);
      } else {
        float heat=clamp(d*1.52+.11-age*.20,0.,1.);
        value.a*=edge*smoothstep(-.27,.27,d);
        vec3 radiance=mix(vec3(.71,.032,.003), vec3(5.,.38,.012), smoothstep(.02,.55,heat));
        radiance=mix(radiance,vec3(9.,3.5,.36),pow(heat,3.));
        value.rgb*=radiance;
      }
    } else if(mode.x<2.5) {
      float r=sqrt(rr);
      value.a*=max(0.,1.-r)*exp(-r*3.45);
    } else if(mode.x<3.5) {
      value.a*=pow(1.-abs(p.y),3.)*smoothstep(0.,.21,st.x)*(1.-smoothstep(.84,1.,st.x));
    } else {
      float r=sqrt(rr);
      float noise=texture2D(field,p*.5+offset).r;
      value.a*=max(0.,1.-abs(r-.8+noise*.08)*4.7)*(.34+noise);
    }
    if(value.a<.003) discard;
    gl_FragColor=value;
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
  }`

class Batch {
  constructor(scene,n,additive) {
    const geom=new T.PlaneGeometry()
    this.tint=new T.InstancedBufferAttribute(new Float32Array(n*4),4)
    this.state=new T.InstancedBufferAttribute(new Float32Array(n*3),3)
    geom.setAttribute('tint',this.tint)
    geom.setAttribute('state',this.state)
    const mat=new T.ShaderMaterial({
      vertexShader:vert,fragmentShader:frag,
      uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),field:{value:makeNoise()}},
      transparent:true,depthWrite:false,fog:true,side:T.DoubleSide,forceSinglePass:true,
      blending:additive?T.AdditiveBlending:T.NormalBlending
    })
    const m=this.mesh=new T.InstancedMesh(geom,mat,n)
    m.frustumCulled=false
    m.renderOrder=additive?16:15
    m.count=0
    m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    this.capacity=n
    scene.add(m)
  }
  emit(p,q,w,h,type,t,seed,r,g,b,a) {
    if(a<=.002||this.mesh.count>=this.capacity) return
    const i=this.mesh.count++
    this.mesh.setMatrixAt(i,matrix.compose(p,q,scale.set(w,h,1)))
    this.tint.setXYZW(i,r,g,b,a)
    this.state.setXYZ(i,type,t,seed)
  }
  flush(){
    this.mesh.instanceMatrix.needsUpdate=this.state.needsUpdate=this.tint.needsUpdate=true
  }
}
function push(pool,particle,limit) {
  if(pool.length>=limit) pool.shift()
  pool.push(particle)
}

export class FX {
  constructor(scene) {
    this.air=new Batch(scene,720,false)
    this.glows=new Batch(scene,620,true)
    this.sites=[]
    this.plumes=[]
    this.bolts=[]
    this.bits=[]
    this.time=0
    const debris=new T.DodecahedronGeometry(.58,0)
    const rubble=this.rubble=new T.InstancedMesh(debris,new T.MeshStandardMaterial({roughness:.96,flatShading:true}),180)
    rubble.frustumCulled=false
    rubble.receiveShadow=true
    rubble.count=0
    scene.add(rubble)
    this.lights=[0,1].map(()=>{
      const light=new T.PointLight(0xff8a2b,0,10,2)
      scene.add(light)
      return {light,power:0,remain:0,life:0}
    })
  }
  _light(pos,power,life,radius) {
    const slot=this.lights.reduce((a,b)=>a.power*a.remain<b.power*b.remain?a:b)
    if(slot.remain>0 && slot.light.intensity>power) return
    slot.power=slot.light.intensity=power
    slot.remain=slot.life=life
    slot.light.position.copy(pos)
    slot.light.position.y+=.4
    slot.light.distance=radius
  }
  _cloud(pos,velocity,dia,life,type,col,alpha=1,drag=1.15) {
    push(this.plumes,{p:pos.clone(),v:velocity,dia,life,type,col,alpha,drag,age:0,seed:rand(0,12),spin:rand(-1,1)},330)
  }
  _spark(pos,v,life,width) {
    push(this.bolts,{p:pos.clone(),v,life,width,age:0},500)
  }
  tracer(start,end,team,heavy=false) {
    const length=start.distanceTo(end)
    if(length<.05) return
    const v=end.clone().sub(start).normalize()
    const life=clamp(length/(heavy?128:340),.045,.36)
    push(this.bolts,{p:start.clone(),v,length,life,age:0,team,heavy},500)
  }
  flash(pos,size=1) {
    this._cloud(pos,V(),size*.61,.073,FIRE,[2.9,2.4,1.9],1)
    this._cloud(pos,V(),size*2.22,.085,HALO,[3.8,.63,.057],.86)
    this._cloud(pos,V(.41,.76,0),size*.81,.54,MIST,[.43,.40,.34],.29)
    this._light(pos,8*size*size,.095,3.7*size)
  }
  impact(pos) {
    for(let j=0;j<6;j++)this._spark(pos,V(rand(-6,6),rand(1,6),rand(-6,6)),rand(.09,.37),.019)
    this._cloud(pos,V(),.72,.11,HALO,[5.5,1.86,.31])
    this._cloud(pos,V(rand(-1,1),1.36,rand(-1,1)),.98,.66,MIST,[.41,.36,.29],.62)
  }
  _rubble(pos,size,count) {
    for(let i=0;i<count;i++){
      const s=rand(.056,.26)*size,a=rand(0,TAU),v=rand(1,9)*Math.sqrt(size)
      const p=pos.clone().add(V(rand(-.28,.28),rand(0,.5),rand(-.28,.28)).multiplyScalar(size))
      const col=new T.Color(0xaa967d).multiplyScalar(rand(.22,1.1))
      push(this.bits,{p,s,col,v:V(Math.cos(a)*v,rand(2,10)*Math.sqrt(size),Math.sin(a)*v),age:0,life:rand(2,5),axis:V(rand(-1,1),.76,rand(-1,1)).normalize(),angle:a,spin:rand(-12,12)},180)
    }
  }
  shatter(pos,size=1) {
    this._rubble(pos,size,31)
    for(let i=0;i<13;i++) {
      const a=TAU*i/13,v=rand(1,5)*size
      this._cloud(pos,V(Math.cos(a)*v,rand(-2,3)*size,Math.sin(a)*v),rand(1.7,4.7)*size,rand(1.13,3.2),MIST,[.39,.332,.265],.84)
    }
  }
  blast(pos,size=1) {
    this._rubble(pos,size,19)
    const p=pos.clone()
    p.y+=.35*size
    this._light(p,520*size*size,.54,14*size)
    this._cloud(p,V(0,1.6,0),size*13,.32,HALO,[5.,1.02,.094],.78)
    this._cloud(p,V(0,3,0),size*5.4,.53,FIRE,[1.6,1.15,.69])
    this._cloud(p,V(),size*18,.63,WAVE,[.63,.55,.43],.74)
    for(let i=0;i<18;i++) {
      const a=rand(0,TAU), speed=rand(2,9.4)*size
      const velocity=V(Math.cos(a)*speed,rand(1.8,11)*size,Math.sin(a)*speed)
      this._cloud(p,velocity,rand(1.88,4.54)*size,rand(.39,.96),FIRE,[1.25,1.19,.96],.97,3.6)
      this._cloud(p,velocity.clone().multiplyScalar(.73),rand(3.5,6.2)*size,rand(1.58,2.95),MIST,[.078,.072,.065],.73,1.93)
      this._cloud(pos,V(Math.cos(a)*10,rand(.1,1.7),Math.sin(a)*10).multiplyScalar(size),rand(2.4,4.42)*size,rand(.88,1.85),MIST,[.324,.27,.214],.56,2.45)
    }
    for(let i=0;i<76;i++) {
      const a=rand(0,TAU),v=rand(3,19)*Math.sqrt(size)
      this._spark(p,V(v*Math.cos(a),rand(1,18)*Math.sqrt(size),v*Math.sin(a)),rand(.23,.95),rand(.02,.057))
    }
  }
  fire(pos,size=1) {
    const site={p:pos.clone(),size,seed:rand(0,100),clouds:[]}
    for(let i=0;i<60;i++){
      const type=i<30?MIST:i<48?FLAME:STREAK
      site.clouds.push({type,seed:rand(0,13),phase:i<30?i/30:i<48?(i-30)/18:(i-48)/12,dx:rand(-1,1),dz:rand(-1,1),speed:rand(.8,1.17),w:rand(.81,1.24)})
    }
    push(this.sites,site,6)
  }
  _furnace(site,cam) {
    const {p,size:s,seed}=site,clock=this.time+seed
    for(const c of site.clouds){
      const {type,dx,dz,w}=c
      const t=(clock/(type===MIST?6.8:type===FLAME?.66:1.82)+c.phase)%1
      const q=orientation.copy(cam.quaternion)
      if(type===MIST) {
        const rad=s*(2.52+t*6.8)*w
        scratch.set(dx*(.69+1.11*t)+8*t*t+Math.sin(t*13+clock*.79)*.48,1.02+t*15,dz*(.62+t)-2.15*t*t).multiplyScalar(s).add(p)
        const light=.026+.065*t+.009*dx
        const fade=clamp(t*13)*clamp((1-t)*3.2)
        q.multiply(rot.setFromAxisAngle(forward,c.seed+t*dx*1.9))
        this.air.emit(scratch,q,rad,rad,type,t,c.seed,light,light*.94,light*.9,.93*fade)
      } else if(type===FLAME) {
        scratch.set(.67*dx+.31*t*t+.08*Math.sin(13*t+c.seed),.08+t*c.speed*1.78,.65*dz).multiplyScalar(s).add(p)
        const width=s*w*(1.56-t*1.02)
        q.multiply(rot.setFromAxisAngle(forward,-.17+Math.sin(c.seed+7*t)*.24))
        this.air.emit(scratch,q,width,width*1.69,type,t,c.seed,1.08-.88*t,.67-.56*t,.46-.39*t,clamp((1-t)*2.12)*clamp(t*17))
      } else {
        scratch.set(.7*dx+2.4*t*t+.33*Math.sin(t*13+c.seed),.34+t*w*5.3,.7*dz-t*.64).multiplyScalar(s).add(p)
        this.glows.emit(scratch,q,.042*s,.118*s,STREAK,t,c.seed,5,1.24,.06,1-t)
      }
    }
    scratch.copy(p);scratch.y+=.83*s
    this.glows.emit(scratch,cam.quaternion,4.71*s,4.65*s,HALO,0,0,2.6,.26,.015,.39+.09*Math.sin(clock*31.1))
    if(p.y<.64*s) {
      scratch.y=.087
      this.glows.emit(scratch,ringQ,6*s,6*s,HALO,0,0,3.4,.16,.008,.68)
    }
  }
  update(dt,camera) {
    this.time+=dt
    this.air.mesh.count=this.glows.mesh.count=0
    const origin=camera.position
    for(const s of this.sites) s.depth=s.p.distanceToSquared(origin)
    this.sites.sort((a,b)=>b.depth-a.depth)
    for(const s of this.sites) this._furnace(s,camera)
    let nearest=this.sites.length
    for(const slot of this.lights) {
      slot.remain=Math.max(0,slot.remain-dt)
      slot.light.intensity=slot.power*(slot.remain/(slot.life||1))**2
      if(!slot.remain && nearest>0) {
        const s=this.sites[--nearest]
        slot.light.position.copy(s.p)
        slot.light.position.y+=.86*s.size
        slot.light.intensity=(8+1.7*Math.sin(this.time*17+s.seed))*s.size*s.size
        slot.light.distance=s.size*6.7
      }
    }
    for(let i=this.plumes.length-1;i>=0;i--) {
      const o=this.plumes[i]
      if(o.age>=o.life) {this.plumes.splice(i,1);continue}
      const t=clamp((o.age+.4*dt)/o.life)
      o.age+=dt
      o.p.addScaledVector(o.v,dt)
      o.v.multiplyScalar(Math.exp(-dt*o.drag))
      const q=orientation.copy(camera.quaternion).multiply(rot.setFromAxisAngle(forward,o.seed+t*o.spin))
      let d=o.dia, a=o.alpha*(1-t), h=1
      if(o.type===MIST) {
        o.p.y=Math.max(.05,o.p.y)
        o.v.y+=.43*dt
        o.v.x+=.4*dt
        a*=clamp(t*12)
        d*=.22+Math.sqrt(t)*.98
      } else if(o.type===FIRE) {
        d*=.5+.62*Math.sin(t*Math.PI*.87)
        h=1.13
        a=o.alpha*clamp((1-t)*2.3)
      } else if(o.type===WAVE) {
        q.copy(ringQ)
        d*=Math.sqrt(t)
      }
      const b=o.type===HALO?this.glows:this.air
      const warmth=o.type===FIRE?1-.85*t:1
      b.emit(o.p,q,d,d*h,o.type,t,o.seed,o.col[0],o.col[1]*warmth,o.col[2]*warmth,a)
    }
    for(let i=this.bolts.length-1;i>=0;i--){
      const o=this.bolts[i], t=o.age/o.life
      if(t>=1){this.bolts.splice(i,1);continue}
      o.age+=dt
      let l,w,a=1-t*.51
      if(o.length) {
        const head=o.length*clamp(t+.35)
        const back=Math.max(0,head-Math.min(o.heavy?8:5,o.length*.36))
        l=head-back
        w=o.heavy?.156:.057
        scratch.copy(o.p).addScaledVector(o.v,(back+head)*.5)
        direction.copy(o.v)
      } else {
        o.p.addScaledVector(o.v,dt)
        o.v.multiplyScalar(Math.exp(-1.5*dt))
        o.v.y-=12*dt
        if(o.p.y<0) {o.age=o.life;continue}
        l=.065+.026*o.v.length()
        w=o.width
        scratch.copy(o.p)
        direction.copy(o.v).normalize()
        a=1-t
      }
      normal.subVectors(origin,scratch)
      w+=Math.min(.083,normal.length()*.0018)
      axis.crossVectors(normal,direction).normalize()
      normal.crossVectors(direction,axis)
      orientation.setFromRotationMatrix(matrix.makeBasis(direction,axis,normal))
      this.glows.emit(scratch,orientation,l,w,STREAK,t,0,6.2,o.team==='red'?.82:2.16,.23,a)
      if(o.length)this.glows.emit(scratch,orientation,l,w*3.3,STREAK,t,0,2.5,.21,.018,a*.35)
    }
    this.air.flush()
    this.glows.flush()
    this.rubble.count=0
    for(let i=this.bits.length-1;i>=0;i--) {
      const o=this.bits[i]
      o.age+=dt
      if(o.age>o.life){this.bits.splice(i,1);continue}
      o.v.y-=16.7*dt
      o.p.addScaledVector(o.v,dt)
      if(o.p.y<o.s*.29) {
        o.p.y=o.s*.29
        o.v.y=Math.abs(o.v.y)*.24
        o.v.x*=.66;o.v.z*=.66;o.spin*=.55
      }
      o.angle+=dt*o.spin
      const s=o.s*clamp((o.life-o.age)*3.5), idx=this.rubble.count++
      this.rubble.setMatrixAt(idx,matrix.compose(o.p,orientation.setFromAxisAngle(o.axis,o.angle),scale.set(s,.54*s,.9*s)))
      this.rubble.setColorAt(idx,o.col)
    }
    this.rubble.instanceMatrix.needsUpdate=true
    if(this.rubble.instanceColor)this.rubble.instanceColor.needsUpdate=true
  }
}
