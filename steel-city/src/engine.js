'use strict';
const T=THREE, $=s=>document.getElementById(s),V=(...p)=>new T.Vector3(...p),PI=Math.PI,TAU=PI*2,clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp,color=c=>new T.Color(c),FLOOR=3.95;
let seed=243127,random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296},range=(a,b)=>lerp(a,b,random()),pick=a=>a[Math.floor(random()*a.length)];
const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0&&innerWidth<950;
if(touch)document.body.classList.add('touch');
let config={volume:.52,sens:1,quality:touch?0:1,day:0,muted:false,shake:true},records=[0,0,0],best=0;
try{Object.assign(config,JSON.parse(localStorage.steelControls||'{}'));records=JSON.parse(localStorage.steelRecords||'[0,0,0]');best=+localStorage.steelBest||0}catch{}
function save(){try{localStorage.steelControls=JSON.stringify(config);localStorage.steelRecords=JSON.stringify(records);localStorage.steelBest=best}catch{}}
let renderer;
try{renderer=new T.WebGLRenderer({canvas:$('world'),antialias:true,powerPreference:'high-performance',alpha:false})}
catch(err){$('load').innerHTML='<p>浏览器未能启动三维渲染。请在支持 WebGL 2 的新版 Edge 或 Chrome 中启用硬件加速后重新打开。</p>';throw err}
renderer.autoClear=false;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(67,1,.075,2200),hands=new T.Scene(),eye=new T.PerspectiveCamera(58,1,.025,18),hemi=new T.HemisphereLight(0xdaf2ff,0xa8a5a4,1.86),sun=new T.DirectionalLight(0xffe0b0,2.12);
scene.add(hemi,sun,sun.target);hands.add(new T.HemisphereLight(0xe7faff,0xb4a596,2.1));const keyLight=new T.DirectionalLight(0xffe9d7,2.2);keyLight.position.set(-2,4,-1);hands.add(keyLight);
sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-222,right:222,top:222,bottom:-222,near:1,far:900});sun.shadow.mapSize.set(touch?1024:2048,touch?1024:2048);sun.shadow.bias=-.00016;sun.shadow.normalBias=.08;sun.shadow.radius=2;
scene.fog=new T.FogExp2(0xf8dbc2,.00205);
function resize(){cam.aspect=eye.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();eye.updateProjectionMatrix();renderer.setPixelRatio(Math.min([.87,1.3,1.85][config.quality],devicePixelRatio));renderer.setSize(innerWidth,innerHeight,false);renderer.shadowMap.enabled=!!config.quality;renderer.shadowMap.needsUpdate=true}
resize();addEventListener('resize',resize);
function surface(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');draw(ctx,w,h);const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map}
function basic(c,props={}){return new T.MeshBasicMaterial({color:c,...props})}
function lit(c,props={}){return new T.MeshLambertMaterial({color:c,...props})}
function obj(geo,mat,parent=scene,x=0,y=0,z=0){const o=new T.Mesh(geo,mat);o.position.set(x,y,z);parent.add(o);return o}
const cube=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(1,0),rod=new T.CylinderGeometry(1,1,1,10),plane=new T.PlaneGeometry(1,1),ring=new T.TorusGeometry(1,.03,6,36);
function box(g,x,y,z,w,h,d,c){const o=obj(cube,c.isMaterial?c:lit(c),g,x,y,z);o.scale.set(w,h,d);return o}
function pipe(g,x,y,z,r,len,c,axis='y',rt=r,sides=12){const o=obj(new T.CylinderGeometry(rt,r,len,sides),c.isMaterial?c:lit(c),g,x,y,z);o.rotation.x=axis==='z'?PI/2:0;o.rotation.z=axis==='x'?PI/2:0;return o}
function group(g=scene,x=0,y=0,z=0){const o=new T.Group;g.add(o);o.position.set(x,y,z);return o}
const tmp=new T.Object3D,mt=new T.Matrix4(),nil=new T.Matrix4().makeScale(0,0,0);
function matrix(x,y,z,w,h,d,rx=0,ry=0,rz=0){tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(rx,ry,rz);tmp.updateMatrix();return tmp.matrix}
const batches=new Map,ground=group(),solid=lit(0xffffff),glow=basic(0xffffff);
function batch(geo,mat,par,m,c){let key=geo.id+'-'+mat.id+'-'+par.id;if(!batches.has(key))batches.set(key,{geo,mat,par,parts:[]});batches.get(key).parts.push([m.clone(),color(c)])}
function block(x,y,z,w,h,d,c,rx=0,ry=0,rz=0,mat=solid,par=scene){batch(cube,mat,par,matrix(x,y,z,w,h,d,rx,ry,rz),c)}
function peb(x,y,z,w,h,d,c,geo=ball){batch(geo,solid,scene,matrix(x,y,z,w,h,d,0,range(0,PI)),c)}
function beam(a,b,w,c,d=w,geo=cube,mat=solid){const p=a.clone().lerp(b,.5);tmp.position.copy(p);tmp.scale.set(w,a.distanceTo(b),d);tmp.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());tmp.updateMatrix();batch(geo,mat,scene,tmp.matrix,c)}
function flush(){for(const {geo,mat,par,parts} of batches.values()){const o=new T.InstancedMesh(geo,mat,parts.length);o.receiveShadow=true;o.castShadow=par!==ground&&mat!==glow;parts.forEach(([m,c],i)=>{o.setMatrixAt(i,m);o.setColorAt(i,c)});par.add(o)}batches.clear()}
const skyU={topC:{value:color('#288fcf')},endC:{value:color('#ffe1b2')},cloudC:{value:color('#fff6ee')},sunD:{value:V(.72,.45,-.5).normalize()},clock:{value:0},night:{value:0}};
const sky=obj(new T.SphereGeometry(1500,32,16),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:skyU,
 vertexShader:'varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`
 varying vec3 dir;uniform vec3 topC,endC,cloudC,sunD;uniform float clock,night;
 float hash(vec2 p){vec3 p3=fract(p.xyx*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
 float n(vec2 p){vec2 a=floor(p);vec2 f=smoothstep(0.,1.,fract(p));return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),mix(hash(a+vec2(0,1)),hash(a+1.),f.x),f.y);}
 void main(){vec3 d=normalize(dir);float y=max(0.,d.y);float s=max(0.,dot(d,sunD));
 vec3 col=mix(endC,topC,1.-exp(-y*5.));vec2 p=d.xz/(y+.034)*1.45+clock*.004;
 float f=n(p)*.55+n(2.8*p)*.25+n(6.3*p)*.13+n(14.3*p)*.06+n(41.*p)*.035;
 float cl=smoothstep(.51,.70,f)*smoothstep(.025,.15,y);col=mix(col,cloudC*(1.06-.32*smoothstep(.63,.86,f)),cl*.94);
 col+=vec3(1.,.74,.43)*(pow(s,8.)*.45+pow(s,140.)*.74+smoothstep(.99945,.99962,s)*2.)*(1.-night*.95);
 col+=night*step(.9988,hash(floor(d.xz/(y+.12)*280.)))*smoothstep(.08,.56,y)*.8;
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`}));
sky.renderOrder=-100;
const mirror=new T.WebGLRenderTarget(640,384,{depthBuffer:true}),mirrorCam=new T.PerspectiveCamera(),waters=group(),waterU={reflectTex:{value:mirror.texture},tm:{value:new T.Matrix4()},clock:skyU.clock,night:skyU.night,reflectOn:{value:1},sunD:skyU.sunD};
waterU.vessel={value:new T.Vector4(1e4,1e4,0,0)};
const waterMat=new T.ShaderMaterial({uniforms:waterU,side:T.DoubleSide,
 vertexShader:`varying vec3 wp; varying vec4 ref;uniform mat4 tm;
 void main(){vec4 world=modelMatrix*vec4(position,1.);wp=world.xyz;ref=tm*world;gl_Position=projectionMatrix*viewMatrix*world;}`,
 fragmentShader:`varying vec3 wp;varying vec4 ref;uniform sampler2D reflectTex;uniform vec4 vessel;uniform float clock,night,reflectOn;uniform vec3 sunD;
 float wig(vec2 p){return sin(p.x*1.3+sin(p.y*.63+clock*.7)+clock)*.4+sin(p.y*1.6+p.x*.44+clock*1.3)*.38+sin(4.7*p.y+sin(3.4*p.x+clock)+clock*2.)*.22;}
 void main(){vec3 v=normalize(cameraPosition-wp);float w=wig(wp.xz);vec2 diff=wp.xz-vessel.xy;vec2 dr=vec2(sin(vessel.z),-cos(vessel.z));
 float behind=-dot(diff,dr),sideDist=abs(dot(diff,vec2(-dr.y,dr.x)));
 float bow=1.-smoothstep(.0,1.2,abs(sideDist-1.12-max(0.,behind)*.36));float vortex=(1.-smoothstep(.0,2.8,sideDist))*.36;
 float wake=(bow+vortex)*smoothstep(-1.85,.7,behind)*(1.-smoothstep(1.,24.,behind))*vessel.w;
 w+=wake*(.3+wig(wp.xz*1.9));float y=clamp(v.y,.0,1.);
 vec2 uv=ref.xy/ref.w*.5+.5+vec2(wig(wp.zx)*.003,w*.014);
 vec3 r=texture2D(reflectTex,clamp(uv,.002,.998)).rgb;
 vec3 base=mix(vec3(.18,.45,.55),vec3(.017,.24,.29),y)*(1.-night*.88);
 float f=pow(1.-y,3.);vec3 c=mix(base,r,reflectOn*(.3+.61*f))+.032*w*(1.-.8*night);
 c+=pow(max(0.,dot(reflect(-v,normalize(vec3(.08*wig(wp.zx),1.,.1*w))),sunD)),130.)*vec3(1.,.8,.43)*(1.-night);
 float ripple=smoothstep(.54,.85,wig(wp.xz*2.+vec2(0.,clock*.21))*.86+w*.27);
 c+=ripple*.096*(1.-night*.77)+smoothstep(.84,.955,w)*.21*(1.-night);
 c=mix(c,vec3(.75,.97,1.)*(1.-night*.6),clamp(wake*(.58+.36*wig(wp.xz*5.)),0.,.92));gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`});
function water(x,z,w,d){const o=obj(plane,waterMat,waters,x,-.38,z);o.rotation.x=-PI/2;o.scale.set(w,d,1)}
const shadowAt=V(1e4,0,1e4);
function shadows(force=false){if(!force&&shadowAt.distanceTo(cam.position)<64)return;shadowAt.copy(cam.position);sun.target.position.copy(cam.position).setY(0);sun.position.copy(sun.target.position).addScaledVector(skyU.sunD.value,530);renderer.shadowMap.needsUpdate=true}
let nightObjects=[],nightWindows=[];
function lighting(){
 const a=[['#297cc3','#ffe9c6','#fff9ed',0xffe0b4,2.05,1.74,.00248,V(-.64,.56,-.52)],['#665dae','#ffad73','#ffc29a',0xffa358,2.34,1.05,.00294,V(-.55,.23,-.82)],['#07152e','#405779','#293e68',0x96bdff,.67,.52,.00335,V(-.5,.48,-.8)]][config.day];
 skyU.topC.value.set(a[0]);skyU.endC.value.set(a[1]);skyU.cloudC.value.set(a[2]);skyU.sunD.value.copy(a[7]).normalize();skyU.night.value=+(config.day===2);
 scene.fog.color.set(a[1]);scene.fog.density=a[6];sun.color.set(a[3]);sun.intensity=a[4];hemi.intensity=a[5];hemi.color.set([0xcce6ff,0xc1c9ff,0xadc7ff][config.day]);
 for(const m of nightWindows){m.emissive.setHex(config.day===2?0xffddba:config.day===1?0x704531:0x000000);m.emissiveIntensity=config.day===2?.82:.33}
 for(const m of nightObjects)m.visible=config.day!==0;
 shadows(true)
}
let renderCount=0;
function renderGame(t,first){
 skyU.clock.value=t;sky.position.copy(cam.position);shadows();
 waterU.reflectOn.value=+!!config.quality;
 if(config.quality&&(renderCount++%(first?3:2)===0||renderCount<3)){
  mirrorCam.copy(cam);mirrorCam.position.y=-.76-cam.position.y;const dir=cam.getWorldDirection(V());dir.y*=-1;mirrorCam.up.set(0,1,0).applyQuaternion(cam.quaternion);mirrorCam.up.x*=-1;mirrorCam.up.z*=-1;mirrorCam.lookAt(mirrorCam.position.clone().add(dir));mirrorCam.updateMatrixWorld();
  waterU.tm.value.multiplyMatrices(mirrorCam.projectionMatrix,mirrorCam.matrixWorldInverse);
  waters.visible=ground.visible=false;renderer.setRenderTarget(mirror);renderer.clear();renderer.render(scene,mirrorCam);renderer.setRenderTarget(null);waters.visible=ground.visible=true;
 }
 renderer.clear();renderer.render(scene,cam);
 if(first){renderer.clearDepth();renderer.render(hands,eye)}
}

