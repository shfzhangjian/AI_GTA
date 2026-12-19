import {createRig} from './rig.js'
import * as T from 'three'
const PI=Math.PI
const palettes=[
 ['#20bee2','#1783ce','#1574c2','#0c65b6','#ffd143','#71dfff','#00baca','#40c88b'],
 ['#50cd91','#3bb66b','#31ab65','#027f73','#ddff35','#a9ecff','#5dd1cf','#249455'],
 ['#343582','#853fc6','#7933bb','#2c1964','#ff4fba','#392262','#6642b6','#1a2565']]
export function createWorld(game){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'})
 game.prepend(renderer.domElement)
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(46,1,.1,125)
 function resize(){
   cam.aspect=innerWidth/innerHeight
   cam.fov=2*Math.atan(Math.max(.414,.575/cam.aspect))*180/PI
   cam.updateProjectionMatrix()
   renderer.setPixelRatio(Math.min(1.65,devicePixelRatio,1900/innerWidth))
   renderer.setSize(innerWidth,innerHeight)
 }
 addEventListener('resize',resize);resize()
 let sun=new T.DirectionalLight(0xfff2d6,2.15),sky=new T.HemisphereLight(0xfffaff,0xb2dafb,1.94)
 sun.position.set(-7,12,5);scene.add(sun,sky)
 const sphere=new T.SphereGeometry(1,24,16),box=new T.BoxGeometry(),rod=new T.CylinderGeometry(1,1,1,16),cone=new T.ConeGeometry(1,1,18),ring=new T.TorusGeometry(1,.078,8,44),plane=new T.PlaneGeometry(),low=new T.SphereGeometry(1,9,7)
 const mats=new Map()
 function mat(c){
   if(typeof c!=='string')return c
   if(!mats.has(c))mats.set(c,c.startsWith('!')?new T.MeshBasicMaterial({color:c.slice(1)}):new T.MeshStandardMaterial({color:c,roughness:.68}))
   return mats.get(c)
 }
 function add(p,o,x,y,z){p.add(o);o.position.set(x,y,z);return o}
 const group=(p,x=0,y=0,z=0)=>add(p,new T.Group(),x,y,z)
 function mesh(p,g,c,x,y,z,w=1,h=w,d=w){
  const o=add(p,new T.Mesh(g,mat(c)),x,y,z);o.scale.set(w,h,d);return o
 }
 const egg=(p,...r)=>mesh(p,sphere,...r), block=(p,...r)=>mesh(p,box,...r),orb=(p,...r)=>mesh(p,low,...r)
 function canvas(w,h,draw){
   let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h)
   let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
   return new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false})
 }
 function flat(p,c,x,y,z,w,d){
   const o=mesh(p,plane,c,x,y,z,w,d,1);o.rotation.x=-PI/2;return o
 }
 const shade=canvas(96,96,(g,w,h)=>{
   let grd=g.createRadialGradient(48,48,2,48,48,48);grd.addColorStop(0,'#041747a8');grd.addColorStop(.6,'#05235d66');grd.addColorStop(1,'#05235d00');g.fillStyle=grd;g.fillRect(0,0,w,h)
 })
 const net=canvas(2048,192,(g,w,h)=>{
   g.fillStyle='#09355ca9';for(let i=0;i<w;i+=19)g.fillRect(i,0,3,h)
   for(let i=0;i<h;i+=19)g.fillRect(0,i,w,3)
 })
 function groundTexture(k){
  let [a,b,c,d,e]=palettes[k]
  return canvas(2048,2048,(g,w,h)=>{
   g.fillStyle=a;g.fillRect(0,0,w,h)
   g.translate(w/2,h/2);g.scale(64,64)
   for(let i=-8;i<8;i++){g.fillStyle=i%2?b:c;g.fillRect(-5.6,i,11.2,1.012)}
   g.strokeStyle='#ffffff';g.lineWidth=.082;g.strokeRect(-5.6,-8,11.2,16);g.strokeRect(-4.65,-8,9.3,16);g.strokeRect(-4.65,-4.6,9.3,9.2)
   g.beginPath();g.moveTo(0,-4.6);g.lineTo(0,4.6);g.moveTo(0,-8);g.lineTo(0,-7.75);g.moveTo(0,8);g.lineTo(0,7.75);g.stroke()
   g.fillStyle='#06143a44';g.fillRect(-6.15,0,12.3,-.42)
   g.fillStyle='#ffffff93';g.textAlign='center';g.font='italic 1000 45px Arial';g.scale(1/64,1/64)
   g.fillText('★   S M A S H   I S L A N D   ★',0,-606)
   for(let i of [-1,1]){
    g.save();g.translate(457*i,240);g.rotate(PI/2*i)
    g.fillStyle='#ffffff68';g.font='italic 900 30px Arial';g.fillText('SMASH  //  0'+(k+1),0,0);g.restore()
   }
   for(let i=0;i<95000;i++){g.fillStyle=Math.random()>.5?'#ffffff13':'#02144c0c';g.fillRect(Math.random()*2048-1024,Math.random()*2048-1024,2,2)}
  })
 }
 function tokenTexture(color){
   return canvas(256,256,g=>{
    g.translate(128,128);g.shadowColor=color;g.shadowBlur=16
    g.fillStyle='#12368372';g.strokeStyle=color;g.lineWidth=9;g.beginPath();g.arc(0,0,107,0,PI*2);g.fill();g.stroke()
    g.lineWidth=4;g.strokeStyle='white';g.stroke()
    g.beginPath();for(let i=0;i<10;i++){let a=PI*i/5,r=i%2?39:80;g.lineTo(Math.sin(a)*r,-Math.cos(a)*r)}g.closePath()
    g.fillStyle=color;g.fill();g.stroke()
   })
 }
 const board=canvas(512,80,g=>{
   g.fillStyle='white';g.font='italic 1000 47px Arial';g.textAlign='center';g.fillText('★  SMASH ISLAND',256,58)
 })
 const arenas=[],white='#fffbf2',ink='#172040'
 function combine(parent){
   let buckets=new Map()
   parent.updateMatrixWorld(true)
   parent.traverse(o=>{
    if(!o.isMesh||o.material.map)return
    let id=o.geometry.id+'-'+o.material.type
    if(!buckets.has(id))buckets.set(id,[])
    buckets.get(id).push(o)
   })
   for(let list of buckets.values()){
    let inst=new T.InstancedMesh(list[0].geometry,mat(list[0].material.isMeshBasicMaterial?'!#ffffff':'#ffffff'),list.length)
    list.forEach((o,i)=>{inst.setMatrixAt(i,o.matrixWorld);inst.setColorAt(i,o.material.color);o.removeFromParent()})
    parent.add(inst)
   }
 }
 function arena(k){
  const root=group(scene),p=group(root),[a,b,c,d,e,f,water,tree]=palettes[k]
  const gr=groundTexture(k);gr.transparent=false;gr.depthWrite=true
  flat(p,gr,0,0,0,32,32)
  block(p,'!'+water,0,-.5,-25,140,.5,100)
  for(let i=0;i<130;i++)block(p,'!'+(k===2?'#9b62d8':'#95fcff'),Math.random()*75-37,-.23,-16-Math.random()*38,Math.random()*4,.016,.12)
  mesh(p,plane,net,0,.523,0,12.35,1.04,1)
  block(p,white,0,1.05,0,12.5,.085,.08)
  block(p,ink,0,.05,0,12.45,.07,.07)
  for(let s of [-1,1]){
    mesh(p,rod,d,6.16*s,.59,0,.11,1.18,.11);egg(p,'!'+e,6.16*s,1.2,0,.133)
    block(p,d,9*s,.56,0,.42,1.12,26)
    block(p,'!'+e,9*s,1.14,0,.5,.1,26)
    for(let j=-2;j<2;j++){
     let sign=mesh(p,plane,board,8.77*s,.57,j*6+3,5,.8,1);sign.rotation.y=-s*PI/2
    }
    for(let row=0;row<4;row++){
     let x=(10+row*1.22)*s,y=row*.65+.45
     block(p,white,x,y-1,0,1.23,2,25)
     for(let i=0;i<20;i++){
      let z=i*1.24-12,h=y+1.15+Math.random()*.28
      let fur=[white,'#ff994b','#ffc76b','#ffcec1','#a996e7'][Math.floor(Math.random()*5)]
      orb(p,['#ff5055','#25bcdb','#5165f8','#ffe32e'][i%4],x,h-.6,z,.41,.64,.4)
      orb(p,fur,x,h,z,.46,.47,.5)
      for(let n of [-1,1]){
       orb(p,fur,x,h+.39,z+n*.28,.17,i%3?.17:.34,.17)
       orb(p,ink,x-s*.431,h+.04,z+n*.17,.052,.089,.06)
      }
     }
    }
    for(let j=0;j<4;j++){
     let x=s*(8.3+3*j),z=-14.7-Math.random()*4,h=4.5+Math.random()*3
     if(k==0){
      mesh(p,rod,'#af6641',x,h/2,z,.21,h+.4,.21).rotation.z=s*.12
      x-=s*h*.06
      for(let i=0;i<9;i++){let br=group(p,x,h,z);br.rotation.y=i*2.4
       orb(br,i%2?'#75cf40':'#15a858',1.38,.2,0,1.92,.22,.59).rotation.z=(i%4)*.24-.28}
      for(let i=-1;i<=1;i++)orb(p,'#b0602a',x+.33*i,h-.17,z+.34,.36)
     }else if(k===1){
      mesh(p,rod,'#87472c',x,h/2,z,.6,h,.6)
      for(let i=0;i<6;i++)orb(p,i%2?'#58c836':'#169b63',x+Math.cos(i)*1.8,h-1+Math.cos(i*2),z+Math.sin(i)*2,2.1,2.3,2)
     }
    }
  }
  for(let j=0;j<5;j++){
   let x=(j-2)*4.96
   block(p,d,x,.62,-12.6,4.9,1.24,.3);block(p,'!'+e,x,1.28,-12.6,4.9,.1,.32)
   mesh(p,plane,board,x,.67,-12.43,4.25,.71,1)
  }
  for(let s of [-1,1]){
   mesh(p,rod,white,s*7.6,2.2,-12.7,.067,4.4,.067)
   for(let i=0;i<13;i++){
    let flag=mesh(p,cone,'!'+['#ff4a65','#ffdb33','#fffefe','#00cde5'][i%4],s*(8+i*.73),4.02-.76*Math.sin(i*.26),-12.7,.38,.7,.065);flag.rotation.z=PI
   }
  }
  for(let i=0;i<37;i++){
    let x=Math.random()*72-36,h=Math.random()*8+2,z=-26-Math.random()*22
    if(k===2){
      block(p,i%2?'#403797':'#242264',x,h/2,z,3,h,3)
      block(p,'!'+(i%2?'#ff41a7':'#43fff6'),x,h,z,3,.19,3)
      for(let j=1;j<h;j++)block(p,'!#8c90ed',x,j,z+1.52,2,.15,.05)
    }else if(Math.abs(x)>6){
      orb(p,'#6da39a',x,-1,z,4,h,3)
      orb(p,tree,x,h*.5-1,z,4,h*.54,3.1)
    }
  }
  for(let i=0;i<16;i++){
   let x=Math.random()*95-47,y=4+Math.random()*11
   if(k!==2)for(let t=0;t<4;t++)orb(p,'!#ffffff',x+t*2,y,-49,3,1+Math.random()*2,3)
   else for(let j=0;j<12;j++)orb(p,'!#fff9b2',Math.random()*90-45,2+Math.random()*14,-43,.08)
  }
  if(k===2)egg(p,'!#ffedbf',-7,6,-39,3)
  else{
   let buoy=group(p,4.7,4.5,-23)
   egg(buoy,'#fb5146',0,0,0,1.18,1.32,1.18)
   for(let i=0;i<6;i++){let b=group(buoy);b.rotation.y=i*PI/3;egg(b,'#ffdf57',0,0,.63,.34,1.27,.62)}
   block(buoy,'#b86c35',0,-1.75,0,.57,.52,.5)
   for(let s of [-1,1])block(buoy,ink,s*.22,-1.35,0,.042,.6,.04)
  }
  combine(p)
  const token=tokenTexture(e),pads=[]
  for(let z of [-5.35,5.35])for(let x of [-3.55,3.55])pads.push(flat(root,token,x,.024,z,2.55,2.55))
  return {root,pads}
 }


 function player(i,s){
  const rig=createRig(i,s===1?0:1)
  const {root:base,head,chest,spine,pelvis,tail,arms,legs,grip:racket}=rig
  scene.add(base)
  let fur=['#ff8228',white,white][i],cloth=['#1052eb','#ff3866','#009d86'][i],dark='#372339'
  const shadow=flat(base,shade,0,.013,-.08,2.48,1.35)
  egg(head,fur,0,0,0,.655,.548,.563)
  for(let n of [-1,1]){
   if(i===0){
    let ear=group(rig.ears[n>0?1:0],n*.07,.09,0);ear.rotation.z=-n*.38
    mesh(ear,cone,dark,0,.14,0,.225,.58,.165)
    mesh(ear,cone,fur,0,.043,0,.253,.46,.185)
    mesh(ear,cone,'#ffb296',0,.04,.086,.149,.32,.086)
    egg(head,white,.27*n,-.174,.312,.375,.222,.215)
   }else if(i===1){
    egg(rig.ears[n>0?1:0],fur,-n*.04,.28,0,.17,.56,.158).rotation.z=-n*.22
    egg(rig.ears[n>0?1:0],'#ffa4ae',-n*.03,.32,.067,.11,.455,.11).rotation.z=-n*.22
   }else{
    egg(head,ink,n*.46,.375,0,.24)
    egg(head,ink,n*.274,0,.466,.18,.2,.088).rotation.z=n*.35
   }
   egg(head,dark,.252*n,.012,.506,.078,.133,.07)
   egg(head,white,.252*n-.012,.063,.57,.029)
   egg(head,'#ffa492',.37*n,-.12,.456,.087,.035,.035)
  }
  egg(head,white,0,-.152,.48,.231,.161,.123)
  egg(head,dark,0,-.108,.606,.073,.048,.042)
  egg(head,cloth,0,.205,0,.64,.174,.56)
  egg(head,'#ffdf26',0,.227,.543,.076,.072,.016)
  egg(head,cloth,-.23,.21,-.516,.126)
  for(let n of [-1,1])egg(head,cloth,-.42,.18+n*.13,-.58,.268,.07,.055).rotation.z=-n*.48
  egg(chest,cloth,0,.038,0,.414,.405,.34)
  egg(spine,white,0,.11,0,.396,.105,.339)
  egg(pelvis,i===1?cloth:ink,0,.012,0,.407,.222,.32)
  if(i===1)mesh(pelvis,new T.CylinderGeometry(.32,.52,.31,24),cloth,0,.03,0)
  block(chest,'#ffea63',0,.075,-.339,.085,.26,.021)
  egg(chest,white,0,.302,0,.34,.051,.28)
  if(!i){
   egg(tail,fur,.248,.12,-.26,.265,.285,.49).rotation.y=-.82
   egg(tail,white,.525,.24,-.466,.194,.204,.272).rotation.y=-.82
  }else egg(tail,i===1?white:ink,0,.04,-.13,.169)
  for(const l of legs){
   rig.skin(l,.138,mat(i===2?ink:fur))
   egg(l.upper,i===1?cloth:ink,0,-.065,0,.174,.143,.169)
   egg(l.lower,white,0,-.233,0,.149,.145,.14)
   egg(l.lower,cloth,0,-.177,0,.149,.038,.14)
   egg(l.end,cloth,0,.007,.044,.171,.122,.214)
   egg(l.end,white,0,-.068,.009,.177,.061,.179)
   egg(l.toe,white,0,0,.08,.174,.067,.139)
   egg(l.toe,cloth,0,.061,.086,.168,.081,.126)
   egg(l.end,'#ffdf39',0,.076,.151,.142,.022,.046)
  }
  for(const a of arms){
   rig.skin(a,.119,mat(i===2?ink:fur))
   egg(a.upper,cloth,0,-.088,0,.173,.209,.17)
   egg(a.upper,white,0,-.206,0,.153,.048,.147)
   egg(a.lower,cloth,0,-.311,0,.128,.076,.13)
   egg(a.end,white,0,0,0,.148)
   egg(a.end,white,-.04,.088,.076,.078)
  }
  block(racket,ink,-.118,0,0,.415,.09,.086)
  for(let n of [-1,1])block(racket,'#ff3b2e',-.4,n*.088,0,.29,.043,.049).rotation.z=-n*.59
  mesh(racket,ring,'#ff2923',-.88,0,0,.438,.327,.466)
  for(let j=-4;j<=4;j++){
   let half=Math.sqrt(1-(j/5)**2)
   block(racket,white,-.88,j*.064,0,.853*half,.011,.012)
   block(racket,white,-.88+j*.086,0,0,.011,.64*half,.012)
  }
  return {base,rig,update(p,b,t){
    rig.pose(p,b,t)
    shadow.position.x=.32*pelvis.position.x
    shadow.scale.x=2.33+.32*p.run
  }}
 }
 let players={},current
 const ball=group(scene)
 egg(ball,'!#edff0a',0,0,0,.185)
 for(let s of [-1,1])mesh(ball,ring,'!#ffffff',0,s*.114,0,.148).rotation.x=PI/2
 const ballShadow=flat(scene,shade,0,.036,0,.83,.57)
 const target=mesh(scene,ring,'!#fcff73',0,.04,0,.57,.57,.24);target.rotation.x=PI/2
 const halo=canvas(64,64,g=>{let grad=g.createRadialGradient(32,32,1,32,32,32);grad.addColorStop(0,'#fffffff0');grad.addColorStop(.35,'#fffab565');grad.addColorStop(1,'#ffff7200');g.fillStyle=grad;g.fillRect(0,0,64,64)})
 const glow=add(ball,new T.Sprite(new T.SpriteMaterial({map:halo.map,transparent:true,depthWrite:false})),0,0,0)
 glow.scale.setScalar(1.1)
 const trail=Array.from({length:21},()=>orb(scene,'!#fff554',0,0,0,.1))
 let fx=[],history=[]
 function skid(x,z,dx,dz){
  for(let k=0;k<8;k++){
   const m=orb(scene,k%2?'!#c0faff':'!#ffffff',x-dx*.24,.067,z-dz*.24,.061,.034,.053)
   const v=new T.Vector3(-dx*3+Math.random()-.5,Math.random()*2,-dz*3+Math.random()-.5)
   fx.push({m,v,life:.1+Math.random()*.12})
  }
 }
 function burst(x,y,z,c,n=15){
  for(let i=0;i<n;i++){
   let m=block(scene,'!'+(i%3?c:'#ffffff'),x,y,z,.074,.166,.038)
   fx.push({m,v:new T.Vector3(Math.random()*9-4.5,Math.random()*6,Math.random()*9-4.5),life:.24+Math.random()*.36})
  }
 }
 function setup(k,ids){
  for(let a of arenas)if(a)a.root.visible=false
  current=arenas[k]??=arena(k);current.root.visible=true
  scene.background=new T.Color(palettes[k][5])
  scene.fog=new T.Fog(palettes[k][5],22,80)
  for(let p of Object.values(players))p.base.visible=false
  ids.forEach((i,j)=>{let p=players[i+'-'+j]??=player(i,j?-1:1);p.base.visible=true})
  for(let f of fx)scene.remove(f.m);fx=[]
 }
 function render(m,t,dt){
  cam.position.set(m.people[0].x*.21,7.8,17.1)
  cam.rotation.x=-.431
  if(m.shake>0){cam.position.x+=.084*Math.sin(130*t)*m.shake;cam.position.y+=.09*Math.sin(162*t)*m.shake}
  m.people.forEach((p,j)=>players[p.id+'-'+j].update(p,m.ball,t))
  const b=m.ball
  ball.position.set(b.x,b.y,b.z);ball.rotation.x=t*9
  ballShadow.position.set(b.x,.036,b.z)
  target.visible=m.state==='play'&&!b.bounced
  if(target.visible){target.position.set(b.tx,.04,b.tz);target.scale.x=target.scale.y=.44+.18*Math.sin(t*8)}
  current.pads.forEach(p=>{p.rotation.z=.12*Math.sin(t*3);p.scale.x=p.scale.y=2.42+.12*Math.cos(t*4)})
  if(m.state!=='play')history=[]
  if(history[0]?.t!==t)history.unshift({pos:ball.position.clone(),t})
  while(history.length>1&&t-history.at(-1).t>.36)history.pop()
  let sample=0
  for(let j=0;j<trail.length;j++){
   const o=trail[j];o.visible=m.state==='play'&&j<(b.super?21:10);if(!o.visible)continue
   const stamp=t-j*.011
   while(history[sample+1]&&history[sample+1].t>stamp)sample++
   const from=history[sample],to=history[sample+1]
   o.position.copy(from.pos)
   if(to)o.position.lerp(to.pos,Math.min(1,(from.t-stamp)/Math.max(.0001,from.t-to.t)))
   o.material=mat(b.super?(j%2?'!#ff3472':'!#ffb212'):b.kind==='lob'?'!#70ffff':'!#fff972')
   o.scale.setScalar(.15*(1-j/(b.super?22:11)))
  }
  for(let f of fx){
   f.m.position.addScaledVector(f.v,dt);f.v.y-=14*dt;f.m.rotation.x+=dt*11;f.m.rotation.z+=dt*7
   if((f.life-=dt)<=0)scene.remove(f.m)
  }
  fx=fx.filter(f=>f.life>0)
  renderer.render(scene,cam)
 }
 function contact(p,b,t){
  const rig=players[p.id+'-'+(p.player?0:1)].rig
  rig.pose(p,b,t)
  return rig.touches(b)
 }
 return {setup,render,burst,contact,skid}
}
