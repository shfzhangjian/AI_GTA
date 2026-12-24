import * as T from 'three'

// Permanent wear in model space. Channels carry powder coat, brushed grain,
// tool marks and slow changes of finish; trilinear mip levels keep it steady.
let surface
function metal() {
  if(surface)return surface
  const N=512, pixels=new Uint8Array(N*N*4)
  let seed=2023
  function rand(){ seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296 }
  for(let y=0;y<N;y++) {
    let grain=rand()
    for(let x=0;x<N;x++) {
      const n=(x+y*N)*4
      pixels[n]=Math.floor(rand()*256)
      grain=grain*.923+rand()*.077
      pixels[n+1]=Math.min(255,Math.max(0,128+(grain-.5)*730))
      pixels[n+3]=Math.floor(rand()*256)
    }
  }
  for(let i=0;i<420;i++) {
    let x=rand()*N,y=rand()*N
    const dir=rand()*6.28,len=2+Math.pow(rand(),4)*63
    const dx=Math.cos(dir),dy=Math.sin(dir)
    for(let k=0;k<len;k++){
      const j=4*(((x|0)&511)+((y|0)&511)*N)+2
      pixels[j]=Math.floor((rand()*.6+.4)*220*Math.sin(k/len*Math.PI))
      x+=dx+(rand()-.5)*.25
      y+=dy+(rand()-.5)*.25
    }
  }
  const tex=new T.DataTexture(pixels,N,N,T.RGBAFormat)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.magFilter=T.LinearFilter
  tex.minFilter=T.LinearMipmapLinearFilter
  tex.anisotropy=4
  tex.generateMipmaps=true
  tex.needsUpdate=true
  const m=surface=new T.MeshStandardMaterial({vertexColors:true,roughness:.47,metalness:.31})
  m.onBeforeCompile=shader=>{
    shader.uniforms.coating={value:tex}
    const varies='varying vec2 paintUV; varying float edgeFade; varying float lamp;\n'
    shader.vertexShader=varies+'attribute vec2 coatUV; attribute float radiance; attribute float polish;\n'+shader.vertexShader.replace('#include <color_vertex>',`
      #include <color_vertex>
      lamp=radiance;
      edgeFade=polish;
      paintUV=coatUV;
    `)
    shader.fragmentShader=varies+'uniform sampler2D coating;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec4 grain=texture2D(coating,paintUV);
      vec4 patina=texture2D(coating,paintUV*.13);
      float matte=1.0-smoothstep(.004,.033,max(vColor.b,max(vColor.g,vColor.r)));
      float coat=smoothstep(.04,.32,max(vColor.r,max(vColor.b,vColor.g)));
      float scrape=clamp((edgeFade*.56+grain.b*1.15)*(.14+smoothstep(.39,.8,patina.g)),0.,.85);
      scrape*=1.-matte*.79;
      float weave=(grain.r-.5)*.212+(grain.g-.5)*.126+(patina.r-.5)*.093;
      diffuseColor.rgb*=1.+weave*(.74+matte*.73);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.291,.327,.391),scrape*(1.-clamp(lamp,0.,1.)));
    `).replace('#include <metalnessmap_fragment>',`
      #include <metalnessmap_fragment>
      metalnessFactor=clamp(.28+.19*edgeFade-.22*matte+.36*scrape-.17*coat,.0,.73);
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=clamp(.525+weave*.625+.175*matte-.205*edgeFade-.21*scrape,.235,.81);
    `).replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      vec3 V=normalize(vViewPosition);
      vec3 R=reflect(-V,normal);
      float fresnel=pow(1.-clamp(dot(normal,V),0.,1.),3.);
      float strip=exp(-18.*abs(R.y-.63))*smoothstep(-.3,.09,-R.z);
      float sky=pow(max(R.y*.5+.5,0.),3.);
      vec3 env=vec3(.37,.54,.73)*sky+vec3(.91,.933,1.)*strip;
      totalEmissiveRadiance+=lamp*vColor.rgb+env*((.103+fresnel*.61)*metalnessFactor+.075*edgeFade);
      totalEmissiveRadiance+=vec3(.32,.4,.5)*(.01+.081*edgeFade)*fresnel;
    `)
  }
  return m
}

// Keep planar faces flat, with breadth-weighted normals on bevel runs and
// smooth normals on the machined circular parts. Vertices stay split at seams.
function machine(g,world) {
  const p=g.attributes.position.array,n=g.attributes.normal.array,idx=g.index.array
  const area=new Float32Array(p.length/3)
  const uv=new Float32Array(area.length*2), scale=world?1.17:3.25
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
  for(let i=0;i<idx.length;i+=3) {
    const ia=idx[i],ib=idx[i+1],ic=idx[i+2]
    a.fromArray(p,ia*3);b.fromArray(p,ib*3);c.fromArray(p,ic*3)
    const ab=b.sub(a),ac=c.sub(a)
    const score=Math.sqrt(ab.cross(ac).length())+.0001
    area[ia]+=score;area[ib]+=score;area[ic]+=score
  }
  const groups=new Map()
  for(let i=0;i<p.length;i+=3) {
    // Project each face before smoothing, so a highlight moving over a
    // fillet never changes which way the grain runs.
    const x=Math.abs(n[i]),y=Math.abs(n[i+1]),z=Math.abs(n[i+2])
    uv[2*i/3]=(z>Math.max(x,y)?p[i]:p[i+2])*scale
    uv[2*i/3+1]=(y>Math.max(x,z)?p[i]:p[i+1])*scale
    const k=Math.round(p[i]*1e5)+'/'+Math.round(p[i+1]*1e5)+'/'+Math.round(p[i+2]*1e5)
    if(!groups.has(k))groups.set(k,[])
    groups.get(k).push(i)
  }
  const normals=new Float32Array(n.length),polish=new Float32Array(area.length)
  for(const group of groups.values()) for(const i of group) {
    a.fromArray(n,i);b.set(0,0,0)
    let edge=0
    for (const j of group) {
      c.fromArray(n,j)
      const dot=c.dot(a)
      if(dot<.58)continue
      const weight=area[j/3]
      b.addScaledVector(c,weight)
      if(dot<.901)edge=Math.max(edge,(1-dot)*Math.min(2.5,weight/area[i/3]))
    }
    b.normalize().toArray(normals,i)
    polish[i/3]=Math.min(1,edge*1.23)*(world?.38:1)
  }
  g.setAttribute('normal',new T.BufferAttribute(normals,3))
  g.setAttribute('coatUV',new T.BufferAttribute(uv,2))
  g.setAttribute('polish',new T.BufferAttribute(polish,1))
}
export function hardSurface(root,world=false) {
  for (const mesh of root.children) {
    machine(mesh.geometry,world)
    mesh.castShadow=mesh.receiveShadow=true
    mesh.material=metal()
  }
}

const labels=new Map()
export function stencil(root,text,x,y,z,w,h,rx=0,ry=0,rz=0,ink='#dce6ed') {
  if(typeof document==='undefined')return
  const key=text+ink
  if(!labels.has(key)){
    const canvas=document.createElement('canvas')
    canvas.width=768;canvas.height=96
    const ctx=canvas.getContext('2d')
    ctx.fillStyle=ink
    ctx.textBaseline='middle'
    ctx.font='900 72px "Arial Narrow", "Helvetica Neue", Arial, sans-serif'
    ctx.scale(745/ctx.measureText(text).width,1)
    ctx.fillText(text,2,52)
    const tex=new T.CanvasTexture(canvas)
    tex.colorSpace=T.SRGBColorSpace
    tex.anisotropy=8
    const mat=new T.MeshStandardMaterial({map:tex,transparent:true,opacity:.88,depthWrite:false,roughness:.64,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
    labels.set(key,mat)
  }
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),labels.get(key))
  mesh.name='mark'
  mesh.rotation.set(rx,ry,rz,'YXZ')
  mesh.position.set(x,y,z)
  mesh.receiveShadow=true
  root.add(mesh)
}

let glass
export function reflexGlass(root,y,z,rx,ry) {
  if(!glass)glass=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`
      varying vec2 u;
      varying vec3 ray;
      void main(){
        u=uv;
        vec4 p=modelViewMatrix*vec4(position,1.);
        ray=normalize(-p.xyz);
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec2 u;
      varying vec3 ray;
      void main(){
        vec2 p=u*2.-1.;
        float edge=pow(min(1.,length(p)),5.);
        float band=smoothstep(.59,.91,p.y+p.x*.28);
        vec3 c=mix(vec3(.05,.24,.275),vec3(.29,.61,.78),edge);
        c=mix(c,vec3(.63,.46,.34),band);
        gl_FragColor=vec4(c,.044+.247*edge+band*.106);
        #include <colorspace_fragment>
      }`,
  })
  const lens=new T.Mesh(new T.CircleGeometry(1,48),glass)
  lens.name='lens'
  lens.scale.set(rx,ry,1)
  lens.position.set(0,y,z)
  root.add(lens)
}
