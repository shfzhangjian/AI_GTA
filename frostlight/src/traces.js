import * as T from 'three'
import {V,pi,sin,cos,abs,texture,clamp,makeShadow} from './shared.js'
// A short ring buffer keeps boot marks on the ground and airborne powder in world space.
export function traces(scene,shTex){
 const soles=Array.from({length:8},()=>{
   const m=makeShadow(scene,shTex,.38,.56);m.visible=false;return m
 })
 // The pelvis, mittens and boards cast independent soft contact shadows.
 // They cling to the slope during a slide, including cross-slope rotation.
 const under=Array.from({length:4},()=>[[.97,.74],[.42,.31],[.42,.31],[.27,2.2],[.27,2.2]].map(([w,h])=>makeShadow(scene,shTex,w,h)))
 const flat=new T.Quaternion().setFromAxisAngle(V(1,0,0),-pi/2),point=V(),surf=V()
 const n=192,o=new T.Object3D()
 const tread=texture(64,128,g=>{
   g.fillStyle='#fff';g.beginPath();g.roundRect(5,2,54,81,24);g.roundRect(10,86,44,40,12);g.fill()
   for(let y=19;y<118;y+=15)g.clearRect(4,y,58,4)
 })
 const footprints=new T.InstancedMesh(new T.PlaneGeometry(.136,.308),new T.MeshBasicMaterial({color:0x436397,map:tread,transparent:true,depthWrite:false,opacity:.36}),n)
 footprints.frustumCulled=false;footprints.count=0;scene.add(footprints)
 let f=0,ptr=0
 const pos=new Float32Array(450*3),vel=new Float32Array(450*3),life=new Float32Array(450)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('life',new T.BufferAttribute(life,1))
 const cloud=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,
 vertexShader:`attribute float life;varying float a;void main(){a=life*1.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(36./gl_Position.w,1.,8.);}`,
 fragmentShader:`varying float a;void main(){if(a<=0.)discard;gl_FragColor=vec4(.9,.97,1.,a*(1.-smoothstep(.1,.5,distance(gl_PointCoord,vec2(.5)))));}`}))
 cloud.frustumCulled=false;scene.add(cloud)
 const rand=()=>Math.random()-.5
 return function update(t,dt,players){
   for(let i=0;i<450;i++)if(life[i]>0){
     life[i]-=dt;vel[i*3+1]-=dt*5.2
     for(let j=0;j<3;j++)pos[i*3+j]+=vel[i*3+j]*dt
   }
   for(const m of soles)m.visible=false
   for(const list of under)for(const m of list)m.visible=false
   for(const p of players){
     if(p.done)continue
     const r=p.run,s=p.state
     if(r&&(r.g.id===2||r.g.id===3)&&s){
       const skier=r.g.id===2,base=skier?p.gear[2].position:p.person.root.position
       const rot=p.person.root.quaternion,lm=p.person.landmarks,on=under[p.i]
       if(skier)p.shade.quaternion.copy(rot).multiply(flat)
       for(let h=0;h<5;h++){
         if(h>=3&&!skier)continue
         const m=on[h]
         if(h>2)point.set(h===3?-.15:.15,0,-.03)
         else if(!h)point.lerpVectors(lm[23],lm[24],.5)
         else point.lerpVectors(lm[14+h],lm[18+h],.64)
         const height=point.y+(s.air||0)
         const opacity=h>2?.5*clamp(1-height*7):h===0?.48*clamp(1-height*1.43):.54*clamp(1-height*3.9)
         if(opacity<.008)continue
         m.visible=true;m.material.opacity=opacity
         point.y=skier?.014:.019
         m.position.copy(point).applyQuaternion(rot).add(base)
         m.quaternion.copy(rot).multiply(flat)
       }
       const hit=p.reaction
       if(hit?.fall){
         const progress=hit.age/hit.duration
         const contact=[.232,.282,.21,.306][p.i]
         const edge=Math.max(0,1-hit.age*6.2),dust=clamp(1-Math.abs(progress-contact)*12)
         const count=Math.round((edge*132+dust*224)*dt*hit.strength)
         for(let k=0;k<count;k++){
           const j=ptr++%450,i=j*3
           point.copy(lm[23]);point.x+=rand()*.7;point.z+=rand()*.52;point.y=.065
           surf.copy(point).applyQuaternion(rot).add(base)
           pos[i]=surf.x;pos[i+1]=surf.y;pos[i+2]=surf.z
           surf.set(hit.side*(dust*.75-edge)+rand()*4,.18+Math.random()*(edge?2.3:1.62),rand()*3+.4).applyQuaternion(rot)
           vel[i]=surf.x;vel[i+1]=surf.y;vel[i+2]=surf.z;life[j]=.13+Math.random()*.31
         }
       }
     }
     if(!r||r.g.id===3){
       const root=p.person.root,h=root.rotation.y,marks=p.person.landmarks
       p.soles??=[false,false]
       for(let j=0;j<2;j++){
         const heel=marks[29+j],toe=marks[31+j]
         const x=(heel.x+toe.x)*.5,z=(heel.z+toe.z)*.5
         const yaw=h+Math.atan2(heel.x-toe.x,heel.z-toe.z)
         const low=Math.min(heel.y,toe.y)+root.position.y-(r?.11:.034)
         const shade=soles[p.i*2+j]
         shade.position.set(root.position.x+cos(h)*x+sin(h)*z,.027,root.position.z-sin(h)*x+cos(h)*z)
         shade.rotation.set(-pi/2,yaw,0,'YXZ')
         shade.visible=low<.16
         shade.material.opacity=(r?.33:.48)*clamp(1-low/.16)
         // Deposit one matching tread each time the boot touches down.
         if(low>.036)p.soles[j]=false
         if(!r&&low<.013&&!p.soles[j]&&abs(p.groundSpeed)>.3&&p.pos.y<.02){
           p.soles[j]=true
           o.position.copy(shade.position);o.position.y=.024;o.rotation.copy(shade.rotation)
           o.updateMatrix();footprints.setMatrixAt(f++%n,o.matrix);footprints.count=Math.min(f,n);footprints.instanceMatrix.needsUpdate=true
         }
       }
     }
     if(r&&r.g.id<=3&&s?.speed>3&&!s.air&&r.wait===0){
       const d=s.ground||s.position
       for(let k=0;k<s.speed*dt*10;k++){
         const i=ptr++%450,j=i*3,sgn=rand()>0?1:-1,l=rand()*.25+sgn*(r.g.id===1?.56:.23)
         const a=s.yaw,x=sin(a),z=cos(a)
         let behind=.24+Math.random()*.36,side=l
         if(r.g.id===3){
           const lm=p.person.landmarks,heel=lm[29+Number(lm[30].y<lm[29].y)]
           side=heel.x+rand()*.12;behind=heel.z+.09+Math.random()*.12
         }
         pos[j]=d.x+z*side+x*behind;pos[j+1]=d.y+.06;pos[j+2]=d.z-x*side+z*behind
         vel[j]=rand()*1.9+x;vel[j+1]=.42+Math.random()*1.71;vel[j+2]=rand()*1.9+z;life[i]=.16+Math.random()*.38
       }
     }
   }
   g.attributes.position.needsUpdate=true;g.attributes.life.needsUpdate=true
 }
}
