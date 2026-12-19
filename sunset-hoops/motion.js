import * as T from 'three'
import parts from './player.json'
import {mesh,canvas,V,pi,stain} from './world.js'
const clamp=x=>Math.min(1,Math.max(0,x))
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)}
const down=V(0,-1,0),up=V(0,1,0)
function limb(o,a,b,twist=0){
 o.position.copy(a)
 o.quaternion.setFromUnitVectors(down,b.clone().sub(a).normalize())
 o.rotateY(twist)
}
// Solve the joint on the intersection circle of the two bone lengths.
function ik(a,b,l,r,pole){
 let axis=b.clone().sub(a),d=Math.max(.001,axis.length());axis.normalize()
 let offset=(l*l-r*r+d*d)/(2*d)
 pole.addScaledVector(axis,-axis.dot(pole)).normalize()
 return a.clone().addScaledVector(axis,offset).addScaledVector(pole,Math.sqrt(Math.max(0,l*l-offset*offset)))
}
function printNumber(parent,away){
 let tex=canvas(512,640,c=>{
 c.textAlign='center';c.fillStyle=away?'#ffffff':'#171936';c.font='bold 89px Impact, sans-serif';c.fillText(away?'E A S T':'W E S T',256,130,390)
 c.font='460px Impact, sans-serif';c.lineWidth=22;c.strokeStyle=away?'#102154':'#ed5421';c.strokeText(away?'23':'07',256,567,397)
 c.fillText(away?'23':'07',256,567,397)})
 let g=new T.PlaneGeometry(.294,.36,24,16),p=g.attributes.position
 for(let i=0;i<p.count;i++){
 let x=p.getX(i),y=p.getY(i),w=.176+.034*smooth((y+.17)/.24)
 p.setXYZ(i,x,y+.316,.007+(.129+.006*Math.cos(y*14))*Math.sqrt(1-(x/w)**2))}
 mesh(parent,g,new T.MeshBasicMaterial({map:tex,transparent:true,polygonOffset:true,polygonOffsetFactor:-2,depthWrite:false}))
}
export function athlete(scene,away=false){
 const root=new T.Group();scene.add(root)
 const obj={},mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.78})
 for(let [name,p] of Object.entries(parts)){
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p.pos,3))
 g.setIndex(p.idx);g.computeVertexNormals();g=g.toNonIndexed()
 let colors=new Float32Array(p.color.length*9),col=new T.Color()
 p.color.forEach((n,i)=>{col.setHex(away?({[0xfcf5e4]:0x1675e9,[0xff5921]:0x75ecff,[0x182140]:0x0c2662,[0x93472b]:0xc27649}[n]??n):n);for(let k=0;k<3;k++)col.toArray(colors,i*9+k*3)})
 g.setAttribute('color',new T.BufferAttribute(colors,3))
 let o=mesh(root,g,mat);o.castShadow=true;o.receiveShadow=true;obj[name]=o
 }
 printNumber(obj.jersey,away)
 let footshade=[stain(root,.43,.61),stain(root,.43,.61)]
 let shade=stain(root,1.6,1);shade.position.y=.009
 for(let s of [0,1]){
 let ring=mesh(root,new T.RingGeometry(.564,.593,60,1,s*pi+.16,pi-.32),new T.MeshBasicMaterial({color:away?0x62eaff:0xffa044,transparent:true,opacity:.98,side:T.DoubleSide}))
 ring.rotation.x=-pi/2;ring.position.y=.006}
 let step=0
 return function pose(dt,pos,yaw,velocity,time,phase,hold,shot,pass,waiting,guard=null,dunk=null){
 root.position.copy(pos);root.rotation.y=yaw
 let speed=velocity.length(),run=smooth(speed/2.7)
 step+=dt*(1.15+speed*.195)*pi*2
 let local=velocity.clone().applyAxisAngle(up,-yaw).multiplyScalar(1/Math.max(.01,speed))
 let hipTurn=-Math.asin(Math.max(-1,Math.min(1,local.x)))*.79*run
 let cycle=phase%1,bounce=1-(2*cycle-1)**2,breath=Math.sin(time*2.85)
 let gather=shot>=0?1-smooth((shot-.47)/.45):smooth(hold/.24)
 let dip=shot>=0?1-smooth(shot/.235):gather
 let extend=shot>=0?smooth((shot-.04)/.29)*(1-smooth((shot-.49)/.42)):0
 let block=guard?.block??-1,reach=guard?.reach??-1
 let stretch=block<0?0:smooth((block-.055)/.17)*(1-smooth((block-.48)/.24))
 let poke=reach<0?0:Math.sin(pi*clamp(reach/.44))
 let jump=shot<0?0:Math.max(0,4.91*(shot-.16)*(.686-shot))
 let land=shot<0?0:Math.sin(pi*clamp((shot-.68)/.28))
 let stand=shot<0?0:smooth(shot/.19)*(1-smooth((shot-.59)/.13))
 if(guard){
 jump=block<0?0:Math.max(0,4.91*(block-.105)*(.665-block))
 stand=stretch;dip=(block<0?0:Math.sin(pi*clamp(block/.125)))+.34*poke
 land=block<0?0:Math.sin(pi*clamp((block-.635)/.195))
 }
 if(dunk){
 jump=dunk.jump;dip=dunk.plant;land=dunk.bend;stand=dunk.extend
 run*=1-dunk.gather;hipTurn*=1-dunk.gather
 }
 let sway=.027*run*Math.cos(step)+.013*breath
 let pelvis=V(sway,.903+.014*breath-.042*(1-bounce)*(1-gather)+-.029*run*Math.cos(step*2)-.13*dip+.106*stand+jump-.102*land,.047+.06*dip)
 let lean=-.24-.09*run-.094*dip+.245*stand-.15*land+.024*breath
 let twist=-.29*(1-gather)+run*(.18*Math.sin(step)+.26)+hipTurn*.43-.065*gather
 if(guard){
 twist=.12*Math.sin(time*3)+.29*poke
 lean=-.26+.24*stretch-.21*poke
 pelvis.y-=.085*(1-stretch)
 }
 let bank=-sway*1.4
 if(dunk){
 let {drive,finish,gather:g,extend:e,plant}=dunk
 pelvis.y=T.MathUtils.lerp(pelvis.y,.915+.116*e+jump-.177*plant-.181*land,g)
 pelvis.z=T.MathUtils.lerp(pelvis.z,.075*plant+.075*land,g)
 lean=T.MathUtils.lerp(lean,-.19-.26*plant+.26*drive-.34*drive*finish-.27*land,g)
 twist=T.MathUtils.lerp(twist,-.14-.33*drive+.71*finish*drive,g)
 bank+=.22*drive
 }
 let chest=obj.jersey;chest.position.copy(pelvis);chest.rotation.set(lean,twist,bank,'YXZ')
 obj.waist.position.copy(pelvis);obj.waist.rotation.y=hipTurn*.8;obj.waist.position.z+=.012;obj.waist.scale.set(1.02,1.09,1.049)
 const torso=(x,y,z)=>V(x,y,z).applyQuaternion(chest.quaternion).add(pelvis)
 obj.head.position.copy(torso(0,.627,-.018));obj.head.rotation.set(.078+stand*.096,twist*.28,-sway*.6)
 let ball=V(.562+.042*Math.sin(phase*pi*2),.122+(.896-.11*run)*bounce,-.371-.088*run)
 let pocket=V(.145,pelvis.y+.406,-.534)
 if(shot>=0){
 let rise=smooth(shot/.22)
 pocket.lerp(V(.114,pelvis.y+.855,-.342),rise)
 pocket.lerp(V(.159,pelvis.y+1.128,-.364),smooth((shot-.19)/.15))
 }
 ball.lerp(pocket,gather)
 if(dunk){
 const {t}=dunk
 // Gather in both hands, load above the shoulder and sweep over the front iron.
 const loaded=V(.125,pelvis.y+.39,-.49)
 loaded.lerp(V(.345,pelvis.y+1.15,-.132),smooth((t+.072)/.37))
 const rim=pos.clone().negate().applyAxisAngle(up,-yaw)
 rim.y=3.305-.098*smooth((t-.415)/.085)
 loaded.lerp(rim,smooth((t-.28)/.20))
 ball.lerp(loaded,dunk.gather)
 }
 if(pass>0)ball.lerp(V(.342,1.152,-.468),pass)
 for(let s of [-1,1]){
 let side=s<0?'L':'R',part=n=>obj[n+side]
 let a=step+(s>0?0:pi),stride=Math.asin(.96*Math.sin(a))/1.287,lift=Math.max(0,Math.cos(a))
 let hip=pelvis.clone().add(V(.105*s,0,.026*s).applyAxisAngle(up,hipTurn))
 let ankle=V((.244-.095*run-.052*stand)*s,.1+jump+.042*stand,.012-.136*s*(1-run))
 ankle.applyAxisAngle(up,hipTurn)
 let axis=local.clone().applyAxisAngle(up,-hipTurn)
 axis.x*=.24;axis.applyAxisAngle(up,hipTurn)
 ankle.addScaledVector(axis,run*speed/(4*(1.15+speed*.195))*stride)
 ankle.y+=run*(.16*lift+.052*Math.max(0,-stride))
 if(dunk){
 const kneeUp=dunk.drive,back=s<0
 const foot=V(s*.144,.10+jump+.033*stand,back?-.07:.06)
 foot.y+=kneeUp*(back?.265:.55)
 foot.z+=kneeUp*(back?.56:-.205)
 const stride=smooth((dunk.t/dunk.runTime+1)/.78)
 const stepLift=Math.sin(Math.PI*stride)
 foot.z+=(back?-.118:.145)*dunk.plant
 if(dunk.t<0){
 foot.y+=(back?.19:.06)*stepLift
 foot.z+=(back?1:-1)*(.205-.59*stride)*(1-smooth((dunk.t+.155)/.155))
 }
 ankle.lerp(foot,smooth((dunk.t+dunk.runTime)/.12))
 }
 if(hip.distanceTo(ankle)>.937)ankle.y=hip.y-Math.sqrt(Math.max(.02,.937**2-(ankle.x-hip.x)**2-(ankle.z-hip.z)**2))
 let knee=ik(hip,ankle,.47,.47,V(.23*s,0,-1).applyAxisAngle(up,hipTurn))
 limb(part('thigh'),hip,knee,hipTurn);limb(part('shin'),knee,ankle,hipTurn)
 part('shoe').position.copy(ankle)
 part('shoe').rotation.set(-.72*run*lift-.23*stand-(dunk?.drive??0)*(s<0?.94:.32),-s*.19+hipTurn,0,'YXZ')
 let shadow=footshade[(s+1)/2];shadow.position.set(ankle.x,.012,ankle.z-.06);shadow.material.opacity=.85/(1+15*(ankle.y-.1))
 let shoulder=torso(s*.226,.474,0)
 let wrist=V(-.47,1.069+.07*breath,-.44+run*.37*stride)
 let finger=V(-.15,-.59,-.8),palm=V(.8,-.64,0)
 if(s>0){
 let handHeight=.712+.427*bounce+.093*Math.sin(phase*2*pi)-.096*run
 wrist.set(.54,Math.max(handHeight,ball.y+.144),ball.z+.106)
 finger.set(.08,-.64+.53*bounce,-1)
 palm.set(-.18,-1,.1)
 }
 if(shot>.48||shot<0&&waiting){
 let relax=shot<0?1-pass:smooth((shot-.48)/.4)
 wrist.lerp(V(s*.335,.86,-.35),relax)
 finger.lerp(V(0,-1,-.38),relax)
 }
 let raised=s>0?V(.008,-.09-.062*extend,.148-.042*extend):V(-.139,-.038,.085)
 let shootingWrist=pocket.clone().add(raised)
 if(s<0)shootingWrist.addScaledVector(V(-.118,-.145,-.004),extend)
 let flick=shot<0?0:smooth((shot-.301)/.099)
 if(shot>.34){
 shootingWrist.lerp(pelvis.clone().add(s>0?V(.175,.99,-.337):V(-.228,.835,-.378)),smooth((shot-.34)/.106))
 }
 wrist.lerp(shootingWrist,gather)
 let dir=s>0?V(.018,.96-extend*.78-flick*.98,-.26-extend*.68):V(.15,.76,-.72)
 finger.lerp(dir,gather)
 palm.lerp(s>0?V(0,.33+.66*extend-flick*1.58,-.95):V(1,.12,0),gather)
 if(pass>0&&s>0)wrist.lerp(V(.399,1.13,-.34),pass)
 if(guard){
 wrist.set(s*(.766-.4*stretch),pelvis.y+.38+.082*s*Math.sin(time*3.1)+.70*stretch,-.29)
 finger.set(s*(1-stretch),.1+stretch,-.24)
 palm.set(.12,-.25,-1)
 if(s<0){
 wrist.lerp(V(-.22,pelvis.y+.12,-.88),poke)
 finger.lerp(V(0,-.25,-1),poke)
 palm.lerp(V(.53,-1,-.04),poke)
 }
 }
 if(dunk){
 const {t,relax,blocked}=dunk
 let right=s>0,raise=smooth((t+.055)/.34),snap=smooth((t-.365)/.16)
 const grip=ball.clone().add(right?V(.042,-.096,.113):V(-.16,-.022,.087))
 if(right){
 grip.lerp(ball.clone().add(V(.01,-.133+.107*snap,.108+.067*snap)),raise)
 if(t>.49){
 // Keep the wrist outside the net while the fingers curl over the near rim.
 grip.set(.209,3.18-.083*smooth((t-.49)/.116),.277-Math.hypot(pos.x,pos.z)+.14*smooth((t-.57)/.13))
 }
 finger.lerp(V(.02,.62+.34*raise-.99*snap,-.72),dunk.gather)
 palm.lerp(V(-.38,.35-.95*snap,-.8),dunk.gather)
 }else{
 grip.lerp(V(-.73,pelvis.y+.215,.18),smooth((t+.034)/.255))
 finger.lerp(V(-.59,-.22,-.64),dunk.gather)
 }
 let drop=blocked?smooth((t-.16)/.26):relax
 grip.lerp(V(s*.41,pelvis.y+.023,-.39),drop)
 finger.lerp(V(.07,-1,-.21),drop)
 wrist.lerp(grip,dunk.gather)
 }
 let target=wrist.clone().sub(shoulder).clampLength(.135,.64).add(shoulder)
 let elbow=ik(shoulder,target,.34,.302,V(s*.47,-.57,.97).lerp(V(.16*s,-1,-.27),dunk?dunk.drive:guard?stretch:gather))
 limb(part('arm'),shoulder,elbow);limb(part('fore'),elbow,target)
 let hand=part('hand');hand.position.copy(target)
 let y=finger.normalize().negate(),x=y.clone().cross(palm.negate()).normalize(),z=x.clone().cross(y)
 hand.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))
 }
 return ball.applyQuaternion(root.quaternion).add(pos)
 }
}
export function basketball(scene){
 let b=new T.Group();scene.add(b)
 let tex=canvas(512,256,(c,w,h)=>{
 c.fillStyle='#f86a22';c.fillRect(0,0,w,h);c.fillStyle='#9a2d1455'
 for(let y=0;y<h;y+=3)for(let x=0;x<w;x+=3)c.fillRect(x+y%2,y,1.6,1.5)
 })
 mesh(b,new T.SphereGeometry(.122,48,28),new T.MeshStandardMaterial({map:tex,roughness:.64})).castShadow=true
 let black=new T.MeshBasicMaterial({color:0x301722})
 for(let i=0;i<4;i++){
 let pts=[]
 for(let j=0;j<80;j++){
 let a=j*pi/40,d=.1216
 let vec=V(Math.cos(a),Math.sin(a),0)
 if(i==1)vec.set(0,Math.sin(a),Math.cos(a))
 if(i>=2)vec.set(Math.cos(a),.67*(i==2?1:-1)*(.85+.64*Math.cos(2*a)),Math.sin(a)).normalize()
 pts.push(vec.multiplyScalar(d))}
 mesh(b,new T.TubeGeometry(new T.CatmullRomCurve3(pts,true),80,.0035,5,true),black)}
 return b
}
