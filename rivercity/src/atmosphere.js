import * as T from 'three'
import {coord} from './landscape.js'
export function atmosphere(scene,night){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=128
 const c=canvas.getContext('2d')
 const fade=c.createRadialGradient(64,64,0,64,64,64)
 fade.addColorStop(0,'white');fade.addColorStop(.36,'#ffffffad');fade.addColorStop(1,'#ffffff00')
 c.fillStyle=fade;c.fillRect(0,0,128,128)
 const smoke=new T.CanvasTexture(canvas)
 const flag=document.createElement('canvas')
 flag.width=flag.height=128
 const f=flag.getContext('2d')
 f.beginPath();f.arc(64,53,45,0,Math.PI*2)
 f.moveTo(38,84);f.lineTo(64,123);f.lineTo(90,84);f.closePath()
 f.fillStyle='#ff974d';f.strokeStyle='#fffce7';f.lineWidth=5;f.stroke();f.fill()
 f.fillStyle='#40230c';f.font='bold 72px Arial';f.textAlign='center';f.fillText('!',64,79)
 const map=new T.CanvasTexture(flag);map.colorSpace=T.SRGBColorSpace
 const pin=new T.Sprite(new T.SpriteMaterial({map,depthTest:false,depthWrite:false,transparent:true,sizeAttenuation:false}))
 pin.scale.setScalar(.041);pin.renderOrder=23;pin.visible=false;scene.add(pin)
 const pulse=new T.Mesh(new T.RingGeometry(.963,1,48).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xffbe63,transparent:true,depthTest:false,depthWrite:false}))
 scene.add(pulse);pulse.visible=false;pulse.renderOrder=15
 const group=new T.Group()
 scene.add(group)
 let pool=[],sources=[],storm=false,smog=false,site=null,alt=0
 function stack(pos,size,kind){
   for(let i=0;i<12;i++){
     const index=pool.length
     let obj=group.children[index]
     if(!obj){
       obj=new T.Sprite(new T.SpriteMaterial({map:smoke,depthWrite:false,transparent:true}))
       group.add(obj)
     }
     obj.visible=true
     obj.material.color.setHex(kind===2?0xff8128:kind===1?0x323034:0xf7f8ef)
     obj.material.blending=kind===2?T.AdditiveBlending:T.NormalBlending
     pool.push({obj,pos,size,kind,offset:index*.618})
   }
 }
 function event(e,objs){
   pool.length=0
   group.children.forEach(s=>s.visible=false)
   for(const o of objs){
     const id=o.userData.id
     if(id==='power')stack(o.localToWorld(new T.Vector3(-10.66,31.5,1.16)),1.25,0)
     if(id==='factory')stack(o.localToWorld(new T.Vector3(16.48,20,-5.44)),.65,0)
     if(pool.length>=180)break
   }
   storm=e?.key==='river';smog=e?.key==='smog'
   pin.visible=pulse.visible=e?.index!=null
   if(!pin.visible)return
   const o=objs.find(o=>o.userData.index===e.index)
   if(!o){pin.visible=pulse.visible=false;return}
   site=coord(e.index)
   alt=o.geometry.boundingBox.max.y*o.scale.y+7
   pin.position.copy(site);pulse.position.copy(site);pulse.position.y=1
   if(e.key==='fire'||smog){
      const p=site.clone();p.y=12
      stack(p,1.6,1);stack(p,1,1)
      if(e.key==='fire')stack(p,1.15,2)
   }
 }
 function move(t,dist){
   if(pin.visible){
     const f=(t*.61)%1
     pulse.scale.setScalar(19+23*f);pulse.material.opacity=.89*(1-f)
     pin.position.y=alt+dist*(.019+.003*Math.sin(t*3.2))
   }
   for(const {obj,pos,size,kind,offset} of pool){
     const f=(t*(kind===2?.91:.23)+offset)%1
     obj.position.copy(pos)
     obj.position.y+=f*(kind===2?11:32)*size
     obj.position.x+=size*(Math.sin(f*7+offset)*2+f*f*(kind===2?3:19))
     obj.position.z+=size*(Math.cos(f*7+offset)*2+f*4)
     obj.scale.setScalar(size*(kind===2?12-10*f:6+22*f))
     obj.material.opacity=(1-f)*(kind===0?.25*(1-.8*night.value):kind===2?.92:.72)
   }
   return storm?1.9:smog?2.3:1
 }
 return {event,move}
}
