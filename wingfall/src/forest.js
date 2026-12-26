import * as T from 'three'
import {noise,height} from './terrain.mjs'
import {random,center,path,smooth,clamp,spawn,step} from './flight.mjs'
const {cos,sin,PI,abs,floor,min,max,sqrt,hypot,pow}=Math
const UP=new T.Vector3(0,1,0)
function canvas(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h
 return c.getContext('2d')
}
function map(ctx){
 const t=new T.CanvasTexture(ctx.canvas);t.anisotropy=4
 return t
}

// The branch atlas packs needle density in alpha, ambient occlusion in red,
// snow retention in green and the hue variation of young growth in blue.
function needles(){
 const ctx=canvas(512,512),r=random(247)
 function stroke(x,y,u,v,size,l,s,w){
 ctx.strokeStyle='rgb('+[l,s,w].map(c=>floor(255*clamp(c))).join(',')+')'
 ctx.lineWidth=size
 ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()
 }
 ctx.lineCap='round'
 for(let i=0;i<26;i++)stroke(i*19,258+sin(i*.24)*6,i*19+23,258+sin(i*.24+.24)*6,12*(1-i/26)+3,.29,.03,.35)
 for(let j=0;j<41;j++){
 let t=(j+.2)/43,side=j%2?1:-1,x=451*t+8,y=258+sin(6*t)*6
 let length=(.43+.67*r())*(1-.82*t)*228,angle=side*(.63+.82*r()-.21*t)
 let u=cos(angle)*length,v=sin(angle)*length,base=.17+.55*r()+.09*t,cover=.11+.51*r()
 stroke(x,y,x+u,y+v,4.6,base*.78,.09,.31)
 for(let k=0;k<11;k++){
 let a=k/11,sgn=k%2?1:-1,xx=x+u*a,yy=y+v*a
 let tip=angle+sgn*(.52+r()*.76)*(1-.4*a)
 let d=(.29+length*.0036)*(.5+r()*.74)*(1-.39*a)*59
 let dx=cos(tip)*d,dy=sin(tip)*d
 let shade=base+.19*a+.12*r(),snow=cover+.27*a+.12*r(),hue=r()*.40+.3
 stroke(xx,yy,xx+dx,yy+dy,3.7,shade,snow,hue)
 for(let q=0;q<10;q++){
 const b=q/11,ii=xx+dx*b,jj=yy+dy*b
 const theta=tip+(r()-.52)*2.45,nd=(8+r()*13)*(.46+d*.009)
 stroke(ii,jj,ii+cos(theta)*nd,jj+sin(theta)*nd,1.36+r()*2.18,shade*(.62+r()*.48),snow*(.82+r()*.30),hue+.19*b)
 }
 }
 }
 const far=canvas(384,768)
 far.fillStyle='rgb(64,16,47)';far.beginPath();far.moveTo(186,768);far.lineTo(192,4);far.lineTo(198,768);far.fill()
 for(let j=0;j<183;j++){
 const t=1-j/186,w=(.73+.42*r())*(16+146*pow(t,.75)),a=j*2.399963
 far.save()
 far.translate(192,646*t+10)
 const dx=cos(a)
 far.scale(dx<0?-1:1,1)
 far.rotate((r()-.39)*.44+sin(a)*.23+.09)
 let span=abs(dx)*w+5
 far.drawImage(ctx.canvas,0,-.39*w,span,w*.70)
 far.restore()
 }
 return {branch:map(ctx),far:map(far),silhouette:far.canvas}
}

function meshData(){
 let p=[],n=[],uv=[],ids=[]
 function point(x,y,z,nx,ny,nz,u,v){
  const i=p.length/3
  p.push(x,y,z);n.push(nx,ny,nz);uv.push(u,v);return i
 }
 function quad(a,b,c,d){ids.push(a,b,d,b,c,d)}
 function finish(){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(ids);return g
 }
 return {point,quad,finish}
}
function spruce(variant,lod){
 const r=random(123456+variant*883),{point,quad,finish}=meshData()
 if(lod===2){
 // Only distant crowns use cards. Each trunk is aligned with its close mesh.
 for(let i=0;i<3;i++){
 let a=i*PI/3,x=cos(a)*.219,z=sin(a)*.219
 let n=point(-x,-.035,-z,-x,.29,-z,0,0)
 point(x,-.035,z,x,.29,z,1,0);point(x,1,z,x,.29,z,1,1);point(-x,1,-z,-x,.29,-z,0,1)
 quad(n,n+1,n+2,n+3)
 }
 return finish()
 }
 const sides=lod?5:9
 for(let j=0;j<5;j++){
 const h=[-.16,.04,.27,.59,.998][j]
 for(let i=0;i<=sides;i++){
 const a=2*PI*i/sides,c=cos(a),s=sin(a),rad=[.021,.015,.011,.007,.00085][j]*(1+variant*.073)
 let id=point(c*rad,h,s*rad,c,.08,s,-2-i/sides,h)
 if(j&&i)quad(id-sides-2,id-sides-1,id,id-1)
 }
 }
 // Drooping limbs grow in staggered whorls. A creased upper surface and an
 // intersecting spray of needles hold the silhouette above and below the branch.
 const levels=variant===0?16:19
 for(let j=0;j<levels;j++){
 const u=1-pow(1-j/(levels-1),1.18),base=.167+u*.818+(variant===1?.039*(1-u):0)
 const count=j===levels-1?4:5+(j%3)
 const spin=j*2.39996+.21*r()
 for(let i=0;i<count;i++){
 const a=spin+i*PI*2/count+.25*r(),dx=cos(a),dz=sin(a)
 const radius=(variant===1?.135:.161)*(.78+.34*r())*pow(1-u,.78)+.012
 const y=base+(r()-.5)*(.092-.059*u)
 const pitch=-.165-.40*r()+u*.57
 const bend=.04+.15*r(),width=.34+r()*.18
 const curl=(r()-.5)*.22
 if(lod===1&&j%2===1)continue
 const segments=lod===1?1:2
 const planes=lod===1&&i%3===1?1:2
 for(let face=0;face<planes;face++){
 const columns=lod===1||face?2:3
 for(let k=0;k<=segments;k++){
 let t=k/segments
 const D=radius*t,offset=radius*curl*t*t
 const branchY=y+radius*(pitch*t-bend*sin(PI*t))
 for(let b=0;b<columns;b++){
 let v=b/(columns-1),e=2*v-1
 const w=radius*width*e*(.61+.39*t)
 const lateral=offset+(face?w*.28:w)
 const elevation=face?w*.95:lod===1?-.21*w:-abs(w)*.53
 const id=point(D*dx-lateral*dz,branchY+elevation,D*dz+lateral*dx,dx-dz*e*.48,.38-.25*face,dz+dx*e*.48,t,v)
 if(k&&b)quad(id-columns-1,id-columns,id,id-1)
 }
 }
 }
 }
 }
 return finish()
}

const forestVertex=`
 varying vec2 st;
 varying vec3 P,N,seedData;
 varying float crown,dist;
 uniform float clock;
 uniform vec3 wake;
 void main(){
   st=uv;seedData=instanceColor;crown=position.y;
   P=(instanceMatrix*vec4(position,1.)).xyz;
   vec3 origin=instanceMatrix[3].xyz;
   dist=distance(origin,cameraPosition);
   float wind=sin(origin.x*.27+origin.z*.17+clock*1.7)+.32*sin(clock*3.72+position.y*6.+origin.z*.73);
   P.x+=wind*max(0.,position.y)*max(0.,position.y)*.096;
   if(dist<67.&&uv.x>0.) {
     vec3 rel=P-wake;
     float twigs=sin(origin.x*7.2+position.y*17.+clock*6.2)+.38*sin(clock*14.9+P.z*6.);
     float sweep=smoothstep(-1.,2.3,rel.z)*(1.-smoothstep(3.,19.,rel.z));
     float pressure=sweep*(1.-smoothstep(2.,6.,dot(rel.xy,rel.xy)*.25));
     float flexibility=uv.x*uv.x*(1.-.52*seedData.g);
     P+=vec3(.037*twigs+.064*rel.x*pressure,.02*twigs-.09*pressure,-.24*pressure)*flexibility;
   }
   N=normalize(mat3(instanceMatrix)*normal);
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }`
function foliage(atlas,clock,lod,wake){
 const fragmentShader=`
 varying vec2 st;
 varying vec3 P,N,seedData;
 varying float crown,dist;
 uniform vec2 climate;uniform sampler2D foliage;
 void main(){
 float dither=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 ${lod===0?'if(dither<smoothstep(61.,86.,dist))discard;':lod===1?'if(dither>=smoothstep(61.,86.,dist)||dither<smoothstep(191.,252.,dist))discard;':'if(dither>=smoothstep(191.,252.,dist))discard;'}
 vec3 sun=normalize(vec3(-1.,.91,-.49));
 vec3 normal=normalize(N);
 vec3 eye=normalize(cameraPosition-P);
 float L=clamp(.39+.61*dot(normal,sun),0.,1.);
 float lit=max(.25,seedData.r)*(.37+.63*smoothstep(.05,.88,crown));
 float ambient=.67+.49*smoothstep(.05,.99,crown);
 vec2 sunPlane=P.xz+vec2(1.,.49)*P.y/.91;
 float streak=sin(sunPlane.x*.45+sunPlane.y*.12)*.68+sin(sunPlane.y*.81-sunPlane.x*.24)*.31+sin(sunPlane.y*.1)*.22;
 float fleck=sin(sunPlane.y*2.7+sin(sunPlane.x*1.114)*3.)*.22+sin(sunPlane.x*4.33+.51*sunPlane.y)*.15;
 float bounce=smoothstep(.12,.88,streak+fleck);
 float clearing=1.-seedData.g;
 float hue=seedData.b;
 vec3 col;
 if(st.x<-1.){
   float fibre=.49+.23*sin(75.*st.x+8.*st.y)+.23*sin(170.*st.x+sin(39.*st.y)*3.);
   col=vec3(.13,.089,.054)*(.31+fibre*.52)*(.52+lit*L+(.24+.76*L)*bounce);
 }else{
   vec4 tex=texture2D(foliage,st);
   float edge=mix(.405,.109,smoothstep(6.,205.,dist));
   if(tex.a<edge)discard;
   float tip=clamp(st.x,0.,1.);
   float spray=.74+.26*smoothstep(.14,.76,tip);
   float light=(.26+1.19*tex.r)*ambient*spray;
   vec3 needles=mix(vec3(.012,.039,.031),vec3(.089,.137,.056),.52*hue+.35*tex.b+.13*tex.g);
   float sky=smoothstep(.31,.99,crown);
   vec3 radiance=vec3(.405,.557,.71)+vec3(1.59,1.22,.72)*(L*lit+.042);
   radiance+=clearing*(vec3(.238,.183,.131)+vec3(.91,.58,.17)*bounce*(.34+.66*L));
   vec3 rim=vec3(.15,.13,.048)*lit*pow(max(dot(sun,-eye),0.),5.)*tex.r;
   float cover=seedData.g*smoothstep(.28,.76,tex.g+.13*sky);
   vec3 dust=vec3(.41,.51,.62)*(.6+.41*tex.r);
   vec3 filtered=vec3(.10,.103,.032)*bounce*(.19+L)*(.15+1.45*tex.r)*(.18+.85*smoothstep(.08,.65,crown))*spray;
   float sparkle=smoothstep(.44,.81,tex.r)*max(0.,dot(normal,normalize(eye+sun)));
   filtered+=sparkle*vec3(.16,.148,.083)*(.11+lit)*(.38+.62*bounce)*(.31+.69*tip);
   float transmitted=pow(max(0.,dot(sun,-eye)),3.)*tex.g*lit*spray;
   filtered+=vec3(.16,.19,.052)*transmitted;
   filtered+=vec3(.072,.051,.014)*clearing*spray*bounce*tex.r*(.21+L);
   col=mix(needles*radiance*light+rim+filtered,dust*radiance*(.35+.47*light),cover);
 }
 float haze=1.-exp(-dist*(.00031+.000000108*dist));
 haze+=clearing*.029*smoothstep(6.,71.,dist)*(.42+.58*bounce);
 if(dither<smoothstep(1440.,1850.,dist))discard;
 vec3 litTree=mix(col,vec3(.44,.56,.67),haze);
 litTree=mix(litTree,litTree*vec3(.84,.46,.26)+vec3(.11,.035,.015)*haze,climate.x);
 litTree=mix(litTree,litTree*vec3(.022,.065,.14),climate.y);
 gl_FragColor=vec4(litTree,1.);
 }`
 return new T.ShaderMaterial({uniforms:{climate:{value:new T.Vector2()},foliage:{value:lod===2?atlas.far:atlas.branch},clock,wake},
  vertexShader:forestVertex,fragmentShader,side:T.DoubleSide})
}

// Paint orthographic tree shadows directly onto the mountain surface. A
// common sampler keeps each rock, crown and patch of ground in the same shade.
function shadeMap(scene,atlas){
 let terrainMaterial
 scene.traverse(o=>{
 if(o.isMesh&&(o.userData.bake||o.material.name==='Mountain'))terrainMaterial=o.material
 })
 const mapCtx=canvas(1536,6144),base=canvas(48,48),mask=canvas(48,96)
 mapCtx.fillStyle='white';mapCtx.fillRect(0,0,1536,6144)
 const g=base.createRadialGradient(24,24,0,24,24,24)
 g.addColorStop(0,'rgba(0,0,0,.95)');g.addColorStop(.4,'rgba(0,0,0,.6)');g.addColorStop(1,'rgba(0,0,0,0)')
 base.fillStyle=g;base.fillRect(0,0,48,48)
 mask.drawImage(atlas.silhouette,0,0,48,96)
 mask.globalCompositeOperation='source-in';mask.fillStyle='#000';mask.fillRect(0,0,48,96)
 mapCtx.scale(1536/1280,6144/5120);mapCtx.translate(640,-1024)
 const value=new T.DataTexture(null,1536,6144,T.RedFormat)
 value.flipY=false;value.anisotropy=2;value.magFilter=T.LinearFilter;value.minFilter=T.LinearMipmapLinearFilter;value.generateMipmaps=true
 function finish(){
 const pixels=mapCtx.getImageData(0,0,1536,6144).data
 const bytes=new Uint8Array(1536*6144)
 for(let i=0;i<bytes.length;i++)bytes[i]=pixels[i*4]
 value.image.data=bytes;value.needsUpdate=true
 mapCtx.canvas.width=mapCtx.canvas.height=1
 }
 if(terrainMaterial?.fragmentShader?.includes('// FOREST_SHADE')){
 const before=terrainMaterial.onBeforeCompile
 terrainMaterial.onBeforeCompile=function(shader,renderer){
 before.call(this,shader,renderer)
 shader.uniforms.treeOcclusion={value}
 if(!shader.fragmentShader.includes('// FOREST_SHADE'))return
 shader.fragmentShader='uniform sampler2D treeOcclusion;\n'+shader.fragmentShader.replace('// FOREST_SHADE',`
 vec2 shadowUV=(vec2(P.x,-P.z)+vec2(640.,-1024.))/vec2(1280.,5120.);
 float blockage=texture2D(treeOcclusion,shadowUV).r;
 vec2 lightPlane=P.xz+vec2(1.,.49)*P.y/.91;
 vec2 pattern=texture2D(cliff,lightPlane*.011).rg-.43;
 lightPlane+=pattern*2.28;
 float dappling=sin(lightPlane.x*.45+lightPlane.y*.12)*.48+sin(lightPlane.y*.81-lightPlane.x*.24)*.25+sin(lightPlane.y*.1)*.19+pattern.g*1.48;
 float localShade=1.-smoothstep(20.,85.,abs(3150.+P.z));
 float bridgeShade=1.-smoothstep(3.8,7.9,abs(3150.+P.z-.49*(1170.-P.y)/.91));
 col*=mix(vec3(.30,.39,.47),vec3(1.),blockage);
 float forestBand=(smoothstep(1150.,1500.,-P.z)-smoothstep(5200.,5730.,-P.z))*smoothstep(.53,.87,normal.y);
 col+=col*forestBand*vec3(2.12,1.35,.68)*smoothstep(.03,.88,dappling)*blockage*(1.-lightVal)*(1.-.96*localShade);
 float understory=smoothstep(2150.,2290.,-P.z)*(1.-smoothstep(2710.,2870.,-P.z))*forestBand;
 col*=1.+understory*vec3(.32,.25,.14);
 col+=understory*vec3(.037,.026,.008)*smoothstep(.04,.88,dappling)*(.14+.86*blockage);
 col*=1.-.31*bridgeShade*(1.-smoothstep(164.,192.,abs(P.x+30.)))*float(P.y<1170.);
 `)
 }
 terrainMaterial.needsUpdate=true
 }
 function add(x,s,size,opacity){
 mapCtx.globalAlpha=opacity;mapCtx.drawImage(base.canvas,x-size/2,s-size/2,size,size)
 }
 function tree(x,s,h,w,gx,gz,light){
 let length=h*clamp(1/(max(.19,.91+gx+.49*gz)),.25,1.62)
 mapCtx.save();mapCtx.translate(x,s);mapCtx.rotate(1.115)
 mapCtx.globalAlpha=.18+.52*light
 mapCtx.drawImage(mask.canvas,-w*.263,-length,w*.526,length)
 mapCtx.restore()
 add(x,s,h*.86,.86)
 }
 return {value,add,tree,terrainMaterial,finish}
}

// Keep the full span and tip of the wing clear of branches along the
// assisted trajectories. The bend offset depends on the equipment's inertia.
function corridor(){
 const bounds=[]
 for(let i=0;i<3;i++){
 const p=spawn(i)
 while(p.s<6140&&p.time<215){
 step(p,{assist:true})
 const k=floor(p.s/2)
 const e=bounds[k]??(bounds[k]={left:Infinity,right:-Infinity,y:Infinity})
 e.left=min(e.left,p.x);e.right=max(e.right,p.x);e.y=min(e.y,p.y)
 }
 }
 return (x,s)=>{
 const e=bounds[floor(s/2)]
 return {side:max(0,x-e.right,e.left-x),y:e.y,left:e.left,right:e.right}
 }
}

// Ground cover follows the slope, with shorter wind-pruned clumps along
// exposed banks and individual stones partly buried in the soil.
function groundCover(scene,shadows,clock,wake){
 const r=random(587),layers=[]
 const origin=new T.Object3D()
 const stone=new T.IcosahedronGeometry(1,1)
 const {position}=stone.attributes
 for(let i=0;i<position.count;i++){
 const x=position.getX(i),y=position.getY(i),z=position.getZ(i)
 const f=1+.34*noise(x*4+y,z*4-y)
 position.setXYZ(i,(x+.21*y)*f,y*f,z*f)
 }
 stone.computeVertexNormals()
 const {point,quad,finish}=meshData()
 for(let j=0;j<15;j++){
 const x=r()-.5,z=r()-.5,a=j*2.39,dx=.039*cos(a),dz=.039*sin(a),h=.27+.66*r()
 const w=.098*r()+.084
 const i=point(x-dx,-.22,z-dz,0,1,0,0,0)
 point(x+dx,-.22,z+dz,0,1,0,1,0)
 point(x+w+.025,h,z-.18,0,1,0,.7,1)
 point(x+w-.025,h,z-.18,0,1,0,.3,1)
 quad(i,i+1,i+2,i+3)
 }
 const grass=finish()
 const stoneTex=shadows.terrainMaterial?.uniforms?.rock?.value||shadows.value
 for(let j=0;j<2;j++){
 const vertexShader=`
 varying vec3 world,cc,N;
 uniform float clock;
 uniform vec3 wake;
 void main(){
   vec3 at=instanceMatrix[3].xyz;
   float d=distance(cameraPosition,at);
   float f=1.-smoothstep(${j?'60.,96.':'125.,186.'},d);
   vec3 p=position;
   ${j?'p.x+=uv.y*.117*sin(clock*2.+at.z*.72+at.x*.46);':''}
   world=at+mat3(instanceMatrix)*p*f;
   ${j?`
   vec3 rel=world-wake;
   float pulse=smoothstep(-2.,2.,rel.z)*(1.-smoothstep(3.,17.,rel.z));
   float draft=pulse*(1.-smoothstep(1.,7.8,length(rel.xy)));
   world+=uv.y*f*vec3(rel.x*.044,-.19,-.24)*draft;
   `:''}
   cc=instanceColor;${j?'cc*=.44+uv.y*.82;':''}
   N=normalize(mat3(instanceMatrix)*normal);
   gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 }`
 const fragmentShader=`
 varying vec3 world,cc,N;
 uniform sampler2D stoneTex,occ;
 void main(){
 float shadow=texture2D(occ,(vec2(world.x,-world.z)+vec2(640.,-1024.))/vec2(1280.,5120.)).r;
 float sun=max(0.,dot(normalize(N),normalize(vec3(-1.,.91,-.49))));
 vec3 col=cc*(.42+1.21*sun)*(.52+.48*shadow);
 ${j?'':'col*=.45+texture2D(stoneTex,(world.xz+world.y*vec2(.38,.65))*.36).r*.95;'}
 col=mix(col,vec3(.44,.56,.67),.00020*distance(cameraPosition,world));
 gl_FragColor=vec4(col,1.);
 }`
 const mat=new T.ShaderMaterial({uniforms:{stoneTex:{value:stoneTex},occ:{value:shadows.value},clock,wake},vertexShader,fragmentShader,side:j?T.DoubleSide:T.FrontSide})
 layers[j]={list:[],geo:j?grass:stone,mat}
 }
 function add(id,x,s,y,w,h,n,snow){
 origin.position.set(x,y,-s);origin.quaternion.setFromUnitVectors(UP,n)
 origin.rotateY(r()*PI*2)
 origin.scale.set(w,h,w*(.49+.52*r()));origin.updateMatrix()
 const color=new T.Color()
 let m=.54+r()*.63
 if(id===0){
 color.setRGB(.096*m,.099*m,.091*m)
 color.lerp(new T.Color(.45,.56,.67),snow*.86)
 shadows.add(x,s,w*3.4,.84)
 }else color.setRGB(.068*m,.105*m,.029*m)
 layers[id].list.push([origin.matrix.clone(),color])
 }
 const groups=[]
 function flush(s){
 for(const layer of layers){
 const {list,geo,mat}=layer
 if(list.length===0)continue
 const o=new T.InstancedMesh(geo,mat,list.length)
 list.forEach(([m,c],i)=>{o.setMatrixAt(i,m);o.setColorAt(i,c)})
 scene.add(o);groups.push({o,s});list.length=0
 }
 }
 function update(s){for(const g of groups)g.o.visible=abs(g.s-s)<337}
 return {flush,add,update}
}

export function createForest(scene,hitLand){
 const atlas=needles(),shadows=shadeMap(scene,atlas),clock={value:0}
 const wake={value:new T.Vector3()}
 const cover=groundCover(scene,shadows,clock,wake),getBounds=corridor()
 const r=random(457),obj=new T.Object3D()
 const cells=new Map(),poisson=new Map()
 const trees=[],bands=[]
 let count=0
 const farGeo=spruce(0,2),farMat=foliage(atlas,clock,2,wake)
 const near=[]
 for(let lod=0;lod<2;lod++){
 const mat=foliage(atlas,clock,lod,wake)
 for(let v=0;v<2;v++){
 const o=new T.InstancedMesh(spruce(v,lod),mat,lod===0?1100:4100)
 o.name='Alpine fir '+lod+' / '+v
 o.frustumCulled=false
 o.instanceMatrix.setUsage(T.DynamicDrawUsage)
 o.setColorAt(0,new T.Color());o.instanceColor.setUsage(T.DynamicDrawUsage)
 o.count=0;scene.add(o);near.push(o)
 }
 }
 function place(x,s,index){
 const cx=floor(x/5),cz=floor(s/5)
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
 const entries=poisson.get((cz+i)*400+cx+j)
 if(entries)for(const id of entries){
 const a=trees[id]
 if((x-a.x)**2+(s-a.s)**2<4.15**2)return false
 }
 }
 const key=cz*400+cx
 if(!poisson.has(key))poisson.set(key,[])
 poisson.get(key).push(index)
 return true
 }
 function exclude(x,s,dx){
   if(s>5100&&s<5908&&abs(x)<490)return true
 return s>4020&&s<4290&&abs(x)<216||s>4550&&s<5160&&abs(dx)<205&&hitLand.occupied?.(x,s)||s>6000&&s<6120&&abs(x+102)<47||abs(s-3150)<14&&abs(dx)<205
 }
 function plant(x,s,ground,h,card,gx,gz,patch,small,rand,nearFlight=false){
 if(!place(x,s,trees.length))return
 let sun=1
 for(let d=19;d<475;d*=2.6) {
 const dy=height(x-d,s+d*.49)-ground-h*.72-d*.91
 sun=min(sun,1-.85*smooth(-.21,.27,dy/d))
 if(sun<.18)break
 }
 const snow=smooth(1500,1740,ground+patch*56+small*34)
 const w=card*h
 const col=new T.Color().setRGB(sun,snow,.07+.86*rand())
 obj.position.set(x,ground,-s)
 const lean=nearFlight?.21:1
 obj.rotation.set(.047*small*lean,PI*2*rand(),.024*patch*lean)
 obj.scale.set(w,h,w)
 obj.updateMatrix()
 const mat=obj.matrix.clone(),variant=rand()<.59?0:1
 trees.push({x,s,y:ground,w,h,mat,col,variant})
 if(abs(x-center(s))<280)shadows.tree(x,s,h,w,gx,gz,sun)
 const key=floor(s/10)
 if(!cells.has(key))cells.set(key,[])
 cells.get(key).push(trees.length-1)
 count++
 }
 // Where the slope drops away, successively taller crowns let the pilot
 // skim their tips before descending between full-grown spruces. Keep
 // paired trunks irregularly staggered and allow for banking at the edges.
 const shoot=random(75143)
 function groves(start){
 for(const [a,b] of [[1288,1440],[1520,1815],[2286,2470],[2490,2808]]){
   if(start+300<=a||start>b)continue
   for(let s=a;s<b;s+=5.7+shoot()*9.3){
     if(s<start||s>=start+300)continue
     const lane=getBounds(0,s)
     const centerX=(lane.left+lane.right)*.5
     const mid=centerX+(shoot()-.5)*(lane.right-lane.left+2.4)
     const base=height(mid,s)
     const tip=lane.y-base-1.48-shoot()*.93
     if(tip>2.25&&tip<28&&shoot()<.86){
       plant(mid,s,base,tip,.81+shoot()*.32,(height(mid+1,s)-height(mid-1,s))*.5,
         (height(mid,s-1)-height(mid,s+1))*.5,noise(mid*.021+.48,s*.018),noise(mid*.115,s*.118),shoot,true)
     }
     for(const side of [-1,1]){
       if(shoot()<.18)continue
       const spot=s+shoot()*6-3,e=getBounds(0,spot)
       const edge=side===1?e.right:e.left
       const edgeHeight=e.y-height(edge,spot)
       const h=clamp(max(edgeHeight+1.1+shoot()*7,9+shoot()*11),6,29)
       const card=.78+shoot()*.31
       const radius=h*card*(.016+.192*pow(clamp(1-(edgeHeight-1.75)/h),.78))
       const margin=1.38+.78*shoot()+(side>0&&s<1430?1.57:0)+(side<0&&s<1790?.30:0)
       const x=edge+side*(margin+radius)
       const y=height(x,spot)
       plant(x,spot,y,h,card,(height(x+1,spot)-height(x-1,spot))*.5,
        (height(x,spot-1)-height(x,spot+1))*.5,noise(x*.021+.48,spot*.018),noise(x*.115,spot*.118),shoot,true)
     }
   }
 }
 }
 for(let k=0;k<16;k++){
 const start=1230+k*300,first=trees.length
 groves(start)
 for(let i=0;i<10400;i++){
 const s=start+r()*300
 const dx=(r()-.5)*(i>7160?172:1060),d=abs(dx),x=center(s)+dx
 if(exclude(x,s,dx)||abs(x)>604||s>3320&&s<3750&&d<26)continue
 const tight=(s>1380&&s<1780||s>2290&&s<2810||s>3260&&s<3800)&&d<28
 const ground=height(x,s),patch=noise(x*.021+.48,s*.018),small=noise(x*.115,s*.118)
 if(ground<8||ground>1850+68*patch||patch+.25*small<-.47&&!tight)continue
 if(s>4550&&s<5160&&d<205&&(d<23||r()<.64))continue
 if(abs(s-3150)<95&&d<71)continue
 let gx=(height(x+2,s)-height(x-2,s))*.25,gz=(height(x,s-2)-height(x,s+2))*.25
 if(gx*gx+gz*gz>1.55)continue
 let h=8.2+15*r()+4.6*patch+3.1*small
 const card=.79+.46*r()
 if(d<48){
 const lane=getBounds(x,s)
 let safe=lane.side-2.72
 if(safe<5.7){
 let room=lane.y-ground-2.65-r()*2
 let side=clamp(safe/(.20*card),0,22)
 if(lane.side<3.4&&r()<.77)continue
 h=min(h,max(room,side))
 if(h<4.2)continue
 }
 }
 plant(x,s,ground,h,card,gx,gz,patch,small,r)
 }
 if(trees.length>first){
 const mesh=new T.InstancedMesh(farGeo,farMat,trees.length-first)
 for(let i=first;i<trees.length;i++){mesh.setMatrixAt(i-first,trees[i].mat);mesh.setColorAt(i-first,trees[i].col)}
 mesh.name='Spruce line '+k
 scene.add(mesh);bands.push({s:start+150,mesh,first,end:trees.length})
 }
 for(let i=0;i<2350;i++){
 const s=start+300*r(),w01=r(),dx=(r()-.5)*108*w01,x=center(s)+dx
 if(exclude(x,s,dx))continue
 const y=height(x,s),f=noise(x*.081,s*.10),scree=r()<.14
 if(y<12||y>2030||f<-.36 || !scree&&(y>1550+f*66||r()>.66))continue
 const gx=(height(x+1,s)-height(x-1,s))*.5,gz=(height(x,s-1)-height(x,s+1))*.5
 if(gx*gx+gz*gz>1.4)continue
 const n=new T.Vector3(-gx,1,-gz).normalize()
 const size=scree? .26+pow(r(),2.6)*(abs(dx)>22?1.65:.82):.43+r()*.83
 cover.add(scree?0:1,x,s,y-(scree?size*.15:.03),size,size*(.25+.44*r()),n,smooth(1510,1760,y))
 }
 cover.flush(start+150)
 }
 shadows.finish()
 console.info(count,'conifers, 3 LODs')
 function hit(x,y,s){
 for(let i=-1;i<=1;i++){
 const data=cells.get(floor(s/10)+i)
 if(data)for(const id of data){
 const tree=trees[id]
 const t=(y-tree.y)/tree.h
 if(t<0||t>1.015)continue
 const r=.55+tree.w*(t<.10?.018:.152*pow(max(0,1-t),.78)+.012)
 if((x-tree.x)**2+(s-tree.s)**2<r*r)return t<.1?'树干':'树冠'
 }}
 return null
 }
 // Short-range crown envelope. Broad-phase rejection uses the same
 // ten-metre strips as trunk collision and skips the distant treeline.
 hit.gap=(x,y,s)=>{
   let gap=12
   const cell=floor(s/10)
   for(let i=cell-2;i<=cell+2;i++){
     const data=cells.get(i)
     if(!data)continue
     for(const id of data){
       const a=trees[id],dy=y-a.y
       if(dy<0||dy>a.h+gap)continue
       const dx=x-a.x,dz=s-a.s
       if(abs(dx)>gap+.18*a.w||abs(dz)>gap+.18*a.w)continue
       const reach=a.w*(.012+.152*pow(max(0,1-dy/a.h),.78))
       const side=max(0,sqrt(dx*dx+dz*dz)-reach),over=max(0,dy-a.h)
       gap=min(gap,sqrt(side*side+over*over))
     }
   }
   return gap
 }
 let last=-1000,lastX=0,lastY=0
 hit.update=(s,x=center(s),y=path(s),time=s/60)=>{
 clock.value=time
 wake.value.set(x,y,-s)
 if(abs(last-s)+abs(lastX-x)+abs(lastY-y)<3)return
 last=s;lastX=x;lastY=y
 cover.update(s)
 for(const o of near)o.count=0
 for(const g of bands){
 const dist=abs(g.s-s)
 g.mesh.visible=dist<2050
 if(dist>413)continue
 for(let i=g.first;i<g.end;i++){
 const a=trees[i]
 const ds=(a.x-x)**2+(a.y-y)**2+(a.s-s)**2
 if(ds>259*259)continue
 for(let lod=0;lod<2;lod++){
 if(lod===0&&ds>93*93||lod===1&&ds<55*55)continue
 const m=near[2*lod+a.variant]
 if(m.count>=m.instanceMatrix.count)continue
 m.setMatrixAt(m.count,a.mat);m.setColorAt(m.count,a.col);m.count++
 }
 }
 }
 for(const o of near){
 o.visible=o.count>0
 for(const [attr,size] of [[o.instanceMatrix,16],[o.instanceColor,3]]){
 attr.clearUpdateRanges();attr.addUpdateRange(0,o.count*size);attr.needsUpdate=true
 }
 }
 }
 hit.count=count
 hit.update(0)
 return hit
}
