import * as T from 'three'
import {batch,V,pi,cos,sin,hypot,texture} from './shared.js'

export const flakes=[[-6,10,'雪人身旁'],[0,-32,'冰宫前庭'],[39,-5,'摩天轮小径'],[75,30,'冰场东岸'],[-48,23,'转马南边'],[6,57,'灯串长廊']]
export const collected=new Set()
export const tips=['雪人旁边藏着一片金雪花，你看到了吗？','冰滑梯上按住前进，身体前倾能滑得更快。','蓄到七成力再发冰壶，快停时扫冰试试。','找齐地图上的六片金雪花，一起点亮夜空吧！','冰场上按住前进可以跟着赛道走，记得蹬冰。','在摩天轮上往左看，能看见整片雪坡。','雪圈会侧漂，瞄准下一个拱门就要开始转弯。','玩靶场要留点提前量，雪球飞过去也要时间。']
export function quest(scene,env,chime,toast){
 const halo=texture(128,128,g=>{
   const grad=g.createRadialGradient(64,64,0,64,64,64)
   grad.addColorStop(0,'#ffdc65ba');grad.addColorStop(1,'#ffb53600')
   g.fillStyle=grad;g.fillRect(0,0,128,128)
 })
 const mat=new T.SpriteMaterial({map:halo,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 const flakes3D=flakes.map(([x,z])=>{
   const obj=new T.Group(),{beam,ball,flush}=batch(obj)
   for(let j=0;j<6;j++){
     let a=j*pi/3
     const point=(r,l=0)=>V(r*sin(a)+l*cos(a),r*cos(a)-l*sin(a),0)
     beam(0xffdc5c,V(),point(.53),.035,1.38)
     for(let s of [-1,1])beam(0xffdf95,point(.25),point(.39,s*.132),.026,1.3)
     ball(0xffe594,...point(.53),.055,.055,.055,1)
   }
   flush()
   const glow=new T.Sprite(mat);glow.scale.set(2.8,2.8,1);obj.add(glow)
   obj.position.set(x,1.43,z);scene.add(obj)
   return obj
 })
 let until=0,wasComplete=false
 return function update(t,players,lan){
   if(!players.length){collected.clear();until=0;wasComplete=false}
   flakes3D.forEach((o,i)=>{
     o.visible=!!players.length&&!collected.has(i)
     if(!o.visible)return
     o.position.y=1.34+sin(t*1.8+i)*.145;o.rotation.y=t*.84+i
     const p=players.find(p=>!p.run&&hypot(p.pos.x-o.position.x,p.pos.z-o.position.z)<1.86)
     if(!p)return
     collected.add(i);o.visible=false;chime();if(lan?.online)lan.flake(i)
     if(collected.size<flakes.length)toast('P'+(p.i+1)+' 找到了金雪花　'+collected.size+' / 6　·　'+flakes[i][2])
   })
   if(!wasComplete&&collected.size===flakes.length){wasComplete=true;until=t+25;toast('六片金雪花集齐！抬头看，烟花秀开始了！')}
   env.celebrate(t<until)
 }
}
