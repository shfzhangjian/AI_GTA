import * as THREE from 'three'

const TAU = Math.PI*2, RIGHT = Math.PI/2
const { cos, sin, max, min, sqrt } = Math
const INK = 0x101421, BLACK = 0x1b2431, STEEL = 0x343e4a, SLATE = 0x526170
const ALLOY = 0x97a5b2, WHITE = 0xd7dad4, ORANGE = 0xf15e21, RUST = 0xa93417
const RED = 0xff1003, FIRE = 0xff2804, HOT = 0xffa348
const colors = new Map(), shapes = new Map()
const axisX = [0,RIGHT,0], axisY = [RIGHT,0,0]
const v3 = (x,y,z) => new THREE.Vector3(x,y,z)

// Weld each articulated section into one buffer. A separate channel distinguishes
// illuminated surfaces from painted ones so that every moving part uses one material.
function buildShape(draw) {
  const positions = [], tint = [], light = []
  let col, glow
  const matrix = new THREE.Matrix4()
  function start(c,x,y,z,rot) {
    if (!colors.has(c)) colors.set(c, new THREE.Color(c))
    col = colors.get(c)
    glow = c===RED ? 1 : c===FIRE ? 1.15 : c===HOT ? 2.4 : 0
    if (rot) matrix.makeRotationFromEuler(new THREE.Euler(...rot))
    else matrix.identity()
    matrix.setPosition(x,y,z)
  }
  function face(vertices, brightness = 1, reverse = false) {
    const {r,g,b} = col
    for (let i = 2; i<vertices.length; i++) {
      for (const v of [vertices[0], vertices[reverse?i:i-1], vertices[reverse?i-1:i]]) {
        positions.push(v.x,v.y,v.z)
        tint.push(r*brightness,g*brightness,b*brightness)
        light.push(glow)
      }
    }
  }
  function sides(sections) {
    face(sections[0],0.9,true)
    for (let i=1; i<sections.length; i++) {
      const low = sections[i-1], high = sections[i]
      for (let k=0; k<low.length; k++) {
        const n = (k+1)%low.length
        face([low[k],low[n],high[n],high[k]], sections.length>2 && i!==2 ? 1.42 : 1)
      }
    }
    face(sections[sections.length-1])
  }
  function plate(c,x,y,z,w,h,d,rot,cut=0.19,tip=1) {
    start(c,x,y,z,rot)
    const u=w/2, v=h/2, f=d/2, k=min(w,h)*cut
    const bevel = cut ? min(f*.4,min(w,h)*.058) : 0
    function outline(z, inset, taper) {
      const a = (u-inset)*taper, b = (v-inset)*taper, l=k*taper
      return (cut ? [[a,b-l],[a-l,b],[-a+l,b],[-a,b-l],[-a,-b+l],[-a+l,-b],[a-l,-b],[a,-b+l]]
        : [[a,b],[-a,b],[-a,-b],[a,-b]]).map(([x,y])=>v3(x,y,z).applyMatrix4(matrix))
    }
    sides(bevel ? [outline(-f,bevel,1),outline(-f+bevel,0,1),outline(f-bevel,0,tip),outline(f,bevel,tip)] :
      [outline(-f,0,1),outline(f,0,tip)])
  }
  const bar = (c,x,y,z,w,h,d,rot) => plate(c,x,y,z,w,h,d,rot,0)
  function disc(c,x,y,z,r,d,rot,n=12,tip=1) {
    start(c,x,y,z,rot)
    const ring = (radius, pos) => Array.from({length:n}, (_,i)=>{
      const theta=TAU*(i+.5)/n
      return v3(radius*cos(theta),radius*sin(theta),pos).applyMatrix4(matrix)
    })
    sides([ring(r,-d/2),ring(r*tip,d/2)])
  }
  function stripes(c,x,y,z,size,count,dir=1) {
    for(let i=0; i<count; i++) bar(c,x+dir*size*.78*i,y,z,size*.34,size,.012,[0,0,-dir*.42])
  }
  function cable(c,r,points) {
    start(c,0,0,0)
    const path=new THREE.CatmullRomCurve3(points.map(a=>v3(...a)))
    const steps=points.length*2, frames=path.computeFrenetFrames(steps,false)
    const sections=Array.from({length:steps+1},(_,i)=>{
      const pos=path.getPointAt(i/steps)
      return Array.from({length:6},(_,j)=>pos.clone()
        .addScaledVector(frames.normals[i],r*cos(j*TAU/6))
        .addScaledVector(frames.binormals[i],r*sin(j*TAU/6)))
    })
    sides(sections)
  }
  draw({plate,bar,disc,stripes,cable})
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new THREE.Float32BufferAttribute(tint,3))
  geo.setAttribute('beacon',new THREE.Float32BufferAttribute(light,1))
  geo.computeVertexNormals()
  geo.computeBoundingSphere()
  return geo
}

// A tiny, shared tile of abraded paint. Generating it once keeps offline builds
// independent of texture files, and the mip chain keeps small enemies stable.
let paint
function armorWear() {
  if (paint) return paint
  const n=256, bytes=new Uint8Array(n*n*4)
  let seed=431
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  for(let y=0;y<n;y++) {
    const streak=rand()*40
    let scratch=0
    for(let x=0;x<n;x++) {
      if(rand()>.997) scratch=2+rand()*16
      const i=(y*n+x)*4
      bytes[i]=streak+rand()*162+rand()*43
      bytes[i+1]=(scratch-- > 0)?rand()*208+46:0
      bytes[i+2]=rand()*240
      bytes[i+3]=255
    }
  }
  paint=new THREE.DataTexture(bytes,n,n,THREE.RGBAFormat)
  paint.wrapS=paint.wrapT=THREE.RepeatWrapping
  paint.magFilter=THREE.LinearFilter
  paint.minFilter=THREE.LinearMipmapLinearFilter
  paint.generateMipmaps=true
  paint.needsUpdate=true
  return paint
}

function armorMaterial(display,scale) {
  const material = new THREE.MeshStandardMaterial({vertexColors:true, roughness:.46, metalness:.42})
  material.onBeforeCompile = shader=>{
    shader.uniforms.mech = {value:display}
    shader.uniforms.wear = {value:armorWear()}
    shader.uniforms.paintScale = {value:scale}
    shader.vertexShader = 'attribute float beacon; varying float vBeacon; varying vec2 paintUV; uniform float paintScale;\n'+shader.vertexShader
      .replace('#include <color_vertex>',`
        #include <color_vertex>
        vBeacon=beacon;
        vec3 axis=abs(normal);
        paintUV=paintScale*(axis.z>max(axis.x,axis.y)?position.xy:(axis.x>axis.y?position.zy:position.xz));
      `)
    shader.fragmentShader = 'uniform vec4 mech; uniform sampler2D wear; varying vec2 paintUV; varying float vBeacon;\n'+shader.fragmentShader
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        vec3 chip=texture2D(wear,paintUV).rgb;
        vec3 brush=texture2D(wear,paintUV*0.22).rgb;
        float grit=chip.x*0.54+brush.x*0.45+chip.y*0.58;
        diffuseColor.rgb*=0.51+grit*0.85;
        diffuseColor.rgb+=vec3(.12,.145,.17)*chip.y;
        roughnessFactor=clamp(roughnessFactor+0.3*(brush.z-.5)+.2*(chip.z-.5),.22,.68);
      `)
      .replace('#include <emissivemap_fragment>',`
        float edge = 1.0 - abs(dot(normal,normalize(vViewPosition)));
        float e = edge*edge*edge;
        totalEmissiveRadiance += vec3(0.038,0.088,0.121)*e + 0.09*vColor;
        totalEmissiveRadiance += vec3(0.22,0.022,0.008)*e*mech.w;
        vec3 lightColor = mix(vColor, vec3(1.0,0.35,0.025), mech.y*0.4);
        totalEmissiveRadiance += vBeacon*lightColor*(mech.x+mech.y*3.7+mech.w*.65);
        totalEmissiveRadiance += vec3(1.18,0.52,0.26)*mech.z;
      `)
  }
  return material
}

let glowTex
function halo(parent, size, intensity) {
  if (!glowTex) {
    const n=128, data = new Uint8Array(n*n*4)
    for (let i=0; i<n*n; i++) {
      const x=(i%n+.5)/n-.5, y=(Math.floor(i/n)+.5)/n-.5
      const a=x*x+y*y
      const alpha=.85*Math.exp(-a*40)+.9*Math.exp(-a*130)+.35*Math.exp(-x*x*18-y*y*3700)
      data.set([255,255,255,Math.round(255*min(1,alpha))],4*i)
    }
    glowTex = new THREE.DataTexture(data,n,n,THREE.RGBAFormat)
    glowTex.magFilter=glowTex.minFilter=THREE.LinearFilter
    glowTex.needsUpdate=true
  }
  const lamp = new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex, color:0xff3709,
    blending:THREE.AdditiveBlending, depthWrite:false, transparent:true, opacity:intensity}))
  lamp.scale.set(size,size*.78,1)
  parent.add(lamp)
  return lamp
}

function anchor(parent,x=0,y=0,z=0) {
  const node = new THREE.Group()
  node.position.set(x,y,z)
  parent.add(node)
  return node
}

function buildBoss(root,part) {
  const cradle = anchor(root,0,6,0)
  part(cradle,'bridge',({plate:p,bar:b,disc:d,stripes,cable})=>{
    // Sloped hull over the rotary undercarriage.
    p(BLACK,0,-.3,-.15,6.1,3.8,4.5,undefined,.32,.89)
    d(INK,0,-2.04,-.24,2.46,.88,axisY,16,.78)
    d(STEEL,0,-2.43,-.24,2,.48,axisY,16)
    d(RED,0,-2.69,-.24,1.53,.15,axisY,16)
    d(BLACK,0,-2.85,-.24,1.67,.27,axisY,16)
    d(INK,0,-3.01,-.24,1.39,.16,axisY,16)
    d(RED,0,-3.103,-.24,.93,.048,axisY,16)
    d(STEEL,0,-3.169,-.24,.82,.11,axisY,12)
    for(let i=0;i<24;i++) {
      const a=i*TAU/24
      b(i%4===0?ORANGE:BLACK,1.985*sin(a),-2.44,1.985*cos(a)-.24,.29,.373,.081,[0,a,0])
    }
    p(STEEL,0,1.27,-.2,4.63,1.29,4.63,[.115,0,0],.29,.86)
    p(STEEL,0,1.948,-.07,4.52,1.53,3.84,[.16,0,0],.36,.78)
    p(SLATE,0,2.3,1.269,1.55,.98,2.345,[.47,0,0],.23,.81)
    p(BLACK,0,2.634,-.072,1.3,.31,2.052,[.16,0,0])
    for(let i=0;i<8;i++) b(STEEL,0,2.71+i*.035,.574-i*.224,1.028,.128,.12,[.18,0,0])
    p(INK,0,1.825,2.52,.607,.391,.146,[.47,0,0])
    for(let i=0;i<3;i++) b(i===0?RED:STEEL,0,1.68+i*.111,2.53+i*.056,.418,.049,.055,[.47,0,0])
    p(SLATE,0,.06,-2.27,4.8,2.52,1.4,undefined,.27,1.11)
    for(let i=-3; i<=3; i++) {
      b(INK,i*.27,.16,-2.991,.17,1.5,.11)
      b(RED,i*.27,.16,-3.055,.1,1.14,.03)
    }
    // Optical socket, segmented ceramic shield and split lower jaw.
    d(INK,0,0,1.94,1.75,1.04,undefined,12,.92)
    d(SLATE,0,0,2.33,1.54,.38,undefined,12)
    d(BLACK,0,0,2.51,1.34,.3,undefined,20)
    d(ORANGE,0,0,2.626,1.2,.08,undefined,24)
    d(INK,0,0,2.657,1.15,.09,undefined,24)
    p(BLACK,0,-1.72,1.98,2.2,1.14,1.06,undefined,.27,.85)
    p(STEEL,0,-1.968,2.326,1.45,1.236,.53,[-.29,0,0],.2,.83)
    p(INK,0,-1.895,2.58,.856,.734,.148,[-.29,0,0])
    d(SLATE,0,-1.886,2.655,.334,.137,[-.29,0,0])
    d(BLACK,0,-1.866,2.725,.257,.113,[-.29,0,0])
    d(RED,0,-1.85,2.769,.159,.076,[-.29,0,0])
    for (const s of [-1,1]) {
      cable(INK,.102,[[2.05*s,-1.41,1.51],[2.73*s,-2.7,1.08],[2.64*s,-3.16,.376],[1.92*s,-3.26,.12],[1.51*s,-2.246,.144]])
      cable(BLACK,.076,[[2.02*s,-1.416,1.354],[2.57*s,-2.6,1.087],[2.48*s,-2.98,.277],[1.896*s,-3.078,.021],[1.37*s,-2.339,.15]])
      cable(INK,.069,[[3.24*s,-1.194,.981],[3.408*s,-2.444,.204],[2.89*s,-2.707,-.543],[2.01*s,-2.423,-.501]])
      cable(INK,.064,[[1.6*s,-1.373,2.164],[1.19*s,-2.19,2.437],[1.17*s,-2.745,1.54],[1.468*s,-2.39,.947]])
      p(SLATE,1.57*s,1.917,1.021,1.394,1.208,2.449,[.38,s*.24,-s*.37],.23,.78)
      p(BLACK,1.636*s,1.356,2.156,.886,.327,.282,[.38,s*.24,-s*.37])
      b(RED,1.662*s,1.325,2.306,.423,.057,.096,[.38,s*.24,-s*.37])
      p(INK,2.16*s,1.892,-.476,.28,1.315,.31,[-.131,0,s*.17])
      d(STEEL,2.071*s,2.949,-.577,.069,.998,axisY,8)
      d(ALLOY,2.071*s,3.448,-.577,.097,.101,axisY,8)
      p(INK,.716*s,2.898,-.21,.119,.82,.167)
      d(STEEL,.716*s,3.648,-.21,.032,.698,axisY,6)
      p(STEEL,s*2.8,-.66,-.32,1.93,2.67,4.94,[0,0,-s*.21],.23,.81)
      p(INK,s*2.93,-.67,2.02,1.27,1.84,.37,[0,0,-s*.21])
      for (let i=0;i<5;i++) {
        b(i===0?RED:SLATE,s*(2.81+i*.058),-1.2+i*.26,2.22,.91,.13,.2,[-.3,0,-s*.21])
      }
      p(STEEL,s*2.24,.12,1.88,1.83,1.38,1.78,[.15,s*.25,s*.33],.21,.75)
      p(BLACK,s*2.08,-1.05,2.25,.65,1.61,1.32,[.22,s*.2,-s*.33],.2,.82)
      p(SLATE,s*1.75,-1.48,2.34,.69,1.68,1.24,[.24,s*.22,-s*.3],.22,.73)
      p(ORANGE,s*1.62,-1.98,2.49,.63,.18,1.36,[.24,s*.22,-s*.3],.1,.74)
      p(INK,s*1.86,-1.44,2.983,.273,.74,.081,[.24,s*.22,-s*.3])
      for(let i=0;i<3;i++) b(i===2?RED:STEEL,s*(1.81+i*.056),-1.636+i*.18,2.98+i*.043,.196,.066,.077,[.24,s*.22,-s*.3])
      p(STEEL,s*2.291,1.017,1.396,1.986,1.158,1.946,[.232,s*.18,-s*.35],.24,.88)
      p(SLATE,s*1.76,1.346,1.677,1.183,1.113,1.898,[.244,s*.28,-s*.35],.26,.73)
      p(BLACK,s*1.743,1.129,2.615,.717,.467,.175,[.27,s*.28,-s*.35])
      p(RED,s*1.766,1.117,2.706,.419,.085,.067,[.27,s*.28,-s*.35])
      for(let i=0;i<3;i++) p(STEEL,s*1.869,.373-i*.161,2.785,.739,.064,.126,[0,s*.25,s*.294])
      p(ORANGE,s*2.617,1.012,1.536,.164,1.106,1.897,[.245,s*.18,-s*.35],.09,.85)
      for (let i=0;i<3;i++) {
        p(ALLOY,s*(1.488+i*.152),1.482-i*.05,2.788-i*.04,.087,.078,.058,[.27,s*.28,-s*.35])
      }
      // Side hard points and recessed cooling stacks on the back.
      p(BLACK,s*3.34,.45,-1.52,1.8,2.46,3.35,[0,0,s*.12])
      for(let j=0;j<2;j++) {
        const x=s*(2.37+j*1.22)
        d(INK,x,-.18,-2.79,.76,1.15,undefined,12,.86)
        d(SLATE,x,-.18,-3.33,.69,.21)
        d(RED,x,-.18,-3.46,.57,.08)
        d(INK,x,-.18,-3.5,.46,.09)
      }
      p(STEEL,s*1.95,1.11,-2.93,2.4,.72,.41,[0,0,s*.18])
      for(let i=0;i<4;i++) b(INK,s*(1.23+i*.36),.94+i*.065,-3.15,.17,.39,.08,[0,0,s*.45])
      p(BLACK,s*1.47,2.14,-1.32,.46,.77,.7)
      d(ALLOY,s*1.47,2.97,-1.32,.077,1.36,axisY,8)
      d(RED,s*1.47,3.66,-1.32,.09,.1,axisY,8)
      stripes(ORANGE,s*2.65,-1.48,2.282,.125,3,s)
    }
  })
  const iris = part(cradle,'cyclops',({disc:d,bar:b})=>{
    d(RED,0,0,0,1.02,.09,undefined,32)
    d(INK,0,0,.043,.87,.077,undefined,32)
    d(RUST,0,0,.07,.79,.06,undefined,24)
    d(RED,0,0,.149,.7,.153,undefined,32,.82)
    d(FIRE,0,0,.222,.58,.12,undefined,32,.69)
    d(HOT,0,0,.294,.32,.052,undefined,24,.71)
    for(let i=0;i<24;i++) {
      const a=i*TAU/24
      b(i%3===0?STEEL:INK,cos(a)*1.09,sin(a)*1.09,.1,.35,i%3===0?.2:.065,.16,[0,0,a])
      if(i%3===0) b(ORANGE,cos(a)*1.19,sin(a)*1.19,.19,.08,.1,.03,[0,0,a])
    }
  })
  iris.position.z=2.69
  const eye=anchor(cradle,0,0,3.05), muzzle=anchor(cradle,0,-1.85,2.907)
  const pods=[]
  for(const s of [-1,1]) {
    const pod = part(cradle,'pod',({plate:p,bar:b,disc:d,stripes})=>{
      p(BLACK,0,0,0,2.29,2.23,3.27,undefined,.23)
      p(SLATE,0,.1,0,2.49,2.02,2.73,undefined,.21)
      p(STEEL,0,.19,1.36,2.43,2.1,.51,undefined,.23,.89)
      p(INK,0,.16,1.61,1.93,1.59,.15,undefined,.24)
      for(const x of [-.55,0,.55]) for (const y of [-.26,.31]) {
        d(SLATE,x,y+.16,1.71,.246,.11,undefined,8)
        d(INK,x,y+.16,1.77,.203,.07,undefined,8)
        d(RED,x,y+.16,1.806,.117,.024,undefined,8)
      }
      p(ORANGE,.01,-.78,1.3,1.5,.23,.66)
      b(WHITE,0,.93,1.622,.72,.11,.08)
      p(ORANGE,.85,.08,.19,.25,2.25,2.34)
      p(BLACK,.29,.87,-.52,.48,.78,1.58,[-.19,0,0])
      p(STEEL,.29,1.45,-.81,.32,1.26,1.03,[-.51,0,0],.16,.72)
      b(RED,.29,1.61,-.31,.12,.46,.09,[-.51,0,0])
      stripes(WHITE,-.46,-.78,1.64,.136,4)
    })
    pod.scale.set(s*.74,.68,.75)
    pod.position.set(s*1.73,2.91,-.686)
    pods.push(pod)
  }
  const legs=[]
  for(const s of [-1,1]) for(const row of [-1,0,1]) {
    const plane=anchor(root,s*(row===0?3.32:2.34),5.4,row*1.4)
    const upper=part(plane,'femur',({plate:p,bar:b,disc:d,stripes,cable})=>{
      d(BLACK,0,0,0,1.02,1.81)
      p(BLACK,1.9,.04,0,4.42,1.21,1.41)
      p(STEEL,2.07,.24,0,2.98,1.42,1.88,undefined,.26,.95)
      p(SLATE,2.17,.58,0,2.43,.95,1.95)
      for(const z of [-1,1]) {
        p(BLACK,2.18,.39,z*.98,1.7,.42,.13)
        b(RED,2.11,.41,z*1.05,1.18,.119,.048)
        stripes(WHITE,2.36,.78,z*.99,.21,4)
        d(SLATE,1.19,-.69,z*.62,.211,1.72,axisX,8)
        d(ALLOY,2.42,-.69,z*.62,.139,1.8,axisX,8)
        d(ORANGE,1.93,-.69,z*.62,.231,.18,axisX,8)
      }
      p(ORANGE,1.35,1.03,0,.44,.13,1.65)
      cable(INK,.093,[[.21,-.38,.2],[.953,-1.196,.3],[2.27,-1.028,.4],[3.425,-.368,.473]])
      cable(BLACK,.076,[[.38,-.422,.349],[1.125,-1.269,.442],[2.35,-1.185,.593],[3.325,-.356,.518]])
    })
    upper.scale.set(1,.7,.73)
    const shin=part(plane,'strut',({plate:p,bar:b,disc:d,stripes})=>{
      p(BLACK,3.92,0,0,6.54,.83,1.11)
      d(INK,.07,0,0,1.2,2.25)
      p(STEEL,1.62,.2,0,4.96,1.88,1.95,[0,0,-.076],.24)
      p(SLATE,.41,.83,0,3.76,1.41,2.2,[0,0,-.11],.29)
      p(ORANGE,-.56,.93,0,.38,1.41,2.27,[0,0,-.11],.19)
      p(BLACK,.5,1.51,0,1.35,.17,1.63,[0,0,-.11])
      for(let i=0;i<4;i++) b(i===1?RED:STEEL,.13+i*.28,1.64-i*.03,0,.127,.107,1.31,[0,0,-.11])
      // Front stencilling follows the slant of the upper leg shell.
      const stamp=(c,u,v,w,h,depth=.016)=>{
        b(c,3.014-v,1.036+v*.076,-u,h,depth,w,[0,0,-.076])
      }
      stamp(INK,0,0,1.52,.967,.038)
      stamp(STEEL,0,0,1.453,.891,.051)
      for(const u of [-.126,.126]) stamp(WHITE,u-.349,0,.079,.531,.069)
      for(const v of [-.241,.241]) stamp(WHITE,-.349,v,.291,.091,.069)
      stamp(WHITE,.168,.241,.371,.091,.069)
      stamp(WHITE,.311,.066,.083,.313,.069)
      stamp(WHITE,.237,-.136,.077,.27,.069)
      stamp(ORANGE,.527,0,.057,.532,.069)
      for(let i=0;i<2;i++) b(ORANGE,1.271+i*.402,1.43-i*.044,0,.235,.061,1.968,[0,.318,-.11])
      for(const z of [-.689,.689]) {
        d(BLACK,-.56,1.671,z,.094,.081,axisY,6)
        d(INK,1.543,1.437,z,.089,.053,axisY,6)
        d(ALLOY,1.543,1.459,z,.054,.036,axisY,6)
      }
      for(const z of [-1,1]) {
        d(BLACK,0,0,1.14*z,.999,.29)
        d(SLATE,0,0,1.29*z,.84,.13)
        d(INK,0,0,1.38*z,.68,.1)
        d(RED,0,0,1.44*z,.52,.056)
        d(STEEL,0,0,1.48*z,.421,.102,undefined,8)
        d(ALLOY,0,0,1.54*z,.224,.094,undefined,6)
        for(let i=0;i<6;i++) {
          const a=i*TAU/6
          d(INK,.77*cos(a),.77*sin(a),1.37*z,.054,.044,undefined,6)
        }
        p(INK,2.01,.04,1.016*z,1.52,.72,.12)
        for(let j=0;j<4;j++) b(j===0?FIRE:SLATE,1.52+.308*j,.042,1.089*z,.123,.47,.04,[0,0,.34])
        stripes(ORANGE,2.82,.51,1.005*z,.23,4)
        d(INK,4.62,.15,.64*z,.32,2.11,axisX,8)
        d(SLATE,4.36,.15,.64*z,.329,1.2,axisX,8)
        d(ALLOY,5.9,.15,.64*z,.194,1.56,axisX,8)
        d(ORANGE,4.74,.15,.64*z,.349,.19,axisX,8)
        b(INK,4.788,.438,.641*z,.94,.216,.316)
        b(RED,4.75,.571,.641*z,.678,.081,.119)
        d(ALLOY,4.48,-.61,.32*z,.135,2.31,axisX,8)
      }
      p(STEEL,6.31,.21,0,2.42,1.21,1.72,[0,0,-.06],.27)
      p(SLATE,6.11,.72,0,1.85,.58,1.64,[0,0,-.1])
      p(ORANGE,6.49,.63,0,.27,.78,1.71,[0,0,-.1])
      p(BLACK,5.792,.989,0,.778,.182,1.24,[0,0,-.1])
      for(let i=0;i<3;i++) b(i===0?RED:SLATE,5.587+.193*i,1.09-.0193*i,0,.087,.079,.954,[0,0,-.1])
      p(INK,3.94,.2,0,.32,1.82,2)
      p(ALLOY,3.84,.2,0,.1,1.87,2.01)
    })
    shin.scale.set(1,.73,.684)
    const foot=part(plane,'claw',({plate:p,disc:d})=>{
      d(INK,0,0,0,.67,1.93)
      p(BLACK,-.06,-.34,0,1.53,.87,1.81)
      for(const s of [-1,1]) {
        d(STEEL,0,0,s*.96,.52,.19,undefined,8)
        d(ORANGE,0,0,s*1.05,.344,.11,undefined,8)
        d(INK,0,0,s*1.12,.29,.08,undefined,6)
        p(STEEL,.66,-.37,s*.6,1.73,.64,.68,[0,0,-.25],.24)
        p(ALLOY,1.25,-.534,s*.6,.44,.53,.69,[0,0,-.25],.14)
        p(INK,-.45,-.66,s*.6,1.26,.27,.67)
      }
    })
    foot.scale.set(.59,1,.59)
    legs.push({plane,upper,shin,foot,s,row,x:row===0?4.58:3.23,z:row*4.289})
  }
  const lamp=halo(eye,7,.8)
  const flare=halo(eye,8.6,.72)
  flare.position.z=.023
  let stride=0
  function animate(dt,t,speed,charge,hit,phase,dead) {
    stride+=dt*(3.45+phase)*speed
    const bob=.108*sin(t*1.95)+.163*cos(2*stride)*speed
    cradle.position.y=6+bob-3.33*dead
    cradle.position.z=-.21*hit-.28*charge
    cradle.rotation.x=.038*sin(t*1.36)-.115*charge+.38*dead
    cradle.rotation.z=.024*cos(t*1.08)+.034*speed*sin(stride)+.19*dead
    iris.rotation.z+=dt*(.27+2.2*charge+phase)
    lamp.material.opacity=(.73+.19*sin(t*4.34)+charge*.31)*(1-dead)
    lamp.scale.set(7+charge*7,5+charge*4,1)
    flare.scale.set(9+charge*5,.247+charge*.22,1)
    flare.material.opacity=(.93+.061*sin(t*7.27))*(1-dead)
    for(const pod of pods) {
      pod.rotation.z=-pod.scale.x*(.47+phase*.37+dead*.27)
      pod.rotation.x=-.09+charge*.23+dead*.56
      pod.position.y=2.91+.25*charge+.12*phase
    }
    for (const {plane,upper,shin,foot,s,row,x,z} of legs) {
      // Analytic two-link IK. Alternating tripods carry the chassis.
      const step=stride+(row===0?Math.PI:0)+(s<0?Math.PI:0)
      const dx=s*(x+dead*.95), dz=z-speed*sin(step)*1.14
      plane.rotation.y=-Math.atan2(dz,dx)
      plane.position.y=cradle.position.y-(row===0?.22:.81)+s*.09*sin(stride)*speed
      const reach=Math.hypot(dx,dz), dy=.82+max(0,cos(step))*.91*speed-plane.position.y
      const len=Math.hypot(reach,dy)
      const proj=(3.8*3.8-7*7+len*len)/(2*len)
      const up=sqrt(max(0,3.8*3.8-proj*proj))
      const kneeX=(proj*reach-up*dy)/len, kneeY=(proj*dy+up*reach)/len
      upper.rotation.z=Math.atan2(kneeY,kneeX)
      shin.position.set(kneeX,kneeY,0)
      shin.rotation.z=Math.atan2(dy-kneeY,reach-kneeX)
      foot.position.set(reach,dy,0)
      foot.rotation.z=max(0,cos(step))*.22*speed
    }
  }
  return {eye,muzzle,animate}
}

function buildWalker(root,part) {
  const body = anchor(root,0,1.92,0)
  part(body,'walker',({plate:p,bar:b,disc:d,stripes,cable})=>{
    p(BLACK,0,-.13,-.05,.97,.86,.72,undefined,.27,.91)
    p(STEEL,0,-.31,.06,.83,.46,.66,undefined,.33,.71)
    p(INK,0,-.25,.372,.35,.15,.083)
    for(let i=-1; i<=1; i++) b(i?SLATE:RED,i*.077,-.25,.416,.044,.102,.014,[0,0,-.22])
    p(BLACK,0,-.56,-.035,.43,.37,.41)
    for(let i=0;i<3;i++) p(i===2?RUST:STEEL,0,-.472-i*.086,.012,.51,.065,.36,[.16,0,0])
    p(STEEL,0,-.78,-.042,.64,.29,.42,undefined,.21,.81)
    p(INK,0,-.84,.143,.28,.26,.13,undefined,.23,.77)
    b(ORANGE,0,-.785,.217,.138,.042,.018)
    // Optic and heavy brow.
    d(INK,0,0,.24,.312,.32)
    d(ALLOY,0,0,.399,.223,.026)
    d(RED,0,0,.416,.197,.026,undefined,16)
    d(INK,0,0,.431,.168,.041,undefined,16)
    d(RED,0,0,.453,.139,.038,undefined,16,.79)
    d(FIRE,0,0,.473,.098,.045,undefined,16,.71)
    d(HOT,0,0,.496,.052,.009)
    p(SLATE,0,.237,.027,.805,.254,.766,[.09,0,0],.2,.79)
    p(ORANGE,0,.266,.058,.173,.243,.783,[.09,0,0])
    p(INK,0,.061,-.366,.52,.693,.31)
    for(let i=0; i<4; i++) b(i===2?RED:STEEL,0,i*.09-.083,-.522,.42,.048,.04)
    for(const s of [-1,1]) {
      p(STEEL,s*.351,-.069,.226,.206,.402,.348,[0,s*.19,s*.31],.22,.8)
      p(RED,s*.315,-.008,.402,.125,.044,.026,[0,s*.19,s*.31])
      p(BLACK,s*.452,.171,-.32,.333,.82,.428,[-.28,0,-s*.16])
      p(SLATE,s*.497,.333,-.407,.294,.549,.387,[-.28,0,-s*.16])
      p(ORANGE,s*.537,.466,-.428,.309,.09,.416,[-.28,0,-s*.16])
      b(INK,s*.481,.413,-.202,.143,.175,.074,[-.28,0,-s*.16])
      b(RED,s*.481,.414,-.165,.07,.075,.034,[-.28,0,-s*.16])
      d(ALLOY,s*.288,-.53,-.02,.054,.39,[RIGHT,0,-s*.17],8)
      cable(BLACK,.028,[[s*.333,-.312,-.029],[s*.432,-.62,.012],[s*.337,-.802,.09],[s*.159,-.694,.105]])
      stripes(WHITE,s*.249,-.284,.368,.064,3,s)
    }
  })
  const eye = anchor(body,0,0,.51)
  const sides=[]
  for(const s of [-1,1]) {
    const shoulder=part(body,'shoulder',({plate:p,disc:d,bar:b,stripes})=>{
      d(INK,0,0,0,.232,.491,axisX,10)
      p(BLACK,.033,-.277,-.011,.24,.57,.316,[.259,0,.13])
      p(STEEL,.093,.044,.012,.468,.437,.762,[0,.058,-.246],.22,.88)
      p(SLATE,.071,.156,-.04,.479,.271,.688,[0,0,-.246])
      p(ORANGE,.181,.045,.036,.115,.478,.777,[0,.058,-.246])
      b(INK,.018,.059,.386,.219,.117,.032,[0,.058,-.246])
      b(RED,.018,.064,.406,.154,.056,.015,[0,.058,-.246])
      stripes(WHITE,-.057,.165,.382,.055,3,1)
      d(SLATE,.085,-.333,-.034,.057,.35,[RIGHT,0,.122],8)
      d(BLACK,.063,-.557,-.071,.17,.31,axisX,10)
    })
    shoulder.position.set(s*.506,.049,0)
    shoulder.scale.x=s
    const arm = part(shoulder,'forearm',({disc:d,plate:p,bar:b})=>{
      d(INK,0,0,.235,.179,.998,undefined,8)
      p(STEEL,0,-.01,.224,.396,.432,.682,undefined,.28,.83)
      p(SLATE,.018,.053,.188,.38,.38,.331)
      p(ORANGE,.012,.036,.315,.38,.401,.079)
      d(ALLOY,0,0,.633,.194,.16,undefined,8)
      d(INK,0,0,.71,.156,.077,undefined,8)
      d(RED,0,0,.754,.099,.028,undefined,8)
      d(INK,0,0,.772,.071,.022,undefined,8)
      d(RED,0,0,.786,.038,.013,undefined,8)
      b(INK,.017,.239,.173,.186,.033,.309)
      b(RED,.018,.258,.174,.086,.018,.225)
      for(let i=0;i<3;i++) b(BLACK,.208,.041,.074+i*.091,.053,.15,.037)
    })
    arm.position.set(.056,-.556,-.081)
    const hip=anchor(root,s*.245,1.156,0)
    const thigh=part(hip,'thigh',({plate:p,disc:d,bar:b})=>{
      d(INK,0,-.25,0,.146,.526,axisY,8)
      p(STEEL,0,-.216,.025,.309,.421,.317,undefined,.21,.72)
      p(SLATE,.02,-.229,.167,.197,.267,.078)
      b(INK,.021,-.193,.211,.153,.043,.017,[0,0,.29])
      b(ORANGE,.021,-.254,.211,.153,.036,.017,[0,0,.29])
      d(ALLOY,.116,-.34,-.094,.044,.374,axisY,8)
      d(BLACK,0,-.554,0,.148,.326,axisX,8)
    })
    const shin=part(hip,'shin',({plate:p,bar:b,disc:d})=>{
      d(INK,0,-.303,0,.112,.48,axisY,8)
      d(SLATE,.148,0,0,.124,.079,axisX,8)
      d(ORANGE,.197,0,0,.08,.029,axisX,8)
      p(STEEL,0,-.257,.046,.291,.423,.301,[.074,0,0],.22,.81)
      p(SLATE,0,-.056,.141,.273,.299,.178,[.195,0,0])
      b(INK,0,-.061,.236,.184,.081,.048)
      b(RED,0,-.055,.262,.112,.032,.012)
      p(ORANGE,0,-.374,.026,.287,.081,.297,[.074,0,0])
      d(INK,0,-.542,0,.102,.272,axisX,8)
    })
    const foot=part(hip,'shoe',({plate:p,bar:b})=>{
      p(BLACK,0,-.064,.076,.336,.152,.57)
      p(STEEL,0,-.012,.114,.307,.165,.404,[.144,0,0])
      for(const n of [-1,1]) b(SLATE,n*.085,-.056,.263,.119,.089,.223,[.189,0,0])
    })
    for(const piece of [thigh,shin,foot]) piece.scale.x=s
    sides.push({shoulder,arm,hip,thigh,shin,foot,s})
  }
  const muzzle=anchor(sides[0].arm,0,0,.803)
  const lamp=halo(eye,1.65,.8)
  let stride=0
  function animate(dt,t,speed,charge,hit,phase,dead) {
    stride+=dt*speed*8.7
    const bob=.02*sin(t*2.74)+.049*cos(2*stride)*speed
    body.position.y=1.92+bob-dead*1.42-.085*charge
    body.rotation.x=.072*speed-.11*charge-.154*hit+1.18*dead
    body.rotation.y=.13*sin(stride)*speed
    body.rotation.z=.04*sin(stride)*speed+dead*.26
    lamp.material.opacity=(.82+.11*sin(6*t)+charge*.11)*(1-dead)
    lamp.scale.set(1.54+1.23*charge,1.12+.86*charge,1)
    for (const {shoulder,arm,hip,thigh,shin,foot,s} of sides) {
      const cycle=stride+(s===1?Math.PI:0)
      shoulder.rotation.x=.31*sin(cycle)*speed-.38*charge+dead
      arm.rotation.x=.14-speed*.21*sin(cycle)-.04*cos(t*3)-charge*.199-shoulder.rotation.x*.31
      shoulder.rotation.z=s*(.07+.192*charge+.81*dead)
      hip.position.y=max(.32,body.position.y-.76)
      const dy=.14+max(0,cos(cycle))*.244*speed-hip.position.y
      const dz=sin(cycle)*.387*speed+s*.078
      const len=Math.hypot(dz,dy)
      const k=sqrt(max(0,.554*.554-len*len*.25))
      const ky=dy*.5+dz/len*k, kz=dz*.5-dy/len*k
      thigh.rotation.x=Math.atan2(-kz,-ky)
      shin.position.set(0,ky,kz)
      shin.rotation.x=Math.atan2(kz-dz,ky-dy)
      foot.position.set(0,dy,dz)
      foot.rotation.x=.34*speed*max(0,cos(cycle))
      hip.rotation.z=.128*s
    }
  }
  return {eye,muzzle,animate}
}

function buildDrone(root,part) {
  const body=anchor(root)
  part(body,'scout',({plate:p,bar:b,disc:d})=>{
    p(BLACK,0,.001,.022,.756,.473,.787,undefined,.32,.84)
    p(SLATE,0,.179,-.036,.762,.221,.889,[.128,0,0],.27,.79)
    p(ORANGE,0,.22,-.036,.119,.182,.902,[.128,0,0],.12,.82)
    d(INK,0,-.008,.338,.281,.141,undefined,10)
    d(STEEL,0,0,.399,.238,.083,undefined,12)
    d(RED,0,0,.443,.207,.027,undefined,16)
    d(INK,0,0,.462,.17,.048,undefined,16)
    d(FIRE,0,0,.49,.142,.053,undefined,16,.73)
    d(HOT,0,0,.518,.071,.035,undefined,12,.67)
    p(STEEL,0,-.247,.012,.404,.218,.762)
    p(INK,0,-.256,.376,.272,.173,.076)
    b(RED,0,-.251,.424,.174,.061,.028)
    for(const s of [-1,1]) {
      d(INK,s*.454,0,-.033,.121,.466,axisX,8)
      p(STEEL,s*.493,.099,-.117,.491,.115,.441,[.131,s*.211,s*.137])
      p(BLACK,s*.281,-.173,.165,.121,.123,.292)
      d(RED,s*.278,-.178,.319,.032,.032,undefined,8)
      p(STEEL,s*.34,.042,.157,.203,.267,.481,[0,s*.19,s*.287])
      b(RED,s*.309,.026,.41,.127,.041,.049,[0,s*.19,s*.287])
      p(BLACK,s*.369,-.194,-.159,.117,.448,.262,[-.422,0,s*.469])
      p(ORANGE,s*.46,-.345,-.131,.122,.11,.289,[-.422,0,s*.469])
      b(RED,s*.147,.034,-.385,.18,.074,.122)
    }
  })
  const fins=[]
  for(const s of [-1,1]) {
    const fin=part(body,'nacelle',({plate:p,bar:b,disc:d,stripes})=>{
      p(STEEL,.229,.026,-.025,.508,.408,.949,[0,.21,0],.23,.64)
      d(INK,.227,-.125,-.091,.285,.27,axisY,12,.83)
      d(RED,.227,-.278,-.091,.207,.048,axisY)
      d(FIRE,.227,-.32,-.091,.16,.077,axisY,12,.49)
      p(ORANGE,.229,.025,.186,.47,.37,.134,[0,.21,0])
      p(INK,.231,.034,.42,.278,.228,.067,[0,.21,0])
      b(RED,.231,.034,.456,.185,.065,.02,[0,.21,0])
      p(SLATE,.276,.209,-.276,.237,.598,.47,[-.7,0,-.258],.15,.67)
      p(ORANGE,.329,.397,-.433,.216,.071,.47,[-.7,0,-.258])
      p(STEEL,.459,.061,-.224,.268,.139,.427,[-.281,.478,.167],.15,.61)
      b(INK,.487,.058,-.156,.177,.155,.038,[0,.478,.167])
      b(RED,.546,.067,-.027,.052,.055,.099,[0,.478,.167])
      for(let i=0;i<3;i++) b(INK,.238,.16,-.12+i*.082,.186,.132,.038,[0,.188,.014])
      d(INK,.236,-.347,-.066,.105,.039,axisY,8)
      d(HOT,.236,-.363,-.066,.074,.062,axisY,8,.64)
      stripes(WHITE,.127,.151,.28,.049,3)
    })
    fin.position.set(s*.474,0,0)
    fin.scale.x=s
    fins.push(fin)
  }
  const eye=anchor(body,0,0,.548), muzzle=anchor(body,0,-.251,.459)
  const lamp=halo(eye,1.716,.84)
  function animate(dt,t,speed,charge,hit,phase,dead) {
    body.position.y=.049*sin(t*4.17)-dead*.56
    body.rotation.z=.068*cos(t*3.51)+speed*.176*sin(t*3.85)+hit*.16+dead*3.4
    body.rotation.x=.063*sin(t*4.428)+.165*speed-.27*hit-.21*charge
    for(const fin of fins) {
      fin.rotation.z=fin.scale.x*(.139+sin(t*8.2)*.077+charge*.73+dead)
      fin.rotation.x=.057*cos(t*4.3)-speed*.33
    }
    lamp.material.opacity=(.91+.09*cos(t*4.28))*(1-dead)
    lamp.scale.set(1.67+charge*1.31,1.13+charge*.8,1)
  }
  return {eye,muzzle,animate}
}

const factories = {boss:buildBoss, walker:buildWalker, drone:buildDrone}
export function createMech(kind) {
  const root=new THREE.Group()
  root.name=kind
  const display=new THREE.Vector4()
  const material=armorMaterial(display,kind==='boss'?.42:1.52)
  function part(parent,key,draw) {
    if(!shapes.has(key)) shapes.set(key,buildShape(draw))
    const mesh=new THREE.Mesh(shapes.get(key),material)
    mesh.name=key
    mesh.castShadow=mesh.receiveShadow=true
    parent.add(mesh)
    return mesh
  }
  const {eye,muzzle,animate}=factories[kind](root,part)
  const offset=Math.random()*TAU
  function update(dt,{time=0,speed=0,charge=0,hit=0,phase=1,dead=0}={}) {
    const t=time+offset, rage=phase===2?1:0
    display.set((2.12+.24*sin(t*5.3))*(1-dead),charge,hit,rage)
    animate(dt,t,speed,charge,hit,rage,dead)
  }
  update(0)
  return {root,eye,muzzle,update}
}
