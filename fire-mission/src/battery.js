import {mediaRoot} from './media.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import {weapons} from './data.js'

const loader=new GLTFLoader()
export async function loadGuns(){
  return Promise.all([...weapons.map(w=>w.id),'legacy'].map(async id=>{
    let g=(await loader.loadAsync(mediaRoot+'models/'+id+'.glb')).scene
    g.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}})
    return g
  }))
}
export function thumbnails(renderer,guns){
  const w=288,h=132,scene=new T.Scene(),sun=new T.DirectionalLight(0xfff5d7,3.5)
  sun.position.set(3,5,-2)
  scene.add(new T.HemisphereLight(0xfffef8,0xc8baa5,2.1),sun)
  const cam=new T.OrthographicCamera(-w/h,w/h,1,-1,.1,100)
  const size=renderer.getSize(new T.Vector2())
  renderer.setSize(w,h,false);renderer.setClearColor(0,0)
  const imgs=guns.map(g=>{
    scene.add(g)
    const box=new T.Box3().setFromObject(g),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3())
    cam.position.copy(center).add(new T.Vector3(-15,3,5))
    cam.lookAt(center)
    cam.zoom=1.84/Math.max(size.y+.19*size.x,(size.z+.22*size.x)*h/w)
    cam.updateProjectionMatrix()
    renderer.render(scene,cam)
    const url=renderer.domElement.toDataURL()
    scene.remove(g)
    return url
  })
  renderer.setSize(size.x,size.y,false)
  return imgs
}
export function positionKit(){
  const group=new T.Group()
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=256
  const ctx=canvas.getContext('2d'),grain=ctx.createImageData(256,256)
  for(let i=0;i<65536;i++){
    const x=i%256,y=i>>8
    const v=Math.min(255,176+Math.random()*68+11*(x%2-y%2)+12*Math.sin(.14*x)*Math.cos(.11*y)+26*Math.random())
    grain.data.set([v,v,v,255],i*4)
  }
  ctx.putImageData(grain,0,0)
  const weave=new T.CanvasTexture(canvas)
  weave.colorSpace=T.SRGBColorSpace;weave.anisotropy=4
  const bins={}
  const mat=(color,metalness=.07)=>new T.MeshStandardMaterial({color,roughness:.8,metalness})
  const colors={sand:mat(0x807351),hemp:mat(0x998767),seam:mat(0x695b40),olive:mat(0x4d5133),rail:mat(0x636446),steel:mat(0x262722,.6),brass:mat(0x9e743d,.72),yellow:mat(0xd6ac55)}
  for(const k of ['sand','hemp','olive','rail','brass']){
    const m=colors[k];m.map=m.bumpMap=weave;m.bumpScale=.012
  }
  const add=(geo,name,x,y,z,ry=0,rz=0,rx=0)=>{
    geo.rotateX(rx);geo.rotateZ(rz);geo.rotateY(ry);geo.translate(x,y,z)
    ;(bins[name]??=[]).push(geo.index?geo.toNonIndexed():geo)
  }
  let rnd=297
  const rand=()=>((rnd=Math.imul(16807,rnd)>>>0)/4294967296)
  for(let layer=0;layer<4;layer++){
    for(let i=0;i<43;i++){
      if(i>14&&i<29||i===6||i===36||layer===3&&i%8<2)continue
      const a=(i+layer*.5)*Math.PI*2/43,r=6.2-layer*.06
      const x=r*Math.sin(a),z=-r*Math.cos(a),y=.108+layer*.198+rand()*.031
      const sack=new RoundedBoxGeometry(.92,.238,.48,2,.117)
      const p=sack.attributes.position
      for(let j=0;j<p.count;j++){
        const u=p.getX(j),v=p.getY(j),w=p.getZ(j)
        p.setY(j,v*(1.05-u*u*1.3)+Math.cos(u*15)*.011)
        p.setZ(j,w*(1.05-u*u*.83)+Math.sin(u*23)*.005)
      }
      add(sack,rand()>.42?'sand':'hemp',x,y,z,-a+.08*rand(),(rand()-.5)*.1)
      add(new RoundedBoxGeometry(.91,.014,.491,1,.007),'seam',x,y,z,-a)
    }
  }
  function crate(x,h,z,a){
    const box=(w,b,d,u,v,r,m)=>add(new T.BoxGeometry(w,b,d),m,x+u*Math.cos(a)+r*Math.sin(a),h+v,z-u*Math.sin(a)+r*Math.cos(a),a)
    box(1.12,.36,.49,0,.19,0,'olive')
    box(1.14,.07,.51,0,.405,0,'rail')
    for(const dx of [-.42,.42]){
      box(.095,.464,.55,dx,.232,0,'rail')
      box(.032,.47,.561,dx,.235,0,'steel')
    }
    for(const dx of [-.21,.21])box(.055,.103,.016,dx,.32,.254,'steel')
    for(let i=0;i<3;i++)box(.23-.05*i,.015,.004,0,.24-.036*i,.246,'yellow')
  }
  for(const s of [-1,1]){
    for(let i=0;i<2;i++)crate(3.2*s,.47*i,2,.18*s+i*.06)
    crate(3.5*s,0,1.24,-.07*s)
    crate(s*4.3,0,-1.8,-s*.93)
    for(let j=0;j<5;j++){
      const x=s*(2.9+j*.19),z=2.52+(j%2)*.07
      add(new T.CylinderGeometry(.072,.085,.49,14),'shell-brass',x,.245,z)
      add(new T.CylinderGeometry(.069,.072,.24,14),'shell-olive',x,.61,z)
      add(new T.CylinderGeometry(.069,.074,.032,14),'shell-yellow',x,.682,z)
      add(new T.CylinderGeometry(.021,.069,.15,14),'shell-steel',x,.805,z)
    }
  }
  for(const [k,list] of Object.entries(bins)){
    const m=new T.Mesh(mergeGeometries(list),colors[k.replace('shell-','')])
    m.name=k
    m.receiveShadow=m.castShadow=true;group.add(m)
  }
  return group
}
