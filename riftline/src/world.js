import {soukArt} from './souk.js'
import {bellaArt} from './bella.js'
import {railArt} from './rail.js'
import * as T from 'three'
import { MAPS } from './maps.js'

const PI=Math.PI, Y=new T.Vector3(0,1,0), Z=new T.Vector3(0,0,1)
const color=c=>new T.Color(c)
function surface(w,h,paint) {
  const canvas=document.createElement('canvas')
  canvas.width=w; canvas.height=h
  paint(canvas.getContext('2d'),w,h)
  const tex=new T.CanvasTexture(canvas)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.colorSpace=T.SRGBColorSpace
  tex.anisotropy=4
  return tex
}

// The static architecture is assembled directly into one indexed buffer per
// material. Scale the UVs in meters, so fine detail keeps its physical size.
function batch() {
  const data=new Map(), cube=new T.BoxGeometry(), plane=new T.PlaneGeometry()
  const v=new T.Vector3(), normal=new T.Vector3(), q=new T.Quaternion()
  function add(geo,x,y,z,w,h,d,c,mat,rotation=null,tile=0,atlas=null) {
    let s=data.get(mat)
    if(!s) data.set(mat,s={position:[],normal:[],uv:[],color:[],index:[]})
    const a=geo.attributes, offset=s.position.length/3, tint=color(c)
    const du=tile?x*.175:0, dv=tile?z*.232:0
    for(let i=0;i<a.position.count;i++){
      v.fromBufferAttribute(a.position,i)
      normal.fromBufferAttribute(a.normal,i)
      const u=a.uv.getX(i), t=a.uv.getY(i)
      if(atlas) s.uv.push(atlas[0]+u*atlas[2],atlas[1]+t*atlas[3])
      else if(tile) s.uv.push(du+u*tile*(Math.abs(normal.x)>.9?d:w),dv+t*tile*(Math.abs(normal.y)>.9?d:h))
      else s.uv.push(u,t)
      v.set(v.x*w,v.y*h,v.z*d)
      if(rotation) { v.applyQuaternion(rotation); normal.applyQuaternion(rotation) }
      s.position.push(v.x+x,v.y+y,v.z+z)
      s.normal.push(normal.x,normal.y,normal.z)
      const occlusion=(y+v.y<.07 ? .55:1)*(normal.y<-.5 ? .64:1)
      s.color.push(tint.r*occlusion,tint.g*occlusion,tint.b*occlusion)
    }
    if(geo.index) for(const i of geo.index.array)s.index.push(i+offset)
    else for(let i=0;i<a.position.count;i++)s.index.push(i+offset)
  }
  function box(x,y,z,w,h,d,c,mat,yaw=0,tile=.25){
    add(cube,x,y,z,w,h,d,c,mat,yaw?q.setFromAxisAngle(Y,yaw):null,tile)
  }
  function panel(x,y,z,w,h,yaw,c,mat,uv){
    add(plane,x,y,z,w,h,1,c,mat,q.setFromAxisAngle(Y,yaw),0,uv)
  }
  function spar(a,b,w,c,mat,h=w){
    const delta=new T.Vector3(...b).sub(new T.Vector3(...a))
    const len=delta.length()
    add(cube,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,h,len,c,mat,q.setFromUnitVectors(Z,delta.normalize()))
  }
  function finish(group){
    for(const [m,s] of data){
      const geo=new T.BufferGeometry()
      for(const key of ['position','normal','uv','color'])
        geo.setAttribute(key,new T.Float32BufferAttribute(s[key],key==='uv'?2:3))
      geo.setIndex(s.index)
      const mesh=new T.Mesh(geo,m)
      mesh.receiveShadow=!!m.isMeshLambertMaterial
      mesh.castShadow=mesh.receiveShadow && !m.userData.distant
      group.add(mesh)
    }
    data.clear()
  }
  return {box,panel,spar,add,finish}
}

export function buildWorld(scene,id=0){
  const map=MAPS[id], night=id===2, ice=id===1, port=!id
  const {width:W,depth:D}=map
  const group=new T.Group()
  scene.add(group)
  let seed=1811+id
  function rand(){ seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296 }
  const range=(a,b)=>a+(b-a)*rand()
  const {box,panel,spar,add,finish}=batch()
  const fog=[0xffd8b5,0xc7e0f3,0x465994,0xffe4bc,0xffd4ac,0xc3d1dc][id]
  scene.background=color(fog)
  scene.fog=new T.FogExp2(fog,[.0093,.0105,.014,.008,.009,.012][id])
  const skyLight=new T.HemisphereLight([0xc2e5ff,0xb7d9ff,0x96baff,0xb9dbff,0xc3dbff,0xbad5f1][id],[0xf4c59e,0xbfd3f6,0x605cba,0xfad097,0xf6b28d,0x8d9199][id],id===5?1.83:1.53)
  const sun=new T.DirectionalLight([0xffebd2,0xfff5eb,0xbddeff,0xffeed1,0xffd1a0,0xfff6e1][id],[2.96,2.96,1.74,2.87,3.15,2.35][id])
  sun.position.set(...(id===4?[35,31,24]:id===3?[-29,53,-21]:[-32,46,24]))
  sun.castShadow=true
  sun.shadow.mapSize.set(2048,2048)
  Object.assign(sun.shadow.camera,{left:-47,right:47,top:44,bottom:-44,near:1,far:136})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias=.044; sun.shadow.bias=-.00017
  sun.shadow.autoUpdate=false; sun.shadow.needsUpdate=true
  group.add(skyLight,sun)
  const clouds=surface(256,256,(ctx,w,h)=>{
    const a=ctx.createImageData(w,h)
    for(let i=0;i<a.data.length;i+=4){
      a.data[i]=rand()*255; a.data[i+1]=rand()*255; a.data[i+2]=rand()*255; a.data[i+3]=255
    }
    ctx.putImageData(a,0,0)
  })
  clouds.colorSpace=T.NoColorSpace
  const skyMat=new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    uniforms:{horizon:{value:color(fog)},high:{value:color([0x1679ac,0x2e64a2,0x080d2e,0x137fa9,0x4a82b2,0x426889][id])},
      noiseMap:{value:clouds},drift:{value:0},sunDir:{value:sun.position.clone().normalize()},cloudiness:{value:[.47,.47,.47,.515,.46,.397][id]},brightness:{value:night ? .1:1}},
    vertexShader:`
      varying vec3 dir;
      void main(){
        dir=position;
        vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position=p.xyww;
      }`,
    fragmentShader:`
      uniform vec3 horizon,high,sunDir;
      uniform float brightness,drift,cloudiness;
      uniform sampler2D noiseMap;
      varying vec3 dir;
      void main(){
        vec3 d=normalize(dir);
        float h=max(d.y,0.);
        vec3 col=mix(horizon,high,1.-exp(-7.*h));
        vec2 st=d.xz/(.09+h)*.016+vec2(drift,.3*drift);
        float n=texture2D(noiseMap,st).r*.51+texture2D(noiseMap,st*2.2).g*.28+
          texture2D(noiseMap,st*4.5).b*.14+texture2D(noiseMap,st*9.).r*.07;
        col=mix(col,mix(horizon,vec3(1.),brightness),.7*smoothstep(cloudiness,cloudiness+.23,n)*smoothstep(.0,.17,h));
        float s=max(0.,dot(d,sunDir));
        col+=vec3(1.,.87,.61)*brightness*(.38*pow(s,8.)+pow(s,115.)+4.*smoothstep(.99935,.9997,s));
        gl_FragColor=vec4(col,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  const sky=new T.Mesh(new T.SphereGeometry(1,24,16),skyMat)
  sky.frustumCulled=false; sky.renderOrder=10; group.add(sky)

  const white=0xf5f3e7, coal=0x24313a, iron=0x4a565d, gold=0xffba37
  const trim=[0xf79437,0xff6036,0x60e8ff,0x2696a2,0xd8573b,0xefb92c][id]
  const patina=surface(512,512,(ctx,w,h)=>{
    ctx.fillStyle='#e8e8e8';ctx.fillRect(0,0,w,h)
    for(let i=0;i<2800;i++){
      ctx.fillStyle=rand()>.5?'#4f3c2910':'#ffffff33'
      ctx.fillRect(rand()*w,rand()*h,range(.5,3),range(.6,24))
    }
    for(let i=0;i<5000;i++){
      ctx.fillStyle=rand()<.5?'#372d2448':'#ffffffba'
      ctx.fillRect(rand()*w,rand()*h,range(.2,3),range(.2,2))
    }
    const a=ctx.getImageData(0,0,w,h)
    for(let i=0;i<a.data.length;i+=4){
      let v=range(-17,17)
      for(let k=0;k<3;k++)a.data[i+k]+=v
    }
    ctx.putImageData(a,0,0)
  })
  const metal=new T.MeshLambertMaterial({vertexColors:true,map:patina})
  const solid=new T.MeshLambertMaterial({vertexColors:true})
  const far=new T.MeshLambertMaterial({vertexColors:true,map:patina})
  far.userData.distant=true
  const emit=new T.MeshBasicMaterial({vertexColors:true})
  const labelTex=surface(1024,1024,(ctx)=>{
    const labels=['RIFT  //  07','北 陆   物流','R-03','RELAY','NO STEP','港   09','COLD  16','NOVA','A','B','C','D','电 力 局','K / 41','零 号','POLAR']
    labels.forEach((label,i)=>{
      const x=i%2*512,y=Math.floor(i/2)*128
      ctx.font='900 108px Arial, sans-serif';ctx.textBaseline='middle';ctx.textAlign='center'
      ctx.fillStyle='#fff'
      if(i>=8&&i<=11){ctx.save();ctx.translate(x+256,y+70);ctx.scale(4,1);ctx.fillText(label,0,0,111);ctx.restore()}
      else ctx.fillText(label,x+256,y+70,492)
    })
  })
  const labels=new T.MeshLambertMaterial({map:labelTex,alphaTest:.45,vertexColors:true})
  const signs=new T.MeshBasicMaterial({map:labelTex,alphaTest:.45,vertexColors:true})
  function lettering(x,y,z,w,h,yaw,index,c=white,glow=night){
    panel(x,y,z,w,h,yaw,c,glow?signs:labels,[(index%2)/2,1-(1+Math.floor(index/2))/8,.5,.125])
  }
  // A shared sheet of weathered decals and small printed details.
  const deck=surface(1024,1024,(ctx)=>{
    function tile(i,draw){
      ctx.save();ctx.translate(i%2*512,Math.floor(i/2)*256)
      ctx.beginPath();ctx.rect(0,0,512,256);ctx.clip()
      draw();ctx.restore()
    }
    tile(0,()=>{
      ctx.fillStyle='#d9d8cf';ctx.fillRect(0,0,512,256)
      ctx.fillStyle='#1b2228';ctx.fillRect(8,8,496,240)
      ctx.fillStyle='#d9d8cf';ctx.font='900 49px monospace'
      ctx.fillText('CT • 762-91',22,61)
      ctx.fillRect(22,79,466,130)
      ctx.fillStyle='#141f26'
      for(let x=35;x<480;x+=range(4,13))ctx.fillRect(x,88,range(2,7),114)
      ctx.fillStyle='#d9d8cf';ctx.font='900 22px monospace';ctx.fillText('RFL 0172-01 /// TRANSIT',25,236)
    })
    tile(1,()=>{
      ctx.fillStyle='#eea727';ctx.fillRect(0,0,512,256)
      ctx.strokeStyle='#101519';ctx.lineWidth=12;ctx.strokeRect(10,10,492,236)
      ctx.beginPath();ctx.moveTo(95,38);ctx.lineTo(30,210);ctx.lineTo(159,210);ctx.closePath()
      ctx.fillStyle='#131719';ctx.fill()
      ctx.font='900 118px Arial';ctx.fillStyle='#f8b92f';ctx.fillText('!',75,192)
      ctx.font='900 62px Arial';ctx.fillStyle='#181d23';ctx.fillText('CAUTION',180,115)
      ctx.fillRect(180,131,292,7)
      ctx.font='900 37px monospace';ctx.fillText('KEEP CLEAR',180,185)
    })
    tile(2,()=>{
      ctx.fillStyle='#f2dfc3';ctx.fillRect(0,0,512,256)
      ctx.fillStyle='#c94e2e';ctx.transform(1,0,-.65,1,0,0)
      for(let i=-1;i<8;i++)ctx.fillRect(i*128,0,68,257)
    })
    tile(3,()=>{
      ctx.fillStyle='#ece8cf';ctx.font='bold 56px monospace';ctx.fillText('RGU 4165 • 2',15,59)
      ctx.fillRect(16,78,464,9)
      ctx.font='bold 32px monospace'
      ctx.fillText('NORTHLINE         16K',15,132)
      ctx.fillText('COLD STORE       //07',15,173)
      ctx.fillText('L / 14.2      V • 307',15,215)
    })
    tile(4,()=>{
      ctx.fillStyle='#edeee8';ctx.font='900 152px Arial'
      ctx.fillText('↑↑',24,157);ctx.fillText('RS',257,157)
      ctx.fillRect(24,170,451,14)
      ctx.font='bold 39px monospace';ctx.fillText('STACK 03    RL-168',24,229)
    })
    tile(5,()=>{
      const g=ctx.createLinearGradient(0,0,0,256)
      g.addColorStop(0,'#231c1600'); g.addColorStop(1,'#221604bf')
      ctx.fillStyle=g;ctx.fillRect(0,0,512,256)
      for(let i=0;i<1060;i++){
        ctx.fillStyle=rand()<.65?'#130f0a61':'#633b1a59'
        ctx.fillRect(rand()*512,256-Math.pow(rand(),4)*143,range(.15,1.3),range(5,175))
      }
    })
    tile(6,()=>{
      ctx.fillStyle='#e4ede8'
      ctx.transform(1,0,-.56,1,0,0)
      for(let i=0;i<3;i++)ctx.fillRect(142+i*123,14,84,228)
    })
    tile(7,()=>{
      ctx.fillStyle='#162029';ctx.fillRect(0,0,512,256)
      ctx.fillStyle='#5b615f'
      for(let i=0;i<22;i++)ctx.fillRect(4+i*23,4,8,248)
      ctx.fillRect(0,114,512,13)
      ctx.strokeStyle='#393b39';ctx.lineWidth=19;ctx.strokeRect(6,6,500,244)
    })
    for(let i=0;i<19000;i++){
      const x=rand()*1024,y=rand()*1024
      if(y>512&&x>512&&y<768)continue
      ctx.fillStyle=rand()<.7?'#0c10125e':'#f0ede259'
      ctx.fillRect(x,y,range(.6,7),range(.5,3))
    }
  })
  const decals=new T.MeshLambertMaterial({map:deck,transparent:true,vertexColors:true,depthWrite:false})
  const stamp=(idx)=>[idx%2*.5+.003,.75-Math.floor(idx/2)*.25+.003,.494,.244]
  const fromLocal=(x,z,angle)=>{
    const cs=Math.cos(angle),sn=Math.sin(angle)
    return {
      sticker:(a,y,f,w,h,i,c=white)=>panel(x+a*cs+f*sn,y,z+f*cs-a*sn,w,h,angle,c,decals,stamp(i)),
      b:(a,y,f,w,h,d,c,m=metal)=>box(x+a*cs+f*sn,y,z+f*cs-a*sn,w,h,d,c,m,angle),
      l:(a,y,f,w,h,i,c,g)=>lettering(x+a*cs+f*sn,y,z+f*cs-a*sn,w,h,angle,i,c,g)
    }
  }

  // Ground paint, poured seams, track scuffs and contact occlusion are baked
  // once per level. A separate tiled grain keeps close views sharp.
  const groundMap=surface(2048,2048,(ctx,w,h)=>{
    ctx.scale(w/W,h/D);ctx.translate(W/2,D/2)
    ctx.fillStyle=['#b19e86','#e8f5ff','#414d68','#c9a579','#aa9989','#73757a'][id];ctx.fillRect(-W/2,-D/2,W,D)
    for(let i=0;i<3600;i++){
      const x=range(-W/2,W/2),z=range(-D/2,D/2),r=range(.12,2.5)
      const g=ctx.createRadialGradient(x,z,0,x,z,r)
      g.addColorStop(0,rand()<.5?'#17202917':'#ffffff22');g.addColorStop(1,'#68728000')
      ctx.fillStyle=g;ctx.fillRect(x-r,z-r,r*2,r*2)
    }
    function line(x,z,a,b,c,t=.035,dash=[]){
      ctx.strokeStyle=c;ctx.lineWidth=t;ctx.setLineDash(dash);ctx.beginPath();ctx.moveTo(x,z);ctx.lineTo(a,b);ctx.stroke()
    }
    if(id>=3){
      paintCourts(ctx,W,D,id,range,line)
    }else{
      for(let i=-40;i<=40;i+=4){
        line(i,-40,i,40,'#17222e55');line(-40,i,40,i,'#17222e55')
        line(i+.04,-40,i+.04,40,'#ffffff4d');line(-40,i+.04,40,i+.04,'#ffffff4d')
      }
      for(const s of [-1,1]){
        for(const x of [4.8,20.5,W/2-2]){
          line(s*x,-D/2,s*x,D/2,night?'#84faff':'#efbd56',.13)
          line(s*(x+.26),-D/2,s*(x+.26),D/2,'#fdf5dfba',.09,[2.5,.4])
        }
        for(const z of [12.6,22.2]){
          line(-W/2,s*z,W/2,s*z,ice?'#33558669':'#fff7e0a0',.11,[1.5,.65])
        }
        for(let j=-W/2;j<W/2;j+=.8){
          line(j,s*(D/2-1),j+.42,s*(D/2-.3),'#ffb535bb',.34)
        }
      }
      for(let s of [-1,1]){
        ctx.save();ctx.rotate(s>0?PI:0)
        ctx.textAlign='center';ctx.font='900 1.2px Arial'
        for(const x of [-14,14]){
          ctx.fillStyle=ice?'#23313c7a':'#fff9dac2'
          ctx.fillText(x<0?'03 / W':'04 / E',x,24.3)
          ctx.fillRect(x-2.1,24.55,4.2,.096)
          for(let y=0;y<2;y++){
            line(x-.8,23+y*.33,x,22.61+y*.33,'#fff5dfcc',.16)
            line(x+.8,23+y*.33,x,22.61+y*.33,'#fff5dfcc',.16)
          }
        }
        ctx.restore()
        for(const x of [-7,7])for(let j=-25;j<=25;j+=10){
          if(s===-1)continue
          ctx.fillStyle=ice?'#666d7a':'#2f3338';ctx.fillRect(x-.19,j-.72,.38,1.44)
          ctx.fillStyle=ice?'#c6cfdb':'#656661'
          for(let k=0;k<24;k++)ctx.fillRect(x-.17,j-.7+k*.06,.34,.025)
          ctx.fillRect(x-.025,j-.7,.05,1.4)
        }
      }
      for(let i=0;i<25;i++){
        const x=range(-W/2,W/2),z=range(-D/2,D/2),angle=range(0,6)
        for(let lane of [0,1.95]){
          for(let t=0;t<5;t++){
            ctx.setLineDash([.17,.024])
            ctx.beginPath();ctx.arc(x,z,9+lane+t*.06,angle,angle+1.3)
            ctx.lineWidth=.055;ctx.strokeStyle=ice?'#384a7219':'#1c202523';ctx.stroke()
          }
        }
      }
    }
    for(let i=0;i<15000;i++){
      ctx.fillStyle=rand()<.5?'#fffadf69':'#0a141c59'
      ctx.fillRect(range(-W/2,W/2),range(-D/2,D/2),range(.01,.07),range(.01,.045))
    }
    for(const o of map.boxes) {
      ctx.setLineDash([])
      if(id<3&&(o.kind==='building'||o.kind==='station')){
        ctx.lineWidth=.15;ctx.strokeStyle=ice?'#ef642988':'#ffcb5acc'
        ctx.strokeRect(o.x-o.w/2-.63,o.z-o.d/2-.63,o.w+1.26,o.d+1.26)
      }
      for(let i=13;i>0;i--){
        const b=i*i*.006
        ctx.fillStyle='#07142718'
        ctx.fillRect(o.x-o.w/2-b,o.z-o.d/2-b,o.w+2*b,o.d+2*b)
      }
      if(night){
        const glow=o.style%2?'#fa268999':'#26e8ff99'
        ctx.save();ctx.globalCompositeOperation='lighter'
        for(let i=0;i<190;i++){
          const x=o.x+range(-o.w*.68,o.w*.68)
          const z=o.z+range(-o.d*.8,o.d*.8)
          ctx.fillStyle=glow;ctx.globalAlpha=range(.015,.13)
          ctx.fillRect(x,z,range(.1,.56),range(.1,5))
        }
        ctx.restore()
      }
    }
  })
  const floorMat=new T.MeshLambertMaterial({map:groundMap})
  const neon=night?map.boxes.filter(o=>['building','station','cargo'].includes(o.kind)):[]
  floorMat.customProgramCacheKey=()=> 'ground'+id
  floorMat.onBeforeCompile=shader=>{
    shader.uniforms.detail={value:patina}
    shader.fragmentShader='uniform sampler2D detail;\n'+shader.fragmentShader.replace('#include <map_fragment>',
      '#include <map_fragment>\ndiffuseColor.rgb*=texture2D(detail,vMapUv*vec2(12.,10.)).rgb*1.21;')
    if(!night)return
    // Reflect the roof lights analytically in one pass. Image position follows
    // the viewer. Fine surface noise broadens the reflection across puddles.
    shader.uniforms.rects={value:neon.map(o=>new T.Vector4(o.x,o.z,o.w*.5,o.d*.5))}
    shader.uniforms.lamps={value:neon.map(o=>{
      const c=color(o.style%2?hot:aqua)
      return new T.Vector4(c.r,c.g,c.b,o.h-(o.kind==='cargo' ? .15:.56))
    })}
    shader.uniforms.floorSize={value:new T.Vector2(W,D)}
    shader.uniforms.ripple={value:clouds}
    const wet=`
      uniform vec4 rects[${neon.length}];
      uniform vec4 lamps[${neon.length}];
      uniform vec2 floorSize;
      uniform sampler2D ripple;
    `
    shader.fragmentShader=wet+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 p=(vMapUv-.5)*floorSize*vec2(1.,-1.);
      vec2 delta=(p-cameraPosition.xz)/max(.8,cameraPosition.y);
      float wetness=.2+.65*smoothstep(.32,.69,texture2D(ripple,p*.0025).b);
      vec2 grain=texture2D(ripple,p*.13).rg-.5;
      grain+=texture2D(ripple,p*.014).gr*.76-.38;
      float fresnel=smoothstep(.25,3.5,length(delta));
      outgoingLight*=1.-wetness*.34;
      for(int i=0;i<${neon.length};i++){
        vec4 lamp=lamps[i];
        vec2 q=p+(delta+grain*.37)*lamp.w-rects[i].xy;
        vec2 edge=abs(q)-rects[i].zw;
        float d=abs(max(edge.x,edge.y));
        float streak=.57/(1.+d*d*19.)+.14/(1.+d*d*.95);
        vec2 axis=edge.x>edge.y?vec2(sign(q.x),0.):vec2(0.,sign(q.y));
        float facing=dot(cameraPosition.xz-rects[i].xy,axis)-dot(rects[i].zw,abs(axis));
        outgoingLight+=lamp.rgb*streak*wetness*fresnel*smoothstep(.0,1.,facing);
      }
      #include <opaque_fragment>
    `)
  }
  const floor=new T.Mesh(new T.PlaneGeometry(W,D),floorMat)
  floor.rotation.x=-PI/2;floor.receiveShadow=true;group.add(floor)

  const beamTex=surface(128,128,(ctx)=>{
    const g=ctx.createRadialGradient(64,64,0,64,64,64)
    g.addColorStop(0,'#ffffffce');g.addColorStop(.2,'#ffffff66')
    g.addColorStop(.6,'#ffffff1f');g.addColorStop(1,'#ffffff00')
    ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
  })
  const beam=new T.MeshBasicMaterial({map:beamTex,vertexColors:true,transparent:true,
    blending:T.AdditiveBlending,depthWrite:false,fog:false,side:T.DoubleSide})
  const glow=(x,y,z,w,h,angle,c)=>panel(x,y,z,w,h,angle,c,beam)
  const hot=0xff497d, aqua=0x50edff
  const colors=port?[0x197b83,0xb35034,0x527693,0xcd8034]:
    ice?[0x506d85,0xc75a31,0x879bad,0x3d5569]:[0x375277,0x854778,0x3c798f,0x534876]
  const darken=(c,r)=>color(c).multiplyScalar(r)
  function cargo(x,y,z,w,d,style){
    const c=colors[style%4], frame=darken(c,.72)
    const h=3.15, yaw=w>d?0:PI*.5, L=Math.max(w,d), B=Math.min(w,d)
    box(x,y+h/2,z,w-.15,h-.12,d-.15,c,metal)
    for(let side=0;side<2;side++){
      const turn=yaw+side*PI
      const line=fromLocal(x,z,turn), end=fromLocal(x,z,turn+PI/2)
      for(const k of [.108,h-.11]){
        line.b(0,y+k,B/2-.067,L,.18,.14,frame)
        end.b(0,y+k,L/2-.07,B-.22,.18,.14,frame)
      }
      for(const s of [-1,1]){
        line.b(s*(L/2-.105),y+h/2,B/2-.08,.215,h-.03,.18,frame)
        for(const k of [.12,h-.12]){
          line.b(s*(L/2-.105),y+k,B/2+.005,.195,.185,.035,iron)
          line.b(s*(L/2-.105),y+k,B/2+.025,.103,.068,.02,coal)
        }
      }
      const ribs=Math.floor((L-.68)/.31),pitch=(L-.66)/ribs
      for(let i=0;i<ribs;i++){
        const p=(i-(ribs-1)*.5)*pitch
        line.b(p,y+h/2,B/2-.05,pitch*.51,h-.5,.07,c)
        if(side===0)line.b(p,y+h-.04,0,pitch*.54,.065,B-.51,c)
      }
      line.b(-L*.18,y+1.79,B/2-.021,3.86,.91,.046,c)
      line.l(-L*.18,y+1.79,B/2+.006,3.58,.68,[0,1,ice?15:2,night?7:3][style%4],0xf7f4d7,false)
      line.sticker(0,y+.47,B/2-.012,L-.43,.56,5)
      line.sticker(L*.33,y+1.2,B/2+.006,1.17,.66,3)
      line.sticker(-L*.39,y+.58,B/2+.007,.59,.36,0)
      line.sticker(.74,y+.52,B/2+.008,.64,.28,6)
      for(const e of [-1,1])line.sticker(e*(L*.5-.57),y+2.9,B/2+.012,.79,.13,2)
      line.b(L*.368,y+2.35,B/2-.006,.79,.4,.03,coal)
      line.l(L*.368,y+2.35,B/2+.017,.74,.26,13,white,false)
      line.b(L*.368,y+1.92,B/2-.006,.44,.28,.03,gold)
      line.sticker(L*.368,y+1.92,B/2+.016,.44,.244,1)
      end.sticker(.672,y+2.41,L/2+.006,.64,.36,3)
      end.sticker(-.672,y+1.76,L/2+.006,.54,.27,1)
      end.sticker(.672,y+.62,L/2+.006,.36,.18,0)
      for(const s of [-1,1]){
        end.b(s*.715,y+1.55,L/2-.067,1.395,2.7,.05,frame)
        end.b(s*.715,y+1.55,L/2-.04,1.29,2.56,.04,c)
        for(const k of [.62,1.17,1.78,2.37])
          end.b(s*.715,y+k,L/2-.024,1.15,.31,.05,darken(c,.86))
        for(const k of [.29,1.04]){
          end.b(s*k,y+1.55,L/2+.02,.056,2.79,.063,0xadb4ac)
          for(const a of [.33,1.33,2.72])
            end.b(s*k,y+a,L/2+.047,.12,.122,.06,iron)
        }
        end.b(s*.56,y+1.25,L/2+.081,.63,.05,.04,0xffad52)
        for(const k of [.48,1.61,2.59])
          end.b(s*1.33,y+k,L/2+.012,.245,.115,.09,iron)
      }
      if(night){
        line.b(0,y+h-.15,B/2+.02,L-.46,.048,.05,style%2?hot:aqua,emit)
        glow(x+B/2*Math.sin(turn),y+h-.13,z+B/2*Math.cos(turn),L*1.3,1.24,turn,style%2?hot:aqua)
      }
    }
    if(ice)box(x,y+h+.03,z,w+.04,.11,d+.04,white,solid)
  }
  function crate({x,z,w,d,h,style}){
    const c=night?0x526585:ice?0x8493a9:style?0x9c8f69:0x788175
    box(x,h/2,z,w-.13,h-.1,d-.13,c,metal)
    for(const y of [.086,h-.087])box(x,y,z,w,.17,d,coal,metal)
    for(let i=0;i<4;i++){
      const {b,l,sticker}=fromLocal(x,z,i*PI/2), mid=w/2
      for(const s of [-1,1]){
        b(s*(mid-.09),h/2,mid-.09,.17,h,.17,iron)
        b(s*(mid-.29),h/2,mid-.035,.112,h-.19,.076,coal)
        for(const y of [.23,h-.24])b(s*(mid-.29),y,mid+.005,.19,.16,.056,gold)
      }
      sticker(-.4,h-.307,mid-.043,.31,.147,0)
      sticker(.35,h-.318,mid-.043,.31,.15,4)
      if(h>1.5){
        b(0,.52,mid-.06,w-.95,.34,.042,darken(c,.67))
        sticker(0,.52,mid-.026,.44,.22,1)
      }
      b(0,h*.55,mid-.054,w-.88,.36,.057,coal)
      l(0,h*.55,mid-.022,.92,.23,13,white,false)
      b(0,h-.22,mid-.02,.46,.105,.06,night?aqua:iron,night?emit:metal)
      b(0,.29,mid-.04,.44,.08,.06,iron)
    }
    box(x,h-.035,z,w-.28,.094,d-.28,iron,metal)
    for(const s of [-1,1])box(x+s*.49,h+.013,z,.14,.035,d-.25,c,metal)
  }
  function barrier({x,z,w,d,h,style}){
    const angle=w>d?0:PI/2,L=Math.max(w,d)
    const c=night?0x687ba1:0xb8b6a9
    box(x,h/2,z,L,h,.65,c,metal,angle)
    box(x,.2,z,L,.4,1.08,c,metal,angle)
    box(x,.45,z,L,.14,.88,c,metal,angle)
    for(let i=0;i<2;i++){
      const yaw=angle+i*PI, {b,l}=fromLocal(x,z,yaw)
      b(0,h-.23,.329,L-.08,.29,.036,coal)
      for(let j=-L*.5+.3;j<L*.5-.22;j+=.47){
        const p=[x+j*Math.cos(yaw)+.351*Math.sin(yaw),h-.37,z-j*Math.sin(yaw)+.351*Math.cos(yaw)]
        spar(p,[p[0]+.21*Math.cos(yaw),h-.09,p[2]-.21*Math.sin(yaw)],.035,night?(style?hot:aqua):gold,night?emit:metal,.18)
      }
      l(.0,.69,.34,1.07,.225,4,coal,false)
      for(let s of [-1,1]) b(s*L*.32,.165,.542,.46,.18,.02,coal)
    }
  }
  function block({x,z,w,d,h,style,kind},idx) {
    const accent=night?(style%2?hot:aqua):ice?(style%2?0xf36b36:0x276687):style%2?0x278494:0xcd5c35
    const paint=night?0x414869:ice?0xd6e0ea:0xd5c6a4, base=night?0x29334c:0x62686a
    const station=kind==='station'
    box(x,h*.5,z,w-.1,h-.13,d-.1,paint,metal)
    box(x,.38,z,w,.76,d,base,metal)
    box(x,h-.16,z,w+.21,.31,d+.21,coal,metal)
    box(x,h-.018,z,w+.29,.11,d+.29,ice?white:iron,metal)
    box(x,h-.59,z,w+.035,.45,d+.036,accent,metal)
    for(let i=0;i<4;i++){
      const turn=i*PI/2, {b,l,sticker}=fromLocal(x,z,turn)
      const span=i%2?d:w, f=(i%2?w:d)*.5, top=h-.96
      for(let j=-span/2+.23;j<span/2-.16;j+=.19) b(j,(top+.8)*.5,f-.055,.054,top-.59,.044,paint)
      for(let s of [-1,1]){
        b(s*(span*.5-.115),h/2,f-.085,.24,h-.16,.22,iron)
        b(s*(span*.5-.115),1.45,f+.045,.175,.13,.04,accent)
      }
      if(h>4.9){
        const glass=night?0x63aac8:ice?0x43607d:0x304a51
        b(0,h-1.51,f-.008,span-.66,1.18,.1,coal)
        const n=Math.ceil(span/1.43),pitch=(span-.72)/n
        for(let j=0;j<n;j++){
          const p=(j-(n-1)*.5)*pitch
          b(p,h-1.5,f+.039,pitch-.066,.94,.027,darken(glass,range(.68,1.1)),night?emit:solid)
          b(p,h-1.15,f+.056,pitch-.066,.17,.023,darken(glass,1.38),night?emit:solid)
        }
        b(0,h-2.05,f+.072,span-.52,.078,.22,iron)
      }
      const left=-span*.5+1.26
      b(left,1.59,f-.021,1.6,2.67,.09,accent)
      l(left,1.82,f+.035,1.39,1.23,8+idx%4,white)
      l(left,.94,f+.036,1.23,.25,night?12:ice?6:5,white)
      if(i%2===0 && !station){
        b(.86,1.39,f+.025,span-3.7,2.78,.15,coal)
        b(.86,1.35,f+.105,span-4,2.61,.025,iron)
        for(let j=.13;j<2.66;j+=.14)b(.86,j,f+.124,span-4,.033,.035,base)
        b(.86,2.96,f+.19,span-3.2,.13,.53,iron)
        b(.86,2.85,f+.243,1.83,.046,.14,night?accent:0xffe6be,emit)
      }else{
        const p=left+1.97
        b(p,1.21,f+.01,1.43,2.43,.15,coal)
        b(p,1.18,f+.09,1.26,2.32,.04,base)
        b(p,1.72,f+.13,.76,.41,.06,coal)
        sticker(p,.6,f+.127,.53,.25,1)
        sticker(p+.95,1.45,f+.127,.37,.18,0)
        b(p+.39,1.18,f+.15,.31,.069,.063,0xb2b2b2)
        b(p,2.52,f+.16,1.56,.14,.36,iron)
        b(p,2.45,f+.24,.94,.067,.087,night?accent:white,emit)
        const length=span-5.08
        if(length>.31){
          const pos=span*.5-length*.5-.55
          b(pos,1.68,f+.006,length,1.28,.116,coal)
          for(let j=0;j<8;j++)b(pos,1.15+j*.15,f+.082,length-.075,.089,.115,iron)
          b(pos,.65,f+.031,length,.16,.095,accent)
        }
      }
      if(night){
        b(0,h-.56,f+.03,span-.22,.13,.055,accent,emit)
        glow(x+(f+.11)*Math.sin(turn),h-.56,z+(f+.11)*Math.cos(turn),span*1.45,2.3,turn,accent)
      }
    }
    // A rooftop plant with ducts and a striped radio mast.
    box(x+.42,h+.61,z,2.21,1.19,1.96,iron,metal)
    for(let s of [-1,1]){
      box(x+.42,h+.62,z+.994*s,1.96,.92,.06,coal,metal)
      for(let j=0;j<6;j++)box(x+.42,h+.25+j*.15,z+1.05*s,1.9,.054,.106,base,metal)
    }
    box(x+.42,h+1.23,z,2.32,.087,2.05,ice?white:base,metal)
    const mx=x-w*.34,mz=z-d*.32
    for(let i=0;i<7;i++)box(mx,h+.4+i*.8,mz,.112,.8,.112,i%2?white:0xc75a31,metal)
    box(mx,h+5.69,mz,.155,.19,.155,0xff4333,emit)
    glow(mx,h+5.69,mz,1,1,0,0xff3725)
    for(let j=0;j<3;j++)box(mx+.2,h+4.2-j*.38,mz,1.15,.045,.058,iron,metal)
    if(ice&&idx%2===0)radome(x-.12,h,z+1.22,2.3)
  }
  const dome=new T.IcosahedronGeometry(1,3)
  const domeGrid=new T.MeshBasicMaterial({vertexColors:true,wireframe:true,transparent:true,opacity:.28})
  const tube=new T.CylinderGeometry(.5,.5,1,20)
  function radome(x,y,z,r){
    add(tube,x,y+.47*r,z,1.15*r,.94*r,1.15*r,iron,far)
    add(tube,x,y+.9*r,z,1.52*r,.17*r,1.52*r,trim,far)
    add(dome,x,y+r*1.61,z,r,r,r,0xe9f1fa,far)
    add(dome,x,y+r*1.61,z,r*1.004,r*1.004,r*1.004,0x4c6585,domeGrid)
    add(tube,x,y+.63*r,z,1.36*r,.055*r,1.36*r,white,far)
  }
  const art=[null,null,null,soukArt,bellaArt,railArt][id]?.({
    T,map,W,D,box,panel,add,spar,metal,solid,far,emit,iron,coal,white,gold,trim,rand,range,tube,color,lettering,crate,barrier
  })
  let serial=0
  for(const o of map.boxes) {
    if(art)art.obstacle(o,serial++)
    else if(o.kind==='barrier')barrier(o)
    else if(o.kind==='cargo')for(let i=0;i<o.h-.5;i+=3.15)cargo(o.x,i,o.z,o.w,o.d,o.style+(i>0?1:0))
    else if(o.kind==='crate')crate(o)
    else block(o,serial++)
  }

  // Perimeter edges stay outside the simulation rectangle. The thin rails
  // allow views across the water, tree line and skyscrapers.
  function catenary(a,b,sag){
    let prev=a
    for(let i=1;i<=13;i++){
      const t=i/13,p=a.map((v,k)=>v+(b[k]-v)*t)
      p[1]-=4*t*(1-t)*sag
      spar(prev,p,.033,coal,far); prev=p
    }
  }
  if(!art)for(let j=0;j<4;j++){
    const yaw=j*PI/2, L=j%2?D:W, f=(j%2?W:D)/2
    const {b}=fromLocal(0,0,yaw)
    const xyz=(u,y,r)=>[u*Math.cos(yaw)+r*Math.sin(yaw),y,r*Math.cos(yaw)-u*Math.sin(yaw)]
    b(0,-.63,f+.31,L+.76,1.89,.72,iron)
    b(0,.3,f+.18,L+.46,.13,.54,night?0x69ffff:gold,night?emit:metal)
    for(const y of [.7,1.16])b(0,y,f+.21,L,.091,.095,iron)
    for(let i=-L/2;i<=L/2;i+=2)b(i,.77,f+.21,.092,.91,.15,iron)
    for(let i=-1;i<2;i++){
      const u=i*L*.39
      b(u,4.43,f+.6,.22,9.1,.22,iron)
      b(u,1.2,f+.6,.37,2.36,.4,coal)
      b(u,7.28,f+.6,1.74,.17,.14,iron)
      b(u,8.92,f+.46,1.93,.63,.28,iron)
      for(let t=-1;t<2;t++){
        b(u+t*.55,8.92,f+.29,.45,.42,.11,night?aqua:0xfff4db,emit)
        if(i<1)catenary(xyz(u+t*.51,7.34,f+.6),xyz(u+.39*L+t*.51,7.34,f+.6),1.18+t*.38)
      }
      const v=xyz(u,8.9,f+.18)
      if(night)glow(...v,4.3,2.5,yaw,aqua)
    }
  }
  // Crags form a continuous, layered ridge. Heights use smooth value noise,
  // with the snow cover derived from slope and altitude.
  function mountains(){
    const n=360, levels=32, pts=[],cols=[],uv=[],indices=[]
    function hash(x,y){
      const v=Math.sin(x*131.27+y*1217.31)*18317.91
      return v-Math.floor(v)
    }
    const blend=(a,b,t)=>a+(b-a)*t*t*(3-2*t)
    function noise(x,y){
      const i=Math.floor(x),j=Math.floor(y)
      return blend(blend(hash(i,j),hash(i+1,j),x-i),blend(hash(i,j+1),hash(i+1,j+1),x-i),y-j)
    }
    for(let layer=0;layer<levels;layer++){
      const d=44+layer*3.1
      for(let i=0;i<n;i++){
        const theta=i/n*PI*2
        const x=d*Math.sin(theta),z=d*Math.cos(theta)
        const crag=noise(x*.029+14,z*.029+14)
        const detail=noise(x*.073,z*.073)*.54+noise(x*.17,z*.17)*.33+noise(x*.38,z*.38)*.13
        const shape=.65*crag+.35*detail
        const cut=ice?1:Math.min(1,Math.max(.1,.81+Math.cos(2*theta-.42)*.66))
        let height=ice?Math.pow(shape,1.12)*58:Math.min(.72,shape)*47
        let y=height*cut*Math.min(1,Math.max(0,(d-48)/30))-6
        if(!ice&&y>5)y=Math.floor(y*.33)*2.9+detail*2.3
        if(layer>23)y-=(layer-23)*3.6
        pts.push(x,y,z)
        uv.push(theta*9,y/7)
        if(layer>0){
          const a=layer*n+i,b=layer*n+(i+1)%n
          indices.push(a,b,a-n,a-n,b,b-n)
        }
      }
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    for(let i=0;i<pts.length;i+=3){
      const y=pts[i+1],up=geo.attributes.normal.getY(i/3)
      cols.push(up,y,rand())
    }
    geo.setAttribute('color',new T.Float32BufferAttribute(cols,3))
    const rock=new T.MeshLambertMaterial({map:patina,vertexColors:true,side:T.DoubleSide})
    rock.customProgramCacheKey=()=> 'cliffs'+id
    rock.onBeforeCompile=shader=>{
      shader.uniforms.crags={value:clouds}
      shader.uniforms.cold={value:ice?1:0}
      shader.fragmentShader='uniform sampler2D crags;uniform float cold;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
        vec2 s=vMapUv;
        vec3 fissures=texture2D(crags,s*vec2(.037,.021)).rgb;
        vec3 faces=texture2D(crags,s*vec2(.11,.056)+.004*fissures.rb).rgb;
        vec3 grain=texture2D(crags,s*vec2(.29,.135)+.004*faces.rb).rgb;
        float roughness=dot(vec3(fissures.r,faces.b,grain.g)-.5,vec3(.23,.42,.32));
        if(cold>.5){
          vec3 stone=mix(vec3(.036,.055,.093),vec3(.105,.147,.192),fissures.g);
          float snow=smoothstep(.76,1.072,vColor.r+vColor.g*.013+roughness*.73+vColor.b*.048);
          diffuseColor.rgb*=mix(stone,vec3(1.07,1.12,1.16),snow);
        }else{
          float strata=vColor.g*.83+1.2*fissures.g+.42*faces.b;
          float stripe=.78+.12*sin(strata)+.07*sin(strata*2.3)+.07*sin(strata*5.);
          diffuseColor.rgb*=mix(vec3(.32,.069,.022),vec3(.98,.48,.16),vColor.r*.78+.13)*stripe;
        }
        diffuseColor.rgb*=.98+roughness*.91;
      `)
    }
    group.add(new T.Mesh(geo,rock))
  }
  function crane(x,z,h,s){
    const red=0xd65127
    for(const a of [-1,1]){
      for(const side of [-1,1]){
        const foot=[x+side*5.1,-2,z+a*4.5]
        const top=[x+side*2.4,h,z+a*1.46]
        spar(foot,top,.85,red,far,1.18)
        box(x+side*4.8,.41,z+a*4.1,3.46,2.76,2.45,iron,far)
      }
      box(x+s*4,h,z+a*1.46,35,1.37,.96,red,far)
      spar([x-s*2.4,h,z+a*1.46],[x,h+8.4,z+a*1.46],.52,red,far)
      spar([x+s*2.4,h,z+a*1.46],[x,h+8.4,z+a*1.46],.52,red,far)
      for(const k of [-12.5,12.1,21])spar([x,h+8.18,z+a*1.46],[x+s*k,h+.44,z+a*1.46],.104,coal,far)
      for(const k of [-1,1])spar([x+s*11.5+k,h,z+a*.87],[x+s*11.5+k,h-5.9,z+a*.87],.053,coal,far)
      box(x+s*4,h+1.14,z+a*1.9,35,.1,.1,gold,far)
      for(let k=-12;k<22;k++)box(x+s*k,h+.9,z+a*1.9,.065,.53,.065,gold,far)
    }
    box(x+s*11.5,h-6,z,3.32,.75,2.4,gold,far)
    box(x,h+8.25,z,1,.58,3.85,white,far)
    box(x,h+8.67,z,.27,.32,.27,0xff563b,emit)
    box(x-s*9.1,h-.66,z,6,3.6,4.52,white,far)
    box(x-s*9.1,h-.1,z,6.13,1.2,4.62,0x305166,far)
    box(x,h-1.37,z,4,2.5,5.1,red,far)
    box(x,h*.54,z,7.44,1.14,6.2,red,far)
  }
  if(art)art.scenery()
  if(port||ice||id===3) mountains()
  if(port){
    box(0,-1.9,0,380,.8,380,0x388593,far)
    for(let i=0;i<530;i++){
      box((rand()<.5?-1:1)*range(37,95),-1.49,range(-90,90),range(.4,4.9),.02,range(.02,.36),rand()>.5?0x73b6b9:0x286e83,far)
    }
    for(let s of [-1,1]){
      crane(s*44,s*14,19,-s)
      crane(s*60,-s*26,15,-s)
      box(s*46,-1.17,s*14,18,2.14,24,iron,far)
      box(s*60,-1.17,-s*26,18,2.14,24,iron,far)
      box(0,-1.32,s*39,79,2.37,20,iron,far)
      box(s*7,3.51,s*43,38,7.03,11.3,0xab9d82,far)
      box(s*7,7.13,s*43,39,.51,12.4,0x405757,far)
      box(s*7,5.39,s*43,38.5,1.42,11.6,0x404f4b,far)
      for(let j=-4;j<=4;j++)box(s*7+j*4,4,s*43,.31,6.9,12,0x636a60,far)
      for(let k=0;k<10;k++){
        const x=s*(-30+k*6)
        const layers=1+Math.floor(rand()*2.25)
        for(let l=0;l<layers;l++){
          const y=1.37+2.76*l, z=s*34, c=colors[Math.floor(rand()*4)]
          const face=darken(c,.7)
          box(x,y,z,5.91,2.69,2.94,c,far)
          for(const e of [-1,1]){
            box(x+e*2.84,y,z-s*1.48,.16,2.66,.12,face,far)
            box(x,y+e*1.25,z-s*1.49,5.81,.13,.14,face,far)
          }
          for(let rib=0;rib<11;rib++)box(x-2.45+rib*.49,y,z-s*1.46,.21,2.21,.15,c,far)
          lettering(x,y+.28,z-s*1.56,2.55,.52,s===1?PI:0,[1,0,7,3][(k+l)%4],0xd0c8ad)
          panel(x-2,y-.8,z-s*1.58,.88,.37,s===1?PI:0,white,decals,stamp(1))
        }
      }
      for(let j=0;j<3;j++){
        const x=s*(14+6*j)
        add(tube,x,6,s*51,4.85,12,4.85,white,far)
        add(tube,x,9.3,s*51,4.94,1.24,4.94,0xd36536,far)
        add(tube,x,12,s*51,5.25,.31,5.25,iron,far)
      }
      // Mooring bollards and a cargo ship.
      box(s*72,1.35,s*4,10,5.54,46,0x334756,far)
      box(s*72,4.3,s*4,10.2,.47,46.2,0xb74529,far)
      box(s*72,8.2,s*19,8,8,9,white,far)
      box(s*72,11.72,s*19,8.5,1.05,9.5,coal,far)
      for(let i=0;i<5;i++)box(s*72,6.2,s*(i*5-11),8,3.6,4.8,colors[i%4],far)
    }
  }
  if(ice){
    box(0,-1.15,0,230,1.95,230,0xecf6ff,far)
    // Feathered fir silhouettes crossed in pairs behind the perimeter.
    const branches=surface(256,512,ctx=>{
      ctx.lineCap='round'
      const line=(x,y,a,b,w,c)=>{
        ctx.strokeStyle=c;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.lineWidth=w;ctx.stroke()
      }
      line(128,8,128,522,9,'#303e45')
      for(let j=0;j<77;j++){
        const y=440-j*5.6,spread=11+(y/440)*113
        for(const side of [-1,1]){
          const len=range(.34,.98)*spread,drop=range(.28,.76)*len
          const hue=rand()<.32?'#8ca7bb':'#e7f6ff'
          line(128,y,128+side*len,y+drop,5,'#192c32')
          for(let k=0;k<24;k++){
            const t=rand(),bx=128+side*len*t,by=y+t*drop
            const dx=side*range(4,13)*(1.3-t),dy=range(5,22)*(1.3-t)
            line(bx,by-3,bx+dx,by+dy,range(4,11),'#213842')
            line(bx-1,by-5,bx+dx,by+dy*.45-4,range(2,7),hue)
          }
        }
      }
    })
    const treeMat=new T.MeshLambertMaterial({map:branches,vertexColors:true,alphaTest:.42,side:T.DoubleSide})
    treeMat.userData.distant=true
    for(let i=0;i<310;i++){
      const a=rand()*PI*2, d=range(46,77),x=Math.sin(a)*d,z=Math.cos(a)*d
      const h=range(5,17),c=rand()<.5?0x9eb8d3:0xe5f3fa
      for(const t of [-.62,.62])panel(x,h*.46,z,h*.42,h,a+PI+t,c,treeMat)
    }
    for(const s of [-1,1]){
      radome(s*29,-.15,s*39,8.7)
      radome(-s*19,-.15,s*44,6.2)
      for(let j=0;j<6;j++){
        const x=-19+j*6
        box(x,2.47,s*36,5.62,5.3,5.78,0x697c89,far)
        box(x,5.21,s*36,5.87,.32,6,white,far)
        box(x,2.51,s*36,5.71,1.01,5.88,0xe77131,far)
      }
      const x=38*s,z=-9*s
      for(let j=0;j<9;j++){
        const c=j%2?white:0xe65727
        box(x,1.75+3.5*j,z,.41,3.5,.41,c,far)
        box(x,3.5+3.5*j,z,2.4,.13,.21,c,far)
      }
      for(const k of [-1,1]){
        spar([x+k*8,0,z],[x,24,z],.05,coal,far)
        spar([x,0,z+k*9],[x,25,z],.05,coal,far)
      }
      box(x,31.73,z,.3,.4,.3,0xff3526,emit)
      glow(x,31.87,z,2,2,.7,0xff4738)
    }
  }
  if(night){
    const windowTex=surface(256,512,(ctx)=>{
      ctx.fillStyle='#10172c';ctx.fillRect(0,0,256,512)
      for(let j=0;j<42;j++){
        let on=rand()>.4
        for(let i=0;i<16;i++){
          if(rand()<.28)on=!on
          ctx.fillStyle=on?['#8fa6d2','#244b69','#b7ced9','#527390'][Math.floor(rand()*4)]:'#15213d'
          ctx.fillRect(i*16,j*12,13,6)
        }
      }
    })
    const windows=new T.MeshBasicMaterial({vertexColors:true,map:windowTex})
    for(let ring=0;ring<3;ring++){
      const n=25+ring*10
      for(let i=0;i<n;i++){
        const a=(i+.2*ring)*2*PI/n, d=52+ring*17+rand()*5
        const x=Math.sin(a)*d,z=Math.cos(a)*d
        const h=range(9,44)+ring*16,w=range(7,13)
        const accent=i%4===2?hot:aqua
        box(x,(h-38)/2,z,w,h+38,w,rand()>.5?0x9585cf:0x88c3ed,windows,0,.038)
        box(x,h+.16,z,w+.08,.54,w+.11,coal,far)
        box(x,h+1.2,z,w*.63,2.2,w*.63,iron,far)
        if(rand()>.45){
          box(x,h-.37,z,w+.13,.29,w+.13,accent,emit)
          box(x+Math.sign(-x)*w*.5,h*.49,z+Math.sign(-z)*w*.5,.31,h,.31,accent,emit)
          box(x,h+4,z,.23,4,.23,iron,far)
          box(x,h+6.11,z,.24,.3,.24,hot,emit)
        }
        if(ring===0&&i%2===0){
          const yaw=PI+a
          const {b,l}=fromLocal(x,z,yaw)
          const height=Math.min(14,h-2)
          b(0,height,w*.73,w*.94,4,.27,0x131e3d,far)
          b(0,height+2,w*.73,w*.94,.15,.33,accent,emit)
          b(0,height-2,w*.73,w*.94,.15,.33,accent,emit)
          l(0,height,w*.73+.18,w*.89,2.42,[7,12,14,3,15][Math.floor(i/2)%5],accent,true)
          glow(x+Math.sin(yaw)*(w*.73+.27),height,z+Math.cos(yaw)*(w*.73+.27),w*1.9,9,yaw,accent)
        }
      }
    }
  }
  finish(group)
  const count=night?1480:ice?940:240
  const particles=new Float32Array(count*(night?6:3))
  const stride=night?6:3
  for(let i=0;i<particles.length;i+=stride){
    particles[i]=range(-W/2,W/2); particles[i+1]=range(0,18);particles[i+2]=range(-D/2,D/2)
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.BufferAttribute(particles,3).setUsage(T.DynamicDrawUsage))
  const weather=night?new T.LineSegments(geometry,new T.LineBasicMaterial({color:0x9bd5ff,transparent:true,opacity:.28,depthWrite:false})):
    new T.Points(geometry,new T.PointsMaterial({color:ice?0xffffff:0xffe8b3,map:beamTex,size:ice ? .103:.055,transparent:true,opacity:ice ? .77:.37,depthWrite:false}))
  weather.frustumCulled=false;group.add(weather)
  return {
    update(dt){
      skyMat.uniforms.drift.value+=dt*.00022
      for(let i=0;i<particles.length;i+=stride){
        particles[i]+=dt*(ice ? .6+.41*Math.sin(particles[i+1]*.9+i) : night ? 2.8 : 1.1)
        particles[i+1]-=dt*(night?19:ice?1.22:.15)
        if(particles[i]>W/2)particles[i]-=W
        if(particles[i+1]<0)particles[i+1]+=18
        if(night){
          particles[i+3]=particles[i]-.07
          particles[i+4]=particles[i+1]+.45
          particles[i+5]=particles[i+2]
        }
      }
      geometry.attributes.position.needsUpdate=true
    },
    dispose(){
      group.removeFromParent()
      const resources=new Set([sun.shadow,clouds,patina,beamTex,labelTex])
      group.traverse(obj=>{
        if(obj.geometry)resources.add(obj.geometry)
        if(obj.material)resources.add(obj.material)
        if(obj.material?.map)resources.add(obj.material.map)
      })
      resources.forEach(r=>r.dispose())
      if(scene.background?.isColor)scene.background=null
      scene.fog=null
    }
  }
}

// Bake the terrain patterns at map scale. One ground draw call works for all six locations.
function paintCourts(ctx,W,D,id,range,line){
  ctx.save()
  ctx.beginPath();ctx.rect(-W/2,-D/2,W,D);ctx.clip()
  if(id===5){
    // Packed ballast and patches of worn concrete along the yard edges.
    for(let i=0;i<44000;i++){
      const x=range(-W/2,W/2),z=range(-D/2,D/2),r=range(.025,.115)
      ctx.fillStyle=i%4===0?'#ede3cc60':i%4===1?'#83604866':'#18232d50'
      ctx.fillRect(x,z,r,r*.68)
    }
    for(const s of [-1,1]){
      const x=s*(W/2-3.7)
      ctx.fillStyle='#a89e90bc';ctx.fillRect(x-3.7,-D/2,7.4,D)
      for(let z=-D/2;z<D/2;z+=3.4)line(x-3.7,z,x+3.7,z,'#292e33aa',.036)
      line(x-s*3.46,-D/2,x-s*3.46,D/2,'#eabb5eaa',.14,[3,.28])
      line(x-s*3.04,-D/2,x-s*3.04,D/2,'#e7debfb5',.068)
    }
    ctx.restore();return
  }
  const town=id===4
  const bw=town?.56:1.49,bd=town?.33:.88
  // Irregular offset stone courses, partially lost under windblown sand in the souk.
  for(let row=-Math.ceil(D/2/bd);row*bd<D/2;row++){
    const z=row*bd
    for(let x=-W/2-(row%2===0?.5:0)*bw;x<W/2;){
      const w=bw*range(.87,1.15)
      ctx.fillStyle=range(0,1)>.5?'#ffefda20':'#33272a1c'
      ctx.fillRect(x,z,w,bd)
      line(x,z,x,z+bd,town?'#28232a82':'#71503c56',town?.023:.04)
      line(x+.035,z,x+.035,z+bd,'#fff2cd60',.023)
      x+=w
    }
    line(-W/2,z,W/2,z,town?'#30261d9e':'#61463266',.032)
    line(-W/2,z+.03,W/2,z+.03,'#ffefc956',.025)
  }
  ctx.setLineDash([])
  if(town){
    for(const s of [-1,1]){
      line(s*5.5,-D/2,s*5.5,D/2,'#d9cdb7b5',.27)
      line(-W/2,s*5.5,W/2,s*5.5,'#d9cdb7b5',.27)
    }
    for(let i=0;i<26;i++){
      const x=range(-W/2,W/2),z=range(-D/2,D/2)
      ctx.beginPath();ctx.arc(x,z,.3,0,2*Math.PI);ctx.fillStyle='#504948';ctx.fill()
      ctx.strokeStyle='#302d2b';ctx.lineWidth=.04;ctx.stroke()
      for(let j=-2;j<=2;j++)line(x-.19,z+j*.07,x+.19,z+j*.07,'#221f1f',.033)
    }
  }else{
    for(let i=0;i<1050;i++){
      const x=range(-W/2,W/2),z=range(-D/2,D/2),r=range(.4,4.8)
      const g=ctx.createRadialGradient(x,z,0,x,z,r)
      g.addColorStop(0,i%3?'#e0ba86b0':'#bd946670');g.addColorStop(1,'#e5c48a00')
      ctx.fillStyle=g;ctx.fillRect(x-r,z-r,r*2,r*2)
    }
  }
  if(town)ctx.translate(1,.45)
  const r=town?4.1:4.6
  for(const [rad,w,col] of [[r,.72,town?'#caba9e':'#b49270'],[r-.29,.085,'#775741'],[r+.27,.085,'#775741']]){
    ctx.beginPath();ctx.arc(0,0,rad,0,2*Math.PI)
    ctx.lineWidth=w;ctx.strokeStyle=col;ctx.stroke()
  }
  const n=town?62:48
  for(let i=0;i<n;i++){
    ctx.save();ctx.rotate(2*Math.PI*i/n)
    ctx.fillStyle=i%2?(town?'#805b48':'#327780'):'#edd5aa'
    ctx.fillRect(-.14,r-.148,.28,.296)
    ctx.restore()
  }
  ctx.restore()
}
