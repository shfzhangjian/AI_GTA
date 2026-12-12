import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {Athlete} from './athlete.js'
import {City} from './city.js'
import {clamp,laneWidth} from './course.js'
import {playerColors} from './ensemble.js'

// All dash marks, joints, reflections and lane lighting are evaluated in
// course coordinates, so the road and collision planes never drift apart.
const floorFragment=`
varying vec3 wp;
uniform float travel,pulse,nitro,finish;
uniform vec4 gaps;
float stroke(float d,float r){
  float w=max(.0001,fwidth(d)*.67);
  return 1.-smoothstep(r-w,r+w,abs(d));
}
float group(float x,float size){return abs(mod(x+size*.5,size)-size*.5);}
float hash(vec2 p){return fract(sin(dot(p,vec2(33.51,83.7)))*4322.1);}
void main(){
  float s=travel-wp.z,x=abs(wp.x);
  vec3 cyan=vec3(.13,.77,1.);
  vec3 gold=vec3(1.,.43,.10);
  float v=group(s,4.);
  float r=hash(floor(vec2(x*118.,s*105.)));
  float shade=hash(floor(vec2(x*13.,s*1.26)));
  vec3 c=vec3(.073,.112,.204)+vec3(.094,.142,.25)*(.18+.24*r+.18*shade+.32*abs(sin(.33*s)));
  c+=vec3(.11,.12,.25)*exp(-abs(x-.32)*1.9)*(.2+shade*.8);
  c+=mix(vec3(.065,.25,.53),vec3(.53,.12,.21),.5+.5*cos(s*.25+wp.x))*(.24+shade*.44)*exp(-abs(x-2.72)*1.64);
  c*=1.-.5*stroke(v,.014);
  c+=vec3(.08,.10,.16)*stroke(v-.031,.009);
  c*=1.-.42*stroke(group(x-1.15,2.3),.073);
  c+=vec3(.56,.78,1.)*stroke(x-1.15,.022)*(.26+.68*smoothstep(.62,.73,v));
  c+=cyan*.215*exp(-abs(x-1.15)*13.);
  c+=cyan*stroke(x-3.33,.035)+cyan*.48*exp(-abs(x-3.33)*10.);
  c+=cyan*.6*stroke(x-3.20,.009);
  c+=vec3(.58,.73,1.)*stroke(v-.32,.009)*smoothstep(.84,.9,x)*step(x,1.5);
  c+=gold*.8*step(3.45,x)*smoothstep(.22,.28,group(s+wp.x*sign(wp.x),.82));
  c+=gold*exp(-abs(x-3.6)*6.)*(.31+.46*pulse);
  c+=gold*nitro*exp(-abs(x-2.3)*4.)*.5;
  float hole=min(min(abs(s-gaps.x),abs(s-gaps.w)),min(abs(s-gaps.y),abs(s-gaps.z)));
  if(hole<1.13)discard;
  c+=gold*1.35*stroke(hole-1.21,.07);
  c+=vec3(1.,.215,.15)*exp(-abs(hole-1.23)*3.);
  c+=gold*.93*step(1.4,hole)*step(hole,1.82)*step(.25,group(x+hole,.94));
  if(abs(s-finish)<.7)c=mix(vec3(.04,.07,.12),vec3(.95),mod(floor(x/.35)+floor(s/.35),2.));
  gl_FragColor=vec4(mix(c,vec3(.235,.334,.67),smoothstep(22.,81.,-wp.z)),1.);
}`
function sculpt(fn){
  const geo=[]
  function box(x,y,z,w,h,d,col,angle=0,pitch=0){
    const g=new T.BoxGeometry(w,h,d)
    g.rotateZ(angle);g.rotateX(pitch);g.translate(x,y,z)
    const c=new T.Color(col),a=[]
    for(let i=0;i<24;i++){
      const f=[.72,.48,1.18,.56,1,.88][i>>2];a.push(c.r*f,c.g*f,c.b*f)
    }
    g.setAttribute('color',new T.Float32BufferAttribute(a,3));geo.push(g)
  }
  fn(box)
  const mesh=new T.Mesh(mergeGeometries(geo),new T.MeshBasicMaterial({vertexColors:true}))
  geo.forEach(g=>g.dispose())
  return mesh
}

function logo(text,w,h,background,color){
  const c=document.createElement('canvas');c.width=768;c.height=128
  const ctx=c.getContext('2d');ctx.fillStyle=background;ctx.fillRect(0,0,c.width,128)
  ctx.fillStyle=color;ctx.font='italic 900 92px Rush,sans-serif';ctx.textBaseline='middle'
  ctx.textAlign='center';ctx.fillText(text,384,63)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
  return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
}
function gate(type){
  const finish=type==='finish', jump=type==='jump'||type==='gap',wall=type==='wall',boost=type==='pad'
  if(type==='gem'){
    const g=new T.Group(),gem=new T.Mesh(new T.OctahedronGeometry(.255),new T.MeshStandardMaterial({color:0x52f9fe,emissive:0x0ec4ef,emissiveIntensity:.7,metalness:.32,roughness:.15,flatShading:true}))
    gem.scale.y=1.31;g.add(gem)
    const ring=new T.Mesh(new T.TorusGeometry(.412,.032,6,22),new T.MeshBasicMaterial({color:0x6dfcff}))
    g.add(ring)
    const spec=sculpt(b=>{for(const s of [-1,1])b(s*.058,.034,.22,.158,.055,.025,0xffffff,s*.63)})
    g.add(spec)
    return g
  }
  const tint=jump?0xff8020:boost?0xffd445:wall?0xff3058:0xb461ff
  const body=sculpt(b=>{
    if(finish){
      for(const s of [-1,1]){
        b(s*3.64,2.4,0,.33,4.8,.5,0x182848)
        b(s*3.64,2.4,.27,.11,4.8,.08,0xff6d26)
      }
      b(0,4.65,0,7.7,1.31,.64,0x0a1732)
      b(0,4,.34,7.7,.084,.13,0xff872b)
      for(const s of [-1,1])for(let x=0;x<4;x++)for(let y=0;y<4;y++)b(s*(2.62+.31*x),4.21+.30*y,.34,.305,.295,.08,(x+y)%2?0x050916:0xeaf4ff)
    }else if(boost){
      b(0,.012,0,2,.022,3.55,0x9b4816)
      for(const s of [-1,1]){
        b(s*.958,.036,0,.061,.024,3.56,0xffdf52)
        for(const z of [-1,0,1])b(s*.39,.055,z,1,.207,.024,0xffec89,s*-.49,Math.PI/2)
      }
    }else if(wall){
      b(0,1.23,0,2.115,2.46,1.035,0x29182d)
      for(const s of [-1,1]){
        b(s*.967,1.237,.53,.11,2.4,.094,tint)
        b(0,1.235+s*1.133,.53,1.91,.108,.07,tint)
        b(0,1.21,.616,1.62,.21,.125,tint,s*Math.PI/4)
        b(0,1.21,.69,1.55,.046,.012,0xffbdba,s*Math.PI/4)
      }
      for(let y=0;y<9;y++)b(0,.285+.242*y,.526,1.74,.094,.025,0x71243d)
      b(0,2.48,0,2.18,.08,1.07,tint)
    }else{
      const y=jump?.44:1.84
      if(type!=='gap'){
        b(0,y,0,7.1,.84,.56,0x17182e)
        for(const s of [-1,1]){
          b(s*3.41,(y+.42)/2,0,.22,y+.42,.71,0x334466)
          b(s*3.41,(y+.43)/2,.38,.095,y+.4,.04,tint)
          b(0,y+.374*s,.31,6.72,.073,.05,tint)
        }
        for(let i=-6;i<=6;i++)b(i*.51,y,.299,.228,.65,.021,jump?0x914424:0x4c2888,-.44)
      }
      for(const x of [-2.3,0,2.3])for(const s of [-1,1]){
        if(type==='gap'){
          b(x+s*.32,.013,1.98,.82,.16,.02,tint,-s*.5,Math.PI/2)
          continue
        }
        b(x+s*.214,y,.355,.59,.148,.046,0xfff8ee,(jump?-1:1)*s*.544)
        b(x+s*.54,y,.33,.061,.54,.02,tint)
      }
    }
  })
  if(finish){
    const sign=logo('FINISH',4.86,1.09,'#111830','#fcfbf0')
    sign.position.set(0,4.68,.35);body.add(sign)
  }
  return body
}
function borders(){
  return sculpt(b=>{
    for(let n=0;n<10;n++)for(const sign of [-1,1]){
      const z=2-n*10,x=sign*3.72
      b(x,.065,z,.28,.32,9.975,0x273459)
      b(x,.242,z,.28,.036,9.97,0x5786bb)
      b(x,.274,z-1.8,.18,.048,5.6,0x52ecff)
      for(const dz of [0,5]){
        b(x,.5,z+dz,.12,1.02,.16,0x223653)
        b(x,.87,z+dz,.095,.355,.185,0xff7237)
      }
      b(x,.874,z+.5,.076,.057,10,0x6881b9)
      b(x,.584,z+.5,.058,.048,10,0x23395d)
    }
  })
}
function disk(){
  const c=document.createElement('canvas');c.width=c.height=96
  const ctx=c.getContext('2d'),g=ctx.createRadialGradient(48,48,0,48,48,48)
  g.addColorStop(0,'white');g.addColorStop(.52,'#ffffff75');g.addColorStop(1,'#ffffff00')
  ctx.fillStyle=g;ctx.fillRect(0,0,96,96)
  return new T.CanvasTexture(c)
}
// Give riders who are tied in the same lane shoulder room. This is purely
// a presentation offset, applied symmetrically to the visible formation.
// The distance, input and pickup coordinates remain in the original lane.
const shoulderOrder=[1,2,0,3]
function riderX(c,peers,actor,index){
  const x=clamp(actor.x??actor.lane??0,-1,1)
  let px=x*laneWidth
  if(!peers?.length)return px
  for(let j=0;j<=peers.length;j++){
    const other=j?peers[j-1]:c
    if(!other||j===index)continue
    const near=clamp((2.1-Math.abs(actor.distance-other.distance))/.97)
    const aligned=clamp((.54-Math.abs(x-(other.x??0)))/.34)
    px+=Math.sign(shoulderOrder[index]-shoulderOrder[j])*.359*near*aligned
  }
  return px
}

export class Raceway{
  constructor(stage,player,opponents){
    this.stage=stage;this.player=player;this.rivals=opponents
    const scene=this.scene=new T.Scene()
    this.camera=new T.PerspectiveCamera(56,1,.07,158)
    scene.fog=new T.Fog(0x4054a6,16,75)
    scene.environment=stage.scene.environment;scene.environmentIntensity=.85
    scene.add(new T.HemisphereLight(0xeaeaff,0x5277ce,1.7))
    for(const [c,n,x,y,z] of [[0xffecd5,2.2,-3,5,4],[0x51cfff,3.2,-3,2,-4],[0xfd81a6,2.15,4,2,-3]]){
      const sun=new T.DirectionalLight(c,n);sun.position.set(x,y,z);scene.add(sun)
    }
    this.city=new City();scene.add(this.city.group)
    this.uniforms={travel:{value:0},pulse:{value:0},nitro:{value:0},finish:{value:0},gaps:{value:new T.Vector4()}}
    const floor=new T.Mesh(new T.PlaneGeometry(7.2,112),new T.ShaderMaterial({uniforms:this.uniforms,
      vertexShader:'varying vec3 wp;void main(){vec4 v=modelMatrix*vec4(position,1.);wp=v.xyz;gl_Position=projectionMatrix*viewMatrix*v;}',
      fragmentShader:floorFragment}))
    floor.rotation.x=-Math.PI/2;floor.position.z=-46;scene.add(floor)
    this.rails=borders();scene.add(this.rails)
    scene.add(...opponents.map(a=>a.group))
    const shadowMap=disk()
    for(const a of opponents){
      a.boardPaints=[]
      a.board.traverse(m=>{if(m.isMesh){m.material.transparent=true;a.boardPaints.push(m.material)}})
    }
    this.contact=[player,...opponents].map(a=>{
      const s=new T.Mesh(new T.PlaneGeometry(1.68,2.07),new T.MeshBasicMaterial({color:0x020219,transparent:true,map:shadowMap,depthWrite:false}))
      s.rotation.x=-Math.PI/2;scene.add(s);return s
    })
    this.prefabs=Object.fromEntries(['wall','jump','slide','pad','gem','gap','finish'].map(type=>[type,gate(type)]))
    this.pool={};this.items=[]
    this.velocityMarks=sculpt(b=>{
      for(const side of [-1,1])for(let i=0;i<18;i++){
        b(side*(3.5+Math.random()*1.42),.37+Math.random()*3.46,-i*1.15,.014,.007,.75+Math.random()*1.9,i%2?0xffaf4e:0x81ecff)
      }
    })
    this.velocityMarks.material.transparent=true;scene.add(this.velocityMarks)
    this.plumes=[]
    for(const side of [-1,1]){
      const plume=new T.Mesh(new T.PlaneGeometry(.081,2.48),new T.MeshBasicMaterial({color:0xffba54,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
      plume.rotation.x=-Math.PI/2;scene.add(plume);this.plumes.push(plume)
    }
  }
  reset(){
    this.course=null
    this.peerFrames=[]
    this.peerTime=0
    for(const r of this.rivals)r.group.visible=false
    for(const {mesh} of this.items)mesh.visible=false
    this.items.length=0
  }
  setCourse(chase){
    this.reset()
    this.course=chase
    this.scene.add(this.player.group);this.player.group.rotation.set(0,0,0)
    this.stage.pen.clearRect(0,0,this.stage.w,this.stage.h)
    const counts={}
    for(const item of [...chase.objects,{type:'finish',lane:0,d:chase.length}]){
      const {type,lane}=item
      const pool=this.pool[type]??=[]
      const index=counts[type]??0
      counts[type]=index+1
      let mesh=pool[index]
      if(!mesh){
        mesh=pool[index]=this.prefabs[type].clone()
        this.scene.add(mesh)
      }
      mesh.position.set(lane===9?0:lane*laneWidth,type==='gem'?1.05:0,0)
      this.items.push({mesh,item})
    }
    const gaps=chase.objects.filter(o=>o.type==='gap').map(o=>o.d)
    this.uniforms.gaps.value.set(gaps[0]??-50,gaps[1]??-50,gaps[2]??-50,gaps[3]??-50)
    this.uniforms.finish.value=chase.length
  }
  // Both windows use the same world, obstacle pool, lights and GPU resources.
  // Re-evaluate dynamic transforms and pickup visibility from each player's clock.
  render(t,beat,party){
    const {stage,course}=this
    if(!party?.second){
      let peers=party?.peers
      if(peers?.length){
        // Forward distance has already been extrapolated by Battle. Smooth
        // only the lateral pose across the slower incoming snapshot cadence.
        const dt=t-this.peerTime
        const k=dt<0||dt>.25?1:1-Math.exp(-dt*32)
        this.peerTime=t
        peers=this.peerFrames=peers.map((p,i)=>{
          if(!Number.isFinite(p?.distance)||!Number.isFinite(p?.x))return null
          const prev=this.peerFrames[i]
          if(!prev)return p
          const interp=field=>T.MathUtils.lerp(prev[field]??0,p[field]??0,k)
          return {...p,x:interp('x'),lean:interp('lean')}
        })
      }
      return this.renderView(course,this.player,t,beat,stage.w,peers)
    }
    const {renderer,w,h}=stage, half=Math.floor(w/2)
    renderer.setScissorTest(true)
    try{
      for(let i=0;i<2;i++){
        const x=i?half:0, width=i?w-half:half
        renderer.setViewport(x,0,width,h)
        renderer.setScissor(x,0,width,h)
        this.renderView(i?party.second:course,i?this.rivals[0]:this.player,t,beat,width,[])
      }
    }finally{
      renderer.setScissorTest(false)
      renderer.setViewport(0,0,w,h)
    }
  }
  renderView(c,player,t,beat,width,peers){
    const {stage,uniforms,camera}=this
    const {distance,boost,hit,lean}=c,px=riderX(c,peers,c,0)
    const pulse=(.5+.5*Math.cos(beat*2*Math.PI))**3
    uniforms.travel.value=distance;uniforms.nitro.value=boost;uniforms.pulse.value=pulse
    this.city.update(distance,beat,c.kind)
    this.rails.position.z=distance%10
    this.velocityMarks.position.z=distance%7
    this.velocityMarks.material.opacity=.16+boost*.84
    for(let index=0;index<this.items.length;index++){
      const entry=this.items[index],mesh=entry.mesh,item=c.objects[index]||entry.item
      const z=distance-item.d
      mesh.visible=z>-64&&z<(item.type==='finish'?3:item.type==='pad'?2.2:.45)&&!(item.done&&item.type==='gem')
      if(!mesh.visible)continue
      mesh.position.z=z
      if(item.type==='gem'){
        mesh.position.y=1.05+.095*Math.sin(beat*3.14+item.d*.19)
        mesh.children[0].rotation.y=t*3.76
        mesh.scale.setScalar(1+.1*pulse)
      }
    }
    this.player.group.visible=player===this.player
    const state=c.pose;state.distance=distance
    state.beat=beat
    if(beat<0){state.time=t;state.preview=true}
    player.update(c.kind,state)
    player.group.position.set(px,0,0)
    this.rivals.forEach((r,i)=>{
      if(r===player){
        r.group.visible=true
        for(const m of r.paints)m.opacity=1
        return
      }
      // An empty peer list is deliberate for local split-screen play.
      const o=peers?peers[i]:c.race?c.opponents[i]:null
      const z=distance-o?.distance
      r.group.visible=!!o&&z>-41&&z<2.4
      if(!r.group.visible)return
      const ox=riderX(c,peers,o,i+1)
      r.group.position.set(ox,0,z)
      if(peers){
        r.update(c.kind,{time:t,beat,distance:o.distance,speed:o.speed??c.speed,lean:o.lean,
          jump:o.jump,duck:o.duck,hit:o.hit,boost:o.boost,preview:beat<0})
      }else{
        const jump=(t-o.jumpAt)/.77
        r.update('skate',{...state,distance:o.distance,jump:jump<1&&jump>0?jump:0,hit:0,lean:o.lean||0,boost:0,beat:beat+i*.54})
      }
      // A rider sharing our lane becomes a ghost just before the two cross.
      const visibility=Math.abs(px-ox)*(peers?1.31:2/laneWidth)
      const opacity=clamp(Math.max(visibility,Math.abs(z)*.43),peers?0:.19,1)*clamp((2.4-z)/1.4)
      r.group.visible=opacity>.04
      for(const m of r.paints)m.opacity=opacity
    })
    ;[player,...this.rivals].forEach((a,i)=>{
      const s=this.contact[i];s.visible=a.group.visible
      s.position.copy(a.group.position);s.position.y=.019
      s.material.opacity=.89-.3*(a.airHeight||0)
    })
    this.plumes.forEach((p,i)=>{
      p.position.set(px+(i?1:-1)*.25,.094,1.48)
      p.rotation.z=lean*-.21
      p.material.color.setHex(player===this.player?0xffba54:playerColors[1])
      p.material.opacity=(c.jump>0?0:1)*(.07+boost*.91)
    })
    camera.aspect=width/stage.h
    const split=width!==stage.w,portrait=camera.aspect<=1
    const camZ=portrait?Math.min(split?9.8:Infinity,Math.max(7.4,3.985/camera.aspect)):5.35
    const drift=px*(portrait?.77:.48)
    camera.fov=(portrait?68:56)+boost*4.15
    camera.position.set(drift+hit*Math.sin(t*79)*.078,(portrait?camZ*.63:3.33)+.22*(player.airHeight||0)+hit*Math.sin(t*55)*.067,camZ)
    camera.rotation.order='YXZ'
    camera.rotation.set(-(portrait?.253:.27),-.017*px,-.022*lean,'YXZ')
    camera.updateProjectionMatrix()
    stage.renderer.render(this.scene,camera)
  }
}

export function makeRivals(model){
  return playerColors.slice(1).map(color=>{
    const clone=model.clone()
    const a=new Athlete(clone)
    a.paints=[]
    return a
  })
}
