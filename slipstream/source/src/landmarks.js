import * as THREE from 'three'

// All static architecture is packed into spatial batches. A window, a fence
// picket or a roof seam costs a few vertices, never a separate draw call.
const TAU = Math.PI * 2
const up = new THREE.Vector3(0, 1, 0)
const cache = new Map()
const boxShape = new THREE.BoxGeometry()
const white = 0xf7f6eb, iron = 0x333c42, glass = 0x294151, black = 0x171e24
const oxide = 0xa53e27, warm = 0xffc071, cream = 0xddd8c9, orange = 0xec5625

function rng(seed) {
  return () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296)
}

// Periodic multifrequency value noise, shared by the wall finish and smoke.
function noiseTexture(smoke = false) {
  const n = smoke ? 64 : 128
  const pixels = new Uint8Array(n * n * 4)
  const random = rng(9913)
  const noise = new Float32Array(n * n)
  for (let step = n / 4; step >= 1; step >>= 1) {
    const w = n / step
    const values = Float32Array.from({ length: w * w }, random)
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = Math.floor(i / step), y = Math.floor(j / step)
      const a = i / step - x, b = j / step - y
      const base = y * w, next = (y + 1) % w * w, r = (x + 1) % w
      noise[i+j*n] += (values[base+x]*(1-a) + values[base+r]*a)*(1-b) +
        (values[next+x]*(1-a) + values[next+r]*a)*b
    }
  }
  for (let j=0; j<n; j++) for (let i=0; i<n; i++) {
    const k = i + j*n, v = noise[k]
    const value = smoke ? Math.min(255, Math.round(140+v*40)) : Math.max(130, Math.min(255, 177 + v*21))
    pixels[4*k] = pixels[4*k+1] = pixels[4*k+2] = value
    const radius = Math.hypot(2*i/n-1, 2*j/n-1)
    pixels[4*k+3] = smoke ? 255*Math.min(1, Math.max(0, 1-radius)**1.5 * v * .79) : 255
  }
  const texture = new THREE.DataTexture(pixels, n, n)
  texture.magFilter = THREE.LinearFilter
  texture.minFilter = THREE.LinearMipmapLinearFilter
  texture.generateMipmaps = true
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  texture.needsUpdate = true
  return texture
}

function batch() {
  const positions=[], normals=[], colors=[], indices=[], uvs=[]
  const matrix = new THREE.Matrix4(), normal = new THREE.Matrix3()
  const v = new THREE.Vector3(), n = new THREE.Vector3(), c = new THREE.Color()
  const p = new THREE.Vector3(), s = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler()
  function vertex(shade) {
    positions.push(v.x,v.y,v.z)
    normals.push(n.x,n.y,n.z)
    colors.push(c.r*shade, c.g*shade, c.b*shade)
    if (Math.abs(n.y)>.65) uvs.push(v.x*.19, v.z*.19)
    else uvs.push((Math.abs(n.x)>.65 ? v.z : v.x)*.21, v.y*.15)
  }
  function add(shape,x,y,z,w,h,d,color,rotation,bottomShade=1) {
    const base = positions.length/3
    matrix.compose(p.set(x,y,z), rotation, s.set(w,h,d))
    normal.getNormalMatrix(matrix)
    const {position, normal: norm} = shape.attributes
    c.setHex(color)
    for (let i=0;i<position.count;i++) {
      v.fromBufferAttribute(position,i).applyMatrix4(matrix)
      n.fromBufferAttribute(norm,i).applyMatrix3(normal).normalize()
      vertex(position.getY(i) < 0 ? bottomShade : 1)
    }
    const index = shape.index.array
    for (let i=0;i<index.length;i++) indices.push(base+index[i])
  }
  function box(x,y,z,w,h,d,color,rx=0,ry=0,rz=0,shade=1) {
    add(boxShape,x,y,z,w,h,d,color,q.setFromEuler(e.set(rx,ry,rz)),shade)
  }
  function cylinder(x,y,z,top,bottom,h,color,sides=12,rx=0,rz=0,shade=1) {
    const ratio = Math.round(top/bottom*1000)/1000
    const key = ratio+'_'+sides
    if (!cache.has(key)) cache.set(key,new THREE.CylinderGeometry(ratio,1,1,sides))
    add(cache.get(key),x,y,z,bottom,h,bottom,color,q.setFromEuler(e.set(rx,0,rz)),shade)
  }
  function beam(x1,y1,z1,x2,y2,z2,width,color,depth=width) {
    v.set(x2-x1,y2-y1,z2-z1)
    const len = v.length()
    add(boxShape,(x1+x2)*.5,(y1+y2)*.5,(z1+z2)*.5,width,len,depth,color,
      q.setFromUnitVectors(up,v.normalize()))
  }
  function triangle(a,b,d,color) {
    const base = positions.length/3
    c.setHex(color)
    n.fromArray(b).sub(p.fromArray(a)).cross(s.fromArray(d).sub(p)).normalize()
    for (const point of [a,b,d]) {v.fromArray(point);vertex(1)}
    indices.push(base,base+1,base+2)
  }
  function build(parent,material) {
    if (!positions.length) return
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3))
    geometry.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3))
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2))
    geometry.setIndex(indices)
    geometry.computeBoundingSphere()
    const mesh=new THREE.Mesh(geometry,material)
    mesh.castShadow = mesh.receiveShadow = !material.isMeshBasicMaterial
    parent.add(mesh)
    return mesh
  }
  return {box,cylinder,beam,triangle,build}
}

function alpine(ctx) {
  const {height,solid,low,at,light,random,dynamic} = ctx
  function cabin(x,z,w,d,h,roof,wood) {
    const y=height(x,z)+.42
    const {box,beam,triangle}=at(x,z)
    box(x,y-1.8,z,w+.25,3.6,d+.25,0x737270,0,0,0,.55)
    box(x,y+h/2,z,w,h,d,wood,0,0,0,.52)
    const peak=y+h+w*.27
    for (const sign of [-1,1]) {
      const face=z+(d/2+.02)*sign
      const a=[x-w/2,y+h,face], b=[x+w/2,y+h,face], c=[x,peak,face]
      triangle(sign>0?a:b,sign>0?b:a,c,wood)
      box(x+sign*w*.28,y+h+w*.12,z,w*.65,.23,d+1.5,roof,0,0,-sign*.51)
      for(let i=0;i<=(low?2:7);i++) {
        const f=z+(i/(low?2:7)-.5)*(d+1.38)
        beam(x+sign*(w*.56),y+h-w*.018,f,x,peak+.16,f,.10,0x727473)
      }
      for(const side of [-1,1]){
        box(x+w*.48*side,y+h*.5,face,.2,h,.24,0x472e20)
        const wx = x+w*.29*side, wy=y+h*.58
        box(wx,wy,face,1.62,1.65,.12,cream)
        box(wx,wy,face+sign*.09,1.42,1.43,.09,glass)
        box(wx,wy,face+sign*.15,.07,1.44,.08,cream)
        box(wx,y+h*.58-.82,face+sign*.13,1.91,.13,.42,0x594331)
        const sx=x+sign*(w/2+.015), sz=z+side*d*.29
        box(sx,wy,sz,.1,1.65,1.8,cream)
        box(sx+sign*.06,wy,sz,.11,1.46,1.62,glass)
      }
      for (let i=1;i<(low?6:13);i++){
        const yy=y+i*h/(low?6:13)
        box(x,yy,face-.025*sign,w,.034,.058,0x503525)
        box(x+sign*w/2,yy,z,.03,.034,d,0x503525)
      }
      box(x,y+1.19,face,1.23,2.38,.18,0x3a3028)
      light(x,z).box(x+.95,y+2.08,face+sign*.15,.15,.23,.18,warm)
      const deck=face+.93*sign
      box(x,y,deck,w+.62,.25,2.05,0x765542)
      box(x,y-.3,face+sign*2.22,2.3,.52,.56,0x756452)
      for (let i=0;i<=8;i++){
        if (i===4) continue
        box(x+w*(i/8-.5),y+.06,face+sign*1.78,.12,1.97,.12,0x594737)
      }
      for (const side of [-1,1]) box(x+side*w*.318,y+1,face+sign*1.78,w*.39,.105,.15,0x92684b)
    }
    box(x,peak+.21,z,.14,.13,d+1.7,iron)
    box(x+w*.23,peak-.28,z+.2,.71,2.8,.76,0x8f7a6b)
    box(x+w*.23,peak+1.15,z+.2,.86,.21,.87,iron)
    solid(x,z,w*.52,d*.5+.5,y-3.6,peak)
  }

  for(const [x,z,w,d,h,r,c] of [
    [54,0,9,8,3.8,0x9a4132,0xb17a51], [56,-18,7,6,3.3,iron,0x896748],
    [-55,-53,8,7,3.4,0x4a5558,0xb99062],[-55,-68,7,8,3.8,oxide,0x835139],
    [51,-128,8,7,3.3,0x765346,0xa07551],[-57,-242,9,7,3.7,oxide,0x9e774d],
    [56,-273,8,10,3.6,0x5c6265,0x765038], [30,-341,10,8,4.1,0xa0372b,0xa26f4a]
  ]) cabin(x,z,w,d,h,r,c)
  // Timber lookout with cantilevered balcony, louvered windows and windsock.
  for (const [x,z] of [[-53,13],[57,-221]]){
    const {box,beam}=at(x,z)
    const y=height(x,z), level=y+13
    for(const sign of [-1,1]) {
      for(const sign2 of [-1,1]) {
        box(x+sign*2,y+5,z+sign2*2,.34,16,.34,0x6a4932)
        for(let l=0;l<3;l++) {
          const a=y+4.3*l
          beam(x+2*sign,a,z+2*sign2,x-2*sign,a+4.3,z+2*sign2,.2,0x8e6742)
          beam(x+2*sign,a,z+2*sign2,x+2*sign,a+4.3,z-2*sign2,.2,0x8e6742)
        }
      }
      box(x,level+1.09,z+sign*3,6.1,.09,.09,iron)
      box(x+3*sign,level+1.09,z,.09,.09,6.1,iron)
      for (let i=-3;i<=3;i++){
        box(x+i,level+.5,z+3*sign,.085,1.1,.085,iron)
        box(x+3*sign,level+.5,z+i,.085,1.1,.085,iron)
      }
    }
    box(x,level,z,6.45,.32,6.45,0x97684b)
    box(x,level+.84,z,4.58,1.6,4.58,0xaf794f)
    box(x,level+2.3,z,4.5,1.4,4.5,glass)
    box(x,level+3.14,z,5.6,.27,5.6,oxide)
    box(x,level+5.1,z,.09,3.8,.09,iron)
    for (let j=0;j<5;j++) beam(x-.51*j,level+6.52-j*.125,z,x-.51*(j+1),level+6.395-j*.125,z,.59-.073*j,j%2?white:orange)
    solid(x,z,3.1,3.1,y-2,level+3.27)
  }
  for (const [x,z] of [[-51,-20],[51,-38],[-52,-208],[56,-228],[-56,-109]]) {
    const {box,beam}=at(x,z)
    for (let i=0;i<=12;i++){
      const p=z-i*3, y=height(x,p)
      box(x,y+.61,p,.15,1.51,.15,0x65503d,random()*.08)
      if(i) for (const lift of [.52,1.12]) beam(x,y+lift,p,x,height(x,p+3)+lift,p+3,.12,0x9c8060)
    }
  }

  // Painted steel through-truss bridge. The entire span under the deck is open.
  const z=-180, y=33+Math.max(0,height(0,z))
  const {box,beam}=at(0,z)
  box(0,y,z,238,1.53,6.8,0x646360)
  for(const side of [-1,1]){
    const x=side*59
    box(x,y*.5-6,z,4.2,y+11,7.6,0x93918c,0,0,0,.38)
    box(x,y-2,z,6,2.3,8,0xaaa69d)
    solid(x,z,2.6,4,-12,y)
    const edge=z+side*3.2
    box(0,y-.13,edge,237,1.72,.59,0x70291f)
    box(0,y+1.02,z+side*.83,234,.18,.17,iron)
    box(0,y+10,edge,118,.53,.6,oxide)
    for (let i=0;i<=14;i++){
      const p=118*(i/14-.5)
      box(p,y+5,edge,.46,10,.45,oxide)
      box(p,y+.78,edge,.85,.92,.57,0x86372a)
      if(i<14) {
        beam(p,y+(i%2?10:1),edge,p+118/14,y+(i%2?1:10),edge,.35,0xad4832)
        beam(p,y+10,edge,p+118/14,y+10,z-side*3.2,.21,oxide)
      }
    }
    for(let i=0;i<60;i++) box(-118+4*i,y+1.53,edge,.09,1.64,.09,iron)
    box(0,y+2.33,edge,236,.1,.11,iron)
    for(const x of [-92,92]) beam(x,y-22,edge,Math.sign(x)*72,y,edge,1.6,0x7b7b72)
  }
  solid(0,z,119,3.5,y-.83,y+10.25)
  const train=batch()
  for(let i=-1;i<=1;i++) {
    const x=i*16.45
    train.box(x,2.93,0,16,3.1,2.97,cream)
    train.box(x,4.57,0,15.66,.26,2.72,0x657379)
    train.box(x,3.34,0,16.02,1.23,3,glass)
    train.box(x,2.35,0,16.04,.56,3.04,orange)
    for (const side of [-1,1]) {
      train.box(x+side*5.1,1.44,0,2.8,.97,2.33,iron)
      train.box(x+7*side,2.95,0,1.56,3.06,3.03,orange)
      train.box(x+7*side,3.36,0,1.07,1.36,3.05,glass)
    }
    for(let j=-3;j<=3;j++) train.box(x+j*1.61,3.34,0,.13,1.23,3.02,iron)
  }
  const carriage=dynamic(train)
  carriage.position.set(0,y,z)
  ctx.animations.push((dt,t)=>{carriage.position.x = ((t*10+160)%334)-167})
}

function coast(ctx) {
  const {height,solid,low,at,light,random,dynamic,animations} = ctx
  // Alternating bands follow one taper, including the lip of the lantern room.
  const x=56, z=-82, y=height(x,z)
  const {box,cylinder,beam}=at(x,z)
  const n=low?20:36
  cylinder(x,y-.55,z,6.3,7.25,4.8,0xaba89e,n,0,0,.45)
  cylinder(x,y+1.92,z,6.45,6.45,.36,cream,n)
  box(x-4.46,y+3.45,z,.44,2.73,1.64,0x848177)
  box(x-4.69,y+3.36,z,.12,2.52,1.28,0x254853)
  box(x-4.97,y+4.77,z,1.18,.19,2.04,iron)
  for(let i=0;i<10;i++) box(x-6.29-i*.32,y+.86-i*.1,z,.37,2.43-i*.2,2.34,0xb5ac9b)
  for(const sign of [-1,1]) beam(x-6.1,y+3.09,z+sign*1.08,x-9.28,y+1.13,z+sign*1.08,.093,iron)
  for(let i=0;i<5;i++){
    const radius=4.65-i*.39
    cylinder(x,y+5.1+i*6,z,radius-.39,radius,6,i%2?0xc23220:white,n,0,0,.83)
    for (const s of [-1,1]) {
      const yy=y+4.8+i*6
      box(x,yy,z+s*(radius-.21),.84,1.7,.25,0xdfd8bd)
      box(x,yy,z+s*(radius-.16),.61,1.39,.27,black)
      box(x+s*(radius-.15),yy,z,.23,1.49,.73,iron)
    }
  }
  cylinder(x,y+31.9,z,3.84,2.7,1.25,white,n)
  cylinder(x,y+32.71,z,4,4,.4,iron,n)
  cylinder(x,y+33.41,z,2.4,2.4,1.17,0xcc4632,n)
  cylinder(x,y+35.46,z,2.1,2.1,2.97,0x4c555c,n)
  cylinder(x,y+37.02,z,2.83,2.83,.31,iron,n)
  cylinder(x,y+37.99,z,.41,2.8,1.67,0xb03622,n)
  cylinder(x,y+39.43,z,.09,.11,1.67,iron,8)
  const lamps=light(x,z)
  lamps.cylinder(x,y+35.47,z,2.16,2.16,1.46,0xe6b972,n)
  const lamp=batch()
  lamp.box(0,0,2.14,1.09,1.46,.12,0xfff8c1)
  lamp.box(0,0,-2.14,1.09,1.46,.12,0xfff8c1)
  const lens=lamp.build(ctx.group,new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false}))
  lens.position.set(x,y+35.47,z)
  animations.push((_,t)=>{lens.rotation.y=t*.61})
  lamps.cylinder(x,y+40.32,z,.12,.14,.31,0xff2807,8)
  for(let i=0;i<n;i++){
    const angle=i*TAU/n, c=Math.cos(angle), s=Math.sin(angle)
    const c2=Math.cos(angle+TAU/n), s2=Math.sin(angle+TAU/n)
    if(!(i%2)) box(x+2.19*c,y+35.49,z+2.19*s,.12,3.09,.12,iron)
    box(x+3.72*c,y+33.47,z+3.72*s,.08,1.24,.08,iron)
    for(const h of [33.52,34.08]) beam(x+3.72*c,y+h,z+3.72*s,x+3.72*c2,y+h,z+3.72*s2,.073,iron)
  }
  solid(x,z,4.17,4.17,y-3,y+39)
  for (const distance of [12,24]) {
    const k=z-distance
    box(x,y+1.1,k,8,6,9,cream,0,0,0,.63)
    box(x,y+4.47,k,9,.87,10,oxide)
    box(x,y+2,k,8.08,1.85,7,glass)
    for(const f of [-2,0,2]) box(x,y+2,k+f,8.1,1.86,.16,white)
    box(x,y+4.9,k-2,.75,2.9,.75,0x918372)
    solid(x,k,4.33,4.76,y-2,y+4.9)
  }

  function windmill(x,z,h) {
    const y=Math.max(0,height(x,z)), top=y+h, j=at(x,z)
    j.cylinder(x,y,z,2.46,3.14,7.5,x<0?0xdd921e:0x98968e,16)
    j.cylinder(x,y+h*.5,z,1.18,2.02,h,white,16,0,0,.69)
    for(let i=1;i<4;i++) {
      const radius=2.05-.21*i
      j.cylinder(x,y+i*h/4,z,radius,radius,.08,0x8b9292,16)
    }
    j.box(x,top,z-.48,2.81,2.57,6.91,0xf4f2e9)
    j.box(x,top,z-3.97,2.38,1.71,.13,iron)
    j.box(x,top+.62,z-.6,2.87,.38,6.7,orange)
    light(x,z).box(x,top+1.44,z-2.97,.21,.38,.21,0xff3a15)
    solid(x,z,1.85,1.85,y-4,top+1.32)

    // Twisted, tapered airfoil sections with a narrow safety-orange tip.
    const rotor=batch(), length=h*.47
    rotor.cylinder(0,0,0,.38,1.68,2.95,white,14,Math.PI*.5)
    for(let k=0;k<3;k++) {
      const angle=k*TAU/3, c=Math.cos(angle), s=Math.sin(angle)
      const profile=[[.02,.8,0],[.16,1.4,.14],[.42,1.06,-.2],[.83,.51,-.35],[.93,.38,-.32],[1,.06,-.14]]
      for(let j=1;j<profile.length;j++){
        function point([r,w,f],side) {
          const u=r*length, v=w*side+f
          return [u*s+v*c,u*c-v*s,side*w*(1-r)*.28+r*.54]
        }
        const a=point(profile[j-1],1), b=point(profile[j-1],-1), d=point(profile[j],1), e=point(profile[j],-1)
        const col=j===4?orange:white
        rotor.triangle(b,a,d,col); rotor.triangle(b,d,e,col)
        rotor.triangle(d,a,b,col); rotor.triangle(e,d,b,col)
      }
    }
    const hub=dynamic(rotor), speed=.48+random()*.24, angle=random()*TAU
    hub.position.set(x,top,z+3.52)
    animations.push((_,t)=>{hub.rotation.z=angle+t*speed})
  }
  for(const [xx,zz,h] of [[-85,-23,49],[-121,-102,65],[-101,-209,51],[79,-191,48],[95,-272,64],[-59,-348,50]]) windmill(xx,zz,h)

  // Floating marina. Keep the navigation channel in the middle unobstructed.
  for(const [xx,zz,w,l] of [[-78,-126,3,43],[-72,-106,14,2.8],[-72,-146,14,2.8],[-30,93,94,4.2]]) {
    const j=at(xx,zz)
    const deck=Math.max(.85,height(xx+w/2,zz)+.42)
    j.box(xx,deck-.51,zz,w,.72,l,0x624632)
    const alongX=w>l, count=Math.floor(Math.max(w,l)/(low?1.15:.53))
    for(let i=0;i<count;i++) {
      const f=(i+.5)/count-.5
      j.box(xx+(alongX?w*f:0),deck-.07,zz+(alongX?0:l*f),alongX?w/count-.024:w,.16,alongX?l:l/count-.024,random()>.44?0xb08b5f:0x9b754c)
    }
    for(const side of [-1,1]) for(let i=0;i<=Math.max(w,l)/4;i++){
      const dx=alongX?4*i-w/2:side*w*.45, dz=alongX?side*l*.45:4*i-l/2
      j.cylinder(xx+dx,deck-1.5,zz+dz,.18,.18,4.59,0x534335,8)
      j.cylinder(xx+dx,deck+.78,zz+dz,.19,.19,.12,cream,8)
    }
    solid(xx,zz,w*.5,l*.5,-2,deck+.25)
  }

  for(const [xx,zz,a,col] of [[-69,-113,.14,0x194568],[-69,-136,.08,0xb5382e],[-81,-83,1.04,oxide],[-94,-277,-.6,0x225f76],[-130,-36,.68,oxide]]) {
    const boat=batch()
    boat.box(0,.16,0,2.72,1.51,8.8,white)
    boat.box(0,.58,0,2.78,.31,8.81,col)
    boat.box(0,1.28,.97,2.32,.84,3.99,cream)
    boat.box(0,1.39,.97,2.35,.44,3.88,glass)
    boat.cylinder(0,7,-.61,.055,.105,13.5,iron,7)
    boat.beam(0,2.13,-.6,.2,2.23,4.6,.1,iron)
    for (const sign of [-1,1]) {
      boat.beam(0,13.4,-.61,0,1.1,sign*4.3,.038,iron)
      boat.beam(0,12,-.61,1.32*sign,.88,0,.036,iron)
    }
    for(const [a,b,c,color] of [
      [[0,2.26,-.53],[0,13.42,-.53],[.42,2.28,4.53],white],
      [[0,2.05,-.73],[0,11.66,-.73],[.27,1.41,-4.12],col]
    ]){
      boat.triangle(a,b,c,color)
      boat.triangle(c,b,a,color)
    }
    const obj=dynamic(boat), phase=TAU*random()
    obj.position.set(xx,0,zz)
    obj.rotation.y=a
    animations.push((_,t)=>{
      obj.rotation.z=Math.sin(t*.96+phase)*.057
      obj.position.y=.11*Math.cos(t*1.33+phase)
    })
    solid(xx,zz,1.42,4.35,-1,2)
    solid(xx,zz,.33,.79,2,13)
  }
}

function district(ctx) {
  const {height,solid,low,at,light,random}=ctx
  const pick = choices => choices[Math.floor(random()*choices.length)]
  const rubble = [0x978c80,0x776d64,0x57504a,0x545450,0x66554a]
  function ruin(x,z,w,d,floors) {
    const y=height(x,z)
    const {box,beam}=at(x,z)
    const concrete=pick([0x9c9386,0x898477,0xa29787,0x6f706d])
    const exposed=x<0?1:-1
    const stairwell=pick([0x714934,0x6f5748,0x676667,0x545152])
    const fracture=random()*.38+.39
    const h=3.76
    box(x,y-1,z,w+1.25,2.65,d+1.25,0x605c54)
    if(random()>.3) {
      const cx=x-exposed*w*.36
      const cz=z+d*.31
      box(cx,y+h*floors*.5,cz,w*.34,h*floors+2.3,d*.52,stairwell,0,0,0,.34)
      box(cx,y+h*floors+1.21,cz,w*.35,.27,d*.54,concrete)
      for(let j=0;j<floors;j++){
        const yy=y+(j+.58)*h
        box(cx,yy,z+d*.57,w*.23,.76,.12,black)
        box(cx-exposed*w*.17,yy,cz,.12,.76,d*.32,black)
      }
    }
    for(let i=0;i<floors;i++) {
      const level=y+i*h
      const isTop=i===floors-1
      const length=isTop?w*fracture:w
      const center=x-(w-length)*.5*exposed
      box(center,level+h,z,length+.6,.43,d+.67,concrete)
      box(center-exposed*length*.18,level+h*.5,z,length*.58,h,d*.94,0x393630,0,0,0,.32)
      for(const side of [-1,1]) {
        const fx=center+side*length*.5
        const fz=z+side*d*.5
        const damaged=isTop || random()<.29
        box(fx,level+.55,z,.27,1,d,damaged?0x534a40:concrete)
        if(!damaged) box(fx,level+2.13,z,.11,2.2,d,0x26282b)
        box(center,level+.58,fz,length,.98,.26,concrete)
        if(!damaged) box(center,level+2.08,fz,length,2.14,.09,0x232528)
        for(let j=0;j<=4;j++){
          if(j%2 && damaged) continue
          const f=j*.25-.5
          box(fx,level+h*.5,z+f*d,.44,h,.5,concrete,0,0,0,.74)
          box(center+f*length,level+h*.5,fz,.52,h,.44,concrete,0,0,0,.64)
          if(j<4 && !damaged && random()<.45) {
            const panel=pick([0x545962,0x5e544c,concrete,stairwell])
            box(fx+side*.08,level+2.18,z+(f+.125)*d,.089,2.37,d*.25-.46,panel,0,0,0,.47)
            if(!low) box(fx+side*.18,level+2.18,z+(f+.125)*d,.11,2.37,.067,iron)
          }
          if(j<4 && !damaged && random()<.38) {
            box(center+(f+.125)*length,level+2.18,fz+side*.08,length*.25-.42,2.4,.09,pick([concrete,stairwell]),0,0,0,.55)
          }
          if(!low && damaged && j<4) {
            const xx=center+(f+.1)*length
            beam(xx,level+3.7,fz,xx+random()*1.2,level+2.7-random(),fz+side*random(),.078,iron)
            box(fx,level+3.33,z+(f+.14)*d,.47,.75,d*.166,concrete,random()-.5,0,.3)
          }
        }
      }
      if(isTop){
        const xx=center+exposed*length*.5
        box(xx+exposed*1.96,level+2.97,z+1,4.58,.34,d*.72,0x746f67,.09,0,-exposed*.41)
        for(let j=0;j<(low?6:14);j++){
          const zz=z+d*(random()-.5)
          beam(xx,level+h,zz,xx+exposed*(1.1+random()*2.1),level+h-random()*1.3,zz+random(),.054,0x473020)
        }
        for(let j=0;j<5;j++){
          const xx=center+length*(random()-.5), zz=z+d*(random()-.5)
          box(xx,level+h+.4,zz,1.3+random()*1.4,random()*1.4+1,1.87,0x655f5c,.25*random(),random(),random()-.5)
        }
      }
    }
    for (let i=0;i<(low?14:35);i++) {
      const angle=random()*TAU, radius=.53+random()*.21
      const px=x+Math.sin(angle)*w*radius, pz=z+Math.cos(angle)*d*radius
      const s=random()**2*1.7+.19
      box(px,y+.23,pz,s*1.53,s,1.3*s,pick(rubble),random()-.5,random()*TAU,random()-.5)
    }
    solid(x,z,w*.51,d*.51,y-3,y+h*floors)
  }
  for (const [x,z,w,d,h] of [
    [-65,7,21,23,6],[65,-35,24,18,4],[-66,-83,22,17,8],[69,-111,27,28,5],
    [-68,-193,26,18,4],[68,-225,24,19,7],[-65,-267,21,21,8],[62,-303,18,18,4],
    [-3,-88,18,19,5],[5,-147,16,21,7],[-4,-214,17,22,4],[18,-369,24,18,9]
  ]) ruin(x,z,w,d,h)

  // Ribbed containers, rolled shutter hardware and weathered end rails.
  function container(x,z,layer,col) {
    const y=height(x,z)+layer*2.71+1.33
    const {box}=at(x,z)
    box(x,y,z,2.48,2.61,9.19,col,0,0,0,.55)
    for(const s of [-1,1]){
      const end=z+s*4.61
      box(x,y,end,2.33,2.37,.11,0x534e49)
      for(const f of [-1,1]){
        box(x+f*.58,y,end+s*.071,1.13,2.31,.1,col)
        box(x+f*.46,y,end+s*.14,.071,2.28,.05,0xaea99a)
        box(x+f*1.26,y+s*1.27,z,.09,.13,9.51,col)
      }
      if(!low) for(let i=0;i<19;i++) box(x+s*1.26,y,z-4.32+.48*i,.11,2.42,.13,col,0,0,0,.59)
      box(x+s*1.325,y+.61,z+3.31,.06,.61,1.23,0xd4cbb5)
    }
    solid(x,z,1.36,4.72,y-1.37,y+1.36)
  }
  for(const [x,z,count] of [[54,0,2],[-53,-48,2],[-55,-127,3],[54,-173,2],[7,-185,1],[-9,-129,1],[-53,-241,2],[57,-269,2]]){
    for(let i=0;i<count;i++) container(x,z,i,pick([0xad462e,0x776448,0x54686d,0x944431,0x35424b]))
  }

  for(const [x,z,h] of [[-86,-36,53],[84,-140,67],[96,-143,56],[-65,-309,58]]) {
    const y=height(x,z)
    const j=at(x,z)
    for(let i=0;i<8;i++){
      const radius=3.91-i*.23
      j.cylinder(x,y+(i+.5)*h/8,z,radius-.23,radius,h/8,i<4?0x67605a:(i%2?0x8d3628:0xb3a699),18,0,0,.68)
    }
    for(let i=1;i<4;i++) {
      const radius=4.28-i*.46
      j.cylinder(x,y+i*h/4,z,radius,radius,.41,iron,18)
    }
    j.cylinder(x,y+h,z,2.2,2.2,.61,iron,18)
    light(x,z).box(x,y+h+.52,z,.27,.68,.27,0xff3422)
    solid(x,z,3.1,3.1,y-1,y+h)
  }

  // Abandoned tower crane, outside the street circuit.
  {
    const x=74, z=4, y=height(x,z), top=y+40, paint=0xb8742b
    const {box,beam}=at(x,z)
    box(x,y,z,6,2.5,6,0x776b62)
    for(const s of [-1,1]) {
      const edge=z+s*1.24
      for(const sign of [-1,1]) {
        box(x+sign*1.24,y+20,edge,.23,40,.23,paint)
        const step=low?8:4
        for(let i=0;i<40;i+=step) {
          const base=y+i
          beam(x+sign*1.24,base,edge,x-sign*1.24,base+step,edge,.112,paint)
          beam(x+s*1.24,base,z+sign*1.24,x+s*1.24,base+step,z-sign*1.24,.112,paint)
        }
      }
      for(let i=1;i<=10;i++){
        const level=y+i*4
        box(x,level,edge,2.7,.18,.17,paint)
        box(x+1.24*s,level,z,.17,.18,2.7,paint)
      }
      box(x-15,top,edge,66,.25,.25,paint)
      for(let i=0;i<22;i++) {
        const u=x+18-i*3
        beam(u,top,edge,u-1.5,top+2.55,z,.12,paint)
        beam(u-3,top,edge,u-1.5,top+2.55,z,.12,paint)
      }
      beam(x-1.4,top,edge,x,top+10,z,.24,paint)
      beam(x+1.4,top,edge,x,top+10,z,.24,paint)
      beam(x,top+10,z,x+(s===1?17:-43),top+1,z,.094,iron)
    }
    box(x-15,top+2.55,z,64,.24,.26,paint)
    box(x,top-1,z,5,.35,5,iron)
    box(x+15.5,top-.4,z,4.78,2.87,3.45,0x6d6558)
    box(x-2.28,top+.71,z+2.2,2.92,2.33,1.8,cream)
    box(x-2.28,top+1.04,z+2.2,2.97,1.3,1.84,glass)
    light(x,z).box(x,top+10,z,.31,.64,.31,0xff3c04)
    solid(x,z,1.44,1.44,y-1,top)
    solid(x-15,z,33,1.3,top-.38,top+2.8)
  }

  // A broken boulevard on both sides. Short sections conform to the ground.
  for(const side of [-1,1]){
    for(let i=0;i<42;i++){
      const x=side*36,z=70-i*10
      const j=at(x,z), y=height(x,z)
      const slope=Math.atan2(height(x,z-5)-height(x,z+5),10)
      j.box(x,y-.37,z,12,.89,10.05,0x4f4f4c,slope)
      j.box(x,y+.094,z,.18,.03,4.4,0xcebd95,slope)
      for(const s of [-1,1]) j.box(x+5.9*s,y+.08,z,.19,.11,10,0x8f8c84,slope)
      if(i%4===0) {
        const sx=side*50.8, sy=height(sx,z)
        j.cylinder(sx,sy+4,z,.089,.18,8.64,iron,7)
        j.beam(sx,sy+8,z,sx-side*2.8,sy+8.9,z,.14,iron)
        j.box(sx-side*3,sy+8.9,z,1.32,.22,.44,iron)
        if(random()>.42) light(x,z).box(sx-side*3,sy+8.78,z,1.2,.073,.4,0xffb353)
      }
      if(i%2===0) {
        for(let k=0;k<(low?3:8);k++){
          const xx=x+18*(random()-.5), zz=z+8*(random()-.5)
          j.box(xx,y+.14,zz,.86*random()+.12,.39*random()+.2,.92*random()+.1,pick(rubble),random(),random()*5,random())
        }
      }
    }
  }
  for(const side of [-1,1]) {
    for(let i=0;i<26;i++) {
      const x=side*(122+random()*80), z=104-21*i
      distantTower(x,z)
    }
    for(let i=0;i<11;i++) distantTower(-123+24*i,side>0?130+random()*98:-406-random()*97)
  }
  function distantTower(x,z) {
    const y=height(x,z), h=18+random()**1.7*61, w=12+random()*15, d=14+random()*13
    const j=at(x,z), tint=pick([0x6b6861,0x716961,0x4e5458,0x786d61,0x5d5550])
    j.box(x,y+h*.5-3,z,w,h+6,d,tint,0,0,0,.38)
    j.box(x,y+h,z,w*.63,5,d*.56,tint)
    const vertical=random()<.3
    if(vertical) {
      for(let i=1;i<6;i++){
        j.box(x+w*(i/6-.5),y+h*.5,z,w*.073,h-3,d+.11,0x3c4041)
        j.box(x,y+h*.5,z+d*(i/6-.5),w+.11,h-3,d*.073,0x3c4041)
      }
    }else for(let i=6;i<h-1;i+=low?7.8:4.2) {
      j.box(x,y+i,z,w+.08,low?2.46:1.53,d+.08,0x333636)
    }
    if(random()>.6) j.box(x,y+h+5,z,.44,12,.44,iron)
    solid(x,z,w/2,d/2,y-6,y+h+2.5)
  }
  fires(ctx,[[-53,-9,1.14],[10,-80,.8],[-6,-148,1.35],[55,-111,1.3],[-51,-195,1.28],[49,-270,1],[-97,-329,1.52]])
}

// A single depth-tested mesh per effect, shared between all burn sites.
function fires({group,height,low,random,animations},sites) {
  const texture=noiseTexture(true)
  const right=new THREE.Vector3(), up=new THREE.Vector3()
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]]
  for(const fire of [false,true]) {
    const perSite=fire?(low?10:22):(low?8:15)
    const n=sites.length*perSite
    const positions=new THREE.BufferAttribute(new Float32Array(n*12),3).setUsage(THREE.DynamicDrawUsage)
    const colors=new THREE.BufferAttribute(new Float32Array(n*16),4).setUsage(THREE.DynamicDrawUsage)
    const indices=[], uv=[], particles=[]
    for(const [x,z,s] of sites) for(let i=0;i<perSite;i++) {
      const b=particles.length*4
      uv.push(0,0,1,0,1,1,0,1)
      indices.push(b,b+1,b+2,b,b+2,b+3)
      particles.push({x:x+(random()-.5)*2.9*s,y:height(x,z)+.33,z:z+(random()-.5)*2.2*s,s,phase:(i+random())/perSite,rate:random()*.35+.8,spark:fire&&i>perSite*.48})
    }
    const geometry=new THREE.BufferGeometry()
    geometry.setAttribute('position',positions)
    geometry.setAttribute('color',colors)
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
    geometry.setIndex(indices)
    const material=new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,map:texture,vertexColors:true,
      blending:fire?THREE.AdditiveBlending:THREE.NormalBlending, toneMapped:!fire})
    const mesh = new THREE.Mesh(geometry,material)
    mesh.frustumCulled=false
    mesh.renderOrder=fire?4:3
    group.add(mesh)
    animations.push((_,time,camera)=>{
      if(!camera) return
      right.set(1,0,0).applyQuaternion(camera.quaternion)
      up.set(0,1,0).applyQuaternion(camera.quaternion)
      for(let i=0;i<n;i++){
        const {x,y,z,s,phase,rate,spark}=particles[i]
        const t=(time*rate*(fire?(spark?.38:.93):.066)+phase)%1
        const rise=s*t*(fire?(spark?11:4):53)
        const dx=x+Math.sin(time*rate+phase*TAU)*rise*.085-rise*(fire?.21:.35*t)
        const dy=y+rise+(fire?.3:2.1), dz=z+Math.cos(time*.61+phase*TAU)*rise*.08
        const width=s*(fire?(spark?.08:1.26-.85*t):6+17*t)
        const h=width*(fire?1.72:1.13)
        const shade=.017+t*.074
        for(let j=0;j<4;j++) {
          const a=corners[j][0]*width,b=corners[j][1]*h
          positions.setXYZ(i*4+j,dx+right.x*a+up.x*b,dy+right.y*a+up.y*b,dz+right.z*a+up.z*b)
          if(fire) colors.setXYZW(i*4+j,1.2,.03+.25*(1-t),.005,1-t*t)
          else colors.setXYZW(i*4+j,shade*1.2,shade,shade*.87,Math.min(.79,(1-t)*1.2,t*14))
        }
      }
      positions.needsUpdate=colors.needsUpdate=true
    })
  }
}

// On mobile the sun shadow map is disabled. Bake a soft contact patch into
// one terrain-conforming mesh so buildings remain anchored to the ground.
function contactShadows(group,height,footprints) {
  const positions=[], colors=[], indices=[]
  for(const [x,z,w,d] of footprints) {
    const size=8, margin=2.45
    for(let i=0;i<=size;i++) for(let j=0;j<=size;j++) {
      const dx=(i*.25-1)*(w+margin), dz=(j*.25-1)*(d+margin)
      const dist=Math.hypot(Math.max(0,Math.abs(dx)-w),Math.max(0,Math.abs(dz)-d))
      const k=positions.length/3
      positions.push(x+dx,height(x+dx,z+dz)+.055,z+dz)
      colors.push(.011,.008,.006,.53*Math.max(0,1-dist/margin))
      if(i<size && j<size) indices.push(k,k+1,k+size+1,k+1,k+size+2,k+size+1)
    }
  }
  const geometry=new THREE.BufferGeometry()
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3))
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,4))
  geometry.setIndex(indices)
  group.add(new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({
    transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,
    vertexColors:true
  })))
}

export function addLandmarks({group,scene,height,solid,low=false}) {
  const batches = new Map(), lights = batch(), animations=[]
  const opts={vertexColors:true,map:noiseTexture()}
  const material=low?new THREE.MeshLambertMaterial(opts):new THREE.MeshStandardMaterial({...opts,roughness:.83,metalness:.08})
  const at=(x,z)=>{
    const key=Math.floor((x+48)/96)+','+Math.floor(z/128)
    if(!batches.has(key)) batches.set(key,batch())
    return batches.get(key)
  }
  const footprints=[]
  function register(x,z,w,d,bottom,top) {
    solid(x,z,w,d,bottom,top)
    if(low && Math.abs(x)<94 && w<15 && d<15) {
      const y=height(x,z)
      if(y>.1 && bottom<=y+.25) footprints.push([x,z,w,d])
    }
  }
  const context={group,height,solid:register,low,at,light:()=>lights,random:rng(823),dynamic:part=>part.build(group,material),animations}
  if(scene==='ridge') alpine(context)
  else if(scene==='coast') coast(context)
  else district(context)
  for(const part of batches.values()) part.build(group,material)
  lights.build(group,new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false}))
  if(footprints.length) contactShadows(group,height,footprints)
  return (dt,time,camera)=>{
    for(const animate of animations) animate(dt,time,camera)
  }
}
