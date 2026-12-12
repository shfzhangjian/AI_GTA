const {sin,cos,PI}=Math;
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const mix=(a,b,x)=>a+(b-a)*x;
function smooth(a,b,x) {
  const t=clamp((x-a)/(b-a),0,1);
  return t*t*(3-2*t);
}
const damp=(x,y,rate,dt)=>mix(x,y,1-Math.exp(-rate*dt));
const height=1.015;
const limit=6.25;
const cruise=5.86;
export const period=42;
export function tour(clock) {
  const q=(clock%period+period)%period;
  const descent=smooth(7,16.5,q);
  const ascent=smooth(27.45,37.4,q);
  const dive=descent-ascent;
  const gaze=smooth(19.,25.9,q)-smooth(27.,34.,q);
  const tilt=smooth(6,11,q)-smooth(16,23,q);
  return {
    depth:mix(-height,cruise,dive),
    pitch:-.116-.13*tilt-.05*dive+.89*gaze,
    yaw:.057*sin(q*PI/21)-.105*tilt+.214*gaze
  };
}

// Given a depth relative to the local waves, ease from heaving at the surface
// to a stable position relative to the seabed as the camera descends.
export function placeCamera(floatAt,params) {
  const {t,depth,pitch,yaw,amp,exposure,emerged,dived}=params;
  const immersion=smooth(-.05,2.6,depth);
  const x=.92*sin(.207*t)+.26*sin(.41*t)+.091*sin(1.42*t)*(1-immersion);
  const z=-.65+1.06*cos(.169*t)-1.94*smooth(-height,cruise,depth)+.07*sin(1.12*t);
  const bob=floatAt(x,z,t,amp);
  const roll=(.012*sin(1.162*t)+.0075*sin(1.94*t+.53))*(1-.67*immersion)*amp;
  const nod=(.009*cos(1.43*t)+.007*sin(1.193*t+1.21))*amp*(1-.74*immersion);
  const y=(1-immersion)*bob-depth + .081*sin(t*1.17)*immersion;
  const pan=yaw+.026*sin(.372*t)+.009*sin(.711*t);
  const tilt=clamp(pitch+nod+.019*sin(t*.64),-1.545,1.545);
  const front=[sin(pan)*cos(tilt),sin(tilt),-cos(pan)*cos(tilt)];
  const side=[cos(pan),0,sin(pan)];
  const top=[-sin(pan)*sin(tilt),cos(tilt),cos(pan)*sin(tilt)];
  const right=side.map((v,i)=>v*cos(roll)+top[i]*sin(roll));
  const up=top.map((v,i)=>v*cos(roll)-side[i]*sin(roll));
  return {
    t,eye:[x,y,z],front,right,up,amp,exposure,depth,emerged,dived,
    wet:depth>0,fov:1.124+.046*immersion
  };
}

export function createCamera(floatAt,start=0) {
  const shot=tour(start);
  const state={
    t:start, clock:start, mode:'auto',amp:1,swell:1,exposure:1,speed:1,
    paused:false,depth:shot.depth,goal:shot.depth,
    yaw:shot.yaw,pitch:shot.pitch,pan:0,tilt:0,lookX:0,lookY:0,emerged:-90,dived:-90
  };
  let move=null, extraDepth=0;
  function change(mode) {
    if(state.mode===mode && mode==='auto') return;
    if(mode==='auto') {
      const ratio=clamp((state.depth+height)/(cruise+height),0,1);
      // Inverse cubic smoothstep resumes the tour without teleportation.
      const phase=.5-Math.sin(Math.asin(1-2*ratio)/3);
      state.clock=ratio<=.005?0:7+phase*9.5;
      extraDepth=state.depth-tour(state.clock).depth;
      center();
      move=null;
    } else {
      const goal=mode==='dive'?cruise:-height;
      move={from:state.depth,to:goal,start:state.t,duration:1.1+.46*Math.abs(goal-state.depth)};
      state.goal=goal;
    }
    state.mode=mode;
  }
  function scroll(delta) {
    if(move||state.mode==='auto') state.goal=state.depth;
    move=null;
    state.goal=clamp(state.goal+delta,-height,limit);
    state.mode=state.goal<-.05?'float':'dive';
  }
  function look(dx,dy) {
    state.lookX+=dx;
    state.lookY=clamp(state.lookY+dy,-1.72,1.9);
  }
  function center() {
    state.lookX=0;state.lookY=0;
    state.pan=(state.pan+PI)%(2*PI)-PI;
    if(state.pan < -PI) state.pan+=2*PI;
  }
  function step(elapsed) {
    const s=state;
    const dt=s.paused?0:elapsed*s.speed;
    s.t+=dt;
    if(s.mode==='auto') s.clock+=dt;
    const wasWet=s.depth>0;
    let yaw=0,pitch=-.116;
    if(s.mode==='auto') {
      const p=tour(s.clock);
      extraDepth*=Math.exp(-2.4*dt);
      s.depth=p.depth+extraDepth;
      pitch=p.pitch;yaw=p.yaw;
    } else {
      if(move) {
        const f=(s.t-move.start)/move.duration;
        s.depth=mix(move.from,move.to,smooth(0,1,f));
        if(f>=1) move=null;
      } else {
        s.depth=damp(s.depth,s.goal,6.2,dt);
      }
      pitch=mix(-.116,-.219,smooth(0,3,s.depth));
    }
    if(wasWet && s.depth<=0) s.emerged=s.t;
    if(!wasWet && s.depth>0) s.dived=s.t;
    s.amp=damp(s.amp,s.swell,3.5,elapsed);
    s.yaw=damp(s.yaw,yaw,2.,dt);
    s.pitch=damp(s.pitch,pitch,2.,dt);
    s.pan=damp(s.pan,s.lookX,13.,elapsed);
    s.tilt=damp(s.tilt,s.lookY,13.,elapsed);
    return placeCamera(floatAt,{...s,yaw:s.yaw+s.pan,pitch:s.pitch+s.tilt});
  }
  return {state,step,change,scroll,look,center};
}
