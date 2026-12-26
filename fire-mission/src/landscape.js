import {mediaRoot} from './media.js'
import * as THREE from 'three'

// Local coordinates in metres, east = +X and north = -Z.
const { sin, cos, abs, sqrt, floor, max, min, PI } = Math
const sat = x => max(0, min(1, x))
const ease = t => t*t*(3-2*t)
const ramp = (a, b, x) => ease(sat((x-a)/(b-a)))
const mix = (a, b, f) => a + f * (b-a)
function hash(x, z) {
  let i = Math.imul(x, 71367907) ^ Math.imul(z, 48033429)
  i = Math.imul(i ^ i >>> 16, 0x45d9f3b)
  return ((i ^ i >>> 16) >>> 0) / 4294967296
}
function noise(x,z) {
  const i = floor(x), j = floor(z), t = ease(x-i)
  return mix(mix(hash(i,j),hash(i+1,j),t), mix(hash(i,j+1),hash(i+1,j+1),t), ease(z-j))
}

const mainRoad = [[-500,72],[-107,19],[-70,9],[-32,-7],[0,-13],[12,-18],[40,-36],[96,-50],[480,-225]]
const sideRoad = [[-62,-410],[-12,-77],[0,-51],[5,-27],[12,-18],[5,0],[-6,19],[-10,36],[-5,52],[0,73],[2,93],[132,440]]
const ditches = [
  [[-69,-19],[-57,-23],[-47,-21],[-44,-24],[-37,-24],[-34,-27],[-18,-29]],
  [[-43,15],[-36,10],[-33,12],[-24,8],[-22,10],[-17,8],[-14,4],[-4,3]],
  [[4,16],[9,14],[13,16],[17,12],[28,12],[30,15],[36,12],[44,11]],
  [[-45,48],[-39,45],[-29,44],[-27,42],[-21,44],[-17,43]],
  [[19,-50],[26,-51],[29,-54],[35,-53],[39,-56],[46,-57]]
]
function distance(x,z,path,signed=false) {
  let best=1e7, side=1
  for(let i=1;i<path.length;i++){
    const a=path[i-1], b=path[i], u=b[0]-a[0], v=b[1]-a[1]
    const dx=x-a[0], dz=z-a[1], t=sat((dx*u+dz*v)/(u*u+v*v))
    const d=(dx-t*u)**2+(dz-t*v)**2
    if(d<best){best=d;side=dz*u<dx*v?-1:1}
  }
  return (signed ? side : 1)*sqrt(best)
}

export function buildLandscape(scene, biome='green') {
  const chosin = biome==='chosin', snow = biome==='winter'||chosin, dry = biome==='desert'
  // A flooded valley frozen into an inlet. Negative distance is open ice.
  function shore(x,z){
    if(!chosin) return 1e3
    const bay=Math.hypot((x+66)*.55,z+61)-29
    const arm=Math.hypot(x+53,(z+95)*.54)-24
    return min(bay,arm)+sin(x*.19+z*.052)*2+(noise(x*.087,z*.084)-.5)*5
  }
  let seed=12731
  const rand=()=> (seed=Math.imul(seed,16807)>>>0)/4294967296
  const pick=a=>a[floor(rand()*a.length)]
  const rr=(lo,hi)=>mix(lo,hi,rand())
  const root=new THREE.Group()
  root.name='Landscape'
  scene.add(root)
  const textures=[], loader=new THREE.TextureLoader()
  function tile(name){
    const map=loader.load(mediaRoot+'terrain/'+name+'.jpg')
    map.wrapS=map.wrapT=THREE.RepeatWrapping
    map.anisotropy=4
    map.colorSpace=THREE.SRGBColorSpace
    textures.push(map)
    return map
  }
  const floorMap=tile('forrest_ground_01'), soil=tile('gravelly_sand'), moss=tile('aerial_grass_rock')
  const groundMat=new THREE.MeshLambertMaterial({map:soil,vertexColors:true})
  groundMat.onBeforeCompile = shader => {
    shader.uniforms.floorMap={value:floorMap}
    shader.uniforms.mossMap={value:moss}
    shader.uniforms.climate={value:chosin?3:snow?1:dry?2:0}
    const varying='varying vec4 vLand; varying vec2 vXZ; varying vec2 vFrost;\n'
    shader.vertexShader=varying+'attribute vec4 land;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nvLand=land; vXZ=position.xz; vFrost=uv;')
    shader.fragmentShader=varying+'uniform sampler2D floorMap, mossMap; uniform int climate;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      vec3 dirt=texture2D(map,vXZ*.224).rgb;
      vec3 low=texture2D(mossMap,vXZ*.0238).rgb;
      vec3 fleck=texture2D(floorMap,vXZ*vec2(.156,.156)).rgb;
      float lumps=low.g*2.8+fleck.g*.65-.47;
      float grain=dirt.r*2.08+fleck.g*1.36+.312;
      float scatter=texture2D(mossMap,vXZ*.104).g;
      float pitted=texture2D(map,vXZ*.84).g;
      float apron=length(vXZ-vec2(0,73));
      float nearPad=1.-smoothstep(5.,17.,apron);
      float abrasion=smoothstep(.18,.35,scatter+.4*fleck.g);
      grain*=.843+scatter*.65+pitted*.82;
      vec2 paths=abs(vLand.xy + vec2(lumps*.51,.11-lumps*.3));
      float rd=min(paths.x,paths.y*1.18);
      float rut=1.-smoothstep(.07,.29,abs(rd-1.02));
      float tire=1.-smoothstep(.01,.048,abs(abs(rd-1.02)-.19));
      float tread=max(0.,sin(vXZ.y*38.+vXZ.x*4.+rd*17.))*.161*nearPad;
      float ditch=1.-smoothstep(.16,.6,abs(rd-2.82));
      float road=1.-smoothstep(1.9,3.9,rd+lumps*2.);
      float pad=1.-smoothstep(1.84,6.7,apron+lumps*6.);
      float worn=max(max(road,pad),clamp(vLand.z+lumps*.56,0.,1.));
      vec3 field=mix(vec3(.058,.079,.028),vec3(.178,.147,.061),vLand.w);
      vec3 clay=vec3(.154,.124,.093);
      float rows=sin(vXZ.x*5.1 + vXZ.y*1.36 + low.g*.75)*(1.-smoothstep(71.,117.,length(vXZ)));
      field*=1.+min(1.,vLand.w*2.)*rows*.14;
      if(climate==1 || climate==3){
        field=mix(vec3(.53,.59,.627),vec3(.383,.382,.352),vLand.w);
        clay=vec3(.318,.303,.29);
      }else if(climate==2){
        field=mix(vec3(.32,.224,.14),vec3(.453,.332,.201),vLand.w);
        clay=vec3(.265,.18,.118);
      }
      vec3 grass=field*(grain+lumps*.84)*mix(1.,(fleck.r+fleck.g)*1.97,.46);
      vec3 rock=clay*(dirt*.65+vec3(.92,1.,1.07)) * (grain+.46*(dirt.r-.19));
      vec3 surface=mix(grass,rock,worn);
      surface*=1.-road*(rut*(.36+tread)+tire*.24)-ditch*.28;
      surface*=mix(1.,.45+2.7*pitted+.29*abrasion+.54*scatter,nearPad);
      surface*=mix(1.,.6+scatter*1.64,1.-smoothstep(.38,.8, vLand.z));
      if(climate==3){
        // Striated rock faces, brighter wind-packed snow on exposed slopes.
        float slope=length(vec2(dFdx(vFrost.y),dFdy(vFrost.y))) /
          max(.0001,length(dFdx(vXZ))+length(dFdy(vXZ)));
        float ridge=smoothstep(.6,6.5,vFrost.y);
        float slab=smoothstep(.11,.58,slope+low.g*.66+fleck.r*.35);
        vec3 granite=mix(vec3(.64,.74,.84),vec3(.098,.128,.157),slab);
        surface=mix(surface,granite*(grain*.68+.31),ridge);
        float frost=smoothstep(.08,.32,texture2D(mossMap,vXZ*vec2(.021,.083)).r);
        vec3 ice=mix(vec3(.023,.088,.139),vec3(.219,.359,.462),frost*.64+scatter*.61);
        ice+=vec3(.38,.43,.44)*smoothstep(.17,.62,.54-vFrost.x+.38*fleck.g);
        surface=mix(surface,ice,smoothstep(.03,.68,vFrost.x+lumps*.07));
      }
      diffuseColor.rgb*=max(vec3(.002),surface);
    `)
  }
  // A single indexed height field with extra samples in the playable rectangle.
  const step=.94, mid=140, size=mid*2+1, total=size*size
  const positions=new Float32Array(total*3), color=new Float32Array(total*3)
  const land=new Float32Array(total*4), uv=new Float32Array(total*2), indices=new Uint32Array((size-1)**2*6)
  const world=i=> (i-mid)*step + Math.sign(i-mid)*max(0,abs(i-mid)-112)**2*.395
  let cursor=0
  for(let j=0;j<size;j++) for(let i=0;i<size;i++){
    const k=j*size+i, x=world(i), z=world(j)
    const radius=sqrt(x*x+z*z), far=ramp(85,205,radius), pad=ramp(13,38,Math.hypot(x,z-73))
    const m=distance(x,z,mainRoad,true), s=distance(x,z,sideRoad,true), road=min(abs(m),abs(s))
    const n=noise(x*.039,z*.039), n2=noise(x*.145,z*.145), grit=noise(x*.53,z*.53)
    const stripes=noise(floor((x+z*.26)/27),floor((z-x*.26+13)/45))
    const field=ramp(.04,.47,stripes-.06)*ramp(2,10,road)
    const treeSoil=noise(x*.087-11,z*.087+9)
    const value=.49+n*.58+n2*.29+grit*.22
    const hills=far*(1 + noise(x*.011,z*.011)*13 + n*4 + n2*1.4)
    let trench=99
    if(!far)for(const path of ditches) trench=min(trench,distance(x,z,path))
    const lip=ramp(2.4,1.25,trench), cut=ramp(1.36,.4,trench)
    const verge=(1-ramp(.2,.85,abs(road-3.45)))*.15
    let h=pad*((noise(x*.017+3,z*.017-2)-.56)*3.5+(n-.55)*1.04+(n2-.57)*.33+(grit-.47)*.129
      + hills - verge + lip*(.31+.19*grit)-cut*1.42 - 1.89)
    if(chosin){
      const edge=shore(x,z), outcrop=ramp(77,129,radius)
      const spine=1-abs(2*noise(x*.017+4,z*.024-1)-1)
      const jagged=1-abs(2*n-1)
      const range=outcrop*(2+spine*15+jagged*6+n2*2+noise(x*.005,z*.006)*7)
      const basin=1-ramp(0,7,edge)
      h=mix(h+range*pad*ramp(1,27,edge),-4.9,basin)
      uv[k*2]=ramp(.8,-2.3,edge)
      uv[k*2+1]=h
    }
    positions[3*k]=x; positions[3*k+1]=h; positions[3*k+2]=z
    const ao=value*(1-.68*cut)*(.91+.11*stripes)
    color[k*3]=ao; color[k*3+1]=ao; color[k*3+2]=ao
    land[k*4]=m;land[k*4+1]=s;land[k*4+2]=max(lip,treeSoil*1.4+n2*.55-.8);land[k*4+3]=field
    if(i<size-1&&j<size-1){
      indices[cursor++]=k;indices[cursor++]=k+size;indices[cursor++]=k+1
      indices[cursor++]=k+1;indices[cursor++]=k+size;indices[cursor++]=k+size+1
    }
  }
  const geo=new THREE.BufferGeometry()
  for (const [attr,data,dim] of [['position',positions,3],['color',color,3],['land',land,4],['uv',uv,2]])
    geo.setAttribute(attr,new THREE.BufferAttribute(data,dim))
  geo.setIndex(new THREE.BufferAttribute(indices,1))
  const terrain=new THREE.Mesh(geo,groundMat)
  terrain.name='Ground'
  terrain.receiveShadow=true
  root.add(terrain)
  function height(x,z){
    const u=max(0,min(size-1.001,x/step+mid)), v=max(0,min(size-1.001,z/step+mid))
    const i=floor(u), j=floor(v), t=u-i, s=v-j, p=(j*size+i)*3+1
    const a=positions[p], b=positions[p+3], c=positions[p+size*3], d=positions[p+size*3+3]
    return t+s<1 ? a+t*(b-a)+s*(c-a) : d+(1-t)*(c-d)+(1-s)*(b-d)
  }
  function mark(x,z,r,strength,depth=0,scorch=0) {
    const extent=Math.ceil(r/step)+1, cx=Math.round(x/step)+mid, cz=Math.round(z/step)+mid
    for(let j=max(0,cz-extent);j<=min(size-1,cz+extent);j++)
      for(let i=max(0,cx-extent);i<=min(size-1,cx+extent);i++){
        const k=j*size+i, t=sqrt((positions[k*3]-x)**2+(positions[k*3+2]-z)**2)/r
        const n=hash(i,j), f=t*(.91+n*.21)
        if(f>1) continue
        const factor=1-strength*ramp(1,.12,f)*(.88+n*.21)
        color[k*3]*=factor;color[k*3+1]*=factor;color[k*3+2]*=factor
        if(scorch)land[k*4+2]=max(land[k*4+2],ramp(1,.51,f)*scorch)
        if(depth && (positions[k*3]**2+(positions[k*3+2]-73)**2>158))
          positions[k*3+1]+=depth*(.32*ramp(.19,.02,abs(f-.53)) - ramp(.52,.15,f))
      }
  }
  for(let i=0;i<118;i++){
    const x=rr(-78,78), z=rr(-60,44)
    if(shore(x,z)<4)continue
    if(min(distance(x,z,mainRoad),distance(x,z,sideRoad))>3)mark(x,z,rr(1.8,5.6),.88,rr(.33,.89),1)
  }
  const batches=[], objects=[]
  const box=new THREE.BoxGeometry(), pole=new THREE.CylinderGeometry(.38,.5,1,6), rock=new THREE.IcosahedronGeometry(.5)
  function batch(name,geometry,material={},shadow=true){
    const mat=new THREE.MeshLambertMaterial({vertexColors:false,...material})
    const data={name,geometry,mat,matrices:[],colors:[],shadow}
    batches.push(data)
    return data
  }
  const stone=batch('Masonry',box,{map:tile('rough_plaster_broken')})
  const roof=batch('Tile',box,{map:tile('roof_tiles_14')})
  const brick=batch('Brick',box,{map:tile('red_brick_03')})
  // Project the wall plaster in metres, preserving the grain across modules.
  stone.mat.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      vec3 q=(instanceMatrix * vec4(position, 1.)).xyz;
      vec3 n=abs(mat3(instanceMatrix)*normal);
      vMapUv=vec2(n.x>n.z?q.z:q.x,q.y)*.274;
    `)
  }
  const frame=batch('Frames',box)
  const timber=batch('Trunks',pole)
  const scree=batch('Stones',rock,{},false)
  const rubble=batch('Debris',box,{},false)
  const temp=new THREE.Object3D()
  let owner=null
  function put(b,c,x,y,z,w,h,d,yaw=0,pitch=0,roll=0){
    temp.rotation.set(pitch,yaw,roll,'YXZ')
    temp.position.set(x,y,z)
    temp.scale.set(w,h,d)
    temp.updateMatrix()
    if(owner)owner.parts.push([b,b.matrices.length])
    b.matrices.push(temp.matrix.clone())
    b.colors.push(c)
  }
  function beam(b,c,x,y,z,u,v,w,width){
    const end=new THREE.Vector3(u-x,v-y,w-z)
    temp.position.set((x+u)/2,(y+v)/2,(z+w)/2)
    temp.scale.set(width,end.length(),width)
    temp.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),end.normalize())
    temp.updateMatrix()
    if(owner)owner.parts.push([b,b.matrices.length])
    b.matrices.push(temp.matrix.clone())
    b.colors.push(c)
  }
  const charcoal=[0x282520,0x282423,0x3d342e,0x2e2926,0x473d33]
  const wood=[0x604632,0x473b31,0x534336,0x71503b]
  const rocks=snow?[0x949899,0x6f6d68,0x858584]:dry?[0xa38566,0x8c6e54,0x7b5c46]:[0x63594c,0x4a443b,0x7b7364,0x686258]
  const houses=chosin?[
    [25,-10,9,5.2,.52,true],[38,-18,8,4.6,.49],[50,-26,8.7,5,.22,false,true],
    [24,1,7,4,.06,false,true],[46,-2,10,5.1,.1,true],[59,-8,6.2,4,.09],
    [-6,-27,8,4.5,.19,false,true],[17,-36,7.4,4.3,.42],[31,-45,7.2,4,.35,false,true],
    [-16,-4,7.7,4.7,.24,false,true],[-52,16,9.4,5,-.63,true],[-58,26,6.4,4.5,.85],
    [-32,40,7.3,4.3,-.51,true],[-43,33,6.1,4,-.32,false,true],[60,12,8,4,.24],
    [11,-64,7,4,.26],[55,-53,8.4,4.2,.21,true]
  ]:[
    [25,-10,11,7,.53,2],[38,-18,9,7,.52,1],[54,-29,10,6,.29,2],
    [24,1,9,6,.03,1,true],[47,-1,14,8,.32,1],[61,-8,10,7,.08,2,true],
    [-6,-27,10,6,.21,1,true],[17,-36,8,5,.46,1],[31,-45,9,6,.35,1,true],
    [-16,-4,8,6,.19,1,true],[-52,16,12,8,-.55,2,false,true],[-57,30,11,6,-.35,1,true],
    [57,21,9,6,.4,1,true],[-72,-6,9,6,.13,1],[-17,-64,9,7,.4,1],
    [63,-61,12,8,.35,2,false,false],[75,-53,10,6,.27,1]
  ]
  function newObject(x,z,r,type){
    owner={x,z,r,type,parts:[],destroyed:false}
    objects.push(owner)
  }

  // Brick and stone kits. All walls, rafters and debris share instanced batches.
  const spire=batch('Tower spire',new THREE.ConeGeometry(.71,1,4))
  function cottage(x,z,w,d,yaw,stories,burnt=false,tower=false){
    const base=height(x,z)-.06, h=stories*3.05, hw=w/2, hd=d/2
    const ca=cos(yaw), sa=sin(yaw)
    const wall=pick(dry?[0xffe7ce,0xe1d3c4,0xfff8ec]:[0xb7c5d4,0xe7e8ed,0xb4b6bb,0xefe6e8])
    const roofTint=pick([0xdb9885,0xeb7f58,0x999999,0xa57861,0x778692])
    const beamTint=pick(charcoal)
    const local=(b,c,u,y,v,a,t,g,ry=0,rx=0,rz=0)=>put(b,c,x+u*ca+v*sa,base+y,z+v*ca-u*sa,a,t,g,yaw+ry,rx,rz)
    mark(x,z,w, .58,0,1)
    local(stone,0x74716e,0,-.5,0,w+.45,1.17,d+.45)
    local(frame,0x292720,0,.1,0,w,.055,d)
    for(let i=0;i<(burnt?155:57);i++){
      const u=rr(-hw-2,hw+2), v=rr(-hd-2,hd+2), sc=burnt ? rr(.23,1.23) : rr(.14,.52)
      const tx=x+u*ca+v*sa, tz=z+v*ca-u*sa
      if(abs(u)<hw && abs(v)<hd && !burnt)continue
      put(rubble,pick([...rocks,0x534137,0x563c36]),tx,max(base+.12,height(tx,tz))+.06*sc,tz,
        rr(.3,1.2)*sc,rr(.21,.51)*sc,rr(.35,1.15)*sc,rand()*PI,rr(-.74,.74),rr(-.62,.62))
    }
    newObject(x,z,hw*.85,'building')
    for(let side=0;side<4;side++){
      const lg=side%2?d:w, off=side%2?hw:hd, rot=PI/2*side
      const face=(b,c,u,y,v,a,t,g,rz=0)=>local(b,c,u*cos(rot)+(off+v)*sin(rot),y,(off+v)*cos(rot)-u*sin(rot),a,t,g,rot,0,rz)
      const n=Math.max(2,Math.round(lg/2.72)), gap=lg/n
      for(let f=0;f<stories;f++)for(let i=0;i<n;i++){
        const u=-lg/2+gap*(i+.5), y=f*3.05
        const door=f===0&&side===0&&i===1
        const cut=burnt && (i===n-1 || rand()<.39)
        if(cut){
          for(let j=0;j<4;j++){
            const size=rr(.1,1.21)
            face(brick,pick([0xbeb1a7,0x817d7d,0x997e79]),u+(j-1.5)*gap/4,size*.5,0,gap/4,size,.32)
          }
          continue
        }
        const trimColor=burnt?0x312820:pick([0x474741,0x343123,0x553e2d,0x48554a])
        const soot=burnt?0x867874:wall
        const plaster=burnt&&rand()<.53?brick:stone
        if(!door)face(plaster,soot,u,y+.438,0,gap,.88,.32)
        for(let j of [-1,1])face(plaster,soot,u+j*(gap+1.08)*.25,y+(door?1.13:1.573),0,(gap-1.08)/2,door?2.26:1.39,.32)
        if(!burnt||rand()>.29)face(plaster,soot,u,y+2.654,0,gap,.8,.32)
        if(!burnt || door)face(frame,door?trimColor:0x101416,u,y+(door?1.13:1.56),-.042,1.11,door?2.26:1.39,.1)
        if(!door){
          face(frame,0x9f9788,u,y+.86,.087,1.41,.115,.38)
          if(!burnt){
            face(frame,trimColor,u,y+1.87,.027,1.12,.069,.09)
            face(frame,trimColor,u,y+1.56,.023,.065,1.4,.08)
            if(i%2===1)for(let j of [-1,1])face(frame,trimColor,u+j*.79,y+1.55,.206,.46,1.36,.084,rr(-.06,.06))
          }
        }
        if(!burnt)face(frame,0xaaa38e,u,y+2.33,.133,1.34,.145,.18)
      }
      if(!burnt)face(frame,0x504b44,0,h-.064,0,lg+.33,.17,.48)
      if(!burnt&&!dry&&side%2){
        for(let i=0;i<11;i++){
          const top=(1-(abs(i-5)+.34)/5.5)*hd*.63
          face(stone,wall,d*(i-5)/11,h+top/2,0,d/11,top,.29)
        }
        face(frame,0x292828,0,h+.88,.172,.69,.72,.07)
      }
    }
    if(!dry){
      const slope=Math.atan(.63)
      for(let j of [-1,1]){
        if(!burnt){
          local(snow?frame:roof,snow?0xbcc6ce:roofTint,0,h+.26*hd,j*(hd/2+.22),w+.94,.23,(hd+.63)/cos(slope),0,j*slope)
          local(frame,beamTint,0,h-.335,j*(hd+.45),w+.89,.18,.11)
        }else{
          for(let i=-hw;i<hw;i+=.81){
            if(rand()<.41)continue
            local(frame,beamTint,i,h+.22*hd,j*hd/2,.145,.162,hd*rr(.8,1.23),0,j*slope+rr(-.28,.26))
          }
        }
      }
      if(!burnt)local(frame,0x533f34,0,h+hd*.62,0,w+.93,.17,.16)
      local(brick,0xc3beb6,-hw*.54,h+.98,1.18,.79,3,.71)
      local(frame,0x43372d,-hw*.54,h+2.5,1.18,.9,.16,.79)
    } else if(!burnt){
      local(stone,0xfff5e8,0,h,0,w+.48,.24,d+.4)
      for(let j of [-1,1]){
        local(stone,wall,j*hw,h+.24,0,.18,.55,d)
        local(stone,wall,0,h+.24,j*hd,w,.55,.18)
      }
      local(frame,0x999186,-hw*.6,h+.6,-hd*.53,1.83,.93,1.1)
      local(timber,0x473e36,-hw*.75,h+1.4,hd*.53,.054,2.9,.055)
    }
    if(tower){
      const u=-hw, v=.2
      local(stone,wall,u,6.31,v,4.28,13.18,4.28)
      for(let y of [6.52,9.7,12.69])local(frame,0x655d50,u,y,v,4.67,.3,4.67)
      for(let i=0;i<4;i++){
        const a=i*PI/2
        for(let j of [-.62,.62])local(frame,0x24211c,u+2.157*sin(a)+j*cos(a),11.24,v+2.157*cos(a)-j*sin(a),.79,1.86,.1,a)
      }
      if(!dry){
        local(spire,snow?0x818e98:0x3f4948,u,16.62,v,4.85,7.52,4.85,PI/4)
        local(frame,0x1b1b17,u,20.43,v,.076,1.98,.072)
        local(frame,0x1b1b17,u,20.98,v,.83,.075,.086)
      } else local(stone,wall,u,13.05,v,4.43,.4,4.43)
    }
    owner=null
  }
  if(!chosin)for(const h of houses)cottage(...h)
  else {
    // Low hipped straw roofs, gently raised eaves, timber frames and lattice doors.
    // The same roof mesh is instanced twice for thatch and accumulated snow.
    const roofGeo=new THREE.PlaneGeometry(1,1,24,12)
    roofGeo.rotateX(-PI/2)
    const p=roofGeo.attributes.position
    for(let i=0;i<p.count;i++){
      const a=abs(2*p.getX(i)), b=abs(2*p.getZ(i))
      const edge=max(b,(a-.46)/.54)
      p.setY(i,(1-edge)**1.27+.145*a**5*(.64+.36*b)+.016*sin(17*a+3*b))
    }
    roofGeo.computeVertexNormals()
    const hip=batch('Snow and thatch',roofGeo,{side:THREE.DoubleSide})
    const jar=batch('Earthenware',new THREE.LatheGeometry([
      new THREE.Vector2(.22,0),new THREE.Vector2(.32,.18),new THREE.Vector2(.34,.44),
      new THREE.Vector2(.22,.61),new THREE.Vector2(.25,.65),new THREE.Vector2(0,.66)
    ],9))
    for(const [x,z,w,d,yaw,court,ruin] of houses){
      const ca=cos(yaw),sa=sin(yaw), hw=w/2,hd=d/2
      const base=height(x,z)+.08, h=rr(2.26,2.56)
      const post=pick(wood), mud=pick([0xffefd8,0xdfd6ca,0xb9aea0]), frost=pick([0xcbd5d9,0xb9c7ce,0xe0e1dd])
      const local=(b,c,u,y,v,a,t,g,ry=0,rx=0,rz=0)=>put(b,c,x+u*ca+v*sa,base+y,z+v*ca-u*sa,a,t,g,yaw+ry,rx,rz)
      mark(x,z,w*.88,.39,0,.88)
      local(stone,0x8a8c8c,0,-.41,0,w+.4,1.14,d+.42)
      local(frame,0x392f24,0,.18,0,w+.2,.13,d+.3)
      newObject(x,z,hw*.87,'building')
      const n=Math.round(w/2.4), pitch=w/n
      for(let side of [-1,1]){
        for(let j=0;j<n;j++){
          const u=(j+.5)*pitch-hw
          const torn=ruin&&j>=n/2-.5
          const wall=torn?rr(.15,1.21):h-.12
          local(stone,ruin?0x9a8980:mud,u,.16+wall/2,side*hd,pitch,wall,.19)
          local(frame,post,u-pitch*.5,wall*.5+.12,side*hd,.16,wall+.23,.27)
          if(torn||side===-1)continue
          const entrance=j===1, pane=entrance?1.75:1.06, middle=2-pane/2
          local(frame,post,u,middle,hd+.106,pitch*.75,pane,.102)
          local(frame,ruin?0x292423:pick([0x938875,0xb4ac94,0x585147]),u,middle,hd+.161,pitch*.689,pane-.17,.019)
          for(let k=-3;k<=3;k++)local(frame,post,u+k*pitch*.093,middle,hd+.182,k===0?.075:.029,pane,.031)
          for(let k of [-.28,0,.28])local(frame,post,u,middle+k*pane,hd+.188,pitch*.695,.034,.023)
        }
        const wall=ruin&&side===1?.67:h
        local(stone,mud,side*hw,wall/2+.12,0,.16,wall,d)
        local(frame,post,side*hw,wall*.5+.14,hd,.17,wall+.1,.27)
        if(!ruin){
          local(frame,post,0,h-.22,side*hd,w+.62,.188,.28)
          local(frame,post,side*(hw-.05),h-.29,0,.29,.14,d+1.23)
        }
      }
      if(!ruin){
        const peak=rr(1.18,1.64), span=w+1.69, length=d+1.6
        local(hip,0x826646,0,h-.28,0,span,peak,length)
        local(hip,frost,0,h-.107,0,span-.11,peak+.07,length-.09)
        local(frame,0x8b8476,0,h+peak-.135,0,w*.51,.21,.23)
        local(frame,frost,0,h+peak-.026,0,w*.52,.12,.25)
        for(let i=-hw-.55;i<=hw+.58;i+=.32){
          local(frame,post,i,h-.316+.129*(abs(i)/(hw+.55))**4,hd+.41,.095,.114,.72,0,.12)
        }
        // A separate squat flue and a small raised porch.
        local(stone,0x968578,-hw-.72,1.55,-hd+.6,.48,3.5,.51)
        local(frame,0x4e4034,-hw-.72,3.32,-hd+.6,.64,.18,.64)
        local(frame,frost,-hw-.72,3.44,-hd+.6,.6,.08,.59)
        for(let i=0;i<3;i++)local(frame,pick(wood),0,.189,hd+.22+i*.23,w-.12,.12,.22)
        for(let k=0;k<(court?4:2);k++){
          const s=rr(.76,1.14)
          local(jar,pick([0x36261d,0x5e3925,0x46382f]),hw+.65,.02,hd-.8*k,s,s,s)
          local(timber,frost,hw+.65,s*.69,hd-.8*k,.54*s,.07,.54*s)
        }
      }else{
        for(let i=0;i<14;i++)local(frame,pick(charcoal),rr(-hw,hw),rr(.28,1.36),rr(-1,1),.14,.13,rr(1.8,4.1),rr(-.6,.6),rr(-.7,.7))
        for(let i=0;i<65;i++)local(rubble,pick(rocks),rr(-hw-.6,hw+.6),.29,rr(-hd-.75,hd+.75),rr(.18,.65),rr(.15,.44),rr(.16,.65),rr(0,PI),rr(-.3,.3))
      }
      if(court){
        for(const s of [-1,1]){
          const u=hw+1.49
          local(stone,0xac9785,s*u,.34,hd+1,.35,1.21,4.5)
          local(frame,frost,s*u,.99,hd+1,.44,.12,4.53)
          local(stone,0xb4a291,s*(u+1)*.5,.34,hd+3.25,u-1,1.21,.35)
          local(frame,frost,s*(u+1)*.5,.99,hd+3.25,u-.96,.115,.44)
          local(frame,post,s*1.04,.86,hd+3.25,.23,2.4,.24)
        }
        local(frame,post,0,2.05,hd+3.25,2.86,.18,.42)
        local(hip,frost,0,2.09,hd+3.25,3.15,.57,1.65)
      }
      owner=null
    }
    // Freeze fractures are uneven broken strokes along the reservoir.
    for(let i=0;i<41;i++){
      let x=rr(-92,-17), z=rr(-99,-32), a=rr(0,PI*2)
      for(let j=0;j<9;j++){
        a+=rr(-.62,.62)
        const u=x+rr(1,4)*cos(a),v=z+rr(1,4)*sin(a)
        if(shore(x,z)>-2||shore(u,v)>-2)break
        beam(rubble,0xbfd0d3,x,-4.867,z,u,-4.867,v,rr(.04,.14))
        x=u;z=v
      }
    }
  }

  // Revetment boards follow the cut in the height field.
  for(const path of ditches){
    for(let j=1;j<path.length;j++){
      const [x,z]=path[j-1], [a,b]=path[j], len=Math.hypot(a-x,b-z), yaw=Math.atan2(z-b,a-x), count=Math.ceil(len/.86)
      for(let k=0;k<count;k++){
        const u=mix(x,a,(k+.5)/count), v=mix(z,b,(k+.5)/count), h=height(u,v)
        if(k%3===1)put(rubble,pick(wood),u,h+.12,v,.77,.07,.92,yaw)
        for(let side of [-1,1]){
          const q=u+sin(yaw)*side*.82, p=v+cos(yaw)*side*.82, top=height(q+sin(yaw)*side*.67,p+cos(yaw)*side*.67)
          put(frame,pick(wood),q,(h+top)*.5-.18,p,len/count+.04,max(.36,top-h+.27),.083,yaw)
          if(k%2===0)put(frame,pick(charcoal),q-side*sin(yaw)*.09,(h+top)*.5,p-side*cos(yaw)*.09,.113,max(.37,top-h+.33),.13,yaw)
          if(side===-1 && rand()<.67){
            const x1=q-.77*sin(yaw), z1=p-.77*cos(yaw)
            put(scree,pick(rocks),x1,height(x1,z1)+.04,z1,.98,.38,.57,yaw)
          }
        }
      }
    }
  }
  function fence(x,z,a,b){
    const len=Math.hypot(a-x,b-z), yaw=Math.atan2(z-b,a-x), count=Math.ceil(len/2.56)
    for(let k=0;k<=count;k++){
      const u=mix(x,a,k/count),v=mix(z,b,k/count),h=height(u,v)
      const s=rr(.87,1.26)
      put(frame,pick(wood),u,h+s/2-.12,v,.165,s+.23,.165,yaw,rr(-.13,.13))
      if(k===count||rand()<.18)continue
      const q=mix(x,a,(k+.5)/count), p=mix(z,b,(k+.5)/count)
      for(let i of [.34,.83])if(rand()>.16)put(frame,pick(wood),q,height(q,p)+i,p,len/count+.1,.135,.066,yaw,0,rr(-.11,.11))
    }
  }
  fence(-53,5,-21,-5);fence(17,6,42,5);fence(26,-50,54,-63)
  fence(57,-13,67,2);fence(-29,50,-14,53);fence(-34,57,-18,65)
  fence(-18,65,-18,74);fence(13,70,29,53);fence(16,58,13,70)
  // Partially severed telephone line, with ceramic insulators and cable sag.
  let previous
  for(const [x,z] of [[-89,18],[-69,11],[-51,4],[-28,1.5],[-14,-6],[2,-9],[19,-16],[42,-27],[58,-36],[78,-38]]){
    const y=height(x,z), top=y+rr(6.4,7.3)
    put(timber,0x3b3125,x,(y+top)*.5,z,.25,top-y+.6,.25)
    for(let q=0;q<2;q++)put(frame,0x3e332b,x,top-q*.47,z,.135,.117,1.84,.35)
    for(let side of [-.74,.74]){
      const v=z+side
      put(timber,0x95918a,x,top+.088,v,.111,.22,.122)
      if(previous && previous[0]!==-14){
        let [a,b,c]=previous;c+=side
        for(let j=1;j<=7;j++){
          const t=j/7,w=(j-1)/7
          beam(rubble,0x211e18,mix(a,x,w),mix(b,top,w)-sin(w*PI)*.58+.15,mix(c,v,w),
            mix(a,x,t),mix(b,top,t)-sin(t*PI)*.58+.15,mix(c,v,t),.021)
        }
      }
    }
    previous=[x,top,z]
  }

  // Branch cards are drawn once at load time. Each bough is individually posed.
  function foliageTexture(kind){
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=kind==='grass'?256:512
    const ctx=canvas.getContext('2d')
    ctx.scale(canvas.width/512,canvas.height/512)
    ctx.lineCap='round'
    const grey=value=>'rgb('+[value,value,value].join(',')+')'
    function line(x,y,u,v,w,col){
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v)
      ctx.lineWidth=w;ctx.strokeStyle=grey(col);ctx.stroke()
    }
    if(kind==='grass'){
      const g=ctx.createLinearGradient(0,499,0,0)
      g.addColorStop(0,'#514b39');g.addColorStop(.38,'#bcb58e');g.addColorStop(1,'#fff8e7')
      for(let i=0;i<68;i++){
        const x=rr(22,490), y=rr(129,451)-99*(1-abs(x-256)/231)
        const f=x+rr(-76,76)+(x-256)*.34
        ctx.fillStyle=g
        ctx.beginPath();ctx.moveTo(x-2,515)
        ctx.quadraticCurveTo(x,y+94,f,y)
        ctx.quadraticCurveTo(x+5,y+114,x+3,515)
        ctx.fill()
        if(i%8===1)line(f,y,mix(f,x,.22),y+36,rr(2,6),rr(160,255))
      }
    } else if(kind==='spruce'){
      line(256,480,256,9,8,94)
      for(let j=0;j<83;j++){
        const y=rr(24,406), side=j%2?1:-1, length=side*(.46*y+4)*rr(.5,1.22)
        const v=y+abs(length)*rr(.12,.39)-6, x=256+length
        line(256,y,x,v,3.4,112)
        for(let k=0;k<36;k++){
          const s=rand(), p=256+s*length, q=mix(y,v,s), a=rr(-.65,2.4)
          const l=rr(7,29)*(.81-s*.43)+y*.052
          const c=rr(122,241)
          line(p,q,p+l*cos(a)*side,q+l*sin(a),3.7,c)
          for(let i=0;i<6;i++){
            const d=rr(0,l), u=p+d*cos(a)*side, w=q+d*sin(a)
            line(u,w,u+rr(-10,12),w+rr(-11,14),rr(1.7,4.7),c+rr(-49,37))
          }
        }
      }
    } else if(kind==='pine'){
      for(let i=0;i<177;i++){
        const y=rr(28,505), x=rr(.38,1)*(i%2?1:-1)*(.45*y+15)
        const end=y-rr(13,57)
        line(256,y,256+x,end,2,98)
        for(let j=0;j<48;j++){
          const s=rand(), p=256+x*s, q=mix(y,end,s), l=rr(9,31)*(j%2?1:-1)
          line(p,q,p+x*.1,q+l-10,rr(1,4),rr(115,249))
        }
      }
      line(256,520,256,42,11,83)
    } else {
      function branch(x,y,a,length,order){
        const u=x+sin(a)*length, v=y-cos(a)*length
        line(x,y,u,v,order*order*.6+1,rr(74,137))
        if(order===0){
          if(snow&&rand()<.74)return
          for(let i=0;i<23;i++){
            const p=u+rr(-23,23), q=v+rr(-19,19)
            const c=rr(92,236)+(440-q)*.04
            ctx.fillStyle=grey(c)
            ctx.beginPath();ctx.ellipse(p,q,rr(4,10),rr(2,6),rr(0,PI),0,2*PI);ctx.fill()
          }
          return
        }
        for(let i=-1;i<=1;i++)
          branch(u,v,a+i*rr(.39,1.01)+rr(-.29,.29),length*rr(.56,.88),order-1)
      }
      for(let j=-1;j<=1;j++)branch(256,510,j*.51,119,4)
    }
    const tex=new THREE.CanvasTexture(canvas)
    tex.colorSpace=THREE.SRGBColorSpace
    textures.push(tex)
    return tex
  }
  const plane = new THREE.PlaneGeometry()
  function card(name,map,shadows=true){
    const b=batch(name,plane,{map:foliageTexture(map),alphaTest:.29,side:THREE.DoubleSide},shadows)
    {
      b.mat.onBeforeCompile=shader=>{
        shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',
          '#include <normal_fragment_begin>\nnormal=normalize(normal*.65 + mat3(viewMatrix)*vec3(0.,1.,0.));')
      }
    }
    return b
  }
  const spruce=card('Spruce canopy','spruce')
  const leaves=card('Hardwood boughs','oak'), needles=card('Conifer branches','pine')
  const grass=card('Field grass','grass',false)
  const palettes = snow?[0xb5b8a8,0x78776e,0x686a5b]:dry?[0x897648,0xa18a5d,0x887453]:
    [0x819347,0x777534,0x535923,0x616b39,0x9d7839,0x7d8238,0xb28e3d,0x9e6434]
  const evergreens = snow?[0xaeb7ac,0x878d83,0x67736a]:[0x3f5635,0x4c5834,0x495733,0x334831,0x35452b]
  const treeSpots=[]
  function tree(x,z,h,kind){
    if(shore(x,z)<2) return
    const y=height(x,z)-.15, w=h*.044, bark=pick(wood)
    treeSpots.push([x,z,h])
    mark(x,z,h*.52,.64)
    newObject(x,z,.94,'tree')
    put(timber,bark,x,y+.38*h,z,w,h*.81,w,rr(0,6),rr(-.03,.03),rr(-.025,.025))
    if(kind==='pine'||kind==='palm'){
      const palm=kind==='palm', c=pick(evergreens)
      const count=palm?16:13
      if(!palm){
        for(let j=0;j<4;j++)put(spruce,c,x,y+h*.49,z,h*.55,h*1.02,1,j*PI/4,0,rr(-.025,.025))
      }
      for(let i=0;i<count;i++){
        const a=i*2.4, t=(i+.5)/count, l=(palm?.39:(1-t)*.232+.085)*h*rr(.86,1.16)
        const d=l*(palm?.38:.35), b=(palm?.76*h+sin(t*PI)*.07*h:h*(.19+t*.79))
        const col=palm?0x8b8a4c:snow&&i%3===0?0xd6d9db:c
        put(needles,col,x+sin(a)*d,y+b,z+cos(a)*d,l*(palm?.45:1.09),l,1,a,palm?mix(2.43,.51,t):rr(1.35,2.1)-t*.68,rr(-.25,.25))
      }
    }else{
      const dead=kind==='dead', c=pick(palettes), n=dead?6:11
      for(let j=0;j<n;j++){
        const t=(j+.5)/n, a=j*2.4+rr(-.31,.31), reach=h*rr(.11,.26)*(1-.75*t*t)
        const u=x+sin(a)*reach, v=z+cos(a)*reach, top=y+h*(.5+t*.4)
        beam(timber,bark,x,y+h*(.22+t*.48),z,u,top,v,w*(dead?.26:.41))
        if(dead){
          beam(timber,pick(charcoal),u,top,v,u+h*.089*sin(a-.76),top+h*rr(.05,.26),v+h*.1*cos(a-.76),w*.173)
          continue
        }
        const size=h*rr(.26,.405)
        for(let i=0;i<3;i++){
          const tilt=i===0?rr(1.11,1.82):rr(-.87,.87)
          put(leaves,c,u,top,v,size,size,1,a+i*1.37,tilt,rr(-1.1,1.1))
        }
      }
    }
    owner=null
  }
  const clearings=[[12,-18],[-32,-7],[40,-36],[0,-51]]
  function clear(x,z){
    return shore(x,z)>3&&abs(x)<101&&abs(z)<103&&!(abs(x)<43&&z>16&&z<40)
      &&Math.hypot(x,z-73)>13&&distance(x,z,mainRoad)>4.7&&distance(x,z,sideRoad)>4.7
      &&!houses.some(([u,v,w])=>(x-u)**2+(z-v)**2<(w/2+2.5)**2)
      &&!clearings.some(([u,v])=>(x-u)**2+(z-v)**2<81)
      &&!treeSpots.some(([u,v])=>(x-u)**2+(z-v)**2<6.25)
      &&!ditches.some(p=>distance(x,z,p)<1.8)
  }
  for(const [x,z,h,kind] of [
    [-15,72,11,'pine'],[-16,68,9,'oak'],[-14,63,7,'dead'],[chosin?-21:-18,57,6,'dead'],[5,58,8,'oak'],
    [12,62,13,'pine'],[15,66,7,'oak'],[-22,67,13,'pine'],[-33,48,8,'dead'],
    [chosin?-17:-30,42,7,'oak'],[chosin?-37:-24,50,8,'dead'],[-28,6,9,'dead'],[-17,2,6,'dead'],
    [-3,-4,8,'oak'],[24,-31,6,'dead'],[34,-9,8,'oak'],[51,-25,8,'dead'],[-26,-22,8,'pine']
  ])tree(x,z,h,dry?(kind==='dead'?'dead':'palm'):kind)
  const copses=[
    [-71,60,42,14],[-61,37,21,9],[-79,5,19,15],[-87,-55,25,29],[-44,-43,15,7],
    [-51,-14,18,5],[-44,8,8,4],[-26,-25,16,5],[-16,-52,6,16],[-31,-83,55,13],
    [-7,48,8,4],[6,59,8,5],[29,55,18,6],[33,77,14,11],[57,44,32,7],[77,15,11,36],
    [36,3,20,5],[23,-29,8,4],[6,-64,34,5],[70,-84,32,15],[83,-32,28,7],
    [-25,88,17,12],[-59,81,23,14],[67,86,22,14],[87,68,10,12]
  ]
  for(const [cx,cz,rx,rz] of copses){
    for(let i=0;i<(dry?6:32);i++){
      const a=rr(0,PI*2), r=sqrt(rand())
      const x=cx+cos(a)*r*rx,z=cz+sin(a)*r*rz
      if(!clear(x,z))continue
      // Leave a window over the gun barrel towards the village.
      const bearing=(8-x)/(81-z)
      if(z>15 && z<74 && bearing>.23 && bearing<.82)continue
      if(z>0&&z<12&&x>9&&x<20)continue
      if(chosin && z>29&&z<64 && abs(x-z*.76+54)<7.5)continue
      if(z>46 && x<0 && x>-60 && abs(x-z+73)<8)continue
      const h=chosin?rr(3.3,8.4):rr(4.9,12.8)
      tree(x,z,h,rand()<.13?'dead':dry?'palm':rand()<(snow?.84:.52)?'pine':'oak')
    }
  }
  // Distant wood line uses crossed planes with a varying skyline.
  if(!dry)for(let j=0;j<470;j++){
    const north=j<304
    const x=north?rr(-103,103):rr(-103,-90)
    const z=north?rr(-104,-81):rr(-85,96)
    if(shore(x,z)<5)continue
    if(distance(x,z,sideRoad)<6||distance(x,z,mainRoad)<6)continue
    const n=noise(x*.045,z*.047)
    if(n<.26)continue
    const h=rr(3,8)+6*n
    const c=pick(evergreens), y=height(x,z)+h*.44
    for(let i=0;i<2;i++)put(spruce,c,x,y,z,h*.63,h,1,i*1.57)
  }
  // Sparse hedgerows, brush clusters and shattered stone. Bias small detail to the battery.
  const straw = snow?[0xc5b89d,0xa29b89,0x6d6552]:dry?[0xb09a69,0xbeaa84,0xad915c]:
    [0xb8a055,0xaa9d65,0x81814a,0x707334,0xd4b270,0x919048]
  function weeds(x,z,s){
    const h=height(x,z)+s*.315, a=rand()*PI, tint=pick(straw)
    if(s>.17)mark(x,z,s*1.29,.31)
    for(let i=0;i<2;i++)put(grass,tint,x,h,z,s*1.63,s,1,a+i*1.57,rr(-.34,.34),rr(-.23,.23))
  }
  for(let i=0;i<3240;i++){
    const close=i<580, x=close?rr(-15,15):rr(-90,90), z=close?rr(55,88):rr(-78,62)
    if(shore(x,z)<1.5)continue
    const dp=Math.hypot(x,z-73)
    if(dp<6.36||min(distance(x,z,mainRoad),distance(x,z,sideRoad))<2.5)continue
    const p=noise(x*.111,z*.111)
    if(p<.21||(!close&&p<.45))continue
    if(i%9===0&&dp>13&&distance(x,z,sideRoad)>4.51&&distance(x,z,mainRoad)>4.36){
      const c=pick(palettes), y=height(x,z)+.51
      for(let k=0;k<5;k++)put(leaves,c,x,y,z,rr(1.17,2.26),rr(1,1.84),1,k*1.58,rr(-.83,.83),rr(-1,1))
    }
    for(let j=0;j<(dry||snow?2:5);j++)weeds(x+rr(-1.2,1.2),z+rr(-.81,.81),rr(.29,.88)*p)
  }
  for(let i=0;i<2690;i++){
    const small=i<1100, x=small?rr(-11,11):rr(-86,86), z=small?rr(60,84):rr(-77,60)
    if(shore(x,z)<1.7)continue
    const s=small?rr(.019,.19):rr(.1,.65), h=height(x,z)
    if(small&&Math.hypot(x,z-73)<3&&s>.11)continue
    put(scree,pick(rocks),x,h,z,s,s*rr(.34,.91),s*rr(.46,1.2),rr(0,PI),rr(-.5,.5),rr(-.4,.4))
    if(!small&&i%9===0&&clear(x,z)){
      const size=rr(1,3)
      mark(x,z,size,.47)
      for(let j=0;j<3;j++){
        const u=x+rr(-1.5,1.5), v=z+rr(-1.4,1.4)
        put(scree,pick(rocks),u,height(u,v),v,size,size*rr(.37,.75),size*rr(.5,1),rr(0,PI),rr(-.13,.13),rr(-.31,.31))
      }
    }
  }

  for(const b of batches){
    if(!b.matrices.length)continue
    const mesh=new THREE.InstancedMesh(b.geometry,b.mat,b.matrices.length)
    mesh.name=b.name
    const tint=new THREE.Color()
    for(let i=0;i<b.matrices.length;i++){
      mesh.setMatrixAt(i,b.matrices[i])
      mesh.setColorAt(i,tint.setHex(b.colors[i]))
    }
    mesh.castShadow=b.shadow
    mesh.receiveShadow=true
    b.mesh=mesh
    root.add(mesh)
  }
  function updateTerrain(){
    for(const attr of ['position','land','color'])geo.attributes[attr].needsUpdate=true
    geo.computeVertexNormals()
  }
  updateTerrain()
  const originals=[positions.slice(),color.slice(),land.slice()]
  function collapse(o,reset=false){
    o.destroyed=!reset
    let j=0
    const tree=o.type==='tree'
    const a=hash(floor(o.x),floor(o.z))*PI*2
    const ca=cos(a),sa=sin(a),base=height(o.x,o.z)
    const tint=new THREE.Color()
    for(const [b,i] of o.parts){
      j++
      const source=b.matrices[i]
      tint.setHex(b.colors[i])
      if(reset)b.mesh.setMatrixAt(i,source)
      else{
        source.decompose(temp.position,temp.quaternion,temp.scale)
        const position=temp.position
        const n=hash(i,j), m=hash(j,i+17)
        if(tree){
          if(b===timber){
            const d=position.y-base
            position.set(o.x+sa*d,base+.23+.25*n,o.z+ca*d)
            temp.rotation.set(1.47,a,0,'YXZ')
          }else temp.scale.setScalar(.0001)
        } else {
          position.x+=(n-.5)*3;position.z+=(m-.5)*3
          const y=height(position.x,position.z)
          position.y=y+min(.94,max(.06,(position.y-base)*.149))*(.4+m)
          temp.scale.y=min(.74,temp.scale.y)
          temp.scale.x=min(3.8,temp.scale.x)
          temp.scale.z=min(3.8,temp.scale.z)
          temp.rotation.set((m-.5)*1.03,n*PI,(hash(i+5,j)-.5)*1.17)
        }
        temp.updateMatrix()
        b.mesh.setMatrixAt(i,temp.matrix)
        tint.multiplyScalar(.44)
      }
      b.mesh.setColorAt(i,tint)
      b.mesh.instanceColor.needsUpdate=true
      b.mesh.instanceMatrix.needsUpdate=true
    }
  }
  // Limit excavation under repeated strikes, then refresh only the affected normals.
  function patchGround(x,z,r){
    const extent=Math.ceil(r/step)+2, cx=Math.round(x/step)+mid, cz=Math.round(z/step)+mid
    const x0=max(1,cx-extent), x1=min(size-2,cx+extent)
    const z0=max(1,cz-extent), z1=min(size-2,cz+extent)
    const normals=geo.attributes.normal.array
    for(let j=z0;j<=z1;j++) for(let i=x0;i<=x1;i++){
      const p=(j*size+i)*3+1, base=originals[0][p]
      positions[p]=min(base+.45,max(base-1.32,positions[p]))
    }
    for(let j=z0;j<=z1;j++) for(let i=x0;i<=x1;i++){
      const p=(j*size+i)*3+1
      const dx=positions[p-3]-positions[p+3], dz=positions[p-size*3]-positions[p+size*3]
      const inv=1/Math.hypot(dx,2*step,dz)
      normals[p-1]=dx*inv;normals[p]=2*step*inv;normals[p+1]=dz*inv
    }
    for(const attr of ['position','land','color','normal'])geo.attributes[attr].needsUpdate=true
  }
  function destroy(x,z,r=8){
    const size=min(8,max(2.4,r*.71))
    mark(x,z,size,.96,min(1.18,size*.16),1.5)
    patchGround(x,z,size)
    let count=0
    for(const o of objects)if(!o.destroyed&&Math.hypot(x-o.x,z-o.z)<=r+o.r){
      collapse(o)
      if(o.type==='building')count++
    }
    return count
  }
  function reset(){
    positions.set(originals[0]);color.set(originals[1]);land.set(originals[2])
    updateTerrain()
    for(const o of objects)if(o.destroyed)collapse(o,true)
  }
  function dispose(){
    scene.remove(root)
    for(const tex of textures)tex.dispose()
    for(const b of batches){b.mesh?.dispose();b.mat.dispose()}
    for(const g of new Set(batches.map(b=>b.geometry)))g.dispose()
    geo.dispose()
    groundMat.dispose()
  }
  return {height,destroy,reset,dispose}
}
