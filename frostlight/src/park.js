import * as T from 'three'
import {createPines} from './pines.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {createWheel,createCarousel} from './machines.js'
import {makeTrack} from './tracks.js'
import {createPerson} from './people.js'
import {createObstacles} from './contacts.js'
import {batch,texture,makeShadow,shadowTexture,clamp,V,rnd,sin,cos,pi,tau,hypot,atan2,games,css,abs,min,max} from './shared.js'

export async function park(scene,env){
 const {ctx,pool,road}=env,shTex=shadowTexture(), b=batch(scene),{box,ball,cyl,beam}=b
 const {blockers,rect,segment,collide}=createObstacles()
 // Keep the three whole downhill corridors clear, including their distant approach.
 const onSlope=(x,z,r=0)=>z<55&&(abs(x+85)<24+r||abs(x-101)<14+r||abs(x-141)<21+r)
 const wheel=createWheel(),carousel=createCarousel()
 wheel.root.position.set(60,0,-48);wheel.root.rotation.y=-.419
 carousel.root.position.set(-37,0,0);scene.add(wheel.root,carousel.root)
 rect(-37,0,9)
 // The wheel overhangs the promenade. Match the rotated station base and
 // boarding steps instead of blocking the ground below its entire rim.
 rect(60,-48,12.12,7.54,-.419)
 rect(60-7.8*sin(.419),-48+7.8*cos(.419),3.18,1.28,-.419)
 rect(0,-48,26,10);rect(-85,-23,24,55);rect(101,-27,15.4,43);rect(141,-8,20,59)
 rect(-38,58,10.3,20.4);rect(5,94,14,14)
 const rim=i=>V(43+23*cos(tau*i/72),0,31+15*sin(tau*i/72))
 for(let i=0;i<72;i++){
   if(i>33&&i<38)continue
   segment(rim(i),rim(i+1),.151)
 }
 const models=await Promise.all(['palace','mascot'].map(async name=>{
   const url=window.PARK_DATA?.[name]||'./models/'+name+'.glb'
   const m=(await new GLTFLoader().loadAsync(url)).scene
   scene.add(m);return m
 }))
 models[0].position.set(0,0,-48);models[1].position.set(-15,0,4);models[1].rotation.y=.58;rect(-15,4,5.05)
 for(let j=0;j<62;j++){
   const q=tau*j/62,r=260+rnd()*50,h=25+rnd()*73
   let x=cos(q)*r,z=sin(q)*r
   if(onSlope(x,z,73))z-=365
   cyl(0x5978ab,x,h*.5-3,z,45+rnd()*23,h,0,7)
   cyl(0xdeedff,x,h*.81-3,z,21,h*.4,0,7)
 }
 for(let k=0;k<42;k++){
   const x=-180+rnd()*350,z=-93-rnd()*95,h=9+rnd()*34,w=6+rnd()*16
   if(onSlope(x,z,w*.5+1))continue
   box(0x365184,x,h*.5,z,w,h,9)
   box(0xaac5f0,x,h,z,w+.36,.32,9.5)
   for(let j=3;j<h-2;j+=2.4){
     for(let a=-w/2+1;a<w/2;a+=2)if(rnd()<.5){
       const light=rnd()<.5?0xffb978:0x94cdff
       box(light,x+a,j,z+4.53,1.05,1,.12,.85)
       box(light,x+a,j,z-4.53,1.05,1,.12,.85)
     }
     for(let a=-3;a<=3;a+=2)if(rnd()<.5)box(0xffb978,x+w*.5,j,z+a,.16,1,1,.88)
   }
 }
 road(-54,29,122,29,7)
 road(0,-37,0,79,10)
 road(-38,12,0,27,5);road(0,-12,54,-35,6);road(-38,12,0,-12,5)
 road(-69,37,-50,29,6);road(0,62,-27,77,5);road(91,18,85,29,6);road(119,29,125,53,6)
 for(let j=0;j<12;j++){
   const a=tau*j/12
   ctx.strokeStyle='#d8edff';ctx.lineWidth=.13
   ctx.beginPath();ctx.moveTo(0,-12);ctx.lineTo(cos(a)*11.7,-12+sin(a)*11.7);ctx.stroke()
   ctx.beginPath();ctx.arc(0,-12,11+j*.16,0,tau);ctx.stroke()
 }
 pool(0,-39,36,'#56baff',.7);pool(60,-48,31,'#d946ef99');pool(-37,0,21,'#ffbc9099')
 pool(-15,4,10,'#37528dd0');pool(0,-12,15,'#5a9de1a2')
 const shadow=(x,z,d)=>pool(x,z,d,'#203465b2',.66)
 const trees=createPines(scene)
 function pine(x,z,h,y=0,solid=false){
   const r=h*.195
   trees.add(x,z,h,y)
   if(y===0)shadow(x,z,h*.43)
   if(solid||x>=-110&&x<=155&&z>=-67&&z<=108&&y<.6)rect(x,z,r*.9)
 }
 const tracks=[0,1,2].map(i=>makeTrack(scene,i,pine))
 for(let i=0;i<258;i++){
   const x=-136+rnd()*308,z=i%3===0?-72-rnd()*32:111+rnd()*22
   if(!onSlope(x,z,3))pine(x,z,4+rnd()*10)
 }
 for(let j=0;j<70;j++) {
   const z=-477+j*5.64
   for(const x of [-121,-48])pine(x+12*rnd(),z,4+rnd()*12)
   if(j%7===0){
     const x=-35+rnd()*18,h=4+rnd()*19
     box(0x45679a,x,h*.5,z,11,h,15)
     box(0xd4eaff,x,h,z,11.26,.28,15.44)
     for(let k=2;k<h-1;k+=2.1)for(let l=-6;l<7;l+=2.4)if(rnd()<.65)box(0xffbb73,x-5.52,k,z+l,.126,1.23,1.6,.95)
   }
 }
 trees.flush()
 for(let i=0;i<120;i++)pine(i%2?-114-rnd()*18:171+rnd()*14,-70+185*rnd(),4+rnd()*8)
 for(const [x,z] of [[-24,16],[-52,15],[-48,-22],[-36,-34],[20,-8],[34,-14],[12,48],[-11,46],[71,8],[73,49],[103,70],[134,87],[-54,70],[26,82],[86,81],[-17,-25],[22,-26],[-12,23],[12,20]]){
   for(let i=0;i<6;i++){
     const t=rnd()*tau,r=1+rnd()*5
     pine(x+cos(t)*r,z+sin(t)*r,3+rnd()*6,0,true)
   }
 }
 trees.flush()
 // Streetlamps, light strings and their soft halos.
 const halos=[]
 function lamp(x,z,h=4.1){
   cyl(0x172749,x,h/2,z,.111,h,.075,8)
   cyl(0x20294e,x,.27,z,.27,.54,.195,8)
   cyl(0xf1a149,x,.57,z,.2,.12,.2,8)
   cyl(0x2b2549,x,h-.22,z,.32,.26,.23,6)
   cyl(0xffdd91,x,h+.15,z,.233,.615,.337,6,1.7)
   for(let i=0;i<6;i++)beam(0x293045,V(x+.237*sin(i*pi/3),h-.16,z+.237*cos(i*pi/3)),V(x+.34*sin(i*pi/3),h+.47,z+.34*cos(i*pi/3)),.027)
   cyl(0x172749,x,h+.58,z,.47,.32,.08,6)
   cyl(0xd0edff,x,h+.67,z,.405,.28,.035,6)
   ball(0xffcd7f,x,h+.9,z,.082,.14,.082,1)
   halos.push([x,h+.22,z,3.7,0xffb665]);rect(x,z,.246)
   pool(x,z,6.6,'#ffb768c7');shadow(x,z,.86)
 }
 function string(a,d){
   const p=t=>a.clone().lerp(d,t).add(V(0,-sin(t*pi)*1.04,0))
   const count=Math.ceil(d.distanceTo(a)/.76)
   for(let j=0;j<count;j++){
     const u=p(j/count),v=p((j+1)/count)
     beam(0x12264a,u,v,.018)
     const c=[0xffde88,0xff7996,0x6cfaff,0xffde88][j%4]
     ball(c,u.x,u.y-.11,u.z,.087,.138,.087,1.4);halos.push([u.x,u.y-.11,u.z,.82,c])
   }
 }
 for(let s of [-1,1]){
   const xx=s*6.6
   for(let i=0;i<6;i++){
     let z=20+10*i
     lamp(xx,z,4.65);if(i>0)string(V(xx,5,z),V(xx,5,z-10))
   }
   for(let j=0;j<3;j++)lamp(s*14,-31+12*j,4.9)
   if(s===1)for(let j=0;j<5;j++)lamp(-53+11*j,35.5)
 }
 for(let x=23;x<85;x+=12)lamp(x,8.6)
 for(let z=43;z<93;z+=13)lamp(81,z)
 // Timber market lodges with snow roofs and glowing windows.
 function lodge(x,z,w=9){
   rect(x,z,w*.5+.3,3.5);pool(x,z+3,10,'#ffb472aa')
   box(0x6d3943,x,1.95,z,w,3.9,6.5)
   for(let j=0;j<11;j++)box(0x884333,x,.19+j*.346,z,w+.12,.293,6.6)
   for(let s of [-1,1]){
     box(0x412e48,x,4.53,z+s*1.89,w+1.1,.36,4.32,0,[s*.48,0,0])
     box(0xe0f2ff,x,4.8,z+s*1.95,w+1.35,.35,4.56,0,[s*.48,0,0])
     box(0xffac48,x+s*w*.28,2.07,z+3.32,w*.24,1.7,.09,1)
     for(let j=-1;j<=1;j++)box(0x502437,x+s*w*.28+j*w*.119,2.07,z+3.4,.082,1.82,.09)
     box(0x502437,x+s*w*.28,2.25,z+3.4,w*.243,.085,.09)
   }
   box(0x4c2842,x,1.42,z+3.36,1.63,2.82,.11)
   box(0xf08c36,x,2,z+3.45,1.1,.96,.08,1)
   box(0x693d51,x+w*.32,5.44,z-.45,.87,2.7,.92)
   box(0xd2f4ff,x+w*.32,6.8,z-.45,1.12,.22,1.18)
   for(let j=0;j<19;j++)ball(j%2?0xff6343:0xffdf96,x-w/2+j*w/18,3.48,z+3.91,.074,.109,.074,1)
 }
 for(const [x,z] of [[-41,-30],[-53,-30],[37,-26],[71,-19],[79,-19],[-16,55],[-27,96],[-42,96],[43,58],[55,58],[99,40],[100,54],[122,81]])lodge(x,z)
 for(let i=0;i<75;i++){
   let x=rnd()*247-100,z=rnd()*157-58
   if(abs(x)<14||abs(z-30)<10||x>15&&x<71&&z>9&&z<52||x<-24&&z>34||z<0||x>84)continue
   ball(0xc8e6ff,x,0,z,.62+rnd(),.16+rnd()*.28,1.02,0,true)
 }
 const haloGeo=new T.BufferGeometry(),hp=[],hs=[],hc=[]
 for(let [x,y,z,r,c] of halos){hp.push(x,y,z);hs.push(r);hc.push(...new T.Color(c).toArray())}
 for(let [name,ar,size] of [['position',hp,3],['sz',hs,1],['tint',hc,3]])haloGeo.setAttribute(name,new T.Float32BufferAttribute(ar,size))
 const lights=new T.Points(haloGeo,new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,
 vertexShader:`attribute float sz;attribute vec3 tint;varying vec3 c;void main(){c=tint;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(sz*600./gl_Position.w,1.,156.);}`,
 fragmentShader:`varying vec3 c;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(c,max(0.,exp(-6.*r)-.05)*.74);}`}))
 scene.add(lights)
 const signs=[]
 for(const g of games){
   const {x,z,color:c,id}=g
   pool(x,z,6,css(c)+'bf')
   const map=texture(768,155,(d,w,h)=>{
     d.fillStyle='#091d46';d.beginPath();d.roundRect(5,5,w-10,h-10,33);d.fill()
     d.strokeStyle=css(c);d.lineWidth=7;d.stroke()
     d.fillStyle=css(c);d.font='900 78px Arial';d.fillText('0'+(id+1),35,105)
     d.fillStyle='white';d.font='bold 76px Microsoft YaHei, sans-serif';d.textAlign='center';d.fillText(g.name,447,103)
   })
   const sign=new T.Sprite(new T.SpriteMaterial({map,transparent:true,toneMapped:false,depthWrite:false}))
   sign.position.set(x,4.15,z);sign.scale.set(7,1.41,1);scene.add(sign);signs.push(sign)
   const ring=new T.Mesh(new T.RingGeometry(2.2,2.36,60),new T.MeshBasicMaterial({color:c,toneMapped:false,side:T.DoubleSide}))
   ring.position.set(x,.047,z);ring.rotation.x=-pi/2;scene.add(ring)
   for(let i=0;i<12;i++){const a=tau*i/12;ball(c,x+2.28*cos(a),.1,z+2.28*sin(a),.094,.106,.094,1)}
 }
 // Low perimeter rails and stone posts around the public promenade.
 function barrier(x,z,x1,z1){
   const u=V(x,0,z),v=V(x1,0,z1),steps=Math.ceil(u.distanceTo(v)/4.7)
   for(let i=0;i<=steps;i++){
     const a=u.clone().lerp(v,i/steps)
     box(0x336295,a.x,.62,a.z,.39,1.24,.39)
     box(0xadf6ff,a.x,1.27,a.z,.48,.13,.48,1)
     if(i===steps)continue
     const other=u.clone().lerp(v,(i+1)/steps)
     for(let h of [.33,1.04])beam(h>.5?0x98cdea:0x375975,a.clone().add(V(0,h,0)),other.clone().add(V(0,h,0)),.093)
   }
 }
 barrier(-109,107,154,107);barrier(-109,107,-109,30);barrier(-60,-66,84,-66);barrier(154,50,154,107)
 b.flush()
 // Pedestrians travel in both directions between the plaza, rides and market.
 const routes=[
   [[4,27],[-4,23],[-4,-8],[-5,-30],[5,-31],[7,-16],[4,12]],
   [[-40,30],[-24,26],[-36,14],[-49,23]],
   [[-5,32],[5,28],[5,10],[27,2],[31,-5],[42,-9],[49,-25],[47,-15],[30,-3],[10,-2],[4,0],[4,23]],
   [[-4.8,30],[-4.8,66],[-24,79],[-6,73],[-3,73],[-3,32]],
   [[18.4,29],[18.6,6],[41,3],[63,1],[84,1],[85,20],[70,24],[70,50],[20,49]]
 ]
 const palette=[0xfd5c43,0x62b0fa,0xffb429,0xa06dd5,0x169f91,0xd33765,0x2f4da1,0xfaf4ce]
 const crowd=[]
 for(let i=0;i<23;i++){
   let path=routes[i%routes.length],part=Math.floor(rnd()*path.length), p=path[part],q=path[(part+1)%path.length],u=rnd()
   const npc=createPerson(i+6,palette[i%8]);scene.add(npc.root)
   npc.root.scale.setScalar(.82+rnd()*.24);npc.root.position.set(p[0]+(q[0]-p[0])*u,0,p[1]+(q[1]-p[1])*u)
   crowd.push({npc,shade:makeShadow(scene,shTex),path,part,speed:.88+rnd()*.94,phase:rnd()*13,pace:0})
 }
 function update(t,dt,players){
   wheel.update(t);carousel.update(t)
   signs.forEach((s,i)=>s.position.y=4.16+sin(t*2+i)*.12)
   for(const a of crowd){
     const p=a.npc.root.position,path=a.path,q=path[(a.part+1)%path.length],dx=q[0]-p.x,dz=q[1]-p.z,d=hypot(dx,dz)
     const near=players.find(e=>!e.run&&p.distanceTo(e.person.root.position)<3.6)
     const stop=near||sin(t*.4+a.phase)>.957
     const x0=p.x,z0=p.z
     if(!stop){
       if(d<.32)a.part=(a.part+1)%path.length
       else {
         const ux=dx/d,uz=dz/d
         let sideways=0,pace=a.speed
         // Keep right of oncoming walkers and leave room for a slower leader.
         for(const other of crowd){
           if(other===a)continue
           const b=other.npc.root.position,rx=b.x-x0,rz=b.z-z0
           if(abs(rx)>2.1||abs(rz)>2.1)continue
           const front=rx*ux+rz*uz,side=rz*ux-rx*uz
           if(front<0||front>2||abs(side)>.98)continue
           const weight=(1-abs(side)/.98)*min(1,2-front)
           sideways+=(side<-.15?1:-1)*weight
           pace=min(pace,a.speed*(1-.86*weight))
         }
         a.pace+=(pace-a.pace)*(1-Math.exp(-dt*6))
         sideways=clamp(sideways,-1,1)
         p.x+=dt*(ux*a.pace-uz*sideways)
         p.z+=dt*(uz*a.pace+ux*sideways)
         collide(p,.407*a.npc.root.scale.x)
       }
     }else a.pace=0
     const speed=dt?hypot(p.x-x0,p.z-z0)/dt:0
     const facing=near?atan2(p.x-near.person.root.position.x,p.z-near.person.root.position.z):
       speed>.08?atan2(x0-p.x,z0-p.z):atan2(-dx,-dz)
     const angle=facing-a.npc.root.rotation.y
     if(!a.started){
       a.started=true
       a.npc.root.rotation.y=facing
     }else{
       a.npc.root.rotation.y+=atan2(sin(angle),cos(angle))*(1-Math.exp(-dt*7.8))
     }
     a.shade.position.set(p.x,.032,p.z)
     a.npc.update(near?'wave':stop||speed<.12?'idle':'walk',t+a.phase,speed,0)
   }
 }
 return {tracks,wheel,carousel,update,collide,shTex,signs,crowd,blockers}
}
