import * as THREE from 'three'

// All distances are in metres. A pair of 46 m waterfront avenues cuts
// through a 140 m grid of narrower roads. Keep junctions at the origin.
const BLOCK = 140, EDGE = 690, ROW = 10, AVENUE = 23
const halfRoad = i => i === 0 ? AVENUE : ROW
const blockEnds = i => [i * BLOCK + halfRoad(i), (i+1) * BLOCK - halfRoad(i+1)]
const sides = [-1,1]
const glassTints = [0x96c8eb,0x748ebb,0xa0a6be,0xbee3ea,0x93c5ff,0x9b96bb,0x829aba]
const panels = [0x607898,0x36445f,0x8295a3,0x27334a,0x56627b]
const neon = [0x64edff,0xb5ffff,0xff525e,0xffc88a,0x46afff,0xff7099]
function rng(seed) {
  return () => ((seed = (Math.imul(1664525,seed) + 1013904223) >>> 0) / 4294967296)
}

function paint(w,h,draw,wrap = false) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d'), w, h)
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 4
  if (wrap) map.wrapS = map.wrapT = THREE.RepeatWrapping
  return map
}

function streetSurface(type) {
  const r = rng(981), wide = type === 'avenue', junction = type === 'junction'
  const map = paint(wide ? 1024 : 512, junction ? 512 : 2048, (c,w,h) => {
    const rect = (color,x,y,a,b) => { c.fillStyle=color; c.fillRect(x,y,a,b) }
    rect('#383d49',0,0,w,h)
    // Long, thin patches of exposed aggregate in the driving direction.
    for (let i=0;i<1600;i++) rect(i%2?'#1d223720':'#dfe4ff09',r()*w,r()*(h+200)-200,1+r()*4,r()*500)
    for (let i=0;i<130;i++) {
      let x = r()*w, y = r()*h
      c.strokeStyle='#1f293b80'
      c.lineWidth=1+r()*1.7
      c.beginPath()
      c.moveTo(x,y)
      for(let j=0;j<10;j++) c.lineTo(x+=r()*12-5,y+=r()*7-2)
      c.stroke()
    }
    if (!junction) {
      c.scale(w/(wide?46:20), h/116)
      c.translate(wide?23:10,58)
      const half = wide?23:10
      const lane = wide?4.6:4.25
      const white = '#e2e4dcda', gold = '#ffb754'
      for(let n=0;n<2;n++) {
        c.rotate(Math.PI)
        // Slightly bleached shoulders, rain gutters and dashed reflectors.
        const spill = c.createLinearGradient(half-6,0,half,0)
        spill.addColorStop(0,'#0ba2ef00')
        spill.addColorStop(.72,'#0382b122')
        spill.addColorStop(1,'#1d2d46bb')
        rect(spill,half-6,-58,6,116)
        rect('#172338bc',half-.55,-58,.55,116)
        rect(white,half-1.15,-53,.18,106)
        if (wide) {
          rect('#29354488',20.7,-54,.2,108)
          for(let i=-51;i<52;i+=3) rect('#fbdf9a',21.4,i,.15,1.55)
        }
        rect(white,-half+1,-53,2*half-2,.32)
        for(let i=-half+1;i<half-1;i+=1.4) rect('#ccd5d6d1',i,-57.45,.72,3.42)
        for(let i=0;i<(wide?4:2);i++) {
          const mid = (wide ? 4.6 : 2.15) + i*lane, left=mid-lane*.5
          if(i===0) {
            rect(gold,left+.02,-53,.18,106)
            if(wide) {
              rect('#ffbd62ca',left+.36,-53,.085,106)
              for(let j=-52;j<52;j+=4) rect('#fff3c7',left-.11,j,.1,.3)
            }
          } else {
            for (let j=-50;j<=50;j+=8) rect(white,left,j-.08,.15,3.2)
          }
          for (const side of sides) {
            const x = mid + side*.95
            let rubber=c.createLinearGradient(x-.6,0,x+.6,0)
            rubber.addColorStop(0,'#16213100')
            rubber.addColorStop(.5,'#16213156')
            rubber.addColorStop(1,'#16213100')
            rect(rubber,x-.6,-58,1.2,116)
          }
          rect(white,mid-.16,-45,.32,4.7)
          c.fillStyle=white
          c.beginPath()
          c.moveTo(mid,-48.7)
          c.lineTo(mid-.93,-44.67)
          c.lineTo(mid+.93,-44.67)
          c.fill()
        }
        if (wide) {
          c.fillStyle='#ecdcb9a0'
          c.font='bold 1.45px Arial'
          c.textAlign='center'
          c.fillText('07',18.4,6)
          // Support-lane hatching.
          for(let y=-52;y<52;y+=2.4) {
            c.strokeStyle='#cfddea70'
            c.lineWidth=.12
            c.beginPath()
            c.moveTo(20.7,y)
            c.lineTo(21.78,y+1.1)
            c.stroke()
          }
        }
      }
      c.resetTransform()
    }
    const data = c.getImageData(0,0,w,h), a=data.data
    for(let i=0;i<a.length;i+=4) {
      const n=(r()-.5)*43 - (r()<.033?34:0)
      a[i]+=n; a[i+1]+=n; a[i+2]+=n
    }
    c.putImageData(data,0,0)
  })
  const mat = new THREE.MeshStandardMaterial({map, roughness:.71, metalness:.11, envMapIntensity:.42})
  // Catch a broken reflection on the damp aggregate at shallow angles.
  mat.onBeforeCompile = shader => {
    shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>', `
      #include <roughnessmap_fragment>
      roughnessFactor = clamp(0.69 + 1.8 * (diffuseColor.b - 0.1), 0.43, 0.85);
    `).replace('#include <opaque_fragment>', `
      vec3 toEye = normalize((vec4(vViewPosition,0.0) * viewMatrix).xyz);
      float grazing = 1.0 - smoothstep(.0, .48, abs(toEye.y));
      float wet = clamp(1.5 - 8.0 * diffuseColor.r, .0, 1.);
      float shine = max(.0,dot(toEye, normalize(vec3(.18,.18,1.))));
      outgoingLight += grazing * wet * (vec3(.015,.023,.036) + vec3(.19,.072,.044) * pow(shine,68.));
      #include <opaque_fragment>
    `)
  }
  return mat
}

function glass(type) {
  const r = rng(345+type*51)
  // Each tile is 16 bays by 24 storeys. Lit rooms cluster in suites.
  const map = paint(512,1152,(c,w,h)=>{
    c.fillStyle=['#24344b','#556579','#314458'][type]
    c.fillRect(0,0,w,h)
    const tints=['#eeb289','#ffdeb4','#fff1ca','#a5caec','#81e3ff','#fff4db']
    for(let j=0;j<24;j++) {
      let light=0
      const tint=tints[Math.floor(r()*tints.length)]
      const density = (r()>.76?.21:.047)
      const y=j*48
      for(let i=0;i<16;i++) {
        const x=i*32, frame=[1,5,2][type], top=[4,8,3][type]
        const v=r()*32+52
        c.fillStyle=`rgb(${v-20},${v+2},${v+29})`
        c.fillRect(x+frame,y+top,32-frame*2,44-top)
        if(light<=0 && r()<density) light=1+Math.floor(r()*3)
        if(light-->0) {
          c.globalAlpha=.55+r()*.45
          c.fillStyle=tint
          c.fillRect(x+frame,y+top,32-frame*2,35-top)
          c.globalAlpha=1
          c.fillStyle='#ffffff99'
          c.fillRect(x+frame,y+top+2,32-frame*2,3)
          c.fillStyle='#1d203955'
          if(r()>.7)c.fillRect(x+4+r()*15,y+top,4,32-top)
          c.fillRect(x+frame,y+21,32-frame*2,13)
        }
        c.fillStyle='#14162978'
        c.fillRect(x+frame,y+33,32-frame*2,6)
        if (type===2) c.fillRect(x+15,y+2,2,43)
      }
      c.fillStyle='#0b163888'; c.fillRect(0,y+44,w,4)
      c.fillStyle='#c9eeff4d'; c.fillRect(0,y,w,1)
    }
  },true)
  const m = new THREE.MeshLambertMaterial({map})
  m.onBeforeCompile = shader => {
    shader.vertexShader = 'varying vec4 vBlock;\n' + shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      vec3 dim = vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
      vec3 p = (instanceMatrix * vec4(position,1.0)).xyz;
      vec2 bays = max(vec2(1.),floor(vec2(mix(dim.x,dim.z,abs(normal.x))/2.15,dim.y/3.8)+.5));
      vec2 seed = floor(fract(instanceMatrix[3].xz*.041)*vec2(16.,24.));
      vMapUv = (uv*bays+seed) / vec2(16.,24.);
      vBlock = vec4(p.y,normal.x,normal.y,uv.y);
    `)
    shader.fragmentShader = 'varying vec4 vBlock;\n' + shader.fragmentShader.replace('#include <opaque_fragment>',`
      float high = smoothstep(0.,100.,vBlock.x);
      vec3 ray = normalize((vec4(vViewPosition,0.0) * viewMatrix).xyz);
      float side = abs(vBlock.y);
      float gold = pow(max(0.,-ray.x*side+.03),3.);
      float bands = .5 + .5*sin(8.*ray.y+1.2);
      float pane = sampledDiffuseColor.b;
      vec3 sky = mix(vec3(.085,.18,.36),vec3(.46,.17,.22),bands*.65);
      vec3 reflected = sky*(.11+high*.87) + vec3(.77,.34,.21)*gold;
      float lit = smoothstep(.26,.72,max(sampledDiffuseColor.r,sampledDiffuseColor.b*.82));
      outgoingLight = outgoingLight * (.50+.36*high) + pane*reflected +
         lit * sampledDiffuseColor.rgb * 1.36;
      if(abs(vBlock.z)>.8) outgoingLight = diffuseColor.rgb * .52 + vec3(.032,.042,.058);
      #include <opaque_fragment>
    `)
  }
  return m
}

function billboard(type) {
  const [label,sub,base,accent] = [
    ['星港','STAR / PORT','#131d3c','#23cbe7'],
    ['虹光','HONG GUANG','#2f1030','#ff3b73'],
    ['極夜','NOCTIS','#241461','#9781fe'],
    ['潮汐','TIDAL','#062f43','#00ebc4'],
    ['東岸','EAST BANK','#39182a','#ff854c']
  ][type]
  const map = paint(256,768,(c,w,h)=>{
    const bg = c.createLinearGradient(0,0,w*.7,h)
    bg.addColorStop(0,base);bg.addColorStop(.26,accent);bg.addColorStop(.59,base);bg.addColorStop(1,base)
    c.fillStyle=bg;c.fillRect(0,0,w,h)
    c.strokeStyle='#fff5ee'
    c.lineWidth=8
    c.beginPath()
    if(type%2===0) {
      c.arc(w/2,143,80,0,Math.PI*2)
      c.stroke()
      c.fillStyle='#ffffff'
      for(let i=-1;i<=1;i++) c.fillRect(80+i*14,116+i*27,95,14)
    } else {
      for(let i=0;i<4;i++){
        c.moveTo(60,145+i*23)
        c.lineTo(128,80+i*23)
        c.lineTo(196,145+i*23)
      }
      c.stroke()
    }
    c.textAlign='center';c.fillStyle='white'
    c.font='900 160px "Microsoft Yahei",sans-serif'
    c.fillText(label[0],128,407)
    c.fillText(label[1],128,582)
    c.font='bold 29px Arial'
    c.fillText(sub,128,650,218)
    c.fillStyle=accent
    for(let i=0;i<11;i++) c.fillRect(40+i*16,700,12,i%3===0?28:17)
    c.fillStyle='#0c12231c'
    for(let y=0;y<768;y+=5)c.fillRect(0,y,w,2)
  })
  return new THREE.MeshBasicMaterial({map,color:new THREE.Color(1.7,1.7,1.7)})
}

function arcadeWindow() {
  const map=paint(768,192,(c,w,h)=>{
    const fill=(color,x,y,s,t)=>{c.fillStyle=color;c.fillRect(x,y,s,t)}
    const glass = c.createLinearGradient(0,0,0,h)
    glass.addColorStop(0,'#171728')
    glass.addColorStop(.27,'#34455b')
    glass.addColorStop(.52,'#415168')
    glass.addColorStop(1,'#15203b')
    fill(glass,0,0,w,h)
    for(let i=0;i<8;i++){
      const x=96*i
      const door=i===3||i===4
      if(!door) {
        fill('#111b2a',x,128,96,64)
        fill('#8a9eae',x,127,96,3)
        fill('#131727',x+28,56,44,64)
        fill('#e9aa6b',x+36,61,28,42)
        fill('#fff1b4',x+36,61,28,9)
        fill('#614249',x+36,85,28,9)
        fill('#0c1c30',x+40,119,18,14)
      } else {
        fill('#aaeffa',x+8,93,80,5)
        fill('#86a4c2',x+(i===3?80:13),85,4,41)
        fill('#79aabf',x+17,10,62,19)
      }
      fill('#ffcf91',x+5,31,90,6)
      fill('#fff4cf',x+13,32,73,3)
      fill('#0d1727',x,0,8,h)
      fill('#637387',x+6,0,2,h)
    }
    fill('#141d2c',0,0,w,7)
    fill('#0e1929',0,176,w,16)
    fill('#65bed1',0,178,w,3)
  })
  return new THREE.MeshBasicMaterial({map})
}

// Chamfered corners catch the rim of the setting sun. Coordinates are
// unit-sized like BoxGeometry so both shapes share a glazing material.
function towerGeometry() {
  const c=.36, p=.5
  const ring=[[-c,p],[c,p],[p,c],[p,-c],[c,-p],[-c,-p],[-p,-c],[-p,c]]
  const verts=[],uvs=[],faces=[]
  for(let i=0;i<8;i++){
    const [x,z]=ring[i], [u,v]=ring[(i+1)%8], k=verts.length/3
    verts.push(x,-p,z,u,-p,v,u,p,v,x,p,z)
    const du=i%2===0?.72:.19
    uvs.push(0,0,du,0,du,1,0,1)
    faces.push(k,k+1,k+2,k,k+2,k+3)
    verts.push(0,p,0,x,p,z,u,p,v)
    uvs.push(.5,.5,x+.5,z+.5,u+.5,v+.5)
    faces.push(k+4,k+5,k+6)
  }
  const g=new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(verts,3))
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2))
  g.setIndex(faces)
  g.computeVertexNormals()
  return g
}

export function createCity(scene) {
  const random=rng(74231), pick=items=>items[Math.floor(random()*items.length)]
  const buildings=[], batches=[], falling=[], props=[]
  const cube=new THREE.BoxGeometry(), bevel=towerGeometry(), plane=new THREE.PlaneGeometry()
  const flat=-Math.PI/2
  const solid=new THREE.MeshLambertMaterial()
  const unlit=new THREE.MeshBasicMaterial({color:new THREE.Color(2.3,2.3,2.3)})
  const warning=new THREE.MeshBasicMaterial()
  const tmp=new THREE.Object3D()
  tmp.rotation.order='YXZ'
  // Build scene-wide instancing batches by material. Structures retain
  // references only to their own indices so their motion stays local.
  function batch(name,geo,mat,cast=false,receive=false) {
    const bucket={name,geo,mat,cast,receive,items:[]}
    batches.push(bucket)
    return bucket
  }
  function put(b,owner,col,x,y,z,w,h,d,yaw=0,rx=0,rz=0) {
    tmp.position.set(x,y,z)
    tmp.scale.set(w,h,d)
    tmp.rotation.set(rx,yaw,rz)
    tmp.updateMatrix()
    const item={bucket:b,index:b.items.length,matrix:tmp.matrix.clone(),col}
    b.items.push(item)
    if(owner) owner.parts.push(item)
    return item
  }
  const armor=batch('city · panel',cube,solid)
  const trim=batch('city · chamfer',bevel,solid)
  const lights=batch('city · luminous trim',cube,unlit)
  const beacons=batch('city · obstruction lights',cube,warning)
  const facades=[0,1,2].map(i=>batch('city · glass '+i,i===2?bevel:cube,glass(i),true))
  const signs=[0,1,2,3,4].map(i=>batch('city · sign '+i,plane,billboard(i)))
  const arcade=batch('city · arcade',plane,arcadeWindow())
  const leaves=batch('city · canopy',new THREE.IcosahedronGeometry(.5,0),solid)
  const glow=paint(96,96,c=>{
    const g=c.createRadialGradient(48,48,0,48,48,48)
    g.addColorStop(0,'#ffffffff')
    g.addColorStop(.12,'#ffffff99')
    g.addColorStop(.52,'#ffffff33')
    g.addColorStop(1,'#ffffff00')
    c.fillStyle=g;c.fillRect(0,0,96,96)
  })
  const fill=batch('city · light spills',plane,new THREE.MeshBasicMaterial({
    map:glow,blending:THREE.AdditiveBlending,transparent:true,opacity:.55,depthWrite:false
  }))
  const shadow=paint(128,128,(c,w,h)=>{
    c.filter='blur(6px)';c.fillStyle='#000';c.fillRect(14,14,w-28,h-28)
  })
  const contact=batch('city · contact',plane,new THREE.MeshBasicMaterial({
    map:shadow,transparent:true,opacity:.64,depthWrite:false, color:0x161830
  }))
  const pavement=paint(768,768,(c,w,h)=>{
    const r=rng(57)
    c.fillStyle='#3c4659';c.fillRect(0,0,w,h)
    for(let j=0;j<32;j++)for(let i=0;i<32;i++){
      const a=80+r()*16
      c.fillStyle=`rgb(${a},${a+9},${a+24})`;c.fillRect(i*24+1,j*24+1,23.5,23.5)
    }
    c.strokeStyle='#233149';c.lineWidth=4;c.strokeRect(2,2,w-4,h-4)
  })
  const paving=batch('city · sidewalks',cube,new THREE.MeshLambertMaterial({map:pavement}),false,true)
  const roads=['street','avenue','junction'].map(n=>batch('city · '+n,plane,streetSurface(n),false,true))
  const quay=0x28354b
  put(armor,null,quay,0,-2.35,0,EDGE*2,4,EDGE*2)
  // Seawalls and low railings leave the coastline visible from the road.
  for(const s of sides) {
    put(armor,null,0x627790,s*(EDGE-.4),.45,0,.8,1.3,EDGE*2)
    put(armor,null,0x627790,0,.45,s*(EDGE-.4),EDGE*2,1.3,.8)
    put(lights,null,0x429cbc,s*(EDGE-.4),1.14,0,.4,.12,EDGE*2)
    put(lights,null,0x429cbc,0,1.14,s*(EDGE-.4),EDGE*2,.12,.4)
  }
  for(let i=-4;i<=4;i++) {
    for(let j=-4;j<=4;j++) {
      put(roads[2],null,0xffffff,i*BLOCK,0,j*BLOCK,2*halfRoad(i),2*halfRoad(j),1,0,flat)
    }
    for(let j=-5;j<5;j++){
      const [a,b]=blockEnds(j)
      const road=roads[+(i===0)], width=halfRoad(i)
      put(road,null,0xffffff,i*BLOCK,0,(a+b)/2,2*width,b-a,1,0,flat)
      put(road,null,0xffffff,(a+b)/2,0,i*BLOCK,2*width,b-a,1,Math.PI/2,flat)
    }
  }

  function tree(x,z,size=1) {
    const h=(5+random()*2)*size
    const o={x,z,h,w:h*.93,d:h*.93,parts:[],alive:true}
    props.push(o)
    const top=pick([0x204453,0x24394b,0x36525b,0x325669,0x2a4b5b,0x724d67])
    put(armor,o,0x423648,x,h*.32,z,.38*size,h*.63,.38*size)
    put(leaves,o,top,x,h*.78,z,h*.87,h*.76,h*.79,random()*3,.27)
    put(leaves,o,top,x-h*.24,h*.64,z+h*.1,h*.61,h*.58,h*.67,random()*3,-.45)
    put(contact,o,0xffffff,x+.6,.22,z+.8,h,h,1,.5,flat)
  }

  function lamp(x,z,towards,alongZ,main) {
    const h=main?10.8:8.3
    const o={x,z,h,w:.7,d:.7,parts:[],alive:true}
    props.push(o)
    const pole=0x24324a, head=main?0x83ebff:0xffddaa, len=main?4:2.4
    const dx=alongZ?towards:0,dz=alongZ?0:towards
    const yaw=alongZ?0:Math.PI/2
    put(armor,o,pole,x,h/2,z,.21,h,.21)
    put(armor,o,0x506380,x,.9,z,.45,1.5,.45)
    put(armor,o,pole,x+dx*len*.48,h,z+dz*len*.48,len+.4,.26,.48,yaw)
    put(lights,o,head,x+dx*len*.7,h-.15,z+dz*len*.7,len*.58,.12,.41,yaw)
    if(main) {
      put(lights,o,0x44caed,x,h-.8,z,.26,3.4,.26)
      put(fill,o,0x77dcff,x+dx*len*.69,h-.3,z+dz*len*.69,8,3,1,yaw)
      put(fill,o,0x319cc2,x+dx*len,.025,z+dz*len,8,19,1,yaw,flat)
    }
  }

  function streetscape(side,alongZ,road,lo,hi) {
    if(Math.abs(road)===5) return
    const main=road===0, width=halfRoad(road)
    const curb=BLOCK*road + side*width, mid=(lo+hi)/2, span=hi-lo
    const point=(a,b)=>alongZ?[curb+side*a,b]:[b,curb+side*a]
    const line=(batch,col,off,y,w,h,l)=>{
      const [x,z]=point(off,mid)
      put(batch,null,col,x,y,z,w,h,l,alongZ?0:Math.PI/2)
    }
    line(armor,0xa6a9ae,.21,.14,.42,.28,span-.85)
    if(main) {
      line(lights,0x34ccff,.22,.3,.23,.08,span-.95)
      line(armor,0x1d3145,4.8,.37,1.5,.57,span-18)
      line(lights,0x217d9e,4.02,.51,.1,.1,span-18)
      for(let j=0;j<7;j++) {
        const [x,z]=point(.68,lo+7+j*(span-14)/6)
        put(armor,null,0x344361,x,.73,z,.35,1.18,.35)
        put(lights,null,0xffbf63,x,1.14,z,.37,.21,.37)
      }
    }
    const n=main?4:2
    for(let j=0;j<n;j++) {
      lamp(...point(1.15,lo+(j+.5)*span/n),-side,alongZ,main)
      if(main || random()<.42)tree(...point(main?4.8:3.2,lo+(j+.81)*span/n))
    }
  }

  function park(x,z,w,d) {
    const grass=pick([0x205553,0x20595b,0x2b554f])
    for(const s of sides) {
      put(armor,null,grass,x+s*w*.22,.25,z,w*.36,.15,d*.76)
      for(let i=-1;i<=1;i++)tree(x+s*w*(.2+random()*.08),z+i*d*.24,1+random()*.65)
    }
  }

  function makeBuilding(x,z,w,d,h,style,face,feature) {
    const o={x,z,w,d,h,alive:true,hp:1,parts:[]}
    buildings.push(o)
    const cladding=pick(panels), tint=pick(glassTints), accent=pick(neon)
    const body=facades[style], details=style===2?trim:armor
    const box=(b,c,y,width,height,depth,dx=0,dz=0)=>put(b,o,c,x+dx,y,z+dz,width,height,depth)
    const main=(y,sx,sy,sz)=>box(body,tint,y+sy*.5,sx,sy,sz)
    const light=(y,width,height,depth,dx=0,dz=0)=>box(lights,accent,y,width,height,depth,dx,dz)
    // Shadows at the plinth remain visible when dynamic shadows are off.
    put(contact,null,0xffffff,x,.225,z,w*1.57,d*1.57,1,0,flat)
    const base=h>55?8.2:4.5
    main(0,w,base,d)
    box(details,cladding,base,w+.74,.85,d+.74)
    if(random()<.78){
      if(style===2)box(trim,0x9ad1e3,base-.57,w+.55,.19,d+.55)
      else light(base-.57,w+.55,.19,d+.55)
    }
    let width=w-.95, depth=d-.95
    if(feature===1 || feature===3) {
      // Waterfront landmarks with terraced crowns and a blade antenna.
      const cuts=[.54,.76,.905,1]
      let y=base
      for(let j=0;j<cuts.length;j++) {
        let top=h*cuts[j]
        main(y,width,top-y,depth)
        box(details,cladding,top-.9,width+.6,1.7,depth+.6)
        if(style===2)box(trim,0x9ad1e3,top-.02,width+.71,.3,depth+.71)
        else light(top-.06,width+.55,.22,depth+.55)
        if(j<3){width*=.80;depth*=.82}
        y=top
      }
      for(const s of sides) {
        const offset=s*(w*.5-1.6)
        box(armor,cladding,h*.41,2.3,h*.82,3.6,offset)
        light(h*.407,.38,h*.8,3.8,offset)
      }
    } else if(feature===2) {
      // Two pylons, joined above an open atrium.
      const leg=width*.34
      for (const side of sides) {
        const pos=side*width*.33
        box(body,tint,(h+base)/2,leg,h-base,depth,pos)
        box(armor,cladding,(h+base)*.5,1.2,h-base,depth+.64,pos+side*leg*.38)
        light((h+base)*.5,.4,h-base,depth+.81,pos+side*leg*.38)
      }
      for(const top of [h*.37,h*.75,h-7]){
        box(armor,cladding,top,width+.42,6,depth+.36)
        light(top-2.7,width+.68,.6,depth+.54)
      }
    } else {
      if(h>73 && random()<.53) {
        const mid=h*(.49+.32*random())
        main(base,width,mid-base,depth)
        box(details,cladding,mid,width+.6,1.65,depth+.6)
        width*=.81
        depth*=.84
        main(mid,width,h-mid,depth)
      } else main(base,width,h-base,depth)
      if(style===0) {
        for(const s of sides) {
          for(const end of sides) {
            box(armor,cladding,(h+base)/2,1.4,h-base,1.42,s*(width*.45),end*(depth*.5-.28))
            if(h>65)light((h+base)/2,.32,h-base,.36,s*(width*.45),end*(depth*.5+.44))
          }
        }
      } else if(style===1) {
        const n=Math.floor(h/18)
        for(let i=1;i<=n;i++) {
          const y=base+i*((h-base)/(n+1))
          box(armor,cladding,y,width+.62,.87,depth+.62)
        }
      } else {
        for(const s of sides) {
          box(armor,cladding,(h+base)*.5,1.15,h-base,depth*.086,s*(width*.5-.38))
          light((h+base)*.5,1.25,h-base,.38,s*(width*.5-.38))
        }
      }
    }
    box(details,cladding,h,width+.5,.85,depth+.5)
    if(h>72 || random()<.26) {
      if(style===2)box(trim,0x9ad1e3,h-.57,width+.46,.28,depth+.46)
      else light(h-.57,width+.46,.28,depth+.46)
    }
    const cap=h>70?5:2
    box(details,cladding,h+cap*.5,width*.51,cap,depth*.46)
    box(armor,0x1c293f,h+cap+.18,width*.4,.42,depth*.36)
    if(h>64){
      const mast=feature?25:3+random()*10
      box(armor,0x505d70,h+cap+mast*.5,.51,mast,.51)
      box(beacons,0xf43832,h+cap+mast,1,.8,1)
      if(feature) {
        box(armor,cladding,h+cap+mast*.3,2.1,mast*.59,2.1)
        box(lights,accent,h+cap+mast*.6,2.5,1.4,2.5)
      }
    }
    // Glass arcade doors and fins face the nearest street.
    const axis=face[0]!==0, span=axis?d:w, reach=(axis?w:d)/2, yaw=Math.atan2(face[0],face[1])
    const front=(batch,col,y,u,v,depth,offset=0,extrude=0) =>
      put(batch,o,col,x+face[0]*(reach+extrude)+face[1]*offset,y,
        z+face[1]*(reach+extrude)-face[0]*offset,u,v,depth,yaw)
    front(arcade,0xffffff,2.1,span*.45,3.86,1,0,.22)
    front(armor,cladding,4.2,span*.54,.46,2.54)
    front(lights,accent,4.03,span*.50,.17,.12,0,1.31)
    for(const s of sides)front(armor,cladding,2.03,.65,4.06,1.56,s*span*.22)
    if((feature===3 || random()<(Math.min(Math.abs(x),Math.abs(z))<67?.57:.12)) && h>=23) {
      const sw=Math.min(9,span*.29,(h-base-2)/3)
      const offset=pick(sides)*span*.22, y=base+sw*1.5+1
      front(armor,0x1e2843,y,sw+.48,sw*3+.52,1.62,offset,.15)
      front(pick(signs),0xffffff,y,sw,sw*3,1,offset,1.0)
    }
  }

  // Four parcels per block, with lower lots along the path of the sun.
  for(let i=-5;i<5;i++)for(let j=-5;j<5;j++) {
    const [x0,x1]=blockEnds(i), [z0,z1]=blockEnds(j)
    const sx=(x1-x0)/2, sz=(z1-z0)/2
    put(paving,null,0xffffff,x0+sx,-.2,z0+sz,2*sx,.76,2*sz)
    streetscape(1,true,i,z0,z1)
    streetscape(-1,true,i+1,z0,z1)
    streetscape(1,false,j,x0,x1)
    streetscape(-1,false,j+1,x0,x1)
    for(const a of sides)for(const b of sides) {
      const x=x0+sx*(1+a*.5), z=z0+sz*(1+b*.5)
      const closeX=Math.abs(x)<66, closeZ=Math.abs(z)<66
      const facing=closeX || (!closeZ && random()<.5)?[a,0]:[0,b]
      const waterfront=Math.max(Math.abs(x),Math.abs(z))>618
      const feature=(
        (x===49.75 && z===180) || (x===-240 && z===-320) || (x===380 && z===-103.25) ? 1 :
        (x===-103.25 && z===240) || (x===103.25 && z===-240) || (x===-380 && z===380) ? 2 :
        (x===-49.75 && z===240) || (x===49.75 && z===320) ? 3 : 0
      )
      if(!feature && (random()<(waterfront?.31:.082) || (closeX&&closeZ))) {
        park(x,z,sx,sz)
        continue
      }
      const w=Math.floor(Math.min(closeX?32:sx-13,25+random()*21))
      const d=Math.floor(Math.min(closeZ?32:sz-13,26+random()*21))
      const density=Math.exp(-(x*x+(z+100)*(z+100))/270000)
      let h=Math.round(15+random()**1.65*(31+density*120))
      if(waterfront)h=Math.min(h,37)
      if(x<0 && Math.abs(x+.18*(350-z))<41 && z<210) h=Math.min(h,19+Math.abs(250-z)*.055)
      if(feature) h=[0,150,119,78][feature]
      makeBuilding(x,z,w,d,h,feature===1?2:Math.floor(random()*3),facing,feature)
    }
  }

  const white=new THREE.Color()
  for(const bucket of batches) {
    const {items,geo,mat}=bucket
    const mesh=bucket.mesh=new THREE.InstancedMesh(geo,mat,items.length)
    mesh.name=bucket.name
    mesh.castShadow=bucket.cast
    mesh.receiveShadow=bucket.receive
    for(const {index,matrix,col} of items) {
      mesh.setMatrixAt(index,matrix)
      mesh.setColorAt(index,white.set(col))
    }
    scene.add(mesh)
    delete bucket.items
  }

  const rubble=new THREE.InstancedMesh(cube,solid,buildings.length*11)
  rubble.name='city · debris'
  rubble.frustumCulled=false
  rubble.count=0
  scene.add(rubble)
  const debrisColors=[0x344054,0x253249,0x465365,0x3d4c69,0x687885]
  function fracture(o) {
    o.slabs=[]
    for(let i=0;i<11;i++) {
      const size=i===0?.82:.12+random()*.26
      const angle=i*2.4
      const spread=i===0?0:.33+random()*.22
      o.slabs.push({
        index:rubble.count, size, height:1.15+random()*1.92,
        dx:Math.cos(angle)*spread, dz:Math.sin(angle)*spread,
        spin:random()*2, tilt:(random()-.5)*(i===0?.13:.67),
        lift:i===0?0:Math.min(24,o.h*.74)*(.28+random()*.72),
        delay:random()*.22
      })
      rubble.setMatrixAt(rubble.count,below)
      rubble.instanceMatrix.addUpdateRange(rubble.count*16,16)
      rubble.setColorAt(rubble.count++,white.set(pick(debrisColors)))
    }
    rubble.instanceMatrix.needsUpdate=true
    rubble.instanceColor.needsUpdate=true
  }
  function settle(o,t) {
    for(const b of o.slabs){
      const u=THREE.MathUtils.clamp((t-b.delay)/.75,0,1)
      const arc=4*u*(1-u)
      const radius=.48+u*.52+arc*.49
      tmp.position.set(o.x+o.w*b.dx*radius,.21+b.lift*arc,o.z+o.d*b.dz*radius)
      tmp.rotation.set(b.tilt+arc*b.spin,b.spin+arc*.87,b.tilt*.7+arc*.45)
      tmp.scale.set(o.w*b.size,b.height,o.d*b.size*.65)
      tmp.updateMatrix()
      rubble.setMatrixAt(b.index,tmp.matrix)
      rubble.instanceMatrix.addUpdateRange(b.index*16,16)
    }
    rubble.instanceMatrix.needsUpdate=true
  }
  const movement=new THREE.Matrix4(), composed=new THREE.Matrix4()
  const below=new THREE.Matrix4().makeTranslation(0,-550,0)
  function pose(o,transform) {
    for(const {index,bucket,matrix} of o.parts) {
      const mesh=bucket.mesh
      mesh.setMatrixAt(index,transform?composed.multiplyMatrices(transform,matrix):matrix)
      mesh.instanceMatrix.addUpdateRange(index*16,16)
      mesh.instanceMatrix.needsUpdate=true
    }
  }
  function fallPose(o) {
    const t=o.collapse
    tmp.rotation.set(o.tilt*t,o.yaw*t,o.yaw*.5*t)
    tmp.scale.setScalar(1)
    tmp.position.set(o.x+Math.sin(53*t)*.17,-(o.h+32)*t*t,o.z)
    tmp.updateMatrix()
    movement.makeTranslation(-o.x,0,-o.z).premultiply(tmp.matrix)
    pose(o,movement)
  }
  // The camera only spans a few city lots. Reject everything beyond that
  // rectangle before intersecting the view segment against individual slabs.
  // Hide the entire assembly, keeping collision bounds and HP independent.
  const occluders=[...buildings,...props]
  for(const o of occluders){
    const margin='hp' in o ? .87 : .38
    o.x0=o.x-o.w*.5-margin; o.x1=o.x+o.w*.5+margin
    o.z0=o.z-o.d*.5-margin; o.z1=o.z+o.d*.5+margin
    o.y1=o.h+('hp' in o ? 3.5 : 1)
    o.hidden=false
  }
  function occlude(cam,focus) {
    const x0=Math.min(cam.x,focus.x),x1=Math.max(cam.x,focus.x)
    const z0=Math.min(cam.z,focus.z),z1=Math.max(cam.z,focus.z)
    const y0=Math.min(cam.y,focus.y)
    const ix=1/(focus.x-cam.x || 1e-12)
    const iy=1/(focus.y-cam.y || 1e-12)
    const iz=1/(focus.z-cam.z || 1e-12)
    for(const o of occluders) {
      if(!o.alive && !o.slabs)continue
      let hidden=false
      if(x0<=o.x1 && x1>=o.x0 && z0<=o.z1 && z1>=o.z0 && y0<=o.y1) {
        const a=(o.x0-cam.x)*ix, b=(o.x1-cam.x)*ix
        const c=(o.z0-cam.z)*iz, d=(o.z1-cam.z)*iz
        const e=-cam.y*iy, f=(o.y1-cam.y)*iy
        const start=Math.max(0,Math.min(a,b),Math.min(c,d),Math.min(e,f))
        const end=Math.min(1,Math.max(a,b),Math.max(c,d),Math.max(e,f))
        hidden=start<=end
      }
      if(hidden!==o.hidden) {
        if(!hidden && o.slabs)fallPose(o)
        else pose(o,hidden?below:null)
        o.hidden=hidden
      }
    }
  }
  function damage(x,y,z,radius,power=1) {
    const result=[], rr=radius*radius
    for(const o of buildings) {
      if(!o.alive)continue
      const dx=Math.max(0,Math.abs(o.x-x)-o.w*.5)
      const dz=Math.max(0,Math.abs(o.z-z)-o.d*.5)
      const dy=Math.max(0,y-o.h,-y)
      if(dx*dx+dz*dz+dy*dy>rr)continue
      o.hp-=power
      if(o.hp>1e-6)continue
      o.alive=false
      o.collapse=0
      o.tilt=(random()-.5)*.32
      o.yaw=(random()-.5)*.21
      fracture(o)
      falling.push(o)
      result.push(o)
    }
    for(const p of props) {
      if(p.alive && (p.x-x)**2+(p.z-z)**2+Math.max(0,y-p.h)**2<=rr) {
        p.alive=false
        pose(p,below)
      }
    }
    return result
  }
  function update(dt,time) {
    warning.color.setScalar(1.5+Math.pow(Math.max(0,Math.sin(time*3.6)),12)*4)
    for(let i=falling.length-1;i>=0;i--) {
      const o=falling[i]
      const t=o.collapse+=dt/(.82+Math.sqrt(o.h)*.075)
      if(!o.hidden || t>=1)settle(o,t)
      if(t>=1) {
        pose(o,below)
        o.slabs=null
        falling.splice(i,1)
      } else if(!o.hidden)fallPose(o)
    }
  }
  function reset() {
    falling.length=0
    rubble.count=0
    for(const o of occluders){
      if(!o.alive || o.hidden)pose(o)
      o.hidden=false
      o.alive=true
      if('hp' in o){o.hp=1;o.slabs=null}
    }
  }
  return {buildings,damage,update,reset,occlude}
}
