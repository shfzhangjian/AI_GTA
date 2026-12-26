import * as T from 'three'
import {createPerson} from './people.js'
import {Parts} from './machines.js'
import {V,clamp,lerp,sin,cos,pi,tau,hypot,colors} from './shared.js'

const center=-38, pitch=4.88, tee=42, hack=72.65, ice=.06
const R=.165, drag=.72, launch=p=>4.3+3.35*p
const lane=i=>center+(i-1.5)*pitch
const metric=x=>Math.round(x*100)
const navy=0x16365f, ink=0x0f2651, red=0xc32d49, blue=0x2061b4, white=0xdff5ff, gold=0xffd499

function rink(scene) {
  const frame=new Parts(), bulbs=new Parts(), paint=new Parts()
  const root=new T.Group()
  root.name='Four-sheet curling rink'
  scene.add(root)
  const post=(x,z)=>{
    frame.box(ink,V(x,.53,z),.19,1.06,.19)
    frame.box(blue,V(x,.76,z),.21,.26,.21)
    frame.box(white,V(x,1.05,z),.235,.05,.235)
    bulbs.box(gold,V(x,.9,z),.212,.112,.212)
  }
  for(const side of [-1,1]) {
    const x=center+side*9.87
    for(let j=0;j<(side===1?9:10);j++) {
      const z=38.1+j*3.95
      frame.box(navy,V(x,.28,z+1.975),.15,.56,3.94)
      frame.box(white,V(x,.556,z+1.975),.16,.032,3.94)
      frame.box(ink,V(x,.727,z+1.975),.068,.065,3.94)
      bulbs.box(0x91f5ff,V(x,.433,z+1.975),.166,.052,3.74)
      post(x,z)
      if(j===(side===1?8:9))post(x,z+3.95)
    }
  }
  frame.box(ink,V(center,.385,38.13),19.73,.77,.21)
  frame.box(white,V(center,.794,38.13),19.76,.061,.228)
  bulbs.box(0x72edff,V(center,.713,38.13),19.74,.061,.219)
  for(let i=0;i<4;i++) {
    const x=lane(i), col=colors[i]
    frame.box(i%2?0xc7e2f4:0xd6edf6,V(x,.016,58),pitch,.088,40)
    // The coloured ring bands and guide lines sit on the same ice plane.
    for(const z of [tee,74]){
      const points=(i,r)=>V(x+cos(i*tau/80)*r,ice+.006,z-sin(i*tau/80)*r)
      const radii=[0,.152,.61,1.22,1.83]
      for(let k=0;k<4;k++) {
        for(let j=0;j<80;j++){
          const a=radii[k],b=radii[k+1]
          paint.face([white,red,white,blue][k],points(j,a),points(j,b),points(j+1,b),points(j+1,a))
        }
      }
      paint.box(navy,V(x,ice+.009,z),pitch-.043,.0015,.024)
      paint.box(navy,V(x,ice+.009,z+(z===tee?-1:1)*1.83),pitch-.043,.0015,.027)
      for(const side of [-1,1]) {
        paint.box(navy,V(x+side*1.22,ice+.011,z),.033,.002,.34)
        paint.box(0xa5c3da,V(x+side*2.052,ice+.008,z),.049,.003,1.719)
      }
    }
    paint.box(0x6d8caa,V(x,ice+.009,58),.02,.002,37.86)
    for(const z of [48.4,67.6])paint.box(red,V(x,ice+.012,z),pitch-.043,.002,.101)
    for(const u of [-1,1]) {
      frame.box(ink,V(x+u*.213,.114,75.39),.187,.101,.301)
      frame.box(navy,V(x+u*.213,.17,75.51),.184,.094,.076)
    }
    if(i<3) {
      frame.box(navy,V(x+.5*pitch,.078,57),.055,.073,37.31)
      bulbs.box(0x9af3ff,V(x+.5*pitch,.115,57),.036,.004,37.31)
    }
    // Backboard and luminous lane number. Keeps the marker legible at the hack.
    const z=38.19
    frame.box(ink,V(x,1.19,z),2.67,.89,.151)
    frame.box(navy,V(x,1.19,z+.084),2.49,.787,.053)
    frame.box(white,V(x,1.67,z),2.72,.074,.18)
    for(const s of [-1,1]) {
      frame.box(navy,V(x+s*1.17,.81,z),.092,1.73,.155)
      bulbs.box(col,V(x+s*.721,1.2,z+.12),.604,.045,.028)
      bulbs.gem(col,V(x+s*1.167,1.81,z),.061,.139,.061)
      for(let j=0;j<4;j++) {
        const p=r=>V(x+s*(1.814+r*sin(j*pi/4)),.473+r*cos(j*pi/4),38.25)
        bulbs.rod(white,p(-.176),p(.176),.014,.014,4)
      }
    }
    const segments=[[0,.268,1],[.145,.134,0],[.145,-.134,0],[0,-.268,1],[-.145,-.134,0],[-.145,.134,0],[0,0,1]]
    for(const seg of [[1,2],[0,1,6,4,3],[0,1,6,2,3],[5,6,1,2]][i]){
      const [dx,dy,h]=segments[seg]
      bulbs.box(col,V(x+dx-(i===0?.145:0),1.209+dy,z+.124),h?.34:.057,h?.057:.269,.024)
    }
    // Six-arm frost emblem midway down each lane.
    for(let j=0;j<6;j++){
      const a=j*pi/3,point=(r,s=0)=>V(x+cos(a)*r-sin(a)*s,.065,58+sin(a)*r+cos(a)*s)
      paint.rod(0x9ec4d9,point(0),point(1.04),.02,.02,4)
      for(const s of [-1,1])paint.rod(0x9ec4d9,point(.51),point(.8,.277*s),.022,.022,4)
    }
  }
  frame.build(root,new T.MeshStandardMaterial({vertexColors:true,roughness:.31,metalness:.095}),'Ice and perimeter boards')
  for(const [group,name] of [[bulbs,'Lane displays'],[paint,'House bands and hog lines']]){
    group.build(root,new T.MeshBasicMaterial({vertexColors:true,toneMapped:false} ),name)
  }
}
function stoneTemplate(col) {
  const p=new Parts()
  p.lathe([ink,0x4b6070,0x8da0b0,0x536b7a,0x95aabd],[[.008,.123],[.022,.148],[.051,R],[.096,R],[.133,.146],[.144,.11]],24,true)
  p.lathe(col,[[.144,.116],[.155,.12],[.164,.086],[.17,.071]],20,true)
  p.rod(col,V(0,.161,.069),V(0,.215,.059),.026,.025,8)
  p.rod(col,V(0,.216,.064),V(0,.216,-.125),.024,.019,8,true)
  p.rod(0xdddddd,V(0,.164),V(0,.176),.021,.021,8,true)
  p.lathe(0x627c98,[[.006,.175],[.007,.175]],24,true)
  return p
}
function makeGuide(parent,color,material) {
  const p=new Parts()
  p.gem(color,V(),.048,.008,.133)
  const line=p.build(parent,material,'Projected trajectory',42)
  line.boundingSphere=new T.Sphere(V(0,0,58),22)
  const circle=new Parts()
  for(let j=0;j<28;j++) {
    const at=(i,r)=>V(r*cos(i*tau/28),.0,-r*sin(i*tau/28))
    circle.face(color,at(j,.278),at(j,.357),at(j+1,.357),at(j+1,.278))
  }
  for(const d of [-1,1])circle.box(color,V(d*.455,0,0),.193,.008,.056)
  const end=circle.build(parent,material,'Predicted resting point')
  return {line,end}
}

// Sliding friction acts opposite travel. Small transverse acceleration is
// strongest late in the draw. Sweeping both reduces drag and straightens the line.
function integrate(stone,dt,swept) {
  const {vx,vz}=stone,speed=hypot(vx,vz)
  if(speed<.025) {stone.vx=stone.vz=0;return}
  const scale=Math.max(0,1-drag*(swept?.74:1)*dt/speed)
  const curl=stone.spin*.021*(1-.098*speed)*(swept?.37:1)
  stone.vx=(vx-curl*dt*vz/speed)*scale
  stone.vz=(vz+curl*dt*vx/speed)*scale
  stone.x+=(vx+stone.vx)*.5*dt
  stone.z+=(vz+stone.vz)*.5*dt
}
function impact(a,b) {
  const dx=b.x-a.x,dz=b.z-a.z,d=hypot(dx,dz)
  if(d>=2*R||d<1e-8)return false
  const nx=dx/d,nz=dz/d,shift=(2*R-d)*.5
  a.x-=nx*shift;a.z-=nz*shift;b.x+=nx*shift;b.z+=nz*shift
  const vn=(a.vx-b.vx)*nx+(a.vz-b.vz)*nz
  if(vn<=0)return false
  const impulse=.95*vn
  a.vx-=nx*impulse;a.vz-=nz*impulse
  b.vx+=nx*impulse;b.vz+=nz*impulse
  a.spin*=.34;b.spin*=.27
  return true
}
const outside=s=>Math.abs(s.x)>pitch*.5-R-.028||s.z<38.27+R||s.z>77.91
const inHouse=s=>!s.out&&hypot(s.x,s.z-tee)<=1.83+R
function points(s) {
  if(!inHouse(s))return 0
  const d=hypot(s.x,s.z-tee)
  return d<=.152+R?100:d<=.61+R?75:d<=1.22+R?50:25
}
function guideTrajectory(guide,power,angle,spin) {
  const matrix=new T.Matrix4(),speed=launch(power)
  const s={x:0,z:hack,vx:sin(angle)*speed,vz:-cos(angle)*speed,spin}
  let next=.31,n=0
  for(let i=0;i<340;i++){
    integrate(s,.04,false)
    if(outside(s)||(!s.vx&&!s.vz))break
    if(hack-s.z>=next&&n<42) {
      guide.line.setMatrixAt(n++,matrix.makeRotationY(-angle).setPosition(s.x,ice+.043,s.z))
      next+=.83
    }
  }
  guide.line.count=n
  guide.line.instanceMatrix.needsUpdate=true
  guide.end.position.set(s.x,ice+.045,s.z)
  guide.end.visible=!outside(s)
}
function sweeper(parent,mat,lit,index) {
  const p=new Parts(),dust=new Parts()
  const helper=createPerson(12+index,0x267aad), team=new T.Group()
  helper.root.name='Sweep partner'
  team.add(helper.root)
  parent.add(team)
  p.box(ink,V(0,.058),.365,.074,.109)
  p.box(0x58ccde,V(0,.019),.345,.03,.092)
  p.rod(navy,V(0,.025),V(0,1.124,.668),.019,.016,7)
  p.rod(gold,V(0,.914,.54),V(0,1.124,.668),.027,.025,7,true)
  p.gem(white,V(0,.104),.054)
  dust.gem(white,V(),.013,.021,.011)
  const broom=p.build(team,mat,'Sweeping brush')
  const particles=dust.build(parent,lit,'Shaved ice',24)
  team.visible=particles.visible=false
  particles.boundingSphere=new T.Sphere(V(0,0,58),22)
  const m=new T.Matrix4()
  let side=1, weight=0
  function update(active,t,x,z,angle,dt) {
    // Teammate glides along the inner side of the throw. A short blend shifts
    // the brush off the stone's path as soon as the action button is released.
    if(t===0){side=angle>0?-1:1;weight=0}
    weight+=(Number(active)-weight)*(1-Math.exp(-dt*11))
    team.visible=true
    particles.visible=active
    const swing=weight*sin(t*22)
    team.rotation.y=side*pi/2
    team.position.set(x+side*(1.42-weight*.42),ice,z-.535+.2*side)
    helper.update('sweep',t,0,swing)
    broom.position.set(.2,0,-1+.2*swing)
    if(!active)return
    for(let j=0;j<24;j++){
      const u=(j*.33+t*3.1)%1
      const off=j%2?-1:1
      m.makeTranslation(x+sin(t*22-j*.7)*.238+off*u*.167,ice+.022+.22*sin(u*pi),z-.52+.26*u)
      particles.setMatrixAt(j,m)
    }
    particles.instanceMatrix.needsUpdate=true
  }
  function destroy(){
    team.remove(helper.root)
    helper.dispose()
  }
  return {update,destroy}
}
export function createCurling(scene) {
  rink(scene)
  return function start(index,color) {
    const ox=lane(index), root=new T.Group()
    root.name='Curling session '+(index+1)
    root.position.x=ox
    scene.add(root)
    const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.325,metalness:.171})
    const lit=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
    const guide=makeGuide(root,0x1264d4,lit)
    const brush=sweeper(root,mat,lit,index)
    const model=stoneTemplate(color).build(root,mat,'Curling stone')
    const stones=[]
    let active, phase, angle=0,spin=1,charge=0,timer=0,power=0,hit=false
    let previousGuide=''
    function prepare() {
      phase='aim';timer=charge=power=0;hit=false
      const mesh=stones.length?model.clone():model
      if(stones.length)root.add(mesh)
      mesh.position.set(0,ice,hack)
      active={mesh,x:0,z:hack,vx:0,vz:0,spin,out:false}
      stones.push(active)
    }
    prepare()
    function update(dt,input={}) {
      let swept=false
      if(dt>0) {
        timer+=dt
        if(phase==='aim'||phase==='charge') {
          angle=clamp(angle+(input.x||0)*dt*.108,-.137,.137)
          if(Math.abs(input.y||0)>.45)spin=input.y>0?1:-1
          if(phase==='aim'&&(input.press||input.held)){phase='charge';charge=0}
          if(phase==='charge') {
            if(input.held&&!input.release)charge+=dt
            power=1-Math.abs((charge*.76)%2-1)
            if(input.release||!input.held) {
              phase='draw';timer=0
              active.vx=launch(power)*sin(angle);active.vz=-launch(power)*cos(angle);active.spin=spin
            }
          }
        } else if(phase==='draw') {
          swept=!!input.held&&!active.out&&hypot(active.vx,active.vz)>.07
          const n=Math.max(1,Math.ceil(dt*100)),h=dt/n
          for(let j=0;j<n;j++) {
            for(const s of stones) {
              if(s.out)continue
              integrate(s,h,s===active&&swept)
              if(outside(s)) {s.out=true;s.mesh.visible=false;s.vx=s.vz=0}
              else {
                s.mesh.rotation.y-=s.spin*h*hypot(s.vx,s.vz)*.34
              }
            }
            for(let i=0;i<stones.length;i++)for(let k=i+1;k<stones.length;k++){
              if(stones[i].out||stones[k].out)continue
              if(impact(stones[i],stones[k]))hit=true
            }
          }
          for(const s of stones)s.mesh.position.set(s.x,ice,s.z)
          if(stones.every(s=>s.out||hypot(s.vx,s.vz)<.025)) {
            phase='settled';timer=0
          }
        } else if(phase==='settled'&&timer>1.98) {
          if(stones.length===3)phase='done'
          else prepare()
        }
      }
      const aiming=phase==='aim'||phase==='charge', flying=phase==='draw'
      const score=stones.reduce((sum,s)=>sum+points(s),0)
      const distance=hypot(active.x,active.z-tee)
      guide.line.visible=aiming
      if(aiming) {
        const p=phase==='aim'?.70:power, key=[p,angle,spin,stones.length].join(',')
        if(key!==previousGuide){guideTrajectory(guide,p,angle,spin);previousGuide=key}
        active.mesh.rotation.y=-angle
      }else guide.end.visible=false
      brush.update(swept,aiming?0:timer,active.x,active.z,angle,dt)
      const stat='第 '+stones.length+' / 3 壶  ·  '+score+' 分  ·  '+(
        aiming?((spin===1?'右旋 ':'左旋 ')+metric(power)+'%'):active.out?'出界':distance.toFixed(1)+' m')
      const hint=phase==='aim'?'左右瞄准 · 前后换旋向 · 按住动作键蓄力':
        phase==='charge'?'参考力度 70% · 松开发壶':
        flying?(swept?'扫冰中 · 松开恢复阻力':hit?'碰撞！':active.out?'冰壶出界':'按住动作键扫冰，延长滑距'):
        active.out?'本壶出界':points(active)===100?'正中圆心，100 分！':'本壶 '+points(active)+' 分'
      let camera,target
      if(aiming) {
        camera=V(ox+.386,2.19,hack+3.08)
        target=V(ox+Math.tan(angle)*7,.137,hack-6.41)
      } else {
        const u=flying?clamp((timer-.05)*2.3):1
        const high=clamp((50-active.z)/7)
        const followZ=Math.max(active.z,tee-.35)
        const x=ox+active.x*(1-.82*high)
        camera=V(lerp(ox+.386,x+.66*(1-high),u),lerp(2.19,1.31+3.62*high,u),followZ+lerp(3.08,2.24,u))
        target=V(lerp(ox+Math.tan(angle)*7,x,u),.137,followZ-lerp(6.41,1.45-.995*high,u))
      }
      const lean=aiming?0:flying?clamp(timer*1.92):1
      const position=V(ox-.236,ice,hack+.592-.46*lean)
      return {position,mode:aiming||flying&&timer<1.12?'curl':'idle',yaw:-angle,
        stones,swept,brushTime:aiming?0:timer,angle,
        camera,target,stat,hint,power:aiming?power:undefined,score,
        progress:(stones.length-1+(aiming?0:flying?clamp((hack-active.z)/(hack-tee)):1))/3,done:phase==='done'}
    }
    function destroy(){
      scene.remove(root)
      brush.destroy()
      const geos=new Set()
      root.traverse(o=>{if(o.geometry)geos.add(o.geometry);if(o.isInstancedMesh)o.dispose()})
      geos.forEach(g=>g.dispose());mat.dispose();lit.dispose()
    }
    return {update,destroy}
  }
}

// Remote sheets only render a snapshot. Only the thrower's simulation resolves
// impacts and scores, and no aiming aids are shown to other players.
export function curlingReplica(parent,index){
  const root=new T.Group()
  root.position.x=lane(index)
  parent.add(root)
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.325,metalness:.171})
  const lit=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
  const stone=stoneTemplate(colors[index]).build(root,mat,'Remote curling stone')
  const stones=[stone,stone.clone(),stone.clone()]
  root.add(stones[1],stones[2])
  const brush=sweeper(root,mat,lit,index)
  return {root,update(dt,swept,t,angle,count,coords){
    for(let i=0;i<3;i++){
      const x=coords[i*3],z=coords[i*3+1]
      const mesh=stones[i]
      mesh.visible=i<count&&z>0
      mesh.position.set(x,ice,Math.abs(z))
      mesh.rotation.y=coords[i*3+2]
    }
    const {x,z}=stones[count-1].position
    brush.update(swept,t,x,z,angle,dt)
  }}
}
