// Distances are in scene millimetres. The chamber uses gauge pressure in kPa.
// Spring integration is substepped separately from the rendering clock.
const clip=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const TAU=2*Math.PI;
export const wrap=x=>x-TAU*Math.floor(x/TAU+.5);
export function initChamber(s,index){
  s.nominal=[242,216,234][index];s.pressure=s.nominal;
  s.roll=0;s.omega=0;s.grabbed=false;s.rollTarget=null;s.pumping=false;
  s.flow=0;s.wet=0;s.panSite=null;s.started=false;
  s.setRoll(0);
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
    const friction=1.3*dt;
    s.omega=Math.sign(s.omega)*Math.max(0,Math.abs(s.omega)*Math.exp(-3.25*dt)-friction);
    s.roll+=s.omega*dt;
  }
  s.roll=wrap(s.roll);
  s.setRoll(s.roll);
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
  let flow=0,strongest=0,lead=null,wet=0;
  const relative=Math.sqrt(s.pressure/s.nominal);
  for(const q of s.sites){
    const open=q.pulled?1:.106+.069*q.porosity+.39*q.pull*q.pull;
    const seal=clip((q.patch-.32)/.5);
    q.flow=open*(1-seal)**2*relative;
    flow+=q.flow;wet+=q.soap*q.flow;
    if(q.flow>strongest){strongest=q.flow;lead=q}
  }
  s.panSite=lead;s.wet=flow>0?wet/flow:0;s.flow=flow;
  if(s.started){
    s.pressure=clip(s.pressure+dt*((s.pumping?67:0)-flow*2.65),0,s.nominal);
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
export class Stroke{
  constructor(q,p){
    this.q=q;this.tool=p.tool;this.id=p.stroke;this.age=0;
    this.x=p.u;this.y=p.v;this.previous=0;this.direction=0;
    this.travel=0;this.fx=0;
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
      const up=clip((dy-6)/72),side=clip((Math.abs(dx)-8)/60);
      // Work applied by reversing the pliers breaks the thread free.
      // Keeping still only closes the jaws and preloads the tread.
      this.travel+=travel*bite;
      const lever=clip(.68*side+up+.115*this.travel);
      const resistance=.36+.52*Math.sin(q.pull*Math.PI)+.08*q.porosity;
      const work=bite*(.141*travel+dt*(1.18*lever+.14*(1-clip(q.pull/.08))));
      q.pull=clip(q.pull+work/(.62+resistance));
      if(this.fx<=0 && (travel>.02||lever>.06)){
        emit(travel>.028?'rock':'strain',clip(.28+.48*resistance+.85*travel),q.x,q.z);
        this.fx=.083;
      }
      if(q.pull>=1){
        q.pulled=true;q.age=0;
        emit('pop',clip(.77+.16*lever+.07*q.porosity),q.x,q.z);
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
