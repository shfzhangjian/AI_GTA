import * as T from 'three'

// The centre of the avenue is local x = 0, ground = 0, depth is positive
// along the course. Façade coordinates are measured in bays and storeys.
const {PI,sin,cos,sqrt,hypot,abs,pow,min,max,round,sign}=Math
const tau=PI*2,sides=[-1,1],ivory=0xd8d4c6,nickel=0xadbcc4,chrome=0x8597a4,frame=0x374c61,brass=0xe7af56
const cyan=0x3edcfa,orange=0xffac48,rose=0xff193f,snow=0xccefff
const mix=(a,b,u)=>a+(b-a)*u
const point=(a,b,u)=>a.map((v,i)=>mix(v,b[i],u))
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>{const q=1/(hypot(...a)||1);return a.map(x=>x*q)}
const diff=(a,b)=>a.map((x,i)=>x-b[i])
const move=(a,b,m)=>a.map((x,i)=>x+m*b[i])
const vert=`
attribute vec3 base;
attribute float treatment;
varying vec3 tint, P, N;
varying vec2 st;
flat varying float kind;
void main(){
 P=(modelMatrix*vec4(position,1.)).xyz;
 tint=base;st=uv;N=mat3(modelMatrix)*normal;kind=treatment;
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`
const frag=`
varying vec3 tint, P, N;
varying vec2 st;
flat varying float kind;
uniform float dusk,night,clock;
uniform sampler2D panorama;
float hash(vec2 p){
 vec3 a=fract(vec3(p.xyx)*vec3(.1371,.119,.0997));
 a+=dot(a,a.yzx+23.44);
 return fract((a.x+a.y)*a.z);
}
float line(float x,float w){
 float blur=max(fwidth(x)*.62,.001);
 return 1.-smoothstep(w-blur,w+blur,abs(fract(x+.5)-.5));
}
void main(){
 vec3 n=normalize(N),V=normalize(cameraPosition-P);
 if(dot(n,V)<0.)n=-n;
 float h=P.y-198.;
 vec3 sun=normalize(mix(vec3(-1.,.91,-.49),vec3(-.48,.25,-.86),dusk));
 float bright=max(dot(n,sun),0.);
 vec3 indirect=mix(vec3(.29,.4,.55),vec3(.19,.25,.37),dusk);
 indirect=mix(indirect,vec3(.044,.091,.164),night);
 vec3 solar=mix(vec3(1.33,1.02,.76), vec3(2.,.85,.25),dusk);
 solar=mix(solar,vec3(.054,.084,.16),night);
 vec3 light=indirect*(1.+.22*n.y)+solar*bright;
 float level=smoothstep(1.,48.,h);
 vec3 R=reflect(-V,n);
 float rim=pow(1.-max(0.,dot(n,V)),3.);
 float glint=pow(max(dot(R,sun),0.),156.);
 float emit=.023+dusk*.43+night*1.24;
 float d=distance(cameraPosition,P);
 vec3 c=tint*light;
 if(kind>.5&&kind<4.5){
   vec2 cell=fract(st),bay=floor(st);
   float pane=hash(bay),room=hash(floor(bay*vec2(.33,1.)));
   R=normalize(R+.013*(pane-.5)*vec3(1.,1.5,.7));
   vec2 envUV=vec2(atan(R.z,R.x)*.159155+.5,asin(clamp(R.y,-1.,1.))*.31831+.5);
   vec3 env=texture2D(panorama,envUV).rgb;
   float low=exp(-abs(R.y)*6.);
   env=min(env*.55,vec3(1.6))+vec3(.13,.19,.23);
   env=mix(env,env*vec3(.49,.4,.56)+vec3(1.29,.44,.105)*low,dusk);
   env=mix(env,vec3(.04,.12,.25)*(.62+.54*low),night);
   float axis=atan(R.z,R.x)*10.;
   float tower=hash(vec2(floor(axis),6.));
   float cover=step(R.y+.0028*h, .012+tower*.29);
   env*=1.-.65*cover;
   env+=vec3(.03,.08,.15)*step(.835,hash(floor(vec2(axis*14.,R.y*110.))))*cover*night;
   float mullion=max(line(st.x,.044),line(st.y,.037));
   float spandrel=line(st.y+.12,.099);
   float interior=.85+.2*room+.22*pane;
   vec3 glass=env*(.37+rim*.43)*mix(vec3(1.),tint,.57)+.28*c;
   glass*=interior*(1.-.45*spandrel);
   glass+=solar*glint*(2.7+.9*pane);
   vec3 offices=mix(vec3(.29,.63,1.),vec3(1.,.69,.38),smoothstep(.19,.59,hash(bay.yy+8.9)));
   float windowLit=smoothstep(.53,.69,room*.86+.14*pane)*(1.-spandrel);
   glass+=offices*windowLit*emit*(.14+pane*.21)*(.9+.26*sin(cell.y*6.28));
   vec3 trim=(light*.53+.1*env)*mix(tint,vec3(.57,.61,.66),.39);
   c=mix(glass,trim,mullion*.75);
   if(kind>1.5&&kind<2.5){
    float flood=line(st.x*.25,.044);
    c+=vec3(.11,.49,1.)*flood*(.23+.46*smoothstep(410.,525.,h))*emit;
   }
   if(kind>2.5&&kind<3.5){
    float red=sin(h*.057+clock*.3)*.5+.5;
    c+=mix(vec3(.065,.48,.98),vec3(.9,.11,.46),red)*emit*(.22+.32*line(st.x*.5,.05));
   }
   if(kind>3.5){
    float led=smoothstep(.3,1.,.52+.5*sin(h*.044+st.x*.052-clock*.62));
    c+=mix(vec3(.31,.19,.84),vec3(.14,.67,1.),led)*emit*(.22+.23*line(st.x*.5,.047));
   }
 }else if(kind>4.5&&kind<5.5){
   c+=emit*tint*1.91;
 }else if(kind>5.5&&kind<6.5){
   float pane=hash(floor(st));
   float panel=max(line(st.x,.034),line(st.y,.055));
   vec3 rose=mix(vec3(.44,.024,.062),vec3(.93,.103,.21),pane);
   float fl=pow(max(0.,dot(R,sun)),48.);
   c=rose*(light*.82+.21+emit*(.39+.26*sin(h*.17+clock*.68)));
   c+=vec3(.24,.23,.31)*rim+solar*(fl*1.6+.074);
   c=mix(c,vec3(.22,.084,.1)*(light+.5),panel*.66);
 }else if(kind>6.5&&kind<7.5){
   vec2 p=vec2(P.x+P.z,h);
   float mortar=max(line(p.y*1.86,.031),line(p.x*.71+mod(floor(p.y*1.86),2.)*.5,.024));
   c*=.95-.31*mortar+.085*hash(floor(p*vec2(.71,1.86)));
 }else if(kind>7.5&&kind<8.5){
   c+=tint*(.55+emit)*(.72+.34*cos(st.x*6.283));
 }else if(kind>8.5&&kind<9.5){
    float accent=pow(max(dot(n,normalize(vec3(.25,-.59,.81))),0.),2.);
    float uplift=.36+.71*accent+.25*pow(sin(h*.74),2.);
    c+=tint*(dusk*.34+night*.67)*vec3(1.,.61,.26)*uplift;
    c+=vec3(1.,.52,.18)*emit*pow(max(0.,dot(R,normalize(vec3(.18,-.39,.9)))),32.)*.38;
 }else{
   c+=tint*(glint*.63+rim*.04);
 }
 c*=.58+.42*smoothstep(.29,4.5,h);
 float fog=1.-exp(-d*mix(.00046,.00084,night));
 vec3 sky=mix(vec3(.56,.68,.81),vec3(.9,.48,.32),dusk);
 sky=mix(sky,vec3(.027,.052,.111),night);
 gl_FragColor=vec4(mix(c,sky,fog),1.);
}`
function geometry(root,name,mat){
 const xyz=[],indices=[],uv=[],norm=[],colour=[],mode=[]
 const color=new T.Color()
 function quad(a,b,c,d,col,m=0,U=1,V=1,u=0,v=0,normals=null){
  const n=xyz.length/3
  const normal=normals?null:unit(cross(diff(b,a),diff(d,a)))
  color.setHex(col)
  let i=0
  for(const p of [a,b,c,d]){
    const N=normal||normals[i++]
    xyz.push(p[0],p[1],-p[2]);norm.push(N[0],N[1],-N[2]);colour.push(color.r,color.g,color.b);mode.push(m)
  }
  uv.push(u,v,u+U,v,u+U,v+V,u,v+V)
  indices.push(n,n+1,n+2,n,n+2,n+3)
 }
 function prism(B,H,C,m=0,U=1,V=1){
  for(let i=0;i<B.length;i++){
   let j=(i+1)%B.length
   quad(B[i],B[j],H[j],H[i],C,m,U,V)
  }
  if(B.length===4){
   quad(...B,C)
   quad(...H,C)
  }
 }
 function rect(x,y,z,w,d){
  return [[x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2]]
 }
 function box(x,y,z,w,h,d,c,m=0){
  const B=rect(x,y-h/2,z,w,d),H=rect(x,y+h/2,z,w,d)
  prism(B,H,c,m,round(w/2.3),h/4.1)
 }
 function bar(a,b,w,c,m=0,d=w){
  const f=unit(diff(b,a)),u=unit(cross(f,abs(f[2])<.94?[0,0,1]:[0,1,0])),v=cross(f,u)
  const ring=p=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>move(move(p,u,i*w*.5),v,j*d*.5))
  prism(ring(a),ring(b),c,m)
 }
 function pipe(a,b,r,c,m=0,k=12,r1=r){
  const f=unit(diff(b,a)),u=unit(cross(f,abs(f[0])<.94?[1,0,0]:[0,1,0])),v=cross(f,u)
  const vec=t=>u.map((x,i)=>x*sin(t)+v[i]*cos(t))
  for(let j=0;j<k;j++){
    const e=vec(tau*j/k),g=vec(tau*(j+1)/k)
    quad(move(a,e,r),move(a,g,r),move(b,g,r1),move(b,e,r1),c,m,1,hypot(...diff(b,a))/4,j,0,[e,g,g,e])
  }
 }
 function ball(x,y,z,r,h,col,m,k=28,l=18){
   const dir=(i,j)=>{
    const a=tau*i/k,b=PI*(j/l-.5)
    return [cos(a)*cos(b),sin(b),sin(a)*cos(b)]
   }
   for(let j=0;j<l;j++)for(let i=0;i<k;i++){
    const N=[dir(i,j),dir(i+1,j),dir(i+1,j+1),dir(i,j+1)]
    quad(...N.map(([a,b,c])=>[x+r*a,y+h*b,z+r*c]),col,m,2,1,i*2,j,N)
   }
 }
 function cylinder(x,y,z,r,h,c,m=0,n=32,r1=r){
  pipe([x,y-h/2,z],[x,y+h/2,z],r,c,m,n,r1)
  for(const s of sides){
   let radius=s===1?r1:r
   for(let i=0;i<n/2;i++){
    const at=j=>[x+radius*cos(tau*j/n),y+s*h/2,z+radius*sin(tau*j/n)]
    quad(at(2*i),at(2*i+1),at(2*i+2),[x,y+s*h/2,z],c,m)
   }
  }
 }
 function finish(){
  const g=new T.BufferGeometry()
  for(const [name,size,values] of [['position',3,xyz],['normal',3,norm],['base',3,colour],['uv',2,uv],['treatment',1,mode]])g.setAttribute(name,new T.Float32BufferAttribute(values,size))
  g.setIndex(indices)
  const model=new T.Mesh(g,mat)
  model.name=name
  root.add(model)
 }
 return {quad,box,prism,bar,pipe,ball,cylinder,rect,finish}
}

// A skewed, closed loop with diagonals of varying density. Each main member
// follows the same section as the glazing, including both oblique soffits.
function broadcast(G){
 const {box,bar,quad}=G
 const tint=0x628795,rib=0x243545
 function surface(a,b,c,d,count=4,over=false){
   const span=hypot(...diff(a,b)),height=hypot(...diff(a,d))
   const dir=unit(cross(diff(b,a),diff(d,a)))
   const grid=(u,v)=>point(point(a,b,u),point(d,c,u),v)
   quad(a,b,c,d,tint,1,round(span/1.98),round(height/4.05))
   let rows=max(2,round(height/14))
   for(const side of [-1,1])for(let i=-rows;i<=count;i++){
    const low=max(0,-i),high=min(rows,count-i)
    if(low>=high)continue
    const P=j=>grid(side<0?1-(i+j)/count:(i+j)/count,j/rows)
    bar(P(low),P(high),.68,rib)
    for(let j=low;j<high;j++){
     if((j>=rows*.25&&j<=rows*.77)&&!over)continue
     const p0=P(j),p1=P(j+1)
     if(j+i>=count-1)continue
     const a0=point(p0,grid(side<0?1-(i+j+1)/count:(i+j+1)/count,j/rows),.5)
     const a1=point(p1,grid(side<0?1-(i+j+2)/count:(i+j+2)/count,(j+1)/rows),.5)
     if(j+i+2<=count)bar(a0,a1,.37,0x415466)
    }
    if(i%3===0&&side===1)bar(move(P(low),dir,-.35),move(P(high),dir,-.35),.112,0xe4b372,5)
   }
   for(const [A,B] of [[a,d],[b,c],[c,d]])bar(A,B,.88,0x5d7380)
 }
 function tower(rings){
   for(let j=0;j<rings.length-1;j++)for(let i=0;i<4;i++){
    let low=rings[j],high=rings[j+1],k=(i+1)%4
    surface(low[i],low[k],high[k],high[i],3)
   }
   quad(...rings.at(-1),0x586976)
 }
 const topL=[[41,232,5606],[86,228,5602],[92,219,5655],[47,224,5659]]
 const topR=[[119,218,5624],[166,212,5627],[163,202,5677],[116,208,5674]]
 const lowerL=[[24,.13,5624],[68,.13,5620],[74,.13,5675],[30,.13,5679]]
 const lowerR=[[135,.13,5640],[182,.13,5643],[179,.13,5693],[132,.13,5690]]
 tower([lowerL,topL]);tower([lowerR,topR])
 const capL=[[41,232,5606],[86,228,5602],[86,232,5553],[41,236,5557]]
 const capR=[[119,218,5624],[166,212,5627],[168,223,5558],[120,227,5556]]
 const arm=q=>q.map(([x,y,z])=>[x,y-42,z])
 const slab=(H,B,omit=[])=>{
  for(let i=0;i<4;i++)if(!omit.includes(i)){
    const j=(i+1)%4
    surface(B[i],B[j],H[j],H[i],round(hypot(...diff(H[i],H[j]))/15),true)
    bar(H[i],H[j],.56,0xffaa5f,5)
    bar(B[i],B[j],.42,0xffd592,5)
  }
  quad(...H,0x646f77)
  quad(...B,0x405768,1,21,12)
  for(let j=1;j<12;j++)bar(point(B[0],B[1],j/12),point(B[3],B[2],j/12),.28,rib)
 }
 const topM=[capL[1],point(capR[0],capR[3],.27),capR[3],capL[2]]
 slab(capL,arm(capL),[0,1]);slab(capR,arm(capR),[0,3]);slab(topM,arm(topM),[1,3])
 for(const H of [topL,topR,capL,capR]){
   for(let k=0;k<5;k++){
    const p=point(point(H[0],H[3],.15),point(H[1],H[2],.15),.16+.142*k)
    box(p[0],p[1]+.84,p[2],3,2.8,8,0x707f87)
   }
 }
 box(99,9.34,5667,129,18.6,42,0x4c6578,1)
 box(99,19.03,5667,131,.74,43,chrome)
 for(let i=0;i<5;i++)box(100,19.65,5650+i*7,66,.64,3.85,0x4c606d)
 for(const [n,x,z] of [[1,48,5650],[2,155,5661]]){
  box(x,1.1,z,50,2.12,63,chrome,7)
  box(x,2.4,z,49,.57,61,nickel)
  box(x,5.2,z-28,50,.71,8,frame)
  box(x,5.2,z-32.1,50,.39,.16,0xffe5ac,5)
 }
}
// CITIC Tower. The corner radius flares with the narrow-waisted section.
function citic(G){
 const {quad,bar,box}=G
 const x=-71,s=5623
 function width(y){
  const waist=y<313?313:215
  return 27+(y<313?12:7.5)*pow(abs(y-313)/waist,2.04)
 }
 function ring(y,j,k=1){
   const side=Math.floor(j/10),u=j%10,r=width(y)*k
   const a=side*PI/2,t=(u/9)*PI/2
   const X=r*(.734+.266*cos(t)),Z=r*(.734+.266*sin(t))
   return [x+X*cos(a)-Z*sin(a),y,s+X*sin(a)+Z*cos(a)]
 }
 for(let i=0;i<32;i++){
  let Y=i*16.5,H=(i+1)*16.5
  for(let j=0;j<40;j++){
    let broad=j%10===9
    const a=ring(Y,j),b=ring(Y,j+1),d=ring(H,j),c=ring(H,j+1)
    quad(a,b,c,d,0x8399a6,2,broad?28:1,3.5,0,i*3.5)
    if(j%10===0||j%10===9){
     bar(a,d,.81,ivory)
     bar(ring(Y,j,1.016),ring(H,j,1.016),.28,0xffecbd,5)
    }
    if(broad)for(let k=1;k<9;k++){
      bar(point(a,b,k/9),point(d,c,k/9),.39,0xb6c4c8)
    }
    if((i+1)%4===0)bar(d,c,.72,i===31?snow:frame,i===31?5:0)
    if(i===31){
      quad(d,c,ring(521,j+1,.75),ring(521,j,.75),0xb4cae2,5)
      quad(ring(521,j,.75),ring(521,j+1,.75),[x,521,s],[x,521,s],0x354253)
    }
    if(i===0&&broad){
     for(let k=0;k<7;k++){
      let l=point(a,b,k/7),r=point(a,b,(k+1)/7)
      bar(l,point(d,c,(k+.5)/7),.86,ivory)
      bar(r,point(d,c,(k+.5)/7),.86,ivory)
     }
    }
  }
 }
 box(x,1,s,85,1.78,85,nickel,7)
 box(x,1.99,s,84,.31,84,ivory)
}


// Five bays, six columns. The beam and main opening are deliberately raised
// for the wingsuit course. Curved roofs use the same profile for each rib.
function pailou(G,root,weather){
 const {box,bar,cylinder,pipe,quad,ball}=G
 const red=0xa62016,trim=0x237071,teal=0x117266,blue=0x103767,glaze=0x23505a
 const s=5840
 const gold=0xfcd06a
 function roof(x,h,w,d,m){
  const offset=(u,v,f)=>[x+u*w*(.69+.31*v),h+2.34*(1-v)**1.72+2.08*abs(u)**5*(.32+.68*v)+.18*(m?1:0),s+f*d*v]
  for(const f of sides){
    const segments=round(w*3.33)
    for(let i=0;i<segments;i++){
      const a=i/segments*2-1,b=(i+1)/segments*2-1
      for(let j=0;j<5;j++){
        const p=offset(a,j/5,f),q=offset(b,j/5,f),r=offset(b,(j+1)/5,f),t=offset(a,(j+1)/5,f)
        quad(p,q,r,t,glaze,9)
        bar(p,t,.119,0x398079,9)
        if(i===0||i===segments-1)bar(i?p:q,i?t:r,.23,brass,9)
        if(j===4){
         bar(t,r,.287,trim,9)
         bar(t.map((v,k)=>k===1?v-.22:v),r.map((v,k)=>k===1?v-.22:v),.149,brass,5)
        }
      }
    }
    for(const e of sides){
      const p=offset(e,1,f)
      bar(p,[p[0]+e*.48,p[1]+.6,p[2]+f*.37],.22,brass,9)
      for(let i=0;i<5;i++){
       const a=offset(e,.2+.154*i,f)
       ball(a[0],a[1]+.29,a[2],.14,.28,gold,9,8,5)
      }
    }
  }
  box(x,h+2.73,s,1.46*w,.57,.43,red,9)
  box(x,h+3.04,s,1.48*w,.093,.48,gold,5)
  for(const a of sides){
    const u=x+a*w*.732
    ball(u,h+3.16,s,.34,.63,brass,9,12,7)
    bar([u,h+3.24,s],[u-.41*a,h+3.67,s],.26,gold,9)
  }
 }
 function lantern(x,h,z,r){
   pipe([x,h+.7*r,z],[x,h+2.05*r,z],.042,brass,9,6)
   ball(x,h,z,r,r*.94,0xe92709,8,16,10)
   for(const d of sides)cylinder(x,h+d*r*.92,z,.45*r,.23*r,gold,9,12)
   cylinder(x,h-r*1.47,z,.11*r,.91*r,0xfa9b30,8,8,.061*r)
 }
 function beam(x,h,w,index){
   const W=w/2
   for(const [y,H,d,c,m] of [[0,.44,1.4,red,9],[.38,.24,1.52,brass,9],[.96,.87,1.47,blue,9],[1.57,.32,1.48,teal,9],[2.4,1.38,.78,red,9],[3.24,.42,1.52,teal,9],[3.61,.16,1.73,brass,9],[4.02,.76,1.81,blue,9],[5.23,.46,3.54,red,9]])box(x,h+y,s,w,H,d,c,m)
   for(const f of sides){
    for(let i=1;i<w;i++){
      const X=x+i-W
      for(const d of sides){
        bar([X-.34,h+1,s+f*.78],[X,h+1+.32*d,s+f*.78],.076,brass,9)
        bar([X+.34,h+1,s+f*.78],[X,h+1+.32*d,s+f*.78],.076,brass,9)
      }
      box(X,h+2.39,s+f*.52,.18,1.41,.21,teal,9)
      if(i%2)box(X,h+2.39,s+f*.58,.069,1.4,.2,brass,9)
    }
    for(let i=0;i<round(w/1.6);i++){
      const X=x-W+.87+i*1.6
      for(let k=0;k<3;k++){
       box(X,h+4.42+.27*k,s+f*(.99+.33*k),.67+.38*k,.23,.72,k%2?teal:blue,9)
       box(X,h+4.52+.27*k,s+f*(1.15+.33*k),.26,.18,.57,gold,9)
      }
    }
    for(const e of sides){
      const d=x+e*(W-1.54)
      bar([d-e*1.16,h-.14,s+f*.22],[d+e*1.65,h-2.98,s+f*.22],.54,teal,9)
      bar([d-e*.64,h-.11,s+f*.46],[d+e*1.25,h-2.02,s+f*.46],.13,gold,9)
      lantern(d-e*(index===0?2.26:1.05),h-1.65,s+f*1.36,index===0?.75:.57)
    }
   }
   roof(x,h+5.69,W+1.74,index===0?4.6:3.52,index===0)
 }
 for(const a of sides){
   for(const [x,h] of [[11.5,34.7],[23.5,29.6],[34.5,25.6]]){
     const u=x*a
     for(const [y,H,w] of [[.62,1.15,4.94],[1.39,.45,4.25],[2.46,1.84,3.48],[3.64,.5,3.91]]){
       box(u,y,s,w,H,w,ivory,7)
     }
     cylinder(u,h/2+.4,s,1.02,h-.6,red,9,16,.82)
     for(const y of [4.1,4.49,h-2.5,h-.26])cylinder(u,y,s,1.09,.27,brass,9,16)
     cylinder(u,h+.31,s,1.16,.63,teal,9,16,.19)
     ball(u,h+.91,s,.36,.52,gold,9,10,6)
     for(const f of sides)for(const e of sides){
       bar([u+.62*e,3.81,s+f*2.45],[u+.51*e,11.8,s+f*.61],.34,red,9)
       bar([u+.64*e,3.8,s+f*2.64],[u+.53*e,11.9,s+f*.79],.06,gold,9)
     }
   }
   beam(a*17.5,19.38,12,1)
   beam(a*29,15.1,11,2)
 }
 beam(0,23.32,23,0)
 box(0,25.49,s-1.2,10.78,3.47,.58,brass,9)
 box(0,25.49,s-1.55,10.42,3.15,.22,blue,9)
 if(typeof document!=='undefined'){
   const can=document.createElement('canvas');can.width=1024;can.height=256
   const p=can.getContext('2d')
   p.fillStyle='#ffdc87';p.font='bold 207px KaiTi, STKaiti, SimSun, serif'
   p.textBaseline='middle';p.textAlign='center';p.fillText('正 阳 桥',512,132)
   const texture=new T.CanvasTexture(can);texture.anisotropy=8;texture.colorSpace=T.SRGBColorSpace
   const plaque=new T.Mesh(new T.PlaneGeometry(10.1,2.85),new T.MeshBasicMaterial({map:texture,alphaTest:.35,color:new T.Color().setScalar(weather==='day'?1:1.82)}))
   plaque.name='正阳桥';plaque.position.set(0,25.49,-s+1.68);root.add(plaque)
 }
}


function pearl(G){
 const {box,bar,pipe,cylinder,ball}=G
 const x=75,s=5608
 const red=0xc72a46
 const p=(a,r,y)=>[x+r*cos(a),y,s+r*sin(a)]
 // The sphere shells, observation gallery bands and three raking footings
 // are separate geometry, giving parallax even directly beneath the tower.
 cylinder(x,2.25,s,46,4.28,nickel,7,48,43)
 cylinder(x,6.95,s,42,5.6,0x398dab,1,72,39)
 cylinder(x,9.95,s,39.3,.57,snow,5,72)
 cylinder(x,12.4,s,38.8,4.59,0x5f8292,1,72,33.5)
 cylinder(x,14.73,s,33.81,.51,chrome,0,72)
 cylinder(x,15.04,s,33.52,.24,rose,5,72)
 for(let j=0;j<3;j++){
  let a=j*tau/3-PI*.49
  const u=p(a,50,2),v=p(a,9,93)
  cylinder(u[0],2.13,u[2],6.62,4.24,chrome,7,16,5.42)
  pipe(u,v,3.72,ivory,0,20)
  pipe(p(a,53.7,2),p(a,12.7,93),.21,0xff799d,5,8)
  const w=p(a,10,16)
  cylinder(w[0],148,w[2],4.36,272,ivory,0,24)
  for(const h of [26,52,79,142,181,221,237,278]){
   cylinder(w[0],h,w[2],4.61,.87,chrome,0,20)
   cylinder(w[0],h+.46,w[2],4.66,.241,cyan,5,20)
  }
  for(const e of sides)pipe(p(a+.23*e,13.46,16),p(a+.23*e,13.46,274),.205,0xe28aff,5,8)
  for(let h of [19,79,142,181,220,236,274])bar(p(a,10,h),p(a+tau/3,10,h),3.6,chrome,0,4.29)
  ball(...p(a,28,7),4.65,4.65,red,6,18,9)
 }
 for(let j=0;j<5;j++){
   let y=146+j*18.65
   ball(x,y,s,7.1,7.33,red,6,24,12)
   cylinder(x,y,s,7.3,1.64,frame,1,24)
   cylinder(x,y+1,s,7.32,.29,cyan,5,24)
 }
 const shell=(h,r)=>{
   ball(x,h,s,r,r,red,6,54,36)
   for(const a of [-.63,-.24,.035,.21,.58]){
     const b=h+a*r,R=r*sqrt(1-a*a)
     cylinder(x,b,s,R+.53,.067*r,0x304661,1,60)
     cylinder(x,b+.047*r,s,R+.54,.019*r,a>0?snow:orange,5,60)
     cylinder(x,b-.047*r,s,R+.49,.037*r,nickel,0,60)
   }
 }
 cylinder(x,306,s,6.64,92,ivory,0,22,3.44)
 for(let h=293;h<339;h+=8.3)cylinder(x,h,s,6.3-(h-293)*.033,1,rose,5,24)
 shell(111,25);shell(266,22.5);shell(350,8.23)
 for(let i=0;i<11;i++){
  const h=357.47+i*10.28
  cylinder(x,h+5.12,s,2.88-.238*i,10.48,i%2?rose:ivory,5,14,2.66-.238*i)
  if(i<4)cylinder(x,h,s,3.4-.2*i,1.4,chrome,0,14)
 }
 ball(x,469.9,s,.58,.66,rose,5,10,6)
}
function shanghaiTower(G){
 const x=-84,z=5611
 const {box,quad,bar}=G
 const ring=(y,j)=>{
  const t=y/632,a=tau*j/60
  const r=(53-23*t)*(.994+.094*cos(3*a))
  const angle=a+.121+tau*t/3
  return [x+r*cos(angle),y,z+r*sin(angle)]
 }
 for(let i=0;i<49;i++)for(let j=0;j<60;j++){
  const Y=i*632/49,H=(i+1)*632/49
  const a=ring(Y,j),b=ring(Y,j+1),c=ring(H,j+1),d=ring(H,j)
  const strip=j%20
  quad(a,b,c,d,strip===1?0x305773:0x6799ad,4,3,3,j*3,i*3)
  if(strip===0||strip===1){
    bar(a,d,strip===0?1.24:.77,strip===0?frame:cyan,strip===0?0:5)
  }
  if(i%5===4||i===48){
    bar(d,c,i===48?1.67:.8,i===48?snow:chrome,i===48?5:0)
  }
  if(i===48)quad(c,d,[x,H-4,z],[x,H-4,z],frame)
 }
 box(x,1,z,116,1.8,117,0x71849a,7)
}
function swfc(G){
 const {box,bar,quad,rect}=G,x=154,z=5654
 const W=y=>40-16*y/492,D=y=>38-30*y/492
 for(let i=0;i<20;i++){
  const y=i*21.6,h=y+21.6
  const a=rect(x,y,z,2*W(y),2*D(y)),b=rect(x,h,z,2*W(h),2*D(h))
  for(let j=0;j<4;j++){
   let k=(j+1)%4
   quad(a[j],a[k],b[k],b[j],0x4d759b,1,j%2?15:26,5.1,0,i*5.1)
   bar(a[j],b[j],1.17,snow,5)
   if(i%3===2)bar(b[j],b[k],.91,nickel)
   if(j%2===0)for(const d of sides){
    let f=y/432
    let p=point(a[j],a[k],.5+.46*d*(1-f)**1.54)
    let q=point(b[j],b[k],.5+.46*d*max(0,1-h/432)**1.54)
    bar(p,q,.93,0xa5c7de,5)
   }
  }
 }
 for(const d of sides){
  const a=[x+W(432)*d,432,z-11.6],b=[x+18*d,432,z-11.6]
  const c=[x+13.4*d,481,z-8.65],e=[x+W(481)*d,481,z-8.65]
  const flip=v=>[v[0],v[1],2*z-v[2]]
  quad(a,b,c,e,0x6184a4,1,5,13);quad(flip(a),flip(b),flip(c),flip(e),0x6184a4,1,5,13)
  for(let [u,v] of [[a,e],[b,c]]){
   quad(u,flip(u),flip(v),v,0x6393ba,1,7,12)
   bar(u,v,1.14,cyan,5)
  }
 }
 box(x,486.5,z,49.35,11,17.8,0x6495af,1)
 for(let h of [432,480.9,491.6])box(x,h,z,50,.89,h===432?24.8:18.9,snow,5)
}
function jinMao(G){
 const {box,cylinder}=G
 const x=-165,z=5660
 let y=0
 for(const [i,h] of [67,58,49,42,36,31,26,22,19,15,12,10].entries()){
   const r=32-i*1.88
   cylinder(x,y+h/2,z,r,h,0x7896a8,1,32)
   for(const d of sides)for(const f of sides){
     const a=.71*d*r,b=.71*f*r
     box(x+a,y+h/2,z+b,r*.43,h,r*.43,0x607185,1)
     box(x+a,y+h/2,z+b+f*r*.223,.78,h,1.9,0xf6c68c,5)
     box(x+a+d*r*.23,y+h/2,z+b,1.4,h,.93,0xf6c68c,5)
   }
   y+=h
   cylinder(x,y,z,r+.6,1.68,0xffd197,5,16)
 }
 cylinder(x,y+10,z,12.7,20,0xa4acb9,1,14,2.54)
 cylinder(x,(y+440)/2,z,2.02,420-y,0xffddb8,5,10,.27)
}


function shadow(root,beijing,weather){
 if(typeof document==='undefined')return
 const c=document.createElement('canvas');c.width=1024;c.height=512
 const p=c.getContext('2d')
 p.scale(2,2);p.translate(256,-5492)
 const night=weather==='rain',dusk=weather==='dusk'
 p.fillStyle='#0c1831'
 function poly(points){
  p.beginPath();points.forEach(([x,s])=>p.lineTo(x,s));p.closePath();p.fill()
 }
 for(let [x,s,w] of beijing?[[-71,5623,40],[49,5649,21],[153,5662,26]]:[[-84,5611,54],[154,5654,33],[-165,5660,29]]){
   const a=dusk?146:243,b=dusk?-265:-122
   poly([[x-w,s-w],[x-w+a,s-w+b],[x+w+a,s-w+b],[x+w+a,s+w+b],[x+w,s+w],[x-w,s+w]])
 }
 if(!beijing){
  p.beginPath();p.arc(75,5608,44,0,tau);p.fill()
  p.beginPath();p.moveTo(75,5608);p.lineTo(dusk?210:198,dusk?5340:5548)
  p.lineWidth=25;p.strokeStyle='#0c1831';p.stroke()
  if(!dusk){p.beginPath();p.arc(198,5548,29,0,tau);p.fill()}
 }
 p.globalCompositeOperation='destination-in'
 const ramp=p.createLinearGradient(0,5540,0,5700)
 for(let [t,a] of [[0,0],[.069,1],[.906,1],[1,0]])ramp.addColorStop(t,'rgba(0,0,0,'+a+')')
 p.fillStyle=ramp;p.fillRect(-256,5492,512,256)
 const tex=new T.CanvasTexture(c);tex.anisotropy=4
 const plane=new T.Mesh(new T.PlaneGeometry(512,256),new T.MeshBasicMaterial({map:tex,transparent:true,opacity:night?.13:dusk?.34:.31,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}))
 plane.rotation.x=-PI/2;plane.position.set(0,.158,-5620);root.add(plane)
 if(beijing){
  const c2=document.createElement('canvas');c2.width=1024;c2.height=448
  const p2=c2.getContext('2d')
  p2.scale(8,8);p2.translate(64,28)
  p2.fillStyle='#0c1831'
  for(const side of sides)for(const [x,h] of [[11.5,35],[23.5,30],[34.5,26]]){
    p2.fillRect(side*x-2.6,-2.6,5.2,5.2)
    p2.beginPath();p2.moveTo(side*x-1.1,0);p2.lineTo(side*x+1.1,0)
    p2.lineTo(side*x+1+h,-.49*h);p2.lineTo(side*x-1+h,-.49*h);p2.fill()
  }
  p2.fillRect(12,-19,28,10);p2.fillRect(-16,-14,17,9);p2.fillRect(-4,-16,15,9)
  p2.fillRect(32,-16,15,9);p2.fillRect(44,-14,14,9)
  const g=new T.Mesh(new T.PlaneGeometry(128,56),new T.MeshBasicMaterial({map:new T.CanvasTexture(c2),transparent:true,opacity:night?.17:dusk?.19:.24,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}))
  g.rotation.x=-PI/2;g.position.set(0,.158,-5840);root.add(g)
 }
}
export function createChina(scene,city='beijing',weather='day'){
 const root=new T.Group(),beijing=city==='beijing'
 root.position.set(36,198,0);root.name=beijing?'北京':'上海';scene.add(root)
 const mat=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:vert,fragmentShader:frag,
  uniforms:{clock:{value:0},dusk:{value:+(weather==='dusk')},night:{value:+(weather==='rain')},panorama:{value:scene.environment||null}}})
 const make=(name,build)=>{
  const g=geometry(root,name,mat)
  build(g,root,weather);g.finish()
 }
 if(beijing){
   make('中国尊',citic);make('央视总部',broadcast);make('正阳桥牌楼',pailou)
 }else{
   make('东方明珠',pearl);make('上海中心',shanghaiTower);make('环球金融中心',swfc);make('金茂大厦',jinMao)
 }
 shadow(root,beijing,weather)
 function hit(x,y,s){
   const u=x-36,d=abs(u),h=y-198
   if(h<0||h>635||s<5537||s>5847)return null
   if(beijing&&abs(s-5840)<5.1&&d<=37.5){
     for(const [X,H] of [[11.5,35],[23.5,31],[34.5,27]])if(abs(d-X)<(h<4?2.9:1.67)&&abs(s-5840)<2.16&&h<H)return '牌楼立柱'
     const bottom=d<11.5?22.49:d<23.5?18.58:14.3
     if(h>bottom&&h<bottom+10.77)return '飞檐'
   }
   if(d<20.75||s>5700)return null
   if(beijing){
    const r=28+(h<313?12:7.5)*((h-313)/(h<313?313:215))**2
    if(h<529&&max(abs(u+71),abs(s-5623))<r)return '中国尊'
    if(h<237&&u>23&&u<183&&s>5551&&s<5695){
      if(h>171&&s<5660&&u>40&&u<169)return '央视悬挑钢架'
      if(h<20&&s>5645&&u>33&&u<163)return '央视总部'
      if((abs(u-48-h*.077)<25&&abs(s-5650+.08*h)<29)||(abs(u-157+h*.07)<26&&abs(s-5664+.07*h)<30))return '央视总部'
    }
   }else{
    const pd=hypot(u-75,s-5608)
    if((h<15&&pd<47)||(h<289&&pd<15.1)||(h<353&&pd<7.56)||(h<471&&pd<3.2)||hypot(pd,h-111)<26||hypot(pd,h-266)<23.6||hypot(pd,h-350)<9.2)return '东方明珠'
    if(h<95)for(let j=0;j<3;j++){
     const a=j*tau/3-PI*.49,r=50-41*(h-2)/91
     if(hypot(u-75-r*cos(a),s-5608-r*sin(a))<4.47)return '明珠塔斜撑'
    }
    if(h<633&&hypot(u+84,s-5611)<(54-23*h/632)*1.063)return '上海中心'
    if(h<493&&abs(u-154)<41-16*h/492&&abs(s-5654)<39-30*h/492)return '环球金融中心'
    if(h<422&&max(abs(u+165),abs(s-5660))<34-.038*h)return '金茂大厦'
   }
   return null
 }
 hit.update=(s,t=0)=>{root.visible=s>2890&&s<7100;mat.uniforms.clock.value=t}
 hit.root=root;hit.update(0)
 return hit
}
