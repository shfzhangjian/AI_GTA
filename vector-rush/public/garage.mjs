const resource=name=>new URL(name,import.meta.url).href
import * as T from 'three'
import {prepare} from './assets.mjs'
import {ship} from './ship.mjs'
import {fleet} from './fleet.mjs'
import {kits} from './sim.mjs'
import {skyMap} from './materials.mjs'
let renderer,token=0
export function openGarage(current,track,select,back){
 const dialog=document.querySelector('#garage')
 const $=q=>dialog.querySelector(q)
 let model=current,kit=-1,heading=-.69,held=null,unit,ready=false
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.1,100)
 scene.environment=skyMap
 const light=new T.DirectionalLight(0xfff2df,3.1);light.position.set(3,8,-5);scene.add(light)
 const backlight=new T.DirectionalLight(0xbce9ff,2.4);backlight.position.set(-6,3,6)
 scene.add(backlight,new T.HemisphereLight(0xf8fdff,0x9794ae,1.2))
 dialog.hidden=false
 const key=++token
 function close(){token++;dialog.hidden=true;back?.()}
 $('#garageClose').onclick=close
 $('#choose').onclick=()=>{select(model);close()}
 const stage=$('#stage')
 $('#hangarFleet').innerHTML=fleet.map((f,i)=>'<button><img src="'+resource('falcon'+i+'-1.png')+'" alt="">'+f[1]+'</button>').join('')
 $('#hangarKit').innerHTML=['原装',...kits.map(k=>k[1])].map(n=>'<button>'+n+'</button>').join('')
 function refresh(){
  const f=fleet[model]
  $('#machine').textContent=f[1];$('#spec').textContent=f[2]
  $('#effect').textContent=kit<0?'赛道中拾取附件可改装机体，按 E 或点技能键释放':kits[kit][3]
  $('#still').src=resource('falcon'+model+'-1.png')
  $('#stillKit').hidden=kit<0
  if(kit>=0)$('#stillKit').src=resource('kit'+kit+'.png')
  dialog.querySelectorAll('#hangarFleet button').forEach((el,i)=>{
   el.classList.toggle('chosen',i===model);el.onclick=()=>{model=i;refresh()}
  })
  dialog.querySelectorAll('#hangarKit button').forEach((el,i)=>{
   el.classList.toggle('chosen',i===kit+1);el.onclick=()=>{kit=i-1;refresh()}
  })
  if(ready&&unit?.userData.model!==model){
   if(unit)scene.remove(unit)
   unit=ship(model);scene.add(unit)
  }
 }
 refresh()
 stage.onpointerdown=e=>{stage.setPointerCapture(e.pointerId);held=e.clientX}
 stage.onpointermove=e=>{if(held!=null){heading+=(e.clientX-held)*.013;held=e.clientX}}
 stage.onlostpointercapture=()=>held=null
 $('#still').hidden=false
 if(renderer)renderer.domElement.hidden=true
 prepare(track).then(()=>{
  if(key!==token)return
  renderer??=new T.WebGLRenderer({alpha:true,antialias:true})
  stage.append(renderer.domElement);renderer.domElement.hidden=false;$('#still').hidden=true;$('#stillKit').style.display='none'
  ready=true;refresh()
  function render(t){
   if(key!==token)return
   const w=stage.clientWidth,h=stage.clientHeight
   const ratio=Math.min(devicePixelRatio,1.45)
   if(renderer.domElement.width!==Math.floor(w*ratio)||renderer.domElement.height!==Math.floor(h*ratio)){
    renderer.setPixelRatio(ratio);renderer.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()
   }
   if(held==null)heading+=.0035
   cam.position.set(0,8.6,12.7).multiplyScalar(Math.max(1,1.16/cam.aspect));cam.lookAt(0,1.44,0)
   unit.rotation.y=heading;unit.animate({id:0,kit,v:2,vx:0,active:0,install:0},t/1000)
   renderer.render(scene,cam)
   requestAnimationFrame(render)
  }
  render(0)
 }).catch(()=>{$('#stillKit').style.display='';$('#still').hidden=false})
 return close
}
