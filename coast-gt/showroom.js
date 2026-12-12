import * as T from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {makeCar} from './car.js'
import {disposeTree} from './render-resources.js'

export function showroom(){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
 renderer.domElement.setAttribute('aria-hidden','true')
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.27
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.65))
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.1,40)
 const generator=new T.PMREMGenerator(renderer),room=new RoomEnvironment()
 scene.environment=generator.fromScene(room,.027).texture
 scene.environmentIntensity=.94
 room.dispose();generator.dispose()
 scene.add(new T.HemisphereLight(0xdeebfc,0x575d69,1.35))
 const key=new T.DirectionalLight(0xffedd7,2.17);key.position.set(3,6,-4);scene.add(key)
 const rim=new T.DirectionalLight(0xc0d9ff,1.75);rim.position.set(-4,3,4);scene.add(rim)
 let car,angle=-.94,current='',stage
 function draw(){
  if(!stage||!car)return
  const w=stage.clientWidth,h=stage.clientHeight
  if(!w||!h)return
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()
  const radius=Math.max(8.5,7.1/camera.aspect)
  camera.position.set(Math.sin(angle)*radius,2.68,Math.cos(angle)*-radius)
  camera.lookAt(0,.63,0);renderer.render(scene,camera)
 }
 const resize=new ResizeObserver(draw)
 function mount(element){
  stage=element;stage.prepend(renderer.domElement);resize.observe(stage);draw()
 }
 function update(model,build){
  const look=[model.id,build.paint,build.wheels,build.wing].join('/')
  if(look===current)return
  const next=makeCar(0,model,build).car
  if(car)disposeTree(car)
  car=next;scene.add(car);current=look;draw()
 }
 function turn(radians){angle+=radians;draw()}
 function unmount(){resize.disconnect();renderer.domElement.remove();stage=null}
 return {mount,update,turn,unmount}
}
