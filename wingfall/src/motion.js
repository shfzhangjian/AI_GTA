import * as T from 'three'
import {random,smooth,clamp} from './flight.mjs'
import {exitMotion} from './exit.mjs'
import {height} from './terrain.mjs'
const V=T.Vector3,{floor,sin,cos,abs}=Math
export function motion(scene){
 const seed=random(559),count=180
 const geometry=new T.BufferGeometry(),pos=new Float32Array(count*6),colors=new Float32Array(count*6)
 const start=Float32Array.from({length:count*3},()=>seed())
 for(let i=0;i<count;i++){
 const c=seed()*.81+.31
 colors.set([.02,.03,.04,c*.86,c*.98,c],6*i)
 }
 geometry.setAttribute('position',new T.BufferAttribute(pos,3))
 geometry.setAttribute('color',new T.BufferAttribute(colors,3))
 const mat=new T.LineBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 const particles=new T.LineSegments(geometry,mat);particles.frustumCulled=false;scene.add(particles)
 const g=new T.PlaneGeometry(1,1);g.rotateX(-Math.PI/2)
 const sh=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{opacity:{value:.5}},vertexShader:`
 varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
 uniform float opacity;varying vec2 v;
 void main(){gl_FragColor=vec4(.012,.014,.027,opacity*(1.-smoothstep(.1,.5,length(v-.5))));}`})
 const shadow=new T.Mesh(g,sh);scene.add(shadow)
 return (p,cam)=>{
 let t=p.time,x=p.x,y=p.y,s=p.s
 particles.visible=t>1.8&&p.chute<.2
 if(particles.visible){
 const cold=smooth(1460,1830,y)
 mat.opacity=(.125+.26*cold)*smooth(1.8,3,t)
 const wrap=(v,n)=>v-Math.floor(v/n+.5)*n
 for(let i=0;i<count;i++){
 const a=3*i,k=6*i,r=start[a]
 let xx=wrap(24*r-x+t*.45,24),yy=wrap(22*start[a+1]-y-t*1.3,22),zz=wrap(32*start[a+2]+s,32)
 const l=(.33+.75*r)*p.v*.009
 pos[k]=xx+x;pos[k+1]=yy+y;pos[k+2]=zz-s
 pos[k+3]=xx+x-sin(p.heading)*l;pos[k+4]=yy+y+sin(p.gamma)*l;pos[k+5]=zz-s+cos(p.heading)*l
 }
 geometry.attributes.position.needsUpdate=true
 }
 shadow.visible=t<.11||p.chute>.01&&p.agl<43&&abs(s-4160)>62
 if(!shadow.visible)return
 if(t<.11){
 const {plank,sway,swing}=exitMotion(t)
 const z=Math.max(.15,plank)
 shadow.position.set(sway,2429.001+Math.min(.204,z*.08),-s-z)
 shadow.scale.set(.88+.24*abs(swing),1,.81);shadow.rotation.set(z<2.5?.0798:0,0,0)
 sh.uniforms.opacity.value=.86*smooth(.01,.45,plank);return
 }
 const a=clamp(p.agl*.32,0,8),xx=x+a,ss=s-a*.44
 const h=height(xx,ss);shadow.visible=h>0
 const nx=(height(xx-1,ss)-height(xx+1,ss))/2,nz=(height(xx,ss+1)-height(xx,ss-1))/2
 shadow.position.set(xx,h+.35,-ss);shadow.quaternion.setFromUnitVectors(new V(0,1,0),new V(nx,1,nz).normalize())
 shadow.scale.set(2.93+a*.42+6*p.chute,1,2.35+a*.33+2*p.chute);sh.uniforms.opacity.value=.59*(1-smooth(2,43,p.agl))
 }
}
