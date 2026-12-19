import * as T from 'three'
import {createRig} from './rig.js'
import {bindKit} from './uniform.js'
import {setStroke} from './stroke.js'
import athletes from './athletes.json'
import {profiles} from './profiles.js'

let stage,version=0
function studio(){
 const scene=new T.Scene()
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
 const camera=new T.OrthographicCamera(-2.6,2.6,2,-2,.1,20)
 camera.position.set(1.65,3.23,8)
 camera.lookAt(-.12,1.55,0)
 const sun=new T.DirectionalLight(0xfff4dd,2.16)
 sun.position.set(-3,6,5)
 const rim=new T.DirectionalLight(0xe7fcff,2.5)
 rim.position.set(3,4,-3)
 scene.add(sun,rim,new T.HemisphereLight(0xffffff,0xbadaff,1.95))
 const shadow=new T.Mesh(new T.CircleGeometry(1,48),new T.MeshBasicMaterial({color:0x103466,transparent:true,opacity:.22}))
 shadow.rotation.x=-Math.PI/2
 const ball=new T.Mesh(new T.SphereGeometry(.171,24,16),new T.MeshStandardMaterial({color:0xdfff15}))
 const ring=new T.Mesh(new T.TorusGeometry(.31,.027,8,48),new T.MeshBasicMaterial({transparent:true}))
 scene.add(shadow,ball,ring)
 return {scene,renderer,camera,shadow,ball,ring,rigs:[]}
}
export function showAthlete(container,id){
 const current=++version
 const {scene,renderer,camera,shadow,ball,ring,rigs}=stage??=studio()
 for(const r of rigs)if(r)r.root.visible=false
 const r=rigs[id]??=createRig(id,1)
 if(!r.root.parent){bindKit(r,athletes[id]);scene.add(r.root)}
 r.root.visible=true
 const canvas=renderer.domElement
 container.appendChild(canvas)
 ring.material.color.set(profiles[id].accent)
 const p={id,x:0,z:0,hx:0,hz:0,run:0,stride:0,dashAge:2}
 const a=setStroke(p,{at:0,x:-1.3,y:.94,z:.89,side:-1},'super',1)
 const start=performance.now()
 let size=''
 function frame(now){
  if(current!==version||!container.isConnected||container.closest('[hidden]'))return
  const w=container.clientWidth,h=container.clientHeight
  if(size!==w+'x'+h&&w&&h){
   size=w+'x'+h
   renderer.setPixelRatio(Math.min(2,devicePixelRatio))
   renderer.setSize(w,h)
   const height=Math.max(3.91,5.05*h/w)
   camera.left=-(camera.right=w/h*height/2)
   camera.bottom=-(camera.top=height/2)
   camera.updateProjectionMatrix()
  }
  const t=((now-start)/1000%3.6-1.51)*.55
  p.stroke=t<.62?a:null
  const incoming=t<0
  const shot=profiles[id].shot
  const dx=incoming?-t*1.8:t*3-Math.sin(Math.PI*t)*shot.spin
  const dy=incoming?-t*2:shot.loft*2.65*t-3*t*t
  ball.position.set(a.x+dx,a.y+dy,a.z+Math.abs(t)*(incoming?7:7*shot.speed))
  ball.visible=Math.abs(t)<.38
  r.pose(p,ball.position,t)
  shadow.scale.set(1.16,.81,1)
  ring.visible=t>0&&t<.19
  ring.position.set(a.x,a.y,a.z)
  ring.scale.setScalar(1+t*9)
  ring.material.opacity=1-t/.19
  renderer.render(scene,camera)
  requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
