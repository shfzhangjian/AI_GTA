import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {pose,rigFrom} from './dance.js'

import {Athlete} from './athlete.js'
import {streetPose,groundStreetPose} from './breaking.js'
import {Raceway,makeRivals} from './track.js'
import {isRoad,clamp} from './course.js'
import {Ensemble} from './ensemble.js'
import {loadCrew,dress} from './crew.js'

const TAU=2*Math.PI
const ringColor=new T.Color('#ff7739')
const point=new T.Vector3()
const floorShader = `
varying vec3 wp;
uniform float beat, surge;
uniform vec3 accent,tint;
float line(float v, float w) { float d = max(.0003, .65*fwidth(v)); return 1.-smoothstep(w-d,w+d,abs(v)); }
float ring(float r, float x, float w) {return line(r-x,w);}
float band(float v,float n) {return abs(fract(v*n-.5)-.5);}
void main(){
  vec2 g=wp.xz;
  float r=length(g),a=atan(g.x,g.y)/6.283185;
  float pulse = .5+.5*cos(beat*6.283185);
  float noise=fract(sin(dot(floor(g*380.),vec2(17.77,87.15)))*47474.0);
  vec3 ink=vec3(.018,.035,.101);
  vec3 cobalt=vec3(.128,.33,.7),cyan=vec3(.188,.69,1.);
  vec3 hot=mix(tint,accent,surge);
  vec3 c=ink;
  if(wp.y>-.02){
    c+=vec3(.054,.075,.125)+vec3(.012,.016,.024)*noise;
    c+=vec3(.02,.03,.07)*sin(19.*r);
    c+=cobalt*(.6+.25*noise)*smoothstep(.1,1.9,-g.y+1.);
    c+=vec3(.9,.36,.12)*.24*exp(-abs(g.x)*4.)*(1.+noise*.5);
    c+=cyan*(.07+.15*pulse)*pow(abs(cos(a*12.56637)),10.)*smoothstep(.2,1.1,r);
    c+=hot*(.19+.17*pulse+surge*.24)*exp(-abs(r-1.34)*9.);
    c*=1.-.6*ring(r,1.235,.087);
    c*=1.-.65*ring(r,1.459,.068);
    c*=1.-.58*line(band(a,16.),.006)*smoothstep(.67,.83,r);
    c+=cyan*(.45*ring(r,.82,.004)+.8*ring(r,1.084,.008)+.7*ring(r,1.157,.003));
    c+=vec3(.96,.97,1.)*(.7*ring(r,1.525,.006)+.6*ring(r,1.419,.004));
    c+=hot*(.52*ring(r,1.376,.005)+.74*ring(r,1.200,.008));
    c+=hot*1.75*ring(r,1.335,.027)*smoothstep(.013,.02,band(a,8.));
    c+=vec3(1.,.877,.66)*ring(r,1.334,.009)*smoothstep(.013,.02,band(a,8.));
    c+=vec3(.58,.74,.98)*ring(r,1.245,.021)*step(.37,band(a,144.));
    c+=cyan*ring(r,1.479,.015)*step(.24,band(a,32.));
    c+=cyan*.8*ring(r,.983,.037)*step(.44,band(a,8.));
    c+=hot*surge*ring(r,(1.-surge)*1.6,.029);
    c+=hot*surge*exp(-abs(r-(1.-surge)*1.6)*12.);
  }else{
    vec2 p=vec2(g.x*.5, g.y*.75);
    float radial=length(p);
    float fade=1.-smoothstep(-1.92,2.1,g.y);
    c=vec3(.012,.023,.061)+cobalt*fade*(.22+.12*noise);
    c+=cobalt*line(band(g.y,1.25),.005)*.33;
    c+=cobalt*line(band(g.x*.5,1.),.008)*.28;
    c+=.15*cobalt*exp(-abs(r-1.75)*3.);
    c+=cyan*.3*ring(r,2.12,.011);
    c+=hot*(.16+.32*pulse)*exp(-abs(r-1.55)*3.3);
    c+=hot*.18*exp(-abs(g.x)*1.33)*(noise+.4);
    float dx=abs(g.x)-.92-(g.y+2.)*1.35;
    c+=(hot*line(dx,.042)*1.85+hot*exp(-abs(dx)*12.)*.52+cyan*line(dx-.22,.008))*fade;
    c+=cyan*(line(dx-1.49,.02)+.4*exp(-abs(dx-1.49)*6.))*fade;
    c+=cyan*line(g.y+1.88,.016)*.65;
  }
  gl_FragColor=vec4(c,1.);
}`

function envMap(renderer){
  const room = new T.Scene()
  room.background=new T.Color('#232843')
  for(const [x,y,z,w,h,c,strength] of [
    [-2.6,4.4,3,4,1.5,0xf3f9ff,5],[4,2.3,2,1.35,3,0x74befc,2],
    [-4,.6,1,.5,3,0x52e3ff,2.7],[-4.1,4,-4,4,.35,0xffffff,3],[4,1,-3,3.2,3.2,0xff9134,4],
    [0,1.5,-4,6,2,0x5d96ff,3],[0,-3,1,6,2,0x234dce,1]
  ]){
    const panel=new T.Mesh(new T.PlaneGeometry(w,h), new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(strength)}))
    panel.position.set(x,y,z);panel.lookAt(0,0,0);room.add(panel)
  }
  const pmrem=new T.PMREMGenerator(renderer)
  const texture=pmrem.fromScene(room,.025,.1,20,{size:128}).texture
  room.children.forEach(n=>{n.geometry.dispose();n.material.dispose()}); pmrem.dispose()
  return texture
}
function blob(){
  const img=document.createElement('canvas')
  img.width=img.height=128
  const pen=img.getContext('2d'),f=pen.createRadialGradient(64,64,0,64,64,64)
  f.addColorStop(0,'#ffffff');f.addColorStop(.34,'#ffffffa0'); f.addColorStop(1,'#ffffff00')
  pen.fillStyle=f;pen.fillRect(0,0,128,128)
  return new T.CanvasTexture(img)
}
class Ribbon {
  constructor(scene,bone,span){
    this.bone=bone;this.span=span
    this.pts=[];this.geo=new T.BufferGeometry()
    this.attr=new T.BufferAttribute(new Float32Array(120*3),3)
    this.geo.setAttribute('position',this.attr)
    const indices=[], colors=[]
    for(let i=0;i<60;i++){
      if(i>0)indices.push(i*2-2,i*2-1,i*2,i*2,i*2-1,i*2+1)
      let v=(1-i/60)**2
      colors.push(1.4,1.4,1.4,v,1,1,1,v*.02)
    }
    this.geo.setIndex(indices)
    this.geo.setAttribute('color',new T.Float32BufferAttribute(colors,4))
    this.mat=new T.MeshBasicMaterial({color:0xffffff,vertexColors:true,blending:T.NormalBlending,transparent:true,side:T.DoubleSide,depthWrite:false})
    this.mesh=new T.Mesh(this.geo,this.mat); this.mesh.frustumCulled=false;scene.add(this.mesh)
  }
  update(now,color,force){
    const points=this.pts
    while(points.length&&now-points.at(-1).now>.185)points.pop()
    if(force>0)points.unshift({p:this.bone.getWorldPosition(new T.Vector3()),now})
    this.mesh.visible=points.length>1
    if(!this.mesh.visible)return
    this.mat.color.copy(color);this.mat.opacity=.98*Math.min(1,force*3)
    const curve=new T.CatmullRomCurve3(points.map(a=>a.p))
    for(let i=0;i<60;i++){
      const p=curve.getPoint(i/59), width=(1-i/60)*this.span
      this.attr.setXYZ(i*2,p.x,p.y,p.z)
      this.attr.setXYZ(i*2+1,p.x*.89,p.y-width,p.z*.91)
    }
    this.attr.needsUpdate=true
  }
}

export class Stage {
  constructor(canvas,halo){
    const renderer=this.renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})
    this.halo=halo;this.pen=halo.getContext('2d')
    const scene=this.scene=new T.Scene()
    this.camera=new T.PerspectiveCamera(42,1,.1,40)
    this.camera.position.set(0,1.65,5.8)
    this.camera.lookAt(0,.3,0)
    scene.environment=envMap(renderer);scene.environmentIntensity=.66
    scene.add(new T.HemisphereLight(0xfff5ec,0x7190ee,1.48))
    function sun(color,power,x,y,z){
      const light=new T.DirectionalLight(color,power);light.position.set(x,y,z);scene.add(light);return light
    }
    sun(0xfff1d8,2.33,-2,5,3.4)
    sun(0x59caff,3.2,-5,1.9,-3)
    sun(0xff9b56,3.8,3.6,2.7,-2.6)
    sun(0xadbeff,.62,2,.5,3.24)
    this.pulse=new T.PointLight(0xff8a3a,1.1,4.8)
    this.pulse.position.set(0,1.2,-1.5);scene.add(this.pulse)
    this.uniforms={beat:{value:0},surge:{value:0},accent:{value:new T.Color(0xff752c)},tint:{value:new T.Color(1,.284,.04)}}
    const stageMaterial=new T.ShaderMaterial({uniforms:this.uniforms,
      vertexShader:'varying vec3 wp; void main(){ vec4 v=modelMatrix*vec4(position,1.);wp=v.xyz;gl_Position=projectionMatrix*viewMatrix*v;}',
      fragmentShader:floorShader})
    const rooftop=this.rooftop=new T.Mesh(new T.PlaneGeometry(34,10),stageMaterial)
    rooftop.rotation.x=-Math.PI/2;rooftop.position.set(0,-.167,3.08);scene.add(rooftop)
    this.deck=new T.Group();scene.add(this.deck)
    const deck=new T.Mesh(new T.CircleGeometry(1.54,160),stageMaterial)
    deck.rotation.x=-Math.PI/2;this.deck.add(deck)
    for(const [r,h,y,color] of [[1.54,.035,-.018,0x24344b],[1.535,.018,-.042,0xffaf52],[1.53,.043,-.064,0xff540f],[1.55,.058,-.111,0x0c1122],[1.542,.009,-.144,0x4593ca],[1.5,.023,-.156,0x070e1d]]){
      const m=new T.Mesh(new T.CylinderGeometry(r,r,h,160,1,true),new T.MeshBasicMaterial({color}))
      m.position.y=y;this.deck.add(m)
    }
    const tex=blob()
    const shadow=(size,alpha)=>{
      const m=new T.Mesh(new T.PlaneGeometry(size,size*.69),new T.MeshBasicMaterial({map:tex,color:0x03051a,transparent:true,opacity:alpha,depthWrite:false}))
      m.rotation.x=-Math.PI/2;m.position.y=.006;scene.add(m);return m
    }
    this.shadows=[shadow(.62,.97),shadow(.62,.97),shadow(1.76,.78)]
    this.burstColor=new T.Color();this.burstTime=-10
    this.grains=Array.from({length:116},(_,i)=>({x:Math.random()-.5,y:Math.random(),s:.25+Math.random()*.95,speed:.015+Math.random()*.066,c:i%4===0?'#77eaff':'#ff9546'}))
    this.resize()
    this.ready=this.load()
  }
  async load(){
    const gltf=await new GLTFLoader().loadAsync(window.BS_MODEL || './dancer.glb')
    this.model=gltf.scene;this.scene.add(this.model)
    this.rig=rigFrom(this.model)
    this.model.traverse(o=>{if(o.isMesh&&o.material.name.includes('visor')){o.material.envMapIntensity=2.1;o.material.roughness=.18}})
    this.ribbons=['FootL','HandL','HandR','FootR'].map(k=>new Ribbon(this.scene,this.rig[k],.14))
    this.athlete=new Athlete(this.model.clone())
    this.rivals=makeRivals(this.model)
    await Promise.all([loadCrew(this.model),this.athlete.ready,...this.rivals.map(a=>a.ready)])
    this.roadScene=new Raceway(this,this.athlete,this.rivals)
    this.select('classic')
    pose(this.rig,0)
    await this.renderer.compileAsync(this.scene,this.camera)
  }
  resize(){
    const w=this.w=Math.max(1,innerWidth),h=this.h=Math.max(1,innerHeight)
    this.mobile=matchMedia('(max-aspect-ratio: 1/1)').matches
    this.dpr=Math.min(Math.max(1.4,window.devicePixelRatio||1),1.8,Math.sqrt(3700000/(w*h)))
    this.renderer.setPixelRatio(this.dpr);this.renderer.setSize(w,h,false)
    this.halo.width=Math.ceil(w*this.dpr);this.halo.height=Math.ceil(h*this.dpr)
    this.pen.setTransform(this.dpr,0,0,this.dpr,0,0)
    this.camera.fov=this.mobile?58:44
    this.camera.aspect=w/h
    this.camera.setViewOffset(w,h,0,this.mobile?-.012*h:0,w,h)
    this.camera.updateProjectionMatrix()
  }
  setHeroes(ids){
    this.heroes=ids.slice()
    for(let n=0;n<4;n++)if(!this.heroes.includes(n))this.heroes.push(n)
    dress(this.model,this.heroes[0])
    dress(this.athlete.model,this.heroes[0])
    this.rivals.forEach((r,i)=>{
      const paints=dress(r.model,this.heroes[i+1],true)
      r.paints=[...paints,...r.boardPaints]
    })
    this.ensemble?.reset()
  }
  select(kind){
    this.roadScene?.reset()
    this.ensemble?.reset()
    this.kind=kind
    this.model.visible=!isRoad(kind)
    this.athlete.group.visible=isRoad(kind)
    this.athlete.group.position.set(0,0,0)
    this.athlete.group.rotation.y=Math.PI+(kind==='run'?-.38:.96)
    if(isRoad(kind))this.scene.add(this.athlete.group)
    this.ribbons.forEach(r=>{r.pts.length=0;r.mesh.visible=false})
    this.transition=null;this.burstTime=-10
    this.tint=({classic:'#ff792e',street:'#eb52d2',skate:'#ffb73d',run:'#19dbfc'})[kind]
  }
  burst(lane,color,t){
    this.burstTime=t;this.burstColor.set(color);this.lane=lane
    this.cssColor=color
    this.transition=Object.values(this.rig).map(j=>({j,pos:j.position.clone(),q:j.quaternion.clone()}))
    this.ribbons?.forEach(r=>r.pts.length=0)
  }
  paintHalo(t,beat,impact,spot){
    const {w,h,pen:c}=this,x=spot?.x??w*.5,y=spot?.y??h*(this.mobile?.394:.333),r=spot?.r??h*(this.mobile?.16:.224)
    if(!spot)c.clearRect(0,0,w,h)
    c.save();c.translate(x,y)
    if(!spot?.index)for(const p of this.grains){
      const py=h*(.68-((p.y+p.speed*t)%.64))
      const a=Math.sin(p.y*632+t*2.64)
      c.fillStyle=p.c;c.globalAlpha=(.54+.38*a)*p.s
      const size=h*.0028*p.s
      c.fillRect(w*p.x+w*.5-x+Math.sin(t+p.y*70)*12,py-y,size*.75,size*1.65)
    }
    c.globalAlpha=1
    const bump=(.5+.5*Math.cos(TAU*beat))**2
    const tint=spot?.color??(impact>.2?this.cssColor:this.tint)
    c.scale(r/200,r/200)
    const back=c.createRadialGradient(0,0,50,0,0,237)
    back.addColorStop(0,'#11247c22');back.addColorStop(.75,'#47369721');back.addColorStop(.875,tint+'55');back.addColorStop(1,tint+'00')
    c.fillStyle=back;c.fillRect(-245,-245,490,490)
    c.lineCap='round'
    const arc=(rad,start,end,col,thick)=>{
      c.beginPath();c.arc(0,0,rad,start,end);c.strokeStyle=col;c.lineWidth=thick;c.stroke()
    }
    c.globalCompositeOperation='lighter'
    arc(191,0,TAU,'#9285bd73',.75)
    arc(197,0,TAU,tint+'88',1.3)
    c.shadowBlur=12*this.dpr;c.shadowColor=tint
    for(let k=0;k<3;k++){
      const a=k*TAU/3+.039*beat
      arc(201,a,a+1.86,tint,2.8)
      arc(201,a+1.89,a+2.03,'#ffd481',2.8)
    }
    c.shadowBlur=0
    for(let i=0;i<172;i+=spot?2:1){
      const a=i/172*TAU
      const wave=(Math.sin(9*a+beat*2.1)+Math.sin(a*18-beat*1.3)*.64+Math.cos(31*a+beat*4.6)*.31)*.5+.9
      let amplitude=3+(3.7+wave*14*(.57+.53*Math.cos(a)**4))*(.34+.59*bump+impact*.85)
      if(i%3===0)amplitude*=.59
      c.strokeStyle=i%4===0?'#ffdf9694':tint+'d5'; c.lineWidth=2.4
      const co=Math.cos(a),si=Math.sin(a)
      c.beginPath();c.moveTo(co*207,si*207);c.lineTo(co*(207+amplitude),si*(207+amplitude));c.stroke()
    }
    arc(229,Math.PI-.45+t*.16,Math.PI+.45+t*.16,'#f5f8ff77',.94)
    arc(229,-.4+t*.16,.4+t*.16,'#f5f8ff77',.94)
    if(impact>0)arc(210+(1-impact)*75,0,TAU,tint+Math.round(impact*180).toString(16).padStart(2,'0'),1.6)
    c.restore()
  }
  draw(t,beat,action,period,extras){
    if(extras?.length&&!isRoad(this.kind)){
      this.ensemble??=new Ensemble(this)
      return this.ensemble.render(t,beat,action,period,extras)
    }
    const impact=clamp(1-(t-this.burstTime)*2.65)
    const street=this.kind==='street',athletic=isRoad(this.kind)
    const u=action?clamp(action.age/(action.duration||period)):0
    const shape=Math.sin(Math.PI*u)**2
    const sweep=street&&action?.lane===2?shape:0
    const inverted=street&&action?.lane===3?shape:0
    const leap=athletic&&action?.lane===1?shape:0
    this.camera.fov=(this.mobile?58:44)+(athletic?2:0)+5*inverted-2*sweep+16*leap
    this.camera.lookAt(0,.30-.155*sweep+.79*leap,0)
    this.camera.updateProjectionMatrix()
    this.paintHalo(t,beat,impact)
    const {uniforms,rig}=this
    uniforms.beat.value=beat;uniforms.surge.value=impact;uniforms.accent.value.copy(this.burstColor).convertLinearToSRGB()
    this.pulse.intensity=1.1+.66*Math.cos(TAU*beat)+3.7*impact
    this.pulse.color.copy(ringColor).lerp(this.burstColor,Math.min(1,impact*2.5))
    if(rig){
      if(athletic){
        const dir=action?.lane===0?-1:action?.lane===3?1:0
        this.athlete.update(this.kind,{beat,time:t,speed:8,preview:true,lean:dir*shape,
          jump:action?.lane===1?u:0,duck:action?.lane===2&&this.kind==='run'?shape:0,
          boost:action?.lane===2&&this.kind==='skate'?shape:0})
      }else if(street)streetPose(rig,beat,action,period)
      else pose(rig,beat,action,period)
      // A half-beat pickup can interrupt a spin. Start from the last actual
      // pose and blend into the next move rather than teleporting the limbs.
      if(this.transition){
        const fade=Math.max(0,1-(t-this.burstTime)/.078)**2
        if(fade>0)for(const {j,pos,q} of this.transition){
          j.position.lerp(pos,fade)
          j.quaternion.slerp(q,fade)
        }
        else this.transition=null
      }
      if(street&&this.transition)groundStreetPose(rig)
      const figure=athletic?this.athlete.rig:rig
      if(athletic)this.athlete.group.updateMatrixWorld()
      else this.model.updateMatrixWorld()
      this.shadows.forEach((s,i)=>{
        const p=[figure.FootL,figure.FootR,figure.Hips][i].getWorldPosition(point)
        s.position.x=p.x;s.position.z=p.z+(i===2?-.05:.054)
        const dist=Math.max(0,p.y-(i===2?.93:.135))
        s.material.opacity=(i===2?.68:1)*Math.max(.15,1-dist*2.2)
      })
      this.ribbons.forEach((r,i)=>{
        if(athletic)return
        const energy=street?(this.lane<2?(i===1||i===2):(i===0||i===3))?Math.max(impact,shape):0:[0,1,2,3].includes(this.lane)&&(this.lane===3||this.lane===2||(this.lane===0?i===0:i===1))?impact:0
        r.update(t,this.burstColor,energy)
      })
    }
    this.renderer.render(this.scene,this.camera)
  }
}
