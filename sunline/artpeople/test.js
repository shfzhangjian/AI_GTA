import * as T from 'three'
import {loadPeople} from '../src/people.js'

async function render(){
  const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
  renderer.setSize(1600,900)
  renderer.toneMapping=T.ACESFilmicToneMapping
  document.body.style.margin=0
  document.body.append(renderer.domElement)
  const scene=new T.Scene()
  scene.background=new T.Color(0x6e7681)
  scene.add(new T.HemisphereLight(0xd7ebff,0xffccb5,1.7))
  const sun=new T.DirectionalLight(0xffdec5,2.1)
  sun.position.set(-4,5,6)
  scene.add(sun)
  const camera=new T.PerspectiveCamera(24,16/9,.1,100)
  const model=await loadPeople()
  const heroes=Array.from({length:4},(_,i)=>model('hero',i))
  const crowd=Array.from({length:6},(_,i)=>model(i===5?'rival':'civilian',i))
  const all=[...heroes,...crowd]
  for(let h of all){
    scene.add(h.root)
    const mesh=h.root.children[0]
    const attr=mesh.geometry.attributes
    for(let name in attr){
      if(!attr[name].array.every(Number.isFinite))throw Error(name+' has a nonfinite component')
    }
    const w=attr.skinWeight
    for(let j=0;j<w.count;j++){
      if(Math.abs(w.getX(j)+w.getY(j)+w.getZ(j)+w.getW(j)-1)>1e-5)throw Error('Invalid weights')
    }
    for(let frame=0;frame<180;frame++){
      h.update(1/60,frame<55?1.4:frame<130?6.2:0,frame<75,frame>80&&frame<116?1:0)
      h.root.updateMatrixWorld(true)
      if(mesh.skeleton.bones.some(b=>!b.matrixWorld.elements.every(Number.isFinite)))throw Error('Nonfinite transform')
    }
  }
  function layout(group,angles,speeds,act,d=4.8,y=.9){
    all.forEach(h=>{h.root.visible=false})
    group.forEach((h,i)=>{
      h.root.visible=true
      h.root.position.x=(i-(group.length-1)*.5)*.84
      h.root.rotation.y=angles[i]
      for(let j=0;j<50;j++)h.update(1/60,speeds[i]||0,act[i])
    })
    camera.position.set(0,y+.3,d)
    camera.lookAt(0,y,0)
    renderer.render(scene,camera)
  }
  window.pose=mode=>{
    if(mode==='preview')layout(heroes,[-.3,0,Math.PI+.4,-1.43],[0,0,0,5.7],[])
    if(mode==='raised')layout(heroes.slice(0,3),[2.75,Math.PI,-1.41],[],[true,true,true],3.79,1.13)
    if(mode==='crowd')layout(crowd,[3,.48,Math.PI,2.49,.39,Math.PI],[1.2,1.4,1.8,1.2,1.3,0],[false,false,false,false,false,true],6.87)
    if(mode==='head')layout([heroes[0]],[Math.PI+.31],[],[],1.18,1.62)
    return {draws:renderer.info.render.calls,triangles:renderer.info.render.triangles}
  }
}
render()
