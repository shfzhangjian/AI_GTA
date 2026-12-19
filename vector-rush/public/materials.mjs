const resource=name=>new URL(name,import.meta.url).href
import * as T from 'three'
const loader=new T.TextureLoader()
export const skyMap=loader.load(resource('sky.png'))
skyMap.colorSpace=T.SRGBColorSpace
skyMap.mapping=T.EquirectangularReflectionMapping
export const pineMap=loader.load(resource('pine.png'))
pineMap.colorSpace=T.SRGBColorSpace
const atlas=new Image()
export const surfaces=Array.from({length:4},()=>{
 const t=new T.Texture()
 t.colorSpace=T.SRGBColorSpace
 t.wrapS=t.wrapT=T.MirroredRepeatWrapping
 t.anisotropy=2
 return t
})
atlas.onload=()=>{
 const w=atlas.width/2,h=atlas.height/2
 surfaces.forEach((t,i)=>{
  const tile=document.createElement('canvas')
  tile.width=1024;tile.height=1024
  tile.getContext('2d').drawImage(atlas,(i%2)*w+w*.025,(i>>1)*h+h*.025,w*.95,h*.95,0,0,1024,1024)
  t.image=tile;t.needsUpdate=true
 })
}
atlas.src=resource('surfaces.png')
export function crag(index){
 const m=new T.MeshPhongMaterial({color:0xffffff,specular:0x101014,shininess:5,side:T.DoubleSide})
 m.onBeforeCompile=s=>{
  s.uniforms.stone={value:surfaces[index]}
  s.uniforms.size={value:[.022,.011,.03][index]}
  s.vertexShader='varying vec3 rockPos;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vec4 pt=vec4(position,1.);
    #ifdef USE_INSTANCING
     pt=instanceMatrix*pt;
    #endif
    rockPos=(modelMatrix*pt).xyz;
   `)
  s.fragmentShader='uniform sampler2D stone; uniform float size; varying vec3 rockPos;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    vec3 a=abs(inverseTransformDirection(normal,viewMatrix));
    a=pow(a,vec3(4.));a/=max(.0001,a.x+a.y+a.z);
    vec3 v=rockPos*size;
    vec3 rock=texture2D(stone,v.zy).rgb*a.x+texture2D(stone,v.xz).rgb*a.y+texture2D(stone,v.xy).rgb*a.z;
    vec3 detail=texture2D(stone,(v.xz+v.y*.86)*4.4).rgb;
    diffuseColor.rgb*=rock*(vec3(.77)+detail*.9);
    float relief=dot(rock,vec3(.3,.54,.16));
    vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
    vec3 axisX=cross(dy,normal),axisY=cross(normal,dx);
    float det=dot(dx,axisX);
    vec3 grad=sign(det)*(axisX*dFdx(relief)+axisY*dFdy(relief));
    normal=normalize(normal*abs(det)-grad*1.1);
  `)
 }
 return m
}
export function deck(m){
 m.onBeforeCompile=s=>{
  s.uniforms.metal={value:surfaces[3]}
  s.fragmentShader='uniform sampler2D metal;\n'+s.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    vec3 plate=texture2D(metal,vMapUv).rgb;
    diffuseColor.rgb*=vec3(.44)+plate*3.5;
    float edge=abs(vMapUv.x-.5);
    diffuseColor.rgb*=1.-.48*smoothstep(.35,.5,edge);
  `).replace('#include <specularmap_fragment>',`
    #include <specularmap_fragment>
    specularStrength=clamp(.2+plate.r*2.,.12,1.);
  `)
 }
 return m
}
let rt,post,camera,mat
export function film(renderer,scene,cam,p,quality){
 if(!quality){renderer.render(scene,cam);return}
 const {width:w,height:h}=renderer.domElement
 if(!rt){
  rt=new T.WebGLRenderTarget(w,h,{samples:0})
  post=new T.Scene();camera=new T.OrthographicCamera(-1,1,1,-1,0,1)
  mat=new T.ShaderMaterial({
   uniforms:{frame:{value:rt.texture},speed:{value:0},jet:{value:0}},
   vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`varying vec2 v;uniform sampler2D frame;uniform float speed,jet;
    void main(){
     vec2 d=v-vec2(.5,.54);
     float edge=smoothstep(.19,.65,length(d));
     vec2 motion=d*speed*edge*(.036+jet*.044);
     vec3 color=vec3(0.);
     for(int i=0;i<7;i++)color+=texture2D(frame,v-motion*(float(i)/6.)).rgb/7.;
     vec3 glow=vec3(0.);
     for(int j=0;j<8;j++){
      float a=float(j)*.785;
      vec3 k=texture2D(frame,v+vec2(cos(a)*.006,sin(a)*.011)).rgb;
      glow+=max(k-.62,vec3(0.))*.06;
     }
     color+=glow;
     color*=1.-edge*.29;
     color=pow(max(color,vec3(0.)),vec3(1.06))*1.07;
     gl_FragColor=vec4(color,1.);
     #include <colorspace_fragment>
    }`
  })
  post.add(new T.Mesh(new T.PlaneGeometry(2,2),mat))
 }
 rt.setSize(w,h)
 mat.uniforms.speed.value=p.v/130;mat.uniforms.jet.value=p.jet?1:0
 renderer.setRenderTarget(rt);renderer.render(scene,cam);renderer.setRenderTarget(null);renderer.render(post,camera)
}
