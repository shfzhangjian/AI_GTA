import * as T from 'three'
import {texture,V,rnd,cos,sin,pi,tau} from './shared.js'

export function atmosphere(scene,renderer){
 scene.fog=new T.FogExp2(0x6c91cc,.0046)
 scene.add(new T.HemisphereLight(0xc8e0ff,0x8992e9,1.68))
 const moonlight=new T.DirectionalLight(0xffefdb,2.05)
 moonlight.position.set(-50,85,36);scene.add(moonlight)
 const rim=new T.DirectionalLight(0x668eff,1.5);rim.position.set(30,23,-41);scene.add(rim)
 const clock={value:0}
 const sky=new T.Mesh(new T.SphereGeometry(720,40,24),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{t:clock},
 vertexShader:`varying vec3 dir;
 void main(){dir=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
 fragmentShader:`varying vec3 dir; uniform float t;
 float hash(vec2 p){return fract(sin(dot(mod(p,256.),vec2(127.1,311.7)))*43758.545);}
 void main(){
 vec3 d=normalize(dir);float y=max(0.,d.y);
 vec3 c=mix(vec3(.118,.225,.46),vec3(.006,.026,.128),smoothstep(-.02,.32,y));
 c=mix(c,vec3(.002,.005,.046),smoothstep(.28,.74,y));
 vec2 uv=d.xz/(abs(d.y)+.57);
 for(int i=1;i<4;i++){
 float f=float(i);vec2 a=uv*(75.+f*49.);float h=hash(floor(a));
 float s=1.-smoothstep(.01,.17,length(fract(a)-.5));
 c+=vec3(.71,.87,1.)*s*step(.975,h)*(.42+.32*sin(t*1.5+h*780.))*smoothstep(.05,.27,y);
 }
 float a=atan(d.x,-d.z);
 for(int i=0;i<2;i++){
 float b=float(i);float v=a+b*1.21+t*.021;
 float q=.28+.13*sin(3.*v)+.034*sin(9.*v)+.019*cos(16.*v)+.09*b;
 float dy=y-q;
 float streak=.62+.16*sin(v*80.)+.08*sin(v*179.)+.07*cos(v*267.);
 float glow=smoothstep(-.025,.03,dy)*exp(-max(0.,dy)*10.)+exp(-abs(dy)*10.)*.32;
 c+=mix(vec3(.006,.51,.38),vec3(.21,.059,.52),smoothstep(-.23,.7,sin(4.*v)))*glow*streak*(.48+.39*cos(5.*v));
 }
 float m=distance(d,normalize(vec3(-.52,.46,-1.)));
 c+=vec3(1.,.9,.65)*(.32*exp(-m*14.)+2.*(1.-smoothstep(.034,.035,m)));
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}))
 sky.renderOrder=-100;sky.frustumCulled=false;scene.add(sky)
 // A tile of powder, track scratches and sparkles. Lights are baked separately to keep local pools stable.
 const powder=texture(512,512,(g,w,h)=>{
   const I=g.createImageData(w,h)
   for(let i=0;i<w*h;i++){const n=169+86*rnd();I.data.set([n,n,n,255],i*4)}g.putImageData(I,0,0)
   for(let i=0;i<360;i++){g.strokeStyle='rgba(244,248,255,.24)';g.beginPath();g.arc(w*rnd(),h*rnd(),80+rnd()*370,rnd()*tau,rnd()*tau*.6);g.stroke()}
 })
 powder.wrapS=powder.wrapT=T.RepeatWrapping
 let ctx
 const lightmap=texture(2048,2048,(g,w,h)=>{g.fillStyle='#7895c3';g.fillRect(0,0,w,h);ctx=g;g.translate(900,920);g.scale(7,7)})
 function pool(x,z,r,c,scale=1){
   ctx.save();ctx.translate(x,z);ctx.scale(1,scale)
   const grad=ctx.createRadialGradient(0,0,0,0,0,r)
   grad.addColorStop(0,c);grad.addColorStop(1,c.slice(0,7)+'00')
   ctx.fillStyle=grad;ctx.fillRect(-r,-r,2*r,2*r);ctx.restore()
 }
 function road(x,z,x1,z1,w){
   ctx.beginPath();ctx.moveTo(x,z);ctx.lineTo(x1,z1)
   ctx.lineCap='round';ctx.strokeStyle='#a2bfdf';ctx.lineWidth=w;ctx.stroke()
   ctx.strokeStyle='#89a9cd';ctx.lineWidth=w-.46;ctx.stroke()
   ctx.strokeStyle='#aac8e8';ctx.lineWidth=w-.57;ctx.stroke()
 }
 const mirror=new T.WebGLRenderTarget(720,432,{type:T.HalfFloatType})
 const refCam=new T.PerspectiveCamera()
 const mat=new T.ShaderMaterial({
 uniforms:{mirror:{value:mirror.texture},lightmap:{value:lightmap},noiseMap:{value:powder},enabled:{value:1},ref:{value:new T.Matrix4()}},
 vertexShader:`uniform mat4 ref;varying vec4 pr;varying vec3 v;
 void main(){vec4 w=modelMatrix*vec4(position,1.);v=w.xyz;pr=ref*w;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`varying vec4 pr;varying vec3 v;uniform sampler2D mirror,noiseMap,lightmap;uniform float enabled;
 void main(){
 vec2 uv=v.xz*.087;
 float grit=texture2D(noiseMap,uv).r;
 float grain=texture2D(noiseMap,uv*.17).r;
 float large=texture2D(noiseMap,uv*.031).r;
 float dist=distance(cameraPosition,v);
 vec3 base=texture2D(lightmap,(vec2(900.,1128.)+v.xz*vec2(7.,-7.))/2048.).rgb;
 base*=.48+.3*grit+.22*grain+.19*large;
 float rink=1.-smoothstep(.95,1.,length((v.xz-vec2(43.,31.))/vec2(23.,15.)));
 float plaza=1.-smoothstep(12.,13.,length(v.xz-vec2(0.,-12.)));
 base=mix(base,vec3(.09,.33,.51)*(grit*.42+.68),rink*.76+plaza*.58);
 float fres=pow(1.-clamp(cameraPosition.y/dist,0.,1.),2.);
 vec2 q=pr.xy/pr.w*.5+.5;
 vec2 offset=vec2(grit-.65,grain-.62)*vec2(.018,.079)*(1.-rink*.65);
 vec3 refl=texture2D(mirror,clamp(q+offset,.001,.999)).rgb;
 base=mix(base,min(refl,vec3(2.8)),(.09+.24*fres+.26*rink+.09*plaza)*enabled);
 base+=pow(grit,18.)*.37;
 float fog=1.-exp(-.000021*dist*dist);
 gl_FragColor=vec4(mix(base,vec3(.15,.28,.55),fog),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`
 })
 const floor=new T.Mesh(new T.PlaneGeometry(1500,1500),mat);floor.rotation.x=-pi/2;floor.position.z=-160;scene.add(floor)
 // Falling points wrap in a volume around each viewport camera.
 const snowGeo=new T.BufferGeometry(),points=[]
 for(let i=0;i<2250;i++)points.push(rnd()*42,rnd()*24,rnd()*42)
 snowGeo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 const snow=new T.Points(snowGeo,new T.ShaderMaterial({uniforms:{t:clock},depthWrite:false,transparent:true,
 vertexShader:`uniform float t;varying float a;
 void main(){
 vec3 p=position; p.y-=t*(1.08+.66*fract(p.x));p.x+=t*.5+.38*sin(t+position.z);p.z+=.32*cos(position.y+t);
 p=mod(p-cameraPosition,vec3(42.,24.,42.))-vec3(21.,12.,21.);
 vec4 pos=viewMatrix*vec4(p+cameraPosition,1.);
 gl_Position=projectionMatrix*pos;gl_PointSize=clamp(34./max(.5,-pos.z),1.,5.);
 a=smoothstep(.2,2.5,-pos.z)*(1.-smoothstep(8.,21.,length(p)))*.73;
 }`,fragmentShader:`varying float a;void main(){gl_FragColor=vec4(.89,.96,1.,a*(1.-smoothstep(.12,.5,length(gl_PointCoord-.5))));}`}))
 snow.frustumCulled=false;snow.renderOrder=20;scene.add(snow)
 const fwGeo=new T.BufferGeometry(), p=[],col=[]
 for(let j=0;j<6;j++)for(let i=0;i<156;i++){
   const a=rnd()*tau,u=rnd()*2-1,r=9+11*rnd(),w=r*Math.sqrt(1-u*u)
   p.push(w*cos(a),u*r,w*sin(a));col.push(j,rnd(),rnd())
 }
 fwGeo.setAttribute('position',new T.Float32BufferAttribute(p,3));fwGeo.setAttribute('seed',new T.Float32BufferAttribute(col,3))
 const show={value:0}
 const fire=new T.Points(fwGeo,new T.ShaderMaterial({uniforms:{t:clock,show},transparent:true,blending:T.AdditiveBlending,depthWrite:false,
 vertexShader:`attribute vec3 seed;uniform float t;uniform float show;varying vec4 c;
 void main(){float j=seed.x;float age=mod(t+j*3.23,mix(11.,2.72,show));
 vec3 center=vec3(-67.+j*25.,38.+19.*abs(sin(j*3.65)),-77.-25.*sin(3.1*j));
 center=mix(center,cameraPosition+vec3(50.*sin(j*2.393),23.+11.*cos(j*4.),50.*cos(j*2.393)),show);
 vec3 p=center+position*(1.-exp(-age*1.75))-vec3(0.,age*age*2.,0.);
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 gl_PointSize=clamp((440.+show*90.)/gl_Position.w,1.,7.)*(1.-smoothstep(.8,2.35,age));
 c=vec4(mix(vec3(1.,.53,.22),vec3(.33,.92,1.),mod(j,2.)),(1.-smoothstep(.35,2.4,age))*(.72+.28*sin(t*15.+seed.y*31.)));
 }`,fragmentShader:`varying vec4 c;void main(){gl_FragColor=c*(1.-smoothstep(.07,.5,length(gl_PointCoord-.5)));}`}))
 fire.frustumCulled=false;scene.add(fire)
 function reflect(camera,on){
   mat.uniforms.enabled.value=on?1:0
   if(!on)return
   refCam.copy(camera)
   refCam.position.y*=-1
   const d=camera.getWorldDirection(V());d.y*=-1
   refCam.up.set(0,-1,0);refCam.lookAt(refCam.position.clone().add(d));refCam.updateMatrixWorld()
   mat.uniforms.ref.value.multiplyMatrices(refCam.projectionMatrix,refCam.matrixWorldInverse)
   floor.visible=false;snow.visible=false
   renderer.setRenderTarget(mirror);renderer.clear();renderer.render(scene,refCam)
   renderer.setRenderTarget(null);floor.visible=true;snow.visible=true
 }
 return {reflect,pool,road,ctx,celebrate(on){show.value=+on},update(t){clock.value=t}}
}
