import * as T from 'three'
import {random,clamp,smooth} from './flight.mjs'
const {sin,cos,PI,abs,floor,min,max,hypot}=Math
const palette=[0xe0ddd2,0x333c4a,0x507385,0xe2e4e3,0x233643,0xb63426,0x96acb3,0x1c2833,0x59727c,0x2e4663,0xe0ded6]
const alloy=0xc5c9c7,rubber=0x16191e,trim=0x3e4850,paint=-1,glass=-2,white=-3,red=-4,amber=-5,plate=-6,display=-7,taxiSign=-8,gloss=-9,neon=-10,slate=0x07101e
const pair=[-1,1]
// Three printed surfaces and eight different plates, shared by all vehicles.
function decals(city){
 if(typeof document==='undefined')return new T.Texture()
 const cn=document.createElement('canvas')
 cn.width=512;cn.height=1024
 const ctx=cn.getContext('2d'),fr=city==='paris',bj=city==='beijing'
 ctx.textAlign='center';ctx.textBaseline='middle'
 for(let i=0;i<8;i++){
   ctx.fillStyle=fr?'#edf2f2':i<6?'#063490':'#7fe89b';ctx.fillRect(0,i*96,512,96)
   if(fr){ctx.fillStyle='#003ca6';ctx.fillRect(0,i*96,36,96);ctx.fillRect(476,i*96,36,96)}
   ctx.fillStyle=fr||i>=6?'#0a1524':'#f3f7fc'
   ctx.font='bold 78px "Microsoft YaHei",sans-serif'
   ctx.fillText(fr?'GE–'+(430+63*i)+'–PA':(bj?'京':city==='shenzhen'?'粤':'沪')+['A','E','B','C','A','L','AD','AF'][i]+'·'+(32486+7279*i),256,50+i*96,440)
 }
 ctx.fillStyle='#080b0e';ctx.fillRect(0,768,512,128)
 ctx.font='bold 83px "Microsoft YaHei"';ctx.fillStyle='#ffb93a'
 ctx.fillText(fr?'72   LOUVRE':bj?'1路  长安街':'20路  外滩',256,832,486)
 ctx.fillStyle='#bcf3e9';ctx.fillRect(0,896,512,128)
 ctx.fillStyle='#103541';ctx.font='bold 103px Arial';ctx.fillText('T A X I',256,962)
 const m=new T.CanvasTexture(cn);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4
 return m
}
function vehicle(type){
 const points=[],rgb=[],idx=[],mode=[],uv=[],envelope=[]
 const color=new T.Color()
 const pad=(dx,front,rear,h)=>envelope.push([dx,front,rear,h])
 function quad(a,b,c,d,k){
   const n=mode.length
   color.setHex(k<0?0xffffff:k)
   for(const v of [a,b,c,d]){
     points.push(...v);rgb.push(color.r,color.g,color.b);mode.push(k<0?-k:0)
   }
   uv.push(0,0,1,0,1,1,0,1)
   idx.push(n,n+1,n+2,n,n+2,n+3)
 }
 // Rounded transverse lofts across the shoulders, pillars, glass and roof.
 function shell(col,a,b,top=false){
   let [y,w,z,d,r]=a
   function ring([Y,W,Z,D,R],i){
     const j=floor(i/4)%4,t=((j-1)+i%4/3)*PI*.5
     return [(j===0||j===1?1:-1)*(W-R)+R*cos(t),Y,Z+(j<3&&j>0?1:-1)*(D-R)+R*sin(t)]
   }
   for(let i=0;i<16;i++){
     const p=ring(b,i),q=ring(b,i+1)
     quad(ring(a,i),p,q,ring(a,i+1),col)
     if(top)quad([0,b[0],b[2]],q,p,[0,b[0],b[2]],top)
   }
 }
 function block(x,y,z,w,h,d,col,roof=col,flare=1,d2=d,shift=0){
   const a=x-w/2,b=x+w/2,u=z-d/2,v=z+d/2,H=y+h
   const ring=[[a,y,v],[b,y,v],[b,y,u],[a,y,u]],top=ring.map(([X,_,Z])=>[x+(X-x)*flare,H,z+(Z-z)*d2/d+shift])
   for(let i=0;i<4;i++){
     const j=(i+1)%4
     quad(ring[i],ring[j],top[j],top[i],col)
   }
   quad(...top,roof)
 }
 function textPanel(x,y,z,w,h,side,k){
   const a=x-w*.5*side,b=x+w*.5*side
   quad([a,y,z],[b,y,z],[b,y+h,z],[a,y+h,z],k)
 }
 function wheel(x,z,r,t,side){
   for(let k=0;k<14;k++){
     const at=(i,u,v)=>[x+side*v,r+u*sin(i*PI/7),z+u*cos(i*PI/7)]
     quad(at(k,r,-t),at(k+1,r,-t),at(k+1,r,0),at(k,r,0),rubber)
     quad(at(k,r,0),at(k+1,r,0),at(k+1,r*.73,.024),at(k,r*.73,.024),rubber)
     quad(at(k,r*.73,.024),at(k+1,r*.73,.024),at(k+1,r*.63,.02),at(k,r*.63,.02),alloy)
     quad(at(k,r*.63,.02),at(k+1,r*.63,.02),at(k+1,r*.21,.031),at(k,r*.21,.031),k%2?alloy:slate)
     quad(at(k,r*.21,.031),at(k+1,r*.21,.031),at(k+1,0,.041),at(k,0,.041),trim)
   }
 }
 const bike=type===4,bus=type===3,taxi=type===2
 const length=[4.55,4.1,4.68,10.85,2.06,4.92][type],width=bike?.76:bus?2.48:type===5?1.96:1.87
 const z=length*.5,x=width*.5
 if(bike){
   for(let side of pair)for(let v of [-.71,.71])wheel(side*.102,v,.305,.11,side)
   block(0,.38,0,.35,.52,1.49,paint,trim)
   block(0,.79,.36,.43,.19,.81,trim)
   block(0,.77,-.51,.47,.47,.43,paint,glass,.78,.41,.14)
   block(0,.75,-.765,.25,.19,.1,white)
   block(0,.77,.83,.31,.1,.1,red)
   shell(trim,[.91,.249,.16,.187,.104],[1.45,.233,-.076,.17,.14],trim)
   shell(paint,[1.47,.169,-.083,.164,.11],[1.569,.202,-.07,.213,.178])
   shell(glass,[1.569,.202,-.07,.213,.178],[1.698,.191,-.08,.198,.184])
   shell(paint,[1.698,.191,-.08,.198,.184],[1.805,.112,-.08,.103,.063],paint)
   for(const side of pair){
     block(.29*side,.49,.11,.17,.51,.48,rubber)
     block(.28*side,1.14,-.24,.141,.19,.61,trim)
   }
   pad(.36,-1.02,1.02,1.24);pad(.23,-.345,.226,1.805)
 }else if(bus){
   const lower=[.28,x-.07,0,z-.04,.16],belt=[1.36,x,0,z,.241],rim=[2.65,x-.02,0,z-.018,.244],crown=[2.99,x-.067,0,z-.12,.297],roof=[3.04,x-.216,0,z-.213,.227]
   shell(paint,lower,belt);shell(glass,belt,rim);shell(rubber,rim,crown);shell(0xc6cbce,crown,roof,0xd8dbdd)
   shell(0xe9e5dc,[1.09,x+.008,0,z+.008,.248],[1.27,x+.008,0,z+.008,.248])
   for(let d of pair){
    textPanel(0,2.698,d*(z+.004),1.842,.23,d,display)
    textPanel(0,.503,d*(z+.012),.572,.142,d,plate)
    for(let i=0;i<3;i++)block(0,.788+i*.064,d*(z+.019),1.21,.031,.046,rubber)
    block(d*.975,.71,-z-.025,.348,.145,.101,white)
    block(d*1.023,.623,z+.011,.154,.44,.124,red)
    block(d*.822,1.04,z+.059,.392,.044,.062,amber)
    block(d*(x+.102),2.35,-z+.204,.188,.415,.223,trim)
    block(d*(x+.062),2.721,-z+.204,.234,.058,.075,rubber)
    for(let k=0;k<9;k++)block((x+.004)*d,1.365,-z+.371+k*1.254,.045,1.286,.091,rubber)
    for(let k=0;k<8;k++)block((x+.003)*d,2.498,-z+.97+k*1.254,.041,.028,.774,neon)
    for(const k of [-3.95,.24,4.05]){
     if(d===1){
      block((x+.008)*d,.411,k,.063,2.25,1.03,glass)
      block((x+.049)*d,.411,k,.039,2.25,.062,rubber)
     }
    }
    for(const k of [-3.49,3.31])wheel(d*(x+.046),k,.55,.31,d)
    for(const k of [-4.24,-2.94,3.52,4.43])block(0,3.047,k,1.84,.016,.022,trim)
    block(.967*d,3.038,0,.066,.058,length-.78,alloy)
   }
   // Roof unit with two caged fan rotors and louvres.
   const h=[3.058,.92,.42,2.63,.098]
   shell(0xbac3c8,h,[3.291,.86,.42,2.58,.095],0xd0d6d8)
   for(let i=0;i<15;i++)block(0,3.291,-1.88+i*.12,1.47,.028,.063,trim)
   for(let j=0;j<2;j++){
    const z0=.71+j*1.453
    for(let k=0;k<16;k++){
     const e=(i,t,Y)=>[sin(i*.392699)*t,Y,z0+cos(i*.392699)*t]
     quad(e(k,.602,3.303),e(k+1,.602,3.303),e(k+1,0,3.303),e(k,0,3.303),rubber)
     quad(e(k,.571,3.31),e(k+.44,.571,3.31),e(k+1,.07,3.31),e(k+.36,.07,3.31),0x717a82)
     quad(e(k,.541,3.334),e(k+1,.541,3.334),e(k+1,.63,3.334),e(k,.63,3.334),alloy)
    }
    for(let m=-4;m<=4;m++)block(0,3.339,z0+m*.123,2*Math.sqrt(.38-m*m*.123**2),.018,.027,trim)
   }
   pad(x,-z-.05,z+.05,3.04);pad(.97,-z+.39,z-.39,3.096);pad(.92,-2.21,3.05,3.357)
 }else{
   const sport=type===5,hatch=type===1,top=sport?1.73:hatch?1.57:1.45
   const hood=sport?.99:hatch?.943:.906
   const bottom=[.174,x-.07,.005,z-.132,.293],sill=[.324,x-.015,0,z-.026,.251],centre=[.685,x,0,z,.288],hip=[hood-.126,x-.038,.018,z-.062,.32],bonnet=[hood,x-.116,.051,z-.183,.319]
   shell(rubber,bottom,sill);shell(paint,sill,centre);shell(paint,centre,hip);shell(paint,hip,bonnet,paint)
   const base=[hood-.002,x-.107,.237,z*.703,.249],rim=[hood+.064,x-.118,.24,z*.676,.237]
   const roofZ=hatch?.432:sport?.401:.31,roofD=hatch?1.016:sport?1.29:.837
   const edge=[top-.109,x-.226,roofZ,roofD+.11,.212],roof=[top-.027,x-.288,roofZ,roofD,.162],peak=[top,x-.443,roofZ,roofD-.202,.116]
   shell(trim,base,rim);shell(glass,rim,edge);shell(paint,edge,roof);shell(paint,roof,peak,paint)
   block(0,.36,-z-.041,1.21,.188,.096,rubber)
   for(let i=0;i<4;i++)block(0,.371+i*.051,-z-.096,.998,.014,.019,trim)
   block(0,.56,-z-.021,.85,.094,.069,rubber)
   block(0,.652,-z-.043,.811,.015,.022,alloy)
   block(0,.397,z-.007,1.415,.151,.134,paint)
   for(const side of pair){
    textPanel(0,.406,side*(z+.126),.481,.124,side,plate)
    const a=side*(x-.11),b=side*(x-.226)
    // Sills, pillars, side mirrors, swept headlamps.
    for(const [v,ratio] of [[-1,1],[1,1],[1,0]]){
     const A=rim[2]+v*(rim[3]-.178)*ratio,B=edge[2]+v*(edge[3]-.132)*ratio
     const thick=ratio? v<0?.073:.14:.052
     quad([a,rim[0],A-thick],[a,rim[0],A+thick],[b,edge[0],B+thick],[b,edge[0],B-thick],ratio?paint:rubber)
    }
    quad([.407*side,hood+.008,-z+.226],[.43*side,hood+.008,-z+.216],[.641*side,hood+.01,-z*.597],[.629*side,hood+.01,-z*.59],alloy)
    block(.668*side,.627,-z+.053,.403,.159,.147,rubber)
    block(.658*side,.704,-z-.006,.412,.046,.077,white)
    block(.529*side,.643,-z-.019,.117,.061,.049,white)
    block(.792*side,.628,-z-.005,.098,.044,.049,amber)
    block(.665*side,.594,z-.021,.391,.172,.126,rubber)
    block(.692*side,.642,z+.032,.342,.103,.038,red)
    block(.348*side,.703,z+.018,.417,.029,.047,red)
    block(.821*side,.61,z-.071,.108,.039,.185,amber)
    block(.702*side,.228,z-.083,.181,.092,.129,alloy)
    block((x-.03)*side,hood,-.74,.214,.072,.079,trim)
    block((x+.038)*side,hood+.01,-.741,.195,.115,.187,paint,paint,.8)
    block((x+.038)*side,hood+.036,-.641,.169,.072,.023,glass)
    for(const p of [-.46,.638])block((x-.013)*side,.753,p,.043,.035,.19,alloy)
    for(const v of pair)wheel((x+.023)*side,v*(z-.76),sport?.397:.336,.25,side)
    block(side*(x+.003),.333,-.03,.025,.036,length*.478,alloy)
    if(sport)block(side*.56,top+.014,roofZ,.056,.064,2.27,alloy)
   }
   if(taxi){
    block(0,top+.001,.27,.669,.188,.28,amber,0xfff3de,.894)
    for(const side of pair)textPanel(0,top+.026,.27+side*.148,.555,.131,side,taxiSign)
    shell(0x293544,[.605,x+.002,0,z+.009,.286],[.677,x+.003,0,z+.012,.286])
    pad(.334,.125,.415,top+.189)
   }else{
    if(!hatch)block(0,top+.003,roofZ-.152,.891,.023,sport?1.35:.825,gloss,gloss,.985)
    block(0,top+.001,roofZ+roofD-.227,.097,.097,.206,paint,paint,.66,.059,.048)
    block(0,edge[0]+.023,roofZ+roofD+.112,.473,.031,.036,red)
   }
   pad(x,-z-.05,z+.05,hood);pad(rim[1],rim[2]-rim[3],rim[2]+rim[3],hood+.122);pad(edge[1],roofZ-roofD-.13,roofZ+roofD+.13,top)
   if(!taxi){
     pad(.46,roofZ-.842,roofZ+.53,top+.026)
     pad(.054,roofZ+roofD-.335,roofZ+roofD-.12,top+.098)
     if(sport)pad(.592,roofZ-1.14,roofZ+1.14,top+.078)
   }
 }
 const geo=new T.BufferGeometry()
 for(const [name,arr,n] of [['position',points,3],['tint',rgb,3],['mode',mode,1],['uv',uv,2]])geo.setAttribute(name,new T.Float32BufferAttribute(arr,n))
 geo.setIndex(idx);geo.computeVertexNormals()
 return {geo,x,z,envelope,height:max(...envelope.map(a=>a[3]))}
}

// The reflected street varies with the world-space sightline on the windshield,
// paint, and roof glazing. A darker patch follows each underpass.
const vertexShader=`
 attribute vec3 tint;attribute float mode;varying vec3 P,N,base;varying vec2 decal;
 flat varying float kind;
 void main(){
   P=(instanceMatrix*vec4(position,1.)).xyz;N=mat3(instanceMatrix)*normal;
   base=mode==1.?instanceColor:tint;kind=mode;
   decal=uv;
   if(mode==6.)decal.y=(928.-96.*mod(float(gl_InstanceID),8.)+uv.y*96.)/1024.;
   if(mode==7.)decal.y=(1.+uv.y)/8.;
   if(mode==8.)decal.y=uv.y/8.;
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }`
const fragmentShader=`
 varying vec3 P,N,base;varying vec2 decal;flat varying float kind;
 uniform sampler2D marks;
 uniform float dusk,rain;
 void main(){
   vec3 n=normalize(N),eye=normalize(cameraPosition-P);
   if(dot(eye,n)<0.)n=-n;
   vec3 R=reflect(-eye,n),sun=normalize(mix(vec3(-1.,.91,-.49),vec3(-.48,.25,-.86),dusk));
   float dif=max(0.,dot(sun,n)),shadow=smoothstep(198.1,199.24,P.y),edge=pow(1.-abs(dot(n,eye)),3.);
   float bridge=smoothstep(2.,9.,min(abs(P.z+5650.),abs(P.z+5760.)));
   float l=(.27+.71*smoothstep(-.38,.5,sin(.041*P.z+P.x*.047)))*(.24+.76*bridge);
   float stripe=.5+.5*cos(P.z*.336+2.8*sign(P.x-36.));
   vec3 neon=mix(vec3(.098,.52,1.3),vec3(1.36,.074,.043),stripe);
   vec3 lit=mix(vec3(.35,.44,.59)+vec3(1.3,1.06,.81)*l*dif,vec3(.25,.29,.44)+vec3(1.77,.77,.31)*l*dif,dusk);
   lit=mix(lit,vec3(.065,.098,.18)+.244*neon*abs(n.x)+vec3(.22,.135,.053)*pow(stripe,7.)*max(n.y,0.),rain);
   vec3 col=base*(.52+.48*shadow)*lit;
   if(kind==1.||kind==2.||kind==9.){
     vec3 v=P+R*max(2.,min(51.,(20.-sign(R.x)*(P.x-36.))/max(.03,abs(R.x))));
     vec2 grid=fract(v.zy*vec2(.274,.302));
     float win=step(.12,grid.x)*step(.17,grid.y)*step(grid.y,.92);
     float mask=smoothstep(.39,.58,R.y+sin(floor(v.z*.051)*14.)*.122);
     vec3 skyline=vec3(.21,.254,.29)*(1.-.61*win);
     vec3 sky=mix(vec3(.57,.78,1.13),mix(vec3(1.4,.55,.164),vec3(.22,.284,.53),smoothstep(.25,.88,R.y)),dusk);
     vec3 env=mix(skyline,sky,mask)*(.55+.45*bridge);
     vec3 beacons=neon*(.09+.21*win+1.28*pow(stripe,6.)+1.32*step(.945,grid.x))*(.16+.84*abs(R.x));
     env=mix(env,mix(beacons,vec3(.057,.092,.21),mask),rain);
     float spec=pow(max(0.,dot(R,sun)),83.)*l;
     env+=mix(vec3(1.),vec3(1.85,.79,.28),dusk)*spec*2.9*(1.-rain);
     if(kind==1.)col+=env*(.106+.43*edge);
     else col=env*((kind==9.?.104:.242)+.55*edge)+vec3(.008,.015,.019);
   }else if(kind==3.)col=vec3(5.,4.86,4.2)+rain*vec3(3.,5.,9.);
   else if(kind==4.)col=vec3(4.52,.016,.002)*(1.+rain*.73);
   else if(kind==5.)col=vec3(2.,.61,.014);
   else if(kind==6.||kind==7.||kind==8.)col=texture2D(marks,decal).rgb*(kind==6.?.71:1.98+rain*1.2);
   else if(kind==10.)col=vec3(1.,.79,.52)*(.23+1.8*rain+.77*dusk);
   float haze=1.-exp(-length(cameraPosition-P)*(.00057+rain*.0015));
   gl_FragColor=vec4(mix(col,mix(mix(vec3(.46,.54,.72),vec3(.67,.368,.213),dusk),vec3(.019,.047,.099),rain),haze),1.);
 }`

// Soft lens halos, headlight spill, red tail wash and mist off the rear wheels.
// Geometry is in vehicle coordinates, with the same per-frame transforms.
function lighting(vehicles,root,rain,dusk){
 const p=[],uv=[],part=[],idx=[]
 function quad(k){
   const n=part.length
   for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
    p.push(a,b,0);uv.push(a,b);part.push(k)
   }
   idx.push(n,n+1,n+2,n,n+2,n+3)
 }
 for(let k=0;k<(rain?8:6);k++)quad(k)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('part',new T.Float32BufferAttribute(part,1))
 g.setAttribute('dims',new T.InstancedBufferAttribute(new Float32Array(vehicles.flatMap(v=>[v.fleet.z,v.type===4?0:v.type===3?.96:.667])),2))
 g.setIndex(idx)
 const clock={value:0}
 const mat=new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,
   uniforms:{rain:{value:rain},dusk:{value:dusk},clock},vertexShader:`
   attribute float part; attribute vec2 dims;
   varying vec2 st; varying float visibility;
   flat varying float kind;
   void main(){
    st=uv;kind=part;
    float off=mod(part,2.)*2.-1., rear=step(1.5,part)*2.-1.;
    vec3 local=vec3(off*dims.y,.72,(dims.x+.105)*rear);
    vec3 wp=(instanceMatrix*vec4(local,1.)).xyz;
    vec3 facing=normalize(instanceMatrix[2].xyz);
    vec3 toEye=normalize(cameraPosition-wp);
    visibility=smoothstep(-.04,.74,dot(toEye,facing)*rear+.27*toEye.y);
    float scale=length(instanceMatrix[0].xyz);
    vec4 cam=viewMatrix*vec4(wp,1.);
    if(part<4.){
      cam.xy+=vec2(.837,.416)*st*scale;
    }else{
      visibility=1.;
      if(part<6.){
       float dir=off;
       local=vec3(st.x*(dir<0.?2.5:1.86),.037,dir*(dims.x-.19+(1.+st.y)*(dir<0.?3.84:1.61)));
      }else{
       float k=.5+.5*st.y;
       local=vec3(off*(dims.y+.52*k)+st.x*(.32+.77*k),.126+(.52+.44*st.x)*k,dims.x-.53+3.4*k);
      }
      cam=viewMatrix*instanceMatrix*vec4(local,1.);
    }
    gl_Position=projectionMatrix*cam;
   }`,fragmentShader:`
   varying vec2 st; varying float visibility;
   flat varying float kind;
   uniform float clock,rain,dusk;
   void main(){
    vec3 c=kind<2.||kind==4.?vec3(.86,.93,1.):vec3(1.,.016,.002);
    float k=.5+.5*st.y,fade=.15+.35*dusk+.84*rain;
    if(kind<4.){
      float d=dot(st,st);
      float lens=exp(-6.*d)*.52+exp(-38.*d)*1.28+exp(-160.*st.y*st.y-3.*st.x*st.x)*.42;
      c*=visibility*lens*fade;
    }else if(kind<6.){
      float q=(abs(st.x)-.31)/(.125+.54*k);
      float fresnel=smoothstep(0.,.12,k)*(1.-smoothstep(.066,1.,k))*(1.-smoothstep(.78,1.,abs(st.x)));
      c*=exp(-q*q)*fresnel*(kind==4.?.29:.24)*(.73*rain+.26*dusk);
    }else{
      float blur=.42+.13*sin(st.x*18.+sin(st.y*13.)*3.+st.y*27.-clock*17.)+.19*sin(st.x*9.-clock*7.+k*8.);
      c=vec3(.088,.112,.15)*blur*rain*(1.-smoothstep(.0,1.,abs(st.x)))*sin(3.14*k);
    }
    gl_FragColor=vec4(c,1.);
   }`})
 const mesh=new T.InstancedMesh(g,mat,vehicles.length)
 mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(mesh)
 return {mesh,clock}
}
export function createTraffic(scene,city='paris',weather='day'){
 const rain=Number(weather==='rain'),dusk=Number(weather==='dusk')
 const cab=city==='beijing'?0xe9bc4a:city==='shanghai'?0x31a9b7:0xf1b40f
 const coach=city==='beijing'?0xc43730:city==='shanghai'?0x2872ad:0xc62220
 const r=random(2438),root=new T.Group(),vehicles=[]
 root.name='Boulevard traffic';scene.add(root)
 const mat=new T.ShaderMaterial({vertexShader,fragmentShader,side:T.DoubleSide,uniforms:{marks:{value:decals(city)},rain:{value:rain},dusk:{value:dusk}}})
 const fleets=[0,1,2,3,4,5].map(vehicle)
 // Six staggered platoons. Cars peel off onto the transverse streets before
 // the monument. Both carriageways have free space around the central arch.
 for(const side of [-1,1])for(let l=0;l<3;l++){
   const d=1.8+3.5*l,R=16.5-d,turn=PI*R/2,len=5798.3-5443
   const speed=9.7+(2-l)*2.36+1.69*r()
   const n=[31,29,23][l]
   const loop=len+turn+31
   const spacing=loop/n
   const start=r()*spacing
   for(let j=0;j<n;j++){
     const k=r(),type=l===2&&j%4===1?3:k<.144?4:k<.29?2:k<.51?1:k<.71?5:0
     const fleet=fleets[type],color=type===2?cab:type===3?coach:palette[floor(r()*palette.length)]
     vehicles.push({side,type,l,d,R,turn,len,speed,loop,index:j*spacing+start+spacing*(r()-.5)*.31,color,fleet})
   }
 }
 for(const fleet of fleets){
   const count=vehicles.filter(v=>v.fleet===fleet).length
   const mesh=fleet.mesh=new T.InstancedMesh(fleet.geo,mat,count)
   mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(mesh)
   let i=0
   for(const v of vehicles)if(v.fleet===fleet){
     v.id=i++;mesh.setColorAt(v.id,new T.Color(v.color))
   }
 }
 const lights=lighting(vehicles,root,rain,dusk)
 const plane=new T.PlaneGeometry(1,1);plane.rotateX(-PI/2)
 const drop=new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-1,vertexShader:`
 varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}`,fragmentShader:`
 varying vec2 st;
 void main(){
   vec2 d=abs(st-.5)*2.;
   float e=length(max(d-vec2(.38,.49),0.));
   gl_FragColor=vec4(.009,.013,.021,.74*(1.-smoothstep(.06,.51,e)));
 }`})
 const shadows=new T.InstancedMesh(plane,drop,vehicles.length)
 shadows.frustumCulled=false;shadows.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(shadows)
 const o=new T.Object3D()
 function pose(v,t){
   const {loop,side,d,len,turn,R}=v
   const p=((v.index+t*v.speed*side)%loop+loop)%loop
   // Ease the outer lane closer to the curb on the approach. This clears
   // the swept front corners of long coaches against the inside lane.
   const adjust=[-.34,-.46,.47][v.l]
   const k=clamp((p-len+47)/47),offset=adjust*k*k*(3-2*k)
   const radius=R-offset,arc=clamp((p-len)/turn)*PI/2
   const exit=max(0,p-len-turn)
   v.x=36+side*(d+offset+radius*(1-cos(arc))+exit)
   v.s=5443+min(p,len)+radius*sin(arc)
   const steering=arc+6*k*(1-k)*adjust/47
   v.a=side>0?-steering:PI+steering
   v.size=smooth(0,14,p)*smooth(0,8,loop-p)
 }
 // Distance from the pilot to a compact multi-level vehicle envelope.
 // Boxes follow the actual yaw of each car on the bends. Tall accessories
 // have their own boxes rather than overestimating the whole body height.
 let stamp=NaN
 function move(t){
   if(!Number.isFinite(t)||stamp===t)return
   for(const v of vehicles)pose(v,t)
   stamp=t
 }
 function gap(x,y,s,t){
   if(y>228||s<5410||s>5848)return 1e3
   move(t)
   let g=1e3
   for(const v of vehicles){
     if(v.size<.05||abs(s-v.s)>g+6)continue
     const dx=x-v.x,dz=v.s-s,cs=cos(v.a),sn=sin(v.a)
     const X=abs(dx*cs-dz*sn),Z=dx*sn+dz*cs
     const Y=y-198.11,a=v.size
     if(X>g+v.fleet.x*a||abs(Z)>g+v.fleet.z*a||Y>g+v.fleet.height*a)continue
     for(const [w,front,rear,h] of v.fleet.envelope){
       const d=hypot(max(0,X-w*a),max(0,Y-a*h),max(0,front*a-Z,Z-rear*a))
       if(d<g)g=d
     }
   }
   return g
 }
 function hit(x,y,s,t){
   if(y>202.12||s<5440||s>5818)return null
   return gap(x,y,s,t)<.55?'车辆':null
 }
 hit.gap=gap
 hit.update=(s,t=0)=>{
   root.visible=s>4510&&s<6300
   if(!root.visible)return
   move(t);lights.clock.value=t
   for(let j=0;j<vehicles.length;j++){
     const v=vehicles[j]

     const a=max(.001,v.size)
     o.position.set(v.x,198.11,-v.s)
     o.rotation.set(0,v.a,0);o.scale.setScalar(a);o.updateMatrix()
     v.fleet.mesh.setMatrixAt(v.id,o.matrix)
     lights.mesh.setMatrixAt(j,o.matrix)
     o.position.set(v.x+.37,198.119,-v.s+.18)
     o.scale.set((v.fleet.x*2+1.94)*a,1,(v.fleet.z*2+2.17)*a)
     o.updateMatrix();shadows.setMatrixAt(j,o.matrix)
   }
   lights.mesh.instanceMatrix.needsUpdate=shadows.instanceMatrix.needsUpdate=true
   for(const f of fleets)f.mesh.instanceMatrix.needsUpdate=true
 }
 hit.update(0)
 return hit
}
