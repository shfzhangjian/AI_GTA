import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// The two races use a shared set of soft, candy-coloured 3D toys.
const {PI, sin, cos, abs} = Math
const syrup = ['#ff4964','#9a76ff','#ffae29','#30d6b9','#67b8ff']
const light = ['#ffb7cf','#eed6ff','#ffdf75','#a0f6cf','#aeeeff']
const cream = '#ffefcf', white = '#fff9ed', cocoa = '#5d3648'
const sat = x=>Math.max(0,Math.min(1,x))
export const roadX = (s,kart)=>kart ? 18*sin(s/36)+6*sin(s/19)+7*cos(s/49)-7 : 2.2*sin(s/38)
export const roadY = (s,kart)=>kart ? 2.5*sin(s/44)+1.5*cos(s/26)-1.5 : 1.35*sin(s/29)
export const slope = (s,kart)=>(roadX(s+1,kart)-roadX(s-1,kart))/2
export const curve = (s,kart)=>(slope(s+1,kart)-slope(s-1,kart))/2

export function makeRaceArt(canvas, kart, length, racers, items) {
  let seed = kart ? 167 : 773
  function random(){seed=seed*16807%2147483647;return seed/2147483647}
  const renderer = new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
  const camera = new T.PerspectiveCamera(52,1,.1,370)
  const scene = new T.Scene()
  const skyColor = kart ? '#fff6d4' : '#ffe2d6'
  scene.background = new T.Color(skyColor)
  scene.fog = new T.Fog(skyColor, 40, kart ? 152 : 138)
  const ambient = new T.HemisphereLight('#fffaf6','#ffbebc',1.76)
  const sun = new T.DirectionalLight('#fff1df',2.01)
  sun.position.set(-7,13,6)
  const rim = new T.DirectionalLight('#fff5ff',0.76)
  rim.position.set(4,3,-7)
  scene.add(ambient,sun,rim)
  const mats = new Set(), geos = new Set(), reusable = new Map()
  const poly = g=>{geos.add(g);return g}
  const material = m=>{mats.add(m);return m}
  const tint = material(new T.MeshStandardMaterial({vertexColors:true,roughness:.45,metalness:0}))
  const pastel = material(new T.MeshBasicMaterial({vertexColors:true}))
  const ballGeo = poly(new T.SphereGeometry(1,20,14))
  const faceGeo=poly(new T.SphereGeometry(1,38,26))
  const ovalGeo = poly(new T.SphereGeometry(1,10,7))
  const coneGeo = poly(new T.CylinderGeometry(1,1,1,16))
  const cubeGeo = poly(new T.BoxGeometry(1,1,1))
  function rounded(w,h,d,r){
    const key = [w,h,d,r].join()
    if (!reusable.has(key)) reusable.set(key,poly(new RoundedBoxGeometry(w,h,d,2,r)))
    return reusable.get(key)
  }
  function shape(type) {
    const s=new T.Shape()
    if(type==='star'){
      for(let i=0;i<10;i++){
        const r=i%2?.56:1, angle=PI/2+i*PI/5
        s[i?'lineTo':'moveTo'](r*cos(angle),r*sin(angle))
      }
    }else{
      s.moveTo(0,-.8)
      s.bezierCurveTo(-1.9,.28,-.62,1.28,0,.57)
      s.bezierCurveTo(.62,1.28,1.9,.28,0,-.8)
    }
    s.closePath()
    const g = new T.ExtrudeGeometry(s,{depth:.15,bevelThickness:.14,bevelSize:.12,bevelSegments:3,curveSegments:8})
    g.translate(0,0,-.075)
    return poly(g)
  }
  const starGeo=shape('star'), heartGeo=shape('heart')
  const hoopGeo=poly(new T.TorusGeometry(1,.17,10,28))
  const smileGeo=poly(new T.TorusGeometry(1,.18,6,14,PI))
  const group=(parent,x=0,y=0,z=0)=>{
    const g = new T.Group()
    g.position.set(x,y,z)
    parent?.add(g)
    return g
  }
  const mesh=(parent,geo,mat,x=0,y=0,z=0)=>{
    const obj=new T.Mesh(geo,mat)
    obj.position.set(x,y,z)
    parent?.add(obj)
    return obj
  }
  // Bake all the pieces of one joint into one coloured mesh for fast drawing.
  function toy(builder,mat=tint){
    const pos=[],norm=[],col=[],indices=[]
    const matrix=new T.Matrix4(),normal=new T.Matrix3(),q=new T.Quaternion(),v=new T.Vector3()
    const color=new T.Color(),angles=new T.Euler(),at=new T.Vector3(),size=new T.Vector3()
    function add(g,c,x,y,z,w=1,h=1,d=1,ax=0,ay=0,az=0){
      const origin=pos.length/3
      q.setFromEuler(angles.set(ax,ay,az))
      matrix.compose(at.set(x,y,z),q,size.set(w,h,d))
      normal.getNormalMatrix(matrix)
      const p=g.attributes.position,n=g.attributes.normal
      color.set(c)
      for(let i=0;i<p.count;i++){
        v.fromBufferAttribute(p,i).applyMatrix4(matrix)
        pos.push(v.x,v.y,v.z)
        v.fromBufferAttribute(n,i).applyMatrix3(normal).normalize()
        norm.push(v.x,v.y,v.z)
        col.push(color.r,color.g,color.b)
      }
      if (g.index) for(const i of g.index.array) indices.push(i+origin)
      else for(let i=0;i<p.count;i++) indices.push(i+origin)
    }
    const ball=(...a)=>add(ballGeo,...a)
    const oval=(...a)=>add(ovalGeo,...a)
    const block=(c,x,y,z,w,h,d,r=0,...angles)=>r ? add(rounded(w,h,d,r),c,x,y,z,1,1,1,...angles) : add(cubeGeo,c,x,y,z,w,h,d,...angles)
    const pipe=(c,x,y,z,r,h,...rot)=>add(coneGeo,c,x,y,z,r,h,r,...rot)
    builder({add,ball,oval,block,pipe})
    const g = poly(new T.BufferGeometry())
    for(const [id,data] of [['position',pos],['normal',norm],['color',col]])g.setAttribute(id,new T.Float32BufferAttribute(data,3))
    g.setIndex(indices)
    return mesh(null,g,mat)
  }
  function copy(m,parent,x,y,z,scale=1,turn=0){
    const obj=mesh(parent,m.geometry,m.material,x,y,z)
    obj.scale.setScalar(scale)
    obj.rotation.y=turn
    return obj
  }

  // A radial contact shadow keeps jumping height legible on either track.
  const raw=document.createElement('canvas'); raw.width=raw.height=96
  const ctx=raw.getContext('2d'), grad=ctx.createRadialGradient(48,48,0,48,48,47)
  grad.addColorStop(0,'#53244caa'); grad.addColorStop(.52,'#72255766'); grad.addColorStop(1,'#8c3e7200')
  ctx.fillStyle=grad;ctx.fillRect(0,0,96,96)
  const shadowTexture=new T.CanvasTexture(raw)
  shadowTexture.colorSpace=T.SRGBColorSpace
  const shadowMat=material(new T.MeshBasicMaterial({map:shadowTexture,transparent:true,depthWrite:false}))
  const shadowPlane=poly(new T.PlaneGeometry(1,1))
  function shadow(parent,w,d,height=.033){
    const o=mesh(parent,shadowPlane,shadowMat,0,height,0)
    o.scale.set(w,d,1)
    o.rotation.x=-PI/2
    return o
  }
  // Soft gradient sky with floating candy islands in the distance.
  const skyMat=material(new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms:{bottom:{value:new T.Color(skyColor)},top:{value:new T.Color(kart?'#63cdff':'#8ad8ff')}},
    vertexShader:'varying float vy;void main(){vy=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying float vy;uniform vec3 bottom,top;void main(){gl_FragColor=vec4(mix(bottom,top,smoothstep(-.08,.39,vy)),1.);
      #include <colorspace_fragment>
    }`
  }))
  const sky=mesh(scene,ballGeo,skyMat)
  sky.scale.setScalar(290)
  const roadHalf=kart?8:6.75
  const X=s=>roadX(s,kart), Y=s=>roadY(s,kart)
  function align(o,s,x){
    o.position.set(X(s)+x,Y(s),-s)
    o.rotation.x=Math.atan((Y(s+1)-Y(s-1))/2)
    return o
  }
  // Sprinkles and ripples use small seamless maps, independent of track length.
  const maps=[]
  function surface(water=false) {
    const sheet=document.createElement('canvas')
    sheet.width=sheet.height=512
    const ctx=sheet.getContext('2d')
    ctx.fillStyle=water?(kart?'#65ddea':'#fadddc'):'#fff'
    ctx.fillRect(0,0,512,512)
    const samples=water?(kart?137:43):(kart?2850:311)
    let local=7547
    const rnd=()=>((local=local*16807%2147483647)/2147483647)
    for(let i=0;i<samples;i++){
      const x=rnd()*512,y=rnd()*512
      const r=water?(kart?4+rnd()*21:16+rnd()*45):kart?.75+rnd():1.66+rnd()*3.72
      const d=water?(kart?.14:.39):kart?.87:.51
      const a=water?0:(rnd()-.5)*2.4
      if(water)ctx.fillStyle=kart?(rnd()<.5?'#88ffff92':'#effffb73'):'#fffdf528'
      else ctx.fillStyle=kart?'#725d8d41':(rnd()<.5?'#ed454a2a':'#ff7f052e')
      for(let u=x-r<0?1:0;u>=(x+r>512?-1:0);u--)for(let v=y-r<0?1:0;v>=(y+r>512?-1:0);v--){
        ctx.beginPath()
        ctx.ellipse(x+u*512,y+v*512,r,r*d,a,0,2*PI)
        ctx.fill()
      }
    }
    const map=new T.CanvasTexture(sheet)
    map.colorSpace=T.SRGBColorSpace
    map.wrapS=map.wrapT=T.RepeatWrapping
    map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy())
    maps.push(map)
    return material(new T.MeshBasicMaterial({vertexColors:true,map,side:T.DoubleSide}))
  }
  const floor=surface(),sea=surface(true)
  // Continuous curved road, frosted kerbs, lane seams, and a checkerboard finish.
  function ribbon(start,end,left,right,height,palette,step=2,drop=0,mat=pastel){
    const pos=[],col=[],indices=[],tex=[],uv=new T.Color()
    for(let i=0,s=start;s<end;i++,s+=step){
      const s1=Math.min(end,s+step)
      const offset=pos.length/3
      for(const at of [s,s1]){
        pos.push(X(at)+left,Y(at)+height,-at,X(at)+right,Y(at)+height-drop,-at)
        if(mat.map)tex.push(left/16,at/16,right/16,at/16)
      }
      uv.set(palette[i%palette.length])
      for(let j=0;j<4;j++) col.push(uv.r,uv.g,uv.b)
      indices.push(offset,offset+1,offset+2,offset+2,offset+1,offset+3)
    }
    const g=poly(new T.BufferGeometry())
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('color',new T.Float32BufferAttribute(col,3))
    if(tex.length)g.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
    g.setIndex(indices)
    mesh(scene,g,mat)
  }
  const lo=-94, hi=length+130, edge=roadHalf
  ribbon(lo,hi,-edge,edge,0,kart?['#8980c2']:['#ffb994','#ffc199'],4,0,floor)
  pastel.side=T.DoubleSide
  const borders=kart?['#ff6291','#fffde2']:['#fffde3','#ff709d']
  for(const dir of [-1,1]){
    ribbon(lo,hi,dir*edge-.46,dir*edge+.46,.015,borders,2)
    ribbon(lo,hi,dir*edge-.46,dir*edge+.46,.55,borders,2)
    ribbon(lo,hi,dir*edge-dir*.46,dir*edge-dir*.45,.56,borders,2,.58)
    ribbon(lo,hi,dir*edge-.48,dir*edge+.48,-.005,['#c75c89'],2,1.25)
    const seam=dir*(edge-.81)
    ribbon(lo,hi,seam-.07,seam+.07,.014,[white])
  }
  if(!kart){
    for(const lane of [-1.5,-.5,.5,1.5]) {
      const x=lane*2.7
      ribbon(lo,hi,x-.068,x+.068,.014,['#fff3c8'])
    }
    for(const lane of [-1,1]) {
      const x=lane*2.7
      ribbon(lo,hi,x-1.27,x+1.27,.008,['#ffb18b','#ffb895'],4,0,floor)
    }
  }else{
    ribbon(lo,hi,-.095,.095,.016,['#e9e7ff','#8980c2'],4)
    for(const dir of [-1,1]){
      const x=dir*(edge-1.2)
      ribbon(lo,hi,x-.2,x+.2,.015,['#af9de4'])
    }
  }
  for(const s of [-1.4,length]){
    const width=2*(edge-.47)/22
    for(let i=0;i<22;i++){
      const left=-edge+.47+i*width
      ribbon(s-.6,s+.6,left,left+width,.025,i%2?[white,cocoa]:[cocoa,white],.6)
    }
  }
  ribbon(lo,hi,-130,130,-1.3,['#ffffff'],6,0,sea)
  const arch=toy(({ball,pipe,add,block})=>{
    for(const side of [-1,1]){
      for(let i=0;i<10;i++)pipe(i%2?'#ff6199':white,side*edge,i*.68+.34,0,.46,.68)
      ball('#ffce45',side*edge,6.8,0,.72,.72,.72)
      add(starGeo,'#ffeb63',side*edge,8.05,0,.95,.95,.95)
    }
    block('#e23c71',0,6.65,0,edge*1.92,1.45,.55,.21)
    for(let i=-5;i<=5;i++)add(starGeo,'#fff4ae',i*1.1,6.65,.39,.35,.35,.35)
  })
  align(copy(arch,scene,0,0,0),length,0)
  // The scenery uses a seeded layout so each lap is consistent.
  const cloud=toy(({oval})=>{
    oval(white,0,0,0,3.1,.96,1.3)
    oval(white,-.85,.48,0,1.15,1.2,1.25)
    oval(white,.63,.67,0,1.42,1.49,1.37)
  },pastel)
  const hillShapes=['#8ddfa2','#b4eaa0','#ffc7c3','#ac9beb','#febbce','#f7dfa6'].map(c=>toy(({oval})=>{
    oval(c,0,0,0,6,11,6)
    oval(white,0,8.9,0,3.76,2.91,3.76)
    for(let i=0;i<7;i++)oval(white,3.1*cos(i*.9),8.37,3.1*sin(i*.9),1,1.35,1)
  }))
  const trees=syrup.map((c,k)=>toy(({oval,pipe,add})=>{
    pipe(cream,0,1,0,.24,4)
    if(kart){
      oval('#7bde98',0,.1,0,2.43,.91,2.43)
      oval(c,0,3.2,0,1.92,1.94,1.92)
      oval(light[k],0,4.96,0,1.26,1.1,1.26)
      oval('#f54a67',0,6.18,0,.53,.53,.53)
      oval('#69cd8b',.33,6.62,0,.26,.52,.21,0,0,-.79)
    }else{
      pipe(c,0,4,0,1.85,.54,PI/2)
      for(let i=0;i<31;i++){
        const angle=i*.29,r=.14+i*.046
        oval(white,r*cos(angle),4+r*sin(angle),.29,.24,.24,.16)
      }
      add(hoopGeo,light[k],0,4,0,1.76,1.76,2.1)
    }
  }))
  const bonbons=syrup.map((c,k)=>toy(({oval,pipe,add})=>{
    oval(c,0,1.2,0,1.26,1.26,1.26)
    pipe(light[k],0,1.2,0,1.32,.75,0,0,PI/2)
    for(const side of [-1,1]) {
      oval(light[k],1.51*side,1.2,0,.62,1,.72)
      oval(c,1.16*side,1.2,0,.27,.56,.56)
    }
    add(heartGeo,white,0,1.1,1.32,.48,.48,.48)
  }))
  const flag=toy(({pipe,oval,add,block})=>{
    pipe(cream,0,1.75,0,.087,3.7)
    oval('#ffd33a',0,3.65,0,.2,.2,.2)
    block('#ff578a',.74,2.9,0,1.52,1.02,.09,.04)
    for(const dir of [-1,1])add(starGeo,white,.76,2.93,.06*dir,.32,.32,.32)
  })
  for(let dir of [-1,1]){
    for(let s=lo;s<hi;s+=7){
      const x=X(s)+dir*(edge+5+random()*8)
      if(!kart)copy(cloud,scene,x,Y(s)-2.15,-s,1.2)
      if(random()<.54) copy(trees[Math.floor(random()*5)],scene,x,Y(s)-1.62,-s,.7+random()*.8,-dir*.43)
      else copy(bonbons[Math.floor(random()*5)],scene,x,Y(s)-1.64,-s,.63+random()*.75,-dir*.28)
    }
    for(let s=-50;s<hi;s+=15){
      const x=X(s)+dir*(30+random()*28)
      copy(hillShapes[(kart?0:2)+Math.floor(random()*4)],scene,x,-6,-s,1+random()*1.4)
      copy(cloud,scene,x*1.2,10+random()*13,-s-12,1+random()*2.2)
      copy(flag,scene,X(s)+dir*(edge+.13),Y(s),-s,.93,dir<0?PI+.26:-.26)
    }
  }

  // Drifting balloons and pennants make turns and checkpoints visible from afar.
  const balloon=toy(({ball,block,pipe,add})=>{
    block('#c37d47',0,0,0,1.58,1.07,1.51,.19)
    block('#ffce68',0,.46,0,1.68,.26,1.58,.075)
    for(const side of [-1,1])for(const edge of [-1,1])pipe(cocoa,side*.78,1.34,edge*.66,.046,2.1,0,0,-side*.05)
    for(let j=0;j<8;j++){
      const a=j*PI/4
      ball(j%2===0?'#ff6490':cream,1.32*cos(a),4.72,1.32*sin(a),1.2,2.99,1.2)
    }
    ball('#ff4375',0,7.68,0,.51,.241,.51)
    add(heartGeo,'#fff3cc',0,4.8,2.48,.79,.79,.79)
  })
  const balloons=[]
  for(let s=-32,i=0;s<hi;s+=83,i++){
    const dir=i%2?1:-1
    balloons.push(copy(balloon,scene,X(s)+dir*(edge+16),7.8+i%3,-s,.84+.13*(i%2),-dir*.37))
  }
  function driver(index){
    const c=syrup[index], l=light[index]
    const base=group(scene), shade=shadow(base,kart?3.7:2.55,kart?4.9:1.95)
    const body=group(base)
    const suit=group(body,0,kart?.91:0,kart?.13:0)
    suit.rotation.y=PI
    if(kart) suit.scale.setScalar(.8)
    const head=toy(({ball,oval,add})=>{
      ball(c,0,.83,0,.655,.63,.55)
      ball(l,0,.74,.13,.56,.48,.495)
      ball(c,0,1.65,0,.89,.855,.755)
      // Cream face, chocolate eyes, rosy cheeks.
      add(faceGeo,l,0,1.63,.199,.831,.756,.644)
      add(faceGeo,'#fff4dc',0,1.61,.28,.779,.684,.642)
      for(const side of [-1,1]){
        ball(cocoa,side*.29,1.66,.876,.076,.116,.054)
        oval(white,side*.29-.018,1.703,.924,.021,.027,.017)
        oval('#ff95a2',side*.46,1.47,.795,.113,.064,.053,0,side*.41)
        oval(c,side*.62,2.175,-.067,.239,.251,.21)
        oval(l,side*.62,2.18,.062,.162,.167,.103)
        oval(white,side*.45,1.21,-.477,.266,.158,.144,0,0,side*.68)
        oval(white,side*.53,.976,-.458,.236,.138,.126,0,0,side*.13)
        for(const h of [1.53,1.91])oval(l,side*.48,h,-.62,.05,.093,.053,0,0,side*.43)
      }
      oval(l,0,2.18,-.594,.057,.1,.058)
      for(const side of [-1,1])oval(l,side*.355,2.372,.071,.053,.074,.033,0,0,side*.31)
      add(smileGeo,cocoa,0,1.55,.924,.095,.078,.128,0,0,PI)
      // Leaf crown and tiny blossom.
      for(let j=0;j<5;j++){
        const a=j*PI/2.5
        oval(j%2?'#47c77d':'#8be070',.31*cos(a),2.437,.31*sin(a),.42,.111,.181,0,-a,-.13)
      }
      oval('#3bb56d',0,2.57,0,.107,.228,.108,0,0,-.23)
      oval('#87dc61',.21,2.72,0,.236,.1,.16,0,0,.37)
      // A small star backpack with cream wings.
      ball(l,0,1.05,-.59,.42,.409,.208)
      add(starGeo,'#ffda37',0,1.07,-.815,.281,.281,.281)
    })
    suit.add(head)
    const arms=[],feet=[]
    for(const side of [-1,1]){
      const arm=toy(({ball})=>{
        ball(c,0,-.139,0,.187,.279,.195)
        ball(white,0,-.378,0,.197,.207,.194)
      })
      arm.position.set(side*(kart?.46:.61),.999,.096)
      arm.rotation.z=side*.51
      suit.add(arm)
      arms.push(arm)
      const foot=toy(({ball})=>{
        ball(l,0,-.197,0,.224,.29,.207)
        ball(c,0,-.34,.077,.25,.201,.318)
        ball(cream,0,-.454,.08,.25,.116,.326)
      })
      foot.position.set(.324*side,.552,0)
      foot.visible=!kart
      suit.add(foot)
      feet.push(foot)
    }
    if(kart){
      const car=toy(({add,ball,block,pipe,oval})=>{
        block('#644969',0,.339,0,1.77,.38,2.63,.16)
        block(c,0,.631,0,1.973,.74,2.91,.31)
        block(c,0,.86,-.94,1.9,.6,1.18,.25)
        block(cream,0,.43,-1.474,1.84,.227,.27,.096)
        block(l,0,.521,1.412,1.81,.21,.26,.078)
        block(cocoa,0,.989,.77,1.273,.491,.315,.144)
        block(cocoa,0,.722,1.465,.91,.378,.122,.058)
        add(heartGeo,'#ffdb61',0,.721,1.55,.211,.187,.217)
        add(heartGeo,white,0,.827,-1.547,.23,.219,.22)
        add(hoopGeo,cocoa,0,1.224,-.54,.377,.381,.37,-.48)
        block(c,0,1.319,1.201,2.147,.18,.456,.083)
        block(l,0,1.399,1.18,1.986,.072,.352,.034)
        for(const side of [-1,1]){
          pipe(cocoa,side*.696,1.088,1.135,.075,.39)
          ball('#fff6a2',side*.62,.808,-1.541,.186,.164,.089)
          ball('#ff706e',side*.663,.79,1.445,.189,.119,.098)
          pipe(cocoa,side*.49,.373,1.427,.146,.377,PI/2)
          pipe('#ffbc58',side*.49,.373,1.631,.113,.052,PI/2)
          for(const z of [-.875,.875]){
            pipe('#493452',side*.98,.4,z,.4,.401,0,0,PI/2)
            pipe(cream,side*1.193,.4,z,.245,.067,0,0,PI/2)
            pipe(c,side*1.233,.4,z,.13,.046,0,0,PI/2)
          }
          for(const z of [-.45,0,.45])oval(cream,side*.99,.731,z,.04,.079,.13,0,0,.067)
        }
      })
      body.add(car)
    }
    const plumes=[]
    const spark=toy(({add})=>add(starGeo,'#ffe54d',0,0,0,.18,.18,.18),pastel)
    if(!index)for(let i=0;i<16;i++)plumes.push(copy(spark,base,0,0,0))
    const marker = !index ? null : toy(({add})=>{
      add(heartGeo,c,0,0,0,.24,.22,.18)
      add(heartGeo,white,0,0,-.09,.33,.31,.19)
    },pastel)
    if(marker)base.add(marker)
    return {base,shade,body,suit,arms,feet,plumes,marker}
  }
  const drivers=racers.map((_,i)=>{
    const d=driver(i)
    if(i){
      d.ghost=material(tint.clone())
      d.ghost.transparent=true
      d.body.traverse(node=>{if(node.isMesh)node.material=d.ghost})
    }
    return d
  })
  const star=toy(({add,oval})=>{
    add(starGeo,'#ff9c1b',0,0,0,.706,.706,.706)
    add(starGeo,'#ffde39',0,0,.061,.624,.624,.624)
    for(const dir of [-1,1])oval(cocoa,dir*.14,.027,.22,.042,.071,.04)
    oval(white,-.086,.338,.21,.055,.082,.054,0,0,-.39)
  })
  const gum=toy(({block,add,oval})=>{
    block('#d85399',0,1.15,0,2.22,2.3,1.42,.46)
    block('#ff99bd',0,1.29,0,2.17,2.11,1.49,.478)
    block('#ffc0d4',0,1.46,0,2.1,1.89,1.51,.464)
    block('#ffe2f1',-.54,2.09,.73,.37,.176,.073,.036,0,0,.37)
    for(const side of [-1,1]){
      oval(cocoa,.344*side,1.31,.775,.08,.136,.065)
      oval('#fa6395',.569*side,1.113,.763,.128,.078,.04)
    }
    add(smileGeo,cocoa,0,1.064,.785,.129,.127,.147)
    oval('#f95474',0,2.44,0,.382,.361,.361)
    oval('#4ad585',.202,2.694,0,.237,.091,.101,0,0,.57)
  })
  const bar=toy(({block,add,pipe,ball})=>{
    for(let i=0;i<7;i++)pipe(i%2?'#ac7ced':white,(i-3)*.3,.615,0,.28,.301,0,0,PI/2)
    for(const dir of [-1,1]){
      block('#8152ab',dir*.99,.353,0,.38,.707,.67,.123)
      ball('#ffcf23',dir*.99,.78,0,.225,.225,.218)
    }
    add(starGeo,'#ffcf23',0,.61,.322,.369,.369,.363)
  })
  const boostPad=toy(({block})=>{
    block('#43dcc4',0,0,0,3.58,.094,3.95,.046)
    for(const z of [-1.184,0,1.184])for(const side of [-1,1])block('#fff4ac',side*.594,.076,z,1.587,.044,.406,.019,0,-side*.477)
  },pastel)
  const props = items.map(it=>{
    const root=align(group(scene),it.s,it.x)
    const m=copy({star,gum,bar,pad:boostPad}[it.type],root,0,0,0)
    if(it.type!=='pad')shadow(root,it.type==='star'?1.33:3,it.type==='gum'?2.28:1.37)
    return {root,m}
  })

  function resize(w,h){
    renderer.setPixelRatio(Math.min(1.75,window.devicePixelRatio||1,Math.max(1,1980/w)))
    renderer.setSize(w,h,false)
    camera.aspect=w/h
    camera.updateProjectionMatrix()
  }
  function render(phase, t, boost, shake=0){
    const me=racers[0], intro=phase==='ready'
    for(let i=0;i<balloons.length;i++) {
      balloons[i].position.y=7.8+i%3+sin(t*.7+i)*1.36
      balloons[i].rotation.z=sin(t*.68+i*.49)*.082
    }
    const mobile=camera.aspect<=1
    for(let i=0;i<racers.length;i++){
      const r=racers[i], {base,shade,body,suit,arms,feet,plumes,marker}=drivers[i]
      const delay=i*.836
      const ds=r.s-me.s
      base.visible=ds>-18&&ds<137
      if(!base.visible)continue
      // A racer passing close to the chase camera must not cover the player.
      if(i){
        const near=sat((Math.max(0,ds)*.58+abs(r.x-me.x)-.21)/(kart?1.97:1.62))
        const visibility=intro?1:(.1+.90*near)*sat((ds+6)/3)
        drivers[i].ghost.opacity=visibility
        if(drivers[i].ghost.transparent !== (visibility<.99)){
          drivers[i].ghost.transparent=visibility<.99
          drivers[i].ghost.needsUpdate=true
        }
        shade.visible=visibility>.53
      }
      align(base,r.s,r.x)
      const moving=phase==='play' || phase==='done'
      const pace=moving?t*13+delay:t*2.6+delay
      const jump=r.jump||0, lean=r.lean||0
      const sway=sin(pace)
      const hit=r.hit>0
      body.rotation.order='YXZ'
      body.rotation.y=-(Math.atan(slope(r.s,kart)) + lean*(kart?.21:.3))
      body.rotation.z=hit?.16*sin(t*33):-lean*(kart?.059:.19)
      body.rotation.x=hit?-.093*sin(t*37):.019
      const bounce=kart?.016:jump?.016:moving?.143:.061
      body.position.y=jump+bounce*(moving?abs(sway):.5+.5*sway)
      body.scale.y=1-(hit?.116:0)+(kart?0:.025*cos(pace*2))
      shade.scale.x=(kart?3.7:2.55)-jump*.46
      if(marker){
        marker.visible=!intro&&ds>2
        marker.position.y=3.38+jump+.083*sin(t*4+delay)
      }
      suit.rotation.z=-lean*.15
      for(let j=0;j<2;j++){
        const side=j===0?-1:1
        arms[j].rotation.x=kart?-.95:(jump?-.85:(moving?.92:.19)*sway*side)
        arms[j].rotation.z=side*(kart?-.27:jump?2.08:.463)
        feet[j].rotation.x=kart?-1.4:jump?side*.83:!moving?0:-sway*side*1.1
      }
      for(let j=0;j<plumes.length;j++){
        const p=plumes[j]
        p.visible=boost>0
        if(!p.visible)continue
        const f=(t*2.5+j*.173)%1
        p.position.set((j%2?1:-1)*(.46+f*1.17),.47+f*.71+jump,(kart?1.5:.43)+f*3.07)
        p.scale.setScalar(1.32*(1-f))
        p.rotation.z=t*5+j
      }
    }
    for(let i=0;i<props.length;i++){
      const it=items[i], {root,m}=props[i], d=it.s-me.s
      root.visible=!it.used&&d>-12&&d<138
      if(!root.visible)continue
      if(it.type==='star'){
        m.position.y=1.16+.18*sin(t*4+i*.62)
        m.rotation.y=.42*sin(t*3.4+i*.61)
        m.rotation.z=.15*sin(t*2+i*.27)
      }
    }
    const p=me.s, cy=Y(p), cx=X(p)
    if(intro){
      const distance=mobile?(kart?8.28:7.4):5.45+sat((1.39-camera.aspect)*2.64)*1.85
      const shift=mobile?-.048:-1.67
      const subject = kart?1.45:1.24
      const z=-distance-.129*cos(t*.531)
      camera.position.set((mobile?1.74:2.28)+.35*sin(t*.5),subject+1.188,z)
      camera.lookAt(shift,mobile?subject+1.03+sat((804-canvas.clientHeight)/165)*.96:subject-.133,0)
      camera.fov=mobile?54:47
    }else{
      const back=mobile?(kart?11.15:9.15):(kart?8.67:7.86)
      const look=kart?9.61:6.87
      const tangent=slope(p,kart)
      const follow=me.x*(kart?.79:.74)
      const jitter=shake*.103*sin(t*55)
      camera.position.set(cx+follow-back*tangent+jitter,cy+(mobile?6.7:kart?5.92:5.53)+jitter,-p+back)
      camera.lookAt(X(p+look)+me.x*(kart?.51:.31),Y(p+look)+(mobile?1.24:kart?1.27:.94),-p-look)
      camera.rotateZ((kart?-sat(abs(curve(p,true))*30)*Math.sign(curve(p,true))*.064:0)+jitter*.22)
      camera.fov=(mobile?68:57)+(boost>0?3:0)
    }
    camera.updateProjectionMatrix()
    sea.map.offset.x=sin(t*.34)*.025
    sky.position.copy(camera.position)
    renderer.render(scene,camera)
  }
  function dispose(){
    for(const g of geos)g.dispose()
    for(const m of mats)m.dispose()
    for(const map of maps)map.dispose()
    shadowTexture.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
  }
  return {resize,render,dispose}
}
