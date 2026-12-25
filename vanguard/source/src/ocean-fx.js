import {modelScale} from './command-view.js'
import {DECK_LANE} from './scale.js'
import * as T from 'three'
import {isWater,groundHeight,coastDistance,coastZ} from './maps.js'
import {DEFS} from './sim.js'
import {assembly,part,lit,finish} from './model-forge.js'
import {makeWreck,animateModel} from './models.js'
import {sound} from './audio.js'
import {Depths} from './ocean-depths.js'
import {deckFire} from './deck-fire.js'
import {oceanSpray} from './ocean-spray.js'
import {wave,tide} from './ocean-waves.js'

const vector=new T.Vector3(),mat=new T.Matrix4(),frustum=new T.Frustum(),bound=new T.Sphere()
const PI=Math.PI,TAU=PI*2
const clamp=v=>Math.max(0,Math.min(1,v))
const smooth=(x,a=0,b=1)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
const rare=0x88f4ff,milk=0xe0fbff
const f=x=>x-Math.floor(x)

function torpedo(){
  const root=assembly(),p=part(root)
  p.rod(0x274354,[0,0,-.79],[0,0,.56],.117,10,.138)
  p.rod(0xbed1df,[0,0,.55],[0,0,.769],.14,10,.076)
  p.rod(0xff6c24,[0,0,.765],[0,0,.826],.079,10,.028)
  p.rod(0xfcc442,[0,0,.315],[0,0,.385],.143)
  p.rod(lit(0xb3f7ff),[0,0,-.799],[0,0,-.884],.102)
  p.box(0x556775,0,0,-.655,.533,.04,.294,.056)
  p.box(0x556775,0,0,-.655,.04,.477,.294)
  root.scale.set(1.43,1.43,2.67)
  return finish(root)
}

export class OceanFX{
  constructor(scene){
    this.root=new T.Group()
    this.root.name='Naval effects'
    scene.add(this.root)
    this.spray=oceanSpray(this.root)
    this.depths=new Depths(this.root)
    this.hulls=new Map()
    this.tracks=new Map()
    this.ammo=new Map()
    this.fish=torpedo()
    this.wrecks=[]
    this.columns=[]
    this.marines=new Map()
    this.spray.flush(0)
  }
  reset(map){
    this.map=map
    this.root.visible=!!map.geo||Number.isFinite(coastZ(map,0))
    this.depths.reset(map)
    for(const {mesh} of this.wrecks)mesh.removeFromParent()
    for(const shell of this.ammo.values())shell.removeFromParent()
    this.hulls.clear()
    this.tracks.clear()
    this.ammo.clear()
    this.marines.clear()
    this.columns.length=this.wrecks.length=0
    this.spray.flush(0)
  }
  underwater(cam){
    return this.root.visible&&cam.isPerspectiveCamera&&cam.position.y<tide-.045&&
      isWater(this.map,cam.position.x,cam.position.z)
  }
  pose(root,e,t,dt){
    if(e.deck){
      const hull=this.hulls.get(e.carrier)
      if(!hull)return
      const u=e.deckProgress||0
      if(e.deck==='landing'&&!u)return
      const d=e.deck==='parked'?-72:e.deck==='takeoff'?-72+217*u*u:-72-188*(1-u)**1.45
      const contact=e.deck==='landing'?smooth(d,-216,-108):1-smooth(d,116,145)
      vector.set(DECK_LANE,e.y,d).applyQuaternion(hull.quaternion).add(hull.position)
      // World interpolation would otherwise continuously feed last frame's
      // swaying deck into the next frame's altitude.
      root.position.y=e.y
      root.position.lerp(vector,contact)
      root.rotation.set(-(e.pitch||0)+hull.rotation.x*contact,root.rotation.y,
        hull.rotation.z*contact,'YXZ')
      return
    }
    if(!e.naval)return
    if(e.kind==='carrier')this.hulls.set(e.id,root)
    const d=DEFS[e.kind],L=d.length,W=d.width
    const {x,z}=root.position
    const yaw=root.rotation.y,dx=Math.sin(yaw),dz=Math.cos(yaw)
    const along=L*.34,cross=W*.42
    const fore=wave(x+dx*along,z+dz*along,t),aft=wave(x-dx*along,z-dz*along,t)
    const left=wave(x-dz*cross,z+dx*cross,t),right=wave(x+dz*cross,z-dx*cross,t)
    const scale=(1-smooth(-(e.y||0),.04,3.1))*(e.kind==='landing'&&!e.cargo?.23:1)
    const pitch=(aft-fore)*scale/(2*along)
    const roll=(right-left)*scale/(2*cross)
    root.position.y=(e.y||0)+scale*((fore+aft+left+right)*.25-.045)
    root.rotation.set(pitch*.81,yaw,roll*.68,'YXZ')
  }
  splash(x,z,size,delay=0,impact=false){
    if(this.columns.length<52)this.columns.push({x,z,size,t:-delay,impact})
  }
  event(e,view,race,units){
    if(!this.root.visible)return false
    const {x,z,kind,type}=e,def=DEFS[kind]
    if(type==='deckDisabled'){
      const hull=units.get(e.id)
      if(hull)hull.root.userData.newDeckHit=true
    }
    if(type==='death'&&def?.naval){
      const mesh=makeWreck(kind,race,e.team)
      const yaw=e.yaw??units.get(e.id)?.root.rotation.y??0
      mesh.position.set(x,e.y||0,z);mesh.rotation.set(0,yaw,0,'YXZ')
      const L=def.length,W=def.width
      this.root.add(mesh)
      this.wrecks.push({mesh,kind,naval:true,x,z,L,W,yaw,start:e.y||0,sign:e.id%2?1:-1,t:0,life:5.5+.064*L})
      this.splash(x,z,1.25+.025*L)
      for(const side of [-1,1]){
        this.splash(x+Math.sin(yaw)*L*.27*side,z+Math.cos(yaw)*L*.27*side,.76+.015*L,.42+.14*side)
      }
      const dist=Math.hypot(x-view.x,z-view.z)
      sound('blast',.91/(1+(dist/650)**2),Math.max(-1,Math.min(1,(x-view.x)/480)),dist<185)
      return true
    }
    if(type==='special'&&kind==='submarine')this.splash(x,z,1.15)
    if(type==='special'&&kind==='landing'&&e.troops){
      const hull=units.get(e.id)
      if(hull&&!hull.e.assault){
        const yaw=hull.e.yaw
        const dx=Math.sin(yaw),dz=Math.cos(yaw)
        const squad=[...e.troops].sort((a,b)=>{
          const one=units.get(a)?.e,two=units.get(b)?.e
          return one&&two?(one.x-two.x)*dz-(one.z-two.z)*dx:a-b
        })
        for(const [i,id] of squad.entries()){
          this.marines.set(id,{x,z,yaw,dx,dz,t:0,lane:(i-2)*1.25,
            distance:51.72-Math.abs(i-1.76)*1.03})
        }
      }
    }
    if(type==='shot'&&Number.isFinite(e.tx)&&Number.isFinite(e.tz)&&
      isWater(this.map,e.tx,e.tz)&&(e.ty||0)<2&&(!e.target||def?.naval)){
      this.splash(e.tx,e.tz,def?.naval?.88:.24,.12)
    }
    if((type==='grenadeBlast'||type==='missileBlast')&&isWater(this.map,x,z)&&(e.y||0)<5){
      const hull=e.torpedo&&units.get(e.target)?.root
      if(hull?.name==='carrier'){
        // Move the spray to the waterline outside the flight deck overhang.
        const dx=Math.sin(hull.rotation.y),dz=Math.cos(hull.rotation.y)
        const rx=x-hull.position.x,rz=z-hull.position.z
        const offset=Math.max(-111,Math.min(111,rx*dx+rz*dz))
        const side=(rx*dz-rz*dx<0?-1:1)*(33-Math.max(0,Math.abs(offset)-62)*.13)
        const bx=hull.position.x+dx*offset+dz*side,bz=hull.position.z+dz*offset-dx*side
        this.splash(bx,bz,7.15,0,true)
        for(const j of [-1,1])this.splash(bx+dx*j*13,bz+dz*j*13,4.4,.135+j*.06)
      }else this.splash(x,z,e.torpedo?4.36:e.bomb?3.3:type==='missileBlast'?3.27:.92,0,e.torpedo)
    }
    if(type==='missileLaunch'&&e.torpedo)this.splash(x,z,.61)
    return false
  }
  wake(e,root,t,dt){
    const {foam,mist}=this.spray
    const {x,z}=root.position,d=DEFS[e.kind],L=d.length*root.scale.x,W=d.width*root.scale.x
    const yaw=root.rotation.y,dx=Math.sin(yaw),dz=Math.cos(yaw)
    const speed=clamp((e.speed||0)/d.speed)
    const deep=1-smooth(-(e.y||0),.45,6.7)
    const strength=(.18+.8*speed)*deep
    const time=t+e.id*13
    let trace=this.tracks.get(e.id)
    if(!trace){
      trace={points:[],last:-1}
      this.tracks.set(e.id,trace)
    }
    trace.current=t
    const outer=L*.439
    if(deep>0&&speed>.06&&t-trace.last>.245){
      trace.points.unshift({x:x-dx*outer,z:z-dz*outer,yaw,t,speed})
      trace.last=t
    }
    const ttl=6.5+Math.min(11,L*.066)
    while(trace.points.length&&t-trace.points[trace.points.length-1].t>ttl)trace.points.pop()
    bound.center.set(x,1,z);bound.radius=L*.69+90
    const visible=frustum.intersectsSphere(bound)
    if(e.kind==='carrier')deckFire(root,e,this.spray,t,visible&&root.visible)
    if(!visible)return
    const width=e.kind==='carrier'?W*.54:W*.88
    for(const p of trace.points){
      const a=t-p.t,fade=1-smooth(a/ttl),w=width*(.84+.12*a)+1.44*a
      const sx=Math.sin(p.yaw),sz=Math.cos(p.yaw)
      const v=p.speed*fade
      foam(p.x,.14,p.z,w,9.7+width*.32,p.yaw,0xa9ebf6,.61*v)
      for(const side of [-1,1]){
        const off=side*(width*.26+(1.51+width*.028)*a)
        foam(p.x+sz*off,.17,p.z-sx*off,1.56+width*.26,10.35+width*.21,
          p.yaw-side*.27,milk,.47*v)
      }
    }
    if(deep<=0)return
    for(const side of [-1,1]){
      // Long strips of foam along the wet hull and a separate bow breaker.
      const x1=x+side*dz*width*.481,z1=z-side*dx*width*.481
      const runs=Math.ceil(L/32)
      for(let i=0;i<runs;i++){
        const a=L*((i+.5)/runs-.5)*.78
        foam(x1+dx*a,.16,z1+dz*a,1.27+width*.28,L*1.42/runs,yaw,milk,strength*.94)
      }
      const bx=x+side*dz*width*.319+dx*L*.395,bz=z-side*dx*width*.319+dz*L*.395
      foam(bx,.15,bz,1.9+width*.26,L*.31,yaw-side*.29,milk,.1+strength*.98)
      if(speed<.12)continue
      for(let j=0;j<9;j++){
        const u=f(time*1.72+.477*j)
        const off=(.133+u*.42)*width*side
        const d=L*(.471-u*.16)
        const bx=x+dz*off+dx*d,bz=z-dx*off+dz*d
        const h=wave(bx,bz,t)+u*(1-u)*(1.35+.34*width)*speed
        const r=.57+width*(.089+u*.124)
        mist(bx,h,bz,r,r*.67,side*.38,milk,.68*strength*(1-u))
      }
    }
  }
  missile(m,t,dt,under){
    const {mist,foam}=this.spray
    let obj=this.ammo.get(m.id)
    if(!obj){
      obj=this.fish.clone()
      this.root.add(obj)
      this.ammo.set(m.id,obj)
    }
    obj.position.set(m.x,m.y,m.z)
    obj.quaternion.setFromUnitVectors(forward,vector.set(m.vx,m.vy,m.vz).normalize())
    obj.userData.frame=t
    const {x,y,z}=obj.position,yaw=Math.atan2(m.vx,m.vz)
    const dx=Math.sin(yaw),dz=Math.cos(yaw)
    if(under){
      for(let i=0;i<26;i++){
        const k=f(i*.271+t*2.4),d=k*5.6+.8,w=.05+k*.16
        mist(x-dx*d+Math.sin(i*17)*w,y+w*Math.cos(i*19)+.31*k,z-dz*d+.11*Math.cos(i),
          w,w,0,milk,.84*(1-k),3)
      }
    }else{
      const strength=.89-smooth(-y,2.,11)*.73
      foam(x-dx*5.4,.18,z-dz*5.4,1.2,11.3,yaw,milk,strength)
      foam(x-dx*.39,.19,z-dz*.39,.69,4.6,yaw,rare,.9)
      foam(x-dx*14.2,.16,z-dz*14.2,1.79,14.2,yaw,rare,strength*.56)
    }
  }
  disembark(dt,t,units,fps){
    for(const [id,entry] of this.marines){
      const item=units.get(id)
      const elapsed=entry.t+=dt
      if(!item||elapsed>4.8||id===fps||item.e.down||item.e.evac){
        this.marines.delete(id)
        continue
      }
      const {e,root}=item
      const {x,z,dx,dz,lane,distance}=entry
      // Bow ramp hinge at z=52.2, wet end at z=60.7. The squad then
      // converges on the beach positions reserved by the authoritative game.
      const along=distance+Math.max(0,elapsed-.18)*3.7
      const march=Math.min(60.7,along)
      const sx=x+dx*march+dz*lane,sz=z+dz*march-dx*lane
      const u=clamp((along-60.7)/(distance+4.62*3.7-60.7))
      const px=sx+(e.x-sx)*u,pz=sz+(e.z-sz)*u
      const sea=this.map.geo?coastDistance(this.map,px,pz):pz-coastZ(this.map,px)
      const deckY=3.15+wave(x,z,t)*.16
      const slope=clamp((along-52.2)/8.5)
      const waterY=.14*(1-u)+(-.32+wave(px,pz,t)*.31)*smooth(sea,-.12,1.18)
      const footY=this.map.geo&&sea<=0?groundHeight(this.map,px,pz):waterY
      root.position.set(px,deckY*(1-slope)+slope*footY,pz)
      root.rotation.y=Math.atan2((1-u)*dx+u*(e.x-sx),(1-u)*dz+u*(e.z-sz))
      animateModel(root,t+id*.31,true,0,0,root.userData.detail,e)
      if(sea>0&&slope>.78){
        this.spray.foam(px,.126,pz,.93,1.32,entry.yaw,milk,.56)
        for(let i=0;i<4;i++){
          const q=f(3*t+.27*i)
          this.spray.mist(px+.34*Math.cos(id+i),.62*q*(1-q),pz+.17,.19,.29,0,milk,.71*(1-q))
        }
      }
    }
  }
  update(dt,t,units,cam,state,fps,world){
    if(!this.root.visible)return
    const under=this.underwater(cam)
    frustum.setFromProjectionMatrix(mat.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
    this.depths.update(cam,t,this.spray,under)
    this.disembark(dt,t,units,fps)
    for(const {root,e} of units.values())if(e.naval)this.wake(e,root,t,dt)
    for(const [id,trace] of this.tracks)if(trace.current!==t)this.tracks.delete(id)
    for(const id of this.hulls.keys())if(!units.has(id))this.hulls.delete(id)
    for(const m of state.missiles)if(m.torpedo)this.missile(m,t,dt,under)
    for(const [id,obj] of this.ammo)if(obj.userData.frame!==t){
      obj.removeFromParent()
      this.ammo.delete(id)
    }
    for(let i=this.wrecks.length-1;i>=0;i--){
      const w=this.wrecks[i]
      if((w.t+=dt)>=w.life){
        w.mesh.removeFromParent()
        this.wrecks.splice(i,1)
      }else{
        w.mesh.scale.setScalar(world?modelScale(world,w):1)
        sink(w,t,this.spray)
      }
    }
    for(let i=this.columns.length-1;i>=0;i--){
      const c=this.columns[i]
      if((c.t+=dt)>2.54*Math.sqrt(c.size))this.columns.splice(i,1)
      else if(c.t>0)column(c,t,this.spray)
    }
    this.spray.flush(t)
  }
}

const forward=new T.Vector3(0,0,1)

// Pressure wave, a short opaque core, fingers of white water and finer drops
// at ballistic heights, finally a ring of foam remaining on the surface.
function column(c,time,{foam,mist,fire}){
  const {x,z,size:r}=c
  const u=c.t/Math.sqrt(r),splash=Math.min(1,r*3)
  const diameter=(1.55+u*5.65)*r
  foam(x,.083,z,diameter,diameter,.054*time,milk,.72*splash*(1-smooth(u,.36,2.54)),1)
  foam(x,.076,z,3*r+diameter*.33,3*r+diameter*.33,0,milk,.79*(1-smooth(u,.26,2)))
  if(c.impact&&u<.44){
    const k=u/.44,w=r*(5.2+4*k),h=1.1*r+k*r*2
    fire(x,h,z,w,w,.17,0xff6209,(1-k)*1.38,2,2.52)
    fire(x,h,z,w*.51,w*.47,-.43,0xffdeb0,(1-k)**2,0,1.89)
    for(let i=0;i<16;i++){
      const a=i*2.39,d=r*k*(1+f(i*.716)*2.2)
      fire(x+Math.cos(a)*d,1+r*k*(6.2-2.2*k)*(.5+f(i*.38)),z+Math.sin(a)*d,
        .074*r,.49*r,-.79*Math.cos(a),0xffa130,(1-k)*.92,1,1.8)
    }
  }
  if(u>1.91)return
  const h=r*Math.max(0,11.65*u-6.63*u*u)
  const wide=.32+.78*r
  const core=1-smooth(u,.42,1.52)
  if(core>0){
    for(let i=0;i<5;i++){
      const phase=i/5,rough=.13*Math.sin(i*58+u*3)
      const px=x+rough,pz=z+.14*Math.cos(i*21)
      const w=wide*(2.35-.87*phase+u*.72)
      mist(px,phase*h,pz,w,w*1.87,rough,milk,.85*core)
    }
  }
  for(let i=0;i<Math.ceil(13*splash);i++){
    const a=i*2.39,dx=Math.sin(a),dz=Math.cos(a)
    const velocity=5.7+6.21*f(i*1.4173)
    const y=r*u*(velocity-7.45*u)
    if(y<0)continue
    const d=u*r*(1+2.45*f(i*.827))
    const w=wide*(.43+.23*Math.sin(i*16.5)+.42*u)
    mist(x+dx*d,y,z+dz*d,w,w*(2.45-u*.61),-.37*dx,milk,.88*(1-.35*u))
    mist(x+dx*d*1.24,y*.79,z+dz*d*1.24,.072+r*.045,.18+.13*r,-.66*dx,milk,.89,1)
    mist(x+dx*d*1.12,y*.64,z+dz*d*1.12,.048+r*.023,.097+.16*r,-.48*dx,milk,.81,1)
  }
}

function sink(w,time,{foam,mist,fire}){
  const {x,z,mesh,life,yaw,sign,t}=w,L=w.L*mesh.scale.x,W=w.W*mesh.scale.x
  const progress=t/life,dx=Math.sin(yaw),dz=Math.cos(yaw)
  const roll=sign*(.073*Math.sin(t*4.6)+1.42*smooth(progress,.1,.86))
  const pitch=-.47*smooth(progress,.13,.79)
  const y=w.start+wave(x,z,time)*.34-(.39*W+1)*smooth(progress,.1,.69)
    -(.41*L+W+7)*smooth(progress,.55,1)
  mesh.rotation.set(pitch,yaw,roll,'YXZ')
  mesh.position.y=y
  const whiteout=smooth(progress,.33,.81)*(1-smooth(progress,.87,1))
  foam(x,.15,z,W*2.31,L*1.32,yaw,milk,.25+whiteout*.51)
  foam(x,.152,z,W*(1.42+progress*2.73),L*(1+1.07*progress),yaw,milk,.59*(1-progress),1)
  for(let i=0;i<17;i++){
    const u=f(i*.4171+t*.95)
    const y=.87+3.3*u*(1-u)
    const side=i%2?1:-1
    const d=side*W*(.37+u*.61),a=L*(f(i*.34184)-.5)
    mist(x+dx*a+dz*d,y*u,z+dz*a-dx*d,W*.43,W*.23,.3*side,milk,whiteout*.91*(1-u))
  }
  // Secondary explosions run from the magazines toward the bow. Each flame
  // follows the local deck until flooding reaches it. Smoke drifts downwind.
  const count=L>135?5:L>29?3:1
  for(let i=0;i<count;i++){
    const age=t-[0,.29,.83,1.14,1.79][i]
    if(age<0)continue
    const offset=L*(i-(count-1)*.5)*.148+W*.081*Math.sin(8.1*i)
    vector.set((i%2?.178:-.116)*W,(L>135?.24:.27)*W,offset).applyQuaternion(mesh.quaternion).add(mesh.position)
    const {x:ax,y:ay,z:az}=vector
    const size=Math.min(22.5,1.83+W*.66)*(.56+.52*f(.764+i*.685))+Math.sin(i*3.87+t*7)*.084
    const active=1-smooth(progress,.41,.69)
    if(ay>-.37){
      const pulse=active*(.74+.16*Math.cos(14*t+i*3.713)+.06*Math.cos(29*t))
      fire(ax,ay+.39,az,size*2.83,size*2.73,-.19,0xff650e,pulse*.81,2,2)
      fire(ax,ay+.35,az,size*1.32,size*.98,.28,0xff7624,pulse*.74,0,1.56)
    }
    if(ay>-.4&&age<1.2){
      const pop=1-smooth(age,.11,1.2)
      fire(ax,ay+.4,az,size*(2+age*2.5),size*(2+age*2.5),0,0xff7d22,pop,2,3.5)
      fire(ax,ay+.41,az,size*1.49,size*1.49,0,0xffe7bc,pop,0,2)
      for(let j=0;j<13;j++){
        const a=j*2.41,velocity=size*(.7+f(.593*j)*2)
        const h=ay+.61+age*(3+1.39*velocity-7.8*age)
        if(h<0)continue
        fire(ax+age*Math.cos(a)*velocity,h,az+age*Math.sin(a)*velocity,.073,.21+.14*size,
          -1.53*Math.cos(a),0xffac43,pop,1,3)
      }
    }
    for(let j=0;j<19;j++){
      const u=f(i*.173+j*.671+age*.47)
      const d=1.8*j+i*2.77,amp=(.145+.44*u)*size*(.88+.27*Math.sin(i*2.31+t*3.41))
      const sx=ax+Math.sin(d)*amp*1.25+u*u*size*1.47
      const sz=az+Math.cos(d)*amp*.98
      const altitude=Math.max(.03,ay)+u*size*(3.2+.36*Math.sin(i*9.4+t*2.2))+.36
      if(u<.53&&ay>-.25){
        fire(sx,altitude,sz,amp*1.62,amp*(3.12+1.16*Math.sin(d+t*5)),.32*Math.sin(d),j%2?0xff4505:0xff941e,
          active*(1-1.23*u),0,1.8)
        for(let n=0;n<2;n++){
          const m=f(.68*j+.95*i+n*.193+t*.53)
          fire(sx+m*m*size,altitude+m*size*1.62,sz+Math.sin(d+m*3)*size*.5,.051,.16+.22*m,-.43,0xff9333,active*(1-m),1,2)
        }
      }else{
        mist(sx,altitude,sz,size*(.76+.84*u),size*(.92+.85*u),d+t*.44,j%3?0x2d303b:0x523729,
          (1-.48*u)*(1-smooth(progress,.6,.91))*smooth(age,0,.36))
      }
    }
  }
}
