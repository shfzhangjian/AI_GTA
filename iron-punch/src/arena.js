import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
const mix=(a,b,f)=>a+(b-a)*f
function texture(w,h,paint){
  const page=document.createElement('canvas')
  page.width=w;page.height=h
  paint(page.getContext('2d'),w,h)
  const tex=new T.CanvasTexture(page)
  tex.colorSpace=T.SRGBColorSpace
  return tex
}
// Tiered seating, floodlights and airborne dust. Baked to one background texture on resize.
function auditorium(c,w,h){
  let seed=126
  function rnd(){return (seed=seed*16807%2147483647)/2147483647}
  const area=(x,y,r,colour)=>{
    const g=c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,colour);g.addColorStop(1,colour.slice(0,7)+'00')
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
  }
  const sky=c.createLinearGradient(0,0,0,h)
  ;['#020718','#14274b','#29365e','#0f1631','#090b18'].forEach((s,i)=>sky.addColorStop(i/4,s))
  c.fillStyle=sky;c.fillRect(0,0,w,h)
  const v=Math.min(w,h)
  for(let i=0;i<3;i++){
    const y=h*(.39+i*.15)
    const curve=x=>y-.27*h*(x/w-.5)**2
    c.lineWidth=.02*v
    c.strokeStyle='#090f23';c.beginPath()
    for(let x=0;x<=w;x+=2)c.lineTo(x,curve(x))
    c.stroke()
    for(let x=0;x<w;x+=.021*v){
      c.fillStyle=i===1?'#247ffa':'#ce2549'
      c.fillRect(x,curve(x),.019*v,.004*v)
    }
    for(let k=0;k<1200;k++){
      const x=rnd()*w,y=curve(x)+rnd()*h*.136,r=v*.0035
      c.fillStyle=['#080c19b0','#1c2543','#030922','#0f132d'][k%4]
      c.beginPath();c.arc(x,y+r*4,r,0,Math.PI*2);c.fill()
      c.fillRect(x-r*1.58,y+r*5,r*3.1,r*4)
      if(k%12===0)area(x,y+r*4,v*(.003+rnd()*.007),['#ffb993dd','#aed3ffdd','#ffffffaa'][Math.floor(rnd()*3)])
    }
  }
  for(let side of [-1,1]){
    const x=side===-1?w*.128:w*.872,y=.155*h
    area(x,y,v*.55,side===1?'#d411394f':'#087eff66')
    c.save();c.translate(x,y);c.rotate(.21*side)
    for(let j=-3;j<=3;j++){
      const u=j*v*.043
      let g=c.createLinearGradient(u,0,u,h*.69)
      g.addColorStop(0,'#bbdeff33');g.addColorStop(1,'#6288ff00')
      c.fillStyle=g;c.beginPath()
      c.moveTo(u-v*.014,0);c.lineTo(u+v*.014,0)
      c.lineTo(u+h*(.12-.26*side),h*.67);c.lineTo(u+h*(-.09-.26*side),h*.67);c.fill()
      for(let k=0;k<2;k++){
        let z=k*v*.038
        area(u,z,v*.096,'#a2cbff77')
        area(u,z,v*.037,'#f5ffffed')
        c.fillStyle='#f3fbff'
        c.beginPath();c.arc(u,z,v*.011,0,Math.PI*2);c.fill()
      }
    }
    c.restore()
  }
  for(let k=0;k<440;k++)area(rnd()*w,rnd()*h,rnd()*.0035*v,'#e3ecff99')
  area(w*.5,h*.45,v*.48,'#90bcff42')
  const shadow=c.createLinearGradient(0,h*.55,0,h)
  shadow.addColorStop(0,'#03061300');shadow.addColorStop(1,'#020517')
  c.fillStyle=shadow;c.fillRect(0,0,w,h)
}
function ring(scene){
  const mat=(color,roughness=.65)=>new T.MeshStandardMaterial({color,roughness})
  const add=(geo,material,x,y,z)=>{
    const mesh=new T.Mesh(geo,material)
    mesh.position.set(x,y,z);scene.add(mesh);return mesh
  }
  const floor=add(new T.PlaneGeometry(8,8),mat(0x273962),0,-.009,0)
  floor.rotation.x=-Math.PI/2
  for(let r of [1.6,1.66]){
    add(new T.RingGeometry(r,r+.018,96),mat(0x6378ae),0,-.006,0).rotation.x=-Math.PI/2
  }
  const shade=texture(128,128,c=>{
    const g=c.createRadialGradient(64,64,1,64,64,64)
    g.addColorStop(0,'#030316f5');g.addColorStop(.47,'#03031695');g.addColorStop(1,'#03031600')
    c.fillStyle=g;c.fillRect(0,0,128,128)
  })
  for(let [x,z,s] of [[0,0,1.8],[.14,.28,.48],[-.24,-.21,.48]]){
    const shadow=add(new T.PlaneGeometry(s,s*.86),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}),x,.001,z)
    shadow.rotation.x=-Math.PI/2
  }
  const ropes=[0x224be2,0xe9ecf8,0xe9ecf8,0xe51239].map(v=>mat(v,.31))
  ropes.forEach((material,i)=>{
    const y=.37+i*.275
    add(new T.CylinderGeometry(.025,.025,5,16),material,0,y,-2.25).rotation.z=Math.PI/2
    for(const s of [-1,1])add(new T.CylinderGeometry(.025,.025,5,12),material,2.5*s,y,.25).rotation.x=Math.PI/2
  })
  for(const s of [-1,1]){
    add(new T.CylinderGeometry(.152,.148,1.48,16),s<0?ropes[0]:ropes[3],s*2.5,.74,-2.25)
    add(new T.BoxGeometry(.052,.88,.056),mat(0x1e2544),s*.92,.785,-2.25)
  }
}
function blueGlove(model,dir){
  const glove=new T.Group(),src=model.getObjectByName(dir<0?'GloveL':'GloveR')
  if(!src)throw Error('Glove mesh missing')
  src.traverse(m=>{
    if(!m.isMesh)return
    const mat=m.material.clone()
    if(mat.name.startsWith('Ox-blood'))mat.color.set(0x0763ef)
    if(mat.name.startsWith('Gussets'))mat.color.set(0x052d88)
    const piece=new T.Mesh(m.geometry,mat)
    piece.position.set(dir*.2,-.9,0)
    glove.add(piece)
  })
  const forearm=new T.Mesh(new T.CylinderGeometry(.061,.037,.55,24),new T.MeshStandardMaterial({color:0x9a5135,roughness:.62}))
  forearm.position.y=.35
  glove.add(forearm)
  return glove
}
function light(scene){
  scene.add(new T.HemisphereLight(0xe5efff,0x787396,1.38))
  for(let [x,y,z,col,intensity] of [[-3,4,3,0xffdfc2,2.28],[3,1,3,0xc9dfff,.92],[2,2,-2,0xff3958,3.55],[-2,2,-2,0x62afff,4.1]]){
    const lamp=new T.DirectionalLight(col,intensity)
    lamp.position.set(x,y,z)
    scene.add(lamp)
  }
}
export function arena(canvas){
  const scene=new T.Scene(),hands=new T.Scene()
  const camera=new T.PerspectiveCamera(34,1,.03,24)
  const player=new T.PerspectiveCamera(52,1,.01,6)
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false})
  renderer.autoClear=false
  let w,h,portrait,last=0,blend=0,model,mixer,actions={},gloves=[],lastGame,elapsed=0
  light(scene);light(hands);ring(scene)
  function resize(){
    w=canvas.clientWidth||1;h=canvas.clientHeight||1;portrait=w/h<=.98
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.75,Math.sqrt(1800000/(w*h))))
    renderer.setSize(w,h,false)
    player.aspect=camera.aspect=w/h
    player.updateProjectionMatrix()
    scene.background?.dispose()
    scene.background=texture(Math.round(1180*w/Math.max(w,h)),Math.round(1180*h/Math.max(w,h)),auditorium)
  }
  resize();new ResizeObserver(resize).observe(canvas)
  const flash=document.getElementById('flash')
  function burst(dir,type){
    flash.style.background=type==='hurt'?'radial-gradient(transparent 25%,#f11e33ac)':type==='block'?'radial-gradient(transparent 28%,#44affc88)':'radial-gradient(circle at '+(50+dir*5)+'% 37%,#fffadcbd,transparent 17%)'
    flash.animate([{opacity:1},{opacity:0}],{duration:235})
  }
  async function load(){
    const data=atob(document.getElementById('kai').textContent)
    const bytes=new Uint8Array(data.length)
    for(let i=0;i<data.length;i++)bytes[i]=data.charCodeAt(i)
    const gltf=await new GLTFLoader().parseAsync(bytes.buffer,'')
    model=gltf.scene
    model.traverse(o=>{if(o.isSkinnedMesh)o.frustumCulled=false})
    scene.add(model)
    mixer=new T.AnimationMixer(model)
    for(const clip of gltf.animations){
      const action=mixer.clipAction(clip)
      action.play();action.paused=true;action.weight=0
      actions[clip.name]=action
    }
    for(const dir of [-1,1]){
      const obj=blueGlove(model,dir)
      hands.add(obj);gloves.push({obj,dir})
    }
    canvas.dataset.rig='ready'
  }
  function animate(name,fraction,weight){
    const a=actions[name]
    a.weight=weight
    a.time=clamp(fraction,0,.9999)*a.getClip().duration
  }
  function render(t,g,menu,frozen){
    const dt=clamp(t-last,0,.09);last=t
    if(!model)return
    if(lastGame!==g){blend=0;elapsed=0;lastGame=g}
    if(!frozen)elapsed+=dt
    const ko=g?.enemy===0
    for(const a of Object.values(actions))a.weight=0
    let guard=1
    if(menu){
      const cycle=elapsed%8.4
      if(cycle>4&&cycle<6.4){
        const f=(cycle-4)/2.4
        const amount=clamp(Math.min(f,1-f)*9)
        animate('OneTwo',f,amount)
        guard-=amount
      }
    }else if(ko){
      guard=0;animate('Knockdown',g.endTime/1.1,1)
    }else{
      const cross=g.arm<0,lead=cross?.285:.23
      const a=(lead-g.toStrike)/(lead+.23)
      if(a>0&&a<1){
        const weight=clamp(Math.min(a,1-a)*9)
        animate(cross?'Cross':'Jab',a<.5?a*.82:.41+(a-.5)*1.18,weight)
        guard-=weight
      }else if(g.stun>0||g.punchTime>0){
        const f=clamp(1-g.punchTime/.32)
        const weight=clamp(Math.min(f,1-f)*7)
        animate(g.warn?'Cover':'Recoil',f,weight)
        guard-=weight
      }
    }
    animate('Guard',elapsed%2/2,guard)
    mixer.update(0)
    const shake=g?.shake||0
    const down=ko?clamp(g.endTime*1.32):0
    const aspect=w/h
    model.rotation.y=menu?(portrait?-.06:-.18):0
    const fullHeight=menu?(portrait?Math.max(1.91,.72/aspect):Math.max(1.09,1.05/aspect)):(portrait?Math.max(1.94,.76/aspect):1.28)
    const targetY=menu?(portrait?1.77-fullHeight*.19:1.77-fullHeight*.37):1.76-fullHeight*(portrait?.26:.30)
    const distance=menu?2.76:2.08
    camera.position.set(shake*.07*Math.sin(elapsed*117),mix(targetY,.77,down),distance+down*.48)
    camera.rotation.set(0,0,shake*.04*Math.sin(elapsed*96))
    camera.fov=2*Math.atan((fullHeight+down*.64)/(2*(distance-.2)))*180/Math.PI
    camera.clearViewOffset()
    if(menu&&!portrait)camera.setViewOffset(w,h,-.218*w,0,w,h)
    camera.updateProjectionMatrix()
    renderer.clear();renderer.render(scene,camera)
    if(!menu){
      if(!frozen)blend=mix(blend,g.block?1:0,1-Math.exp(-dt*24))
      for(const {obj,dir} of gloves){
        const reach=dir===g.side?g.punch:0
        const depth=(portrait?Math.max(.67,.51/aspect):.58)+.30*reach
        const x=mix(mix(Math.min(.425*aspect,.53),portrait?.10:.15,blend),.036,reach)
        const y=mix(mix(portrait?-.335:-.446,-.14,blend),.045,reach)
        obj.position.set(dir*x*depth,y*depth+Math.sin(elapsed*4+dir)*.008,-depth)
        obj.rotation.set(-.25-reach*.98,dir*(.5-reach*.26),Math.PI+dir*(.24+reach*.5),'YXZ')
      }
      renderer.clearDepth();renderer.render(hands,player)
    }
  }
  return {load,render,burst}
}
