import * as T from 'three'

// Multi-scale tileable density map. Each expanding lobe gets its own rotating
// coordinate frame; smoke cools and drifts independently after the flash.
function turbulence(){
  const n=256,out=new Uint8Array(n*n*4)
  for(let channel=0;channel<3;channel++){
    let gain=.54
    for(let grid=8;grid<=256;grid*=2){
      const values=Float32Array.from({length:grid*grid},()=>Math.random())
      const get=(x,y)=>values[x%grid+grid*(y%grid)]
      for(let y=0;y<n;y++)for(let x=0;x<n;x++){
        const tx=x*grid/n,ty=y*grid/n,i=tx|0,j=ty|0
        let a=tx-i,b=ty-j
        a=a*a*(3-2*a);b=b*b*(3-2*b)
        const f=(get(i,j)*(1-a)+get(i+1,j)*a)*(1-b)+(get(i,j+1)*(1-a)+get(i+1,j+1)*a)*b
        const index=4*(x+y*n)+channel
        out[index]=Math.min(255,out[index]+f*gain*242)
      }
      gain*=.494
    }
  }
  const tex=new T.DataTexture(out,n,n)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.generateMipmaps=true;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.needsUpdate=true
  return tex
}
export function makeImpact(scene){
  const lobes=[],n=320
  const geo=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(2,2))
  const place=new T.InstancedBufferAttribute(new Float32Array(4*n),4).setUsage(T.DynamicDrawUsage)
  const props=new T.InstancedBufferAttribute(new Float32Array(4*n),4).setUsage(T.DynamicDrawUsage)
  geo.setAttribute('place',place);geo.setAttribute('props',props)
  const mat=new T.ShaderMaterial({
    uniforms:{noiseTex:{value:turbulence()}},
    depthWrite:false,transparent:true,
    vertexShader:`
    attribute vec4 place,props;
    varying vec2 local;varying vec4 thermal;
    void main(){
      local=position.xy;thermal=props;
      vec4 center=modelViewMatrix*vec4(place.xyz,1.);
      center.xy+=local*place.w;
      gl_Position=projectionMatrix*center;
    }`,
    fragmentShader:`
    varying vec2 local;varying vec4 thermal;
    uniform sampler2D noiseTex;
    void main(){
      vec2 v=local;
      float d=dot(v,v);
      if(d>1.)discard;
      float age=thermal.x, angle=thermal.y+age*1.55;
      mat2 spin=mat2(cos(angle),-sin(angle),sin(angle),cos(angle));
      vec2 p=spin*v*(.29+age*.05)+vec2(thermal.y,-age*.43);
      vec3 cloud=texture2D(noiseTex,p).rgb;
      vec3 ripple=texture2D(noiseTex,p*2.66+cloud.rg*.22+age*.19).rgb;
      float t=cloud.r*.49+ripple.g*.28+cloud.b*.23;
      float edge=1.-d+(t-.52)*1.22;
      float mask=smoothstep(.03,.53,edge)*(1.-smoothstep(.69,1.,d));
      float lum=clamp((t-.2)*1.4+v.y*.11+.065*v.x,.0,1.);
      float temp=(t*.76+ripple.b*.37+.33-d*.26-age*1.61)*thermal.z;
      float shell=smoothstep(.12,.64,d)*smoothstep(.28,.61,lum);
      temp+=shell*.091*thermal.z;
      vec3 ash=mix(vec3(.019,.017,.018),vec3(.31,.26,.2),lum*lum+.096*(1.-age));
      vec3 flame=mix(vec3(1.65,.088,.005),vec3(4.1,1.22,.025),smoothstep(.20,.53,temp));
      flame=mix(flame,vec3(7.2,4.5,1.55),smoothstep(.51,.85,temp));
      vec3 col=mix(ash,flame,smoothstep(.081,.34,temp));
      gl_FragColor=vec4(col,mask*thermal.w*(1.-smoothstep(.45,1.,age)));
      #include <colorspace_fragment>
    }`
  })
  const mesh=new T.Mesh(geo,mat)
  mesh.renderOrder=4;mesh.frustumCulled=false;scene.add(mesh)
  const rnd=Math.random
  function ignite(x,y,z,r,power=1){
    const num=power>0.6?(r>6?19:13):5
    const weight=Math.min(2.36,Math.max(1,Math.sqrt(r*.35)))
    for(let i=0;i<num;i++){
      const a=i*2.4+rnd(),v=i===0?0:(.13+rnd()*.66)*r
      const size=r*(i===0?1.2:.47+rnd()*.51),rise=r*(.33+rnd()*1.3)
      lobes.push({x,y,z,dx:Math.sin(a)*v,dz:Math.cos(a)*v,r:size,rise,rot:rnd()*9,
        t:-rnd()*.075,life:(.98+rnd()*.82)*power*weight,hot:i===0?1.15:.64+rnd()*.56,alpha:.97})
    }
    // A low pressure front lifts dust before the hot core cools.
    if(r>4&&power>.6)for(let i=0;i<7;i++){
      const a=rnd()*Math.PI*2,d=r*(.13+rnd()*.42)
      lobes.push({x,y,z,dx:Math.sin(a)*d,dz:Math.cos(a)*d,r:r*(.33+rnd()*.45),
        rise:r*(1+rnd()*1.5),rot:rnd()*7,t:-rnd()*.34,life:(1.54+rnd())*weight,hot:.26,alpha:.75})
    }
    if(power>.6&&y<r)for(let i=0;i<14;i++){
      const a=i*.447,v=r*(1.33+rnd()*1.03)
      lobes.push({x,y:.13,z,dx:Math.cos(a)*v,dz:Math.sin(a)*v,r:r*.47,rise:r*.25,rot:rnd()*5,
        t:-rnd()*.046,life:(.67+rnd()*.6)*power*weight,hot:0,alpha:.42})
    }
    if(lobes.length>n)lobes.splice(0,lobes.length-n)
  }
  function update(dt,camera){
    let count=0
    for(let i=lobes.length-1;i>=0;i--){
      const b=lobes[i];b.t+=dt
      if(b.t>=b.life){lobes.splice(i,1);continue}
      b.distance=(b.x-camera.position.x)**2+(b.z-camera.position.z)**2+(b.y-camera.position.y)**2
    }
    lobes.sort((a,b)=>b.distance-a.distance)
    for(const b of lobes){
      const f=b.t/b.life
      if(f<0)continue
      const growth=1-Math.exp(-f*9)
      place.setXYZW(count,b.x+b.dx*growth+f*f*(.78+b.r*.43),b.y+b.rise*(growth*.28+f),b.z+b.dz*growth,
        b.r*(.12+growth*.75+f*.4))
      props.setXYZW(count++,f,b.rot,b.hot,b.alpha)
    }
    geo.instanceCount=count
    props.needsUpdate=place.needsUpdate=true
  }
  return {ignite,update,clear(){lobes.length=0}}
}
