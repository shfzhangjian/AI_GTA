import * as T from 'three'
import {random} from './flight.mjs'

const {PI,sin,cos,abs,floor}=Math
const rubber=0x1c2027,alloy=0xa9babd
const street=198.12,bronze=0x233331,patina=0x456360,brass=0xe3b465,ebony=0x202429,ivory=0xfff2d1
const jackets=[0x25406a,0x236a76,0xf6e6ca,0xb24021,0x684d63,0x3d5053,0xe8ae27,0x222739,0xe0d7c4,0x725644,0x933031,0x3a735d]
const faces=[0xd29973,0x996448,0x875944,0xedb79a,0xc6926c]
const cafe=[0xab2526,0x257168,0xcd5733,0xaa2030,0x364b68,0xd49732]
const motif={paint:-1,skin:-2,light:-3,signal:-4,flag:-5,poster:-6}
const {paint,skin,light,signal,flag,poster}=motif

// The small meshes are built once, then shared by every stop, table or walker.
// Coordinates are local to each fixture, with +Z toward the curb.
function model(){
 const p=[],rgb=[],uv=[],motion=[],idx=[]
 const col=new T.Color()
 function face(a,b,c,d,k,part=0,value=0){
   let i=p.length/3
   col.setHex(k<0?0xffffff:k)
   for(const v of [a,b,c,d]){
     p.push(...v);rgb.push(col.r,col.g,col.b)
     motion.push(k<0?-k:0,part,value)
   }
   uv.push(0,0,1,0,1,1,0,1)
   idx.push(i,i+1,i+2,i,i+2,i+3)
 }
 function box(x,y,z,w,h,d,k,part=0,val=0){
   const a=x-w/2,b=x+w/2,u=z-d/2,v=z+d/2,H=y+h
   const ring=[[a,y,v],[b,y,v],[b,y,u],[a,y,u]]
   const top=ring.map(([X,_,Z])=>[X,H,Z])
   for(let i=0;i<4;i++){
     const j=(i+1)%4
     face(ring[i],ring[j],top[j],top[i],k,part,val)
   }
   face(...top,k,part,val)
   face(...ring.reverse(),k,part,val)
 }
 function drum(x,y,z,r,h,k,R=r,n=7,part=0,stretch=1,bend=0){
   for(let i=0;i<n;i++){
     const v=(j,r,Y,Z)=>[x+sin(j*2*PI/n)*r,y+Y,z+cos(j*2*PI/n)*r*stretch+Z]
     face(v(i,r,0,0),v(i+1,r,0,0),v(i+1,R,h,bend),v(i,R,h,bend),k,part)
   }
 }
 function cap(x,y,z,r,h,k,n=8){
   drum(x,y,z,r,h,k,r,n);drum(x,y+h,z,r,.008,k,0,n)
 }
 function finish(){
   const geo=new T.BufferGeometry()
   for(const [name,a,n] of [['position',p,3],['tint',rgb,3],['attrs',motion,3],['uv',uv,2]])geo.setAttribute(name,new T.Float32BufferAttribute(a,n))
   geo.setIndex(idx);geo.computeVertexNormals()
   return geo
 }
 return {face,box,drum,cap,finish}
}

function walker(umbrella=false){
 const {box,drum,face,finish}=model()
 const jeans=0x263446
 for(const i of [-1,1]){
   const a=.097*i
   box(a,.016,.052,.134,.032,.241,0xd0cbc2,i)
   drum(a,.04,.038,.079,.079,ebony,.062,6,i,1.53,-.045)
   drum(a,.088,0,.069,.186,jeans,.076,6,i,1,.009)
   drum(a,.268,.009,.076,.199,jeans,.069,6,i,1.13,.015)
   drum(a,.46,.024,.078,.366,jeans,.095,6,i,1.14,-.019)
   const raise=umbrella&&i>0
   if(raise){
     drum(.215,1.119,.039,.061,.182,paint,.046,6,0,1,.191)
     drum(.215,1.26,.229,.044,.101,skin,.051)
   }else{
     drum(i*.231,.803,.094,.036,.095,skin,.048,5,i*2)
     drum(i*.231,.894,.094,.048,.053,ebony,.05,5,i*2,1,-.016)
     drum(i*.231,.941,.078,.051,.203,paint,.061,6,i*2,1,-.1)
   }
   drum(i*.226,1.135,raise?.039:-.022,.061,.216,paint,.083,6,raise?0:i*2,1,raise?-.022:.039)
   drum(i*.226,1.349,.017,.083,.065,paint,.019,6,raise?0:i*2)
   drum(.036*i,1.632,.147,.009,.011,0x211916,.009,4)
   drum(i*.074,1.581,.021,.027,.067,skin,.024,5)
   box(i*.127,1.184,.141,.033,.209,.034,0x333e4a,3)
 }
 drum(0,.756,0,.226,.067,jeans,.225,8,0,.72)
 drum(0,.81,0,.226,.203,paint,.177,8,0,.724)
 drum(0,1.013,0,.178,.287,paint,.235,8,0,.72,.021)
 drum(0,1.3,.021,.235,.088,paint,.214,8,0,.72)
 drum(0,1.388,.021,.214,.065,paint,.084,8,0,.72)
 drum(0,1.433,.021,.073,.102,skin,.067,6)
 drum(0,1.486,.053,.052,.079,skin,.103,8,0,1.06,-.029)
 drum(0,1.562,.024,.103,.114,skin,.11,8,0,1.162,-.011)
 drum(0,1.647,.006,.117,.088,0x2a211f,.1,8,0,1.19)
 drum(0,1.735,.006,.1,.047,0x2a211f,0,8,0,1.19)
 drum(0,1.549,-.037,.088,.128,0x39251f,.108,7,0,.98)
 drum(0,1.604,.141,.018,.034,skin,.012,5)
 box(0,1.047,-.142,.289,.301,.136,0x34373b,3)
 box(0,1.039,-.209,.232,.14,.068,0x536273,3)
 if(umbrella){
   drum(.213,1.216,.23,.014,.763,0xc3c6c7,.012,5,0,1,-.162)
   drum(.213,1.977,.068,.013,.126,ebony)
   const p=(j,r,h)=>[.213+sin(j*PI/8)*r,h+.028*(j%2),.068+cos(j*PI/8)*r]
   for(let j=0;j<16;j++){
     const k=j%4===2?-8:-7
     face(p(j,.62,1.75),p(j+1,.62,1.75),p(j+1,.423,1.932),p(j,.423,1.932),k)
     face(p(j,.423,1.932),p(j+1,.423,1.932),p(j+1,0,2.059),p(j,0,2.059),k)
     face(p(j,.62,1.728),p(j+1,.62,1.728),p(j+1,.62,1.75),p(j,.62,1.75),ivory)
   }
 }
 return finish()
}
function lantern(){
 const {box,drum,cap,face,finish}=model()
 drum(0,0,0,.271,.23,ebony,.199)
 drum(0,.23,0,.199,.69,bronze,.121)
 drum(0,.92,0,.104,6.694,bronze,.065)
 for(let y of [.84,1.02,4.32,6.53,7.1])cap(0,y,0,.148,.07,brass)
 // Twin swept LED heads above a silk lantern and tassel.
 for(const d of [-1,1]){
   drum(0,6.738,0,.083,.699,bronze,.069,7,0,.918,1.123*d)
   box(0,7.33,1.282*d,.39,.174,1.024,bronze)
   box(0,7.281,1.282*d,.312,.079,.926,light)
   box(0,7.36,(1.282+.524)*d,.302,.059,.036,light)
 }
 box(0,6.54,-.451,.071,.062,.972,brass)
 drum(0,6.281,-.822,.028,.272,brass)
 for(let j=0;j<8;j++){
   const radius=j=>.181+.257*sin(j*PI/8)
   drum(0,5.295+.11*j,-.822,radius(j),.11,-9,radius(j+1),12)
 }
 for(const y of [5.235,6.167])cap(0,y,-.822,.208,.103,brass,12)
 drum(0,4.752,-.822,.075,.492,0xd71e19,.04)
 cap(0,4.9,-.822,.076,.064,brass)
 // Illuminated street identity panel.
 box(0,2.467,-.473,.105,1.697,.751,ebony)
 for(const d of [-1,1]){
   const x=.061*d
   face([x,2.493,.346*d-.473],[x,2.493,-.346*d-.473],[x,4.142,-.346*d-.473],[x,4.142,.346*d-.473],-11)
 }
 return finish()
}
function stall(){
 const {box,drum,cap,face,finish}=model()
 const c=0x4c2f21
 box(0,.116,0,2.124,.76,1.33,c)
 box(0,.876,0,2.29,.083,1.536,alloy)
 for(let d of [-1,1]){
   for(let i of [-1,1]){
     drum(d*.958,.025,.599*i,.044,2.35,ebony)
     drum(d*.958,.085,.599*i,.123,.093,rubber)
   }
   box(.63*d,.961,.186,.495,.088,.536,0xe8dabf)
   for(let j=-1;j<2;j++)cap(.63*d,1.049,.186+j*.156,.071,.237,paint,7)
 }
 box(0,.957,-.07,.612,.542,.48,bronze)
 box(0,1.43,-.07,.651,.116,.512,alloy)
 box(0,1.43,.197,.452,.023,.023,light)
 box(0,1.025,.188,.52,.332,.036,0x112431)
 for(let d of [-1,1])box(.113*d,.988,.266,.121,.181,.104,ivory)
 box(0,2.121,0,2.47,.451,1.618,paint)
 for(let d of [-1,1]){
   const z=d*.82
   face([-1.171*d,2.16,z],[1.171*d,2.16,z],[1.171*d,2.542,z],[-1.171*d,2.542,z],-10)
   box(0,2.085,.711*d,2.224,.055,.06,light)
   box(d*1.188,.152,0,.074,1.01,1.23,paint)
 }
 for(let i=-4;i<=4;i++){
   box(i*.248,.172,.689,.013,.66,.042,brass)
   cap(.202*i,1.924,-.46,.039,.077,light)
 }
 return finish()
}
function kiosk(){
 const {box,drum,cap,finish,face}=model()
 const wood=0xa46241
 cap(0,0,0,.275,.088,bronze)
 drum(0,.05,0,.044,2.61,wood)
 for(let i=0;i<12;i++){
   const k=i%2?paint:ivory
   // Projecting fluted valance, alternating canvas panels.
   const panel=(j,r,h)=>[sin(j*PI/6)*r,h,cos(j*PI/6)*r]
   const a=panel(i,1.37,2.119),b=panel(i+1,1.37,2.119)
   const edge=(j,h)=>panel(j,1.37,h)
   face(edge(i,1.956),edge(i+1,1.956),b,a,k)
   face(a,b,panel(i+1,.062,2.664),panel(i,.062,2.664),k)
 }
 cap(0,2.64,0,.085,.114,brass)
 cap(0,.76,0,.59,.062,ivory,10)
 for(const i of [-1,1]){
   cap(.26*i,.83,0,.067,.133,paint,6)
   box(.167*i,.82,.262*i,.159,.02,.196,ivory)
   const a=.85*i
   box(a,.42,0,.429,.064,.45,wood)
   for(let j=0;j<3;j++)box(a+.179*i,.52+.114*j,0,.049,.083,.459,wood)
   for(const b of [-1,1]){
     box(a+.179*i,0,.181*b,.041,.86,.046,bronze)
     box(a-.173*i,0,.181*b,.041,.42,.046,bronze)
   }
 }
 return finish()
}

function lamp(){
 const {box,drum,face,cap,finish}=model()
 drum(0,0,0,.278,.203,bronze,.231,9)
 drum(0,.203,0,.231,1.26,bronze,.155,9)
 cap(0,1.46,0,.186,.114,brass)
 drum(0,1.54,0,.129,5.01,bronze,.071)
 cap(0,5.96,0,.155,.081,brass)
 drum(0,6.388,0,.098,.46,bronze,.317,8)
 drum(0,6.84,0,.278,.686,light,.415,8)
 for(let i=0;i<4;i++){
   const a=i*PI/2
   box(.318*sin(a),6.824,.318*cos(a),.037,.765,.043,bronze)
 }
 cap(0,7.523,0,.471,.079,bronze)
 drum(0,7.599,0,.456,.28,patina,.085,8)
 cap(0,7.866,0,.069,.186,brass)
 box(0,5.96,-.749,.099,.093,1.67,brass)
 // Folded hanging tricolour, animated only below the upper stay.
 for(let k=0;k<9;k++){
   const corner=(i,j)=>[.084*sin(i*1.24+.18*j),5.95-j*.784-.039*sin(i),-.165-i*.148]
   for(let j=0;j<4;j++)
     face(corner(k,j+1),corner(k+1,j+1),corner(k+1,j),corner(k,j),flag,0,floor(k/3))
 }
 return finish()
}

function crossing(){
 const {box,drum,cap,finish}=model()
 drum(0,0,0,.156,1.23,bronze,.123)
 cap(0,1.2,0,.154,.067,brass)
 cap(0,1.23,0,.086,3.96,bronze)
 box(0,4.99,.274,.17,.159,.69,bronze)
 box(0,3.62,.51,.594,1.54,.453,ebony)
 box(0,2.16,0,.295,.607,.327,ebony)
 for(const d of [-1,1]){
   for(let i=0;i<3;i++){
     const y=4.647-.463*i
     box(d*.369,y+.322,.51,.268,.052,.437,bronze)
     box(d*.316,y,.51,.069,.295,.292,signal,0,i)
   }
   box(0,2.22,d*.177,.163,.26,.02,signal,0,3)
 }
 return finish()
}
function shelter(){
 const {box,face,finish}=model()
 for(let i=-1;i<2;i++){
   box(i*2.23,0,-.566,.104,2.86,.113,bronze)
   box(i*1.56,0,-.323,.138,.493,.275,bronze)
 }
 box(0,2.668,-.41,4.66,.21,.47,bronze)
 box(0,2.845,0,5.09,.142,1.68,patina)
 box(0,2.985,0,4.96,.038,1.48,0x7596a5)
 for(let i=-1;i<=1;i++){
   box(0,.468,-.229+i*.141,3.34,.079,.127,0x885138)
   box(0,.796+i*.142,-.53,3.34,.105,.055,0x995b3a)
 }
 box(0,2.75,.709,4.93,.071,.097,light)
 box(2.21,.173,0,.233,2.435,1.47,bronze)
 for(const d of [-1,1]){
   const X=2.21+.124*d
   face([X,.291,.639*d],[X,.291,-.639*d],[X,2.52,-.639*d],[X,2.52,.639*d],poster)
 }
 box(-2.23,2.19,-.326,.229,1.157,.576,patina)
 box(-2.21,2.83,-.02,.41,.669,1.04,0x58b1aa)
 return finish()
}
function advertising(city){
 const c=document.createElement('canvas')
 c.width=256;c.height=448
 const g=c.getContext('2d')
 g.fillStyle='#f9eacf';g.fillRect(0,0,256,448)
 g.fillStyle='#eb5727';g.beginPath();g.arc(128,189,105,0,PI*2);g.fill()
 for(let i=0;i<5;i++){
   g.fillStyle=['#d69969','#a7806c','#33636c','#224559','#142234'][i]
   g.beginPath();g.moveTo(0,448)
   for(let x=0;x<=256;x+=4)g.lineTo(x,183+45*i+55*cos(.017*x+2*i)+13*sin(x*.055-i))
   g.lineTo(256,448);g.fill()
 }
 g.textAlign='center';g.font='bold 57px Georgia,Microsoft YaHei';g.fillStyle='#122134';g.fillText(city==='paris'?'PARIS':city==='beijing'?'北京':city==='shenzhen'?'深圳':'上海',128,62)
 g.fillStyle='#ffe8c3';g.font='bold 24px Arial';g.fillText(city==='paris'?'LUMIÈRE':city.toUpperCase(),128,398)
 g.font='14px Arial';g.fillText(city==='paris'?'A U   G R A N D   A I R':'C I T Y   L I G H T S',128,425)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 return map
}
function signage(city){
 const c=document.createElement('canvas')
 c.width=1024;c.height=320
 const g=c.getContext('2d'),bj=city==='beijing'
 g.fillStyle=bj?'#480d0f':'#051e2f';g.fillRect(0,0,1024,320)
 g.textAlign='center';g.textBaseline='middle'
 g.fillStyle=bj?'#ff6047':'#08dfe2';g.fillRect(0,6,1024,7);g.fillRect(0,140,1024,8)
 g.font='bold 104px "Microsoft YaHei"';g.fillStyle='#ffdf94'
 g.fillText(bj?'什 刹 海   ·   茶 社':city==='shenzhen'?'深 圳 湾   ·   咖 啡':'海 上 夜  ·  霓 虹 咖 啡',512,70,988)
 g.fillStyle=bj?'#a43027':'#064186';g.fillRect(0,160,1024,160)
 g.font='bold 108px "Microsoft YaHei"';g.fillStyle='#fff9d8';g.fillText(bj?'东    城    区':city==='shenzhen'?'福    田    区':'黄    浦    区',512,238)
 const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4
 return m
}
const vs=`
 attribute vec3 attrs,tint;
 attribute vec4 meta;
 varying vec3 base,N,P;
 varying vec2 tex;
 flat varying float mode;
 uniform float clock;
 uniform float rain;
 mat2 turn(float r){float a=cos(r),b=sin(r);return mat2(a,b,-b,a);}
 void main(){
   vec3 v=position,normalObj=normal;
   mode=attrs.x;tex=uv;
   float part=attrs.y,k=attrs.z,seed=meta.x;
   base=mode==1.?instanceColor:tint;
   if(mode==2.)base=meta.yzw;
   if(mode==4.){
     float on=step(2.5,k);
     base=k==0.||k==3.?vec3(1.,.025,.005)*(.13+4.*on):k==1.?vec3(.13,.071,.013):vec3(.02,1.,.29)*(.16+3.*(1.-on));
   }
   if(mode==5.){
     base=k==0.?vec3(.023,.085,.32):k==1.?vec3(.91,.892,.802):vec3(.78,.034,.02);
     v.x+=.052*(6.-v.y)*sin(5.*v.z+v.y*1.7-4.2*clock+seed);
   }
   if(mode==3.)base=vec3(2.72,1.76,.81);
   if(mode==7.||mode==8.){
     vec3 cover=mix(vec3(.023,.06,.12),instanceColor,step(.62,fract(seed)));
     base=mode==7.?cover:cover*1.61;
   }
   if(mode==9.)base=vec3(1.29,.058,.007)*(.72+.21*cos(12.*atan(v.z+.822,v.x)));
   if(seed>10.){
     float walk=step(21.,seed),a=clock*5.4+seed;
     float wave=sin(a),t=clock*.332+seed,pace=cos(t);
     float len=abs(pace);
     float cycling=walk*len;
     if(abs(part)==1.){
       float knee=cycling*max(0.,cos(a)*part)*.62;
       if(v.y<.46)v.yz=turn(knee)*(v.yz-vec2(.46,.024))+vec2(.46,.024);
       float stepAngle=-part*(.373*wave*cycling+.097*(1.-walk));
       v.yz=turn(stepAngle)*(v.yz-vec2(.81,0.))+vec2(.81,0.);
       normalObj.yz=turn(stepAngle)*normalObj.yz;
     }
     if(abs(part)==2.){
       float swing=.5*part*(.432*wave*cycling+.221*(1.-walk));
       if(seed<14.&&part>0.&&rain<.5)swing=-2.43-.178*sin(a*.57);
       v.yz=turn(swing)*(v.yz-vec2(1.361,.02))+vec2(1.361,.02);
       normalObj.yz=turn(swing)*normalObj.yz;
     }
     if(part==3.&&fract(seed)<.46)v=vec3(0.,1.17,0.);
     float shoulder=smoothstep(.763,1.32,v.y)*(wave*.143*cycling+.037*sin(.67*a));
     shoulder+=smoothstep(1.441,1.715,v.y)*sin(seed+.93*clock)*(.42-.29*walk);
     if(mode==7.||mode==8.)shoulder*=.27;
     v.x+=.036*sin(a+.67)*cycling*smoothstep(.27,.81,v.y);
     v.y+=cycling*(.038*wave*wave-.021)+.006*sin(a*.34);
     float yaw=walk*acos(clamp(pace*4.,-1.,1.))+shoulder;
     v.xz=turn(yaw)*v.xz;normalObj.xz=turn(yaw)*normalObj.xz;
     v.z+=walk*3.4*sin(t);
   }
   vec4 pos=instanceMatrix*vec4(v,1.);
   P=pos.xyz;N=mat3(instanceMatrix)*normalObj;
   gl_Position=projectionMatrix*viewMatrix*pos;
 }`
const fs=`
 varying vec3 base,N,P;
 varying vec2 tex;
 flat varying float mode;
 uniform sampler2D posterMap,signMap;
 uniform float dusk,rain;
 void main(){
   vec3 n=normalize(N),eye=normalize(cameraPosition-P);
   if(dot(eye,n)<0.)n=-n;
   vec3 sun=normalize(mix(vec3(-1.,.91,-.49),vec3(-.48,.25,-.86),dusk));
   float dif=max(0.,dot(n,sun));
   float dapple=.32+.62*smoothstep(-.37,.55,sin(P.x*.102+P.z*.124));
   float occlusion=.59+.41*smoothstep(198.1,199.25,P.y);
   vec3 key=mix(vec3(.39,.43,.54)+dif*dapple*vec3(1.49,1.23,.95),vec3(.25,.29,.44)+dif*dapple*vec3(1.77,.77,.31),dusk);
   float edge=pow(1.-max(0.,dot(n,eye)),3.);
   float strip=.5+.5*sin(P.z*.236);
   vec3 lamps=mix(vec3(.184,.604,1.73),vec3(1.47,.186,.059),strip);
   key=mix(key,vec3(.075,.127,.252)+lamps*(.62*abs(n.x)+.32*edge)+vec3(.54,.292,.094)*pow(strip,4.)*max(n.y,0.),rain);
   vec3 c=base*key*occlusion+edge*(rain*.047+dusk*.054);
   if(mode==3.||mode==4.||mode==9.)c=base*(1.+rain*1.36);
   if(mode==6.)c=texture2D(posterMap,tex).rgb*(1.21+rain*.84);
   if(mode==10.)c=texture2D(signMap,vec2(tex.x,.5+.5*tex.y)).rgb*(1.+rain*2.5+dusk*.42);
   if(mode==11.)c=texture2D(signMap,vec2(tex.y,.5*tex.x)).rgb*(1.+rain*2.5+dusk*.42);
   vec3 haze=mix(mix(vec3(.46,.54,.72),vec3(.67,.368,.213),dusk),vec3(.019,.047,.099),rain);
   gl_FragColor=vec4(mix(c,haze,1.-exp(-length(cameraPosition-P)*(.00063+rain*.0015))),1.);
 }`
const shadowVS=`
 uniform float clock;
 varying vec2 st;
 varying float strength;
 void main(){
   st=uv;strength=instanceColor.x;
   vec3 v=position;
   vec4 p=instanceMatrix*vec4(v,1.);
   p.z+=instanceColor.z*sin(clock*.332+instanceColor.y);
   gl_Position=projectionMatrix*viewMatrix*p;
 }`
const shadowFS=`
 varying vec2 st;
 varying float strength;
 void main(){
   float d=length(st-.5);
   gl_FragColor=strength>=0.?vec4(.007,.014,.023,strength*(1.-smoothstep(.155,.5,d))):vec4(.98,.617,.288,-strength*exp(-17.*d*d));
 }`

export function createSidewalk(scene,city='paris',weather='day'){
 const cn=city!=='paris',rain=Number(weather==='rain'),dusk=Number(weather==='dusk')
 const covered=()=>walker(true)
 const pillars=s=>Math.abs(s-5650)<4.75||Math.abs(s-5760)<4.75
 const rand=random(1936),pick=a=>a[floor(rand()*a.length)]
 const root=new T.Group(),clock={value:0},matrix=new T.Object3D()
 root.name=city+' • Street life';scene.add(root)
 const obstacles=[],layers=new Map(),drops=[],pools=[]
 const material=new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,side:T.DoubleSide,
   uniforms:{clock,posterMap:{value:advertising(city)},signMap:{value:signage(city)},rain:{value:rain},dusk:{value:dusk}}})
 const lightMap=new T.ShaderMaterial({vertexShader:shadowVS,fragmentShader:shadowFS,uniforms:{clock},
   transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-1})
 function put(model,x,s,angle,colour=ivory,scale=1,seed=rand(),sk=0x000000){
   if(!layers.has(model))layers.set(model,[])
   const face=new T.Color(sk)
   layers.get(model).push({x,s,angle,scale,colour,attrs:[seed,face.r,face.g,face.b]})
 }
 function shade(x,s,w,d,a,seed=0,len=0){drops.push({x,s,w,d,rgb:[a,seed,len]})}
 function halo(x,h,s,w,col){
   if(!rain&&!dusk)return
   const c=new T.Color(col)
   pools.push([x,street+h,-s,w,c.r,c.g,c.b])
 }
 function solid(x,s,w,d,h){obstacles.push({x,s,w:w*.5+.46,d:d*.5+.46,h:h+street+.49})}
 const streetBlock=[[5460,5493],[5504,5540],[5540,5573],[5584,5615],[5626,5659],[5670,5700],[5700,5729],[5739,5766],[5776,5799]]
 for(const side of [-1,1]){
   const road=dx=>36+side*dx,angle=-side*PI/2
   function person(dx,s,a,walk=false,sheltered=false){
     const scale=.84+rand()*.21,seed=walk?21+rand()*6:10.08+rand()*10
     if(pillars(s))return
     put(rain&&!sheltered&&(walk||seed%1>.43)?covered:walker,road(dx),s,a,pick(jackets),scale,seed,pick(faces))
     shade(road(dx)+.302,s-.132,1.64,1.07,.53,seed,walk?scale*cos(a)*3.4:0)
   }
   for(const [index,[a,b]] of streetBlock.entries()){
     const plaza=a>=5540&&a<5700
     const mid=(a+b)*.5,stop=(index+(side>0?1:0))%3===0
     const x=road(11.77)
     put(cn?lantern:lamp,x,a+4.7,angle)
     solid(x,a+4.7,.38,.38,7.91)
     if(cn){
       halo(road(12.592),5.68,a+4.7,3.44,0xff4a15)
       halo(road(10.48),7.28,a+4.7,3.11,0xffdb93)
       halo(road(13.06),7.28,a+4.7,3.11,0xffdb93)
       halo(road(12.24),3.27,a+4.7,3.02,city==='beijing'?0xff5214:0x28d3ff)
     }else halo(x,7.19,a+4.7,4.2,0xffd286)
     if(rain||dusk)shade(x,a+4.7,11.2,11.3,-.122*rain-.082*dusk)
     obstacles.push({x:road(12.52),s:a+4.7,w:1.26,d:.56,h:street+6.47,low:street+2.26})
     shade(x+.29,a+4.55,1.87,1.44,.56)
     if(a!==5504&&a!==5670){
       put(crossing,x,b-1.16,angle)
       solid(x,b-1.16,1.38,.48,5.21)
       shade(x+.36,b-1.3,1.82,1.13,.53)
     }
     if(stop){
       put(shelter,road(12.27),mid,angle)
       solid(road(12.27),mid,1.63,5.09,3.47)
       shade(road(12.27)+.63,mid-.4,4.32,7.16,.63)
       for(let i=0;i<5;i++)person(11.74,mid+(i-2)*.78+rand()*.233,angle+rand()-.5,false,true)
     }
     const terrace=plaza?18.63:13.04
     if(plaza||!stop){
       const n=plaza?5:3,c=pick(cafe)
       for(let j=0;j<n;j++){
         const s=mid+(j-(n-1)*.5)*3.28,x=road(terrace)
         if(Math.abs(s-5650)<5.65||Math.abs(s-5760)<5.65)continue
         put(cn&&j%2===1?stall:kiosk,x,s,angle,c)
         if(cn&&j%2===1){
           halo(road(terrace-.92),2.33,s,3.88,city==='beijing'?0xff5b21:0x3aacff)
           if(rain||dusk)shade(x,s,5.62,6.38,-.17*rain-.11*dusk)
         }
         solid(x,s,2.77,2.77,2.74)
         shade(x+.74,s-.28,4.36,4.22,.54)
         shade(x,s,2.23,2.01,.39)
         if(rand()>.25)person(terrace-.91,s+.67,side*PI/2-.33,false,true)
       }
     }
     // Stagger pedestrians in the clear strip alongside trees. Their short
     // round trips turn at the ends, well inside the crosswalk limits.
     for(let i=-1;i<=1;i++){
       if(abs(mid+i*8.1-5650)<8.8||abs(mid+i*8.1-5760)<8.8)continue
       person(14.84,mid+i*8.1,rand()<.5?0:PI,true)
       if(plaza)person(13.94,mid+i*8.46,rand()<.5?0:PI,true)
     }
     for(let k=0;k<3;k++){
       const z=[a+1.5,a+6.36,b-3.22][k],d=11.83+rand()*1.16
       for(let i=0;i<3;i++)
         person(d+(i===1?.69:0),z+(i-1)*.704,angle+rand()*1.96-.98)
     }
     if(plaza)for(let j=0;j<11;j++)person(17.12+rand()*2.43,j<5?a+1.28+j*.982:b-1.21-(j-5)*.932,angle+rand()*2-1)
   }
 }
 for(const [build,items] of layers){
   const geometry=build(),mesh=new T.InstancedMesh(geometry,material,items.length)
   geometry.setAttribute('meta',new T.InstancedBufferAttribute(new Float32Array(items.flatMap(i=>i.attrs)),4))
   items.forEach(({x,s,angle,scale,colour},k)=>{
     matrix.position.set(x,street,-s);matrix.rotation.set(0,angle,0)
     matrix.scale.setScalar(scale);matrix.updateMatrix()
     mesh.setMatrixAt(k,matrix.matrix);mesh.setColorAt(k,new T.Color(colour))
   })
   mesh.computeBoundingSphere();mesh.boundingSphere.radius+=5
   root.add(mesh)
 }
 const plane=new T.PlaneGeometry(1,1)
 plane.rotateX(-PI/2)
 const shadows=new T.InstancedMesh(plane,lightMap,drops.length)
 matrix.rotation.set(0,0,0)
 drops.forEach(({x,s,w,d,rgb},i)=>{
   matrix.position.set(x,street,-s);matrix.scale.set(w,1,d);matrix.updateMatrix()
   shadows.setMatrixAt(i,matrix.matrix);shadows.setColorAt(i,new T.Color(...rgb))
 })
 root.add(shadows)
 if(pools.length){
   const points=new T.BufferGeometry()
   points.setAttribute('position',new T.Float32BufferAttribute(pools.flatMap(p=>p.slice(0,3)),3))
   points.setAttribute('aura',new T.Float32BufferAttribute(pools.flatMap(p=>p.slice(3)),4))
   const flare=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{res:{value:1080},intensity:{value:rain?.28:.117}},vertexShader:`
     attribute vec4 aura; uniform float res; varying vec3 tint;
     void main(){
      vec4 p=viewMatrix*vec4(position,1.);
      p.z+=min(.37,-.1*p.z);
      gl_Position=projectionMatrix*p;
      gl_PointSize=clamp(aura.x*projectionMatrix[1][1]*res*.5/max(.2,-p.z),1.,398.);
      tint=aura.yzw;
     }`,fragmentShader:`
     uniform float intensity;varying vec3 tint;
     void main(){
      vec2 q=gl_PointCoord-.5;
      gl_FragColor=vec4(tint*intensity*exp(-24.*dot(q,q)),1.);
     }`})
   const dots=new T.Points(points,flare)
   dots.onBeforeRender=renderer=>{flare.uniforms.res.value=renderer.getRenderTarget()?.height||renderer.domElement.height}
   root.add(dots)
 }
 function hit(x,y,s){
   if(y>206.9||s<5459||s>5801||abs(x-36)<10)return null
   for(const a of obstacles)if(y<a.h&&y>(a.low??0)&&abs(x-a.x)<a.w&&abs(s-a.s)<a.d)return '街边设施'
   return null
 }
 hit.update=(s,t=0)=>{root.visible=s>4980&&s<6090;clock.value=t}
 hit.update(0)
 return hit
}
