import * as T from 'three';
import {clamp,TAU} from './soil.js';

const CAP=650, FILM=2900, BUBBLES=880, CELL=5;
const tileCols=80;
const volume=r=>r*r*r;
const symmetric=()=>Math.random()*2-1;
const unitY=new T.Vector3(0,1,0);
const transform=new T.Object3D(),matrix=new T.Matrix4();

// Clip a particle's motion in the contact patch's frame against each edge
// of an oriented box. This also handles motion faster than the rubber lip.
function intercept(a,b,x,z,r){
  const v=x-b.x,w=z-b.z;
  const u1=v*b.ax+w*b.az,v1=w*b.ax-v*b.az;
  const width=b.w+r,depth=b.h+r;
  if(Math.abs(u1)<=width&&Math.abs(v1)<=depth)return u1;
  if(!a)return NaN;
  const dx=x-a.x,dz=z-a.z,u0=dx*a.ax+dz*a.az,v0=dz*a.ax-dx*a.az;
  if((u1>width&&u0>width)||(u1<-width&&u0<-width)||
     (v1>depth&&v0>depth)||(v1<-depth&&v0<-depth))return NaN;
  const du=u1-u0,dv=v1-v0;
  let lo=0,hi=1;
  if(du!==0){
    lo=Math.max(lo,((du>0?-width:width)-u0)/du);
    hi=Math.min(hi,((du>0?width:-width)-u0)/du);
  }
  if(dv!==0){
    lo=Math.max(lo,((dv>0?-depth:depth)-v0)/dv);
    hi=Math.min(hi,((dv>0?depth:-depth)-v0)/dv);
  }
  return lo>hi?NaN:u0+du*(lo+hi)*.5;
}

// One screen copy after the pane and metal have rendered. Refract the actual scene
// into the meniscus, including the dirt underneath and the view through the pane.
const vertex=`
  attribute vec4 liquid;
  varying vec3 local, V, N;
  varying vec4 params;
  varying vec2 offsetUV;
  uniform float focal;
  void main(){
    vec3 v=position;
    params=liquid;
    mat3 b=mat3(instanceMatrix);
    #ifndef FILM
      // The moving contact line is round at its foot and tapered at the tail.
      float q=liquid.w;
      v.x*=1.+q*v.z;
      vec3 n=vec3(position.x/(1.+q*v.z),position.y,position.z-q*position.x*position.x/(1.+q*v.z));
      N=b*(n/vec3(dot(b[0],b[0]),dot(b[1],b[1]),dot(b[2],b[2])));
    #else
      N=normalize(b[0]);
    #endif
    vec3 pos=(instanceMatrix*vec4(v,1.)).xyz;
    V=cameraPosition-pos;
    local=position;
    gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
    offsetUV=vec2(0.);
    #ifndef FILM
      vec3 ray=refract(-normalize(V),normalize(N),.7502);
      float t=v.y*length(b[1])/max(.22,-ray.y);
      vec4 bend=projectionMatrix*viewMatrix*vec4(pos+ray*t,1.);
      offsetUV=(bend.xy/bend.w-gl_Position.xy/gl_Position.w)*.5*min(focal,1.8);
    #endif
  }`;
const fragment=`
  uniform sampler2D backdrop;
  uniform sampler2D garden;
  uniform float focal;
  uniform vec3 paneSize;
  uniform vec2 resolution;
  varying vec3 local, V, N;
  varying vec4 params;
  varying vec2 offsetUV;
  void main(){
    vec2 uv=gl_FragCoord.xy/resolution;
    vec3 eye=normalize(V);
    float opacity=params.x;
    float oil=params.y, soap=params.z;
    #ifdef FILM
      float x=local.x;
      vec3 normal=normalize(vec3(0.,1.,0.)+N*x*.95);
      vec2 shift=(mat3(viewMatrix)*N).xy*x*1.5/resolution;
      float a=abs(x);
      opacity*=.79*(1.-smoothstep(.68,1.,a));
      vec3 water=texture2D(backdrop,uv-shift).rgb;
      water*=.84+.06*a;
      water+=vec3(.055,.094,.12)+.23*pow(max(0.,dot(normalize(eye+vec3(-.5,.85,-.2)),normal)),48.);
      water=mix(water,vec3(.90,.96,.98),.36*soap);
      water=mix(water,vec3(.67,.41,.18),.48*oil);
      gl_FragColor=vec4(water,opacity);
    #else
      vec3 n=normalize(N);
      float incidence=clamp(dot(n,eye),0.,1.);
      vec3 reflected=reflect(-eye,n);
      float fresnel=.0204+.9796*pow(1.-incidence,5.);
      vec3 through=texture2D(backdrop,uv+offsetUV).rgb;
      if(focal>2.){
        // Trace the refracted ray back out of the parallel glazing, then onto
        // the same garden plane as the camera sees, even outside the viewport.
        vec3 waterRay=refract(-eye,n,.7502);
        vec3 airRay=refract(waterRay,vec3(0.,1.,0.),1.333);
        vec3 surface=cameraPosition-V;
        float t=(surface.y-paneSize.z)/max(.29,-airRay.y);
        vec2 gardenUV=(surface.xz+airRay.xz*t)/paneSize.xy*vec2(1.,-1.)+.5;
        vec3 lens=pow(texture2D(garden,gardenUV).rgb,vec3(.4545));
        float visibility=smoothstep(.26,.58,-airRay.y);
        through=mix(through,lens,.82*visibility);
        through*=.70+.30*visibility;
      }
      vec3 water=through*vec3(.90,.969,1.)+vec3(.016,.022,.027);
      water=mix(water,vec3(.65,.37,.11),oil*.51);
      vec3 light=normalize(vec3(-.6,.95,-.54));
      float sky=clamp(.41+.62*reflected.y-.31*reflected.z,.0,1.);
      vec3 room=mix(vec3(.097,.12,.13),vec3(.88,.94,1.),sky);
      water=mix(water,room,min(1.,fresnel+.096));
      // A dark edge, a compact caustic opposite the light and a softbox reflection.
      float edge=1.-smoothstep(.03,.52,incidence);
      float inner=pow(max(0.,dot(n,normalize(vec3(.59,.48,.61)))),17.);
      float window=dot(reflected,light);
      float box=smoothstep(.94,.993,window)*(.42+.39*smoothstep(.981,.988,window));
      float line=pow(max(0.,dot(reflected,normalize(vec3(.95,.6,-.18)))),32.);
      float glint=pow(max(0.,window),136.);
      water*=1.-.37*edge;
      water+=vec3(.93,.97,1.)*(inner*.33+.32*line+box*.70+.66*glint);
      if(soap>0.){
        float rim=pow(1.-incidence,.6);
        vec3 interference=.5+.5*cos(incidence*19.+vec3(-1.8,0.,1.5));
        vec3 bubble=through*.94+vec3(.07,.097,.119)+interference*.068;
        bubble=mix(bubble,vec3(.975,.993,1.),min(.95,.19+rim*.85))+glint+box*.48+inner*.18;
        water=mix(water,bubble,soap);
      }
      #ifdef MENISCUS
        // Long window reflections on a rolled, cylindrical contact line.
        float roll=dot(n,eye);
        float glimmer=pow(max(0.,1.-abs(roll-.87)),38.);
        float rim=pow(max(0.,1.-abs(roll-.37)),22.);
        water=mix(water,texture2D(backdrop,uv+offsetUV).rgb,.22);
        water+=vec3(.86,.97,1.)*(.53*glimmer+.31*rim);
        if(soap>.08){
          vec2 bubbleUV=local.xz*3.5;
          vec2 ij=floor(bubbleUV);
          float phase=fract(sin(dot(ij,vec2(34.51,7.73)))*5589.9);
          vec2 site=fract(bubbleUV)-.5+.17*vec2(cos(phase*6.28),sin(phase*6.28));
          float dist=length(site);
          float d=abs(dist-.126-phase*.234);
          float feather=max(.055,fwidth(dist));
          water=mix(water,vec3(.985,.998,1.),soap*(1.-smoothstep(.018,.027+feather,d)));
        }
      #endif
      gl_FragColor=vec4(water,opacity);
    #endif
  }`;

function batch(shape,limit,uniforms,film=false){
  const mat=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,uniforms,
    defines:film?{FILM:1}:{},depthWrite:false,transparent:true,toneMapped:false});
  const attr=new T.InstancedBufferAttribute(new Float32Array(limit*4),4).setUsage(T.DynamicDrawUsage);
  shape.setAttribute('liquid',attr);
  const obj=new T.InstancedMesh(shape,mat,limit);
  obj.frustumCulled=false;obj.instanceMatrix.setUsage(T.DynamicDrawUsage);obj.count=0;
  obj.renderOrder=film?3:4;
  return obj;
}
function upload(batch){
  batch.visible=!!batch.count;
  if(batch.visible)for(const attr of [batch.instanceMatrix,batch.geometry.attributes.liquid]){
    attr.clearUpdateRanges();attr.addUpdateRange(0,batch.count*attr.itemSize);attr.needsUpdate=true;
  }
}
function bead(batch,x,y,z,r,h,l,angle,opacity,oil,foam,stretch){
  if(batch.count>=batch.instanceMatrix.count||r<.02||opacity<.01)return;
  transform.position.set(x,y,z);
  transform.quaternion.setFromAxisAngle(unitY,angle);
  transform.scale.set(r,h,l);
  transform.updateMatrix();
  batch.setMatrixAt(batch.count,transform.matrix);
  batch.geometry.attributes.liquid.setXYZW(batch.count++,opacity,oil,foam,stretch);
}

// Distances in millimetres. A surface has a pinning threshold, a maximum
// gravitational drainage speed and an evaporation / absorption rate.
const properties={
  glass:[.53,65,.16], screen:[.73,40,.48], subway:[.64,56,.217],
  brick:[.80,36,.79], stucco:[.78,32,.88], stone:[.58,60,.20],
  rug:[1,0,3.4], blanket:[1,0,2.6], leather:[1,0,.69],
  wood:[1,0,.66], keyboard:[1,0,.47], tile:[1,0,.34], hood:[1,0,.53], stove:[1,0,.44]
};

export class Runoff {
  constructor(scene){
    this.uniforms={backdrop:{value:null},resolution:{value:new T.Vector2()},focal:{value:1},
      garden:{value:null},paneSize:{value:new T.Vector3()}};
    this.water=batch(new T.SphereGeometry(1,18,8,0,TAU,0,Math.PI*.5),CAP,this.uniforms);
    this.suds=batch(new T.SphereGeometry(1,10,5,0,TAU,0,Math.PI*.5),BUBBLES,this.uniforms);
    this.suds.renderOrder=5;
    this.film=batch(new T.PlaneGeometry(2,2).rotateX(-Math.PI/2),FILM,this.uniforms,true);
    let frame=-1;
    const capture=renderer=>{
      if(renderer.info.render.frame===frame)return;
      frame=renderer.info.render.frame;
      const u=this.uniforms,screen=renderer.getDrawingBufferSize(u.resolution.value);
      let tex=u.backdrop.value;
      if(!tex||tex.image.width!==screen.x||tex.image.height!==screen.y){
        tex?.dispose();
        tex=u.backdrop.value=new T.FramebufferTexture(screen.x,screen.y);
        tex.magFilter=tex.minFilter=T.LinearFilter;
      }
      renderer.copyFramebufferToTexture(tex);
    };
    this.capture=capture;
    for(const mesh of [this.water,this.film,this.suds]){mesh.onBeforeRender=capture;scene.add(mesh)}
    this.head=new Int16Array(tileCols*52);
    this.next=new Int16Array(CAP);
    this.reset();
  }
  reset(){
    this.cloth=null;
    this.uniforms.focal.value=1;
    this.drops=[];this.trails=[];this.bubbles=[];
    for(const mesh of [this.water,this.film,this.suds]){mesh.count=0;mesh.visible=false}
  }
  // A continuous meniscus along the blade shares the droplet render pass.
  ridge(geometry){
    const shader=new T.ShaderMaterial({fragmentShader:fragment,uniforms:this.uniforms,defines:{MENISCUS:1},
      transparent:true,depthWrite:false,toneMapped:false,vertexShader:`
        attribute vec4 liquid;
        varying vec3 local, V, N;
        varying vec4 params;
        varying vec2 offsetUV;
        void main(){
          params=liquid;
          local=position;
          V=cameraPosition-position;
          N=normal;
          gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
          vec3 ray=refract(-normalize(V),N,.7502);
          vec4 bend=projectionMatrix*viewMatrix*vec4(position+ray*liquid.w/max(.26,-ray.y),1.);
          offsetUV=.5*(bend.xy/bend.w-gl_Position.xy/gl_Position.w);
        }`});
    const m=new T.Mesh(geometry,shader);
    m.visible=false;m.frustumCulled=false;m.renderOrder=4;m.onBeforeRender=this.capture;
    return m;
  }
  splash(s,x,z,r,jet=false){
    const a=TAU*Math.random(),kick=jet?35+Math.random()*75:5+Math.random()*22;
    this.shed(s,x,z,.08+r*1.22,Math.cos(a)*kick,Math.sin(a)*kick);
  }
  shed(s,x,z,r,vx,vz,bath=0,oil=0){
    if(s.done||Math.abs(x)>=s.width*.5||Math.abs(z)>=s.depth*.5)return;
    const droplet={x,z,tx:x,tz:z,r:Math.min(2.35,r),vx,vz,
      alpha:1,age:0,seed:Math.random()*TAU,tremor:.4,bath,oil,anchor:.76+Math.random()*.55};
    if(this.drops.length>=CAP){
      // Prefer replacing pinned mist rather than interrupting a running rivulet.
      let i=0;
      for(let j=0;j<16;j++){
        const k=(Math.random()*CAP)|0;
        if(this.drops[k].r<this.drops[i].r)i=k;
      }
      this.drops[i]=droplet;
    }else this.drops.push(droplet);
  }
  lather(s,x,z,r){
    if(s.done||Math.abs(x)>=s.width*.5||Math.abs(z)>=s.depth*.5)return;
    // Foaming nozzle emits little rafts, not free water. The soil solver
    // supplies the dense base; these are the larger bubbles above its skin.
    r=clamp(r,.12,1.2);
    const count=2+Math.floor(4*r);
    for(let i=0;i<count&&this.bubbles.length<BUBBLES*.86;i++){
      const phase=Math.random()*TAU,dx=Math.cos(phase),dz=Math.sin(phase);
      const radial=i?Math.sqrt(Math.random())*r*1.55:0,kick=3+Math.random()*9;
      this.bubbles.push({x:x+radial*dx,z:z+radial*dz,vx:kick*dx,vz:kick*dz,
        r:i?.068+r*(.1+.34*Math.random()):.13+r*.53,life:.98+Math.random()*2.12});
    }
  }
  sweep(prev,now,collect){
    for(const list of [this.drops,this.bubbles,this.trails]){
      for(let i=list.length-1;i>=0;i--){
        const a=list[i];
        const hit=intercept(prev,now,a.x,a.z,list===this.trails?.45:a.r*.65);
        if(!Number.isFinite(hit))continue;
        if(collect){
          if(list===this.trails)collect(hit,.09*a.w*a.w,a.soap,a.oil);
          else if(list===this.drops)collect(hit,volume(a.r)*a.alpha,a.bath,a.oil);
          else collect(hit,.3*volume(a.r),1,0);
        }
        list[i]=list.at(-1);list.pop();
      }
    }
  }
  wipeCloth(p){
    if(!p.active||!p.clothHalf||!p.clothDepth)return;
    const now={x:p.clothX,z:p.clothZ,ax:p.clothXX,az:p.clothXZ,
      w:p.clothHalf,h:p.clothDepth,stroke:p.stroke};
    this.sweep(this.cloth?.stroke===now.stroke?this.cloth:null,now);
    this.cloth=now;
  }
  merge(s){
    // Contacts use a spatial hash. Combine volume and momentum, not radius.
    const {head,next,drops}=this;
    head.fill(-1);
    for(let i=0;i<drops.length;i++){
      const a=drops[i];
      if(a.r<=0)continue;
      const cell=Math.floor((a.z+125)/CELL)*tileCols+Math.floor((a.x+200)/CELL);
      for(let row=-tileCols;row<=tileCols;row+=tileCols)for(let c=cell+row-1;c<=cell+row+1;c++){
        for(let j=head[c];j>=0;j=next[j]){
          const b=drops[j],dx=b.x-a.x,dz=b.z-a.z;
          if(b.r<=0||dx*dx+dz*dz>(a.r+b.r)**2*.84)continue;
          if(Math.abs(s.floorAt(a.x,a.z)-s.floorAt(b.x,b.z))>Math.max(a.r,b.r))continue;
          const v=volume(a.r)+volume(b.r),k=volume(b.r)/v;
          a.x+=dx*k;a.z+=dz*k;
          a.vx+=(b.vx-a.vx)*k;a.vz+=(b.vz-a.vz)*k;
          a.oil+=(b.oil-a.oil)*k;a.bath=Math.max(a.bath,b.bath);
          a.age=Math.min(a.age,b.age);a.tremor=Math.max(a.tremor,Math.min(k,1-k)*.81);
          if(k>.5){a.tx=b.tx;a.tz=b.tz;a.seed=b.seed}
          a.r=Math.min(2.35,Math.cbrt(v));b.r=0;
        }
      }
      next[i]=head[cell];head[cell]=i;
    }
  }
  strand(s,a,rinse){
    const dx=a.x-a.tx,dz=a.z-a.tz,len=Math.hypot(dx,dz);
    if(len<.88)return;
    const steps=Math.ceil(len/1.45);
    for(let i=1;i<=steps;i++){
      const x=a.tx+dx*i/steps,z=a.tz+dz*i/steps;
      const k=s.cell(x,z),soap=s.soil.foam?.[k]||0;
      a.bath=Math.max(a.bath,soap);
      a.oil=Math.max(a.oil,s.soil.oil?.[k]||0);
      const w=a.r*(.39+.09*Math.sin(z*.74+a.seed));
      if(a.r>.36){
        const x0=x-dx/steps,z0=z-dz/steps;
        const y0=s.floorAt(x0,z0),y=s.floorAt(x,z);
        if(Math.abs(y-y0)<1.15&&this.trails.length<FILM)
          this.trails.push({x:(x+x0)*.5,z:(z+z0)*.5,y:(y+y0)*.5+.09,dx:x-x0,dy:y-y0,dz:z-z0,w,
            age:0,life:.34+.74*w,soap:a.bath,oil:a.oil});
        rinse(x,z,Math.max(1.04,w*2.55),clamp(.09+.39*a.r));
      }
    }
    a.tx=a.x;a.tz=a.z;
  }
  drift(s,a,p,d,rinse){
    const vertical=s.window||s.wall;
    const [pin,flow,absorb]=properties[s.id];
    const k=s.cell(a.x,a.z),wet=s.soil.water[k];
    const dx=a.x-p.x,dz=a.z-p.z,dist=Math.hypot(dx,dz)+.01;
    const weight=!p.active?0:p.tool==='brush'?+(s.traces.pass[k]===p.solve):clamp(1-dist/(29*p.range));
    const wind=weight&&p.tool==='air',vac=weight&&p.tool==='vacuum',brush=weight&&p.tool==='brush';
    // Small drops are pinned until gravity overcomes contact angle hysteresis.
    // A wet channel is easier to follow. Porous mortar absorbs the leading edge.
    let factor=clamp((a.r-pin*a.anchor*(1-wet*.29))*1.47);
    let targetZ=flow*factor, targetX=0;
    const height=s.floorAt(a.x,a.z);
    if(vertical&&factor>0){
      const rough=s.id==='brick'||s.id==='stucco'||s.id==='subway';
      const left=s.soil.water[s.cell(a.x-1.7,a.z+2)];
      const right=s.soil.water[s.cell(a.x+1.7,a.z+2)];
      const slope=rough?clamp(s.floorAt(a.x-1.1,a.z)-s.floorAt(a.x+1.1,a.z),-1,1):0;
      targetX=(Math.sin(a.seed*3+a.z*.33)*.083+.27*slope+(right-left)*.41)*targetZ;
      if(rough){
        const rise=s.floorAt(a.x,a.z+1)-height;
        targetZ*=1.-clamp(.37*rise,0,.73);
        if(s.id==='subway'&&height<6.65)targetX+=Math.cos(a.seed)*factor*10;
      }
      if(s.window){
        // Water gathers along the lower gasket instead of climbing over its lip.
        const lip=s.depth*.5-(s.id==='glass'?15:13);
        if(a.z<lip&&a.z>lip-1.2&&height<8){
          a.z=Math.min(a.z,lip-.21);targetZ=0;a.vz=Math.min(0,a.vz);
          targetX=7*Math.sign(Math.cos(a.seed));a.alpha-=d*1.2;
        }
      }
    }
    if(wind||vac){
      const impulse=(vac?-1:1)*weight*199;
      targetX+=(dx/dist+(wind?p.pushX||0:0))*impulse;
      targetZ+=(dz/dist+(wind?p.pushZ||0:0))*impulse;
      a.alpha-=weight*d*(vac?19:6);
    }else if(brush){
      targetX+=s.traces.flowX[k]*210;targetZ+=s.traces.flowZ[k]*210;
      a.alpha-=weight*d*(5+p.speed*5);
    }else if(weight&&p.tool==='foam'){
      a.bath=Math.max(a.bath,weight*.68);
      targetX*=.7;targetZ*=.63;
    }
    const drag=1-Math.exp(-d*(brush||wind||vac?22:factor>0?11:18));
    a.vx+=(targetX-a.vx)*drag;
    a.vz+=(targetZ-a.vz)*drag;
    const mx=s.width*.5-.15,mz=s.depth*.5-.15;
    const x=a.x+a.vx*d,z=a.z+a.vz*d;
    if(Math.abs(x)>mx||Math.abs(z)>mz){a.alpha=0;return}
    const protrusion=s.floorAt(x,z)-height;
    if(protrusion>Math.max(a.r,.96)&&!(s.wall||s.window)){
      a.vx*=-.19;a.vz*=-.19;
    }else{
      a.x=x;a.z=z;
      this.strand(s,a,rinse);
    }
    a.tremor*=Math.exp(-d*13);
    a.bath*=Math.exp(-d*1.15);a.oil*=Math.exp(-d*.35);
    a.age+=d;
    // Water lost to absorption, the narrow leading trail and evaporation.
    a.r-=d*(.14*absorb+.0011*Math.hypot(a.vx,a.vz)+.012);
    a.alpha-=d*Math.max(.022,(absorb+.06)*.38);
    if(a.age>(1.65+2.45*a.anchor)/(1+absorb))a.alpha-=d*1.5;
    if(a.r<.115)a.alpha-=d*4;
  }
  foam(s,p,dt){
    const {bubbles,suds}=this;
    if(p.active&&p.tool==='brush'){
      const count=dt*(95+370*p.speed);
      for(let j=0;j<Math.floor(count+Math.random())&&bubbles.length<BUBBLES*.73;j++){
        const tip=p.tips[Math.floor(Math.random()*p.tips.length)];
        if(!tip?.pressure)continue;
        const x=tip.x,z=tip.z;
        if(Math.abs(x)>=s.width*.5||Math.abs(z)>=s.depth*.5)continue;
        const k=s.cell(x,z),amount=s.soil.foam?.[k]||0;
        if(amount<.04||Math.random()>amount*2)continue;
        bubbles.push({x,z,r:(.085+Math.pow(Math.random(),2)*.57)*Math.sqrt(p.range),
          life:.7+Math.random()*1.74,vx:s.traces.flowX[k]*25,vz:s.traces.flowZ[k]*25});
      }
    }
    for(let i=bubbles.length-1;i>=0;i--){
      const a=bubbles[i],k=s.cell(a.x,a.z),soap=s.soil.foam?.[k]||0;
      const dx=a.x-p.x,dz=a.z-p.z,len=Math.hypot(dx,dz)+.01;
      const influence=p.active?clamp(1-len/(p.range*25)):0;
      let vx=0,vz=(s.window||s.wall)?s.soil.water[k]*6:0;
      if(p.active&&p.tool==='brush'&&s.traces.pass[k]===p.solve){
        vx+=s.traces.flowX[k]*140;vz+=s.traces.flowZ[k]*140;
      }else if(influence&&(p.tool==='foam'||p.tool==='air'||p.tool==='vacuum')){
        const f=influence*(p.tool==='foam'?8:95)*(p.tool==='vacuum'?-1:1);
        vx+=f*dx/len;vz+=f*dz/len;
        if(p.tool!=='foam')a.life-=dt*influence*3.5;
      }
      const drag=1-Math.exp(-dt*13);
      a.vx+=(vx-a.vx)*drag;a.vz+=(vz-a.vz)*drag;
      a.x+=a.vx*dt;a.z+=a.vz*dt;
      a.life-=dt*(soap<.045?6:1);
      if(a.life<=0||Math.abs(a.x)>=s.width*.5||Math.abs(a.z)>=s.depth*.5){
        bubbles[i]=bubbles.at(-1);bubbles.pop();continue;
      }
      const r=a.r*clamp(a.life*8);
      bead(suds,a.x,s.floorAt(a.x,a.z)+.076,a.z,r,r*.86,r,0,clamp(a.life*5),0,.91,0);
    }
  }
  ribbon(s,p,dt){
    const {trails,film}=this;
    for(let i=trails.length-1;i>=0;i--){
      const t=trails[i];
      t.age+=dt;
      if(p.active&&p.tool==='brush'&&s.traces.pass[s.cell(t.x,t.z)]===p.solve)t.age+=dt*3;
      if(p.active&&(p.tool==='vacuum'||p.tool==='air')&&
         Math.hypot(t.x-p.x,t.z-p.z)<18*p.range)t.age+=dt*3;
      if(t.age>=t.life){trails[i]=trails.at(-1);trails.pop();continue}
      const strength=1-t.age/t.life,l=Math.hypot(t.dx,t.dz);
      const width=t.w*(.32+.68*strength),f=.5+.07/l;
      matrix.set(t.dz/l*width,0,t.dx*f,t.x,
                 0,1,t.dy*f,t.y,
                 -t.dx/l*width,0,t.dz*f,t.z,
                 0,0,0,1);
      film.setMatrixAt(film.count,matrix);
      film.geometry.attributes.liquid.setXYZW(film.count++,strength,t.oil,t.soap,0);
    }
  }
  update(s,p,dt,rinse){
    const {drops,water,film,suds}=this;
    if(p.active&&p.tool==='cloth')this.wipeCloth(p);
    else this.cloth=null;
    if(s.done||s.comparing){
      if(!(water.visible||film.visible||suds.visible||drops.length))return false;
      this.reset();return true;
    }
    if(!(drops.length||this.trails.length||this.bubbles.length||water.visible||suds.visible||film.visible||
         (p.active&&p.tool==='brush')))return false;
    water.count=film.count=suds.count=0;
    if(s.id==='glass'&&this.pane!==s){
      this.pane=s;
      this.uniforms.garden.value=null;
      s.root?.traverse(obj=>{
        if(!obj.userData.staticScenery||obj.position.y>=-20||!obj.material?.map)return;
        const geometry=obj.geometry.parameters;
        if(!geometry?.width||!geometry?.height)return;
        this.uniforms.paneSize.value.set(geometry.width,geometry.height,obj.position.y);
        this.uniforms.garden.value=obj.material.map;
      });
    }
    this.uniforms.focal.value=s.id==='glass'&&this.uniforms.garden.value?3:s.window?1.8:1;
    this.foam(s,p,dt);
    // Short substeps prevent tunnelling when a fast drop joins a stationary one.
    const steps=Math.ceil(dt*95);
    for(let j=0;j<steps&&drops.length;j++){
      this.merge(s);
      for(let i=drops.length-1;i>=0;i--){
        const a=drops[i];
        if(a.r>0)this.drift(s,a,p,dt/steps,rinse);
        if(a.r<=.03||a.alpha<=.01){drops[i]=drops.at(-1);drops.pop()}
      }
    }
    this.ribbon(s,p,dt);
    for(const a of drops){
      const k=s.cell(a.x,a.z);
      const y=s.floorAt(a.x,a.z)+.043;
      const speed=Math.hypot(a.vx,a.vz);
      const elongate=clamp(speed/71);
      const flatten=1+a.tremor*Math.cos(a.age*65);
      const w=a.r*flatten*(1-.16*elongate);
      const length=a.r*(1+elongate*.79);
      const h=a.r*(.72-.21*elongate)/flatten;
      const angle=Math.atan2(a.vx,a.vz);
      bead(water,a.x,y,a.z,w,h,length,angle,clamp(a.alpha*2.3),a.oil,a.bath*.42,.38*elongate);
      const soap=Math.max(a.bath,s.soil.foam?.[k]||0);
      if(soap>.12){
        const spin=Math.sin(a.seed);
        for(let i=0;i<4;i++){
          const b=a.seed+i*2.4;
          const r=a.r*(.145+.084*Math.cos(i+spin));
          bead(suds,a.x+Math.cos(b)*w*.81,y+.42*h,a.z+Math.sin(b)*length*.66,
            r,r*.88,r,0,clamp(soap*2)*a.alpha,0,1,0);
        }
      }
    }
    upload(film);upload(water);upload(suds);
    return true;
  }
}
