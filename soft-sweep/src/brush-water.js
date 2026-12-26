import * as T from 'three';
import {clamp} from './soil.js';
import {Mist} from './mist.js';

const FOUR_THIRDS_PI=4*Math.PI/3;
const radiusOf=v=>Math.cbrt(v/FOUR_THIRDS_PI);
const up=new T.Vector3(0,1,0),hang=new T.Vector3(),dummy=new T.Object3D();
const MAX_GROUPS=512;
const phase=i=>(((i+91)*16807)%997)/997;

// A droplet attached to a moving hair refracts the actual surface behind it.
// It uses the existing screen copy made for runoff, never another scene pass.
function makeBeads(scene){
  const shape=new T.SphereGeometry(1,16,10);
  const state=new T.InstancedBufferAttribute(new Float32Array(MAX_GROUPS*4),4);
  state.setUsage(T.DynamicDrawUsage);shape.setAttribute('liquidState',state);
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,toneMapped:false,
    uniforms:{backdrop:{value:null},resolution:{value:new T.Vector2(1,1)}},
    vertexShader:`
      attribute vec4 liquidState;
      varying vec3 eye, N;
      varying vec4 composition;
      varying vec2 offset;
      void main(){
        vec3 q=position;
        q.xz*=1.+q.y*liquidState.z;
        vec3 point=(instanceMatrix*vec4(q,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
        mat3 b=mat3(instanceMatrix);
        vec3 n=normal;
        n.y-=dot(q.xz,q.xz)*liquidState.z;
        N=b*(n/vec3(dot(b[0],b[0]),dot(b[1],b[1]),dot(b[2],b[2])));
        eye=cameraPosition-point;
        vec3 bend=refract(-normalize(eye),normalize(N),.7502);
        vec4 samplePos=projectionMatrix*viewMatrix*vec4(point+bend*length(b[0])*1.52,1.);
        offset=(samplePos.xy/samplePos.w-gl_Position.xy/gl_Position.w)*.5;
        composition=liquidState;
      }`,
    fragmentShader:`
      uniform vec2 resolution;
      uniform sampler2D backdrop;
      varying vec3 eye, N;
      varying vec4 composition;
      varying vec2 offset;
      void main(){
        vec3 n=normalize(N),v=normalize(eye);
        float f=pow(1.-clamp(dot(v,n),0.,1.),3.);
        vec3 reflection=reflect(-v,n);
        vec3 base=texture2D(backdrop,gl_FragCoord.xy/resolution+offset).rgb;
        vec3 water=base*vec3(.86,.94,.97)+vec3(.046,.113,.165);
        water=mix(water,vec3(.46,.26,.125),.43*composition.y);
        water=mix(water,vec3(.89,.955,.97),composition.x*(.42+.41*f));
        float sky=smoothstep(-.48,.53,reflection.y-reflection.z*.2);
        water=mix(water,vec3(.11,.15,.16)+vec3(.78,.84,.93)*sky,f*.84+.069);
        vec3 light=normalize(vec3(-.53,.91,-.46));
        float spec=max(0.,dot(reflection,light));
        float box=.49*smoothstep(.858,.942,spec)+.66*pow(spec,90.);
        float shine=pow(max(0.,dot(reflection,normalize(vec3(.88,.59,.14)))),25.);
        float caustic=pow(max(0.,dot(n,normalize(vec3(.62,.51,.69)))),10.);
        water+=vec3(.92,.98,1.)*(box+.34*shine+.32*caustic);
        gl_FragColor=vec4(water,composition.w);
      }`
  });
  const mesh=new T.InstancedMesh(shape,material,MAX_GROUPS);
  mesh.name='毛束挂珠';mesh.count=0;mesh.renderOrder=5.5;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.visible=mesh.frustumCulled=false;scene.add(mesh);
  return mesh;
}

function cluster(id){
  const seed=phase(id);
  return {volume:0,oil:0,soap:0,seed,limit:.09+.135*seed,
    pin:.16+.46*phase(id*79),released:0,stress:0,interval:.046+.137*seed,
    anchor:-1,x:0,y:0,z:0,weight:0,shear:0,drag:0,loss:0};
}

export class BrushWater{
  constructor(scene){
    this.scene=scene;
    this.beads=makeBeads(scene);
    this.groups=[];this.shedCount=0;this.saturation=0;
  }
  reset(s,p,hairs){
    this.layer=s.soil;
    this.groups.length=0;
    this.track=false;
    this.shedCount=this.saturation=p.shed=0;
    this.beads.count=0;this.beads.visible=false;
    this.history=new Float32Array(hairs.length*3);
    this.strands=new Array(hairs.length);
    for(let i=0;i<hairs.length;i++){
      const h=hairs[i],key=h.cluster??Math.floor(i/10);
      let g=this.groups[key];
      if(!g)g=this.groups[key]=cluster(key);
      const c=.029*(h.shade||.2)/.2;
      this.strands[i]={group:g,capacity:c,retention:.29+.135*phase(i)};
      h.moist=0;
    }
  }
  // Each filament has its own capillary capacity. Positive flux goes into
  // the brush. A wet tip touching a dry patch can also deposit water back.
  transfer(s,p,dt,down,brush){
    const tips=p.tips,hairs=brush.hairs,history=this.history;
    const film=.22*s.soil.pitch**2,water=s.soil.water;
    const force=p.force??.6,absorb=s.soil.absorption||0;
    let sum=0,changed=false;
    const dry=Math.exp(-dt*.13);
    for(let i=0;i<hairs.length;i++){
      const h=hairs[i],t=tips[i],state=this.strands[i],g=state.group;
      const sx=t.vx||0,sy=t.vy||0,sz=t.vz||0;
      const speed=Math.min(1050,Math.sqrt(sx*sx+sy*sy+sz*sz));
      const j=i*3;
      const dx=sx-history[j],dy=sy-history[j+1],dz=sz-history[j+2];
      const accel=this.track?Math.min(125000,Math.sqrt(dx*dx+dy*dy+dz*dz)/dt):0;
      history[j]=sx;history[j+1]=sy;history[j+2]=sz;
      let load=h.moist*dry;
      const contact=p.shafts?.[i]?.pressure>t.pressure?p.shafts[i]:t;
      const pressure=down?clamp(contact.pressure||0):0;
      if(pressure>.002&&Math.abs(contact.x)<s.width*.5&&Math.abs(contact.z)<s.depth*.5){
        const k=s.cell(contact.x,contact.z),wet=water[k];
        const equilibrium=Math.sqrt(wet)*(.81+.19*pressure)*(1-.17*absorb);
        const rate=equilibrium>load?18+14*force:1.25+force*1.8;
        const flux=(equilibrium-load)*(1-Math.exp(-dt*rate*Math.sqrt(pressure)))*state.capacity;
        const amount=clamp(flux,(wet-1)*film,wet*film);
        if(amount!==0){
          load=clamp(load+amount/state.capacity);
          water[k]=clamp(wet-amount/film);changed=true;
        }
      }
      const shear=clamp(speed/315+accel/31000,0,3);
      // Surface tension moves the unbound fraction toward the local tip.
      if(load>state.retention&&g.volume<g.limit){
        const convection=1.43+pressure*(2+force*2.3)+shear*3.7;
        const q=Math.min(g.limit-g.volume,(load-state.retention)*state.capacity*(1-Math.exp(-dt*convection)));
        load-=q/state.capacity;
        g.volume+=q;
        g.soap+=((h.suds||0)-g.soap)*q/g.volume;
        g.oil+=((h.grime||0)-g.oil)*q/g.volume;
      }
      h.moist=clamp(load);
      sum+=h.moist;
      if(!g.volume)continue;
      const w=.05+h.moist;
      g.x+=w*t.x;g.y+=w*t.y;g.z+=w*t.z;g.weight+=w;
      g.shear+=w*speed*speed;
      g.drag+=w*accel;
      g.loss+=w*(t.release||0);
    }
    this.saturation=sum/hairs.length;
    if(changed)s.soil.changed=s.soil.wet=true;
    for(const g of this.groups){
      if(!g?.weight)continue;
      const q=1/g.weight;
      g.x*=q;g.y*=q;g.z*=q;
      g.shear*=q;g.drag*=q;g.loss*=q;g.best=Infinity;
    }
    // Pin each bead to a real strand near the centre of its group. Hysteresis
    // keeps the pin stable as neighbouring tips pass over opposite key edges.
    for(let i=0;i<hairs.length;i++){
      const g=this.strands[i].group;
      if(!g.volume)continue;
      const t=tips[i],dx=t.x-g.x,dy=t.y-g.y,dz=t.z-g.z;
      const score=dx*dx+dy*dy+dz*dz-(g.anchor===i?.21:0)-.083*hairs[i].moist;
      if(score<g.best){g.best=score;g.anchor=i}
    }
  }
  pendant(s,t,g,r,stretch){
    const mesh=this.beads;
    if(mesh.count>=MAX_GROUPS||r<.048)return;
    const neck=stretch*.46;
    const side=s.window||s.wall;
    hang.set(-(t.vx||0)*.0014,side?-.11:-1,(side?1:0)-(t.vz||0)*.0014).normalize();
    dummy.quaternion.setFromUnitVectors(up,hang);
    dummy.position.set(t.x,t.y,t.z).addScaledVector(hang,r*(.51+neck));
    const floor=s.floorAt(dummy.position.x,dummy.position.z);
    dummy.position.y=Math.max(dummy.position.y,floor+.61*r);
    const length=1+neck,rad=r/Math.sqrt(length);
    dummy.scale.set(rad,r*length,rad);
    dummy.updateMatrix();
    mesh.setMatrixAt(mesh.count,dummy.matrix);
    mesh.geometry.attributes.liquidState.setXYZW(mesh.count++,g.soap,g.oil,.13+.24*stretch,clamp((r-.045)*15));
  }
  eject(mist,s,g,t,dt,strain){
    const speed=Math.sqrt(g.shear);
    const q=clamp(.59+.19*strain+.17*g.loss,.46,.95);
    const released=radiusOf(g.volume*q);
    const speedLimit=Math.min(1,690/Math.max(1,Math.hypot(t.vx||0,t.vy||0,t.vz||0)));
    const side=s.window||s.wall;
    const kick=clamp(.31*speed+.00086*g.drag+85*g.loss,21,212);
    const vx=(t.vx||0)*speedLimit*(.67+.39*g.seed);
    const vy=(t.vy||0)*speedLimit*.54+(side?(g.seed-.46)*kick:kick);
    const vz=(t.vz||0)*speedLimit*(1-.37*g.seed)+(side?kick*.82:0);
    const y=Math.max(t.y,s.floorAt(t.x,t.z)+released+.095);
    const delay=Math.min(.009,dt*(.17+.46*g.seed));
    if(!mist.detach(s,t.x,y,t.z,vx,vy,vz,released,g.soap,g.oil,delay))return 0;
    g.volume*=1-q;
    g.released=g.interval;g.stress=0;
    this.shedCount++;
    return released*(.31+.83*clamp(speed/440));
  }
  step(hand,s,p,dt,down){
    const brush=hand.brush,hairs=brush?.hairs;
    const was=this.beads.visible;
    if(!hairs?.length||!(dt>0)||!s?.soil?.pitch){
      this.beads.visible=this.track=false;this.beads.count=p.shed=0;
      if(s?.soil!==this.layer)this.layer=null;
      return was;
    }
    if(this.layer!==s.soil||this.strands?.length!==hairs.length)this.reset(s,p,hairs);
    const visible=p.tool==='brush'&&p.tips?.length===hairs.length&&!s.done&&!s.comparing;
    const mesh=this.beads;
    mesh.count=0;
    if(this.runoff!==hand.runoff&&hand.runoff?.capture){
      this.runoff=hand.runoff;
      mesh.material.uniforms.backdrop=hand.runoff.uniforms.backdrop;
      mesh.material.uniforms.resolution=hand.runoff.uniforms.resolution;
      mesh.onBeforeRender=hand.runoff.capture;
    }
    p.shed=(p.shed||0)*Math.exp(-dt*18);
    if(p.shed<.002)p.shed=0;
    if(!visible){
      mesh.visible=this.track=false;
      if(this.saturation>0){
        const age=Math.exp(-dt*.13);
        this.saturation*=age;
        for(const h of hairs)h.moist*=age;
        for(const g of this.groups)if(g)g.volume*=age;
      }
      return !!this.fallback?.finish(hand,s,p,dt,false)||was;
    }
    for(const g of this.groups){
      if(!g)continue;
      g.x=g.y=g.z=g.shear=g.drag=g.loss=g.weight=0;
      g.volume=Math.max(0,g.volume*(1-.24*dt)-.00063*dt);
      g.released=Math.max(0,g.released-dt);
    }
    this.transfer(s,p,dt,down,brush);
    let ejected=0;
    for(const g of this.groups){
      if(!g?.weight||g.anchor<0||!g.volume)continue;
      const t=p.tips[g.anchor];
      const r=radiusOf(g.volume);
      // Weber and acceleration Bond terms compare motion against capillary
      // retention. Surfactant lowers the pinning force. No motion, no fling.
      const we=g.shear*r/36000;
      const bo=g.drag*r*r/18000;
      const load=(we+1.65*bo+.59*g.loss)/(g.pin*(1-.28*g.soap));
      g.stress=g.stress*Math.exp(-dt*12)+Math.max(0,Math.min(5,load)-.7)*dt*8;
      if(this.track&&load>.33&&!g.released&&r>.102&&g.stress>.36+.81*g.seed){
        const mist=hand.streams?.mist||(this.fallback??=new Mist(this.scene));
        ejected+=this.eject(mist,s,g,t,dt,load);
      }
      this.pendant(s,t,g,radiusOf(g.volume),clamp(g.stress));
    }
    this.track=true;
    if(ejected)p.shed=clamp(p.shed+.17*ejected);
    mesh.visible=!!mesh.count;
    if(mesh.visible){
      for(const attr of [mesh.instanceMatrix,mesh.geometry.attributes.liquidState]){
        attr.clearUpdateRanges();attr.addUpdateRange(0,mesh.count*attr.itemSize);
        attr.needsUpdate=true;
      }
    }
    this.fallback?.finish(hand,s,p,dt,false);
    return was||mesh.visible||!!ejected;
  }
}
