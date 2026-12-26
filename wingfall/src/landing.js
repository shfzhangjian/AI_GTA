import * as T from 'three'

// Metres relative to the landing site's shoreline. Positive local Z faces
// toward the inbound flight. Nothing in the ±32 m corridor rises above turf.
const V = T.Vector3, {sin, cos, PI, sqrt, max, abs} = Math
const red = 0xf34415, white = 0xf5efdd, blue = 0x142634
const chrome = 0x9eabb0, windowBlue = 0x254459, slate = 0x3b4a53
const forward = new V(0,0,1), up = new V(0,1,0), right = new V(1,0,0)
const sides = [-1,1]
const tau = 2 * PI
const color = new T.Color()

// Concatenate the static parts into a single vertex-colored draw. Animated
// sails and windsocks use the same finish but have their own local transform.
class Shapes {
  constructor() { this.positions=[]; this.colors=[] }
  tri(a,b,c,tint,shade=1) {
    color.set(tint).multiplyScalar(shade)
    for (const v of [a,b,c]) {
      this.positions.push(v.x,v.y,v.z)
      this.colors.push(color.r,color.g,color.b)
    }
  }
  quad(a,b,c,d,tint,shade=1) {
    this.tri(a,b,c,tint,shade)
    this.tri(a,c,d,tint,shade)
  }
  box(x,y,z,w,h,d,tint,axis=right,top=up,across=forward) {
    const p = new V(x,y,z)
    const pts = []
    for (let i=0;i<8;i++) {
      pts.push(p.clone().addScaledVector(axis,(i&1?.5:-.5)*w)
        .addScaledVector(top,(i&2?.5:-.5)*h).addScaledVector(across,(i&4?.5:-.5)*d))
    }
    for (const [a,b,c,d,s] of [[0,2,3,1,.84],[4,5,7,6,.9],[1,3,7,5,.85],
      [0,4,6,2,.83],[2,6,7,3,1],[0,1,5,4,.57]])
      this.quad(pts[a],pts[b],pts[c],pts[d],tint,s)
  }
  beam(a,b,w,tint,h=w) {
    const center = a.clone().lerp(b,.5)
    const f = b.clone().sub(a).normalize()
    const x = (abs(f.y)>.99 ? right : up).clone().cross(f).normalize()
    this.box(center.x,center.y,center.z,w,h,a.distanceTo(b),tint,x,f.clone().cross(x),f)
  }
  build(parent,material) {
    const geom = new T.BufferGeometry()
    geom.setAttribute('position',new T.Float32BufferAttribute(this.positions,3))
    geom.setAttribute('color',new T.Float32BufferAttribute(this.colors,3))
    geom.computeVertexNormals()
    const obj = new T.Mesh(geom,material)
    obj.castShadow = obj.receiveShadow = true
    parent.add(obj)
    return obj
  }
}

function targetMap() {
  // Rings and the wing emblem share one canvas to avoid depth flicker on
  // long approach shots. The marker reads from the south side of the field.
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1024
  const c = canvas.getContext('2d')
  c.translate(512,512)
  const ink='#172733', orange='#ff4b14', bone='#fff4db'
  const circle = (r,tint) => {
    c.fillStyle=tint; c.beginPath(); c.arc(0,0,r,0,tau); c.fill()
  }
  circle(514,ink); circle(497,bone); circle(476,orange)
  circle(411,bone); circle(393,ink)
  circle(322,bone); circle(284,orange)
  for (let i=0;i<72;i++) {
    c.rotate(tau/72)
    c.fillStyle=bone
    if (i%9===0) c.fillRect(-16,-465,32,126)
    else if (i%3===0) c.fillRect(-7,-387,14,47)
    else c.fillRect(-2,-383,4,18)
  }
  for (const s of sides) {
    c.save(); c.scale(s,1)
    c.beginPath(); c.moveTo(0,-18); c.lineTo(58,108)
    c.lineTo(111,108); c.lineTo(220,-88); c.lineTo(142,-88)
    c.lineTo(89,16); c.lineTo(41,-88); c.lineTo(0,-88)
    c.fillStyle=bone; c.fill(); c.restore()
  }
  c.strokeStyle='rgba(29,30,33,.19)'
  c.lineWidth=2
  for(let i=0;i<24;i++) {
    c.rotate(tau/24); c.beginPath();c.moveTo(0,323);c.lineTo(0,507);c.stroke()
  }
  // Subtle weathering on the canvas. Keep this deterministic for replay.
  let seed=73
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  c.fillStyle='rgba(27,27,15,.14)'
  for(let i=0;i<11200;i++) c.fillRect(1024*rand()-512,1024*rand()-512,1+rand()*4,1+rand()*2)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=8
  return map
}

function tent(b,x,y,z,color,medic) {
  const w=3.6,d=4.8,eave=y+2.53,ridge=y+4.17
  b.box(x,y+.88,z,2*w-0.23,3.14,2*d-.22,color)
  b.box(x,y+.34,z,2*w-.15,1.035,2*d-.14,blue)
  for(const s of sides) {
    b.tri(new V(x-w,eave,z+s*d),new V(x+w,eave,z+s*d),new V(x,ridge,z+s*d),color)
    const outer=x+s*w
    const slope = z0 => new V(outer,eave,z0)
    b.quad(slope(z-d),slope(z+d),new V(x,ridge,z+d),new V(x,ridge,z-d),color)
    for(const h of [-d,-d*.5,0,d*.5,d]) {
      b.beam(slope(z+h),new V(x,ridge,z+h),.1,white)
      b.box(outer,y+1,z+h,.09,3.2,.09,chrome)
      if(abs(h)>d*.75) b.beam(slope(z+h),new V(outer+s*1.56,y-.33,z+h*1.12),.036,white)
    }
    for(const t of [-3.62,-1.18,1.18,3.62]) {
      b.box(outer-.084*s,y+1.67,z+t,.089,1.12,1.59,white)
      b.box(outer-.04*s,y+1.68,z+t,.095,.948,1.44,windowBlue)
    }
    b.box(x+s*1.121,y+1.25,z+d-.03,.14,2.53,.19,white)
  }
  b.box(x,y+1.225,z+d-.058,2.154,2.55,.144,blue)
  b.box(x,y+.097,z+d+.394,2.52,.23,.91,slate)
  if(medic) {
    b.box(x,y+2.988,z+d+.041,1.29,1.031,.077,red)
    b.box(x,y+2.988,z+d+.082,.298,.84,.05,white)
    b.box(x,y+2.988,z+d+.084,.843,.29,.059,white)
  }
}

function crate(b,x,y,z,w,tint) {
  b.box(x,y+.29*w,z,w,.73*w,w*.81,tint)
  for(const s of sides) b.box(x+s*.34*w,y+.28*w,z,.079*w,.8*w,w*.835,slate)
  b.box(x,y+.37*w,z+.413*w,w*.337,w*.095,.031,white)
}

function yacht(accent) {
  const b = new Shapes()
  const stations=[[-6,.75,1.3],[-3.1,1.91,1.21],[1.4,2.02,1.37],[4.38,1.13,1.66],[6.31,.025,1.98]]
  for (let i=1;i<stations.length;i++) {
    const [x,w,h]=stations[i-1], [u,r,v]=stations[i]
    b.quad(new V(x,h,-w),new V(u,v,-r),new V(u,v,r),new V(x,h,w),white)
    for (const s of sides) {
      const a=new V(x,h,w*s), d=new V(u,v,r*s)
      const p=new V(x,.51,w*s*.89), q=new V(u,.51,r*s*.89)
      b.quad(a,d,q,p,white)
      b.beam(a.clone().lerp(p,.25),d.clone().lerp(q,.25),.149,accent)
      b.quad(p,q,new V(u,-.51,r*s*.52),new V(x,-.51,w*s*.52),blue)
      b.beam(a,d,.081,blue)
    }
  }
  b.box(-6,.53,0,.16,1.54,1.49,white)
  b.box(-.68,1.53,0,5.16,.84,2.633,white)
  b.box(-.68,1.912,0,3.85,.56,2.53,windowBlue)
  b.box(-.68,2.228,0,4.03,.141,2.716,white)
  b.box(.67,8.75,0,.15,14.33,.157,slate)
  b.box(-1.97,3.51,0,5.48,.155,.161,slate)
  for(const s of sides) {
    b.beam(new V(s*5.64,1.84,0),new V(.67,15.79,0),.034,slate)
    const cloth=(u,v)=>new V(.67+s*(.152+u*(s<0?5.13:4.466))*(1-v),
      (s<0?3.65:2.211)+v*(s<0?11.833:12.007),sin(u*PI)*(1-v)*.785)
    for(let j=0;j<14;j++) for(let i=0;i<7;i++) {
      const col=j===2||j===3||j===12?accent:j===1?blue:white
      b.quad(cloth(i/7,j/14),cloth((i+1)/7,j/14),cloth((i+1)/7,(j+1)/14),cloth(i/7,(j+1)/14),col,1-j*.011)
    }
  }
  return b
}

function sock(scene,mat,x,y,z) {
  const geo = new T.BufferGeometry(), indexes=[], colors=[]
  const pos = new T.BufferAttribute(new Float32Array(16*12*3),3)
  for (let k=0;k<15;k++) for(let j=0;j<12;j++) {
    const a=k*12+j, b=k*12+(j+1)%12
    indexes.push(a,b,b+12,b+12,a+12,a)
  }
  for (let k=0;k<16;k++) {
    color.set((k/3|0)%2 ? white : red)
    for(let j=0;j<12;j++) colors.push(color.r,color.g,color.b)
  }
  geo.setAttribute('position',pos)
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(indexes)
  geo.boundingSphere = new T.Sphere(new V(), 6.3)
  const mesh=new T.Mesh(geo,mat)
  mesh.position.set(x,y,z)
  scene.add(mesh)
  return t => {
    const swell=.53+.09*sin(t*1.8+z)
    for(let k=0;k<16;k++) {
      const u=k/15, r=.64-.371*u
      const curl=.14*sin(t*3-u*4+z)*u
      for(let j=0;j<12;j++) {
        const a=tau*j/12
        pos.setXYZ(k*12+j,.34+4.91*u+curl,-swell*u*u*3.41+r*cos(a)+curl,.48*sin(t*.97-2*u)*u+r*sin(a))
      }
    }
    pos.needsUpdate=true
    geo.computeVertexNormals()
  }
}


// Bake the shelter and mast silhouettes into one little terrain-conforming
// decal. It follows the terrain's own 2.5 × 5 m triangle split, so the
// contact shadows remain attached on the sloping ground beside the beach.
function contactShadows(group,ground,tents) {
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=1024
  const c=canvas.getContext('2d')
  c.translate(512,512)
  c.scale(5.12,5.12)
  c.fillStyle=c.strokeStyle='#071322'
  c.shadowColor='rgba(6,12,20,.48)'
  c.shadowBlur=3
  function shape(points) {
    c.beginPath()
    for(const [x,z] of points)c.lineTo(x,z)
    c.closePath()
    c.fill()
  }
  for(const [x,z] of tents) {
    c.save()
    c.translate(x,z)
    shape([[-3.58,-4.84],[3.67,-4.84],[6.37,-3.45],[6.37,6.14],[4.62,7.11],
      [-.8,6.14],[-3.58,4.81]])
    c.fillRect(-3.96,-5.08,7.94,10.45)
    c.restore()
  }
  function line(x,z,len,dx,dz) {
    c.lineWidth=len
    c.beginPath()
    c.moveTo(x,z)
    c.lineTo(x+dx,z+dz)
    c.stroke()
  }
  line(-66,-6,.25,16.48,8.15)
  for(const side of sides) {
    const x=side<0?-49:41,z=side*18
    line(x,z,.205,10.99,5.38)
    line(x+11,z+5.38,.82,3.56,-.92)
    c.fillRect(x-.88,z-.83,2.16,1.96)
  }
  const tex=new T.CanvasTexture(canvas)
  tex.colorSpace=T.SRGBColorSpace
  tex.anisotropy=4
  const m = new T.MeshBasicMaterial({
    map:tex,transparent:true,opacity:.54,depthWrite:false,polygonOffset:true,
    polygonOffsetFactor:-1,polygonOffsetUnits:-4
  })
  const g=new T.BufferGeometry(), pos=[],uv=[],ind=[]
  for (const side of sides) for(let row=0;row<=21;row++) for(let col=0;col<=24;col++) {
    const x=side*(32.5+col*2.5), z=45-row*5
    const i=pos.length/3
    pos.push(x,ground(x,z)+.017,z)
    uv.push(.5+.005*x,.5-.005*z)
    if(row&&col) {
      if(side===1)ind.push(i-26,i-25,i,i-26,i,i-1)
      else ind.push(i-25,i-26,i-1,i-25,i-1,i)
    }
  }
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(ind)
  group.add(new T.Mesh(g,m))
}

// Thin surf ribbon. Fit the waterline from elevation samples, then use
// broken, advancing wave fronts to reveal the shallow band outside it.
function breakers(group,ground) {
  const g=new T.BufferGeometry(), pos=[],uv=[],ind=[]
  for(let i=0;i<=192;i++) {
    const a=tau*i/192
    let lo=47,hi=179
    for(let k=0;k<11;k++) {
      const mid=(lo+hi)/2
      if(ground(cos(a)*mid,sin(a)*mid/.82)>0)lo=mid
      else hi=mid
    }
    const width=18+2*cos(7*a)+3*sin(4*a)
    for(let j=0;j<2;j++) {
      const r=hi-4+j*width
      pos.push(cos(a)*r,.032,sin(a)*r/.82)
      uv.push(i/192,j)
    }
    if(i) {
      const k=i*2
      ind.push(k-2,k,k-1,k-1,k,k+1)
    }
  }
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(ind)
  const material=new T.ShaderMaterial({
    uniforms:{clock:{value:0}},
    depthWrite:false,transparent:true,side:T.DoubleSide,forceSinglePass:true,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,
    vertexShader:'varying vec2 shore;varying float w;void main(){shore=position.xz;w=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `
      varying vec2 shore;
      varying float w;
      uniform float clock;
      float hash(vec2 p) {
        vec3 q=fract(vec3(p.xyx)*vec3(.1093,.1021,.0937));
        q+=dot(q,q.yzx+31.59);
        return fract((q.y+q.x)*q.z);
      }
      float noise(vec2 p) {
        vec2 i=floor(p),v=fract(p);
        v=v*v*(3.-2.*v);
        return mix(mix(hash(i),hash(i+vec2(1,0)),v.x),
                   mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),v.x),v.y);
      }
      void main() {
        float base=noise(shore*.18);
        float age=clock*.19;
        float chop=noise(shore*1.07+vec2(age,-age));
        float foam=noise(shore*3.93+age*.61);
        float v=w+.245*(base-.5)+.062*(chop-.5);
        float waves=sin(14.*v+age*9.+.44*foam);
        float crest=smoothstep(.36,1.36,waves+.63*foam-.28*base);
        float pool=1.-smoothstep(.24,.94,v);
        float alpha=(.24+.73*crest*chop+.31*foam)*pool;
        vec3 c=mix(vec3(.032,.31,.317),vec3(.83,.97,1.),crest*.91);
        gl_FragColor=vec4(c,alpha*(1.-smoothstep(.74,1.,w)));
      }
    `
  })
  group.add(new T.Mesh(g,material))
  return time=>{material.uniforms.clock.value=time}
}

export function createLanding(scene,height) {
  const group=new T.Group()
  group.name='WF07 | island air rescue'
  group.position.z=-6465
  scene.add(group)
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.86})
  const disk=new T.CircleGeometry(22,128)
  disk.rotateX(-PI/2)
  const marker=new T.Mesh(disk,new T.MeshStandardMaterial({
    map:targetMap(),roughness:.96,polygonOffset:true,polygonOffsetFactor:-2,
    polygonOffsetUnits:-5,emissive:0x160e09
  }))
  marker.name='Ground target'
  marker.position.y=4.531
  marker.receiveShadow=true
  group.add(marker)
  const ground=(x,z)=>height(x,6465-z)
  let seed=1142
  const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const b=new Shapes(), updateSocks=[], yachts=[]
  // Scattered rescue shelters, supply crates and a radio mast on the west
  // side. Orient openings so they read when inbound from the lighthouse.
  const tents=[[-53,16,red,true],[-67,9,white,false],[-55,-6,blue,true],[61,-34,white,false]]
  contactShadows(group,ground,tents)
  const surf=breakers(group,ground)
  for (const [x,z,tint,medic] of tents) {
    const y=ground(x,z)
    tent(b,x,y,z,tint,medic)
    for(let i=0;i<4;i++) {
      const x0=x-4.5+i*1.43,z0=z+7.14+rng()
      crate(b,x0,ground(x0,z0),z0,1.23,i%2?0x9b7d4b:0x566253)
    }
  }
  const mastY=ground(-66,-6)
  b.box(-66,mastY+7.31,-6,.199,15.46,.199,chrome)
  for(let i=0;i<5;i++) b.box(-66,mastY+11.612+i*.72,-6,4.6-i*.735,.09,.087,slate)
  for (const s of sides) {
    b.beam(new V(-66,mastY+10,-6),new V(-66+s*7,ground(-66+s*7,-11)-.418,-11),.032,chrome)
    const x=s<0?-49:41,z=s*18,y=ground(x,z)
    b.box(x,y+.08,z,1.61,.506,1.61,slate)
    for(let i=0;i<8;i++) b.box(x,y+.625+i*1.25,z,.154,1.25,.154,i%2?red:white)
    b.box(x+.2,y+10,z,.56,.099,.099,slate)
    updateSocks.push(sock(group,mat,x,y+10,z))
    // Low approach boards line the edges of the landing area.
    for(let i=0;i<6;i++) {
      const x0=s*(39+i*2.694),z0=31+i*8.15
      const h=ground(x0,z0)
      b.box(x0,h+.54,z0,.149,1.68,.139,slate)
      b.box(x0,h+1.19,z0,1.28,.504,.134,red)
      b.box(x0,h+1.20,z0,.426,.527,.15,white)
    }
  }

  // Fractured coastal basalt. Choose shoreline points by elevation instead
  // of a fixed ellipse so that the rocks meet the actual terrain.
  function rock(x,z,h,r) {
    const a=rng()*tau, k=.56+rng()*.49, lift=(.58+rng()*.7)*r
    const bottom=[], shelf=[], top=[]
    for (let i=0;i<7;i++) {
      const theta=a+i*tau/7, v=r*(.77+rng()*.4)
      const dx=cos(theta)*v, dz=sin(theta)*v*k
      bottom.push(new V(x+dx,h-r*1.7,z+dz))
      shelf.push(new V(x+dx,h+lift*(.23+.45*rng()),z+dz))
      top.push(new V(x+dx*.46+.17*r,h+lift*(.71+rng()*.33),z+dz*.65))
    }
    const tint=rng()>.38?0x555858:0x66615a
    const peak=new V(x+.16*r,h+lift,z-.08*r)
    for(let i=0;i<7;i++) {
      const j=(i+1)%7
      b.quad(bottom[j],bottom[i],shelf[i],shelf[j],0x333e40,.61+.39*rng())
      b.quad(shelf[j],shelf[i],top[i],top[j],tint,.74+.43*rng())
      b.tri(top[j],top[i],peak,tint,.95+.32*rng())
    }
  }
  for(let i=0;i<42;i++) {
    const angle=tau*(i+rng())/42
    let lo=56,hi=166
    for(let iter=0;iter<10;iter++) {
      const r=(lo+hi)*.5
      if(ground(r*cos(angle),r*sin(angle)/.82)>.09) lo=r
      else hi=r
    }
    const x=hi*cos(angle), z=hi*sin(angle)/.82
    if(abs(x)<52) continue
    const r=1.75+4.87*rng()
    for(let j=0;j<8;j++) {
      const u=x+(rng()-.5)*19,v=z+(rng()-.5)*24
      const y=ground(u,v)
      if(y>3.5) continue
      rock(u,v,max(-.87,y-.45),r*(j?.21+.62*rng():1))
    }
  }
  // Tufts of dune grass in the transition between camp and shore.
  for(let i=0;i<940;i++) {
    const x=(rng()>.5?1:-1)*(53+58*rng()), z=(rng()-.5)*210
    const h=ground(x,z)
    if(h<1.34||h>5.97||(x<0&&x>-78&&abs(z)<32)) continue
    for(let j=0;j<7;j++) {
      const u=x+(rng()-.5)*1.23,v=z+(rng()-.5)*1.23
      const dy=rng()*.63+.22
      b.tri(new V(u-.24,h-.28,v-.11),new V(u+.24,h-.28,v+.14),
        new V(u+dy*.63,h+dy,v+(rng()-.5)*.67),rng()>.4?0x838353:0xb49e5a,.58+.53*rng())
    }
  }
  b.build(group,mat)
  for(const [x,z,yaw,size,tint] of [[-165,94,-.97,1.3,red],[172,-87,.61,1.6,blue],
    [246,-113,-.82,1.31,0xe9b54e],[-98,-226,.36,1.37,red]]) {
    if(ground(x,z)>-1) continue
    const boat=yacht(tint).build(group,mat)
    boat.position.set(x,0,z)
    boat.rotation.order='YXZ'
    boat.rotation.y=yaw
    boat.scale.setScalar(size)
    yachts.push(boat)
  }
  function update(time) {
    surf(time)
    for(const move of updateSocks) move(time)
    for(const boat of yachts) {
      const phase = time*1.12+boat.position.x
      boat.position.y=.168*sin(phase)
      boat.rotation.x=.052*sin(phase*.81)
      boat.rotation.z=.019*cos(phase)
    }
  }
  update(0)
  return update
}
