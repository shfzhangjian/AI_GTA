import * as T from "three";

// 1 unit = 1 m. All the scenery shares the same 16 m court and shoreline.
// A local PRNG keeps the cliffs, palm silhouettes and sand identical on replay.
const PI=Math.PI, TAU=2*PI, {sin,cos}=Math;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const up=V(0,1,0);
function seed(n) {
  return ()=>((n=Math.imul(n,1664525)+1013904223|0)>>>0)/4294967296;
}
const cache=new Map();
function geo(key,fn){
  if(!cache.has(key))cache.set(key,fn());
  return cache.get(key);
}
const cube=()=>geo("box",()=>new T.BoxGeometry());
const oval=()=>geo("oval",()=>new T.SphereGeometry(1,12,8));
const rock=()=>geo("rock",()=>new T.DodecahedronGeometry(1));
const pole=(n,top)=>geo("tube:"+n+":"+top,()=>new T.CylinderGeometry(top,1,1,n,1,n<=9));
const qEuler=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,"YXZ"));
const mat=(x,y,z,sx,sy,sz,q)=>new T.Matrix4().compose(V(x,y,z),q,V(sx,sy,sz));

// Bake each spatial cluster down to one indexed mesh with per-vertex paint.
class Batch {
  constructor(){
    this.xyz=[]; this.rgb=[]; this.n=[]; this.i=[];
    this.frame=new T.Matrix4();
  }
  at(x,y,z,yaw,s,fn){
    const prev=this.frame;
    this.frame=prev.clone().multiply(mat(x,y,z,s,s,s,qEuler(0,yaw,0)));
    fn(this);
    this.frame=prev;
  }
  shape(g,c,m){
    const {position:p,normal:n}=g.attributes, k=this.xyz.length/3;
    const t=new T.Matrix4().multiplyMatrices(this.frame,m), a=new T.Matrix3().getNormalMatrix(t);
    const v=V(),color=new T.Color(c);
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i).applyMatrix4(t);
      this.xyz.push(v.x,v.y,v.z);
      v.fromBufferAttribute(n,i).applyMatrix3(a).normalize();
      this.n.push(v.x,v.y,v.z);
      this.rgb.push(color.r,color.g,color.b);
    }
    if(g.index)for(let i=0;i<g.index.count;i++)this.i.push(k+g.index.array[i]);
    else for(let i=0;i<p.count;i++)this.i.push(k+i);
  }
  box(c,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0){
    this.shape(cube(),c,mat(x,y,z,sx,sy,sz,qEuler(rx,ry,rz)));
  }
  ell(c,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0,low=false){
    this.shape(low?rock():oval(),c,mat(x,y,z,sx,sy,sz,qEuler(rx,ry,rz)));
  }
  tube(c,v,w,r,t=1,n=7){
    const d=w.clone().sub(v),m=v.clone().lerp(w,.5);
    const h=d.length();
    this.shape(pole(n,t),c,mat(m.x,m.y,m.z,r,h,r,new T.Quaternion().setFromUnitVectors(up,d.normalize())));
  }
  face(c,...points){
    const k=this.xyz.length/3,vs=points.map(p=>p.clone().applyMatrix4(this.frame));
    const normal=new T.Triangle(vs[0],vs[1],vs[2]).getNormal(V()),color=new T.Color(c);
    for(const v of vs){
      this.xyz.push(v.x,v.y,v.z);
      this.n.push(normal.x,normal.y,normal.z);
      this.rgb.push(color.r,color.g,color.b);
    }
    for(let i=2;i<vs.length;i++)this.i.push(k,k+i-1,k+i);
  }
  build(parent,shadow=true){
    const g=new T.BufferGeometry();
    for(const [name,arr] of [["position",this.xyz],["normal",this.n],["color",this.rgb]])
      g.setAttribute(name,new T.Float32BufferAttribute(arr,3));
    g.setIndex(this.i); g.computeBoundingSphere();
    const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
    const obj=new T.Mesh(g,material);
    obj.castShadow=obj.receiveShadow=shadow;
    parent.add(obj);
    return obj;
  }
}

function paper(w,h=w){
  const canvas=document.createElement("canvas");
  canvas.width=w;canvas.height=h;
  return canvas.getContext("2d");
}
function repeat(ctx){
  const t=new T.CanvasTexture(ctx.canvas);
  t.wrapS=t.wrapT=T.RepeatWrapping;
  return t;
}
function noiseTexture(){
  const r=seed(596), N=256;
  const bytes=new Uint8Array(N*N*4);
  for(let i=0;i<bytes.length;i+=4){
    bytes[i]=r()*256;bytes[i+1]=r()*256;bytes[i+2]=r()*256;bytes[i+3]=255;
  }
  const t=new T.DataTexture(bytes,N,N);
  t.wrapS=t.wrapT=T.RepeatWrapping;
  t.minFilter=T.LinearMipmapLinearFilter;
  t.magFilter=T.LinearFilter;
  t.generateMipmaps=t.needsUpdate=true;
  return t;
}
function sandTexture(){
  const n=1024, c=paper(n), r=seed(546);
  const img=c.createImageData(n,n), data=img.data;
  const waves=Array.from({length:n},(_,i)=>sin(TAU*i/n));
  for(let y=0;y<n;y++){
    for(let x=0;x<n;x++){
      const a=waves[(x+3*y)%n], b=waves[(2*x+5*y)%n];
      const d=waves[(11*y+x+Math.floor(133*a+97*b)+n)%n];
      const u=(y*n+x)*4;
      const l=243+17*(r()+r()-1)+2.35*a+1.13*b+1.7*d+(r()<.025?-r()*34:0);
      data[u]=data[u+1]=data[u+2]=l;data[u+3]=255;
    }
  }
  c.putImageData(img,0,0);
  for(let i=0;i<730;i++){
    const x=r()*n,y=r()*n,s=1+r()*1.7;
    c.fillStyle=i%3?"rgba(177,111,57,.27)":"rgba(255,254,246,.85)";
    c.beginPath();c.ellipse(x,y,s,s*.65,r()*2,0,TAU);c.fill();
  }
  // Short wind ripples, some broken by tiny ridges of lighter sand.
  for(let i=0;i<64;i++){
    let x=r()*(n-120)+40,y=r()*(n-100)+30;
    for(let j=0;j<2+r()*3;j++){
      const l=6+r()*37;
      c.lineWidth=1+r()*3;
      c.strokeStyle="rgba(184,116,56,.095)";
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l*.45,y+5,x+l,y+2);c.stroke();
      x+=r()*14-6;y+=5+r()*3;
    }
  }
  const t=repeat(c); t.anisotropy=8;t.colorSpace=T.SRGBColorSpace;
  return t;
}

// Bake the broad contact shadows and a pair of barefoot paths in a single
// transparent decal. Player footprints / sand particles are drawn separately.
function beachPrints(scene,sets){
  const ctx=paper(1536,1024),r=seed(41130);
  // 27 x 18 m, centred on the origin. Pixels run towards +z.
  ctx.translate(768,512);ctx.scale(1024/18,1024/18);
  function shade(x,z,w,h,angle,opacity){
    ctx.save();ctx.translate(x,z);ctx.rotate(-angle);ctx.scale(w,h);
    const g=ctx.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,"#35180b");g.addColorStop(.55,"rgba(70,28,8,.44)");
    g.addColorStop(1,"rgba(70,28,8,0)");
    ctx.globalAlpha=opacity;ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  for(const [x,z,a] of sets){
    shade(x,z,2.11,1.96,a,.16);
    for(const t of [-.758,.758])shade(x+t*cos(a)+.6*sin(a),z+.6*cos(a)-t*sin(a),.63,1.3,a,.38);
  }
  for(const s of [-1,1]){
    shade(s*4.68,0,.55,.47,0,.39);
    shade(s*7.52,.01,1.46,7.12,0,.071);
    shade(s*10.54,-6.62,3.15,2.76,0,.27);
    for(let j=0;j<32;j++){
      const left=j%2===0, t=j*.47;
      const x=s*(5.28+.48*sin(t*.82)+.13*(left?1:-1))+r()*.08;
      const z=t-7.81+r()*.08;
      ctx.save();ctx.translate(x,z);ctx.rotate(-s*.37*cos(t*.82)+(left?.19:-.19));
      ctx.globalAlpha=.1+r()*.15;
      for(const [dy,tint] of [[.024,"#fffae7"],[0,"#914920"]]){
        ctx.beginPath();
        ctx.fillStyle=tint;
        const foot=(x,y,w,h)=>{
          ctx.moveTo(x+w,y+dy);
          ctx.ellipse(x,y+dy,w,h,0,0,TAU);
        };
        foot(0,-.072,.038,.053);
        foot(.018*(left?-1:1),.002,.027,.053);foot(0,.059,.052,.043);
        for(let k=0;k<4;k++)foot((left?1:-1)*(.041-.027*k),.113-.003*k,.014-k*.0013,.014-k*.0012);
        ctx.fill();
      }
      ctx.restore();
    }
  }
  const tex=new T.CanvasTexture(ctx.canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  const decal=new T.Mesh(new T.PlaneGeometry(27,18),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));
  decal.position.y=.004;decal.rotation.x=-PI/2;decal.renderOrder=-3;
  scene.add(decal);
}

// An equirectangular cloud layer, painted with nested, scalloped contours.
// Red channel is sunlit surface fraction. Alpha channel is cloud coverage.
function cloudTexture(){
  const c=paper(4096,768),r=seed(6123);
  function cumulus(x,y,s,stretch=1){
    c.save();c.translate(x,y);c.scale(s*stretch,s);
    const lobes=[];
    for(let i=-7;i<=7;i++){
      let h=10+44*Math.exp(-i*i/11)+r()*11;
      lobes.push([i*15+5*r(),-h*.66,h*(.65+.35*r()),h*.75]);
    }
    for(let i=0;i<23;i++){
      const u=(r()-.5)*182;
      lobes.push([u,-6-r()*24,7+18*r(),6+14*r()]);
    }
    function shape(dx,dy){
      c.beginPath();
      for(let [x,y,w,h] of lobes){
        c.moveTo(x+w+dx,y+dy);
        c.ellipse(x+dx,y+dy,w,h,0,0,TAU);
      }
      c.moveTo(140,0); c.ellipse(0,-3,140,9,0,0,TAU);
    }
    const g=c.createLinearGradient(0,-85,0,6);
    g.addColorStop(0,"#fff");g.addColorStop(.7,"#eee");g.addColorStop(1,"#bbb");
    c.fillStyle=g;shape(0,0);c.fill();c.clip();
    c.fillStyle="rgba(65,65,65,.53)";shape(-12,18);c.fill();
    c.fillStyle="rgba(80,80,80,.25)";shape(-21,34);c.fill();
    c.restore();
  }
  for(let i=0;i<80;i++){
    const x=r()*4096,y=750-r()*188;
    c.fillStyle="rgba(255,255,255,"+(.15+r()*.49)+")";
    c.beginPath();c.ellipse(x,y,23+r()*60,1+r()*2,-r()*.025,0,TAU);c.fill();
  }
  for(let i=0;i<33;i++)cumulus(r()*4096,718+r()*53,.29+r()*.41,.74+r()*.63);
  for(let i=0;i<17;i++){
    const x=i*240+r()*125;
    if(Math.abs(x-2048)>420)cumulus(x,585+r()*91,.46+r()*1.32,.87+r()*.57);
  }
  cumulus(1665,664,1.75,1.03);cumulus(1741,670,.78,.9);
  cumulus(1940,704,.37,1.21);
  cumulus(2434,684,1.52,1.09);cumulus(2331,692,.62,.91);
  cumulus(1800,478,.72,1.6);cumulus(2271,438,1.19,1.5);
  const t=repeat(c);t.wrapT=T.ClampToEdgeWrapping;return t;
}

const schemes=[
 // horizon, mid sky, zenith, cloud base, highlights, inshore, lagoon, deep, glints, sun direction
 [0xc3f3ff,0x2eb7fa,0x0879d4,0xa9d9ef,0xfffdf3,0x75ebdb,0x12bdd0,0x147ec3,0xfff9d1,[.15,.148,-1]],
 [0xffc797,0xf7697e,0x7064ac,0xb96c8a,0xffdcaa,0xfec09e,0x9d7eaa,0x4d588b,0xffed9f,[.13,.095,-1]],
 [0xe1f8ff,0x7acdfa,0x4597ed,0xb0d9fc,0xfffefe,0x7be7ee,0x1da9da,0x184db7,0xfffee1,[-.21,.23,-1]]
];
function landscape(scene,clock,wakes){
  const u={time:clock,clouds:{value:cloudTexture()},noiseMap:{value:noiseTexture()},sun:{value:V()},wakes:{value:wakes}};
  const names=["horizon","sky","zenith","cloudBase","light","surf","lagoon","deep","glint"];
  for(const k of names)u[k]={value:new T.Color()};
  const uniforms="uniform vec3 "+names.join(",")+",sun; uniform float time; varying vec3 v;";
  const skydome=new T.Mesh(new T.SphereGeometry(1,48,24),new T.ShaderMaterial({
    uniforms:u,side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 v;
      void main(){
        v=position;
        vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position=p.xyww;
      }`,
    fragmentShader:uniforms+`
    uniform sampler2D clouds;
    void main(){
      vec3 ray=normalize(v);
      float h=max(0.,ray.y);
      vec3 rgb=mix(horizon,sky,1.-pow(1.-min(h*3.05,1.),1.65));
      rgb=mix(rgb,zenith,smoothstep(.18,.79,h));
      float d=length(ray-sun);
      rgb=mix(rgb,glint,.28*exp(-d*5.6)+.42*exp(-d*18.));
      vec4 f=texture2D(clouds,vec2(atan(ray.x,-ray.z)*.159155+.5-time*.00019,h*.96));
      vec3 puff=mix(cloudBase,light,smoothstep(.18,.98,f.r));
      rgb=mix(rgb,puff,f.a*smoothstep(.0,.064,h));
      rgb=mix(rgb,glint,.56*exp(-d*19.));
      rgb+=glint*.36*exp(-d*14.);
      rgb=mix(rgb,glint*1.85,1.-smoothstep(.032,.034,d));
      gl_FragColor=vec4(rgb,1.);
      #include <colorspace_fragment>
    }`
  }));
  skydome.frustumCulled=false;
  skydome.renderOrder=99;
  scene.add(skydome);

  const ground=new T.PlaneGeometry(164,88,2,176);
  ground.rotateX(-PI/2);ground.translate(0,0,9);
  const {position,uv}=ground.attributes;
  const colors=[];
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),z=position.getZ(i), t=Math.max(0,Math.min(1,(-z-8.5)*.58));
    position.setY(i,Math.min(0,z+9)*.175);
    uv.setXY(i,x/5.4,z/5.4);
    colors.push(1-.22*t,1-.31*t,1-.34*t);
  }
  ground.setAttribute("color",new T.Float32BufferAttribute(colors,3));
  ground.computeVertexNormals();
  const sand=new T.Mesh(ground,new T.MeshLambertMaterial({map:sandTexture(),color:0xffdfae,vertexColors:true}));
  sand.receiveShadow=true;scene.add(sand);

  // The waves move vertically through the sloping beach. The crest masks
  // are evaluated against the same moving shoreline to prevent detached foam.
  const sea=new T.PlaneGeometry(204,132,94,48);
  sea.rotateX(-PI/2);sea.translate(0,0,-74.5);
  // Concentrate the water tessellation at the breakers.
  const points=sea.attributes.position;
  for(let i=0;i<points.count;i++){
    const tx=points.getX(i)/102,tz=(-points.getZ(i)-8.5)/132;
    points.setX(i,tx*102*(.2+.8*Math.abs(tx)**2));
    points.setZ(i,-8.5-132*tz**2.34);
  }
  const ocean=new T.Mesh(sea,new T.ShaderMaterial({
    uniforms:u,
    vertexShader:uniforms+`
    void main(){
      vec3 p=position;
      float s=-p.z-10., a=p.x*.8;
      p.y=-.235+.093*sin(time*1.79-a*.57)+.044*cos(a*1.8+time);
      p.y+=smoothstep(.2,4.,s)*(.065*sin(s*3.1-time*-1.78+p.x*.31)+.026*sin(5.6*s+a*1.9+time*2.1));
      v=p;
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`,
    fragmentShader:uniforms+`
    uniform sampler2D noiseMap;
    uniform vec3 wakes[3];
    void main(){
      float x=v.x, z=-v.z, d=z-9.+v.y/.175;
      vec2 q=vec2(x,z)*vec2(.4,1.9);
      vec3 a=texture2D(noiseMap,(q+vec2(time*.5,time*.72))/256.).rgb;
      vec3 b=texture2D(noiseMap,(q*3.4+vec2(-time*.63,time*1.27))/256.).rgb;
      vec3 n=texture2D(noiseMap,(q*10.5+vec2(time*1.1,time*3.18))/256.).rgb;
      float w=a.y*.56+b.x*.29+.15*n.b;
      vec3 rgb=mix(surf,lagoon,smoothstep(.1,5.8,d+(w-.5)*2.));
      rgb=mix(rgb,deep,smoothstep(4.,21.,d+w*4.));
      rgb*=.84+w*.28;
      float stripe=sin(z*4.9+time*2.85+a.r*3.2+b.b*.9);
      float chop=sin(z*8.2+time*3.03+a.r*6.4+b.g*2.68);
      float edge=(w-.5)*.52+d;
      float foam=1.-smoothstep(.18,.6,edge);
      // Lines of foam taper and break apart as each front runs up the sand.
      float breaker=sin(z*1.76+time*1.46+.5*sin(x*1.21+time*.53)+a.g*.98+b.x*.48);
      float shallows=1.-smoothstep(1.,6.8,d);
      rgb*=1.+shallows*breaker*.092;
      foam+=shallows*smoothstep(.78,1.,breaker)*smoothstep(.21,.62,w)*.98;
      foam+=.9*smoothstep(.62,.76,w)*(1.-smoothstep(.5,1.48,d));
      foam+=smoothstep(.72,1.,stripe)*smoothstep(.38,.62,w)*(1.-smoothstep(1.,3.75,d));
      foam+=smoothstep(.66,.8,w)*smoothstep(.35,1.,stripe)*.65;
      foam+=smoothstep(.6,.77,w)*smoothstep(.13,1.,chop)*.51;
      vec3 dir=normalize(v-cameraPosition);
      float path=abs(dir.x-sun.x);
      float shimmer=1.-smoothstep(.01,.1+(.35-sun.y)*.42,path);
      float sparkle=smoothstep(.65,.85,b.b*.48+n.x*.52);
      rgb=mix(rgb,glint,shimmer*(.16+.43*smoothstep(.39,.77,w)));
      rgb+=glint*sparkle*(1.25+shimmer*4.);
      for(int i=0;i<3;i++){
        vec2 delta=(v.xz-wakes[i].xy)/wakes[i].z;
        float dist=length(vec2(delta.x*.5,delta.y*.75)+(a.xy-.5)*.31);
        float ghost=length(vec2(delta.x+(w-.5)*2.,delta.y*.39));
        rgb*=1.-.34*(1.-smoothstep(.24,1.45,ghost));
        foam+=.75*smoothstep(.54,.78,b.x*.48+w*.52)*(1.-smoothstep(.7,1.87,dist));
      }
      rgb=mix(rgb,mix(light,vec3(1.),.6),min(1.,foam));
      rgb=mix(rgb,horizon,smoothstep(27.,145.,d)*.86);
      gl_FragColor=vec4(rgb,1.);
      #include <colorspace_fragment>
    }`
  }));
  scene.add(ocean);
  return idx=>{
    names.forEach((k,i)=>u[k].value.set(schemes[idx][i]));
    u.sun.value.set(...schemes[idx][9]).normalize();
    sand.material.color.set([0xffdfae,0xffd2b4,0xffe5cf][idx]);
  };
}

const cream=0xfff7e0, scarlet=0xf0443d, pumpkin=0xffab17, teal=0x00b1b6, indigo=0x1953a1;
function palm(b,r,height,lean,far=false){
  const top=V(lean,height,0);
  let last=V(0,0,0);
  const bands=far?5:15;
  for(let i=1;i<=bands;i++){
    const a=i/bands, p=V(lean*a*a,height*a,.21*sin(a*PI));
    const radius=.116+.069*(1-a)+.071*(i===1);
    b.tube([0xa15d3e,0xb6734c,0xa8643f][i%3],last,p,radius,far?.94:.89,far?5:8);
    if(!far)b.tube(0xd69658,last,last.clone().lerp(p,.14),radius*1.03,.91,8);
    last=p;
  }
  const tint=[0x2b9351,0x59b835,0x438f2c,0x6eba37,0x42a55d,0x8bcb39,0x579821];
  const leaves=far?10:15;
  for(let leaf=0;leaf<leaves;leaf++){
    const theta=leaf*2.4+r()*.4;
    const pitch=(leaf/leaves)**1.48, len=(2.42+r()*1.25)*(1-pitch*.46);
    const a=1.24+pitch*2.56+r()*.68, fall=2.49-pitch*1.04+r()*.7;
    const crown=t=>top.clone().add(V(cos(theta)*len*t,a*t-fall*t*t,sin(theta)*len*t));
    const sw=(t,side)=>{
      const u=Math.max(0,sin(t*PI));
      const width=.45*(.06+Math.pow(u,.73))*(1.11-.48*pitch);
      return crown(t).add(V(-sin(theta)*side*width,-.34*u,cos(theta)*side*width));
    };
    let color=tint[(leaf+Math.floor(r()*3))%7];
    let other=new T.Color(color).multiplyScalar(.76);
    const strips=far?5:16;
    for(let i=0;i<strips;i++){
      const l=i/strips,h=(i+1)/strips;
      for(const side of [-1,1]){
        const gap=!far&&i<strips-2 && i>0 && r()<.86;
        const p1=sw(l+.14*(1-l),side),p2=sw(h+.14*(1-h),side);
        if(gap)p2.lerp(crown(h),.18+r()*.76);
        b.face(side===1?color:other,crown(l),p1,p2,crown(h));
      }
    }
    if(!far)for(let j=0;j<3;j++)b.tube(0xb2bd39,crown(j*.21),crown(j*.21+.21),.027-j*.005,.85,3);
  }
  if(far)return;
  for(let i=0;i<5;i++){
    b.ell(i%2?0x997416:0x66791f,lean+.25*cos(i*1.25),height-.23-r()*.13,.25*sin(i*1.25),.14,.18,.14,0,0,.16,true);
  }
}

function bush(b,r,num=12){
  for(let i=0;i<num;i++){
    const angle=2.4*i, s=.45+.6*r(), y=s*(.49+.59*r());
    const dx=cos(angle)*s,dz=sin(angle)*s;
    const a=V(),d=V(dx,y*.73,dz),m=V(.53*dx,y*.84,.53*dz),o=V(-dz*.189,0,dx*.189);
    const col=[0x80b521,0x489937,0x1c9956,0x5fad23,0x047a5c][i%5];
    for(const j of [-1,1]){
      const f=m.clone().addScaledVector(o,j);
      f.y*=.73;
      b.face(j<0?col:new T.Color(col).multiplyScalar(.87),a,f,m);
      b.face(col,m,f,d);
    }
  }
}
function umbrella(b,color){
  b.tube(0xcc8544,V(),V(0,2.64,0),.043,1,10);
  b.ell(cream,0,2.64,0,.084,.074,.084);
  const p=(a,t)=>V(sin(a)*1.48*t,2.6-.29*t-.27*t*t,cos(a)*1.48*t);
  for(let i=0;i<12;i++){
    const a=i*PI/6, h=PI/6, c=i%2?color:cream;
    for(let j=0;j<3;j++){
      const u=a+h*j/3, v=u+h/3;
      b.face(c,p(u,0),p(u,.58),p(v,.58));
      b.face(c,p(u,.58),p(u,1),p(v,1),p(v,.58));
      const x=p(u,1),y=p(v,1);
      x.y-=.094+.088*sin(PI*j/3); y.y-=.094+.088*sin(PI*(j+1)/3);
      b.face(c,p(u,1),x,y,p(v,1));
    }
    b.tube(0xc78243,V(0,2.51,0),p(a,.94),.014,1,4);
  }
}
function chair(b,c){
  const wood=0xdb9551;
  for(const side of [-1,1]){
    const x=side*.36;
    b.box(wood,x,.29,.13,.058,.064,1.36);
    b.tube(wood,V(x,.29,-.52),V(x,.98,-.9),.035,1,5);
    b.tube(wood,V(x,.3,-.12),V(x,0,-.68),.037,1,5);
    b.tube(wood,V(x,.3,-.27),V(x,0,.47),.037,1,5);
  }
  for(let i=-3;i<=3;i++){
    b.box(i%2?c:cream,i*.098,.314,.13,.098,.053,1.29);
    b.box(i%2?c:cream,i*.098,.645,-.688,.098,.798,.04,-.51);
  }
  b.box(cream,0,.896,-.775,.59,.148,.091,-.51);
}

function board(b,c,tilt=0){
  const h=2.08;
  b.ell(cream,0,1,0,.315,h*.55,.075,0,0,tilt);
  const pt=(x,y,z)=>V(x*cos(tilt)-y*sin(tilt),1+x*sin(tilt)+y*cos(tilt),z);
  for(let i=0;i<14;i++){
    const t=PI*((i/14)-.5),u=t+PI/14,w=.295;
    const p=(t,j)=>pt(j*w*cos(t),sin(t)*1.114,.074*cos(t)*Math.sqrt(1-j*j)+.01);
    for(let j=-4;j<4;j++){
      b.face(i===9||i===10?pumpkin:(j===0 || j===-1)?cream:c,p(t,j/4),p(t,(j+1)/4),p(u,(j+1)/4),p(u,j/4));
    }
  }
}
function pennant(b,r,x1,y1,z1,x2,y2,z2){
  const n=12;
  const p=t=>V(x1+(x2-x1)*t,y1+(y2-y1)*t-1.54*t*(1-t),z1+(z2-z1)*t);
  for(let i=0;i<n;i++){
    let v=p(i/n),w=p((i+1)/n);
    const mid=p((i+.5)/n);mid.y-=.4+.12*r();mid.x+=.12;mid.z+=.14;
    b.tube(0x784c3e,v,w,.013,1,4);
    b.face([scarlet,cream,pumpkin,teal][i%4],v.clone().lerp(w,.09),w.clone().lerp(v,.09),mid);
  }
}

function lookout(b){
  const w=0xb66536, blue=0x245e70;
  // high timber deck and stairs
  for(const x of [-1.25,1.25])for(const z of [-1.1,1.1]){
    b.box(w,x,1,z,.19,2,.19);
    b.tube(0xcf8154,V(x,.08,z),V(-x,1.88,z),.072,1,6);
  }
  for(let j=0;j<8;j++)b.box(0xecaf72,.77,.12+.222*j,3.14-.23*j,1.19,.108,.26);
  for(const x of [.23,1.3]){
    b.tube(cream,V(x,1,3.13),V(x,2.65,1.55),.043,1,6);
    b.box(cream,x,.54,3.13,.085,1.05,.085);
    b.box(cream,x,2.15,1.57,.085,1.06,.085);
  }
  b.box(w,0,1.79,0,3.44,.205,3.34);
  b.box(cream,0,1.898,0,3.51,.072,3.41);
  b.box(cream,0,2.418,-.24,2.65,1.05,2.24);
  b.box(blue,0,3.387,-.24,2.59,.92,2.16);
  for(const x of [-1.29,0,1.29])for(const z of [-1.32,.84])b.box(cream,x,3.395,z,.109,.94,.1);
  for(const x of [-1.308,1.308])b.box(cream,x,3.395,-.24,.1,.94,.1);
  // white medical marker and horizontal stripes
  b.box(scarlet,0,2.427,-.234,2.67,.68,2.25);
  b.box(cream,0,2.92,-.26,2.84,.081,2.365);
  for(const s of [0,PI/2,-PI/2]){
    b.at(0,2.46,-.234,s,1,()=>{
      const z=s===0?1.136:1.346;
      b.box(cream,0,0,z,.18,.54,.041);
      b.box(cream,0,0,z,.54,.18,.042);
    });
  }
  b.box(cream,0,3.87,-.24,3.19,.13,2.8);
  for(let s of [-1,1]){
    b.box(scarlet,.838*s,4.067,-.24,1.743,.148,2.98,0,0,-.26*s);
    for(let j=-5;j<=5;j++)b.box(0xff6f43,.838*s,4.142,-.24+j*.274,1.75,.039,.031,0,0,-.26*s);
  }
  b.box(scarlet,0,4.3,-.24,.165,.118,3.03);
  for(const s of [-1,1]){
    b.face(scarlet,V(-1.42,3.88,-.24+s*1.391),V(1.42,3.88,-.24+s*1.391),V(0,4.29,-.24+s*1.391));
    for(let i=-3;i<=3;i++)b.box(cream,1.624*s,2.24,i*.519,.056,.724,.051);
    b.box(cream,1.624*s,2.607,0,.106,.082,3.26);
  }
  // Rescue ring and safety flag
  for(let i=0;i<8;i++){
    const angle=i*PI/4;
    b.shape(geo("ring",()=>new T.TorusGeometry(.32,.077,6,5,PI/4)),i%2?scarlet:cream,mat(-.87,1.93,1.75,1,1,1,qEuler(0,0,angle)));
  }
  b.tube(cream,V(.72,4,-.21),V(.72,5.68,-.21),.026);
  for(let i=0;i<6;i++){
    const pt=(t,j)=>V(.72+t,5.65-j*.56-t*.12,.15*sin(t*6)-.21);
    b.face(i<3?scarlet:pumpkin,pt(i/6,0),pt((i+1)/6,0),pt((i+1)/6,1),pt(i/6,1));
  }
}

function beach(scene,r){
  const b=new Batch();
  const sets=[[-8.4,3.6,.42,pumpkin],[-12,-2,.74,teal],[8.37,-4.25,-.88,scarlet],[12.2,-7.5,-.82,teal],[9,2.4,-1.44,pumpkin],[10.2,9.6,-2.5,scarlet],[-9.3,11,2.5,indigo],[-14,6,1.3,scarlet]];
  for(const [x,z,a,c] of sets){
    b.at(x,0,z,a,1,()=>{
      umbrella(b,c);
      b.at(-.758,0,.62,.12,1,()=>chair(b,c));
      b.at(.758,0,.61,-.075,1,()=>chair(b,c));
    });
  }
  beachPrints(scene,sets);
  for(const [x,z,a,col] of [[6.88,-5.86,-.56,teal],[-7.35,-2.26,.52,scarlet],[7.45,4.4,-1,indigo]]){
    b.at(x,0,z,a,1,()=>{
      board(b,col,.17);
      b.at(.54,0,.08,.12,.94,()=>board(b,pumpkin,-.12));
      b.box(0xb6703e,.25,.36,-.155,1.59,.084,.21);
      for(const s of [-.31,.85])b.box(0xb6703e,s,.311,-.19,.082,.7,.102);
    });
  }

  // Ropes run away from the court, leaving the play area unobstructed.
  for(const side of [-1,1]){
    b.tube(cream,V(7.5*side,0,-1),V(7.5*side,3.43,-1),.04);
    b.tube(cream,V(7.5*side,0,7.2),V(7.5*side,3.7,7.2),.04);
    pennant(b,r,7.5*side,3.41,-1,7.5*side,3.67,7.2);
    pennant(b,r,7.5*side,3.41,-1,8.12*side,3.97,-7);
    b.tube(cream,V(8.12*side,0,-7),V(8.12*side,3.98,-7),.04);
  }
  for(let i=0;i<40;i++){
    const x=i<14?(-16+r()*32):(i%2?-1:1)*(10.8+r()*8);
    const z=i<14?16+r()*6:-7+r()*22;
    b.at(i<14&&Math.abs(x)<6?x+(x>0?7:-7):x,0,z,0,.57+r()*.9,()=>bush(b,r));
  }
  for(let i=0;i<280;i++){
    const x=(r()-.5)*26,z=-9+r()*24;
    if(Math.abs(x)<4.46 && z<8.45)continue;
    b.ell([0xba7947,0xc07a44,0xe8ba7a,0xffeed9,0xf99870][i%5],x,.003,z,.008+r()*.029,.005+r()*.01,.008+r()*.02,0,r()*6,0,true);
  }
  b.build(scene);
}


// The reverse replay looks inland towards this little beach café.
function beachClub(scene){
  const b=new Batch(), r=seed(3374);
  const wood=0xd99052,w=0xfff5d7;
  b.at(0,0,19.48,PI,1,()=>{
    b.box(wood,0,.16,0,8,.31,5);
    for(let i=-12;i<=12;i++)
      b.box(i%2?0xefad74:0xf3b779,i*.319,.31,0,.307,.075,5);
    b.box(wood,0,.14,2.73,4.08,.205,.47);
    b.box(w,0,1.96,-1.37,6.77,3.55,.12);
    b.box(0x2e7f84,0,2.13,-1.29,5.63,2.45,.05);
    for(let j=-1;j<2;j++)b.box(wood,0,2.05+j*.71,-1.22,5.64,.079,.21);
    for(let i=-10;i<=10;i++){
      const x=i*.237,z=-1.13,h=.176+r()*.3, y=i%3?2.13:2.84;
      const c=[0x38cdd6,0xff9950,0xffdf31,0x8fdf74][Math.floor(r()*4)];
      b.tube(c,V(x,y,z),V(x,y+h,z),.075,.9,6);
      b.tube(c,V(x,y+h,z),V(x,y+h+.1,z),.035,.92,6);
    }
    for(const x of [-3.26,3.26])for(const z of [-1.29,1.29])
      b.box(w,x,1.97,z,.155,3.68,.155);
    for(let i=-12;i<=12;i++)b.box(i%2?0x0b9397:teal,i*.259,.877,1.137,.251,1.055,.63);
    b.box(w,0,1.446,1.21,6.75,.12,.84);
    for(let i=-2;i<=2;i++){
      b.tube(0x8a5231,V(i*1.2,.35,1.98),V(i*1.2,1.06,1.98),.077,.9,7);
      b.tube(i%2?pumpkin:scarlet,V(i*1.2,1.06,1.98),V(i*1.2,1.2,1.98),.258,1,12);
    }
    for(let i=-8;i<=8;i++){
      const c=i%2?cream:0x009b9c;
      b.box(c,i*.448,3.691,.037,.45,.132,4.48,.208);
      b.box(c,i*.448,3.106,2.2,.45,.319,.084);
      b.ell(c,i*.448,2.963,2.2,.229,.115,.043,0,0,0,true);
    }
    const p=(a,h)=>V(cos(a)*h,4.14+sin(a)*h,1.889);
    for(let j=0;j<18;j++){
      const a=TAU*j/18,d=TAU/18;
      b.face(w,p(0,0),p(a,.87),p(a+d,.87));
      b.face(pumpkin,p(a+d*.5,.078).setZ(1.901),p(a+.037,.738).setZ(1.901),p(a+d-.037,.738).setZ(1.901));
    }
    b.ell(0x57a432,-.24,4.987,1.855,.423,.152,.076,0,0,-.46);
    for(const side of [-1,1]){
      b.at(side*5.15,0,.62,-side*.44,.87,()=>{
        umbrella(b,side<0?pumpkin:scarlet);
        b.tube(wood,V(),V(0,.91,0),.136,1,6);
        b.tube(cream,V(0,.91,0),V(0,1.02,0),.77,1,14);
      });
      b.at(side*3.71,.06,2.274,-.24*side,.89,()=>board(b,side<0?scarlet:teal,side*.2));
      for(let j=0;j<8;j++){
        const x=side*(7.4+1.57*j);
        b.box(w,x,.557,1.8,.14,1.115,.16);
        for(let k=0;k<2;k++)b.box(w,x+.789*side,.38+.49*k,1.8,1.57,.116,.084);
        b.at(x,0,1.94,r()*TAU,1.14+r()*.73,()=>bush(b,r));
      }
      b.at(side*6.91,0,-1.6,r()*TAU,1,()=>palm(b,r,6.28,1.79,true));
      b.at(side*10.2,0,-2.36,r()*TAU,1,()=>palm(b,r,4.83,1.17,true));
      for(let j=0;j<4;j++)b.at(side*(4.35+3.58*j),0,-5.55-r()*1.75,-side*.4,.92+r()*.27,()=>villa(b,false));
    }
  });
  b.build(scene,false);
}

function sails(b,col){
  const wood=0x76422c, linen=0xfff8e5;
  b.ell(linen,0,0,0,1.62,.29,.51,0,0,0,true);
  b.ell(indigo,0,.094,0,1.582,.19,.53,0,0,0,true);
  b.tube(wood,V(0,0,0),V(0,3.72,0),.028);
  const p1=V(.052,.472,.01),p2=V(1.59,.4,.01),p3=V(.056,3.59,.01);
  const pt=(v,t)=>v.clone().lerp(p3,t);
  const bands=[0,.12,.185,.55,.66,.73,.88,1];
  for(let i=0;i<bands.length-1;i++){
    const a=bands[i],e=bands[i+1];
    b.face([col,linen,col,linen,col,linen,col][i],pt(p1,a),pt(p2,a),pt(p2,e),pt(p1,e));
  }
  b.face(linen,V(-.079,.465,0),V(-1.36,.54,.37),V(-.09,3.09,.02));
  b.face(col,V(0,3.68,0),V(-.59,3.49,0),V(0,3.37,0));
}
function shoreHill(b,r,tone){
  // Elongated volcanic ridges made of irregular nested rock strata.
  const colors=[[0x397479,0x387976,0x278372,0x297660,0x5b8b66],
    [0x8f5560,0x915060,0x9e5051,0xa65553,0xdd7559],
    [0x9c887b,0xaf9186,0xc3997c,0xd0aa92,0xe2b793]][tone];
  for(let i=0;i<30;i++){
    const x=r()*26-13, y=(1-Math.abs(x)/15)*(3+r()*4), z=-r()*4;
    b.ell(colors[i%5],x,-.56,z,2+r()*2.9,y,1.9+r()*3.14,r()*.25,0,r()*.32,true);
  }
  for(let i=0;i<25;i++){
    const x=r()*24-12, y=.4+r()*2.16, z=r()*2;
    b.ell(colors[i%3],x,-.41,z,1+r()*2.65,y,.9+r()*2.7,r()*.25,0,r()*.54,true);
    if(tone===0)b.ell(i%2?0x43a350:0x708d46,x,y*.76-.42,z,1+r(),.33+r()*.4,1.23,.2,0,0,true);
  }
}
function cypress(b,r){
  const h=1.45+r()*1.67;
  b.tube(0x925437,V(),V(0,h*.55,0),.102,.78,5);
  b.ell(0x1d5844,0,h*.61,0,.317,h*.55,.265,0,0,.028,true);
  b.ell(0x3d7635,-.083,h*.82,0,.237,h*.45,.214,0,0,.025,true);
}
function villa(b,dome){
  const porcelain=0xfffaf0, cobalt=0x1966cc, pale=0xc7dfed;
  b.box(porcelain,0,1.35,0,3.51,2.7,2.84);
  b.box(pale,0,2.686,0,3.597,.134,2.91);
  if(dome){
    b.tube(porcelain,V(0,2.713,0),V(0,3.831,0),1.199,1,16);
    b.shape(geo("dome",()=>new T.SphereGeometry(1,20,7,0,TAU,0,PI/2)),cobalt,
      mat(0,3.812,0,1.3,1.42,1.3,qEuler(0,0,0)));
    b.tube(cobalt,V(0,3.714,0),V(0,3.867,0),1.327,1,16);
    b.box(cream,0,5.37,0,.097,.826,.104);
    b.box(cream,0,5.543,0,.506,.097,.104);
    for(let i=0;i<10;i++){
      const a=TAU*i/10;
      b.box(indigo,1.172*sin(a),3.33,1.172*cos(a),.25,.669,.082,0,a);
    }
  }else{
    b.box(porcelain,.52,3.25,-.32,2.31,1.11,1.92);
    b.box(cobalt,.52,3.809,-.32,2.405,.099,2.04);
    b.box(indigo,.8,3.26,.656,.56,.57,.081);
  }
  b.box(cobalt,0,.96,1.428,.742,1.92,.092);
  b.ell(cobalt,0,1.912,1.428,.371,.379,.046);
  for(const side of [-1,1]){
    b.box(indigo,side*1.109,1.58,1.429,.72,.751,.086);
    b.box(cobalt,side*1.752,1.58,.43,.082,.741,.62);
    b.box(cobalt,side*1.752,1.58,-.71,.082,.741,.62);
    b.box(cream,side*1.109,1.212,1.529,.866,.088,.21);
  }
}
function beacon(b){
  const red=0xe24d39;
  for(let i=0;i<6;i++){
    const radius=1.25-.104*i;
    b.tube(i%2?cream:red,V(0,i*1.24,0),V(0,(i+1)*1.24,0),radius,.91,16);
  }
  b.tube(0x673344,V(0,7.36,0),V(0,7.57,0),1.23,1,20);
  b.tube(0xffc559,V(0,7.57,0),V(0,8.66,0),.672,1,12);
  for(let j=0;j<10;j++){
    const a=j*TAU/10;
    b.box(0x7f4a43,.672*cos(a),8.11,.672*sin(a),.062,1.11,.052);
  }
  b.tube(red,V(0,8.67,0),V(0,9.58,0),.89,.08,16);
  b.tube(0x663f41,V(0,9.4,0),V(0,10.3,0),.047);
}

function beaconLight(group){
  const c=paper(64);
  const g=c.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,"#fff");g.addColorStop(.19,"#fffedc");
  g.addColorStop(.38,"rgba(255,225,166,.44)");
  g.addColorStop(1,"rgba(255,178,51,0)");
  c.fillStyle=g;c.fillRect(0,0,64,64);
  const glow=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c.canvas),
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}));
  glow.position.set(12.42,6.356,-24.4);glow.scale.set(2.33,2.03,1);
  group.add(glow);
  return glow;
}
function rockArch(b,r){
  for(let j=0;j<17;j++){
    const a=PI*j/16;
    b.ell([0xac5b57,0x9d4d56,0x994450,0xca6953][j%4],7*cos(a),7.1*sin(a),r()*.2,2+r(),2.1+r(),2.1+r(),0,.43*r(),a,true);
  }
  for(const s of [-1,1]) for(let j=0;j<5;j++)
    b.ell(0x944753,s*(7+r()*3),.5+r(),.6+j,3.7,r()*3,2.6,0,.2,r(),true);
}
function islet(b,r){
  // The turquoise edge of the lagoon ends in a garden of low sea stacks.
  for(let j=0;j<5;j++){
    const x=1.87*j-3.74,h=1.29+2.03*r(),z=-1+r();
    b.ell(0x456e65,x,-.45,z,2.84,h+1.72,2.24,r()*.28,0,.12,true);
    b.ell(0x9fa363,x+.11,.16,z+1,.95,h*.65,1.65,.23,r(),0,true);
    b.ell(0x256f50,x,.44+h,z,2.21,.88,1.83,0,r(),.11,true);
    for(let k=0;k<5;k++){
      b.ell([0x68a739,0x478942,0x32994b,0x81ad32,0x529f40][k],x+r()*3-1.5,.52+h+r()*.56,z+r()*2-1,.91+r()*.38,.59+r()*.42,.83,r()*.19,r(),r()*.24,true);
    }
    for(let k=0;k<3;k++)b.ell(0x6b816e,x+r()*3-1.5,-.38,1+r()*.96,1.27,.74+r()*.72,1.03,r(),r(),r(),true);
  }
}

function coast(scene,idx){
  const r=seed(7105+idx),b=new Batch(),skyline=new Batch(),trees=new Batch(),group=new T.Group();
  scene.add(group);
  const hill=(x,z,s,yaw=0)=>skyline.at(x,0,z,yaw,s,()=>shoreHill(skyline,r,idx));
  hill(-42,-36,1.41,.23);hill(46,-33,1.59,-.35);
  hill(6,-81,.71,.05);hill(-20,-68,1.04,.25);
  hill(42,16,2.3,-1.32);hill(-43,18,2.47,.9);
  hill(-5,48,2.8);
  for(let j=0;j<10;j++){
    const side=j%2?-1:1;
    const x=side*(17.25+r()*5.3),z=-6.4+5.1*Math.floor(j/2);
    b.at(x,0,z,-side*1.32,1+r()*.28,()=>villa(b,idx===2&&j%3===0));
  }
  if(idx===0){
    b.at(-10.65,0,-6.62,.63,1.045,()=>lookout(b));
    hill(26.8,-27,1.03,-.22);hill(-30.2,-30,.8,.36);
    for(const s of [-1,1]){
      const patch=seed(s<0?175:132);
      skyline.at(s*18.21,0,-27.32,-s*.42,s>0?.72:.62,()=>{
        islet(skyline,patch);
        for(let i=0;i<4;i++)skyline.at(i*1.3-2.54,2.4,-.21,patch()*6,.47+patch()*.32,()=>palm(skyline,patch,5+patch()*2,2.16,true));
      });
    }
  }else if(idx===1){
    skyline.at(-12.45,0,-30,.11,.92,()=>rockArch(skyline,r));
    hill(23.79,-28.82,.91,-.12);
    skyline.ell(0x9e5550,13.57,-.78,-25,5.1,1.78,1.73,0,.07,.08,true);
    skyline.at(12.74,.35,-25,.13,.74,()=>beacon(skyline));
    b.at(14.36,0,-6.75,-.74,.94,()=>lookout(b));
    b.at(-12.45,0,-6.62,.25,.78,()=>villa(b,false));
  }else{
    hill(-23.4,-25,1.22,.42);hill(29.35,-31,1.25,-.5);
    for(let i=0;i<22;i++){
      const s=i%2?-1:1, x=(i>>1)%5,y=Math.floor(i/10);
      skyline.at(s*(12.35+3.31*x+1.94*y),.12+y*1.94+r()*.64,-23.7+x*.31-y*3.84,-s*.42,.71+r()*.29,()=>{
        skyline.box(0xb09989,0,-3.12,0,3.93,6.28,3.23);
        skyline.box(0xfff1ce,0,-.02,0,4,.138,3.34);
        villa(skyline,i===0||i===11||i===20||i===15);
      });
    }
    for(const side of [-1,1]){
      b.at(side*11.61,0,-6.13,-side*.43,.92,()=>villa(b,side===-1));
      b.at(side*13.58,0,-7.72,-side*.33,1.08,()=>villa(b,false));
      for(let i=0;i<4;i++) b.at(side*(9+r()*5),0,-5.51+r()*3,r()*2,.82+r()*.48,()=>cypress(b,r));
    }
  }
  // Keep the opening over the net clear for a high ball.
  let palms=[[-7.39,-8.32,5.26,1.47,.12],[8.64,-7.81,5.21,1.46,2.92],
    [10.82,-6.92,6.58,.81,2.78],[-12.66,-6.15,7.26,1.93,.54],
    [-9.76,-.84,5.48,1.18,.1],[8.94,-.39,5.32,1.26,3.33],
    [8.3,7.06,6.4,1.35,3.43],[-7.73,5.19,5.3,1.54,.53],
    [7.1,14.66,6.1,1.37,2.86],[-6.7,14.23,5.6,1.46,1.14]];
  if(idx===2)palms=palms.slice(4);
  if(idx===1)palms=palms.slice(2);
  for(const [x,z,h,lean,a] of palms){
    trees.at(x,0,z,a,1,()=>palm(trees,r,h,lean,z>10));
    trees.at(x,0,z,0,1.03,()=>bush(trees,r));
  }
  for(let j=0;j<8;j++){
    const x=(j%2?-1:1)*(11.2+r()*6),z=3.81*Math.floor(j/2)-3.79;
    trees.at(x,0,z,r()*TAU,1,()=>idx===2?cypress(trees,r):palm(trees,r,5+r()*4,1.48,true));
  }
  skyline.build(group,false);
  b.build(group);
  const canopy=trees.build(group);
  return {group,canopy,glow:idx===1?beaconLight(group):null};
}

export function createIsland(scene){
  const clock={value:0},r=seed(1523);
  const wakes=[V(),V(),V()];
  const sky=landscape(scene,clock,wakes);
  beach(scene,r);
  beachClub(scene);
  const boats=[];
  for(const [x,z,s,a,col] of [[-8.45,-19,.69,.39,scarlet],[8.5,-21,.86,-.41,pumpkin],[3.8,-49,.62,-.05,teal]]){
    const b=new Batch();sails(b,col);
    const hull=b.build(scene,false);
    hull.scale.setScalar(s);hull.rotation.y=a;hull.position.set(x,-.18,z);
    boats.push({hull,x});
  }
  const themes=[];
  let theme=0,lantern;
  function setTheme(i){
    if(!themes[i]){
      const {group,canopy,glow}=coast(scene,i);
      if(glow)lantern=glow;
      canopy.material.onBeforeCompile=shader=>{
        shader.uniforms.breeze=clock;
        shader.vertexShader="uniform float breeze;\n"+shader.vertexShader.replace("#include <begin_vertex>",`
          vec3 transformed=position;
          float sway=smoothstep(3.4,6.9,position.y);
          transformed.x+=sway*.125*sin(breeze*1.34+position.z*.43);
          transformed.y+=sway*.047*cos(breeze*2.36+position.x*.85);
        `);
      };
      themes[i]=group;
    }
    themes.forEach((g,k)=>{g.visible=i===k;});
    theme=i;sky(i);
  }
  setTheme(0);
  return {
    setTheme,
    update(seconds){
      clock.value=seconds;
      if(lantern&&theme===1)lantern.material.opacity=.34+.66*Math.pow(.5+.5*cos(seconds*1.27),6);
      boats.forEach(({hull,x},i)=>{
        const offset=theme===1?(i===1?-2.53:0):0;
        hull.position.x=x+offset+1.22*sin(seconds*.078+i);
        const ax=hull.position.x*.8;
        hull.position.y=-.192+.088*sin(seconds*1.79-ax*.57)+.032*cos(ax*1.8+seconds);
        wakes[i].set(hull.position.x,hull.position.z,hull.scale.x);
        hull.rotation.z=.048*sin(seconds*1.49+i*.9);
      });
    }
  };
}
