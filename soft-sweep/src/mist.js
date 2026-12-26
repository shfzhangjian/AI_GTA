import * as T from 'three';
import {clamp,TAU} from './soil.js';

const G=9810, AIR=1.204, VISCOSITY=1.82e-5, CAP=4900;
const rnd=Math.random, symmetric=()=>rnd()*2-1;
const spin=new T.Quaternion(),up=new T.Vector3(0,1,0);
const dir=new T.Vector3(),prevDir=new T.Vector3();
const HIT=new T.Vector3(),N=new T.Vector3(),U=new T.Vector3(),V=new T.Vector3();
const inside=(s,x,z)=>Math.abs(x)<s.width*.5&&Math.abs(z)<s.depth*.5;

// Analytic shutter integration in screen space. Quads follow the projected
// velocity, but a stationary fragment remains round. The jets and the fog
// use the same geometry and an individual radius, age and optical density.
const vertex=`
  attribute vec3 origin;
  attribute vec3 velocity;
  attribute vec4 water;
  uniform vec2 resolution;
  varying vec2 pixel;
  varying vec4 detail;
  varying float lightLevel;
  void main(){
    vec4 v=modelViewMatrix*vec4(origin,1.);
    vec4 clip=projectionMatrix*v;
    vec4 past=projectionMatrix*(v-vec4(mat3(viewMatrix)*velocity*water.y,0.));
    vec2 travel=(clip.xy/max(.001,clip.w)-past.xy/max(.001,past.w))*.5*resolution;
    float speed=length(travel);
    vec2 along=speed>.001?travel/speed:vec2(1.,0.);
    float radius=water.x*.5*resolution.y*projectionMatrix[1][1]/max(.001,clip.w);
    float mist=water.w;
    float size=max(mix(.53,1.03,mist),radius);
    float halfBlur=min(.5*speed,18.*size);
    float lengthPx=halfBlur+size;
    pixel=position.xy*vec2(1.62,2.35);
    vec2 offset=along*(pixel.x*lengthPx-halfBlur)+vec2(-along.y,along.x)*pixel.y*size;
    clip.xy+=2.*offset/resolution*clip.w;
    gl_Position=clip;
    detail=vec4(water.z*min(1.,radius/size),size/lengthPx,mist,clamp(radius*.3,0.,1.));
    vec3 ray=normalize(velocity+.001);
    lightLevel=.91+.14*abs(dot(ray,normalize(vec3(-.72,.64,-.38))));
  }`;
const fragment=`
  varying vec2 pixel;
  varying vec4 detail;
  varying float lightLevel;
  void main(){
    float alpha=detail.x, isotropic=detail.y, haze=detail.z;
    float d=dot(pixel,pixel);
    if(d>5.)discard;
    float core=exp(-d*1.9);
    float glow=exp(-d*1.02);
    float volumetric=exp(-d*.72);
    float spark=exp(-35.*pow(abs(pixel.y-.28),2.)-4.*pow(abs(pixel.x+.14),2.));
    vec3 water=mix(vec3(.47,.72,.84),vec3(.93,.985,1.),.32+.56*core);
    water+=vec3(.43,.42,.34)*spark;
    float edge=exp(-23.*pow(abs(d-.66),2.));
    water*=1.-edge*.44*isotropic*detail.w;
    vec3 tint=mix(water,vec3(.79,.92,1.),haze);
    float coverage=mix(core*.82+glow*.23+spark*.35,volumetric,haze);
    gl_FragColor=vec4(tint*lightLevel,clamp(alpha*coverage,0.,.79));
  }`;

function cloud(scene){
  const geo=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(2,2));
  for(const [name,n] of [['origin',3],['velocity',3],['water',4]])
    geo.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(CAP*n),n).setUsage(T.DynamicDrawUsage));
  const resolution=new T.Vector2(1,1);
  const mat=new T.ShaderMaterial({
    uniforms:{resolution:{value:resolution}},vertexShader:vertex,fragmentShader:fragment,
    transparent:true,depthWrite:false,toneMapped:false
  });
  const m=new T.Mesh(geo,mat);
  m.frustumCulled=m.visible=false;m.renderOrder=6;
  m.onBeforeRender=renderer=>renderer.getDrawingBufferSize(resolution);
  geo.instanceCount=0;scene.add(m);return m;
}

// Gravity and trajectories are in mm and seconds. Drag is Stokes drag with
// a finite-Reynolds correction. Its acceleration scales with area and mass,
// so a light aerosol particle follows the air much faster than a large drop.
function resistance(radius,speed,mass){
  const diameter=.002*radius;
  const re=AIR*diameter*speed*.001/VISCOSITY;
  return 3*Math.PI*VISCOSITY*diameter*(1+.15*Math.pow(re,.687))/mass;
}
const massOf=r=>4*Math.PI/3*1e-6*r*r*r;

function touches(s,x,y,z,r){
  if(!inside(s,x,z))return false;
  const h=s.floorAt(x,z);
  if(y>h+r)return false;
  if(s.id==='screen'&&h<8){
    // Actual aluminium mesh has a finite wire diameter and an open centre.
    if(y<h-1.03)return false;
    const dx=Math.abs(x-Math.round(x/1.66)*1.66);
    const dz=Math.abs(z-Math.round(z/1.63)*1.63);
    return Math.min(dx,dz)<.15+r;
  }
  return true;
}
function trace(s,a,x,y,z){
  const r=a.r;
  if(Math.min(a.y,y)>s.height+r+.25)return false;
  const dx=x-a.x,dy=y-a.y,dz=z-a.z;
  const pitch=s.kind===0?.2:s.window?.27:s.id==='stove'||s.id==='hood'?.32:s.wall?.49:.62;
  const total=Math.max(Math.abs(dx),Math.abs(dz),s.id==='screen'?Math.abs(dy):0);
  const count=Math.max(1,Math.ceil(total/pitch));
  // Sweep the entire segment, including narrow ridges and the sides of keys.
  // Resolve the first crossing. A higher obstacle shields the cells behind it.
  for(let j=1;j<=count;j++){
    let hi=j/count;
    if(!touches(s,a.x+dx*hi,a.y+dy*hi,a.z+dz*hi,r))continue;
    let lo=(j-1)/count;
    for(let q=0;q<5;q++){
      const t=(lo+hi)*.5;
      if(touches(s,a.x+dx*t,a.y+dy*t,a.z+dz*t,r))hi=t;
      else lo=t;
    }
    HIT.set(a.x+dx*hi,a.y+dy*hi,a.z+dz*hi);
    return true;
  }
  return false;
}

export class Mist {
  constructor(scene){
    this.cloud=cloud(scene);
    this.alive=[];this.pool=[];
    this.accum=new Float32Array(96*64);
    this.aged=new Float32Array(96*64);
    this.core=this.fog=this.clock=this.frame=0;
  }
  begin(s){
    if(this.layer!==s.soil||s.done||s.comparing){
      this.layer=s.soil;
      for(const a of this.alive)this.pool.push(a);
      this.alive.length=this.core=this.fog=this.frame=0;
      this.accum.fill(0);
    }
  }
  particle(x,y,z,vx,vy,vz,r,jet,haze,secondary,delay){
    if(this.alive.length>=CAP)return;
    const a=this.pool.pop()||{};
    a.x=x;a.y=y;a.z=z;a.vx=vx;a.vy=vy;a.vz=vz;
    a.r=r;a.mass=massOf(r);a.jet=jet;a.haze=haze;a.secondary=secondary;
    a.brush=false;a.soap=a.oil=0;
    a.age=-delay;a.life=haze?.082+rnd()*.19:secondary?.2+rnd()*.13:.37;
    a.phase=rnd()*TAU;a.brightness=.68+rnd()*.6;
    this.alive.push(a);
    return a;
  }
  // A particle leaving a wet filament inherits its velocity, detergent and
  // suspended oil. From then on it is integrated by the same free-flight
  // solver as spray, even if the player switches tools during the flight.
  detach(s,x,y,z,vx,vy,vz,r,soap,oil,delay){
    if(s.done||s.comparing)return false;
    this.begin(s);
    const a=this.particle(x,y,z,vx,vy,vz,r,false,false,false,delay);
    if(!a)return false;
    a.brush=true;a.soap=soap;a.oil=oil;
    return true;
  }
  emit(hand,s,p,dt){
    const jet=p.tool==='jet';
    if(!p.active||s.done||s.comparing||(!jet&&p.tool!=='spray'))return;
    this.begin(s);
    const tip=hand.tip;
    const vertical=s.window||s.wall;
    const ux=p.x-tip.x,uy=s.floorAt(p.x,p.z)-tip.y,uz=p.z-tip.z;
    const length=Math.max(4,Math.hypot(ux,uy,uz));
    const speed=jet?1740:805,t=length/speed;
    // Compensate the nozzle aim for sag at the nominal drop mass. All actual
    // drops then fly freely, including past the target or into a taller key.
    const r0=jet?.175:.15;
    const drag=resistance(r0,speed,massOf(r0));
    const tau=-Math.expm1(-drag*t)/drag;
    const sag=G*(t-tau)/drag;
    const vx=ux/tau,vy=(uy+(vertical?0:sag))/tau,vz=(uz-(vertical?sag:0))/tau;
    dir.set(-vx,-vy,-vz).normalize();
    if(hand.group?.quaternion){
      prevDir.copy(up).applyQuaternion(hand.group.quaternion);
      spin.setFromUnitVectors(prevDir,dir);
      hand.group.quaternion.premultiply(spin);
    }
    const size=p.range,emitter=(jet?.67:.59)*size;
    const width=(jet?16.7:25.9)*size/tau,depth=(jet?5.24:25.4)*size/tau;
    const {right,forward}=hand;
    for(let f=0;f<2;f++){
      const key=f?'fog':'core',rate=f?(jet?3980:4040):(jet?3050:1920);
      const budget=this[key]+dt*rate,n=Math.floor(budget);
      for(let j=0;j<n;j++){
        const delay=dt*(j+rnd())/n;
        const phase=rnd()*TAU,radius=Math.sqrt(rnd());
        const wide=(jet?symmetric():Math.cos(phase)*radius)*(f?1.19:1);
        const deep=(jet?(rnd()+rnd()-1)*1.21:Math.sin(phase)*radius)*(f?1.3:1);
        const spread=jet?.076:.118;
        const power=1+spread*symmetric();
        const radial=wide*width,across=deep*depth;
        const ex=emitter*symmetric(),ez=emitter*symmetric();
        const x=tip.x+ex*right.x+ez*forward.x,z=tip.z+ex*right.z+ez*forward.z;
        const ax=(vx+right.x*radial+forward.x*across)*power;
        const az=(vz+right.z*radial+forward.z*across)*power;
        const r=f?.013+Math.pow(rnd(),1.5)*.048:
          jet?.075+.175*Math.pow(rnd(),1.23):.064+.166*Math.pow(rnd(),1.15);
        this.particle(x,tip.y,z,ax,vy*power,az,r,jet,!!f,false,delay);
      }
      this[key]=budget-n;
    }
    this.frame+=dt;
    this.step(hand,s,p,dt);
  }
  impact(hand,s,p,a,speed){
    const {x,y,z}=HIT,jet=a.jet;
    let mass=a.mass;
    const s0=s.soil,k=s.cell(x,z);
    const wet=s0.water[k],soft=s.kind===1||s.kind===2;
    if(!a.secondary&&!a.haze&&a.r>.098&&speed>(a.brush?235:310)&&!soft){
      const h=.29;
      N.set(s.floorAt(x-h,z)-s.floorAt(x+h,z),2*h,s.floorAt(x,z-h)-s.floorAt(x,z+h)).normalize();
      const incoming=Math.max(0,-(a.vx*N.x+a.vy*N.y+a.vz*N.z));
      // A sheared meniscus retains tangential energy. Surfactant lowers
      // the capillary barrier to secondary breakup on a wet surface.
      const effective=a.brush?incoming**2+.35*Math.max(0,speed**2-incoming**2):incoming**2;
      const weber=.002*a.r*1000*effective*1e-6/(.072-.035*a.soap);
      const chance=(jet?.50:a.brush?.35:.16)+wet*.19;
      if(rnd()<chance&&weber>(a.brush?.27:.49)){
        U.set(N.y,-N.x,0).normalize();V.crossVectors(N,U);
        const n=jet?2+Math.floor(3*rnd()):1+Math.floor(2*rnd());
        for(let i=0;i<n;i++){
          const phase=rnd()*TAU,co=Math.cos(phase),si=Math.sin(phase);
          const haze=i>0&&rnd()<.64;
          const r=a.r*(haze?.09+.155*rnd():.225+.177*rnd());
          const radial=(.06+.12*rnd())*speed;
          const rebound=(.034+.131*rnd())*incoming;
          const vx=radial*(U.x*co+V.x*si)+rebound*N.x;
          const vy=radial*(U.y*co+V.y*si)+rebound*N.y;
          const vz=radial*(U.z*co+V.z*si)+rebound*N.z;
          const child=this.particle(x+N.x*.12,y+N.y*.14,z+N.z*.12,vx,vy,vz,r,jet,haze,true,0);
          if(child){
            if(a.brush){child.brush=true;child.soap=a.soap;child.oil=a.oil}
            mass-=massOf(r);
          }
        }
      }
    }
    const r=a.r*Math.cbrt(Math.max(0,mass/a.mass));
    if(a.brush){
      // A shed bead is a single finite volume, not an atomiser parcel.
      // Split the remaining volume between the film and a rolling bead.
      const keep=soft||r<.104||!hand.runoff?.shed?0:.58;
      const film=r*Math.cbrt((1-keep)*Math.min(1,7.4/Math.max(1,speed)));
      hand.impact?.(s,p,x,z,film,false,speed,a.vx,a.vy,a.vz);
      if(keep)hand.runoff.shed(s,x,z,r*Math.cbrt(keep),.18*a.vx,.18*a.vz,a.soap,a.oil);
      return;
    }
    hand.impact?.(s,p,x,z,r,jet,speed,a.vx,a.vy,a.vz);
    if(!hand.runoff||r<.04)return;
    // Pool adjacent spray on a small patch before promoting it to a visible
    // bead. All intervening film deposits still reach the wetness solver.
    const cell=Math.floor((x+s.width*.5)/4)+96*Math.floor((z+s.depth*.5)/4);
    const prior=this.clock-this.aged[cell];
    this.accum[cell]=this.accum[cell]*Math.exp(-prior*(soft?6:.95))+r*r*r;
    this.aged[cell]=this.clock;
    const threshold=.013+.107*((cell*719%991)/991)**2;
    if(this.accum[cell]>=threshold){
      const bead=Math.cbrt(this.accum[cell]);this.accum[cell]=0;
      hand.runoff.splash(s,x,z,bead,jet);
    }
  }
  step(hand,s,p,dt){
    this.clock+=dt;
    const vertical=s.window||s.wall;
    const {alive,pool}=this;
    for(let i=alive.length-1;i>=0;i--){
      const a=alive[i];
      let remaining=dt+Math.min(0,a.age);
      a.age+=dt;
      let remove=a.age>=a.life;
      while(remaining>1e-6&&!remove){
        const d=Math.min(remaining,1/154);remaining-=d;
        // Evaporating fine drops lose inertia first and disperse into the
        // turbulent air. Exact exponential drag remains stable on tiny drops.
        const radius2=a.r*a.r-d*(a.haze?.00465:.00049);
        if(radius2<.00006){remove=true;break}
        a.r=Math.sqrt(radius2);a.mass=massOf(a.r);
        const wind=8+29*(a.haze?1:.11);
        const ax=wind*Math.sin(a.z*.37+this.clock*11+a.phase);
        const ay=wind*.48*Math.cos(a.x*.46+this.clock*14+a.phase);
        const az=wind*Math.cos(a.y*.51-this.clock*13+a.phase);
        const speed=Math.hypot(a.vx-ax,a.vy-ay,a.vz-az);
        const k=resistance(a.r,speed,a.mass);
        const tau=-Math.expm1(-k*d)/k;
        const ux=ax,uy=ay-(vertical?0:G/k),uz=az+(vertical?G/k:0);
        const x=a.x+ux*d+(a.vx-ux)*tau,y=a.y+uy*d+(a.vy-uy)*tau,z=a.z+uz*d+(a.vz-uz)*tau;
        a.vx+=(ux-a.vx)*k*tau;a.vy+=(uy-a.vy)*k*tau;a.vz+=(uz-a.vz)*k*tau;
        if(trace(s,a,x,y,z)){
          this.impact(hand,s,p,a,Math.hypot(a.vx,a.vy,a.vz));remove=true;break;
        }
        a.x=x;a.y=y;a.z=z;
        if(y<-.4||Math.abs(x)>s.width*.5+48||Math.abs(z)>s.depth*.5+48)remove=true;
      }
      if(remove){pool.push(a);alive[i]=alive.at(-1);alive.pop()}
    }
  }
  finish(hand,s,p,dt,enabled){
    this.begin(s);
    const active=enabled&&p.active&&(p.tool==='jet'||p.tool==='spray');
    if(active&&!this.frame)this.emit(hand,s,p,dt);
    if(this.frame<dt&&this.alive.length)this.step(hand,s,p,dt-this.frame);
    this.frame=0;
    const {cloud,alive}=this,geo=cloud.geometry;
    const was=cloud.visible;
    const {origin,velocity,water}=geo.attributes;
    let n=0;
    for(const a of alive){
      const fade=clamp((a.life-a.age)*18);
      const r=a.haze?.14+a.r*4+clamp(a.age*22)*.76:a.r*(a.jet?1.29:1.17);
      const op=a.haze?(a.secondary?.093:.153):a.secondary?.53:a.jet?.61:.67;
      const shutter=Math.max(0,Math.min(a.age,a.haze?.0023:a.jet?.00224:.00154));
      origin.setXYZ(n,a.x,a.y,a.z);
      velocity.setXYZ(n,a.vx,a.vy,a.vz);
      water.setXYZW(n,r,shutter,fade*op*a.brightness,a.haze?1:0);
      n++;
    }
    cloud.visible=!!n;geo.instanceCount=n;
    if(n)for(const attr of [origin,velocity,water]){
      attr.clearUpdateRanges();attr.addUpdateRange(0,n*attr.itemSize);attr.needsUpdate=true;
    }
    return was||!!n||active;
  }
}
