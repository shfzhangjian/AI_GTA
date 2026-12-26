// Distances are in scene millimetres. The chamber uses gauge pressure in kPa.
// Spring integration is substepped separately from the rendering clock.
const clip=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const TAU=2*Math.PI;
export const wrap=x=>x-TAU*Math.floor(x/TAU+.5);
export function initChamber(s,index){
  s.nominal=[242,216,234][index];s.pressure=s.nominal;
  s.roll=0;s.omega=0;s.grabbed=false;s.rollTarget=null;s.pumping=false;
  s.flow=0;s.wet=0;s.panSite=null;s.started=false;
  s.settle(0,true);s.setRoll(0);
}
export function turnWheel(s,p,dt){
  if(s.grabbed){
    const delta=clip(p.rollDelta||0,-1.8,1.8);
    s.roll+=delta;
    s.omega+=(clip(delta/dt,-7,7)-s.omega)*(1-Math.exp(-28*dt));
    p.rollDelta=0;s.rollTarget=null;
  }else if(s.rollTarget!==null){
    // Damped positioning for the optional next-puncture aid.
    const gap=wrap(s.rollTarget-s.roll);
    s.omega=clip(gap*7,-3.6,3.6);
    if(Math.abs(gap)<.002){s.roll=s.rollTarget;s.rollTarget=null;s.omega=0}
    else s.roll+=s.omega*dt;
  }else{
    const friction=(1.27+2.9*s.drop/s.radius)*dt;
    s.omega=Math.sign(s.omega)*Math.max(0,Math.abs(s.omega)*Math.exp(-3.25*dt)-friction);
    s.roll+=s.omega*dt;
  }
  s.roll=wrap(s.roll);
  s.settle(dt);s.setRoll(s.roll);
  const eye=p.camera.position;
  for(const q of s.sites){
    const a=q.theta+s.roll;
    const dx=eye.x-q.x,dy=eye.y-q.y,dz=eye.z-q.z;
    const dot=(dx*Math.sin(a)+dy*Math.cos(a))*Math.cos(q.beta)+dz*Math.sin(q.beta);
    q.visibleToUser=dot>.18*Math.hypot(dx,dy,dz)&&Math.cos(a)>.22;
  }
}
export function chamber(s,dt){
  // The nail restricts the effective orifice. A partly inserted plug chokes
  // that same opening, so neither dry foam nor a countdown controls the hiss.
  let flow=0,strongest=0,lead=null,wet=0,vent=0;
  const relative=Math.sqrt(s.pressure/s.nominal);
  for(const q of s.sites){
    const open=q.pulled?1:.106+.069*q.porosity+.39*q.pull*q.pull;
    const seal=clip((q.patch-.32)/.5);
    q.flow=open*(1-seal)**2*relative;
    // Wider punctures pass more air, and the shank is a partial seal.
    const aperture=clip((q.spec.diameter/2.9)**2,.55,1.45);
    q.flow*=Math.sqrt(aperture);
    vent+=q.flow*(q.pulled?14*aperture:1.55+3.6*q.pull*q.pull);
    flow+=q.flow;wet+=q.soap*q.flow;
    if(q.flow>strongest){strongest=q.flow;lead=q}
  }
  s.panSite=lead;s.wet=flow>0?wet/flow:0;s.flow=flow;
  if(s.started){
    s.pressure=clip(s.pressure+dt*((s.pumping?54:0)-vent),0,s.nominal);
    if(s.pressure>=s.nominal)s.pumping=false;
  }
}
export function elastic(q,stretch,side,dt){
  const steps=Math.ceil(dt*240),h=dt/steps;
  for(let i=0;i<steps;i++){
    const k=q.stiffness;
    q.vLift+=((stretch-q.lift)*k-q.vLift*(stretch?42:24))*h;
    q.vSide+=((side-q.shear)*k*.77-q.vSide*32)*h;
    q.lift+=q.vLift*h;q.shear+=q.vSide*h;
  }
  if(!stretch&&Math.abs(q.vLift)+Math.abs(q.lift)<.002)q.vLift=q.lift=0;
  if(!side&&Math.abs(q.vSide)+Math.abs(q.shear)<.002)q.vSide=q.shear=0;
}
// Stroke coordinates are projected to the screen, so a left-right gesture
// works even after orbiting the camera to the other side of the tyre.
export function acoustic(q){
  return {...q.spec,embed:q.spec.depth*(1-q.pull),speed:q.speed,force:q.force,progress:q.pull};
}
export class Stroke{
  constructor(q,p){
    this.q=q;this.tool=p.tool;this.id=p.stroke;this.age=0;
    this.x=p.u;this.y=p.v;this.previous=0;this.direction=0;
    this.travel=0;this.fx=0;this.speed=0;this.drive=0;
  }
  step(p,dt,emit){
    const q=this.q;
    this.age+=dt;this.fx-=dt;
    const dx=(p.u-this.x)*innerWidth,dy=(this.y-p.v)*innerHeight;
    const tilt=Math.tanh(dx/40),delta=tilt-this.previous;
    const travel=Math.abs(delta);
    this.previous=tilt;
    if(this.tool==='pull'){
      const bite=clip(this.age/.128);
      q.jaws=bite;
      q.tilt+=(tilt-q.tilt)*(1-Math.exp(-22*dt));
      const f=q.spec,up=clip((dy-4)/58),side=clip((Math.abs(dx)-7)/52);
      const wiggle=clip(travel/(dt*4));
      this.travel+=travel*bite;
      const drive=clip(up+.7*side+.44*wiggle+.065*this.travel);
      // A tilted shank binds across the hole. Rocking briefly unloads the
      // compressed flank. Rough surfaces and threads resist stick-slip motion.
      const cross=Math.abs(Math.sin(f.angle)*Math.cos(f.azimuth)-q.tilt*.25);
      const grip=({smooth:.47,screw:.83,bolt:1.03,rust:1.23,pin:.65})[f.kind];
      const steps=Math.ceil(dt*240),h=dt/steps;
      for(let i=0;i<steps;i++){
        const depth=f.depth*(1-q.pull),travelled=f.depth*q.pull;
        const normal=(.4+.6*clip(depth/25))*(f.diameter/3)*grip;
        const rib=f.pitch?.17*Math.sin(TAU*travelled/f.pitch):
          f.kind==='rust'?.14*Math.sin(travelled*2.36)*Math.cos(travelled*1.37):0;
        const bind=normal*(1+cross*.76+rib)*(1-.23*wiggle);
        const target=bite*drive;
        this.drive+=(target-this.drive)*(1-Math.exp(-h*36));
        const friction=(.085+.215*bind)*(this.speed<.5?1.17:1);
        const viscous=.012+.011*bind+.002*f.length/30;
        const speed=clip((this.drive-friction)/viscous,0,48);
        this.speed+=(speed-this.speed)*(1-Math.exp(-h*(33-7*clip(bind))));
        q.pull=clip(q.pull+h*this.speed/f.depth);
        q.force=clip(bite*(.09+this.drive*.45+.43*bind));
      }
      q.speed=this.speed;
      if(this.fx<=0){
        emit(wiggle>.38?'rock':'strain',q.force,q.x,q.z,acoustic(q));
        this.fx=.053;
      }
      if(q.pull>=1){
        q.pulled=true;q.age=0;
        emit('pop',clip(.56+.28*q.force+.1*f.diameter/3),q.x,q.z,acoustic(q));
        return true;
      }
    }else if(this.tool==='patch'){
      q.patch=clip(q.patch+dt*(.87+.24*clip(-dy/45)));
      if(this.fx<=0){emit('press',.4+.48*Math.sin(q.patch*Math.PI),q.x,q.z);this.fx=.104}
      if(q.patch>=1){q.patched=true;emit('sealed',.88,q.x,q.z);return true}
    }else if(this.tool==='cut'){
      // The first few millimetres lower the blade, then transverse travel
      // shears the remaining fibres. A stationary blade cannot finish a cut.
      this.travel+=travel;
      q.cut=clip(q.cut+dt*clip((.105-q.cut)*6)+
        (travel*1.27+dt*clip((Math.abs(dx)-12)/24)*1.75)*clip(this.age/.11));
      if(this.fx<=0&&q.cut>.08){emit('slice',.38+.45*q.cut,q.x,q.z);this.fx=.106}
      if(q.cut>=1){q.trimmed=true;q.check=0;q.fresh=0;emit('cut',.9,q.x,q.z);return true}
    }
    return false;
  }
}
