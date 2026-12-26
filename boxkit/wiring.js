import * as T from 'three'
import {contains} from './cutgeometry.js'

const red=0xde382d,blue=0x205686,amber=0xef9416
// Offset from actual binding post, then preferred position of its enlarged socket.
// All coordinates stay in the paper panel's own front-facing frame.
const posts=[
 ['M+','motor','马达正极',red,.412,.145,.165,.59,.335],
 ['M-','motor','马达负极',blue,.412,-.145,.165,.81,-.693],
 ['B+','battery','电池正极',red,.467,.143,.196,.18,.515],
 ['B-','battery','电池负极',blue,.467,-.143,.196,.18,-.515],
 ['S1','switch','开关 1',amber,-.242,0,.134,-.19,.404],
 ['S2','switch','开关 2',amber,.242,0,.134,.385,.385]
]
const ids=posts.map(a=>a[0])
const names=Object.fromEntries(posts.map(([id,,label])=>[id,label]))
const other=id=>id[0]+(id[1]==='+'?'-':'+')
const equal=([a,b],[c,d])=>a===c&&b===d||a===d&&b===c

// A valid loop visits battery, switch and motor exactly once. Enumerating
// its eight orientations also ensures every accepted partial loop can finish.
const circuits=[]
for(const b of ['B+','B-'])for(const m of ['M+','M-'])for(const swap of [false,true]){
 const [a,c]=swap?['S2','S1']:['S1','S2']
 circuits.push({wires:[[b,a],[c,m],[other(m),other(b)]],direction:b[1]===m[1]?1:-1})
}
const copyWires=links=>links.map(pair=>pair.slice())
export function standardWires(){return copyWires(circuits[0].wires)}
const solutions=wires=>circuits.filter(c=>wires.every(w=>c.wires.some(pair=>equal(pair,w))))
function mounted(p){
 return ['battery','motor','switch'].every(k=>Array.isArray(p?.power?.[k])&&p.power[k].length>=2&&p.power[k].slice(0,2).every(Number.isFinite))
}

export function wireState(p){
 const fail=reason=>({ready:false,reason,wires:[],direction:0,next:null,free:[]})
 if(!mounted(p))return fail('请在车身装齐电池、马达和开关')
 // Saves made before individual wires only stored a connected boolean.
 const raw=p.power.wires??(p.power.wired?standardWires():[])
 if(!Array.isArray(raw)||raw.length>3||raw.some(w=>!Array.isArray(w)||w.length!==2||w.some(id=>!ids.includes(id))))return fail('导线数据不完整，请重新接线')
 const wires=copyWires(raw),used=wires.flat(),c=solutions(wires)[0]
 if(!c||new Set(used).size!==used.length)return fail('接线有冲突，请重新接线')
 const next=c.wires.find(pair=>!wires.some(w=>equal(pair,w)))?.slice()||null
 const reason=next?'连接'+names[next[0]]+'和'+names[next[1]]:''
 return {ready:!next,reason,wires,direction:next?0:c.direction,next,free:ids.filter(id=>!used.includes(id))}
}
export function connect(p,fromId,toId){
 const s=wireState(p)
 if(!s.ready&&!s.next)return s.reason
 const wire=[fromId,toId]
 if(!wire.every(id=>ids.includes(id)))return '请选择标出的接线柱'
 if(fromId===toId)return '请选择另一个接线柱'
 if(s.wires.some(w=>equal(w,wire)))return '这两个接线柱已经连好了'
 if(wire.some(id=>!s.free.includes(id)))return '这个接线柱已有导线，先拆下再接'
 if(fromId[0]===toId[0])return fromId[0]==='B'?'电池正负极直连会短路':'请连接两个不同的部件'
 s.wires.push(wire)
 if(!solutions(s.wires).length){
   if(wire.some(id=>id[0]==='B')&&wire.some(id=>id[0]==='S'))return '合闸会让电池短路，请接到马达'
   return '这会绕过一个部件，请把三个部件串成一圈'
 }
 Object.assign(p.power,{wires:s.wires,wired:s.wires.length===3,on:false})
 return ''
}
export function disconnect(p,index){
 const {wires}=wireState(p)
 if(!Number.isInteger(index)||index<0||index>=wires.length)return '请点选要拆下的导线'
 wires.splice(index,1)
 Object.assign(p.power,{wires,wired:false,on:false})
 return ''
}

const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
function obstacles(p){
 const out=[[p.power.motor,.45],[p.power.battery,.376],[p.power.switch,.263]]
 for(const h of p.bores||[])if(h.shaft)out.push([h.xy,Math.max(.16,h.gear?.45:0,h.wheel?.outer??h.wheel?.radius??0)])
 return out
}
export function terminals(p){
 if(!mounted(p))return []
 const decided=[],blocks=obstacles(p)
 for(const [id,key,label,color,sx,sy,sz,dx,dy] of posts){
   const [x,y]=p.power[key],origin=[x+sx,y+sy,sz],ideal=[x+dx,y+dy]
   let xy,best=Infinity
   // In a custom build a wheel, gear or other socket may occupy the usual
   // spot. Try a fan of nearby positions before allowing any overlap.
   function tryXY(a){
     let cost=dist(a,ideal)
     if(cost>=best)return
     for(const [center,r] of blocks)cost+=Math.max(0,r+.164-dist(a,center))*22
     for(const q of decided)cost+=Math.max(0,.458-dist(a,q.xy))*45
     if(p.r&&!contains(p.r,a))cost+=2
     if(cost<best){best=cost;xy=a}
   }
   tryXY(ideal)
   if(best>.002)for(const radius of [.27,.445,.64,.84])for(let i=0;i<24;i++){
     const a=i*Math.PI/12
     tryXY([origin[0]+radius*Math.cos(a),origin[1]+radius*Math.sin(a)])
   }
   decided.push({id,xy,z:.731,label,color,origin,key})
 }
 return decided
}

const dark=0x263849,ivory=0xfff8db,brass=0xe5ad48
const socketZ=.465
function solid(parent,geometry,color,x=0,y=0,z=0,flat=false){
 const material=flat?new T.MeshBasicMaterial({color,toneMapped:false}):new T.MeshStandardMaterial({color,roughness:.43,metalness:color===brass?.54:.075})
 const o=new T.Mesh(geometry,material)
 o.position.set(x,y,z)
 o.castShadow=o.receiveShadow=!flat
 parent.add(o)
 return o
}
function tube(parent,path,color,r,n=32){
 return solid(parent,new T.TubeGeometry(path,n,r,9,false),color)
}
function disc(parent,r,z,h,color){
 return solid(parent,new T.CylinderGeometry(r,r,h,28).rotateX(Math.PI/2),color,0,0,z)
}
function post(parent,p,t){
 const [a,b,c]=t.origin
 const plug=new T.Group()
 plug.position.set(...t.xy,socketZ)
 plug.userData.carHit={pid:p.id,kind:t.key,xy:p.power[t.key]}
 parent.add(plug)
 const start=new T.Vector3(a,b,c),end=plug.position.clone()
 end.z-=.032
 // The first bend clears the battery frame and, on the motor, exits
 // outside the pinion before it rises to the front of the model.
 const lift=new T.Vector3(a+(t.id[0]==='M'?.128:0),b,.398)
 const path=new T.CatmullRomCurve3([start,new T.Vector3(a,b,c+.048),lift,end])
 const lead=tube(parent,path,t.color,.018,20)
 lead.userData.carHit=plug.userData.carHit
 disc(plug,.085,-.033,.054,dark)
 disc(plug,.077,-.009,.026,t.color)
 disc(plug,.047,.006,.013,brass)
 disc(plug,.029,.014,.006,dark)
 return plug
}
function wireColor(pair){
 return pair.includes('B+')?red:pair.includes('B-')?blue:amber
}
// The three routes use separate depth layers between the tallest device
// and the inner surface of the front wheel. Bow the cable around sockets
// and rotating shafts without changing either end's mounting point.
function cablePath(p,terms,a,b,index){
 const [x,y]=a.xy,dx=b.xy[0]-x,dy=b.xy[1]-y
 const z=.517+index*.078, vertical=Math.abs(dx)<Math.abs(dy)
 const sign=(a.id.endsWith('-')||b.id.endsWith('-'))?-1:1
 const nominal=sign*Math.min(.315,.151*Math.hypot(dx,dy))
 const blocks=terms.filter(t=>t!==a&&t!==b).map(t=>[t.xy,.209,2])
 blocks.push([p.power.motor,.151,120])
 for(const h of p.bores||[])if(h.shaft)blocks.push([h.xy,.151,120])
 function point(u,bow){
   const h=4*u*(1-u)*bow
   return [x+dx*u+(vertical?h:0),y+dy*u+(vertical?0:h)]
 }
 let bend=nominal,best=Infinity
 for(const bow of [nominal,0,.135,-.135,.23,-.23,.315,-.315,.41,-.41,.565,-.565,.755,-.755,.95,-.95]){
   let cost=Math.abs(nominal-bow)*.09
   if(cost>=best)continue
   for(let j=1;j<30&&cost<best;j++){
     const q=point(j/30,bow)
     for(const [center,r,weight] of blocks)cost+=Math.max(0,r-dist(q,center))*weight
   }
   if(cost<best){best=cost;bend=bow}
   if(!cost)break
 }
 const pts=[new T.Vector3(x,y,socketZ+.021)]
 for(let j=0;j<=8;j++)pts.push(new T.Vector3(...point(j/8,bend),z))
 pts.push(new T.Vector3(...b.xy,socketZ+.021))
 return new T.CatmullRomCurve3(pts)
}
export function addWires(mesh,p){
 const terms=terminals(p)
 if(!terms.length)return
 const sockets=Object.fromEntries(terms.map(t=>[t.id,post(mesh,p,t)]))
 wireState(p).wires.forEach((pair,index)=>{
   const [a,b]=pair.map(id=>terms.find(t=>t.id===id))
   const color=wireColor(pair)
   const wire=tube(mesh,cablePath(p,terms,a,b,index),color,.031,52)
   const hit={pid:p.id,kind:'wire',index,xy:[0,0]}
   wire.userData.carHit=hit
   for(const id of pair){
     disc(sockets[id],.047,.025,.027,color).userData.carHit=hit
     disc(sockets[id],.039,.04,.012,brass).userData.carHit=hit
   }
 })
}
function symbol(g,id){
 const ink=id[0]==='S'?dark:0xffffff
 const bar=(x,y,w,h,angle=0)=>{
   const o=solid(g,new T.PlaneGeometry(w,h),ink,x,y,.009,true)
   o.rotation.z=angle
 }
 switch(id[1]){
   case '+':bar(0,0,.036,.139);bar(0,0,.139,.036);break
   case '-':bar(0,0,.135,.036);break
   case '1':bar(.006,0,.033,.137);bar(-.017,.046,.056,.029,.53);bar(0,-.055,.093,.028);break
   case '2':bar(0,.055,.091,.029);bar(.034,.036,.03,.05);bar(0,0,.112,.031,.56);bar(-.034,-.04,.03,.052);bar(0,-.055,.099,.029);break
 }
}
export function terminalMarks(p,selectedId,tip){
 const g=new T.Group(),terms=terminals(p),s=wireState(p)
 const from=terms.find(t=>t.id===selectedId&&s.free.includes(t.id))
 for(const t of terms){
   const marker=new T.Group(),used=!s.free.includes(t.id),active=t===from
   const valid=from&&!used&&!active&&solutions([...s.wires,[t.id,from.id]]).length>0
   marker.name=t.id
   marker.position.set(...t.xy,t.z)
   marker.scale.setScalar(used?.73:active?1.12:1)
   g.add(marker)
   const ring=(inner,outer,z,color)=>solid(marker,new T.RingGeometry(inner,outer,36),color,0,0,z,true)
   ring(0,.159,0,dark)
   ring(0,.146,.002,active?0xffdc44:valid?0x48ffd5:used?0x98c2ac:ivory)
   ring(0,.113,.004,t.color)
   if(active||valid)ring(.167,.183,.006,active?0xffdb26:0x00897a)
   symbol(marker,t.id)
 }
 if(from&&tip?.length>=3&&tip.every(Number.isFinite)){
   const a=new T.Vector3(...from.xy,.7),b=new T.Vector3(...tip)
   if(a.distanceTo(b)>.07){
     const mid=a.clone().lerp(b,.5)
     mid.y-=Math.min(.18,.105*a.distanceTo(b));mid.z=Math.max(.668,mid.z)
     tube(g,new T.QuadraticBezierCurve3(a,mid,b),from.color,.03,28)
     solid(g,new T.SphereGeometry(.048,14,8),brass,...tip)
   }
 }
 return g
}
