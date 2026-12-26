import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {clamp,TAU} from './soil.js';

const N=60, W=25, SIDES=10;
const X=new T.Vector3(1,0,0);
const signal=()=>new Float32Array(N+1);
const cover=(s,x,z)=>Math.abs(x)<s.width*.5&&Math.abs(z)<s.depth*.5;

// Rigid spine and moulded two-shot grip. Origin is the middle of the lip,
// with +X along the blade, +Y out of the surface and +Z across the stroke.
function hardware(){
  const body=new T.Group(),parts=new Map();
  const finish=(color,roughness,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
  const steel=finish(0xe8e8dd,.205,.81),shade=finish(0x535c5a,.32,.68);
  const rubber=finish(0x202b2a,.64),ivory=finish(0xfff5dd,.28);
  const mint=finish(0x74b8a5,.52),seal=finish(0x244d46,.48);
  const angle=-.906,grip=new T.Quaternion().setFromAxisAngle(X,angle);
  const pivot=new T.Vector3(0,5.6,-1.08);
  const bump=new Uint8Array(256*256);
  let state=314152;
  for(let j=0;j<bump.length;j++){
    state=1664525*state+1013904223|0;
    bump[j]=state>>>24;
  }
  const tex=new T.DataTexture(bump,256,256,T.RedFormat);
  tex.needsUpdate=true;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.minFilter=tex.magFilter=T.LinearFilter;
  mint.bumpMap=tex;mint.bumpScale=.032;
  steel.bumpMap=tex;steel.bumpScale=.005;
  function add(geo,mat,held=false){
    if(held){geo.applyQuaternion(grip);geo.translate(pivot.x,pivot.y,pivot.z)}
    if(!parts.has(mat))parts.set(mat,[]);
    parts.get(mat).push(geo.index?geo.toNonIndexed():geo);
  }
  const box=(w,h,d,r,x,y,z,m,held=false)=>add(new RoundedBoxGeometry(w,h,d,3,r).translate(x,y,z),m,held);
  const lathe=(m,profile)=>add(new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),48),m,true);
  box(49.4,1.14,1.77,.28,0,3.9,-.95,rubber);
  box(48.6,2.05,2.34,.42,0,5.15,-.95,steel);
  box(48.36,.26,.34,.11,0,4.81,.214,shade);
  box(48.16,.46,.48,.19,0,5.85,.10,steel);
  box(47.75,.28,.61,.13,0,6.2,-1.19,steel);
  for(const sign of [-1,1]){
    box(1.31,2.53,2.75,.44,sign*23.76,5.02,-.95,seal);
    box(1.42,.84,2.69,.23,sign*23.76,5.24,-.84,mint);
    box(7.7,1,2.69,.35,sign*7.68,5.88,-.91,steel);
    for(const x of [6.5,10.2]){
      add(new T.CylinderGeometry(.66,.74,.34,18).translate(x*sign,6.5,-.91),shade);
      add(new T.CylinderGeometry(.52,.62,.19,18).translate(x*sign,6.69,-.91),steel);
      for(let turn=0;turn<2;turn++){
        add(new T.BoxGeometry(.83,.08,.145).rotateY(turn*Math.PI/2+.23).translate(x*sign,6.79,-.91),shade);
      }
    }
  }
  box(10.5,3.2,3.85,1.07,0,5.39,-1.04,ivory);
  lathe(ivory,[[0,0],[3.53,0],[4.35,1.77],[4.41,3.5],[3.61,6],[3.37,9.65],[0,9.65]]);
  lathe(steel,[[3.77,5.74],[3.83,5.85],[3.71,6.53],[3.39,6.64]]);
  lathe(seal,[[3.32,9.1],[3.57,9.37],[3.64,11.2],[3.32,12]]);
  lathe(mint,[[3.33,10.47],[3.76,10.68],[3.96,11.63],[3.9,13.81],[3.62,16.7],
    [3.91,21.7],[4.16,28.4],[4.13,32.82],[4.36,35.06],[4.18,36.32],[3.86,36.7]]);
  lathe(seal,[[3.86,36.5],[4.15,36.55],[4.14,37.3],[3.65,37.5]]);
  lathe(ivory,[[3.83,37.14],[4.02,37.26],[4.21,38.54],[3.75,39.88],[2.75,40.1],[0,40.1]]);
  for(let j=0;j<5;j++){
    const y=12.44+j*.83,r=3.995-j*.057;
    lathe(seal,[[r-.08,y-.19],[r+.035,y-.087],[r+.035,y+.087],[r-.08,y+.19]]);
  }
  for(let j=0;j<6;j++){
    const rim=new T.TorusGeometry(4.107,.143,6,24,1.45);
    add(rim.rotateZ(.846).rotateX(Math.PI*.5).translate(0,26.56+j*1.18,0),seal,true);
  }
  add(new T.TorusGeometry(2.79,.94,12,44).translate(0,42.72,0),ivory,true);
  add(new T.TorusGeometry(1.91,.26,8,44).translate(0,42.72,.16),seal,true);
  for(const [material,geos] of parts)body.add(new T.Mesh(mergeGeometries(geos),material));
  return body;
}

// A spring-loaded silicone skirt and the liquid ridge use the same stations
// along the blade. Only the profile changes from one frame to the next.
function strip(num,wet){
  const g=new T.BufferGeometry(),indices=[];
  const add=(name,size)=>g.setAttribute(name,new T.BufferAttribute(new Float32Array((N+1)*num*size),size).setUsage(T.DynamicDrawUsage));
  add('position',3);add('normal',3);
  if(wet)add('liquid',4);
  for(let j=0;j<N;j++)for(let k=0;k<num-1;k++){
    const a=j*num+k,b=a+num;
    indices.push(a,a+1,b,b,a+1,b+1);
  }
  g.setIndex(indices);
  return g;
}

const rubberShape=[[1,-1.72],[.70,-1.04],[.26,-.49],[0,-.14],[0,.17],[.28,.35],[.71,.03],[1,-.2]];
export class Squeegee {
  constructor(scene){
    this.scene=scene;this.rigid=hardware();
    this.lip=new T.Mesh(strip(rubberShape.length,false),
      new T.MeshStandardMaterial({color:0x26332f,roughness:.57,side:T.DoubleSide}));
    this.rigid.visible=this.lip.visible=false;this.lip.frustumCulled=false;
    scene.add(this.rigid,this.lip);
    this.mass=signal();this.soap=signal();this.oil=signal();
    this.delta=signal();this.surf=signal();
    this.slot=[0,0];this.side=1;this.contact=null;
    this.heading=0;this.flex=0;
    this.accept=(x,m,f,o)=>{
      const j=clamp(Math.round((x/this.pose.w+1)*N*.5),0,N);
      this.load(j,m,f,o);
    };
  }
  load(j,v,f,o){
    if(v<.00001)return;
    const total=this.mass[j]+v;
    this.soap[j]+=(f-this.soap[j])*v/total;
    this.oil[j]+=(o-this.oil[j])*v/total;
    this.mass[j]=total;
  }
  release(s,final){
    const a=this.contact;
    if(!a)return;
    if(final&&this.runoff&&!s.done){
      // When the lip lifts, gravity breaks the narrow line into separate beads.
      let sum=0,soap=0,oil=0;
      for(let j=0;j<=N;j++){
        sum+=this.mass[j];soap+=this.mass[j]*this.soap[j];oil+=this.mass[j]*this.oil[j];
        if(j%4!==3&&j<N)continue;
        if(sum>.12){
          const x=(2*(j-1.5)/N-1)*a.w,d=this.side*(1.14+.52*Math.random());
          this.runoff.shed(s,a.x+x*a.ax-d*a.az,a.z+x*a.az+d*a.ax,
            clamp(Math.cbrt(sum*.45),.21,1.67),4*a.az,3+6*a.ax,soap/sum,oil/sum);
        }
        sum=soap=oil=0;
      }
    }
    this.mass.fill(0);this.soap.fill(0);this.oil.fill(0);
    this.slot.fill(0);this.contact=null;
    if(this.ridge)this.ridge.visible=false;
  }
  update(hand,s,p,yaw,enabled){
    const wet=this.runoff=hand.runoff;
    if(this.contact&&(!enabled||!p.active||s.soil!==this.layer||this.contact.stroke!==p.stroke))
      this.release(s,this.layer===s.soil);
    this.rigid.visible=this.lip.visible=!!enabled;
    if(!enabled){p.bladeLoad=0;return}
    hand.group.visible=hand.pointer.visible=false;
    const last=this.contact;
    this.layer=s.soil;
    const dx=last?p.x-last.x:0,dz=last?p.z-last.z:0,dist=Math.hypot(dx,dz);
    if(!last)this.heading=yaw-.173;
    if(dist>.015){
      const target=Math.atan2(dx,dz)-.173;
      const turn=Math.atan2(Math.sin(2*(target-this.heading)),Math.cos(2*(target-this.heading)))*.5;
      this.heading+=clamp(turn,-.22,.22)*clamp(dist/3.1);
    }
    const ax=p.bladeXX=Math.cos(this.heading),az=p.bladeXZ=-Math.sin(this.heading);
    const x=p.bladeX=p.x,z=p.bladeZ=p.z,w=p.bladeHalf=W*p.range;
    const pose=this.pose={x,z,ax,az,w,h:1.8*p.range+.38,stroke:p.stroke};
    hand.tip.set(x,s.floorAt(x,z),z);
    if(!p.active){p.bladeLoad=0;return}
    const normal=dz*ax-dx*az;
    if(Math.abs(normal)>.008)this.side=Math.sign(normal);
    // Sample the liquid layer BEFORE soil.contact removes the swept pixels.
    let carried=0;
    wet?.sweep(last,pose,this.accept);
    for(let j=0;j<=N;j++){
      const a=(2*j/N-1)*w;
      const velocity=last?normal+(az-last.az)*a*ax-(ax-last.ax)*a*az:0;
      const travel=last?Math.abs(velocity):pose.h*2;
      // The centre has already been dried by the previous substep. Sample
      // the newly intersected strip of film at this station's leading edge.
      const offset=Math.sign(velocity)*Math.max(.0,pose.h-travel*.45);
      const u=x+ax*a-az*offset,v=z+az*a+ax*offset;
      if(!cover(s,u,v))continue;
      const k=s.cell(u,v),soap=s.soil.foam[k],oil=s.soil.oil[k];
      const area=travel*w*2/N;
      this.load(j,area*(.068*s.soil.water[k]+.104*soap+.027*oil),soap,oil);
      carried+=this.mass[j];
    }
    p.bladeLoad=clamp(carried/(N*.87));
    this.contact=pose;
  }
  flow(s,p,dt){
    const a=this.contact,m=this.mass,d=this.delta,n=this.soap,o=this.oil;
    // Tangential gravity drains to the lower tip. The thin film is also
    // dragged along the channel by the blade's tangential motion.
    const gravity=(s.wall||s.window)?Math.sign(a.az)*Math.sqrt(Math.abs(a.az))*58:0;
    const sweep=p.speed*(p.dirX*a.ax+p.dirZ*a.az)*25;
    const v=gravity-sweep,spacing=a.w*2/N;
    const steps=Math.ceil(dt*(Math.abs(v)+13)/(spacing*.62));
    const step=dt/Math.max(1,steps);
    for(let q=0;q<steps;q++){
      d.fill(0);
      for(let j=0;j<=N;j++){
        if(m[j]<.0001)continue;
        const side=Math.sign(v),slip=clamp(Math.abs(v)*step/spacing)*m[j],next=j+side;
        d[j]-=slip;
        if(next<0||next>N)this.slot[side>0?1:0]+=slip;
        else if(slip>0){
          d[next]+=slip;
          const k=slip/(m[next]+slip);
          n[next]+=(n[j]-n[next])*k;o[next]+=(o[j]-o[next])*k;
        }
        // The curvature gradient equalises adjacent sections of the meniscus.
        for(const adj of [j-1,j+1]){
          if(adj<0||adj>N||m[adj]>=m[j])continue;
          const f=(m[j]-m[adj])*Math.min(.155,step*8);
          d[adj]+=f;d[j]-=f;
        }
      }
      for(let j=0;j<=N;j++){
        m[j]=Math.max(0,(m[j]+d[j])*(1-step*.14));
        if(m[j]>3.1){this.slot[j<N*.5?0:1]+=m[j]-3.1;m[j]=3.1}
      }
    }
    for(let i=0;i<2;i++){
      const side=i*2-1,j=i*N;
      if(this.slot[i]<.73)continue;
      const radius=Math.min(1.77,Math.cbrt(this.slot[i]));
      const x=(a.w+radius+1)*side,z=this.side*1.61;
      this.runoff?.shed(s,a.x+a.ax*x-a.az*z,a.z+a.az*x+a.ax*z,radius,
        a.ax*side*13,8+a.az*side*13,n[j],o[j]);
      this.slot[i]-=radius**3;
    }
  }
  draw(s,p){
    const a=this.pose,scale=a.w/W,edge=this.lip.geometry;
    const {ax,az}=a;
    let peak=-1e4,center=s.floorAt(a.x,a.z);
    for(let j=0;j<=N;j++){
      const t=(2*j/N-1)*a.w,x=a.x+ax*t,z=a.z+az*t;
      const y=cover(s,x,z)?s.floorAt(x,z):center;
      this.surf[j]=y;peak=Math.max(peak,y);
    }
    const base=Math.max(center,peak-1.55*scale)+(p.active?0:2.5*scale);
    this.rigid.position.set(a.x,base,a.z);
    this.rigid.rotation.y=this.heading;this.rigid.scale.setScalar(scale);
    const e=edge.attributes.position;
    for(let j=0;j<=N;j++){
      const t=(2*j/N-1)*a.w;
      for(let k=0;k<rubberShape.length;k++){
        const [v,z]=rubberShape[k],flex=this.flex*(1-v)*Math.sin(v*Math.PI);
        const off=(z+flex)*scale;
        const y=base+3.90*scale*v+(p.active?(1-v)*clamp(this.surf[j]-base,-2.9*scale,1.55*scale):0);
        e.setXYZ(j*rubberShape.length+k,a.x+ax*t-az*off,y+.036,a.z+az*t+ax*off);
      }
    }
    e.needsUpdate=true;edge.computeVertexNormals();
    if(!this.contact||!this.runoff)return;
    if(!this.ridge){
      this.ridge=this.runoff.ridge(strip(SIDES+1,true));
      this.scene.add(this.ridge);
    }
    const {position,normal,liquid}=this.ridge.geometry.attributes;
    let wet=false;
    for(let j=0;j<=N;j++){
      const mass=this.mass[j];
      const phase=j*.79-a.az*48*p.time;
      const r=clamp(Math.sqrt(mass/scale)*.91,0,1.65)*(1+.061*Math.cos(phase));
      const corner=clamp(Math.min(j,N-j)*.5+.25);
      const w=(.44*r+.57*Math.sqrt(r))*corner+.012;
      const t=(2*j/N-1)*a.w;
      const offset=this.side*(w+.22*scale);
      const opacity=clamp(4*mass)*corner;
      const x=a.x+ax*t-az*offset,z=a.z+az*t+ax*offset;
      const ready=cover(s,x,z)&&opacity>.02;
      if(ready)wet=true;
      const y=ready?s.floorAt(x,z):this.surf[j];
      for(let k=0;k<=SIDES;k++){
        const i=j*(SIDES+1)+k;
        const angle=(k/SIDES-.5)*Math.PI;
        const sn=Math.sin(angle),cs=Math.cos(angle);
        const h=cs*r*.89;
        position.setXYZ(i,x-az*w*sn,y+.046+h,z+ax*w*sn);
        const wave=Math.sin(phase)*cs*.125;
        normal.setXYZ(i,-az*sn+ax*wave,cs,ax*sn+az*wave);
        liquid.setXYZW(i,ready?opacity:0,this.oil[j],this.soap[j]*.79,h);
      }
    }
    this.ridge.visible=wet;
    if(wet)position.needsUpdate=normal.needsUpdate=liquid.needsUpdate=true;
  }
  finish(s,p,dt){
    if(!this.rigid.visible)return false;
    if(s.done||s.comparing){
      this.rigid.visible=this.lip.visible=false;
      this.release(s,false);
      return true;
    }
    if(this.contact)this.flow(s,p,dt);
    const cmd=p.active?this.side*(.47+.81*p.speed):0;
    const step=1-Math.exp(-25*dt);
    this.flex+=(cmd-this.flex)*step;
    this.draw(s,p);
    return p.active||Math.abs(this.flex)>.005;
  }
}
