import * as T from 'three'
import {assembly,part,finish,lit,TAU,sides} from './model-forge.js'
import {makeRescueTorso} from './models.js'
import {dropPose,RUNWAYS,HANGARS,BARRIERS,PARKED,TOWER} from './airbridge.js'

const pi=Math.PI,white=0xece7d9,glass=0x1d4053,dark=0x303a3d,yellow=0xe9aa32
const paint=[0x3278b9,0xba3e30]
function batch(fn){
  const root=assembly(),b=part(root)
  fn(b)
  return finish(root)
}
function freighter(b,team,parked){
  const hull=parked?0xe2e4e0:0x939d92,under=parked?0xadb4b4:0x64736d,band=paint[team]
  const long=(x,y,z,fn)=>b.at(x,y,z,pi*.5,0,0,fn)
  long(0,1.65,0,()=>{
    b.lathe(hull,0,0,[[-31,1.05,1.4],[-20,3.2,2.7],[-12,3.95,3.8],[14,3.95,3.8],[21,3.65,3.2],[25,2.9,2.5],[28,1.53,1.35],[28.8,.4,.35]],24)
    b.lathe(glass,0,-1.75,[[19,3,1.93],[22,2.74,1.72],[24.2,2,1.12]],16)
    b.lathe(hull,0,-2.39,[[18,2.92,1.42],[22,2.35,1.17],[23.8,1.82,.58]],16)
  })
  b.shell(under,0,-25,[[1,5,14,1],[3,5,15,1],[5.5,2,11,.8,0,-2],[13,1.1,6,.25,0,-5]])
  b.box(band,0,12.5,-30,1.19,1.42,6.1,.28)
  b.shell(under,0,-30,[[13.1,22,4.5,1],[13.63,21,4,1]])
  b.box(dark,0,-.36,-21.4,4.5,.49,7)
  b.box(under,0,-.67,-21.5,4.87,.27,7)
  for(const s of sides){
    for(let j=0;j<7;j++)b.box(glass,3.93*s,2.15,-11+j*4,.11,.54,.7,.03)
    b.box(band,s*3.93,1.12,0,.11,.53,26)
    b.box(under,s*3.7,-.1,-2,2.64,2.68,17,1.31,.61)
    b.at(0,0,0,0,s<0?pi:0,0,()=>{
      const ring=(x,y,z,w,h)=>[[x,y,z-h*s],[x,y+.82*w,z-h*s*.58],[x,y+w,z+h*s*.35],[x,y+.45*w,z+h*s],[x,y-.19*w,z+h*s*.12]]
      const rings=[ring(1,3.91,3,1.52,6),ring(9,3.96,2,1.24,5.1),ring(31,3.42,-6.4,.57,1.9),ring(33,3.61,-7.1,.34,1.45)]
      if(s===1)rings.forEach(r=>r.reverse())
      b.loft(hull,rings.slice(0,3))
      b.loft(band,rings.slice(2))
      b.box(lit(s===1?0x68fd9e:0xff4734),32.97,3.8,-7*s,.28,.29,.65)
    })
    for(const x of [10,20]){
      const z=x===10?5.68:2
      b.box(under,s*x,3.18,z-2.22,.54,2.65,5.42,.2)
      long(s*x,1.24,z,()=>{
        b.lathe(under,0,0,[[-4,.79],[-1,1.14],[.4,1.33]],16)
        b.lathe(hull,0,0,[[-1.5,1.21],[-.72,1.57],[2.27,1.55],[2.66,1.47]],20)
        b.lathe(dark,0,0,[[2.66,1.34],[2.76,1.32]],20)
        b.cyl(under,0,2.96,0,.4,.59,12,.09)
        for(let i=0;i<15;i++){
          const a=TAU*i/15
          b.rod(0x49565b,[.37*Math.cos(a),2.78,.37*Math.sin(a)],[1.22*Math.cos(a+.19),2.78,1.22*Math.sin(a+.19)],.067,4)
        }
      })
    }
    if(parked)for(const z of [-7,-5.3,-3.6,-1.9,18]){
      const x=s*(z>0?.54:3.3)
      b.cyl(under,x,-2.19,z,.18,1.61)
      b.rod(dark,[x-.42,-2.95,z],[x+.42,-2.95,z],.79,16)
      b.rod(0x757c77,[x-.44,-2.95,z],[x+.44,-2.95,z],.33,12)
    }
  }
}
function harness(b,lift,team){
  b.box(0x574f33,0,.91,-.22,.48,.64,.34,.085,.064)
  // Hands grip the risers or fast rope; the slung rifle clears the legs.
  for(const s of sides){
    b.rod(0x403f2d,[.16*s,.71,.197],[.16*s,1.14,.14],.037,5)
    if(!lift)b.rod(dark,[s*.17,1.19,.05],[s*.26,1.87,-.02],.022,5)
    const knee=[s*.17,.37,(s>0?.14:.06)+(lift?.12:0)]
    const elbow=lift?[.22*s,1.08+s*.13,.19]:[.32*s,1.16,.04]
    const hand=lift?[0,1.25+s*.155,.22]:[.23*s,1.39,.021]
    b.rod(0x37495c,[.18*s,.94,.012],elbow,.094,8,.078)
    b.rod(0x31404b,elbow,hand,.078,8,.053)
    b.box(white,.218*s,1,.037,.13,.159,.17,.035,.026)
    b.box(0x242520,...hand,.129,.144,.14,.022,.013)
    b.rod(0x384a5b,[.103*s,.61,0],knee,.092,8)
    b.rod(0x303741,knee,[.2*s,.129,.02],.086,8,.071)
    b.box(paint[team],knee[0],knee[1],knee[2]+.079,.137,.14,.06,.018,.01)
    b.box(0x272b2e,.20*s,.093,.052,.154,.162,.252,.037,.012)
  }
  b.rod(dark,[-.315,1.08,.12],[-.315,.33,.12],.043,6)
  b.box(0x33404c,-.315,.78,.12,.092,.34,.131,.017)
  b.box(0x171b1d,-.315,.72,.213,.091,.084,.21,.019)
}
function canopy(b,team){
  const base=team?0x8d895b:0xb1b7a4
  const point=(a,h,r)=>[Math.cos(a)*r,h,Math.sin(a)*r]
  for(let i=0;i<24;i++){
    const a=i*TAU/24,end=(i+1)*TAU/24
    const panels=[[3.1,.39],[2.91,1.77],[2.43,2.94],[1.58,3.89],[.62,4.35],[0,4.36]]
    const c=i%6===0?paint[team]:i%2===0?base:team?0xa39f72:0xc3caba
    for(let j=1;j<panels.length;j++){
      const [h,r]=panels[j-1],[h2,r2]=panels[j]
      const mid=(x,y)=>point((a+end)/2,x+.046,y*1.036)
      const l=[point(a,h,r),mid(h,r),mid(h2,r2),point(a,h2,r2)],v=[mid(h,r),point(end,h,r),point(end,h2,r2),mid(h2,r2)]
      for(const row of [l,v]){b.face(c,row);b.face(c,row.reverse())}
    }
    b.rod(0x5d5943,[Math.cos(a)>.001?.26:-.26,-6.15,-.02],point(a,0,4.36),.011,3)
    b.rod(dark,point(a,0,4.36),point(end,0,4.36),.024,4)
  }
}
const taxi=[-1190,-537,0,537,1190]
export function airportPaved(x,z){
  return Math.abs(x)<560&&Math.abs(z)<199||Math.abs(x)<1361&&Math.abs(Math.abs(z)-350)<25||
    Math.abs(x)<1201&&Math.abs(Math.abs(z)-249)<12||taxi.some(i=>Math.abs(x-i)<11)&&Math.abs(z)<350
}
function paving(b){
  const mark=(x,z,w,d,c=white,h=.057)=>b.face(c,[[x-w/2,h,z-d/2],[x-w/2,h,z+d/2],[x+w/2,h,z+d/2],[x+w/2,h,z-d/2]])
  for(const x of taxi){
    mark(x,0,21,700,0x676969,.016)
    mark(x,0,.33,675,yellow,.041)
  }
  for(const z of RUNWAYS){
    const s=Math.sign(z)
    mark(0,249*s,2401,23,0x686969,.019)
    mark(0,249*s,2380,.35,yellow,.043)
    mark(0,z,2720,48,0x434748,.033)
    for(let x=-1110;x<=1110;x+=42)mark(x,z,23,.95)
    for(const side of sides){
      mark(0,z+22*side,2720,.65)
      for(let x=-1340;x<1350;x+=24)b.box(lit(0xffeabc),x,.24,z+24*side,.39,.46,.39)
      for(let j=1;j<=8;j++)mark(side*1305,z+(j-4.5)*5.15,39,2.8)
      for(const t of sides){
        mark(side*1070,z+t*12,52,5.6)
        for(let j=0;j<5;j++)mark(side*(970-92*j),z+t*10,23,2.18)
      }
      for(let j=0;j<35;j++)mark(side*(1040+j*3),z+Math.sin(j*43)*8,110+57*Math.cos(j*21),.38,0x343839,.048)
    }
  }
  for(let i=-20;i<20;i++)for(let j=-7;j<7;j++){
    const x=i*28+14,z=j*28+14
    const c=[0x828481,0x878783,0x8c8b85,0x898986,0x8a8b85][Math.abs((i*173+j*37+i*j*5)%5)]
    mark(x,z,28,28,c,.031)
    mark(x-14,z,.092,28,0x565b59,.046)
    mark(x,z-14,28,.092,0x565b59,.046)
  }
  for(const s of sides){
    mark(0,s*193,1120,.68,yellow)
    mark(0,s*188,1120,.39,white)
    mark(0,s*11,1120,.38,yellow)
    for(let x=-550;x<558;x+=14)mark(x,s*8,7,.23)
    for(let x=-504;x<=512;x+=84){
      mark(x,s*101,.31,178,yellow)
      mark(x+19,s*55,38,.31,yellow)
    }
  }
  for(const [x,z] of [[-97,95],[309,87],[263,116],[203,132],[-200,-88]]){
    mark(x,z,24,24,0x596161,.079)
    for(const side of sides)mark(x+side*3,z,1.49,10,white,.105)
    mark(x,z,6,1.33,white,.105)
    for(let j=0;j<32;j++){
      const a=j*TAU/32
      b.at(x,.13,z,0,a,0,()=>b.box(yellow,0,0,10.4,2.15,.017,.57))
    }
  }
}
function terminal(b){
  const {x,z}=TOWER
  b.at(x,0,z,0,.26,0,()=>{
    b.box(0x868782,0,3.25,0,16,6.5,16,1)
    b.cyl(0xbcbdb3,0,16,0,5,27,8,3)
    for(let j=0;j<8;j++)b.at(0,0,0,0,j*pi*.25,0,()=>{
      b.box(dark,0,17,3.73,1.74,22,.35)
      for(let i=0;i<6;i++)b.box(glass,0,9+i*2.4,4.22,1.47,1.35,.28)
      b.rod(0xb7b8ae,[0,28.8,6.51],[0,34.9,8.76],.26,6)
      b.box(lit(0xd9e8e3,.29),0,34.9,8.43,3.88,.21,.34)
    })
    b.lathe(0x646963,0,0,[[24,4],[28,7.3],[29,7.3]],8)
    b.lathe(glass,0,0,[[29,6.6],[34,8.5]],8)
    b.cyl(0xe2e3d7,0,34.5,0,9,1.17,8)
    b.cyl(dark,0,35.7,0,4.1,1.81)
    b.cyl(white,0,38,0,.23,6)
    b.box(lit(0xff3014,3),0,41.1,0,.57,.6,.57)
  })
  for(const [x,z,w,d] of HANGARS){
    const front=-Math.sign(z)
    b.at(x,0,z,0,front===1?0:pi,0,()=>{
      b.box(0xb1b1a3,0,7.6,0,w,15.2,d)
      b.shell(0x68787b,0,0,[[15,w+2,d+1],[20.4,2,d+1]])
      for(const s of sides){
        b.box(dark,0,8,s*(d*.5+.09),w*.79,15.98,.26)
        for(let j=-4;j<4;j++){
          const xx=(j+.5)*w*.095
          b.box(0x7b8889,xx,7.62,s*(d*.5+.29),w*.092,15.24,.22)
          b.box(0x335a64,xx,10.57,s*(d*.5+.51),w*.09,1.6,.22)
          b.box(0xc99537,xx,2.45,s*(d*.5+.51),w*.092,.6,.22)
        }
        b.box(0x36444b,s*w*.51,13,0,.93,2,d*.95)
        for(let j=-4;j<=4;j++)b.box(0x849190,s*w*.509,7.5,j*d*.11,1.18,15,.54)
        for(let j=0;j<7;j++)b.box(j%2?0xf9b939:dark,s*w*.427,j*1.1+.58,d*.5+.27,1.71,1.11,.57)
        b.box(lit(0xff623f),s*w*.477,16.12,d*.47,.67,1,.67)
      }
    })
  }
  for(const [x,z] of BARRIERS){
    for(let j=-3;j<=3;j++)for(let k=0;k<2;k++){
      b.box(j%2?0x9a8b63:0xb1a379,j*1.07+x,.38+k*.81,z,1.05,.81,1.36,.06,.06)
      b.box(0x60563e,j*1.07+x,.73+k*.81,z,1.09,.07,1.39)
    }
    b.box(0x4c5856,x,1.88,z-1,8,.23,3.8)
    for(const s of sides)b.box(dark,x+s*3,.87,z-2,.16,1.82,.16)
  }
  for(const [x,z,yaw] of PARKED)b.at(x,3.74,z,0,yaw,0,()=>freighter(b,0,true))
}
export function addAirport(parent){
  const root=new T.Group(),geoms=new Set()
  parent.add(root)
  const own=obj=>{
    obj.traverse(c=>{if(c.geometry)geoms.add(c.geometry)})
    return obj
  }
  const surface=own(batch(paving)),site=own(batch(terminal))
  surface.children[0].castShadow=false
  surface.position.y=.024
  root.add(surface,site)
  const planes=paint.map((_,team)=>own(batch(b=>freighter(b,team,false))))
  const chutes=paint.map((_,team)=>own(batch(b=>canopy(b,team))))
  const packs=paint.map((_,team)=>[false,true].map(lift=>own(batch(b=>harness(b,lift,team)))))
  const rope=own(batch(b=>{
    for(const side of sides)b.cyl(0x28251f,side*1.23,-.5,0,.044,1,6)
  }))
  const pool=new Map()
  function show(id,make){
    if(!pool.has(id)){
      const visual=make()
      pool.set(id,visual)
      root.add(visual)
    }
    const obj=pool.get(id)
    obj.visible=true
    return obj
  }
  return {
    update(t,cam,world){
      const a=world.state?.defense?.airport
      if(!a)return
      const time=world.flightTime??world.state.time
      for(const object of pool.values())object.visible=false
      for(const f of a.transports){
        const u=world.units.get(f.id)
        if(!u)continue
        if(f.mode==='cargo'){
          u.root.visible=false
          const m=show('p'+f.id,()=>planes[f.team].clone())
          m.position.copy(u.root.position);m.quaternion.copy(u.root.quaternion)
        }else{
          u.root.visible=true
          u.root.scale.setScalar(1)
          const h=Math.min(1,(time-f.approach+1.32)/1.32,(f.exit-time)/1.16)
          if(h>0){
            const m=show('r'+f.id,()=>rope.clone())
            m.position.copy(u.root.position);m.position.y+=1.42
            m.scale.y=h*m.position.y
          }
        }
      }
      for(const q of a.drops){
        const p=dropPose(q,time),lift=q.mode==='lift'
        const obj=show('s'+q.id,()=>{
          const g=new T.Group(),body=new T.Group(),soldier=makeRescueTorso('infantry',q.team,0,false)
          body.add(soldier,packs[q.team][+lift].clone())
          g.add(body)
          if(!lift)g.add(chutes[q.team].clone())
          return g
        })
        const [body,chute]=obj.children
        body.visible=world.closeup?.dropId!==q.id
        obj.position.set(p.x,p.y,p.z)
        obj.rotation.y=p.yaw
        body.position.z=lift?-.22:0
        if(chute){
          chute.visible=p.open>.001
          chute.position.y=1.85+6.15*p.open
          chute.scale.setScalar(p.open)
          chute.rotation.z=.036*Math.sin(1.4*time+q.id)
          chute.position.x=-6.15*p.open*Math.sin(chute.rotation.z)
        }
      }
      for(const [id,o] of pool)if(!o.visible){o.removeFromParent();pool.delete(id)}
    },
    dispose(){
      root.removeFromParent()
      for(const g of geoms)g.dispose()
      pool.clear()
    }
  }
}
