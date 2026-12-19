import * as T from 'three'
import model from './coach.json'
let gl,scene,cam,host,azimuth,locked=false,rate=1,freeze=false,failure=false
const items={},materials={},vec=new T.Vector3(),rot=new T.Quaternion()
function init(){
 gl=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})
 gl.setPixelRatio(Math.min(devicePixelRatio,2))
 scene=new T.Scene();cam=new T.OrthographicCamera(-1,1,1,-1,.01,25)
 cam.up.set(0,0,1)
 let light=new T.HemisphereLight(0xf6fbff,0xe1e9ff,1.85)
 light.position.set(0,0,4);scene.add(light)
 for(const [x,y,z,pow] of [[-3,-5,6,2],[3,1,3,1.4]]){
  const key=new T.DirectionalLight(0xfff8f1,pow);key.position.set(x,y,z);scene.add(key)
 }
 for(const [name,meshes] of Object.entries(model[0])){
  const g=items[name]=new T.Group()
  for(const [color,verts,indices] of meshes){
   let mat=materials[color]??=new T.MeshStandardMaterial({color:parseInt(color,16),roughness:.75})
   let geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(indices);geo.computeVertexNormals()
   g.add(new T.Mesh(geo,mat))
  }
  scene.add(g)
 }
 const c=document.createElement('canvas');c.width=c.height=128
 const ctx=c.getContext('2d'),gr=ctx.createRadialGradient(64,64,0,64,64,64)
 gr.addColorStop(0,'#16285888');gr.addColorStop(1,'#14246a00');ctx.fillStyle=gr;ctx.fillRect(0,0,128,128)
 const shadow=new T.Mesh(new T.PlaneGeometry(1.18,.78),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}))
 scene.add(shadow);shadow.position.z=.004
 gl.domElement.addEventListener('pointerdown',ev=>{gl.domElement.setPointerCapture(ev.pointerId);locked=ev.clientX})
 gl.domElement.addEventListener('pointermove',ev=>{
  if(locked!==false){azimuth+=(ev.clientX-locked)*.016;locked=ev.clientX}
 })
 for(const event of ['pointerup','pointercancel','lostpointercapture'])gl.domElement.addEventListener(event,()=>locked=false)
}
function attach(el,n){
 if(failure)return false
 try{if(!gl)init()}catch{failure=true;return false}
 host=el
 azimuth=[2.53,.49,2.56,.73,.69,.53][n]
 freeze=false;rate=1;locked=false
 el.replaceChildren(gl.domElement)
 el.classList.add('has3d')
 return true
}
let w,h
function show(n,t){
 if(!gl||!host||!host.isConnected)return
 let x=host.clientWidth,y=host.clientHeight
 if(!x||!y)return
 if(w!==x||h!==y){gl.setSize(x,y,false);w=x;h=y}
 const len=[2.36,2.38,2.3,1.97,2.04,2.67][n]
 const r=Math.max(len/2,1.04*h/w)
 cam.top=r;cam.bottom=-r;cam.left=-r*w/h;cam.right=r*w/h;cam.updateProjectionMatrix()
 let z=len*.465
 cam.position.set(5*Math.sin(azimuth),-5*Math.cos(azimuth),z+.65)
 cam.lookAt(0,0,z)
 let ix=Math.min(29,Math.floor(t*30)),mix=t*30-ix,clip=model[1][n]
 for(const [name,g] of Object.entries(items)){
  const a=clip[ix][name],b=clip[ix+1][name]
  g.position.fromArray(a).lerp(vec.fromArray(b),mix)
  g.quaternion.fromArray(a,3).slerp(rot.fromArray(b,3),mix)
 }
 items.Rack.visible=items.Stand.visible=n>0
 items.Rack.children.forEach((m,i)=>{m.visible=i===0||Math.abs(Math.cos(azimuth))>.31})
 items.Stand.visible=n>0&&Math.abs(Math.cos(azimuth))>.31
 gl.render(scene,cam)
}
window.coach={attach,show,get speed(){return freeze?0:rate},turn(){azimuth+=Math.PI*.5},slow(){rate=rate===1?.5:1;return rate},hold(){freeze=!freeze;return freeze}}
