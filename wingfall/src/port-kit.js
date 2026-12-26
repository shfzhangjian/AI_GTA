import * as T from 'three'
import {random,smooth} from './flight.mjs'
const {sin,cos,PI,max,hypot}=Math

// Metres east of the flyway, relative height above the quay, distance along the course.
export function kit(parent,weather,seed){
 const rng=random(seed),group=new T.Group()
 parent.add(group)
 group.position.set(36,198,0)
 const night=weather==='night'||weather==='rain',gold=weather==='dusk'
 const buckets=[[],[],[]],tmp=new T.Object3D(),delta=new T.Vector3(),up=new T.Vector3(0,1,0)
 const pos=[],uv=[],tint=[],variants=[],idx=[]
 function add(color,light){
  tmp.updateMatrix();buckets[light].push([tmp.matrix.clone(),color])
 }
 function block(x,y,s,w,h,d,col,light=0,angle=0){
  tmp.position.set(x,y,-s);tmp.rotation.set(0,angle,0);tmp.scale.set(w,h,d);add(col,light)
 }
 function rod(a,b,w,c,light=0,d=w){
  delta.set(b[0]-a[0],b[1]-a[1],a[2]-b[2])
  tmp.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,-(a[2]+b[2])/2)
  tmp.scale.set(w,delta.length()+.006,d)
  tmp.quaternion.setFromUnitVectors(up,delta.normalize())
  add(c,light)
 }
 function face(a,b,c,d,colour,id=-1,u=1,v=1){
  const k=pos.length/3,t=new T.Color(colour)
  for(const [x,y,s] of [a,b,c,d]){pos.push(x,y,-s);tint.push(t.r,t.g,t.b);variants.push(id)}
  uv.push(0,0,u,0,u,v,0,v)
  idx.push(k,k+1,k+2,k,k+2,k+3)
 }
 // A loft can change plan with height. Window coordinates remain in metres.
 function loft(rings,c,id=0,top=true){
  for(let j=1;j<rings.length;j++){
   let a=rings[j-1],b=rings[j]
   for(let i=0;i<a.length;i++){
    const k=(i+1)%a.length
    face(a[i],a[k],b[k],b[i],c,id,hypot(a[i][0]-a[k][0],a[i][2]-a[k][2]),b[i][1]-a[i][1])
   }
  }
  if(top){
   const b=rings.at(-1)
   for(let j=2;j<b.length;j++)face(b[0],b[j-1],b[j],b[j],0x738497)
  }
 }
 function ring(x,y,s,w,d,n=4,twist=0){
  if(n===4)return [[x-w/2,y,s-d/2],[x+w/2,y,s-d/2],[x+w/2,y,s+d/2],[x-w/2,y,s+d/2]]
  return Array.from({length:n},(_,i)=>[x+cos(twist+i*PI*2/n)*w*.5,y,s+sin(twist+i*PI*2/n)*d*.5])
 }
 function tower(x,y,s,w,h,d,col,id=0){
  loft([ring(x,y,s,w,d),ring(x,y+h,s,w,d)],col,id)
 }
 function label(x,y,s,w,h,text,bg,ink,angle=0){
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=128
  const ctx=canvas.getContext('2d')
  ctx.fillStyle=bg;ctx.fillRect(0,0,768,128)
  ctx.lineWidth=4;ctx.strokeStyle=ink;ctx.strokeRect(5,5,758,118)
  ctx.fillStyle=ink;ctx.font='bold 77px Microsoft YaHei,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,384,67,715)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,side:T.DoubleSide,color:new T.Color().setScalar(night?2.45:1.18)}))
  mesh.position.set(x,y,-s);mesh.rotation.y=angle;group.add(mesh)
 }
 function finish(){
  const geo=new T.BoxGeometry()
  for(const [l,items] of buckets.entries()){
   if(!items.length)continue
   const power=l===1?(night?2.91:gold?1.61:1.25):(night?1.14:gold?.85:.72)
   const mat=l?new T.MeshBasicMaterial({color:new T.Color().setScalar(power)}):new T.MeshStandardMaterial({roughness:weather==='rain'?.38:.57,metalness:.28})
   const inst=new T.InstancedMesh(geo,mat,items.length)
   items.forEach(([m,c],i)=>{inst.setMatrixAt(i,m);inst.setColorAt(i,new T.Color(c))})
   group.add(inst)
  }
  if(pos.length){
   const geo=new T.BufferGeometry()
   for(const [attr,data,n] of [['position',pos,3],['uv',uv,2],['clad',tint,3],['kind',variants,1]])geo.setAttribute(attr,new T.Float32BufferAttribute(data,n))
   geo.setIndex(idx)
   const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{dusk:{value:+gold},dark:{value:+night}},vertexShader:`
    attribute vec3 clad;attribute float kind; varying vec3 P,C;varying vec2 st;flat varying float k;
    void main(){P=(modelMatrix*vec4(position,1.)).xyz;st=uv;C=clad;k=kind;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}
   `,fragmentShader:`
    varying vec3 P,C;varying vec2 st;flat varying float k;
    uniform float dusk,dark;
    float hash(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
    void main(){
      vec3 n=normalize(cross(dFdx(P),dFdy(P))),v=cameraPosition-P;
      float d=length(v);v/=d;
      vec3 L=normalize(mix(vec3(-1.,.91,-.49),vec3(-.48,.25,-.86),dusk));
      vec3 R=reflect(-v,n); float height=P.y-198.;
      float level=smoothstep(0.,130.,height);
      float sky=max(dot(L,R),0.);
      float occlusion=mix(.45,1.,level);
      vec3 light=vec3(.36,.49,.68)*occlusion+max(0.,dot(n,L))*mix(vec3(1.7,1.33,.95),vec3(1.97,.97,.38),dusk);
      vec3 colour=C*mix(light,vec3(.07,.104,.204)*occlusion,dark);
      if(k>=0.){
       float area=fwidth(st.x)+fwidth(st.y);
       vec2 grid=vec2(st.x,height)/mix(vec2(1.95,3.36),vec2(3.12,2.97),step(1.5,k));
       vec2 u=fract(grid),id=floor(grid);
       float seed=dot(floor(P.xz*.015),vec2(13.,33.))+k*31.;
       float room=hash(id+seed),floorLit=hash(vec2(id.y,seed));
       float lightOn=smoothstep(.52,.63,.45*floorLit+.55*room);
       float band=step(.18,u.y)*step(u.y,.95);
       float pane=band*step(.055,u.x);
       if(k>=1.5)pane*=step(u.x,.79)*step(u.y,.86);
       pane=mix(pane,k>=1.5?.43:.73,smoothstep(.5,4.,area));
       float blind=1.-.64*step(u.y,.4*hash(id*7.3+seed));
       float lamps=exp(-abs(u.y-.82)*16.);
       vec3 window=mix(vec3(.34,.68,1.),vec3(1.,.61,.27),smoothstep(.29,.52,hash(floor(id/vec2(3.,1.))+seed)));
       float fresnel=.18+.73*pow(1.-abs(dot(n,v)),3.);
       vec3 reflected=mix(vec3(.22,.45,.76),vec3(1.,.55,.36),dusk)*(1.-dark*.89);
       reflected*=.3+.56*smoothstep(-.45,.46,R.y)+.25*room;
       reflected+=vec3(2.9,1.42,.52)*pow(sky,90.)*(1.-dark);
       colour=mix(colour,reflected*(fresnel+.26)+colour*.19,pane);
       colour+=window*lightOn*(.055+.24*dusk+1.04*dark)*pane*(.23+.67*room+lamps*.6)*blind;
       colour+=C*(.08+.14*dark)*exp(-18.*u.y);
       if(k<1.5)colour+=C*.22*dark*step(.97,fract(height/29.));
      }
      vec3 haze=mix(mix(vec3(.55,.67,.77),vec3(.96,.375,.161),dusk),vec3(.028,.048,.098),dark);
      gl_FragColor=vec4(mix(colour,haze,1.-exp(-d*(.00065+.00026*dusk+.00043*dark))),1.);
    }`})
   group.add(new T.Mesh(geo,mat))
  }
  return group
 }
 return {block,rod,face,ring,tower,loft,group,finish,label,rng,night,gold}
}

// One reflection pass, only for the district and only while approaching the basin.
// Horizontal chop changes the projected skyline rather than scrolling a photograph.
export function basin(root,start,end,weather){
 const night=weather==='night'||weather==='rain'
 const target=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:true})
 const mirror=new T.PerspectiveCamera(),f=new T.Vector3(),u=new T.Vector3()
 const uniforms={viewTex:{value:target.texture},mapToMirror:{value:new T.Matrix4()},clock:{value:0},dark:{value:+night},sunset:{value:+(weather==='dusk')}}
 const mat=new T.ShaderMaterial({uniforms,vertexShader:`varying vec3 P;void main(){P=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
 fragmentShader:`varying vec3 P;uniform sampler2D viewTex;uniform mat4 mapToMirror;uniform float clock,dark,sunset;
 float rand(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
 float waves(vec2 p){
  vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
  return mix(mix(rand(a),rand(a+vec2(1,0)),b.x),mix(rand(a+vec2(0,1)),rand(a+1.),b.x),b.y)-.5;
 }
 void main(){
  vec3 v=normalize(cameraPosition-P);
  float t=clock*.78;
  vec2 p=P.xz*vec2(.49,1.65);
  float d=length(cameraPosition-P);
  float swell=waves(p*.35+vec2(.33,t*.63));
  float chop=waves(p*1.74+vec2(swell,-t*1.64))+.4*waves(p*3.12+vec2(.6,t));
  float small=waves(p*vec2(3.,6.)+t*3.);
  float tilt=.58*swell+chop+.37*small;
  vec3 n=normalize(vec3(chop*.126,1.,tilt*.183));
  vec4 clip=mapToMirror*vec4(P,1.);
  vec2 uv=.5+.5*clip.xy/max(.001,clip.w);
  uv+=vec2(chop*.017,tilt*.095)*(.43+.73*smoothstep(2.,74.,d));
  vec3 reflected=texture2D(viewTex,uv).rgb*.32;
  for(int j=1;j<=4;j++){
   vec2 a=vec2(.00036,.0078+.009*abs(chop))*float(j);
   reflected+=.085*(texture2D(viewTex,uv-a).rgb+texture2D(viewTex,uv+a).rgb);
  }
  vec3 L=normalize(mix(vec3(-1.,.91,-.49),vec3(-.48,.25,-.86),sunset));
  float spec=pow(max(0.,dot(reflect(-v,n),L)),157.);
  float fresnel=.095+.9*pow(1.-max(0.,dot(v,n)),3.);
  vec3 deep=mix(vec3(.016,.128,.175),vec3(.002,.023,.053),dark);
  vec3 col=deep*(.66+tilt*.36)+reflected*(fresnel+.13*dark)*(.84+chop*.48);
  col+=spec*mix(vec3(2.,1.78,1.03),vec3(5.,2.05,.48),sunset)*(1.-dark);
  col+=vec3(.41,.62,.71)*smoothstep(.74,.93,tilt)*.37;
  gl_FragColor=vec4(col,1.);
 }`})
 const mesh=new T.Mesh(new T.PlaneGeometry(968,end-start),mat)
 mesh.rotation.x=-PI/2;mesh.position.set(0,198.65,-(start+end)*.5)
 mesh.name='Avenue | mirror';root.add(mesh)
 function reflect(renderer,scene,cam,s,t,high){
  if(s<4750||s>end+180||cam.position.y<=198.67)return
  uniforms.clock.value=t
  const h=high?486:240
  target.setSize(Math.ceil(h*cam.aspect),h)
  cam.getWorldDirection(f);f.y*=-1
  u.set(0,1,0).applyQuaternion(cam.quaternion);u.y*=-1
  mirror.up.copy(u);mirror.position.copy(cam.position);mirror.position.y=397.3-cam.position.y
  mirror.lookAt(f.add(mirror.position));mirror.projectionMatrix.copy(cam.projectionMatrix)
  mirror.projectionMatrixInverse.copy(cam.projectionMatrixInverse)
  mirror.layers.set(5);mirror.updateMatrixWorld()
  uniforms.mapToMirror.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
  const old=renderer.getRenderTarget(),sh=renderer.shadowMap.autoUpdate
  renderer.shadowMap.autoUpdate=false;renderer.setRenderTarget(target)
  renderer.render(scene,mirror);renderer.setRenderTarget(old);renderer.shadowMap.autoUpdate=sh
 }
 reflect.dispose=()=>target.dispose()
 return reflect
}
