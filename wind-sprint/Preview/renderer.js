import * as T from 'three'
import {makeRunner} from './runner.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

const palettes=[
  [0x006cda,0x59d6ff,0xfffbdd,0xb7edff,0xffefcc,2.03,1.97],
  [0x663dc3,0xf5779b,0xffdf92,0xffc4a9,0xffc686,2.32,1.91],
  [0x130c49,0x593194,0xf364ac,0x8058ad,0xacaaff,1.75,1.25],
  [0x206ab3,0x8cd8ff,0xffdfba,0xffe5ce,0xffebcc,2.23,1.83]
]
export function setup(canvas, game){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
 const scene=new T.Scene(), camera=new T.PerspectiveCamera(55,1,.055,340)
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 const sun=new T.DirectionalLight(), skyLight=new T.HemisphereLight(0xfafaff,0xffcfba)
 sun.castShadow=true
 sun.shadow.mapSize.set(2048,2048)
 Object.assign(sun.shadow.camera,{near:.5,far:85,left:-17,right:17,top:17,bottom:-17})
 sun.shadow.normalBias=.015;sun.shadow.bias=-.00017;sun.shadow.radius=3
 scene.add(sun,sun.target,skyLight)
 const rim=new T.DirectionalLight(0xb9eaff,1.03);rim.position.set(4,3,-6);scene.add(rim)
 let track=-1,aspect=1
 const sky=new T.Mesh(new T.SphereGeometry(302,32,24),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    uniforms:{topC:{value:new T.Color()},midC:{value:new T.Color()},lowC:{value:new T.Color()},night:{value:0}},
    vertexShader:'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 v;uniform vec3 topC,midC,lowC;uniform float night;
    void main(){vec3 u=normalize(v);float h=max(0.,u.y);
    vec3 c=mix(lowC,midC,smoothstep(-.1,.23,h));c=mix(c,topC,smoothstep(.1,.64,h));
    float s=max(0.,dot(u,normalize(vec3(.52,.27,-1.))));
    c+=vec3(1.,.79,.49)*(pow(s,22.)*.6+pow(s,270.)*.72+smoothstep(.9986,.9989,s))*(1.-night);
    float stars=fract(sin(dot(floor(u.xy*218.),vec2(45.343,76.421)))*22104.);
    c+=vec3(.96,.78,1.)*night*step(.998,stars);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    }`
 }))
 sky.renderOrder=-1;scene.add(sky)
 const geos=[new T.BoxGeometry(),new T.SphereGeometry(.5,20,14),new T.CylinderGeometry(.5,.5,1,16),new T.ConeGeometry(.5,1,12),new RoundedBoxGeometry(1,1,1,2,.148),new T.DodecahedronGeometry(.5,0),new T.CylinderGeometry(.5,.404,1,14)]
 const paint=new T.MeshStandardMaterial({roughness:.75,metalness:0})
 const glow=new T.MeshBasicMaterial()
 const dynamicPaint=new T.MeshStandardMaterial({roughness:.62,metalness:.015})
 const frontLight=new T.DirectionalLight(0xffe5b8,.0)
 frontLight.position.set(-3,2,5);scene.add(frontLight)
 const tmp=new T.Object3D(), color=new T.Color()
 const groups=new Map(), moving=[]
 const matrix=(mesh,index,a,j)=>{
    tmp.position.fromArray(a,j);tmp.scale.fromArray(a,j+3);tmp.quaternion.fromArray(a,j+6)
    tmp.updateMatrix()
    mesh.setMatrixAt(index,tmp.matrix)
    mesh.setColorAt(index,color.setHex(a[j+10]))
 }
 function load(index){
    if(index===track)return
    track=index
    const [top,mid,low,haze,tone,power,ambient]=palettes[index]
    const u=sky.material.uniforms
    u.topC.value.setHex(top);u.midC.value.setHex(mid);u.lowC.value.setHex(low);u.night.value=+(index===2)
    sun.color.setHex(tone);sun.intensity=power;skyLight.intensity=ambient
    frontLight.intensity=index===2?.82:0
    skyLight.color.setHex(index===2?0xacafff:0xfffaff);skyLight.groundColor.setHex(index===2?0xe975c7:0xffd3bc)
    scene.fog=new T.FogExp2(haze,index===0?.011:index===1?.012:.014)
    groups.forEach(m=>{scene.remove(m);m.dispose()});groups.clear()
    const a=new Float32Array(game.memory.buffer,game.scenery(),game.sizeOfScene()*12)
    const sets=new Map()
    for(let j=0;j<a.length;j+=12){
        const shape=a[j+11], rgb=a[j+10]
        const glowing=index===2&&[0xffce69,0xff2771,0xff4829,0xffb322,0xf83165,0xffdf71].includes(rgb)
        const zone=a[j+3]>150?'sea':Math.floor(-a[j+2]/36)
        const key=zone+'_'+shape+'_'+glowing
        if(!sets.has(key))sets.set(key,{shape,glowing,zone,list:[]})
        sets.get(key).list.push(j)
    }
    sets.forEach(({shape,glowing,zone,list},key)=>{
        const m=new T.InstancedMesh(geos[shape],glowing?glow:paint,list.length)
        m.castShadow=zone!=='sea'&&!glowing;m.receiveShadow=!glowing;m.userData.zone=zone
        list.forEach((j,i)=>matrix(m,i,a,j))
        groups.set(key,m);scene.add(m)
    })
 }
 const a=new Float32Array(game.memory.buffer,game.actors(),3500*12)
 for(let i=0;i<geos.length;i++){
    const m=new T.InstancedMesh(geos[i],dynamicPaint,1400)
    m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    m.frustumCulled=false;m.castShadow=true;m.receiveShadow=true;m.count=0
    m.setColorAt(0,color)
    scene.add(m);moving.push(m)
 }
 const runners=[0,1,2].map(id=>{const avatar=makeRunner(game,id);scene.add(avatar.mesh);return avatar})
 const blob=document.createElement('canvas');blob.width=blob.height=128
 const ctx=blob.getContext('2d'),g=ctx.createRadialGradient(64,64,3,64,64,64)
 g.addColorStop(0,'#10133bc7');g.addColorStop(.55,'#0a244072');g.addColorStop(1,'#13306200')
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 const shadowMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(blob),transparent:true,depthWrite:false,opacity:.74})
 const shadows=Array.from({length:3},()=>{
   const m=new T.Mesh(new T.PlaneGeometry(1.33,.91),shadowMat)
   m.rotation.x=-Math.PI/2;scene.add(m);return m
 })
 const gulls=[]
 for(let i=0;i<9;i++){
   const g=new T.Group()
   for(let sign of [-1,1]){
     const wing=new T.Mesh(geos[3],new T.MeshBasicMaterial({color:0xffffff}))
     wing.scale.set(.19,.91,.28);wing.rotation.z=sign*1.24;wing.position.set(-sign*.433,.12,0);g.add(wing)
   }
   gulls.push(g);scene.add(g)
 }
 function updateMoving(count,thumb=false){
    runners.forEach(r=>r.update(thumb))
    moving.forEach(m=>m.count=0)
    if(!thumb)for(let j=0;j<12*count;j+=12){
       const m=moving[a[j+11]]
       matrix(m,m.count++,a,j)
    }
    moving.forEach(m=>{m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true})
 }
 function draw(v,thumb=false){
    const menu=v[9]===0||v[9]===4
    const d=v[11],t=v[26]

    groups.forEach(m=>{
        const z=m.userData.zone
        m.visible=z==='sea'||(z*36<d+162&&z*36>d-156)
    })
    updateMoving(v[0],thumb)
    shadows.forEach((m,i)=>{
      const offset=v[29+i*3]-v[29]
      m.visible=track!==3&&!thumb&&(!i||(!menu&&offset<2.64&&offset>-55&&(offset<.45||Math.abs(v[27+i*3]-v[27])>=1.22)))
      const where=runners[i].bones[0].position
      m.position.set(where.x,v[40+i]+.07,where.z)
      m.rotation.x=-Math.PI/2+v[43+i]
      if(v[9]===4)m.visible=false
      m.scale.setScalar(1+v[28+i*3]*.28)
    })
    gulls.forEach((g,i)=>{
      g.visible=track!==2
      g.position.set(v[27]+11+4*sine(i*99)+8*sine(t*.39+i*.42),v[40]+6+2*sine(i*75+t*.47),-d-20-i*2.7)
      g.rotation.set(0,.25*sine(t+i),.14*sine(i+t))
      g.children.forEach((m,k)=>m.rotation.z=(k?1:-1)*(1.38+.38*sine(t*4+i)))
    })
    camera.position.fromArray(v,1);camera.fov=v[7]
    camera.lookAt(v[4],v[5],v[6]);camera.rotateZ(v[8])
    camera.aspect=thumb?1.65:aspect
    camera.updateProjectionMatrix()
    sky.position.copy(camera.position)
    sun.position.set(v[27]+13,25,-d+9);sun.target.position.set(v[27],0,-d)
    renderer.render(scene,camera)
 }
 function sine(v){return Math.sin(v)}
 function resize(){
    aspect=innerWidth/innerHeight
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,Math.sqrt(2900000/innerWidth/innerHeight)))
    renderer.setSize(innerWidth,innerHeight,false)
 }
 const floor=new T.Mesh(new T.PlaneGeometry(150,150),new T.MeshStandardMaterial({color:0x234e69}))
 floor.rotation.x=-Math.PI/2;floor.visible=false;scene.add(floor)
 const lines=new T.GridHelper(40,80,0x41738b,0x41738b)
 lines.visible=false;scene.add(lines)
 const studioColor=new T.Color(0x102640),studioFog=new T.FogExp2(0x102640,.105)
 const rig=runners[0].bones
 const path=new T.BufferGeometry()
 const endpoints=new T.BufferAttribute(new Float32Array((rig.length-2)*6),3)
 path.setAttribute('position',endpoints)
 const bonesLine=new T.LineSegments(path,new T.LineBasicMaterial({color:0xc0ff39,depthTest:false,transparent:true,fog:false}))
 const dots=new T.InstancedMesh(new T.SphereGeometry(.024,10,8),new T.MeshBasicMaterial({color:0xffffff,depthTest:false,transparent:true,fog:false}),rig.length-1)
 bonesLine.renderOrder=400;dots.renderOrder=401
 bonesLine.visible=dots.visible=false
 bonesLine.frustumCulled=dots.frustumCulled=false;scene.add(bonesLine,dots)
 function review(count,clip,angle,wire,u){
    groups.forEach(m=>m.visible=false);gulls.forEach(m=>m.visible=false);sky.visible=false
    scene.background=studioColor;scene.fog=studioFog
    updateMoving(count)
    floor.visible=lines.visible=true;lines.position.y=.002
    const total=game.duration(clip)*(clip===1?21:14)
    const spacing=total/(clip<2?24:48)
    lines.scale.z=spacing*2
    lines.position.z=0
    sun.color.setHex(0xffeed7);sun.intensity=2.3;skyLight.intensity=2.0
    skyLight.color.setHex(0xffffff);skyLight.groundColor.setHex(0xffd3bc)
    sun.position.set(4,12,-4);sun.target.position.set(0,0,0)
    shadows.forEach((m,i)=>{m.visible=false;m.position.set(0,.008,0)})
    const lift=rig[0].position.y
    shadows[0].scale.setScalar(1+lift*.5)
    const center=clip===14?1.55:1.22
    const eye=new T.Vector3(...[[1,.12,0],[0,.13,1],[.66,.12,-.78]][angle]).normalize()
    const dist=5.3*Math.max(1,.63/aspect)
    camera.position.copy(eye.multiplyScalar(dist));camera.position.y+=center
    camera.lookAt(0,center,0);camera.aspect=aspect;camera.fov=49;camera.updateProjectionMatrix()
    bonesLine.visible=dots.visible=wire
    if(wire){
       runners[0].mesh.updateMatrixWorld(true)
       let n=0
       const p=new T.Vector3(),q=new T.Vector3(),matrix=new T.Matrix4()
       for(let i=1;i<rig.length;i++){
          rig[i].getWorldPosition(p)
          dots.setMatrixAt(i-1,matrix.makeTranslation(p.x,p.y,p.z))
          if(i===1)continue
          rig[i].parent.getWorldPosition(q)
          endpoints.setXYZ(n++,p.x,p.y,p.z);endpoints.setXYZ(n++,q.x,q.y,q.z)
       }
       endpoints.needsUpdate=dots.instanceMatrix.needsUpdate=true
    }
    renderer.render(scene,camera)
 }
 function exitReview(){
    bonesLine.visible=dots.visible=floor.visible=lines.visible=false
    sky.visible=true;scene.background=null
    const old=track;track=-1;load(old)
 }
 return {load,draw,resize,review,exitReview}
}
