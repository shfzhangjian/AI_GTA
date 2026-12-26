import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {modelOf,release} from './craftdata.js'
import {driveInfo} from './chassis.js'
import {carPose,spinCar,switchCar} from './powertrain.js'
import {camera,framing,litScene,portrait,clamp,$,btn} from './studioUI.js'
import {renderer} from './world.js'
import {play,rollSound} from './audio.js'

const PI=Math.PI, tau=2*PI
const kraft=0xc38242,white=0xfff6d7,red=0xef5d44,gold=0xffb731,sea=0x278578
const mint=0x75c589,grass=0x93cf86,navy=0x39575e,cocoa=0x603928,rose=0xf7959c
const baseX=-5,finishX=5
function group(parent,x=0,y=0,z=0){
  const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
}
function map(w,h,paint){
  const c=document.createElement('canvas');c.width=w;c.height=h
  const ctx=c.getContext('2d');paint(ctx,w,h)
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
}
function skyTexture(){
 return map(8,512,(c,w,h)=>{
   const gradient=c.createLinearGradient(0,0,0,h)
   gradient.addColorStop(0,'#64c5ed');gradient.addColorStop(.54,'#ffefbc')
   gradient.addColorStop(1,'#f0bf90');c.fillStyle=gradient;c.fillRect(0,0,w,h)
 })
}
function laneTexture(){
 return map(2048,512,(ctx,w,h)=>{
    ctx.fillStyle='#477785';ctx.fillRect(0,0,w,h)
    for(const y of [0,h-64]){
      ctx.fillStyle='#ffeabe';ctx.fillRect(0,y,w,64)
      ctx.fillStyle='#f07b58'
      for(let x=0;x<w;x+=140)ctx.fillRect(x,y,70,64)
    }
    ctx.fillStyle='#ffecbb'
    for(const y of [77,h-85])ctx.fillRect(0,y,w,8)
    for(let x=66;x<w;x+=111)ctx.fillRect(x,250,58,11)
    for(const x of [w/2-538,w/2+479])for(let i=0;i<2;i++)for(let k=0;k<10;k++){
      ctx.fillStyle=(i+k)%2===0?'#fbf5dc':'#243e4d'
      ctx.fillRect(x+i*33,91+33*k,33,33)
    }
    // Speckled fibres in the printed kraft road.
    const img=ctx.getImageData(0,0,w,h)
    let seed=567
    for(let i=0;i<img.data.length;i+=4){
      seed=seed*16807%2147483647
      const n=(seed%26-13)+3*Math.sin(i*.053)
      for(let j=0;j<3;j++)img.data[i+j]+=n
    }
    ctx.putImageData(img,0,0)
 })
}
function roadScenery(scene){
 const stage=group(scene),builder=group(stage),batches=new Map(),whirls=[]
 function add(parent,geometry,color,x,y,z){
   const q=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:.9}))
   q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;parent.add(q);return q
 }
 function box(g,c,x,y,z,w,h,d){
   return add(g,new T.BoxGeometry(w,h,d),c,x,y,z)
 }
 function panel(g,c,shape,x,y,z,depth=.095){
   return add(g,new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:8}),c,x,y,z)
 }
 function paper(g,c,x,y,z,pts,depth=.095){
   return panel(g,c,new T.Shape(pts.map(([u,v])=>new T.Vector2(u,v))),x,y,z,depth)
 }
 function disc(g,c,x,y,z,r,d=.104){
   return add(g,new T.CylinderGeometry(r,r,d,32).rotateX(PI/2),c,x,y,z)
 }
 function hill(x,z,w,h,c){
   const p=new T.Shape()
   p.moveTo(-w,-1);p.lineTo(-w,0)
   p.bezierCurveTo(-w*.66,h*.18,-w*.57,h,0,h)
   p.bezierCurveTo(w*.41,h,w*.62,h*.31,w,0)
   p.lineTo(w,-1);p.closePath()
   panel(builder,c,p,x,0,z,.13)
 }
 function cloud(x,y,z,s){
   const p=new T.Shape()
   p.moveTo(-.74,0);p.bezierCurveTo(-1.19,.07,-.99,.61,-.59,.52)
   p.bezierCurveTo(-.54,1.03,.31,1.08,.369,.6)
   p.bezierCurveTo(.68,.79,.87,.53,.849,.345)
   p.bezierCurveTo(1.17,.304,1.02,0,.837,0)
   p.closePath();panel(builder,white,p,x,y,z,.127).scale.setScalar(s)
 }
 function tree(x,z,h,c){
   const g=group(builder,x,-.05,z);g.scale.setScalar(h)
   box(g,kraft,0,.17,0,.093,.34,.09)
   for(let k=0;k<2;k++){
     const w=.335-k*.071
     const x0=[[-w,0],[0,.478],[w,0]]
     paper(g,c,0,.251+.235*k,.022*k,x0,.052)
     paper(g,c===sea?0x389f85:0xb1dc72,0,.251+.235*k,.022*k+.052,[[0,0],[0,.478],[w,0]],.006)
   }
 }
 function pinwheel(x,z,h){
   box(builder,kraft,x,h*.5,z,.099,h,.078)
   const g=group(stage,x,h,z+.06)
   for(let i=0;i<4;i++){
     const a=i*PI/2
     const flap=group(g);flap.rotation.z=a
     const c=[red,gold,sea,rose][i]
     paper(flap,c,0,0,0,[[0,0],[.67,.09],[.49,.512],[.284,.399]],.048)
     paper(flap,white,0,0,.048,[[.276,.044],[.58,.08],[.475,.413]],.006)
   }
   disc(g,gold,0,0,.098,.123)
   disc(g,white,0,0,.158,.078)
   whirls.push(g)
 }
 function flower(x,z,c,s){
   const g=group(builder,x,-.063,z);g.scale.setScalar(s)
   for(let i=0;i<5;i++)disc(g,c,.108*Math.sin(i*tau/5),.133+.108*Math.cos(i*tau/5),0,.082,.044)
   disc(g,gold,0,.133,.036,.073,.037)
 }
 function bouquet(x,z,h,c){
   box(builder,sea,x,h/2-.26,z,.054,h,.065)
   for(const k of [-1,1])disc(builder,k<0?sea:mint,x+k*.149,h*.36-.133,z+.02+.023*k,.151,.036).scale.y=.47
   const g=group(builder,x,h-.225,z+.044)
   for(let i=0;i<7;i++)disc(g,c,.217*Math.sin(i*tau/7),.217*Math.cos(i*tau/7),0,.135,.056)
   disc(g,gold,0,0,.066,.152,.087)
 }
 function post(x,finish){
   const front=-2.39
   box(builder,kraft,x,1.285,front,.094,2.57,.088)
   box(builder,white,x,.145,front,.293,.374,.318)
   disc(builder,gold,x,2.571,front,.103,.111)
   const dir=finish?1:-1
   for(let i=0;i<5;i++)for(let j=0;j<3;j++){
     box(builder,(i+j)%2?white:finish?navy:red,x+dir*(.12+.172*i),2.334-j*.171,front,.173,.172,.069)
   }
 }
 scene.background=skyTexture()
 // Collaged hill layers and painted clouds behind the paper racing strip.
 box(builder,grass,0,-.26,-4.3,68,.25,5.6)
 box(builder,0x82bd75,0,-.372,12,68,.23,20)
 for(let i=-4;i<=4;i++){
   hill(i*4.67,-8.5+((i+4)%3)*.18,4.25,1.77+1.17*(1+Math.sin(3.17*i+.57))*.5,0x8acbc4)
   hill(i*3.69+.86,-6.5+((i+4)%3)*.24,3.63,1.33+.88*Math.cos(i*1.7),0xb5dc8c)
   hill(i*3.57-1.7,-5.1+((i+4)%3)*.17,3.71,1.02+.4*Math.cos(i*1.92),mint)
   cloud(i*3.91-.16,2.87+.32*Math.sin(2*i),-7.19,.81+.19*Math.cos(i*2))
 }
 // A hanging paper sun.
 const sun=group(stage,-5.32,3.8,-6.1)
 for(let i=0;i<12;i++){
   const t=tau*i/12
   box(sun,gold,.836*Math.sin(t),.836*Math.cos(t),0,.124,.248,.07).rotation.z=-t
 }
 disc(sun,gold,0,0,0,.67,.122)
 for(const k of [-1,1]){
   disc(sun,cocoa,k*.245,.077,.063,.05,.038)
   disc(sun,rose,k*.376,-.066,.072,.086,.031).scale.y=.61
 }
 add(sun,new T.TorusGeometry(.102,.019,6,15,2.7),cocoa,0,-.029,.072).rotation.z=PI+.221
 for(let i=-10;i<=10;i++){
   const x=i*1.327-.53
   if(Math.abs(Math.abs(x)-5)>.54)tree(x,-3.871+.47*Math.sin(i),1.62+.622*Math.cos(i*3.37),i%2?sea:0x7cc854)
 }
 pinwheel(-8.25,-3,2.37);pinwheel(1.64,-3.17,2.42);pinwheel(8.03,-3.03,2.91)
 post(baseX,false);post(finishX,true)
 for(let i=0;i<37;i++)flower(-13.8+i*.76,-2.94-.35*Math.sin(i*2),[red,white,rose][i%3],.48+Math.abs(Math.cos(i))*.59)
 for(let i=0;i<21;i++)flower(-12.88+i*1.28,3.03+.35*Math.cos(i*1.28),[rose,white,white][i%3],.84+.4*Math.sin(i))
 for(let j=0;j<2;j++)for(let i=-7;i<=7;i++){
   const z=7.95+j*4.55+.68*Math.sin(3.24*i)
   const x=i*1.73+j*.57
   bouquet(x,z,.53+.32*Math.sin(i*2.37+j),[white,red,rose][(i+9+j)%3])
   flower(x+.64,z-.58,white,.95)
 }
 const deck=box(stage,kraft,0,-.128,0,20,.247,5)
 deck.material.map=map(1024,26,(ctx,w,h)=>{
   ctx.fillStyle='#ae7246';ctx.fillRect(0,0,w,h);ctx.fillStyle='#ffe5aa'
   ctx.fillRect(0,0,w,5);ctx.fillRect(0,h-5,w,5)
   ctx.lineWidth=2.6;ctx.strokeStyle='#ffe5aa';ctx.beginPath()
   for(let x=0;x<=w;x++)ctx.lineTo(x,13+8*Math.sin(x*PI/10))
   ctx.stroke()
 })
 deck.material.color.set(0xffffff)
 const lane=add(stage,new T.PlaneGeometry(20,5).rotateX(-PI/2),0xffffff,0,0,0)
 lane.material.map=laneTexture()
 // Collapse the scenery into one mesh per paper colour. The spinning flowers
 // and the player's vehicle retain their own pivots.
 builder.updateMatrixWorld(true)
 builder.traverse(o=>{
   if(!o.isMesh)return
   const c=o.material.color.getHex(),geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry
   if(!batches.has(c))batches.set(c,[])
   batches.get(c).push(geo.applyMatrix4(o.matrixWorld))
   if(geo!==o.geometry)o.geometry.dispose()
   o.material.dispose()
 })
 stage.remove(builder)
 const fibres=map(160,160,(ctx,w,h)=>{
   const im=ctx.createImageData(w,h);let seed=113
   for(let i=0;i<im.data.length;i+=4){
     seed=seed*16807%2147483647
     const v=239+seed%17
     im.data.set([v,v,v,255],i)
   }
   ctx.putImageData(im,0,0)
 })
 fibres.wrapS=fibres.wrapT=T.RepeatWrapping
 for(const [color,parts] of batches){
    const m=add(stage,mergeGeometries(parts,false),color,0,0,0)
    const {position,uv}=m.geometry.attributes
    for(let i=0;i<position.count;i++)uv.setXY(i,.52*position.getX(i),.52*(position.getY(i)+position.getZ(i)))
    m.material.map=fibres
    m.castShadow=false
    for(const p of parts)p.dispose()
 }
 sun.traverse(o=>{o.castShadow=false})
 return {stage,whirls,paperSun:sun}
}

const styles=`
#game[data-mode="1"]:has(#extra[data-road]) #stage{cursor:default!important}
#game #extra[data-road] #xdock{bottom:max(3.2vh,env(safe-area-inset-bottom))!important;left:50%;gap:.46em;padding:.55em .65em .62em;border-radius:1.4em;flex-wrap:wrap;width:max-content;max-width:95vw}
#game #extra[data-road] #xdock button{gap:.34em;height:2.77em;width:auto;min-width:5.43em;padding:.6em 1em;border-radius:.94em;background:#fceace;font-weight:800;box-shadow:inset 0 -.13em #dcb789}
#game #extra[data-road] #xdock button .ic{height:1.15em;width:1.15em}
#game #extra[data-road] #xdock button:first-of-type .ic{transform:scaleX(-1)}
#game #extra[data-road] #xdock button[data-x="rdrive:1"]{color:white;background:#268e78;box-shadow:inset 0 -.15em #1b6459}
#game #extra[data-road] #xdock button[data-x="rpower"]{background:#fc8560;color:white;box-shadow:inset 0 -.15em #cf5c36}
#game #extra[data-road] #xdock button[aria-pressed=true]{outline:.14em solid #ed8233;outline-offset:.08em}
#game #extra[data-road] #xdock button:disabled{opacity:.47}
#game #extra[data-road] #xdock button:enabled:hover{transform:translateY(-.14em)}
#roadStatus{display:flex;align-items:center;justify-content:center;position:absolute;bottom:calc(100% + .86em);left:50%;transform:translateX(-50%);background:#2c564bdf;color:#ffffeb;gap:.7em;padding:.52em 1em;border-radius:1.4em;font-weight:700;font-size:.92em}
#roadStatus span{display:block;min-width:6em;text-align:center}
#roadStatus progress{width:9.3em;height:.62em;border:none;border-radius:2em;overflow:hidden;appearance:none}
#roadStatus progress::-webkit-progress-bar{background:#fcf5d6}
#roadStatus progress::-webkit-progress-value{background:#ffbd32}
@media(max-aspect-ratio:103/100){
#game #extra[data-road] #xdock{width:min(94vw,30em);gap:.64em .58em;font-size:1em!important;bottom:max(3.1vh,env(safe-area-inset-bottom))!important}
#game #extra[data-road] #xdock button{flex:1;min-width:25%;height:3.2em;font-size:1.07em}
#game #extra[data-road] #xdock button:nth-of-type(n+4){min-width:41%}
}
`

export class RoadTest{
 constructor(workshop){
   this.w=workshop
   Object.assign(this,litScene(13))
   this.cam=camera()
   this.sun.position.set(-5,10,8);this.sun.shadow.mapSize.set(1024,1024)
   Object.assign(this,roadScenery(this.scene))
   const doc=structuredClone(workshop.doc)
   this.model=modelOf(doc)
   this.car=carPose(doc,this.model)
   this.rig=group(this.scene)
   const align=group(this.rig)
   align.rotation.y=PI/2;align.add(this.car)
   const bounds=new T.Box3().setFromObject(align,true)
   const size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3())
   align.position.set(-center.x,-bounds.min.y,-center.z)
   this.scale=Math.min(4.4/size.x,2.72/size.y,3.01/size.z)
   this.rig.scale.setScalar(this.scale)
   const drive=driveInfo(doc)
   this.speed=clamp(drive.speed*this.scale,1.58,3.55)
   this.polarity=drive.direction===-1?-1:1
   this.x=this.start=-4.36*this.polarity
   this.direction=0;this.power=true
   this.last=performance.now()
   $('extra').dataset.road='1'
   $('xleft').innerHTML='<style>'+styles+'</style>'
   $('xright').replaceChildren()
   // Keep buttons and arrows in screen order. rdrive uses motor commands,
   // while direction, wheel travel and progress are physical displacements.
   const reversed=this.polarity===-1
   $('xdock').innerHTML=btn('rdrive:'+(-this.polarity),'drive',reversed?'正转':'倒车')+btn('rdrive:0','pause','停止')+btn('rdrive:'+this.polarity,'drive',reversed?'反转':'前进')+btn('rpower','','断电')+btn('rback','back','返回工作台')+
   '<div id="roadStatus"><b>'+(reversed?'马达反接':'云朵试车道')+'</b><progress aria-label="赛道位置" max="10"></progress><span aria-live="polite"></span></div>'
   this.keys=e=>{
     if($('veil').children.length||e.target.nodeName==='INPUT')return
     const turn={ArrowLeft:-1,ArrowRight:1,' ':0}[e.key]
     if(turn==null)return
     e.preventDefault();e.stopImmediatePropagation()
     if(!e.repeat)this.action('rdrive',turn*this.polarity)
   }
   window.addEventListener('keydown',this.keys,true)
   this.controls();this.layout()
 }
 layout(){
   const w=innerWidth,h=innerHeight,isSmall=portrait()
   const top=$('bar').querySelector('.steps').getBoundingClientRect().bottom+5
   const bottom=$('roadStatus').getBoundingClientRect().top-5
   const area={x:0,y:top,w,h:Math.max(120,bottom-top)}
   this.ratio=framing(this.cam,[isSmall?6.81:11.76,5.72],area)
   this.follow=isSmall?.89:.61
   this.tall=isSmall
   this.draw()
 }
 controls(){
   rollSound(this.direction&&this.power)
   const el=$('xdock')
   const power=el.querySelector('[data-x=rpower]')
   power.textContent=this.power?'断电':'通电'
   for(const n of [-1,0,1]){
     const b=el.querySelector('[data-x="rdrive:'+n+'"]')
     const move=n*this.polarity
     b.disabled=!this.power||move===1&&this.x>=finishX||move===-1&&this.x<=baseX
     b.setAttribute('aria-pressed',this.power&&this.direction===move)
   }
   $('roadStatus').querySelector('span').textContent=!this.power?'电源已断开':this.direction>0?'向右前进':this.direction<0?'向左倒车':this.x===finishX?'到达终点！':this.x===baseX?'回到起点':'已停车'
 }
 action(k,n){
   if(k==='rback'){this.w.exitRoad();return}
   if(k==='rdrive'&&this.power){
     const next=Math.sign(+n)*this.polarity
     if(this.x>=finishX&&next>0||this.x<=baseX&&next<0)return
     this.direction=next
   }else if(k==='rpower'){
     this.direction=0;this.power=!this.power;switchCar(this.car,this.power)
   }else return
   this.controls();this.draw()
 }
 draw(){
   const x=this.x*this.follow
   const aim=this.tall?1.47:2.04
   this.paperSun.position.set(x*.81+(this.tall?-.53:1.04),this.tall?3.42:3.032,-6.1)
   this.paperSun.scale.setScalar(this.tall?1.12:.739)
   this.cam.position.set(x+7.8,aim+7.35,23)
   this.cam.lookAt(x,aim,0);this.cam.updateMatrixWorld()
   this.rig.position.x=this.x
   spinCar(this.car,(this.x-this.start)/this.scale)
   $('roadStatus').querySelector('progress').value=this.x-baseX
   renderer.render(this.scene,this.cam)
 }
 tick(dt,t){
   const now=performance.now(),step=t!=null&&Number.isFinite(dt)?dt:(now-this.last)/1000
   this.last=now
   if($('veil').children.length||document.hidden)return
   const elapsed=clamp(step,0,.1)
   if(this.direction){
      this.x=clamp(this.x+elapsed*this.speed*this.direction,baseX,finishX)
      if(this.x===finishX||this.x===baseX){
         this.direction=0;this.controls();play(this.x===finishX?'save':'snap')
      }
   }else if(now-(this.lastRender||0)<64)return
   for(const w of this.whirls)w.rotation.z=-now*.00092
   this.lastRender=now;this.draw()
 }
 leave(){
   rollSound(false)
   window.removeEventListener('keydown',this.keys,true)
   delete $('extra').dataset.road
   $('xleft').replaceChildren();$('xdock').replaceChildren()
   this.scene.background.dispose()
   release(this.stage);release(this.car)
   if(!this.car.getObjectById(this.model.id))release(this.model)
   this.sun.shadow.dispose()
 }
}
