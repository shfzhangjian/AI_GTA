// Original cosmetic badges. Coordinates below belong to the local artwork of each GLB.
// Each row describes three side-panel canvases as [outward, up, along Z, graphic scale].
import * as T from 'three'

const sockets={
  ar:   [[42, 12,-128,1.00],[42,  4,-332,1.00],[40, 56, 122, .92]],
  vx:   [[41,  8,-104, .87],[46,  2,-250, .80],[41, 60,  91, .74]],
  sr:   [[41, 11,-128,1.00],[42,  9,-351,1.08],[42, 63, 148, .98]],
  awm:  [[42,  8,-128,1.00],[42,  7,-350,1.05],[42, 63, 148, .98]],
  nova: [[83, 14,-107,1.10],[55, 11,-242, .84],[46, 72, 103, .74]],
  volt: [[42,  9,-144, .88],[43,  6,-343,1.10],[40, 54, 128, .96]],
  titan:[[56, 16,-142,1.04],[55,  7,-398,1.08],[52, 66, 123, .96]]
}
const palettes=[
  [0xff893c,0xffcc54,0xff5478],
  [0x42e4d9,0x47b4ff,0x91ed79],
  [0x77d9ff,0xb69aff,0x49e7a7]
]
const black=0x0a121e, carbon=0x202e3e, gunmetal=0x4b6175, foil=0xb1c2cc
const TAU=Math.PI*2

// The glints and rising light stripes run entirely on the GPU. No extra scene
// lights, transparent passes, textures or per-frame geometry uploads.
const paint=new T.ShaderMaterial({
  uniforms:{clock:{value:0}},
  vertexColors:true,
  vertexShader:`
    uniform float clock;
    attribute float energy;
    varying vec3 tint;
    void main(){
      vec3 n=normalize(normalMatrix*normal);
      vec3 pos=(modelViewMatrix*vec4(position,1.)).xyz;
      vec3 eye=normalize(-pos);
      float incidence=clamp(dot(n,eye),0.,1.);
      float edge=pow(1.-incidence,3.);
      vec3 light=normalize(vec3(-.24,.8,.62));
      vec3 sheen=normalize(light+eye);
      float spec=pow(max(dot(n,sheen),0.),18.);
      vec3 base=color*(.59+.76*max(dot(n,light),0.))+.14*spec+.08*edge;
      float wave=.5+.5*sin(clock*2.9+position.z*63.+position.y*19.);
      vec3 glow=color*(1.1+.28*wave)+vec3(.415,.45,.52)*max(0.,energy-1.)*(.44+.56*wave);
      tint=mix(base,glow,min(1.,energy));
      gl_Position=projectionMatrix*vec4(pos,1.);
    }`,
  fragmentShader:`
    varying vec3 tint;
    void main(){
      gl_FragColor=vec4(tint,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
})
paint.onBeforeRender=()=>{paint.uniforms.clock.value=performance.now()*.001%450}

// Build just nine small, independent graphics, then fit their vertices to each
// avatar. Flat faces preserve the cut-glass facets even on a tiny screen.
function template(slot,choice){
  const accent=palettes[slot][choice-1]
  const dark=new T.Color(accent).multiplyScalar(.27).getHex()
  const data=[]
  function vertex(p,c,e){
    data.push(p[0],p[1],p[2],c.r,c.g,c.b,e)
  }
  function face(a,b,c,tint,e=0){
    const rgb=new T.Color(tint)
    vertex(a,rgb,e);vertex(b,rgb,e);vertex(c,rgb,e)
  }
  function disc(n,u,v,r,angle=0){
    return Array.from({length:n},(_,j)=>[u+r*Math.cos(angle+j*TAU/n),v+r*Math.sin(angle+j*TAU/n)])
  }
  function plate(shape,z,depth,c,e=0,cut=0){
    const n=shape.length
    let x=0,y=0
    for(const [a,b] of shape){x+=a/n;y+=b/n}
    const rim=shape.map(([a,b])=>[a,b,z+depth-cut])
    const top=shape.map(([a,b])=>[a+(x-a)*cut*.048,b+(y-b)*cut*.048,z+depth])
    for(let i=0;i<n;i++){
      const j=(i+1)%n,a=rim[i],b=rim[j],f=top[i],g=top[j]
      if(i>0&&j>0){
        face(top[0],f,g,c,e)
        if(z<0)face([...shape[0],z],[...shape[j],z],[...shape[i],z],carbon)
      }
      if(depth>cut){
        const p=[...shape[i],z],q=[...shape[j],z]
        face(p,q,b,c,e*.72);face(p,b,a,c,e*.72)
      }
      if(cut){
        const tint=c===carbon?gunmetal:c
        face(a,b,g,tint,e);face(a,g,f,tint,e)
      }
    }
  }
  function line(x,y,u,v,w,z,c,e=0,d=2){
    const t=w*.5/Math.hypot(u-x,v-y),dx=(y-v)*t,dy=(u-x)*t
    plate([[x-dx,y-dy],[u-dx,v-dy],[u+dx,v+dy],[x+dx,y+dy]],z,d,c,e)
  }
  function arc(n,r,t,z,start,end,c,e=1){
    for(let i=0;i<n;i++){
      const a=start+(end-start)*i/n,b=start+(end-start)*(i+1)/n
      const p=(h,a)=>[h*Math.cos(a),h*Math.sin(a),z]
      face(p(r-t,a),p(r,a),p(r,b),c,e)
      face(p(r-t,a),p(r,b),p(r-t,b),c,e)
    }
  }
  function jewel(n,x,y,r,z,angle=0){
    const shell=disc(n,x,y,r,angle),sky=[x-r*.17,y+r*.22,z+r*.72]
    for(let j=0;j<n;j++){
      face([...shell[j],z],[...shell[(j+1)%n],z],sky,j%3===2?dark:accent,j%3===1?1.68:.93)
    }
  }
  if(slot===0){
    // Three different luminous crests: eclipse, solar kite and trinity.
    const sides=[0,12,8,6][choice]
    plate(disc(sides,0,0,52,Math.PI/sides),-12,20,carbon,0,3)
    plate(disc(sides,0,0,46,Math.PI/sides),8,4,dark,.35)
    plate(disc(sides,0,0,42,Math.PI/sides),12,2,black)
    if(choice===1){
      for(let j=0;j<3;j++){
        const a=TAU*j/3
        arc(8,39,5,15,a+.07,a+1.94,accent,1.24)
        arc(2,30,2.5,15,a+.23,a+1.52,foil,.45)
      }
      plate(disc(8,0,0,24),14,5,gunmetal)
      jewel(8,0,0,20,19,Math.PI/8)
    }else if(choice===2){
      for(let s of [-1,1]){
        line(0,36,s*30,0,5,15,accent,1.08)
        line(0,-36,s*30,0,5,15,accent,1.08)
        line(s*33,-7,s*33,7,3,15,foil,.15)
      }
      plate(disc(4,0,0,22),14,3,dark)
      jewel(4,0,0,19,17)
      line(-14,0,14,0,2,31,accent,1.85)
    }else{
      const corners=disc(3,0,0,30,Math.PI*.5)
      for(let i=0;i<3;i++){
        const a=corners[i],b=corners[(i+1)%3]
        line(...a,...b,4,15,accent,1.1)
        plate(disc(6,...a,10),14,5,dark)
        jewel(6,...a,7.8,19)
      }
      jewel(3,0,0,16,15,Math.PI*.5)
    }
  }else if(slot===1){
    // A light bank, speed wave and three floating shards.
    plate([[-71,-16],[-53,-36],[56,-36],[73,-17],[73,16],[55,35],[-54,35],[-71,14]],-14,21,carbon,0,3.2)
    plate([[-64,-10],[-50,-27],[51,-27],[65,-12],[65,12],[50,26],[-52,26],[-64,11]],7,3,black)
    for(const s of [-1,1]){
      line(-44,s*30,42,s*30,3,7.5,accent,.77)
      line(s*62,-10,s*62,10,4,10,foil)
    }
    if(choice===1){
      for(let k=-2;k<=2;k++){
        const a=k*19
        line(a-5,-18,a+5,18,14,10,dark,0,6)
        line(a-4,-14,a+5,16,9,16,accent,k%2?1:1.42)
        line(a+4,10,a+6,16,8,18,foil,.9)
      }
    }else if(choice===2){
      for(let k=-1;k<=1;k++){
        const y=k*13
        line(-49,y-4,-8,y-4,6,10,accent,.8,5)
        line(-9,y-4,5,y+4,6,10,accent,1.35,5)
        line(4,y+4,47,y+4,6,10,accent,1,5)
      }
    }else{
      for(const k of [-1,0,1]){
        const x=k*34
        plate(disc(4,x,0,19),10,4,dark)
        jewel(4,x,0,15,14)
      }
    }
  }else{
    // Moving glyphs behind a narrow spine. All stay below the sight window.
    plate([[-54,-12],[-39,-24],[40,-24],[56,-8],[48,21],[-42,28],[-55,17]],-15,22,carbon,0,2.7)
    plate([[-49,-8],[-34,-20],[36,-20],[50,-6],[44,17],[-39,22]],7,4,black)
    line(-35,25,43,19,3,8,accent,.9)
    if(choice===1){
      for(let i=0;i<3;i++){
        const x=-36+i*26
        line(x,-13,x+15,1,9,11,accent,1,5)
        line(x,15,x+15,1,9,11,accent,1.3,5)
      }
    }else if(choice===2){
      for(const s of [-1,1]){
        line(s*35,-13,0,13,8,11,accent,1,6)
        line(s*37,3,s*16,18,4,11,accent,1.45,3)
      }
      jewel(4,0,-9,8,11)
    }else{
      for(const s of [-1,1]){
        line(s*37,-11,s*20,10,5,11,accent,1.2)
        line(s*37,5,s*27,16,4,11,foil)
      }
      line(-15,0,15,0,9,11,accent,1.5,4)
      line(0,-14,0,14,9,11.1,accent,1.5,4)
    }
  }
  return new Float32Array(data)
}

const templates=[], shared=new Map(), fitted=new WeakMap()
function geometry(key,code){
  const parts=sockets[key],sources=[]
  let count=0
  for(let i=0;i<3;i++){
    const variant=(code>>(2*i))&3
    if(!variant)continue
    const src=templates[i*4+variant]??=template(i,variant)
    count+=src.length/7*2
    sources.push([parts[i],src])
  }
  const pos=new Float32Array(count*3),rgb=new Float32Array(count*3),energy=new Float32Array(count)
  let k=0
  for(const [[x,y,z,s],src] of sources){
    for(const side of [-1,1]){
      for(let i=0;i<src.length;i+=7){
        const j=side===1?i:i+7*(2-2*((i/7)%3))
        pos[k*3]=side*(x+s*src[j+2])*.001
        pos[k*3+1]=(y+s*src[j+1])*.001
        pos[k*3+2]=(z-s*src[j])*.001
        rgb[k*3]=src[j+3];rgb[k*3+1]=src[j+4];rgb[k*3+2]=src[j+5]
        energy[k++]=src[j+6]
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(pos,3))
  g.setAttribute('color',new T.BufferAttribute(rgb,3))
  g.setAttribute('energy',new T.BufferAttribute(energy,1))
  g.computeVertexNormals()
  return g
}

export function clearMods(prop){
  const old=fitted.get(prop)
  if(!old)return
  prop.remove(old.mesh)
  if(--old.entry.users===0){
    old.entry.geometry.dispose()
    shared.delete(old.entry.id)
  }
  fitted.delete(prop)
}

// One draw per equipped model regardless of slot count. No work or allocations
// for identical snapshots, even if their incoming arrays are new every frame.
export function applyMods(prop,key,row){
  const code=(row?.[0]&3)|((row?.[1]&3)<<2)|((row?.[2]&3)<<4)
  const old=fitted.get(prop)
  if(!code&&!old)return
  if(old?.code===code&&old?.key===key)return
  if(old)clearMods(prop)
  if(!code||!sockets[key])return
  const id=key+code
  let entry=shared.get(id)
  if(!entry){
    entry={id,geometry:geometry(key,code),users:0}
    shared.set(id,entry)
  }
  entry.users++
  const mesh=new T.Mesh(entry.geometry,paint)
  mesh.name='Flux'
  prop.add(mesh)
  fitted.set(prop,{entry,code,key,mesh})
}
