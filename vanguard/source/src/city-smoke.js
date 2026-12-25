import * as T from 'three'

// Tiled, layered value noise. A shared texture avoids allocating canvas
// sprites, evaluating several octaves per fragment or animating via the CPU.
function cloudNoise(){
  const N=128,data=new Uint8Array(N*N)
  const hash=(x,z,n)=>{
    const f=Math.sin((x%n)*26.49+(z%n)*42.29)*45651
    return f-Math.floor(f)
  }
  const fade=x=>x*x*(3-2*x)
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    let p=0
    for(let n=4;n<128;n*=2){
      const u=x*n/N,v=y*n/N,i=u|0,j=v|0
      const a=fade(u-i),b=fade(v-j)
      p+=((hash(i,j,n)*(1-a)+hash(i+1,j,n)*a)*(1-b)+
        (hash(i,j+1,n)*(1-a)+hash(i+1,j+1,n)*a)*b)*2/n
    }
    data[x+y*N]=Math.min(255,p*260)
  }
  const texture=new T.DataTexture(data,N,N,T.RedFormat)
  texture.wrapS=texture.wrapT=T.RepeatWrapping
  texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipmapLinearFilter
  texture.generateMipmaps=true;texture.needsUpdate=true
  return texture
}
function billboards(group,noise,additive,limit){
  const geo=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry())
  const attr=()=>new T.InstancedBufferAttribute(new Float32Array(limit*4),4).setUsage(T.DynamicDrawUsage)
  const point=attr(),params=attr()
  geo.setAttribute('anchor',point)
  geo.setAttribute('plume',params)
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:additive?T.AdditiveBlending:T.NormalBlending,
    uniforms:{clouds:{value:noise}},
    vertexShader:`attribute vec4 anchor; attribute vec4 plume;
      varying vec4 v; varying vec2 p;
      void main(){
        vec4 q=modelViewMatrix*vec4(anchor.xyz,1.);
        if(plume.w<0.||plume.w>2.5)q+=modelViewMatrix*vec4(position.x*anchor.w,0.,position.y*plume.x,0.);
        else q.xy+=position.xy*vec2(anchor.w,plume.x);
        gl_Position=projectionMatrix*q;
        v=plume;
        p=uv*2.-1.;
      }`,
    fragmentShader:`uniform sampler2D clouds; varying vec2 p; varying vec4 v;
      void main(){
        vec2 uv=p*.42+vec2(v.y*.028,-v.y*.087);
        float n=texture2D(clouds,uv).r;
        float d=dot(p,p);
        ${additive?`
        if(v.w>1.5){
          gl_FragColor=vec4(1.,.46,.077,v.z*exp(-5.*d));
        }else{
          float tongue=.79-.32*p.y-.76*d+1.79*(n-.5);
          float hot=smoothstep(.49,1.21,tongue);
          vec3 flame=mix(vec3(1.,.105,.003),vec3(1.,.75,.19),hot);
          gl_FragColor=vec4(flame,v.z*smoothstep(.03,.75,tongue)*(1.-smoothstep(.62,1.,d)));
        }`:`
        float a=smoothstep(-.16,.36,.58+1.11*(n-.5)-d);
        vec3 ash=mix(vec3(.056,.053,.062),vec3(.33,.31,.306),n*n+.1*(1.+p.y));
        vec3 dust=vec3(.65,.576,.48)*(.81+.38*n);
        gl_FragColor=vec4(v.w<0.?vec3(.054,.043,.036):mix(ash,dust,v.w),a*v.z*(1.-smoothstep(.67,1.,d)));
        `}
      }`
  })
  const mesh=new T.Mesh(geo,material)
  mesh.frustumCulled=false;mesh.renderOrder=additive?4:3;group.add(mesh)
  let count=0
  return {
    put(x,y,z,w,h,t,a,k){
      if(count>=limit||a<=0)return
      point.setXYZW(count,x,y,z,w)
      params.setXYZW(count++,h,t,a,k)
    },
    finish(){
      mesh.visible=count>0
      geo.instanceCount=count
      if(count){
        point.needsUpdate=true;params.needsUpdate=true
      }
      count=0
    }
  }
}

export function citySmoke(group){
  const noise=cloudNoise(),smoke=billboards(group,noise,false,2304),flame=billboards(group,noise,true,1600)
  const stone=new T.InstancedMesh(new T.DodecahedronGeometry(.8),new T.MeshLambertMaterial({color:0x8f857a,flatShading:true}),500)
  stone.castShadow=true;stone.frustumCulled=false;group.add(stone)
  const transform=new T.Object3D()
  let count=0
  // Fire and smoke are parameterised by elapsed time, including for clients
  // joining a match after a shell hit. Phase offsets break up repeated curls.
  function fire(x,y,z,t,r,s,intensity=1){
    const u=t*.149+s*.26
    for(let i=0;i<12;i++){
      const age=(u+i/12)%1
      const a=i*7.43+s,swirl=Math.sin(a+t)*age
      const w=r*(2.35+6.7*age)
      const px=x+r*(age*age*5.2+.65*Math.sin(a)+swirl)
      const py=y+r*(.67+age*12.7)
      const pz=z+r*(Math.cos(a)*.52+.56*age)
      smoke.put(px,py,pz,w,w*1.14,a+t*1.3,Math.min(.85,1.4*(1-age))*intensity,.1*age)
    }
    const flicker=.78+.11*Math.sin(t*18+s)+.07*Math.sin(t*49+s*5)
    for(let i=0;i<5;i++){
      const q=s+i*3.71
      const h=r*(1.1+flicker*(1.4+.71*Math.sin(t*6+q)))
      flame.put(x+.57*r*Math.sin(q),y+h*.39,z+.63*r*Math.cos(q),r*1.16,h,t*9+q,.75*intensity,1)
      const age=(t*.72+i*.19)%1
      flame.put(x+r*(Math.sin(q)*(1+age)+age),y+r*(2+age*4),z+r*Math.cos(q),.074*r,.16*r,
        q,intensity*(1-age),1)
    }
    flame.put(x,y+.58*r,z,6*r,5*r,t,.62*flicker*intensity,2)
  }
  function collapse(b,t,ground){
    if(t<0||t>7)return
    const {x,z,r,h,bid}=b
    const fall=Math.sqrt(h/5.5)
    if(t<1.25)flame.put(x,ground+h*.39,z,r*4,r*3,t,1.3-t,2)
    for(let i=0;i<65;i++){
      const angle=i*3.87+bid*1.41,s=Math.sin(angle),c=Math.cos(angle)
      const age=t-.77*(i%7)/7-(i%3===1?fall*.54:0)
      if(age<0)continue
      const spread=r*(.62+.72*Math.sin(i*3.3)**2)*(1-Math.exp(-age*2))
      const size=r*(.51+.25*age+.49*Math.cos(i)**2)
      const elev=ground+age*(1+.81*Math.sin(i))+(i%3===0?h*.41:1.2)
      smoke.put(x+s*spread+age*.86,elev,z+c*spread,size,size*.93,i+age*2.4,
        Math.min(1,age*3)*Math.max(0,.82-.139*age),.62+.32*Math.cos(i)**2)
      if(i%3===0&&age<1.2)flame.put(x+s*spread,elev,z+c*spread,size,size*1.35,i+age*8,.88-age*.73,1)
      if(count>=500||age>3)continue
      const speed=5+6*Math.sin(i)**2
      const y=h*(.13+.54*Math.sin(i*.89)**2)+age*(2+i%6)-5.1*age*age
      if(y<0)continue
      const d=r*.33+speed*age
      transform.position.set(x+d*s,y+ground,z+d*c)
      transform.rotation.set(i+age*2.3,angle+age*2.7,age*(i%6+2))
      const k=.19+.28*(i%6)
      transform.scale.set(k,k*.45,k*1.9)
      transform.updateMatrix()
      stone.setMatrixAt(count++,transform.matrix)
    }
  }
  return {
    fire,collapse,
    ground(x,y,z,r,intensity,t){
      smoke.put(x,y+.145,z,r*5.3,r*4.4,x-z,.84,-1)
      flame.put(x,y+.168,z,r*6.4,r*6.4,0,intensity*(.44+.11*Math.sin(t*17+x)),3)
    },
    flush(){
      flame.finish();smoke.finish()
      stone.visible=count>0;stone.count=count
      if(count)stone.instanceMatrix.needsUpdate=true
      count=0
    },
    dispose(){noise.dispose()}
  }
}
