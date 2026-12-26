import * as T from 'three'
import {random} from './flight.mjs'

// Sixteen repeatable construction bays. The tower panels are viewed up close,
// so transoms, service floors, window blinds and the interior light all vary.
function streetscape(city){
 const c=document.createElement('canvas');c.width=c.height=2048
 const ctx=c.getContext('2d'),rand=random(8225)
 function rect(x,y,w,h,col){ctx.fillStyle=col;ctx.fillRect(x,y,w,h)}
 function shade(x,y,w,h,a,b){
   const g=ctx.createLinearGradient(x,y,x,y+h)
   g.addColorStop(0,a);g.addColorStop(1,b)
   rect(x,y,w,h,g)
 }
 const brands=city==='shenzhen'?['鹏 城 书 店','南 山 茶 社','湾 区 商 城','深 南 大 道','科 技 影 城','海 岸 茶 餐 厅','深 圳 百 货','海 风 咖 啡']:city==='beijing'?['京华 · 书局','长 安 饭 店','北 平 茶 社','国 贸 商 城','朝 阳 影 院','京 韵 百 货','燕 京 酒 楼','梨 园 戏 院']:city==='shanghai'?['海上大戏院','浦 江 银 行','东 方 饭 店','上 海 书 店','申 城 百 货','外 滩 咖 啡','虹 口 茶 室','新 世 纪 广 场']:['CAFÉ  LUMIÈRE','ATELIER  10','TRAITEUR','LA  RIVE','LIBRAIRIE','MAISON  BLEUE','BRASSERIE','LE  MONDE']
 for(let id=0;id<16;id++){
   ctx.save()
   ctx.translate(id%4*512,Math.floor(id/4)*512)
   ctx.beginPath();ctx.rect(0,0,512,512);ctx.clip()
   if(id<4){
     rect(0,0,512,512,'#162633')
     for(let j=0;j<8;j++)for(let i=0;i<8;i++){
       const u=i*64,v=j*64,b=rand(),a=rand(),lamp=rand()<.08
       shade(u,v,63,63,lamp?'#dcbb8a':'#263746',lamp?'#75695d':'#17252e')
       if(rand()<.85){
         const h=3+Math.floor(a*31)
         rect(u+3,v+6,57,h,'rgba(155,169,177,'+(.12+.47*b)+')')
         for(let k=3;k<h;k+=3)rect(u+3,v+k+6,56,1,'#20374648')
       }
       rect(u+2,v+6,2,53,'#cdffff28')
       rect(u+2,v+39,53,2,'#c7f0ff21')
       rect(u+26,v+8,2,53,'#14233164')
       if(lamp)rect(u+9,v+8,33,2,'#ffefb2')
       for(let k=0;k<5;k++)rect(u+4+rand()*43,v+39+rand()*10,5+rand()*10,16,'#111c277e')
       rect(u,v,64,2,'#99afbb')
       rect(u,v+2,64,3,'#101b24')
       rect(u,v+51,64,12,id===1?'#a0aab3':id===2?'#32383f':'#102330')
       rect(u,v+52,64,2,'#d4dbe073')
       rect(u,v,3,64,'#101a27')
       rect(u+3,v,1,64,'#98bacb')
       if(id===3)rect(u+31,v,2,64,'#b3b4b6')
       if(id===2 || id===1&&i%2===0)shade(u,v,7,64,'#788790','#4c5a68')
     }
   }else if(id<8){
     rect(0,0,512,512,'#f1ebd9')
     for(let j=0;j<32;j++)for(let i=-1;i<6;i++){
       const u=i*96+48*(j%2),v=j*16
       rect(u,v,95,15,'rgba(134,124,106,'+rand()*.15+')')
       rect(u,v,96,1,'#88796949')
       rect(u,v,1,16,'#88796938')
     }
     for(let i=0;i<4;i++)for(let j=0;j<4;j++){
       const u=i*128,v=j*128
       shade(u,v,128,31,'#1a191683','#82797200')
       rect(u+25,v+19,82,99,'#423d365c')
       rect(u+22,v+16,80,98,'#fffae9')
       rect(u+28,v+20,69,92,'#8c8278')
       const l=rand()<.17
       shade(u+30,v+22,66,87,l?'#8c6450':'#16202d',l?'#f1bd82':'#495862')
       const w=5+rand()*13
       rect(u+30,v+22,w,84,'#fbf4e54b');rect(u+96-w,v+22,w,84,'#fbf4e542')
       for(const x of [32,61,90])rect(u+x,v+21,3.5,88,'#e3d6be')
       for(const y of [21,46,84,107])rect(u+30,v+y,65,3.5,'#e6dcc6')
       shade(u+30,v+22,66,19,'#0e111bc9','#18151c00')
       rect(u+18,v+111,90,5,'#fff6db');rect(u+16,v+116,99,3,'#a19688')
       rect(u+15,v+11,95,5,'#d3cbb9');rect(u+12,v+7,98,5,'#fff8ec')
       if(id===5||id===6&&rand()<.65){
         for(const x of [4,100]){
           rect(u+x,v+21,21,89,id===5?'#5a6e6c':'#535963')
           for(let a=1;a<88;a+=4)rect(u+x+2,v+21+a,17,1,'#25282c93')
         }
       }
       if(id===7){
         for(let a=13;a<118;a+=5)rect(u+a,v+85,2,27,'#28282a')
         rect(u+12,v+85,107,4,'#282528')
       }
     }
   }else if(id<12){
     const tint=['#702325','#154840','#192a42','#533222'][id-8]
     for(let j=0;j<2;j++){
       const v=j*256
       rect(0,v,512,256,tint)
       for(let i=0;i<5;i++){
         const u=i*100
         shade(u+11,v+68,91,177,'#1e2e37','#9c7f5f')
         for(let k=0;k<8;k++){
           rect(u+13+rand()*63,v+151+rand()*35,9+rand()*22,43,rand()<.5?'#2517197d':'#ffbd754a')
         }
         rect(u+15,v+99,85,4,'#ced6dd7b');rect(u+63,v+66,3,174,'#dbd9d743')
         rect(u+19,v+76,64,4,'#ffd89c')
         rect(u+24,v+79,29,152,'#9bc2dc1e')
       }
       rect(10,v+59,492,2,'#eda65e');rect(10,v+10,492,2,'#ecbd79')
       ctx.textAlign='center';ctx.font='bold 36px Georgia'
       ctx.fillStyle='#ffe6bd';ctx.fillText(brands[(id-8)*2+j],256,v+46)
     }
   }else if(id===12){
     rect(0,0,512,512,'#a8afb6')
     for(let i=0;i<16;i++){
       shade(0,i*32,512,31,'#97a1a8','#afb5bb')
       rect(0,i*32,512,2,'#828992')
       for(let j=0;j<9;j++)rect(j*63+i%2*31,32*i,1.6,32,'#777f8b')
     }
   }else if(id===13){
     rect(0,0,512,512,'#d7d8d8')
     for(let i=0;i<16;i++){
       rect(0,i*32,512,1,'#929491');rect(32*i,0,1,512,'#8d8c86')
     }
   }else if(id===14){
     rect(0,0,512,512,'#f1f1ef')
     for(let i=0;i<24;i++)rect(i*22,0,11,512,'#ebd7b3')
   }else rect(0,0,512,512,'#fdfdfd')
   ctx.restore()
 }
 const im=ctx.getImageData(0,0,2048,2048)
 for(let k=0;k<im.data.length;k+=4){
   const noise=(rand()-.5)*21
   im.data[k]+=noise;im.data[k+1]+=noise;im.data[k+2]+=noise
 }
 ctx.putImageData(im,0,0)
 const tex=new T.CanvasTexture(c)
 tex.flipY=false;tex.anisotropy=8
 return tex
}

const vert=`
attribute vec3 tint;attribute float kind;
varying vec3 P,N,paint;
varying vec2 st;
flat varying float bay;
void main(){
 P=position;N=normal;paint=tint;bay=kind;st=uv;
 gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
}
`
const frag=`
uniform sampler2D facade,skyImage,depthAtlas;
varying vec3 P,N,paint;
varying vec2 st;
flat varying float bay;
uniform vec3 sun;uniform float gold,night;
vec2 mapUV(vec2 xz){return (xz+vec2(512.,-4900.))/vec2(1536.,1024.);}
float hash(vec2 p){
 return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));
}
vec3 sampleBay(vec2 uv,float id){
 vec2 atlas=(vec2(mod(id,4.),floor(id*.25))+mix(vec2(.003),vec2(.997),fract(uv)))*.25;
 return textureGrad(facade,atlas,dFdx(uv)*.25,dFdy(uv)*.25).rgb;
}
void main(){
 vec3 n=normalize(N),view=normalize(cameraPosition-P);
 vec3 base=paint,albedo=sampleBay(st,bay);
 float rel=P.y-198.;
 vec2 p=vec2(P.x,-P.z);
 vec2 key=p+vec2(-sun.x,sun.z)*(rel/sun.y);
 float cover=texture2D(depthAtlas,mapUV(key)).r*330.;
 float lit=1.-smoothstep(1.4,4.5,cover-rel);
 float dif=max(0.,dot(n,sun));
 float level=smoothstep(0.,43.,rel);
 vec3 indirect=vec3(.34,.44,.58)*(.72+.32*level+.19*n.y);
 vec3 energy=indirect*mix(vec3(1.),vec3(.53,.55,.75),gold)+mix(vec3(1.45,1.13,.75),vec3(2.7,1.04,.32),gold)*lit*dif;
 energy=mix(energy,vec3(.032,.068,.162)*(.65+.38*level+.23*n.y),night);
 float dist=distance(P,cameraPosition);
 vec3 colour=paint*albedo*albedo*energy;
 if(bay<3.5){
   vec2 cell=fract(st*8.);
   vec2 win=floor(vec2(P.x+P.z+.02,rel)/vec2(2.544,3.93));
   float v=hash(win+n.xz*543.);
   // Dark edge seals, an interior wall set back from the pane, and
   // floor-dependent blinds moving in parallax across near curtain walls.
   vec2 parallax=vec2(dot(view,vec3(n.z,0.,-n.x)),view.y)/max(.28,abs(dot(n,view)));
   vec2 office=fract(cell-.135*parallax);
   float recess=smoothstep(.015,.089,min(office.x,1.-office.x))*smoothstep(.03,.21,office.y);
   float blind=mix(.53,1.,step(.46*hash(win+.32),cell.y));
   float nearGlass=1.-smoothstep(19.,85.,dist);
   vec3 refl=reflect(-view,normalize(n+.009*vec3(v-.5,cell.x-.5,.37-v)));
   vec2 ep=vec2(atan(refl.z,refl.x)*.159155+.5,asin(clamp(refl.y,-1.,1.))*.31831+.5);
   vec3 env=min(texture2D(skyImage,ep).rgb,vec3(2.5))*.51+vec3(.12,.2,.31);
   // Height-field reflections of the buildings across the street.
   float blocked=0.,at=120.;
   vec3 other=vec3(.25);
   for(int i=0;i<9;i++){
     float t=4.+float(i*i)*2.18;
     vec3 q=P+t*refl;
     float roof=texture2D(depthAtlas,mapUV(vec2(q.x,-q.z))).g*330.;
     if(roof>q.y-198.-.16&&blocked==0.){
       vec2 obs=vec2((q.x+q.z)*.031, q.y*.031);
       vec2 uv=vec2(fract(obs.x),fract(obs.y));
       other=textureLod(facade,uv*.25+vec2(.25,.0),1.7).rgb;
       other*=vec3(.36,.37,.43)*(.54+.66*smoothstep(0.,144.,q.y-198.));
       blocked=1.;at=t;
     }
   }
   vec3 reflected=mix(env,other,blocked*.91);
   reflected+=vec3(3.4,2.8,2.)*pow(max(0.,dot(refl,sun)),248.)*lit;
   reflected=mix(reflected,reflected*vec3(1.1,.66,.54)
    +(.95-.75*blocked)*vec3(1.,.34,.094)*(.62*pow(1.-abs(refl.y),5.)+4.6*pow(max(0.,dot(refl,sun)),80.)),gold);
   reflected=mix(reflected,reflected*vec3(.132,.18,.29),night);
   float fr=.21+.45*pow(1.-abs(dot(n,view)),3.);
   float glass=smoothstep(.075,.114,cell.x)*smoothstep(.07,.13,cell.y)*(1.-smoothstep(.76,.82,cell.y));
   colour+=reflected*paint*(.4+.48*level)*fr*glass*(.87+.22*v);
   colour+=vec3(1.,.64,.31)*.24*glass*smoothstep(.17,.44,albedo.r-albedo.b);
   // lit offices, partial roller blinds, mechanical bands and spandrels
   float b=hash(floor(win*vec2(.168,1.))+.315);
   float lights=step(.56,v*.33+.67*b)*(.18+night*.95+gold*.58);
   float lamps=smoothstep(.008,.04,cell.y)*(1.-smoothstep(.048,.163,cell.y))*(1.-smoothstep(.16,.37,abs(cell.x-.5)));
   vec3 kelvin=mix(vec3(.36,.69,1.),vec3(1.,.54,.237),smoothstep(.16,.68,b));
   colour+=kelvin*lights*(.40+v)*glass*(albedo.r*1.67+lamps*1.6)*mix(1.,blind*(.34+.82*recess),nearGlass);
   colour+=night*glass*blocked*vec3(.073,.17,.294)*hash(floor(vec2(P.x+P.z+refl.x*24.,rel+refl.y*15.)*.5));
   colour+=vec3(1.,.69,.39)*pow(max(0.,dot(refl,sun)),44.)*.59*gold*lit*glass;
   float neon=1.-smoothstep(.02,.145,min(abs(mod(rel,31.)-1.7),abs(mod(P.x+P.z,24.)-.11)));
   colour+=neon*night*mix(vec3(.068,.54,.97),vec3(1.1,.22,.067),step(0.,sin(dot(P,n)*.36)))*.57;
 }else if(bay<7.5){
   float window=1.-smoothstep(.22,.51,albedo.r);
   colour+=vec3(.026,.047,.064)*window*(.72+level);
   colour+=vec3(1.0,.54,.215)*(gold*.36+night*.98)*smoothstep(.05,.37,albedo.r-albedo.b);
 }else if(bay<11.5){
   colour+=vec3(1.,.74,.46)*pow(albedo.r,3.)*(.47+.48*gold+1.41*night);
 }
 float haze=1.-exp(-dist*(.00047+.00048*gold+.00172*night));
 vec3 sky=vec3(.52,.645,.79)+vec3(1.,.56,.29)*pow(max(0.,dot(-view,sun)),8.)*.37;
 sky=mix(sky,vec3(.84,.356,.156)+.6*vec3(1.,.45,.13)*pow(max(0.,dot(-view,sun)),8.),gold);
 sky=mix(sky,vec3(.036,.063,.132),night);
 gl_FragColor=vec4(mix(colour,sky,haze),1.);
}
`

export function cityMaterial(scene,plots,city,weather){
 const gold=+(weather==='dusk'),night=+(weather==='rain'||weather==='night')
 const sun=new T.Vector3(gold?-.48:-1,gold?.25:.91,gold?-.86:-.49).normalize()
 const offset=sun.z/sun.x,rise=-sun.y/sun.x
 // A parallel solar projection and a vertical height field in two channels.
 const data=new Uint8Array(1536*1024*2)
 for(const {x0,x1,s0,s1,h} of plots){
   const limit=h/rise
   for(let k=Math.max(4900,Math.floor(s0-offset*limit));k<=s1;k++){
     const floor=Math.max(0,(s0-k)/offset)
     const cap=Math.min(limit,(s1-k)/offset)
     for(let x=Math.floor(x0+floor);x<=Math.min(1023,x1+cap);x++){
       const j=((k-4900)*1536+x+512)*2
       const top=Math.min(cap,x-x0)*rise
       if(top>0)data[j]=Math.max(data[j],Math.round(top*255/330))
       if(k>=s0&&x>=x0&&x<=x1)data[j+1]=Math.round(h*255/330)
     }
   }
 }
 const field=new T.DataTexture(data,1536,1024,T.RGFormat);field.needsUpdate=true
 field.magFilter=field.minFilter=T.LinearFilter
 const facade=streetscape(city)
 return new T.ShaderMaterial({side:T.DoubleSide,uniforms:{gold:{value:gold},night:{value:night},sun:{value:sun},facade:{value:facade},skyImage:{value:scene.environment||facade},depthAtlas:{value:field}},vertexShader:vert,fragmentShader:frag})
}
