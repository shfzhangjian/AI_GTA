import * as T from 'three'
import {readImpact,packImpact,validImpact} from './impacts.js'
import {createPerson} from './people.js'
import {equipment} from './tracks.js'
import {curlingReplica} from './curling.js'
import {replayTargetHits} from './sports.js'
import {colors,css,texture,V,pi,clamp,gap,lerp,makeShadow} from './shared.js'

// The pose vocab is fixed on the wire. A peer can only choose a known action.
// First 11 fields: xyz, yaw, pose, speed, steer, game, pitch, floor y, done.
// The remaining values describe a ride seat, curling sheet or snowball.
const poses=['idle','walk','run','jump','wave','ski','tube','skate','sit','ride','rideWave','curl','aim','throw']
const seats=id=>id===4||id===5
const fine=x=>Number.isFinite(x)?Math.round(x*1000)/1000:0
const fmtName=value=>typeof value==='string'?Array.from(value.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,'').trim()).slice(0,12).join(''):''
const int=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b
function sample(p){
  const s=p.state, id=p.run&&s?p.run.g.id:-1, avatar=p.person.root
  const riding=seats(id), done=!!p.done
  const action=done&&riding?'idle':id===-1?p.mode:s.mode
  const a=[...avatar.position,gap(avatar.rotation.y,0),Math.max(0,poses.indexOf(action)),
    done?p.state?.coasting||0:id<0?p.groundSpeed??p.speed:s.speed||0,p.turn||0,id,avatar.rotation.x,p.shade.position.y-.035,+done]
  if(id<4)a.push(p.motion?.tuck||0,p.motion?.brake||0,p.motion?.acceleration||0)
  if(id===2||id===3)packImpact(p,a)
  if(riding) a.push(s.boardingTime%(id===4?50:10),s.elapsed)
  if(id===6){
    a.push(+s.swept,s.brushTime,s.angle,s.stones.length)
    for(let j=0;j<3;j++){
      const stone=s.stones[j]
      if(stone)a.push(stone.x,stone.out?-stone.z:stone.z,gap(stone.mesh.rotation.y,0))
      else a.push(0,0,0)
    }
  }
  if(id===7)a.push(+!!s.projectile,...(s.projectile||[0,0,0]),...s.hitTimes)
  return a.map(fine)
}
function valid(a){
  if(!Array.isArray(a)||a.length<11||a.length>24||!a.every(x=>Number.isFinite(x)&&Math.abs(x)<=700))return false
  const id=a[7]
  if(!int(id,-1,7)||!int(a[4],0,poses.length-1)||!int(a[10],0,1)||Math.abs(a[3])>3.15||
     Math.abs(a[6])>1.01||a[5]<(id<0?-8:0)||a[5]>36||Math.abs(a[8])>1.6||Math.abs(a[9])>80||
     Math.abs(a[0])>180||a[1]<-1||a[1]>65||a[2]<-535||a[2]>115)return false
  if(seats(id))return a.length===13&&a[12]>=0&&a[12]<=51
  if(id===6){
    if(a.length!==24||!int(a[11],0,1)||!int(a[14],1,3)||Math.abs(a[13])>.15)return false
    for(let j=0;j<a[14];j++){
      const x=a[15+3*j],z=Math.abs(a[16+3*j])
      if(Math.abs(x)>3||z>79||z<37)return false
    }
    return true
  }
  if(id===7)return a.length===18&&int(a[11],0,1)&&(a[11]===0||
    (Math.abs(a[12])<=19&&a[13]>=0&&a[13]<10&&a[14]>=81&&a[14]<105))
  return a.length===11||(a.length===14||validImpact(a))&&a[11]>=0&&a[11]<=1&&a[12]>=0&&a[12]<=1&&Math.abs(a[13])<=20
}

function tag(i,name){
  const accent=css(colors[i]),text=name||'游客'
  const width=Math.min(590,Math.max(218,Math.ceil(133+Array.from(text).reduce((n,c)=>n+(c.codePointAt(0)>255?43:26),0))))
  const map=texture(width,100,(g,w)=>{
    g.fillStyle='rgba(5,21,48,.89)';g.strokeStyle=accent;g.lineWidth=3
    g.beginPath();g.roundRect(3,3,w-6,79,32);g.fill();g.stroke()
    g.fillStyle=accent;g.beginPath();g.moveTo(w*.5-13,82);g.lineTo(w*.5,99);g.lineTo(w*.5+13,82);g.fill()
    g.textAlign='center';g.textBaseline='middle'
    g.font='bold 41px Arial';g.fillText('P'+(i+1),53,45)
    g.fillStyle='#fff';g.font='bold 40px "Microsoft YaHei", sans-serif';g.fillText(text,(w+76)/2,44,w-126)
  })
  const sprite=new T.Sprite(new T.SpriteMaterial({map,depthTest:true,depthWrite:false,toneMapped:false,fog:false}))
  sprite.layers.set(5)
  sprite.name='Room tag P'+(i+1)
  sprite.center.set(.5,0)
  sprite.renderOrder=4
  sprite.userData.ratio=width/100
  return sprite
}
function dropTag(p){
  if(!p.tag)return
  p.tag.removeFromParent()
  p.tag.material.map.dispose()
  p.tag.material.dispose()
  p.tag=null
}

// Pool one rig per room slot. Leave/rejoin does not build new skeletons or meshes.
export function createRemotes(scene,land){
  const peers=[],pool=[]
  const ball=new T.SphereGeometry(.149,9,7),snow=new T.MeshBasicMaterial({color:0xf3ffff})
  function create(i){
    const color=colors[i],person=createPerson(i,color),root=new T.Group(),gear=equipment(color)
    const shade=makeShadow(root,land.shTex),projectile=new T.Mesh(ball,snow)
    root.name='LAN P'+(i+1)
    root.add(person.root,...gear,projectile)
    return {i,root,person,pos:person.root.position,gear,color,shade,projectile,yaw:0}
  }
  function remove(p){
    p.root.removeFromParent()
    dropTag(p)
    p.a=p.b=null
    peers.splice(peers.indexOf(p),1)
  }
  function clear(){while(peers.length)remove(peers[0])}
  function sync(members,me){
    const list=new Map()
    for(const m of members||[])if(int(m?.id,0,3)&&m.id!==me)list.set(m.id,fmtName(m.name))
    for(const p of peers.slice())if(!list.has(p.i))remove(p)
    for(const [id,name] of list){
      const p=pool[id]??=create(id)
      if(!peers.includes(p)){
        p.pos.set((id-1.5)*1.03,0,16.7);p.yaw=0
        p.person.root.rotation.set(0,0,0)
        p.person.root.visible=true;p.projectile.visible=p.shade.visible=false
        for(const obj of p.gear)obj.visible=false
        if(p.curl)p.curl.root.visible=false
        p.mode='idle';p.game=-1;p.age=0;p.reaction=null
        scene.add(p.root);peers.push(p)
      }
      if(!p.tag||p.name!==name){
        dropTag(p)
        p.name=name;p.tag=tag(id,name);p.tag.visible=false;p.root.add(p.tag)
      }
    }
  }

  // Blend consecutive packets over one send interval. Keep prediction short so
  // a stalled connection cannot carry a rider through a wall.
  function push(id,state){
    const p=peers.find(r=>r.i===id)
    if(!p||!valid(state))return false
    const before=p.b
    const snap=!before||state[7]!==before[7]||state[10]!==before[10]||p.age>.32||
      Math.hypot(state[0]-before[0],state[1]-before[1],state[2]-before[2])>6
    p.interval=clamp(p.age,.035,.135)
    p.b=state.slice();p.a=snap?p.b:before;p.age=0;p.fresh=true
    return true
  }
  function interpolate(p,dt,t){
    const {a,b,gear,person,pos,projectile,shade}=p
    if(!b){person.update('idle',t);return}
    const id=b[7],done=b[10]===1
    const f=clamp(p.age/p.interval,0,1+Math.min(.64,.042/p.interval))
    const mix=k=>lerp(a[k],b[k],f)
    const mode=poses[b[4]]
    pos.set(mix(0),mix(1),mix(2))
    p.mode=mode;p.game=id;p.yaw=a[3]+gap(b[3],a[3])*f
    // Recover the occupied cabin or deer from the boarding phase. Anchoring
    // at the local machine's current angle also compensates for network lag.
    if(seats(id)&&!done){
      const wheel=id===4,machine=wheel?land.wheel:land.carousel
      const period=wheel?50:10,elapsed=b[12],phase=b[11]
      const start=phase+period*Math.round((t-elapsed-phase)/period)
      const seat=machine.ride(p.i,t-start,start)
      pos.copy(machine.root.localToWorld(seat.position))
      p.yaw=seat.yaw+machine.root.rotation.y
    }
    const winter=id===2||id===3
    const roll=winter&&b.length>=15?(a.length>=15?mix(14):b[14]):0
    person.root.rotation.set(mix(8),p.yaw,roll,'YXZ')
    p.reaction=winter?readImpact(b,p.age):null
    const motion={activity:id,air:id===2?Math.max(0,pos.y-mix(9)-.096):id<0?Math.max(0,pos.y):0}
    motion.impact=p.reaction
    if(id<4&&b.length>=14){motion.tuck=b[11];motion.brake=b[12];motion.acceleration=b[13]}
    person.update(mode,t,b[5],b[6],motion)
    shade.visible=!seats(id)
    shade.position.set(pos.x,mix(9)+.035,pos.z)
    shade.rotation.set(-pi/2+mix(8),p.yaw,0,'YXZ')
    for(let j=0;j<3;j++){
      const g=gear[j];g.visible=j===id
      if(g.visible){
        g.position.set(pos.x,pos.y-[.281,.31,.096][j],pos.z)
        g.rotation.copy(person.root.rotation)
        if(id===2)g.position.set(0,-.096,0).applyQuaternion(g.quaternion).add(pos)
      }
    }
    projectile.visible=id===7&&!!b[11]
    if(id===7){
      if(p.fresh)replayTargetHits(scene,p.i,t,b.slice(15,18))
      if(projectile.visible){
        if(a[11])projectile.position.set(mix(12),mix(13),mix(14))
        else projectile.position.fromArray(b,12)
      }
    }
    if(id===6){
      p.curl??=curlingReplica(p.root,p.i)
      const coords=b.slice(15,24)
      for(let j=0;j<b[14];j++){
        const k=15+j*3
        if(j<a[14]&&b[k+1]*a[k+1]>0){
          coords[j*3]=mix(k)
          coords[j*3+1]=mix(k+1)
          coords[j*3+2]=a[k+2]+gap(b[k+2],a[k+2])*f
        }
      }
      p.curl.update(dt,b[11]===1,b[12]>0?b[12]+Math.min(.12,p.age):0,b[13],b[14],coords)
    }
    if(p.curl)p.curl.root.visible=id===6
    p.fresh=false;p.age+=dt
  }
  const projected=V()
  function update(dt,t,camera){
    for(const p of peers)interpolate(p,dt,t)
    if(camera)placeLabels(camera)
  }
  function placeLabels(camera){
    if(!peers.length)return
    camera.layers.enable(5)
    camera.updateMatrixWorld()
    const labels=[]
    for(const p of peers){
      const {tag,person,mode,pos}=p
      const lift=(mode==='tube'||mode==='sit'||mode.startsWith('ride'))?1.2:mode==='curl'?1.33:mode==='ski'?1.65:2.01
      const fall=p.reaction?.fall
      tag.position.set(pos.x,pos.y+(fall?Math.max(.82,person.bones[1].position.y+.5):lift),pos.z)
      const depth=-projected.copy(tag.position).applyMatrix4(camera.matrixWorldInverse).z
      person.root.visible=depth>.61||camera.position.distanceTo(pos)>2.35
      tag.visible=depth>1.6&&depth<88
      if(!tag.visible)continue
      const h=depth*.049*Math.tan(camera.fov*pi/360)/.59
      tag.scale.set(h*tag.userData.ratio,h,1)
      tag.material.opacity=clamp((88-depth)/16)*clamp((depth-1.6)/.9)
      projected.applyMatrix4(camera.projectionMatrix)
      labels.push({tag,h,depth,x:projected.x,y:projected.y,r:tag.userData.ratio*.042/camera.aspect})
    }
    labels.sort((a,b)=>a.depth-b.depth)
    for(let i=1;i<labels.length;i++){
      const l=labels[i]
      for(let step=0;step<i;step++){
        if(!labels.slice(0,i).some(q=>Math.abs(l.y-q.y)<.092&&Math.abs(q.x-l.x)<l.r+q.r))break
        l.tag.position.y+=1.19*l.h;l.y+=.098
      }
    }
  }
  return {sample,sync,push,update,clear,peers,placeLabels}
}
