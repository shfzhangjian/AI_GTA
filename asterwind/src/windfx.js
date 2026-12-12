import * as T from 'three'

const {PI,sin,cos,max,min,pow,abs}=Math,TAU=PI*2
const sat=x=>max(0,min(x,1))
const smooth=x=>sat(x)**2*(3-2*sat(x))
const palette=[
  0xfffee0,0xaeffef,0x28f2df,0x0398bf,0x16479c,0xffce55,0xff8347,0xfa4a4f,
  0xc6a4ff,0x683fa7,0xffffff
].map(h=>new T.Color(h).toArray())

// A single dynamic batch for all the arcs, pressure fronts and flying sparks.
// Projected offsets let the small stars face the camera at any pitch.
export function makeWindFX(scene){
  const limit=19000,g=new T.BufferGeometry()
  const attribute=(size,capacity=limit,ArrayType=Float32Array)=>
    new T.BufferAttribute(new ArrayType(size*capacity),size).setUsage(T.DynamicDrawUsage)
  const xyz=attribute(3),tint=attribute(4),glint=attribute(2),indices=attribute(1,limit*6,Uint16Array)
  g.setAttribute('position',xyz);g.setAttribute('color',tint);g.setAttribute('glint',glint);g.setIndex(indices)
  const m=new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.DoubleSide,
    depthWrite:false,forceSinglePass:true,fog:false,toneMapped:false})
  m.onBeforeCompile=sh=>{
    sh.vertexShader='attribute vec2 glint;\n'+sh.vertexShader.replace('#include <project_vertex>',
      '#include <project_vertex>\nmvPosition.xy += glint; gl_Position=projectionMatrix*mvPosition;')
  }
  const fx=new T.Mesh(g,m)
  fx.name='Wind • ribbons, pressure fronts and sparks'
  fx.renderOrder=6;fx.frustumCulled=false;fx.visible=false;scene.add(fx)
  let n=0,j=0
  function vertex(x,y,z,c,a,u=0,v=0){
    const rgb=palette[c]
    xyz.setXYZ(n,x,y,z);tint.setXYZW(n,rgb[0],rgb[1],rgb[2],sat(a));glint.setXY(n,u,v)
    return n++
  }
  function quad(a,b,c,d){
    const idx=indices.array
    idx[j++]=a;idx[j++]=b;idx[j++]=c;idx[j++]=a;idx[j++]=c;idx[j++]=d
  }
  function kite(x,y,z,length,width,angle,c,a){
    if(n+4>=limit||a<.01)return
    const u=cos(angle),v=sin(angle)
    const k=vertex(x,y,z,10,a,length*u,length*v)
    vertex(x,y,z,c,a,width*v,-width*u)
    vertex(x,y,z,c,0,-.82*length*u,-.82*length*v)
    vertex(x,y,z,c,a,-width*v,width*u)
    quad(k,k+1,k+2,k+3)
  }
  // Radial profiles: translucent turquoise wake, bright crest and fine outer rim.
  const wave=[[0,4,0],[.32,3,.26],[.68,2,.58],[.83,1,.97],[.93,10,1],[.965,2,.87],[1,3,0]]
  const thread=[[0,2,0],[.42,1,.93],[.78,0,1],[1,1,0]]
  const amber=[[0,7,0],[.50,5,.57],[.81,0,.97],[.94,10,1],[1,5,0]]
  const sample={x:0,y:0,z:0,dx:0,dy:0,dz:0,a:0}
  function strip(steps,profile,point){
    const cols=profile.length
    if(n+cols*(steps+1)>=limit)return
    for(let i=0;i<=steps;i++){
      point(i/steps,sample)
      const {x,y,z,dx,dy,dz,a}=sample
      for(let h=0;h<cols;h++){
        const [t,c,f]=profile[h],v=t-1
        const k=vertex(x+v*dx,y+v*dy,z+v*dz,c,f*a)
        if(i&&h)quad(k-cols-1,k-cols,k,k-1)
      }
    }
  }
  function ring(x,y,z,r,width,a,profile=wave,ripple=0,phase=0){
    strip(80,profile,(t,b)=>{
      const angle=TAU*t,q=ripple*sin(3*angle+phase),sx=sin(angle),sz=-cos(angle)
      b.x=x+sx*(r+q); b.y=y+q; b.z=z+sz*(r+q)
      b.dx=width*sx; b.dy=width*.16; b.dz=width*sz
      b.a=a*(.87+.13*cos(5*angle+phase))
    })
  }
  const sparks=[],flashes=[]
  function spark(x,y,z,vx,vy,vz,life,c,size,gravity=1,shimmer=false){
    sparks.push({x,y,z,vx,vy,vz,life,c,size,gravity,shimmer,age:0})
    if(sparks.length>360)sparks.shift()
  }
  const random=Math.random
  function trigger(type,data){
    const {x,y,s,stage=1}=data,z=-s
    const big=type==='defeat',perfect=type==='perfect',hurt=type==='hurt',block=type==='block'
    const colors=big?[8,2,1,9,5]:hurt?[7,6,5]:perfect?[5,0,1]:block?[3,1,10]:[5,0,1,2]
    const strength=big?1.65:perfect?1.28:block?.82:.83+.12*stage
    flashes.push({x,y,z,age:0,c:colors[0],scale:strength,life:big?.40:perfect?.33:.22,
      big,perfect,roll:random()*PI})
    if(flashes.length>12)flashes.shift()
    const count=big?46:perfect?27:block?12:19
    for(let i=0;i<count;i++){
      const a=random()*TAU,q=random()*2-1, v=(2+random()*7)*strength
      const planar=v*Math.sqrt(1-q*q)
      const star=i%4===0
      spark(x,y,z,cos(a)*planar,q*v+(big?2.35:.65),sin(a)*planar,
        (big?.46:.14)+random()*(big?.39:.22),colors[i%colors.length],
        (.051+random()*.116)*strength,big?6:2.6,star)
    }
  }
  function impact(e){
    const t=e.age/e.life,fade=(1-t)**1.4,r=(.13+.79*(1-(1-t)**3))*e.scale
    const {x,y,z,c}=e
    const w=(1-t)*.066*e.scale
    if(e.big||e.perfect)ring(x,y-.17,z,r*1.51,w*7,fade,e.big?wave:amber,.075,t*6)
    // A shattered halo and four-point core are legible even against bright sky.
    for(let i=0;i<=40;i++){
      const a=TAU*i/40, u=cos(a),v=sin(a)
      const k=vertex(x,y,z,c,0,(r-w*2.4)*u,(r-w*2.4)*v)
      vertex(x,y,z,c,fade*.85,r*u,r*v)
      vertex(x,y,z,10,fade,(r+w*.42)*u,(r+w*.42)*v)
      if(i&&i%10>1){quad(k-3,k-2,k+1,k);quad(k-2,k-1,k+2,k+1)}
    }
    for(let i=0;i<8;i++){
      const angle=e.roll+i*PI/4+t*.21,l=(i%2?.49:1)*e.scale*fade
      kite(x,y,z,l,.064*fade*e.scale,angle,c,fade)
    }
    kite(x,y,z,.48*e.scale*fade,.25*e.scale*fade,e.roll,10,fade)
  }

  let last='',previous=-1
  function combo(p,f,t,from){
    const stage=f.stage||1,spin=stage===3,up=stage===2
    const range=spin?3.5:up?3.05:2.95,dir=up?1:-1
    const sweep=spin?TAU+.40:3.66
    const travel=u=>smooth((u-.065)/(spin?.67:.57))
    const head=travel(t),tail=travel(t-(spin?.36:.31))
    const fade=smooth((t-.06)/.19)*smooth((.94-t)/.41)
    if(head-tail<.001)return
    const angle=u=>dir*(sweep*u-(spin?2.46:1.83))
    const height=a=>p.y+1.06+sin(a)*(up?.87:spin?.25:.18)
    const rad=range*(.78+.22*smooth((t-.10)/.25)+.045*sat(t-.35))
    for(let lane=0;lane<4;lane++){
      const ribbon=lane===0,offset=[0,.09,-.39,-.85][lane]
      strip(spin?80:56,lane===3||f.counter&&ribbon?amber:ribbon?wave:thread,(u,b)=>{
        const d=angle(tail+(head-tail)*u),a=d+p.yaw+dir*lane*.044
        const shape=pow(max(.0001,sin(PI*u)),.63)
        const r=rad*(.85+.15*u)+offset+.055*sin(3*d+lane)
        const width=(ribbon?1.06:lane===3?.055:.085)*shape*fade
        b.x=p.x+sin(a)*r; b.z=-p.s-cos(a)*r
        b.y=height(d)+(ribbon?0:.14*sin(2*d+lane*1.8))+.025*lane
        b.dx=sin(a)*width;b.dz=-cos(a)*width;b.dy=width*(.42+(up?.16:.045)*sin(d))
        b.a=fade*min(1,shape*1.83)*(ribbon?.97:.91)
      })
    }
    // Sample emission along the swept arc, independent of render frame rate.
    const samples=spin?48:28
    for(let k=Math.floor(travel(from)*samples);k<Math.floor(head*samples);k++){
      const d=angle(k/samples),a=d+p.yaw,r=rad*(.64+.36*random())
      const v=dir*(1+random()*4)
      spark(p.x+sin(a)*r,height(d),-p.s-cos(a)*r,cos(a)*v,random()*2-.43,sin(a)*v,
        .12+.21*random(),k%4?1:5,.055+random()*.065,2,k%3===0)
    }
  }
  function burst(p,t,from){
    const x=p.x,y=p.y,z=-p.s
    if(t<.39){
      const q=t/.39
      ring(x,y+.27,z,1.77-1.27*q,.15+.16*q,sin(q*PI),thread,.11,t*10)
      for(let i=0;i<12;i++){
        const a=i*TAU/12+t*5,r=.62+(1-q)*1.63
        kite(x+r*cos(a),y+.42+q*.81+.28*sin(4*a),z+r*sin(a),.17,.047,a,i%2?1:5,sin(q*PI))
      }
    }
    if(t<.315)return
    const q=sat((t-.315)/.685),a=smooth(q/.10)*smooth((1-q)/.55)
    const r=.48+5.22*(1-(1-q)**3)
    ring(x,y+.34,z,r,.68,a,wave,.067,q*5)
    ring(x,y+.37,z,r+.11,.087,a,thread,.045,q*7)
    for(let i=0;i<3;i++){
      strip(40,thread,(t,b)=>{
        const angle=q*2.8+2.094*i+2.51*t,v=sin(t*PI),s=sin(angle),c=cos(angle)
        const radius=r*(.54+.38*t)
        b.x=x+radius*s; b.z=z+radius*c; b.y=y+.25+v*(.59+.32*q)+t*.5
        b.dx=s*.20*v; b.dz=c*.20*v; b.dy=.10*v;b.a=.88*a*v
      })
    }
    if(t>=.38&&from<.38)for(let j=0;j<55;j++){
      const a=j*2.4,v=9+random()*13
      spark(x+cos(a)*.55,y+.43,z+sin(a)*.55,cos(a)*v,random()*5,sin(a)*v,
        .31+random()*.31,j%3?1:5,.13,4,j%3===0)
    }
  }
  function dodge(p,t){
    const ca=cos(p.yaw),sa=sin(p.yaw)
    for(let i=0;i<11;i++){
      const angle=i*2.4,drift=sin(PI*t)
      strip(21,thread,(u,b)=>{
        const a=angle+u*.68+t*.88,side=cos(a)*(.43+.21*u)
        const along=.20-(.23*(i%4)+u*(1.48+.17*(i%5)))*drift
        b.x=p.x+side*ca+along*sa
        b.z=-p.s+side*sa-along*ca
        b.y=p.y+.70+.54*sin(a)-.12*u
        const w=.097*sin(PI*u)*drift
        b.dx=w*cos(a)*ca;b.dz=w*cos(a)*sa;b.dy=w*sin(a)+w*.27
        b.a=drift*(1-.66*u)
      })
    }
  }
  function update(dt,p){
    n=0;j=0
    const f=p.fight||{},pose=f.pose||'none',t=sat(f.phase||0),id=pose+f.stage
    const from=id===last&&t>=previous?previous:0
    if(pose==='combo')combo(p,f,t,from)
    if(pose==='burst')burst(p,t,from)
    if(pose==='dodge')dodge(p,t)
    previous=t;last=id
    for(let k=flashes.length-1;k>=0;k--){
      const e=flashes[k]
      if(e.age>=e.life){flashes.splice(k,1);continue}
      impact(e);e.age+=dt
    }
    for(let k=sparks.length-1;k>=0;k--){
      const e=sparks[k]
      if(e.age>=e.life){sparks.splice(k,1);continue}
      const t=e.age/e.life,drag=(1-Math.exp(-5*e.age))*.2
      const x=e.x+e.vx*drag,z=e.z+e.vz*drag,y=e.y+e.vy*drag-e.gravity*e.age*e.age*.5
      const w=e.size*(1-t)**.7
      if(e.shimmer){
        kite(x,y,z,w,w*.26,.21+t,e.c,1-t)
        kite(x,y,z,w*1.34,w*.28,1.78+t,e.c,1-t)
      }else{
        const v=.044*(1-t)
        const i=vertex(x+e.vx*v,y+e.vy*v,z+e.vz*v,10,1-t)
        vertex(x,y,z,e.c,1-t,w*.25,w*.15)
        vertex(x-e.vx*v,y-e.vy*v,z-e.vz*v,e.c,0)
        vertex(x,y,z,e.c,1-t,-w*.25,-w*.15)
        quad(i,i+1,i+2,i+3)
      }
      e.age+=dt
    }
    fx.visible=j>0
    if(!j)return
    g.setDrawRange(0,j)
    for(const a of [xyz,tint,glint,indices]){
      a.clearUpdateRanges()
      a.addUpdateRange(0,a===indices?j:n*a.itemSize)
      a.needsUpdate=true
    }
  }
  return {update,trigger}
}
