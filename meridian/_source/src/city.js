import * as T from 'three'
import {publicBase} from './assets.js'
export async function createCity(renderer,loader){
 const scene=new T.Scene()
 const camera=new T.PerspectiveCamera(42,1,.2,260)
 const model=(await loader.loadAsync(publicBase+'models/city.glb')).scene
 scene.background=new T.Color('#9ac4d4')
 scene.fog=new T.Fog('#9bbccc',36,119)
 const sun=new T.DirectionalLight(0xffedd2,2.5)
 sun.position.set(-33,48,21)
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 sun.castShadow=true
 sun.shadow.mapSize.set(2048,2048)
 Object.assign(sun.shadow.camera,{left:-37,right:37,bottom:-37,top:37,near:.1,far:135})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.normalBias=.038
 sun.shadow.bias=-.00021
 sun.shadow.autoUpdate=false
 model.traverse(o=>{
   if(!o.isMesh)return
   o.castShadow=o.receiveShadow=true
   o.material.color.set('#'+o.name.slice(-6))
 })
 scene.add(new T.HemisphereLight(0xe6f4ff,0x728895,1.35),sun,model)
 const sea=new T.Mesh(new T.PlaneGeometry(360,360),new T.ShaderMaterial({
    uniforms:{time:{value:0}},
    vertexShader:`varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 p;uniform float time;
    float hash(vec2 s){return fract(sin(dot(s,vec2(12.9898,78.233)))*43758.5453);}
    float noise(vec2 a){vec2 b=floor(a);vec2 f=fract(a);f=f*f*(3.-2.*f);return mix(mix(hash(b),hash(b+vec2(1,0)),f.x),mix(hash(b+vec2(0,1)),hash(b+1.),f.x),f.y);}
    void main(){
    float n=noise(p*vec2(1.8,10.)+time*.56)+noise(p*vec2(.8,6.)-time*.35)*.52;
    vec3 w=mix(vec3(.03,.265,.37),vec3(.07,.63,.72),.31*n+.31*noise(p*.2));
    w+=pow(n*.75,10.)*.36;
    gl_FragColor=vec4(mix(w,vec3(.6,.76,.82),smoothstep(24.,74.,length(p))),1.);
    }`
 }))
 sea.rotation.x=-Math.PI/2;sea.position.y=-.53
 scene.add(sea)
 const built=new T.Group();scene.add(built)
 const box=new T.BoxGeometry(1,1,1)
 const mats=['#ddb471','#729eab','#ecf4fb','#549c8a','#394f66'].map(color=>new T.MeshStandardMaterial({color}))
 const block=(x,y,z,w,h,d,m)=>{
  const o=new T.Mesh(box,mats[m]);o.scale.set(w,h,d);o.position.set(x,y+h/2,z);o.castShadow=o.receiveShadow=true;built.add(o)
 }
 let angle=.54,dist=50,home=.54
 return {
  resize(w,h,x,y){
   camera.aspect=w/h
   camera.setViewOffset(w,h,w/2-x,h/2-(w<=760?h*.33:y),w,h)
   camera.updateProjectionMatrix()
  },
  update(city,levels){
    home=.63+Math.sin(city.lat*21+city.lon)*.46
    if(built.userData.city!==city.name)angle=home
    built.userData.city=city.name
    built.clear()
    sun.shadow.needsUpdate=true
    const areas=[[0,6],[12,0],[-12,-6],[6,-6]]
    levels.forEach((level,i)=>{
      const [a,b]=areas[i]
      for(let j=0;j<level;j++){
        const x=a+1.08*(j%2?1:-1),z=b+(j<2?-1:1),height=[6,2.6,4.2,3.8][i]
        block(x,.29,z,1.85,height,1.76,i)
        block(x,height+.28,z,1.42,.53,1.44,4)
        for(let k=.8;k<height;k+=.59)block(x,k,z,1.88,.22,1.8,4)
        block(x,height+.76,z,.15,.85,.15,0)
      }
    })
    sun.color.set(Math.abs(city.lat)<24?0xffe5b5:Math.abs(city.lat)>49?0xdeedff:0xffefdd)
  },
  reset(){angle=home;dist=50},
  move(dx){angle-=dx*.007},
  scroll(amount){dist=T.MathUtils.clamp(dist/amount,18,87)},
  draw(time){
    camera.position.set(Math.sin(angle)*dist,dist*.74,Math.cos(angle)*dist)
    camera.lookAt(0,2.3,1)
    sea.material.uniforms.time.value=time*.001
    renderer.render(scene,camera)
  }
 }
}
