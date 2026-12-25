import * as T from 'three'
import {airportPaint} from './airport-paint.js'
import {swellGLSL,waterShader,bottomPattern} from './ocean-waves.js'
import {coastZ, coastDistance, mapRandom, BASE_X, BASE_Z, HALF_W, HALF_H} from './maps.js'
import {images} from './terrain-textures.js'
import {addRelief,coastlineTexture,islandShore} from './island-surface.js'

// Include the grass patch at the playable boundary. Keep the mask below
// 2048 texels per axis even on the larger map. Close-up soil, gravel, sand
// and their normals stay in world units and do not lose resolution.
const spanX=2*(HALF_W+64),spanZ=2*(HALF_H+48)
const maskUV=new T.Vector2(1/spanX,1/spanZ)
const horizon=2*Math.max(spanX,spanZ)
const clamp = x=>Math.max(0,Math.min(1,x))
const smooth = x=>x*x*(3-2*x)

// The same scans are shared by every level. Data URLs keep the standalone
// HTML playable without an HTTP origin, a service worker or network access.
const surfaces={}
export function scan(name) {
  if(surfaces[name])return surfaces[name]
  const normal=name.endsWith('N')
  const fallback=new Uint8Array(normal?[127,127,255,255]:[127,127,127,255])
  const tex=new T.DataTexture(fallback,1,1)
  tex.colorSpace=normal?T.NoColorSpace:T.SRGBColorSpace
  tex.needsUpdate=true
  const uniform={value:tex}
  surfaces[name]=uniform
  if(typeof document!=='undefined')new T.TextureLoader().load(images[name],loaded=>{
    loaded.wrapS=loaded.wrapT=T.RepeatWrapping
    loaded.anisotropy=normal?2:4
    loaded.colorSpace=tex.colorSpace
    uniform.value=loaded
    tex.dispose()
  })
  return uniform
}

// One world-space mask for the roads, contact shadows and broken soil.
// Distances are only rasterized inside the bounds of each feature.
function masks(map,contacts,local=false) {
  // The camera-local mask is recycled when crossing a 96-unit cell.
  // The large atlas captures land use and the visual edges of reefs.
  const W=local?512:2048,H=local?512:1536
  const scale=local?2:W/spanX
  let ox=0,oz=0
  const data = new Uint8Array(W*H*4)
  function stamp(x,z,rx,rz,channel,value,shape=2) {
    x=(x-ox)*scale+W/2; z=(z-oz)*scale+H/2
    rx*=scale; rz*=scale
    const x0=Math.max(0,Math.floor(x-rx)), x1=Math.min(W-1,Math.ceil(x+rx))
    const z0=Math.max(0,Math.floor(z-rz)), z1=Math.min(H-1,Math.ceil(z+rz))
    for(let j=z0;j<=z1;j++) {
      const dy=((j-z)/rz)**2
      let k=(j*W+x0)*4+channel
      for(let i=x0;i<=x1;i++, k+=4) {
        const d=((i-x)/rx)**2+dy
        if(d>=1) continue
        const f=shape===0 ? Math.min(1,2.6-2.6*d) : shape===1 ? 1-d : (1-d)**2
        data[k]=Math.max(data[k], Math.min(255,value*f))
      }
    }
  }
  const tex = new T.DataTexture(data,W,H)
  tex.magFilter=T.LinearFilter
  tex.minFilter=local?T.LinearFilter:T.LinearMipMapLinearFilter
  tex.generateMipmaps=!local
  tex.needsUpdate=true
  function render(x0,z0){
    ox=x0;oz=z0
    data.fill(0)
    for(const {w,path} of map.roads) {
      for(let a=1;a<path.length;a++) {
        const x=path[a-1][0]-ox,z=path[a-1][1]-oz,x1=path[a][0]-ox,z1=path[a][1]-oz
        const dx=x1-x,dz=z1-z
        const r=local?w*1.12:w*1.12+5.5
        const nx=Math.max(0,Math.floor((Math.min(x,x1)-r)*scale+W/2))
        const mx=Math.min(W-1,Math.ceil((Math.max(x,x1)+r)*scale+W/2))
        const nz=Math.max(0,Math.floor((Math.min(z,z1)-r)*scale+H/2))
        const mz=Math.min(H-1,Math.ceil((Math.max(z,z1)+r)*scale+H/2))
        if(nx>mx||nz>mz)continue
        for(let j=nz; j<=mz; j++) {
          const pz=(j-H/2)/scale-z
          let k=(j*W+nx)*4
          for(let i=nx;i<=mx;i++,k+=4){
            const px=(i-W/2)/scale-x, t=clamp((px*dx+pz*dz)/(dx*dx+dz*dz))
            const d=Math.sqrt((px-dx*t)**2+(pz-dz*t)**2)/r
            data[k]=Math.max(data[k],204*smooth(clamp(1-d))*(.93+.07*Math.cos(12*d)))
            if(local && w>=3.6 && d<.4){
              const track=clamp(1-Math.abs(1.12-r*d)*2.87)
              data[k+3]=Math.max(data[k+3],219*track)
            }
          }
        }
      }
    }
    for(const s of [-1,1]){
      const base=map.scenario?.bases[s===1?0:1]||{x:-BASE_X*s,z:BASE_Z*s}
      stamp(base.x,base.z,160,138,0,125)
      stamp(base.x,base.z,99,78,0,226)
      for(const [x,z,w] of [[-48,18,5.5],[-50,7,5.2],[-43,2,4.4],[-34,2,4.8],
        [-30,6,4.8],[-24,9,5.9],[-25,18,3.2],[-46,25,3.5],[-56,3,3.7],[-22,1,3.6]])
        stamp(base.x+(x+39)*5.25*s,base.z+(z-12)*5.25*s,5.1*w,4.7*w,0,215)
    }
    if(!local)for(const [x,z,r,strength] of contacts) {
      stamp(x,z,r,r,1,255*strength)
    }
    if(!local)for(const o of map.obstacles) {
      if(o.soft)stamp(o.x,o.z,o.r*1.28,o.r*1.28,1,156,0)
      if(o.islet || o.shelf)stamp(o.x,o.z,o.r*1.5,o.r*1.5,3,255,1)
    }
    tex.needsUpdate=true
  }
  if(!local)render(0,0)
  return {tex,render}
}

// Small periodic noise atlas. Different channels carry different spatial frequencies.
function grainTexture() {
  const n=256, data=new Uint8Array(n*n*4), rand=mapRandom(766424)
  for(let ch=0;ch<4;ch++) {
    const size=n>>(ch*2), m=size-1
    const v=Float32Array.from({length:size*size},rand)
    for(let y=0;y<n;y++){
      const fy=y*size/n, j=fy|0, t=smooth(fy-j), j0=j*size, j1=((j+1)&m)*size
      for(let x=0;x<n;x++){
        const fx=x*size/n, i=fx|0, s=smooth(fx-i), a=(i+1)&m
        data[(y*n+x)*4+ch]=255*((v[j0+i]*(1-s)+v[j0+a]*s)*(1-t)+(v[j1+i]*(1-s)+v[j1+a]*s)*t)
      }
    }
  }
  const tex=new T.DataTexture(data,n,n)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.magFilter=T.LinearFilter
  tex.minFilter=T.LinearMipMapLinearFilter
  tex.generateMipmaps=true
  tex.needsUpdate=true
  return tex
}

const baseShader = /* glsl */ `
  vec2 p = mapPos.xy;
  #ifdef ISLAND_TERRAIN
    float coast=shoreAt(p);
    if(coast>.085)discard;
  #else
    float coast=mapPos.z;
  #endif
  vec4 g = texture2D(grain, p*.0157);
  vec4 f = texture2D(grain, (p+g.gb*.07)*.099);
  vec4 micro = texture2D(grain, p*.42);
  vec2 warp = (g.gb-.5)*1.8 + (f.gb-.5)*.59 + (g.ra-.5)*.27;
  vec2 uvGround = p*maskUV+.5;
  vec3 region = texture2D(pattern,uvGround+warp*maskUV).rgb;
  vec4 detail = texture2D(pattern,uvGround+(f.gb-.5)*maskUV*.148);
  vec2 localUV=(p-patchCenter)/256.;
  float focus=(1.-smoothstep(.36,.486,max(abs(localUV.x),abs(localUV.y))))*patchOn;
  vec2 roadMask=texture2D(trails,localUV+.5+warp*.001).ra;
  region.r=mix(region.r,roadMask.r,focus);
  detail.a=roadMask.g*focus;
  float road = smoothstep(.035,.77,region.r*1.11+(.5-g.b)*.31+(.5-f.g)*.16);
  float dirt = smoothstep(.68,1.,g.g*.28 + g.b*.27 + g.a*.24 + f.b*.21);
  vec4 district=texture2D(grain,p*.00024);
  float moss = smoothstep(.11,.91,.19*g.a+.13*g.b+.14*f.a+.1*f.g+.26*district.b+.18*district.g);
  vec3 turf = mix(lowTint,highTint,moss);
  vec3 path = mix(pathA,pathB, g.b*.48+f.a*.31+g.g*.21);
  vec3 base = mix(turf,path,min(.97,road*.91+dirt*.64));
  #ifdef ISLAND_TERRAIN
    // The relief is in metres of game terrain, independent of camera zoom.
    float altitude=mapPos.z;
    float slope=1.-abs(dot(normalize(vNormal),viewMatrix[1].xyz));
    vec4 reliefNoise=texture2D(grain,p*.00065);
    base*=.90+.25*reliefNoise.b;
    vec3 shadedForest=base*mix(vec3(.56,.82,.74),vec3(.91,.82,.70),arid);
    float canopy=smoothstep(4.,52.,altitude+district.b*14.)*(1.-road);
    base=mix(base,shadedForest,canopy);
    vec3 stone=texture2D(strata,p*.052+altitude*vec2(.019,.027)).rgb;
    float steep=smoothstep(.012,.107,slope+.042*(g.a-.48));
    vec3 rock=mix(vec3(.124,.109,.078),vec3(.236,.123,.056),arid);
    base=mix(base,rock+stone*vec3(.54,.71,.85),steep);
    vec3 axis=normalize(vNormal)*mat3(viewMatrix);
    base*=1.+dot(axis.xz,vec2(-.64,.58))*.65;
    float wind=dot(p,vec2(.19,.072))+reliefNoise.g*6.+g.g*.6;
    float rippled=sin(wind+sin(wind*.64+reliefNoise.a*2.));
    base*=1.+arid*(1.-road)*rippled*.079;
  #endif
  float beach = smoothstep(-4.8*beachWidth,-1.6*beachWidth,coast + (g.b-.5)*2.2 + (f.g-.5)*.5);
  base = mix(base,mix(shaleA,shaleB,f.a),beach);
  #ifdef ISLAND_TERRAIN
    // The damp band retreats a little behind the broken surf.
    float swash=coast+g.b*1.36+f.g*.46+.38*sin(time*.73+g.a*5.3);
    float wet=smoothstep(-3.75,.43,swash);
    base*=mix(vec3(1.),vec3(.57,.62,.77),wet);
    vec3 groundDetail=texture2D(sandy,p*.019+(g.gb-.5)*.046).rgb;
    base*=clamp(.80+.52*groundDetail,.77,1.25);
  #else
    base *= 1. - smoothstep(-.94,.2, coast + f.g*.28)*.21;
  #endif
  float pebbles = smoothstep(.45,.73,detail.b+(f.r-.5)*.44+(f.g-.5)*.34);
  base = mix(base, mix(pathB,shaleA,.3), pebbles*.33);
  float flecks = smoothstep(.74,.88, f.r*.35 + f.g*.36 + g.r*.29);
  float texel = (g.r-.5)*.055 + (g.b-.5)*.12 + (f.r-.5)*.12 + (f.g-.5)*.08 +
    (f.b-.5)*.095 + (micro.g-.5)*.06 + (micro.r-.5)*.12 + flecks*.17;
  float cover = texture2D(grain,p*.006 + vec2(.00084,-.00063)*time).a;
  base *= .84+texel+.078*smoothstep(.08,.74,cover)+.24*district.a;
  base *= vec3(1.) - detail.g * vec3(.72,.71,.63);
  float nearDetail = isOrthographic ? .22 : 1.-smoothstep(5.,39.,length(vViewPosition));
  float compact = smoothstep(.19,.88,road+dirt*.82 + .13*detail.a);
  #ifdef ISLAND_TERRAIN
    float soil=dirtBank*smoothstep(.22,.75,dirtBank+.34*g.g);
    base=mix(base,mix(vec3(.136,.087,.048),vec3(.35,.21,.105),f.r)*(.76+.34*g.a),soil);
    compact=max(compact,soil);
  #endif
  float sand = max(arid, beach);
  vec2 world = vec2(p.x,-p.y);
  vec2 fineUV=world*.265 + .052*(g.bg-.5);
  vec2 pathUV=mat2(.93,.366,-.366,.93)*world*.333 + .045*(f.ba-.5);
  vec3 turfScan=texture2D(flax,fineUV).rgb/vec3(.314,.242,.131);
  vec3 roadScan=texture2D(grit,pathUV).rgb/vec3(.266,.215,.132);
  vec3 sandScan=texture2D(sandy,fineUV).rgb/vec3(.422,.376,.316);
  vec3 surface=mix(mix(turfScan,roadScan,compact),mix(sandScan,roadScan,compact*.37),sand);
  vec2 turfBump=texture2D(flaxN,fineUV).rg;
  vec2 roadBump=texture2D(gritN,pathUV).rg;
  vec2 duneBump=texture2D(sandyN,fineUV).rg;
  vec2 bump=mix(mix(turfBump,roadBump,compact),mix(duneBump,roadBump,compact*.37),sand)*2.-1.;
  // Suppress the appearance of repeating stones in the command camera.
  float rut=detail.a*compact*(1.-beach)*(.24+f.g*.75);
  base *= 1.-rut*(.23+.13*nearDetail);
  base *= mix(vec3(1.),clamp(surface,vec3(.11),vec3(2.76)),.18+.63*nearDetail);
  vec3 reliefNormal = vec3(bump.x,0.,-bump.y)*(.46+.73*nearDetail);
  #ifdef AIRFIELD
    vec4 paint=airportPaint(p);
    base=mix(base,paint.rgb*(.95+.21*texel+.045*g.b),paint.a);
    reliefNormal*=1.-.94*paint.a;
  #endif
  diffuseColor.rgb = mix(base,vec3(.02,.108,.106),smoothstep(.15,3.7,coast));
`
// Ocean samples on a view-relative grid. The center resolves individual
// waves, the outer rings keep a continuous surface all the way to the horizon.
function oceanGrid(){
  const n=288
  const g=new T.PlaneGeometry(2,2,n,n).rotateX(-Math.PI/2)
  const p=g.attributes.position
  const stretch=u=>u*(n*.94+Math.pow(u,12)*horizon)
  for(let i=0;i<p.count;i++)p.setXYZ(i,stretch(p.getX(i)),-.15,stretch(p.getZ(i)))
  return g
}
// Wave heights and shoreline clipping are independent of the camera. The
// single-channel profile uses 16-bit fixed point for filtering on mobile.
function shoreline(map){
  const size=4096,range=HALF_W+512
  const data=new Uint8Array(size*2)
  for(let i=0;i<size;i++){
    const x=((i+.5)/size*2-1)*range
    const h=Math.round((coastZ(map,x)+1536)*16)
    data[i*2]=h>>8;data[i*2+1]=h&255
  }
  const tex=new T.DataTexture(data,size,1,T.RGFormat)
  tex.magFilter=tex.minFilter=T.LinearFilter
  tex.needsUpdate=true
  return tex
}
const shoreFn=`
  uniform sampler2D coastProfile;
  float shoreAt(vec2 p){
    vec2 pair=texture2D(coastProfile,vec2(p.x/${(2*(HALF_W+512)).toFixed(1)}+.5,.5)).rg;
    return p.y-(dot(pair,vec2(4080.,15.9375))-1536.);
  }
`
// Very long triangles at grazing angles also destabilize the depth of
// parked aircraft and hangar foundations. Keep the local spans short, then
// extend the same continuous grid out to the horizon.
function airportGround(){
  const edge=[2048,4096,8192,horizon]
  const axis=n=>[...edge.map(d=>-d).reverse(),...Array.from({length:n*2+1},(_,i)=>(i-n)*64),...edge]
  const x=axis(24),z=axis(16)
  const grid=new T.PlaneGeometry(2,2,x.length-1,z.length-1).rotateX(-Math.PI/2)
  const {position,uv}=grid.attributes
  for(let i=0;i<position.count;i++){
    position.setXYZ(i,x[i%x.length],0,z[Math.floor(i/x.length)])
    uv.setY(i,-horizon)
  }
  return grid
}
function coastGeometry(map,sea,bottom){
  if(sea)return oceanGrid()
  if(map.geo&&bottom)return new T.PlaneGeometry(1536,1536,256,256).rotateX(-Math.PI/2)
  const wet=Number.isFinite(coastZ(map,0))
  const xMax=HALF_W+512,steps=wet?4096:2
  const levels=bottom?[[4,-40],[horizon,-40]]:
    [[-horizon,0],[-1.8,0],[-.44,-.04],[1,-.53],[23,-16],[52,-42]]
  const pos=[],uv=[],indices=[]
  for(let i=-1;i<=steps;i++){
    const x=i<0?-horizon:i===steps?horizon:((i+.5)/steps*2-1)*xMax
    const z0=wet?coastZ(map,Math.max(-xMax,Math.min(xMax,x))):horizon*.9
    for(let j=0;j<levels.length;j++){
      const [dz,h]=levels[j],z=Math.abs(dz)===horizon?dz:z0+dz
      pos.push(x,h,z)
      uv.push(0,z-z0)
      if(i>=0&&j>0){
        const a=(i+1)*levels.length+j,b=a-levels.length
        indices.push(b-1,b,a-1,b,a,a-1)
      }
    }
  }
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geom.setIndex(indices)
  geom.computeVertexNormals()
  return geom
}

export function addSurface(root,map,contacts,clock) {
  // Let the browser decode compressed images while CPU-side terrain builds.
  const scans=['flax','flaxN','grit','gritN','sandy','sandyN']
  for(const name of [...scans,'cliff','cliffN'])scan(name)
  const grain=grainTexture(),pattern=masks(map,contacts).tex
  const local=masks(map,null,true),center=new T.Vector2(1e5,1e5)
  const islands=!!map.geo
  const profile=islands?coastlineTexture(map.geo):Number.isFinite(coastZ(map,0))?shoreline(map):null
  const patchOn={value:0}
  let water,bed
  const desert=map.id===2||!!map.geo?.desert, dusk=map.id===3, strait=map.id===4||map.id===7, convoy=map.id===6
  const colors={
    lowTint:desert?0xc58b4b:dusk?0x536744:0x4d733c,
    highTint:desert?0xedc372:dusk?0x86914f:0x8d974b,
    pathA:desert?0xb57b44:convoy?0x9e8361:0x8f7354,
    pathB:desert?0xebba71:convoy?0xc9ad80:0xbfa376,
    shaleA:0xc59d63,shaleB:0xf0ce8d,
    seaA:strait?0x3d7976:convoy?0x557b84:0x549c9b,seaB:strait?0x244a59:convoy?0x345469:0x295267
  }
  if(islands)Object.assign(colors,desert?{
    lowTint:0xb98555,highTint:0xeac48a,pathA:0x976744,pathB:0xb49365,
    shaleA:0xd6b480,shaleB:0xffe9ba,
    seaA:0x53baa8,seaB:0x1e5362
  }:{
    lowTint:0x426e39,highTint:0x8da552,shaleA:0xc7a874,shaleB:0xffe8b5,
    seaA:0x53d4bb,seaB:0x194762
  })
  for(const layer of ['land','sea','bottom']){
    const sea=layer==='sea',bottom=layer==='bottom'
    if(sea&&!profile)break
    const mat = new T.MeshLambertMaterial()
    if(sea){
      mat.side=T.DoubleSide
      mat.transparent=true
      mat.forceSinglePass=true
    }
    const airfield=map.id===22&&!sea&&!bottom
    mat.customProgramCacheKey=()=>layer+(islands?'Survey-earthworks':airfield?'Airfield':'V4')
    if(airfield)mat.defines={AIRFIELD:1}
    if(islands)mat.defines={ISLAND_TERRAIN:1}
    if(islands&&bottom)mat.side=T.DoubleSide
    mat.onBeforeCompile = shader=>{
      const uniforms=shader.uniforms
      uniforms.time=clock
      uniforms.maskUV={value:maskUV}
      uniforms.trails={value:local.tex}
      uniforms.patchCenter={value:center}
      uniforms.patchOn=patchOn
      uniforms.coastProfile={value:profile}
      uniforms.beachWidth={value:islands?6.5:strait?5.6:convoy?4.2:3.7}
      uniforms.grain={value:grain}
      uniforms.pattern={value:pattern}
      uniforms.arid={value:desert?1:0}
      if(islands&&!sea&&!bottom)uniforms.strata=scan('cliff')
      if(!sea)for(const key of scans)uniforms[key]=scan(key)
      for(const [name,v] of Object.entries(colors)) uniforms[name]={value:new T.Color(v)}
      const excavation=islands&&!sea&&!bottom
      shader.vertexShader=(excavation?'attribute float earth; varying float dirtBank;\n':'')+'uniform float time; varying vec3 mapPos;\n'+(sea?swellGLSL+(islands?islandShore:shoreFn):islands&&bottom?islandShore:'')+shader.vertexShader.replace(
        '#include <begin_vertex>', '#include <begin_vertex>\n'+(sea?`
           vec2 xz=(modelMatrix*vec4(position,1.)).xz;
           mapPos=vec3(xz,shoreAt(xz));
           #ifdef ISLAND_TERRAIN
             transformed.y+=.150*(1.-smoothstep(3.,8.,mapPos.z));
             float amplitude=smoothstep(4.,17.,mapPos.z);
           #else
             float amplitude=smoothstep(0.,14.,mapPos.z);
           #endif
           transformed.y+=swell(xz,time).x*amplitude*(1.-smoothstep(160.,400.,length(position.xz)));
        `:islands&&bottom?`
           vec2 xz=(modelMatrix*vec4(position,1.)).xz;
           transformed.y=-.055-39.945*smoothstep(1.,49.,shoreAt(xz));
           mapPos=vec3(xz,transformed.y);
        `:islands?'dirtBank=earth; mapPos=vec3(position.xz,position.y);':'mapPos=vec3(position.xz,uv.y);'))
      shader.fragmentShader = [
        excavation?'varying float dirtBank;':'',airfield?airportPaint:'',
        'uniform float time,beachWidth,arid;uniform vec2 maskUV,patchCenter;uniform float patchOn;uniform sampler2D trails;',
        'uniform sampler2D grain,pattern,flax,flaxN,grit,gritN,sandy,sandyN;',
        'uniform vec3 '+Object.keys(colors).join(',')+';',
        'varying vec3 mapPos;',sea?swellGLSL+(islands?islandShore:shoreFn):
          islands&&!bottom?'uniform sampler2D strata;'+islandShore:'',
        shader.fragmentShader.replace('#include <map_fragment>',sea?waterShader:bottom?bottomPattern:baseShader)
          .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>'+(sea?'\n totalEmissiveRadiance+=glare;':''))
          .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normal+mat3(viewMatrix)*reliefNormal);')
      ].join('\n')
    }
    if(!sea&&!bottom)mat.addEventListener('dispose',()=>{grain.dispose();pattern.dispose();local.tex.dispose();profile?.dispose()})
    if(islands&&!sea&&!bottom){
      addRelief(root,map.geo,mat)
      continue
    }
    const mesh=new T.Mesh(airfield?airportGround():coastGeometry(map,sea,bottom),mat)
    mesh.receiveShadow=!bottom
    if(sea){
      water=mesh
      mesh.frustumCulled=false
      mesh.renderOrder=-8
    }
    if(bottom)bed=mesh
    mesh.name=sea?'Tidal shelf':bottom?'Seabed':'Ground'
    root.add(mesh)
  }
  const pathAt=(x,z)=>{
    const i=Math.floor((x-center.x)*2+256),j=Math.floor((z-center.y)*2+256)
    return i<0||j<0||i>=512||j>=512 ? 0 : local.tex.image.data[(i+j*512)*4]/255
  }
  pathAt.update=cam=>{
    if(!cam)return
    const fp=!!cam.isPerspectiveCamera
    const axis=cam.matrixWorld.elements
    const t=fp?0:cam.position.y/Math.max(.001,axis[9])
    const x=cam.position.x-(islands?t*axis[8]:0),z=cam.position.z-t*axis[10]
    const beach=islands?coastDistance(map,x,z):z-coastZ(map,x)
    if(water){
      const view=fp?0:Math.abs(cam.right-cam.left)
      water.position.set(Math.round(x/2)*2,0,Math.round(z/2)*2)
      if(islands){
        const radius=fp?0:.5*Math.hypot(view,(cam.top-cam.bottom)/axis[9])
        water.visible=fp||beach>-radius*1.3-32
        bed.position.set(Math.round(x/6)*6,0,Math.round(z/6)*6)
      }else water.visible=fp||beach>-view*4
      bed.visible=fp&&cam.position.y<0
    }
    patchOn.value=(fp?cam.position.y<150:cam.right-cam.left<430)&&beach<230?1:0
    if(!patchOn.value)return
    const cx=Math.round(x/96)*96,cz=Math.round(z/96)*96
    if(cx!==center.x||cz!==center.y){
      center.set(cx,cz)
      local.render(cx,cz)
    }
  }
  return pathAt
}
