import {asset} from './paths.js'
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js'
import * as T from 'three'
import {addLandmarks} from './landmarks.js'
import {clamp} from './flight.js'

const C=h=>new T.Color(h), v=(x,y,z)=>new T.Vector3(x,y,z)
const seed=n=>()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
const random=seed(582),grid=Float32Array.from({length:256*256},random)
function noise(x,z){
  const i=Math.floor(x), j=Math.floor(z)
  const a=x-i,b=z-j
  const p=(n,m)=>grid[(n&255)+((m&255)<<8)]
  const u=a*a*(3-2*a),w=b*b*(3-2*b)
  return ((1-u)*p(i,j)+u*p(i+1,j))*(1-w)+((1-u)*p(i,j+1)+u*p(i+1,j+1))*w
}
function fbm(x,z){
  return noise(x,z)*.5+noise(x*2,z*2)*.25+noise(x*4,z*4)*.125+noise(x*8,z*8)*.08+noise(x*16,z*16)*.045
}
const hill=(x,z)=>.47+fbm(x/93,z/135)*1.23
export function terrainHeight(scene,x,z){
  const ripple=noise(x/21,z/21)*.66+noise(x/6,z/6)*.25
  if(scene==='zone')return .48+.21*ripple
  if(scene==='coast'){
    const shore=x+5+10*Math.sin(z*.055)+4*noise(z/6,3)
    return Math.min(1.8+ripple,shore*.38+.65)+Math.max(0,x-74)*hill(x,z)*.34+Math.max(0,-x-155)*Math.max(0,noise(x*.027,z*.02)-.55)
  }
  const slope=Math.max(0,Math.abs(x)-60+10*Math.sin(.032*z))
  const bed=Math.abs(x-6-9*Math.sin(z*.028)-4*Math.cos(z*.1))
  const valley=(1.3+ripple)*clamp((bed-6)*.16)-clamp((7-bed)*.45)*1.6
  const sides=slope*(.89+.18*noise(x/37,z/39))
  const end=Math.max(0,Math.abs(z+122)-245)*.51
  return valley+Math.min(255,Math.hypot(sides,end))*hill(x,z)*(.82+.32*noise(x/39,z/47))
}
const textures={rocky_terrain_02:null,brown_mud_rocks_01:null,aerial_rocks_02:null,sky:null}
export function loadTerrain(){
  const texLoader=new T.TextureLoader()
  const files=['rocky_terrain_02','aerial_rocks_02','brown_mud_rocks_01']
  return Promise.all([...files.map(async name=>{
    const tex=await texLoader.loadAsync(asset('assets/'+name+'.jpg'))
    tex.wrapS=tex.wrapT=T.RepeatWrapping
    tex.colorSpace=T.SRGBColorSpace
    tex.anisotropy=4
    textures[name]=tex
  }),new RGBELoader().loadAsync(asset('assets/kloppenheim_06_puresky.hdr')).then(tex=>{
    tex.wrapS=T.RepeatWrapping
    textures.sky=tex
  })])
}
function land(group,scene,height,low){
  const zone=scene==='zone', coast=scene==='coast'
  const grain=zone?textures.brown_mud_rocks_01:textures.rocky_terrain_02
  const geo=new T.PlaneGeometry(820,970,low?200:350,low?245:418)
  geo.rotateX(-Math.PI/2).translate(0,0,-110)
  const pos=geo.attributes.position,uv=geo.attributes.uv,colors=[]
  const a=C(zone?0x938f89:0x97b8d1),b=C(zone?0xe1e1e0:0xfffeca),cliff=C(0xa5908b)
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getZ(i),y=height(x,z)
    pos.setY(i,y)
    const n=fbm(x/37,z/26)
    const c=a.clone().lerp(b,clamp(1.7*n-.3))
    const steep=Math.abs(height(x+.9,z)-y)+Math.abs(height(x,z+1)-y)
    if(!zone){
      if(y<1)c.lerp(C(coast?0xe2c782:0x9d9077),clamp(1-y))
      c.lerp(cliff,clamp((steep-.45)*.95+y/108))
      if(y>135&&!coast)c.lerp(C(0xedeceb),clamp((y-135)/67-.3*steep+.5))
      if(x>0&&!coast)c.multiplyScalar(.67)
    }else if(Math.abs(x)>23&&Math.abs(x)<44||Math.abs(z+262)<7){
      c.multiplyScalar(.57)
    }
    c.multiplyScalar((zone?2.4:2.15)*(.45+.69*noise(x*.092,z*.083)+.32*noise(x*.87,z*.8)))
    colors.push(...c.toArray())
    uv.setXY(i,(x+y*.24)/(zone?5:29),(z+y*.66)/(zone?5:29))
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals()
  const mat=new T.MeshStandardMaterial({vertexColors:true,map:grain,roughness:1,bumpMap:low?null:grain,bumpScale:.35})
  if(!zone&&grain&&textures.aerial_rocks_02)mat.onBeforeCompile=shader=>{
    shader.uniforms.rock={value:textures.aerial_rocks_02}
    shader.vertexShader='varying vec3 terrain;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n terrain=position;')
    shader.fragmentShader='varying vec3 terrain;uniform sampler2D rock;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      vec3 grass=texture2D(map,vMapUv).rgb;
      vec3 detail=texture2D(map,vMapUv.yx*3.7).rgb;
      vec3 stones=texture2D(rock,vec2(terrain.z+terrain.x*.42,-terrain.y+terrain.x*.11)*.034).rgb;
      vec3 strata=texture2D(rock,vec2(-terrain.x+terrain.z*.17,terrain.y+terrain.z*.21)*.062).rgb;
      stones=mix(stones,strata,.39);
      float steep=1.-abs(normalize(cross(dFdx(terrain),dFdy(terrain))).y);
      float scale=smoothstep(.12,.42,steep)+smoothstep(9.,48.,terrain.y);
      float grey=dot(stones,vec3(.36,.52,.12));
      vec3 crag=mix(stones,vec3(grey)*vec3(.9,1.,1.18),.83);
      vec3 soil=mix(grass,detail,.24);
      soil=mix(soil,crag*1.16,1.-smoothstep(.08,1.72,terrain.y));
      soil=mix(soil,crag,min(1.,scale));
      float snow=smoothstep(143.,193.,terrain.y-steep*48.+grey*45.);
      diffuseColor.rgb*=mix(soil,vec3(.38,.42,.48)+crag*.27,snow);
    `)
  }
  const surface=new T.Mesh(geo,mat);surface.receiveShadow=true;group.add(surface)
  if(zone)return
  const rand=seed(137)
  for(let layer=0;layer<2;layer++){
    const mtn=new T.CylinderGeometry(640+460*layer,590+460*layer,1,low?200:490,20, true)
    const p=mtn.attributes.position,cols=[]
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),z=p.getZ(i),k=(p.getY(i)+.5)
      const peak=fbm(x/154,z/154)
      const h=coast?peak*147:42+peak*363+layer*84
      const offset=(.58+.42*k)+.08*noise(x/57,k*8)
      p.setXYZ(i,x*offset,k*h-46,z*offset-108)
      const col=C(coast?0x787865:0x646463)
      if(!coast)col.lerp(C(0xfaffff),clamp((k*h-225)/22+noise(x*.053,k*6)*3-1.7))
      cols.push(...col.multiplyScalar(.59+rand()*.56).toArray())
    }
    mtn.setAttribute('color',new T.Float32BufferAttribute(cols,3));mtn.computeVertexNormals()
    group.add(new T.Mesh(mtn,new T.MeshLambertMaterial({vertexColors:true,side:T.BackSide,flatShading:true})))
  }
}
function sky(group,scene,low){
  const zone=scene==='zone', coast=scene==='coast'
  const sun=v(.62,zone?.21:coast?.54:.38,-.84).normalize()
  const fog=C(zone?0xc8906e:coast?0xc9e3e5:0xc8d4dd)
  group.fog=new T.FogExp2(fog,zone?.0047:coast?.00185:.00275)
  const hemi=new T.HemisphereLight(zone?0xfcd6b3:0xc5ddff,zone?0x846a61:0x8a765d,zone?1.21:1.38)
  const key=new T.DirectionalLight(zone?0xffb575:0xffedd3,zone?2.81:3.82)
  key.position.copy(sun).multiplyScalar(150);key.castShadow=!low
  key.shadow.mapSize.set(1536,1536)
  Object.assign(key.shadow.camera,{left:-60,right:60,top:60,bottom:-60,near:5,far:295})
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.bias=-.00036;key.shadow.normalBias=.06
  group.add(hemi,key,key.target)
  const dome=new T.Mesh(new T.SphereGeometry(1600,36,18),new T.ShaderMaterial({
    uniforms:{atlas:{value:textures.sky},sun:{value:sun},horizon:{value:fog},zenith:{value:C(zone?0x514758:coast?0x1469ad:0x226eac)},time:{value:0},zone:{value:zone?1:0}},
    side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 vdir;
      void main(){vdir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 vdir; uniform vec3 sun,horizon,zenith;uniform float time,zone;uniform sampler2D atlas;
    float hash(vec2 p){vec3 r=fract(vec3(p.xyx)*.1031); r+=dot(r,r.yzx+33.33); return fract((r.x+r.y)*r.z);}
    float noise(vec2 x){vec2 p=floor(x),u=fract(x);u=u*u*(3.-2.*u);return mix(mix(hash(p),hash(p+vec2(1.,0.)),u.x),mix(hash(p+vec2(0.,1.)),hash(p+1.),u.x),u.y);}
    float clouds(vec2 p){float v=0.,amp=.53;for(int i=0;i<5;i++){v+=amp*noise(p);p=mat2(1.62,1.22,-1.22,1.62)*p; amp*=.51;}return v;}
    void main(){
      vec3 d=normalize(vdir);float h=max(d.y,0.);
      float s=max(dot(d,sun),0.);
      vec3 c=mix(horizon,zenith,1.-exp(-3.65*h));
      vec2 uv=d.xz/max(.035,h+.035)*vec2(2.1,3.2)+time*.006;
      float n=clouds(uv);
      float mask=smoothstep(.46-zone*.15,.69,n)*smoothstep(.02,.17,h);
      vec3 col=mix(vec3(1.15,1.09,.96),vec3(.35,.41,.46),smoothstep(.48,.8,n));
      col=mix(col,col*vec3(.56,.43,.38),zone);
      c=mix(c,col,mask*.87)+vec3(1.,.6,.24)*(.28*pow(s,7.)+.48*pow(s,60.)+3.5*pow(s,1400.));
      vec2 coord=vec2(atan(d.x,-d.z)*.15915494+.512,asin(h)*.31831+.5);
      vec3 hd=texture2D(atlas,coord).rgb;
      vec3 photo=mix(hd*vec3(.7,.89,1.06),hd*vec3(.92,.52,.32),zone);
      c=mix(c,photo,smoothstep(.0,.18,h)*(.83-.48*zone));
      c+=vec3(1.,.65,.32)*(smoothstep(.99955,.9997,s)*4.+.3*pow(s,23.));
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  }))
  dome.renderOrder=-1000;group.add(dome)
  return (t,camera)=>{
    dome.position.copy(camera.position)
    dome.material.uniforms.time.value=t
    key.target.position.set(Math.round(camera.position.x),0,Math.round(camera.position.z))
    key.position.copy(key.target.position).addScaledVector(sun,150)
  }
}
function waves(group,scene){
  const color=C(scene==='coast'?0x035668:0x0d5458)
  const water=new T.Mesh(new T.PlaneGeometry(2500,2500).rotateX(-Math.PI/2),new T.ShaderMaterial({
    uniforms:{clock:{value:0},base:{value:color},fogColor2:{value:group.fog.color}},
    vertexShader:`varying vec3 wp;void main(){wp=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform float clock;uniform vec3 base,fogColor2;varying vec3 wp;
    void main(){
      vec3 look=normalize(cameraPosition-wp);
      float t=clock;vec2 p=wp.xz;
      vec2 w=sin(p*vec2(2.,3.)+t*1.3+cos(p.yx*.81+t))*.08+cos(p*vec2(6.,8.)-t*2.+sin(p.yx*4.5+t))*.055;
      w+=cos(p*13.+t*3.+cos(p.yx*12.-t))*.037;
      vec3 norm=normalize(vec3(w.x,1.,w.y));
      vec3 refl=reflect(-look,norm);
      float f=pow(1.-max(dot(look,norm),0.),3.);
      vec3 col=mix(base* (.7+.18*sin(p.x*.27+p.y*.65)+.2*cos(p.y*.46)),vec3(.31,.57,.75),clamp(.045+f*.81+w.x,0.,1.));
      col+=vec3(1.,.8,.55)*pow(max(0.,dot(refl,normalize(vec3(.62,.46,-.84)))),185.)*3.1;
      gl_FragColor=vec4(mix(col,fogColor2,smoothstep(130.,750.,length(wp-cameraPosition))),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  }))
  group.add(water)
  return t=>water.material.uniforms.clock.value=t
}

function pineMap(){
  const rand=seed(2991),el=document.createElement('canvas')
  el.width=256;el.height=512
  const c=el.getContext('2d')
  c.fillStyle='#342c23';c.fillRect(125,12,7,500)
  // Fine clustered fronds and backlit tips on crossed planes.
  for(let j=0;j<173;j++){
    const f=rand()*.9,y=452-f*481
    const dir=rand()>.5?-1:1,w=dir*(.36+rand()*.64)*(115-f*106)
    const hue=75+rand()*50,l=12+rand()*13+10*f
    for(let k=0;k<32;k++){
      const a=k/32, xx=128+w*a,yy=y+Math.abs(w)*(.62*a-.34*a*a)
      const len=5+(1-f*.77)*(1-a*.74)*34*rand()
      c.fillStyle='hsl('+hue+' 31% '+(l+a*12)+'%)'
      c.beginPath();c.moveTo(xx-3,yy+4);c.lineTo(xx+dir*len*.82,yy-len*.47)
      c.lineTo(xx+dir*len,yy+len*(rand()+.15));c.fill()
    }
  }
  const tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace
  return tex
}
let foliage
function scatter(group,scene,height,solid,low,buildings){
  const ridge=scene==='ridge',zone=scene==='zone'
  const rand=seed(949), dummy=new T.Object3D()
  function many(geometry,material,count,place){
    const mesh=new T.InstancedMesh(geometry,material,count)
    let j=0
    for(let i=0;i<count;i++){
      const x=rand()*520-260,z=rand()*723-470,y=height(x,z)
      dummy.position.set(x,y,z)
      const col=place(x,y,z)
      if(!col)continue
      dummy.updateMatrix()
      mesh.setMatrixAt(j,dummy.matrix);mesh.setColorAt(j++,col)
    }
    mesh.count=j;mesh.receiveShadow=true;group.add(mesh)
    return mesh
  }
  if(ridge){
    const plane=new T.PlaneGeometry(.56,1).translate(0,.5,0)
    const geo=new T.BufferGeometry()
    const copy=plane.clone().rotateY(Math.PI/2)
    for(let key of ['position','normal','uv'])geo.setAttribute(key,new T.Float32BufferAttribute([...plane.attributes[key].array,...copy.attributes[key].array],plane.attributes[key].itemSize))
    geo.setIndex([...plane.index.array,...copy.index.array.map(i=>i+4)])
    const mat=new T.MeshLambertMaterial({map:foliage??=pineMap(),side:T.DoubleSide,alphaTest:.36})
    const trees=many(geo,mat,low?3000:6800,(x,y,z)=>{
      if(y<1||y>94||Math.abs(x)<47&&Math.abs(z+130)<215||noise(x*.028,z*.028)<.22)return
      if(buildings.some(o=>Math.abs(x-o.x)<o.rx+2&&Math.abs(z-o.z)<o.rz+2&&y<o.max&&y>=o.min-3))return
      const h=4+rand()*12
      dummy.scale.setScalar(h);dummy.rotation.set(0,rand()*6,0)
      dummy.position.y-=1.7
      if(Math.abs(x)<100)solid(x,z,.38,.38,y,y+h*.8)
      return C(0xafcbc9).multiplyScalar(.56+rand()*.8)
    })
    trees.castShadow=!low
  }
  const rocks=many(zone?new T.BoxGeometry():new T.DodecahedronGeometry(1,low?0:1),new T.MeshLambertMaterial({map:zone?textures.brown_mud_rocks_01:textures.aerial_rocks_02,flatShading:true}),low?1250:3350,(x,y,z)=>{
    const big=Math.abs(x)>64&&!zone, w=(.46+rand()*1.5)*(big?.76+rand()*2.55:zone?.8:.47)
    if(y<-1&&!big)return
    dummy.position.y-=w*.28
    dummy.rotation.set(rand(),rand()*3,rand())
    dummy.scale.set(w,w*(.32+rand()*.62),w*.96)
    return C(zone?0xf5e7de:0xf7f6fd).multiplyScalar(rand()*.85+1.28)
  })
  rocks.castShadow=!low
  if(zone)return
  const blade=new T.BufferGeometry()
  const points=[]
  for(let i=0;i<7;i++){
    const x=rand()-.5,z=rand()-.5
    points.push(x-.05,0,z,x+.05,0,z,x+rand()*.3,.4+rand()*.9,z+.14)
  }
  blade.setAttribute('position',new T.Float32BufferAttribute(points,3));blade.computeVertexNormals()
  const grass=new T.InstancedMesh(blade,new T.MeshBasicMaterial({side:T.DoubleSide}),low?6100:22500)
  let j=0
  for(let i=0;i<grass.count;i++){
    const x=rand()*146-73,z=rand()*450-344,y=height(x,z)
    if(y<.2)continue
    dummy.position.set(x,y-.12,z);dummy.rotation.set(0,rand()*6,0)
    dummy.scale.setScalar(.35+rand()*.45);dummy.updateMatrix()
    grass.setMatrixAt(j,dummy.matrix);grass.setColorAt(j++,C(0x85912d).multiplyScalar(.57+rand()*.7))
  }
  grass.count=j;grass.receiveShadow=true;group.add(grass)
}
function targets(group,gates,rescue,height){
  const all=[]
  const active=new T.MeshBasicMaterial({color:rescue?0x43ffce:0xff5006,toneMapped:false})
  const next=new T.MeshBasicMaterial({color:0x44e6f5})
  const idle=new T.MeshStandardMaterial({color:0x415050})
  const white=new T.MeshBasicMaterial({color:0xfffeda})
  const trim=new T.MeshStandardMaterial({color:0x1e262b,metalness:.45,roughness:.47})
  const hoop=new T.TorusGeometry(6.4,.225,10,88)
  const strip=new T.TorusGeometry(6.77,.045,6,88)
  const stripe=new T.TorusGeometry(6.4,.234,8,5,.133)
  const box=new T.BoxGeometry()
  const halo=new T.MeshBasicMaterial({transparent:true,opacity:.09,depthWrite:false,color:rescue?0x29ffba:0xff702b,side:T.DoubleSide})
  gates.forEach((g,i)=>{
    const root=new T.Group(), highlights=[]
    root.position.set(g.x,g.y,g.z);root.rotation.y=-g.yaw
    group.add(root)
    function mesh(geo,mat,x=0,y=0,z=0){
      const m=new T.Mesh(geo,mat)
      root.add(m);m.position.set(x,y,z);if(mat===active)highlights.push(m)
      return m
    }
    function block(mat,x,y,z,w,h,d){
      const m=mesh(box,mat,x,y,z)
      m.scale.set(w,h,d);m.castShadow=true;return m
    }
    let glow,parcel
    const bottom= Math.max(0,height(g.x,g.z))+.12-g.y
    if(rescue){
      parcel=new T.Group()
      root.add(parcel)
      function pack(mat,x,y,z,w,h,d){
        const m=new T.Mesh(box,mat)
        m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=true
        parcel.add(m)
      }
      pack(white,0,0,0,1.44,1.15,1.16)
      const strap=new T.MeshStandardMaterial({color:0xf66621})
      for(const x of [-.49,.49])pack(trim,x,0,0,.075,1.18,1.19)
      pack(strap,0,0,0,.19,.68,1.18)
      pack(strap,0,0,0,.7,.19,1.18)
      pack(strap,0,0,0,.18,1.185,.7)
      pack(strap,0,0,0,.7,1.185,.18)
      parcel.visible=false
      mesh(new T.CylinderGeometry(6.5,6.6,.44,40),trim,0,bottom,0)
      mesh(hoop,active,0,bottom+.22,0).rotation.x=Math.PI/2
      block(white,0,bottom+.245,0,2,.06,8);block(white,0,bottom+.245,0,8,.06,2)
      glow=mesh(new T.CylinderGeometry(6.45,6.45,11,48,1,true),halo,0,bottom+5.5,0)
      for(let j=0;j<6;j++)block(active,6.25*Math.sin(j*Math.PI/3),bottom+.75,6.25*Math.cos(j*Math.PI/3),.24,1.25,.24)
    }else{
      mesh(hoop,active);mesh(strip,active)
      for(let j=0;j<8;j++)mesh(stripe,white).rotation.z=j*Math.PI/4-.066
      glow=mesh(new T.TorusGeometry(6.4,.53,9,66),halo)
      for(const side of [-1,1]){
        block(trim,side*5.5,bottom/2-2,0,.21,Math.max(.2,-bottom-2),.21)
        block(active,side*5.5,bottom/2-2,0,.24,1,.24)
      }
      for(const a of [-1,1]){
        block(white,a*.46,7.66,0,1.32,.29,.19).rotation.z=a*.54
        block(active,a*.46,8.22,0,1.32,.29,.19).rotation.z=a*.54
      }
    }
    all.push({root,highlights,glow,parcel,bottom})
  })
  return (index,time,hold)=>{
    halo.opacity=.105+Math.sin(time*4)*.055
    all.forEach(({root,highlights,glow,parcel,bottom},i)=>{
      root.visible=i>=index||rescue
      if(parcel){
        const progress=i<index?1:i===index?hold:0
        parcel.visible=progress>0
        parcel.position.y=(bottom+.84)*progress*progress+1.8*(1-progress)
      }
      glow.visible=i===index
      for(const m of highlights)m.material=i===index?active:i===index+1?next:idle
    })
  }
}

export function createWorld(scene,gates,rescue,low){
  const group=new T.Scene()
  const height=(x,z)=>terrainHeight(scene,x,z)
  const solids=[]
  const solid=(x,z,rx,rz,min,max)=>solids.push({x,z,rx,rz,min,max})
  const updateSky=sky(group,scene,low)
  land(group,scene,height,low)
  const updateWater=scene==='zone'?null:waves(group,scene)
  const updateFeatures=addLandmarks({group,scene,height,solid,low})
  scatter(group,scene,height,solid,low,solids.slice())
  const updateGates=targets(group,gates,rescue,height)
  return {
    group,height,
    crash(x,y,z){
      return y<Math.max(0,height(x,z))+.29 || solids.some(o=>Math.abs(x-o.x)<o.rx+.18&&Math.abs(z-o.z)<o.rz+.18&&y>o.min-.18&&y<o.max+.18)
    },
    update(dt,time,camera,index,hold){
      updateSky(time,camera);updateWater?.(time)
      updateFeatures(dt,time,camera);updateGates(index,time,hold)
    },
    dispose(){
      const materials=new Set(),geos=new Set(),privateTextures=new Set()
      group.traverse(o=>{
        if(o.isLight)o.shadow?.dispose()
        if(o.isInstancedMesh)o.dispose()
        if(o.geometry)geos.add(o.geometry)
        if(o.material)materials.add(o.material)
      })
      for(const m of materials){if(m.map&&m.map!==foliage&&!Object.values(textures).includes(m.map))privateTextures.add(m.map);m.dispose()}
      geos.forEach(g=>g.dispose());privateTextures.forEach(t=>t.dispose())
    }
  }
}
