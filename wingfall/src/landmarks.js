import * as THREE from 'three';

const PI = Math.PI;
const {sin, cos, abs, sqrt, max, min, hypot} = Math;
const color = new THREE.Color();
const gray = 0x474749, iron = 0x323942, wood = 0x593c2d, cream = 0xf3e4c9;
const sides = [-1,1];

function randomStream(state) {
  return () => ((state = Math.imul(state,1664525) + 1013904223 >>> 0) / 4294967296);
}

// A repeatable weathering texture. The map stores linear factors, including
// recessed mortar, darker stone edges and fine mineral variation.
function surfaceMap(masonry) {
  const size = 512, bits = new Uint8Array(4*size*size), random = randomStream(316);
  const field = Array.from({length: 256*256}, random);
  function at(x,y) { return field[(x&255) + ((y&255)<<8)]; }
  function noise(x,y) {
    const a=Math.floor(x), b=Math.floor(y), u=x-a, v=y-b;
    return (1-v)*(at(a,b)*(1-u)+at(a+1,b)*u) + v*(at(a,b+1)*(1-u)+at(a+1,b+1)*u);
  }
  for(let y=0;y<size;y++) for(let x=0;x<size;x++) {
    let shade=136 + 36*random() + 36*noise(x/4,y/4) + 39*noise(x/32,y/32) + 22*noise(x/64,y/128);
    if(masonry) {
      const row=y>>5, u=(x + ((row&1)*32))%512, seam = min(y%32,31-y%32,u%64,63-u%64);
      shade += (at(u>>6,row)-.5)*67;
      if(seam < 1+random()) shade *= .56+random()*.36;
      else if(seam < 2.5) shade*=1.16;
    }
    const i=4*(x+size*y);
    bits[i]=bits[i+1]=bits[i+2]=min(shade,255);
    bits[i+3]=255;
  }
  const t=new THREE.DataTexture(bits,size,size);
  t.wrapS=t.wrapT=THREE.RepeatWrapping;
  t.magFilter=THREE.LinearFilter; t.minFilter=THREE.LinearMipmapLinearFilter;
  t.generateMipmaps=true; t.anisotropy=4; t.needsUpdate=true;
  return t;
}

// One indexed mesh for all custom surfaces of each finish per site.
// Repeated beams, sleepers, houses and fittings share the same unit cube.
class Batch {
  constructor(parent,material) {
    this.mat=material; this.parent=parent;
    this.p=[]; this.uv=[]; this.c=[]; this.i=[]; this.cubes=[];
  }
  face(a,b,c,d,col,k=1,plane=0) {
    const i=this.p.length/3;
    color.set(col);
    let n=0;
    for(const [x,y,z] of [a,b,c,d]) {
      this.p.push(x,y,z);
      const amount=Array.isArray(k)?k[n++]:k;
      this.c.push(color.r*amount,color.g*amount,color.b*amount);
      this.uv.push((plane===1?z:x)/8,(plane===2?z:y)/8);
    }
    this.i.push(i,i+1,i+2,i,i+2,i+3);
  }
  box(x,y,z,w,h,l,col,rx=0,ry=0,rz=0,amount=1) {
    this.cubes.push([x,y,z,w,h,l,col,rx,ry,rz,amount]);
  }
  beam(a,b,w,col,depth=w,k=1) {
    const x=b[0]-a[0], y=b[1]-a[1], z=b[2]-a[2];
    // Euler XYZ with the original Y axis aligned to the beam.
    this.box(a[0]+x/2,a[1]+y/2,a[2]+z/2,w,hypot(x,y,z),depth,col,Math.atan2(z,y),0,-Math.atan2(x,hypot(y,z)),k);
  }
  tower(x,y,z,r,R,h,col,n=28,k=1) {
    for(let i=0;i<n;i++) {
      const a=2*PI*i/n,b=2*PI*(i+1)/n;
      const p=[x+r*cos(a),y,z+r*sin(a)], q=[x+r*cos(b),y,z+r*sin(b)];
      const t=[x+R*cos(a),y+h,z+R*sin(a)], u=[x+R*cos(b),y+h,z+R*sin(b)];
      this.face(q,p,t,u,col,k,1);
      this.face(t,u,[x,y+h,z],[x,y+h,z],col,k,2);
      this.face(q,p,[x,y,z],[x,y,z],col,k,2);
    }
  }
  commit(cube) {
    if(this.p.length) {
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(this.uv,2));
      g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));
      g.setIndex(this.i);g.computeVertexNormals();
      const m=new THREE.Mesh(g,this.mat); m.receiveShadow=m.castShadow=!this.mat.isMeshBasicMaterial;
      this.parent.add(m);
    }
    if(this.cubes.length) {
      const m=new THREE.InstancedMesh(cube,this.mat,this.cubes.length),o=new THREE.Object3D();
      this.cubes.forEach(([x,y,z,w,h,l,col,rx,ry,rz,k],i)=>{
        o.position.set(x,y,z);o.scale.set(w,h,l);o.rotation.set(rx,ry,rz);o.updateMatrix();
        m.setMatrixAt(i,o.matrix);m.setColorAt(i,color.set(col).multiplyScalar(k));
      });
      m.receiveShadow=m.castShadow=!this.mat.isMeshBasicMaterial;
      this.parent.add(m);
    }
  }
}

function viaduct({paint:p,rock:r,light:l,random,site,cube:trainCube}) {
  const spans=[[-150,26],[-90,26], [0,53],[90,26],[150,26]];
  // Parallel arch barrels with recessed keystones and projecting imposts.
  for(const [cx,R] of spans) {
    const spring=24-R, steps=R>30?73:39;
    function arc(i,r,z) {
      const a=PI*i/steps;
      return [cx+r*cos(a),spring+r*sin(a),z];
    }
    for(let i=0;i<steps;i++) {
      const t=R+(i===(steps-1)/2?3.95:3.05);
      const k=.78+random()*.31;
      for(const sign of sides) {
        const z=sign*4.5, a=arc(i,R,z), b=arc(i+1,R,z);
        r.face(a,b,[b[0],30,z],[a[0],30,z],0xc2ae94,[.5,.5,.91,.91]);
        const f=sign*4.8;
        p.face(arc(i+.03,R,f),arc(i+.97,R,f),arc(i+.97,t,f),arc(i+.03,t,f),0xcfbea6,k);
        r.face(a,b,arc(i+1,R,f),arc(i,R,f),0x817364,.85,1);
        p.face(arc(i,t,f),arc(i+1,t,f),arc(i+1,t,z),arc(i,t,z),0x8c7861,k,2);
      }
      r.face(arc(i,R,-4.51),arc(i+1,R,-4.51),arc(i+1,R,4.51),arc(i,R,4.51),0x7f6e5a,[.93,.93,.66,.66],1);
    }
    for(const sign of sides) {
      const x=cx+sign*(R+2);
      for(const z of sides) r.face([x-2,-169,z*4.5],[x+2,-169,z*4.5],[x+2,30,z*4.5],[x-2,30,z*4.5],0xb49d84);
      r.face([x-2*sign,-169,4.5],[x-2*sign,-169,-4.5],[x-2*sign,spring,-4.5],[x-2*sign,spring,4.5],0x83715a,.84,1);
    }
  }
  for(const sign of sides) for(const [x,w] of [[58.5,10.99],[120,8],[178.5,5]]) {
    const q=sign*x;
    for(const z of sides) {
      const f=z*4.65;
      r.face([q-w/2,-169,f],[q+w/2,-169,f],[q+w/2,-3,f],[q-w/2,-3,f],0xb19e88,[.36,.36,.95,.95]);
      p.box(q,-31,5*z,w+.8,1.3,1,0x9d8a76);
      p.box(q,-80,5*z,w+1,1.6,1,0x9d8a76);
      p.box(q,-2,5*z,w+1,1.5,1.3,0xbaa992);
      p.box(q,12,4.7*z,2.5,26.7,.8,0xb7a38d);
    }
    r.box(q,-86.25,0,w-.08,166.5,8.85,0x958372);
    r.box(q,13,0,w-.06,33,8.87,0xbba488);
  }
  p.box(0,30,0,362,1,9.5,0x706252);
  p.box(0,30.85,0,362,.9,10.4,0xd5c5ae);
  p.box(0,31.45,0,362,.4,9.8,0x776351);
  for(const d of sides) {
    p.box(0,31.88,d*.78,362,.23,.18,0x424b51);
    p.box(0,31.9,d*4.63,362,.6,.62,0xa5927a);
    for(const h of [32.55,33])p.box(0,h,d*4.7,362,.11,.12,iron);
    for(let x=-180;x<=180;x+=3)p.box(x,32.4,d*4.7,.13,1.3,.13,iron);
  }
  for(let x=-180;x<180;x+=1.2)p.box(x,31.7,0,.32,.16,3,wood);
  // Catenary and tension arms above an alpine electric passenger train.
  for(let x=-180;x<=180;x+=30) {
    p.box(x,35.45,-3,.23,7.9,.2,iron);
    p.box(x,38.2,-.7,.15,.18,4.7,iron);
    p.beam([x,36.4,-3],[x,38.2,.2],.1,iron);
    p.box(x,37.8,0,.13,.88,.13,iron);
  }
  p.box(0,37.38,0,360,.063,.063,iron);
  // Short avalanche galleries carry the tracks into both cliff faces.
  for(const sign of sides) {
    for(const side of sides) {
      r.box(97*sign,35.7,3.84*side,27,8.35,1.61,0x84786c);
      p.box(83.49*sign,35.12,3.89*side,.42,7.1,1.89,0xb09e8d);
      p.box(83.68*sign,34.83,2.91*side,.51,6.49,1.45,0x161e20);
      p.box(83.18*sign,34.3,3.46*side,.17,.79,.36,0xd8b870);
      l.box(83.05*sign,36.3,3.42*side,.18,.19,.59,0xffcf84,0,0,0,2);
    }
    r.box(97*sign,39.2,0,27,2,8.57,0x958a7d);
    p.box(83.3*sign,39.31,0,.92,1.91,9.71,0xc3b6a2);
    p.box(83.82*sign,37.81,0,1,1.13,5.67,0x1f2320);
    p.box(84.56*sign,34.71,0,.53,6.43,4.67,0x0f161a);
    p.box(96*sign,40.55,0,27,.66,10.5,0x756b5f);
  }
  const train=new THREE.Group();
  train.name='WF / Glacier express';
  site.add(train);
  const paintTrain=new Batch(train,p.mat),lightTrain=new Batch(train,l.mat);
  for(let j=-3;j<=3;j++) {
    const x=j*19.7+8, end=abs(j)===3;
    paintTrain.box(x,32.75,0,19.72,1.1,2.48,0x1d1d21);
    for(const d of sides) paintTrain.box(x+d*6,32.37,0,4,.8,2.85,0x1a2022);
    paintTrain.box(x,34.23,0,19.23,2.96,3,0xe11e21);
    paintTrain.box(x,35.85,0,18.67,.34,2.83,0xb9b7af);
    paintTrain.box(x,36.13,0,12,.38,2,iron);
    for(const d of sides) {
      paintTrain.box(x,33.51,1.52*d,19.28,.22,.06,cream);
      paintTrain.box(x,34.71,1.52*d,17.6,1.39,.04,0x1d2734);
      for(let w=-3;w<=3;w++) {
        paintTrain.box(x+w*1.94,34.72,1.55*d,1.74,1.2,.04,0x4d6676);
        paintTrain.box(x+w*1.94,35.16,1.57*d,1.72,.17,.04,0x748c99);
      }
      for(const side of sides) {
        paintTrain.box(x+side*7.95,34.12,1.565*d,1.69,2.6,.08,0xd4c7a9);
        paintTrain.box(x+side*7.95,34.67,1.62*d,1.2,1.1,.05,0x293945);
      }
    }
    if(end) {
      const dir=Math.sign(j), cab=x+9.66*dir;
      paintTrain.box(cab,34.7,0,.16,1.4,2.56,0x222f39);
      for(const d of sides)lightTrain.box(cab,33.35,d,.2,.38,.45,0xffdf95,0,0,0,3);
      paintTrain.beam([x,36.28,0],[x+1.1,36.9,0],.13,iron);
      paintTrain.beam([x+1.1,36.9,0],[x-.21,37.35,0],.13,iron);
    }
  }
  paintTrain.commit(trainCube);
  lightTrain.commit(trainCube);
  const collision=(x,y,z)=>{
    if(abs(z)>5.7||abs(x)>181||y>41.3||y< -169)return null;
    if(y>33.45) {
      if(abs(x)>82.6&&abs(x)<110&&y<41.3)return '铁路隧道';
      return abs(z)<2&&x-train.position.x>-62&&x-train.position.x<78&&y<36.8 ? '列车':null;
    }
    if(y>29.3)return '高架铁路';
    for(const [cx,R] of spans) {
      const dx=abs(x-cx);
      if(dx<R-.65 && y<24-R+sqrt((R-.65)**2-dx*dx))return null;
    }
    return '石拱桥';
  };
  collision.update=time=>{train.position.x=((time/29.75+.5)%1-.5)*360;};
  return collision;
}

function tunnelBore({paint:p,concrete:c,light:l,lining:m,site,glow,random,origin:{radius:R,length:L}}) {
  const N=80, angle=2*PI/N;
  const point=(a,d,z)=>[d*cos(a),d*sin(a),z];
  const outer=R+4.4;
  function band(batch,a,b,inner,outer,z,color,shade=1) {
    batch.face(point(a,inner,z),point(a,outer,z),point(b,outer,z),point(b,inner,z),color,shade);
  }
  function sleeve(batch,a,b,d,z,Z,color,shade=1) {
    const unwrapped=batch.uv.length;
    batch.face(point(a,d,z),point(b,d,z),point(b,d,Z),point(a,d,Z),color,shade);
    batch.uv.splice(unwrapped,8,a*d/8,z/8,b*d/8,z/8,b*d/8,Z/8,a*d/8,Z/8);
  }
  const intervals=Math.max(1,Math.round(L/10)), period=L/intervals;
  for(let i=0;i<N;i++) {
    const a=i*angle,b=a+angle;
    for(const end of sides) {
      const z=end===1?0:-L;
      const f=z+end*1.55;
      const square=(t)=>{
        const len=min((R+9)/abs(cos(t)),(R+7.2)/abs(sin(t)));
        return point(t,len,z+end*.7);
      };
      // Deep reveals on a concrete portal with black and yellow clearance gauge.
      c.face(square(a),square(b),point(b,outer-.05,z+end*.7),point(a,outer-.05,z+end*.7),0xb1aaa0,.9+random()*.1);
      sleeve(c,a,b,outer,z-end*.4,f,0xaaa294);
      band(p,a,b,R+.55,outer,f,0x464648);
      band(c,a+.0007,b-.0007,R+.55,outer,f+.01*end,0xcdc4b4,.8+random()*.22);
      band(p,a,b,R, R+.58,f,0x292c2f);
      band(p,a,b,R+.58,R+1.42,f+.02*end,i%2?0xe8a11e:0x292829);
      if(i%10!==9) band(l,a+.002,b-.002,R+.18,R+.36,f+.03*end,0xffcb7a,2.65);
      sleeve(m,a,b,R+.18,f,z,0x474754);
      band(p,a,b,R,R+.2,z,iron);
    }
    for(let j=0;j<intervals;j++) {
      const z=-period*j,Z=z-period;
      // Bake reflected work lights into each bay. This avoids dozens of point lights.
      const lit=(t,s)=>{
        const f=Math.pow(abs(sin(2*t)),14);
        const daylight=1.6*Math.exp(-min(-s,L+s)/7.2);
        return .24+.16*(.5+.5*sin(t))+.49*f+daylight;
      };
      const k=.86+random()*.19;
      sleeve(m,a,b,R+.61,z,Z,0x65738b,k*.59);
      const z0=z-.16,z1=Z+.16,h=(z0+z1)*.5;
      for(const [u,v,d,e] of [[z0,h,.87,1.27],[h,z1,1.27,.87]]) {
        sleeve(m,a+.00055,b-.00055,R+.52,u,v,0x5f6c7c,[lit(a,u)*d*k,lit(b,u)*d*k,lit(b,v)*e*k,lit(a,v)*e*k]);
      }
      if(Math.abs(Math.sin(a+.5*angle)+1)>.03)for(const u of [z-.06,Z+.06]) band(m,a,b,R+.1,R+.65,u,0x43566e,.8);
      if(Math.abs(Math.sin(a+.5*angle)+1)>.03) {
        sleeve(m,a,b,R+.1,z-.06,z-.2,0x647180);
        sleeve(m,a,b,R+.1,Z+.2,Z+.06,0x354859);
      }
      if(j%3===0&&i%10!==9&&Math.abs(Math.sin(a+.5*angle)+1)>.03) {
        sleeve(l,a,b,R+.045,z,z-.11,0x9cdaef,1.35);
      }
    }
  }
  for(const end of sides) {
    const f=end===1?1.52:-L-1.52;
    for(const sign of sides) {
      c.box(sign*(R+7.1),-1,f-1.6*end,4.5,2*R+13.3,4.5,0xa79f96);
      c.box(sign*(R+7.1),-1,f-5.1*end,5.2,2*R+13.3,9.1,0x87827c);
      p.box(sign*(R+7.12),-1,f+.71*end,.86,2*R+10,.18,0x4b4844);
      for(let j=-1;j<=1;j++) {
        l.box(sign*(R+7.12),j*R*.62,f+.89*end,.32,5,.16,0xff9b34,0,0,0,3.1);
        glow(sign*(R+7.12),j*R*.62,f+end,0xff8222,5,.46);
      }
    }
    c.box(0,-R-6.4,f-2.5*end,2*R+20,2.63,5.17,0x87837c);
    c.box(0,R+7.1,f-.6*end,2*R+20,1.58,4.3,0xb4b0ad);
    p.box(0,R+6.13,f+.42*end,2*R+18,.4,.68,0x494b48);
    p.box(0,R+5.38,f+.13*end,13.3,2.7,.42,0x273339);
    // Physical portal designation in simple stencil geometry.
    for(const x of [-4.7,4.7]) {
      l.beam([x-.57,R+5.92,f+.36*end],[x,R+5.05,f+.36*end],.23,0x6effc3,.15,2.4);
      l.beam([x+.57,R+5.92,f+.36*end],[x,R+5.05,f+.36*end],.23,0x6effc3,.15,2.4);
    }
    if(typeof document!=='undefined') {
      const canvas=document.createElement('canvas');
      canvas.width=512;canvas.height=128;
      const ctx=canvas.getContext('2d');
      ctx.fillStyle='#233336';ctx.fillRect(0,0,512,128);
      ctx.fillStyle='#fff3de';ctx.font='bold 78px Arial';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillText('T-07',256,70);
      const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
      const sign=new THREE.Mesh(new THREE.PlaneGeometry(8.4,2.1),new THREE.MeshBasicMaterial({map:tex}));
      sign.position.set(0,R+5.36,f+.375*end);sign.rotation.y=end===1?0:PI;site.add(sign);
    }
  }
  for(const d of sides) {
    // Amber emergency strips at waist height, white work lights overhead.
    for(const t of [0,.055,-.055,-.42,-.45]) {
      const a=d<0?PI-t:t;
      sleeve(m,a-.011,a+.011,R+.07,0,-L,0x262c36);
      sleeve(l,a-.0037,a+.0037,R+.05,0,-L,t===0?0xffa740:0x9bacc6,t===0?2.05:.68);
    }
    for(let j=0;j<intervals;j++) {
      const z=-(j+.5)*period;
      for(const i of [1,-1]) {
        const a=d>0?i*PI/4:PI-i*PI/4;
        sleeve(m,a-.031,a+.031,R+.05,z+period*.4,z-period*.4,0x17202f);
        sleeve(l,a-.012,a+.012,R+.015,z+period*.37,z-period*.37,i>0?0xf9fcff:0xbbe7fa,i>0?4:1.65);
        glow(R*cos(a),R*sin(a),z,i>0?0xd7efff:0x80c2ff,i>0?6:4,.36);
      }
      // Repeated guide chevrons and maintenance recesses.
      for(const u of [-1.1,0,1.1]) for(const k of sides) {
        const a=d>0?.16:PI-.16;
        const b=a+k*.069*d;
        const pointOn=(t,Z)=>point(t,R+.025,Z+z+u);
        l.face(pointOn(a,-.51),pointOn(b,.36),pointOn(b,.86),pointOn(a,-.01),0xffac50,2.5);
      }
      if(j%2===0) {
        const a=d>0?-.24:PI+.24;
        sleeve(m,a-.102,a+.102,R+.24,z+1.31,z-1.31,0x293035);
        sleeve(m,a-.089,a+.089,R+.18,z+1.17,z-1.17,0xbb3f2b,.72);
        sleeve(l,a-.062,a-.048,R+.04,z+.8,z-.8,0xffe3a2,1.45);
      }
    }
  }
  // Shallow drainage bed and a pair of service tracks in a recess at the invert.
  const w=2*sqrt((R+.48)**2-(R+.02)**2);
  m.box(0,-R-.14,-L/2,w,.23,L,0x535962);
  for(const d of sides) {
    l.box(d*w*.38,-R-.012,-L/2,.135,.02,L,0xe2cf84,.0,0,0,.79);
    for(let j=0;j<intervals*2;j++)
      m.box(d*w*.22,-R-.017,-(j+.5)*period*.5,.09,.012,period*.32,0xced4da);
  }
  return (x,y,z)=>{
    if(z>2.2||z< -L-2.2||abs(x)>R+9.8||abs(y)>R+8.1)return null;
    return x*x+y*y>R*R?'隧道壁':null;
  };
}

function settlement(ctx,coast) {
  const {paint:p,concrete:c,light:l,random,origin,api,glow}=ctx;
  const structures=[], shadows=[];
  const ground=(x,z)=>api.height(x+origin.x,origin.s-z)-origin.y;
  const center=z=>api.center(origin.s-z)-origin.x;
  // Reconstruct the terrain's piecewise-planar mesh under foundations. This keeps
  // baked contact shadows attached to sloping ground when flying at roof level.
  function shadow(x,z,w,d,reach=2) {
    const width=w*.57+reach+2,depth=d*.57+reach*.5+3;
    const cx=x+reach,cz=z+reach*.48,ax=origin.x+cx,as=origin.s-cz;
    const start=Math.floor((as-depth)/5)*5,stop=Math.ceil((as+depth)/5)*5;
    const offset=ax-api.center(as),span=width+depth*.5;
    const columns=[];
    for(let r=-240;r<=240;r+=r>=-90&&r<90?2.5:5) {
      if(abs(r-offset)<span+7)columns.push(r);
    }
    const rows=[];
    for(let s=start;s<=stop;s+=5) {
      const row=[];
      for(const dx of columns) {
        const wx=api.center(s)+dx;
        row.push([wx-origin.x,api.height(wx,s)-origin.y+.038,origin.s-s,(wx-ax)/width,(as-s)/depth]);
      }
      rows.push(row);
    }
    shadows.push(rows);
  }
  function solid(x,y,z,w,h,d,name) {
    structures.push({x,y,z,w:w*.5+.35,h:h*.5+.35,d:d*.5+.35,name});
  }
  function room(x,z,w,d,stories,kind='home') {
    const hw=w/2,hd=d/2,church=kind==='church',keeper=kind==='keeper';
    let floor=ground(x,z), low=floor,high=floor;
    for(const a of sides) for(const b of sides) {
      const y=ground(x+a*hw,z+b*hd);
      low=min(low,y); high=max(high,y);
    }
    if(!Number.isFinite(low)||!Number.isFinite(high)||(!keeper&&high-low>max(14,w*1.12)))return false;
    floor=max(floor,high-min(1.5,.22*(high-low)));
    const base=low-3, h=stories*3.2+.65, e=floor+h, ridge=e+.36*w;
    shadow(x,z,w,d,h*.47);
    const roof=church?0x414d51:keeper?0xa8482d:[0x9a503a,0x5a5147,0x874334,0x434b50,0x804c39,0x8c4331,0x635750][Math.floor(random()*7)];
    const face=church||keeper?0xeee4ce:[0xe5e0cd,0xd9bd92,0xc5baa8,0xe9d4b7,0xbd9d82,0xdfcea9][Math.floor(random()*6)];
    const timber=keeper||church?face:random()<.45?face:0x966e51;
    c.box(x,(base+floor)/2,z,w+.35,floor-base,d+.35,0x918576);
    p.box(x,floor-.23,z,w+.62,.37,d+.62,0x5a5046);
    // Recessed basement windows face the downhill side of each terrace.
    if(floor-low>2.3) {
      const stone=ctx.rock;
      for(const side of sides) {
        const far=z+side*(hd+.21),edge=x+side*(hw+.21);
        for(let n=0;n<(floor-low-1.35)/3.2;n++) {
          const yp=floor-2-3.2*n;
          for(const j of [-1,0,1]) {
            if(yp>ground(x+w*j*.3,far))
              p.box(x+w*j*.3,yp,far,1.37,1.22,.18,0x3e3c36);
            if(yp>ground(edge,z+d*j*.3))
              p.box(edge,yp,z+d*j*.3,.18,1.24,1.41,0x413d39);
          }
        }
        stone.face([x-hw-.17,base,far],[x+hw+.17,base,far],[x+hw+.17,floor,far],[x-hw-.17,floor,far],0x9a8872,[.3,.3,1,1]);
        stone.face([edge,base,z-hd-.17],[edge,base,z+hd+.17],[edge,floor,z+hd+.17],[edge,floor,z-hd-.17],0x998778,[.36,.36,1,1],1);
      }
    }
    p.box(x,floor+h*.5,z,w,h,d,face);
    if(stories>=2&&timber!==face)p.box(x,floor+3.35+(h-3.35)*.5,z,w+.2,h-3.35,d+.2,timber);
    const tilt=Math.atan(.72);
    for(const sign of sides) {
      const end=z+sign*hd;
      p.face([x-hw,e,end],[x+hw,e,end],[x,ridge,end],[x,ridge,end],timber,.88);
      p.box(x+sign*(hw+.83)/2,ridge-.36*(hw+.83),z,(hw+.9)/cos(tilt),.37,d+1.7,roof,0,0,-sign*tilt);
      p.box(x+sign*(hw+.81),e-.57,z,.17,.26,d+1.9,wood);
      p.box(x+sign*(hw+.11),e-.46,z,.19,.58,d+.44,0x422f22);
      // Ridges divide the long roof planes into overlapping tile courses.
      if(abs(x-center(z))<94)for(let i=1;i<=6;i++) {
        const dx=(hw+.68)*i/7;
        p.box(x+sign*dx,ridge-.72*dx+.235,z,.084,.094,d+1.67,roof,0,0,0,.61);
      }
      p.box(x+sign*(hw-.17),e-.26,z,.48,.5,d+.8,wood);
      if(sign===1)p.box(x,ridge+.15,z,.36,.33,d+2,roof);
      p.box(x,e+1.27,end+sign*.1,1.03,1.1,.22,0x303337);
      if(!church&&!keeper){
        p.box(x,e+.08,end+sign*.16,w+.46,.21,.34,wood);
        for(const j of sides)p.box(x+j*hw*.92,floor+h*.5,end+sign*.16,.23,h,.28,wood);
      }
    }
    if(!church) {
      const chimney=x+hw*.48;
      p.box(chimney,ridge-.67,z-hd*.52,.91,3.73,1,0xcbb3a0);
      p.box(chimney,ridge+1.23,z-hd*.52,1.23,.19,1.29,0x463937);
    }
    const detail=abs(x-center(z))<96, glass=0x34424b;
    for(let i=0;i<stories;i++) {
      const y=floor+1.85+i*3.2;
      for(const side of sides) {
        for(let j=-1;j<=1;j++) {
          const q=x+j*w*.31,front=z+side*(hd+.12),door=i===0&&j===0;
          if(random()<.09&&!door)l.box(q,y,front,1.3,1.62,.18,0xeab676,0,0,0,.78);
          else p.box(q,door?y-.49:y,front,door?1.6:1.33,door?2.7:1.62,.18,door?wood:glass);
          if(detail||church) {
            p.box(q,y+.84,front+side*.12,1.65,.14,.24,wood);
            if(!door)p.box(q,y,front+side*.115,.093,1.61,.1,cream);
          }
        }
        for(let j=0;j<4;j++) {
          const q=z+d*(j-1.5)/4;
          p.box(x+side*(hw+.13),y,q,.16,church?2.67:1.7,church?1.46:1.2,glass);
          if(detail)p.box(x+side*(hw+.25),y-.87,q,.28,.145,1.57,wood);
        }
      }
      if(i>0&&!church&&!keeper) {
        const side=x>center(z)?-1:1;
        p.box(x+side*(hw+.72),y-1.39,z,1.7,.21,d-.5,wood);
        p.box(x+side*(hw+1.45),y-.99,z,.11,.74,d-.5,0x63412f);
        p.box(x+side*(hw+1.45),y-.42,z,.16,.16,d-.44,0x4b3429);
        if(detail)for(let j=0;j<8;j++)p.box(x+side*(hw+1.46),y-.96,z+(j-3.5)*(d-.8)/7,.19,1.07,.19,wood);
        p.box(x,y-1.49,z,w+.47,.23,d+.42,wood);
      }
    }
    solid(x,(e+base)/2,z,w+1.2,e-base,d+1.1,church?'教堂':'山间房屋');
    solid(x,(ridge+e)/2,z,w*.67,ridge-e,d+.86,'屋顶');
    if(church) {
      const q=z+hd,head=floor+22;
      p.box(x,floor+10.6,q,6.7,22,6.8,0xf1e1bc);
      p.box(x,head-.55,q,7.52,.9,7.52,wood);
      p.box(x,head-6.9,q,7.05,.43,7.05,0x998a72);
      for(const side of sides)for(const off of [-1.1,1.1]) {
        p.box(x+side*3.39,head-3.7,q+off,.17,3.7,1.06,iron);
        p.box(x+off,head-3.7,q+side*3.44,1.06,3.7,.16,iron);
      }
      p.tower(x,head,q,5.56,2.67,3.64,0x455253,8);
      p.tower(x,head+3.63,q,2.69,.06,13.33,0x39464b,8);
      p.box(x,head+17.95,q,.23,4,.23,0xb49142);
      p.box(x,head+18.5,q,2,.2,.24,0xb49142);
      solid(x,head-11,q,6.83,22,6.93,'钟楼');
      solid(x,head+8.5,q,4.55,17,4.55,'钟楼尖顶');
    }
    return true;
  }

  if(!coast) {
    for(const side of sides) {
      for(let lane=0;lane<4;lane++)for(let j=0;j<17;j++) {
        const church=side===-1&&lane===0&&j===8,inn=side===1&&lane===0&&j===11;
        if(!church&&!inn&&random()>(lane>1?.46:.72))continue;
        const z=church?0:250-j*31+7*(random()-.5);
        const x=center(z)+side*(lane*36+47+random()*10);
        if(abs(x)>185&&!church&&!inn)continue;
        if(church)room(x,z,13,20,3,'church');
        else if(inn)room(x,z,19,17,4,'inn');
        else room(x,z,9+random()*6,10+random()*7,1+Math.floor(random()*3));
      }
    }
  } else {
    const y=ground(0,0), red=0xbc3528, white=0xf6ead4;
    shadow(0,0,16,16,9);
    p.tower(0,y-1.52,0,8.9,8.9,2.59,0x9f9885,40);
    p.tower(0,y+1.07,0,8.91,8.91,.22,0x575249,40);
    for(let i=0;i<40;i++) {
      const a=i*PI/20,b=(i+1)*PI/20;
      p.box(8.6*cos(a),y+1.98,8.6*sin(a),.106,1.44,.106,iron);
      p.beam([8.6*cos(a),y+2.62,8.6*sin(a)],[8.6*cos(b),y+2.62,8.6*sin(b)],.146,iron);
    }
    // Tapered masonry tower with cast-iron galleries and glazed lantern room.
    c.tower(0,y-15,0,8.3,7.5,16,0x92887b,40);
    c.tower(0,y+.94,0,6.4,6.16,1.8,0x4b5151,40);
    for(let i=0;i<5;i++) {
      const h=y+2.7+i*5.7,r=5.65-i*.41;
      c.tower(0,h,0,r,r-.41,5.72,i%2?red:white,40);
      p.tower(0,h-.16,0,r+.1,r+.1,.25,i%2?red:white,40,.8);
      for(const side of sides) {
        p.box(0,h+2.55,side*(r-.19),1.14,2.05,.35,0x20303c);
        p.box(0,h+3.66,side*(r-.1),1.38,.18,.5,0x7d7062);
        p.box(side*(r-.16),h+2.55,0,.31,2.05,1.14,0x26343c);
      }
    }
    const top=y+31.2;
    p.tower(0,top-.3,0,3.61,4.82,1.15,white,40);
    p.tower(0,top+.84,0,5.1,5.1,.49,iron,40);
    p.tower(0,top+1.32,0,3,3,1.1,red,32);
    p.tower(0,top+2.41,0,2.77,2.77,3.92,0x374042,32);
    l.tower(0,top+2.64,0,2.85,2.85,3.36,0xffdd9b,32,2.87);
    for(let i=0;i<36;i++) {
      const a=i*PI/18,b=(i+1)*PI/18;
      if(i%3===0)p.box(2.94*cos(a),top+4.38,2.94*sin(a),.27,4.3,.27,iron);
      p.box(4.76*cos(a),top+1.98,4.76*sin(a),.09,1.52,.09,iron);
      for(const h of [2.1,2.68])p.beam([4.76*cos(a),top+h,4.76*sin(a)],[4.76*cos(b),top+h,4.76*sin(b)],.093,iron);
    }
    p.tower(0,top+6.29,0,3.56,3.56,.33,0x762a22,32);
    p.tower(0,top+6.59,0,3.37,.26,2.46,red,32);
    p.tower(0,top+8.96,0,.19,.085,3.73,iron,12);
    for(let i=0;i<4;i++)glow(cos(i*PI/2)*3,top+4.37,sin(i*PI/2)*3,0xffbb60,14,.48);
    const inland=origin.x>api.center(origin.s)?1:-1;
    room(inland*15.7,5.6,11,13,2,'keeper');
    room(inland*10.6,-10.9,8,8,1,'keeper');
    solid(0,y-7,0,12,17,12,'海角基座');
    solid(0,y+16,0,8.7,31,8.7,'灯塔');
    solid(0,top+4,0,8.6,9,8.6,'灯室');
  }
  const collision=(x,y,z)=>{
    if(abs(z)>300||abs(x)>max(280,abs(center(z))+200))return null;
    for(const b of structures)
      if(abs(z-b.z)<b.d&&abs(x-b.x)<b.w&&abs(y-b.y)<b.h)return b.name;
    return null;
  };
  if(shadows.length) {
    const geo=new THREE.BufferGeometry(),coords=[],uv=[],index=[];
    for(const rows of shadows) {
      const n=rows[0].length-1;
      for(let j=0;j<rows.length;j++)for(let i=0;i<=n;i++) {
        const k=coords.length/3;
        const [x,y,z,u,v]=rows[j][i];coords.push(x,y,z);uv.push(u,v);
        if(i>0&&j>0)index.push(k-n-2,k-1,k,k-n-2,k,k-n-1);
      }
    }
    geo.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(index);
    const shadowMat=new THREE.ShaderMaterial({
      side:THREE.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
      vertexShader:'varying vec2 q; varying float d; void main(){q=uv;vec4 p=modelViewMatrix*vec4(position,1.); d=-p.z;gl_Position=projectionMatrix*p;}',
      fragmentShader:'varying vec2 q; varying float d; void main(){float a=1.-smoothstep(.54,1.,pow(dot(pow(abs(q),vec2(6.)),vec2(1.)),1./6.)); gl_FragColor=vec4(.006,.014,.023,.55*a*(1.-smoothstep(230.,740.,d)));}'
    });
    ctx.site.add(new THREE.Mesh(geo,shadowMat));
  }
  collision.occupied=(x,z)=>abs(z)<300&&structures.some(b=>abs(z-b.z)<b.d+3.5&&abs(x-b.x)<b.w+3.5);
  return collision;
}

export function createLandmarks(scene,api) {
  const stone=surfaceMap(true), grit=surfaceMap(false), cube=new THREE.BoxGeometry();
  cube.setAttribute("color",new THREE.Float32BufferAttribute(new Float32Array(cube.attributes.position.count*3).fill(1),3));
  const options={side:THREE.DoubleSide,vertexColors:true};
  const materials={
    paint:new THREE.MeshStandardMaterial({...options,roughness:.79,metalness:.045}),
    rock:new THREE.MeshStandardMaterial({...options,roughness:.94,map:stone}),
    concrete:new THREE.MeshStandardMaterial({...options,roughness:.92,map:grit}),
    light:new THREE.MeshBasicMaterial(options),
    lining:new THREE.MeshBasicMaterial({...options,map:grit})
  };
  const pixels=new Uint8Array(64*64*4);
  for(let i=0;i<4096;i++) {
    const t=hypot(i%64-31.5,Math.floor(i/64)-31.5)/32;
    pixels.set([255,255,255,255*max(0,1-t)**3],i*4);
  }
  const glowMap=new THREE.DataTexture(pixels,64,64);
  glowMap.magFilter=glowMap.minFilter=THREE.LinearFilter;
  glowMap.needsUpdate=true;
  const tests=[],random=randomStream(2209);
  for(const [key,build] of [['bridge',viaduct],['tunnel',tunnelBore],['town',c=>settlement(c,false)],['lighthouse',c=>settlement(c,true)]]) {
    const origin=api[key];
    if(!origin)continue;
    const site=new THREE.Group();
    site.name='WINGFALL / '+key;
    site.position.set(origin.x,origin.y,-origin.s);
    const halos=new Map();
    function glow(x,y,z,col,size,k) {
      const id=col+':'+size;
      if(!halos.has(id))halos.set(id,{points:[],size,col,k});
      halos.get(id).points.push(x,y,z);
    }
    const batches={};
    for(const [name,mat] of Object.entries(materials))batches[name]=new Batch(site,mat);
    const test=build({...batches,origin,site,glow,api,random,cube});
    for(const batch of Object.values(batches))batch.commit(cube);
    for(const {points,size,col,k} of halos.values()) {
      const geom=new THREE.BufferGeometry();
      geom.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
      const mat=new THREE.PointsMaterial({map:glowMap,size:size*1.72,color:col,transparent:true,opacity:k,blending:THREE.AdditiveBlending,depthWrite:false});
      site.add(new THREE.Points(geom,mat));
    }
    tests.push({origin,test});
    scene.add(site);
  }
  function hit(x,y,z) {
    for(const {origin,test} of tests) {
      const result=test(x-origin.x,y-origin.y,z+origin.s);
      if(result)return result;
    }
    return null;
  }
  hit.update=time=>{for(const {test} of tests)test.update?.(time);};
  hit.occupied=(x,s)=>tests.some(({origin,test})=>test.occupied?.(x-origin.x,origin.s-s));
  return hit;
}
