import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {Mist} from './mist.js';

const PI=Math.PI,TAU=2*PI,COLUMNS=768,ROWS=120,SPAN=136;
const CAP=660,MAX_AIR=256;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const wrap=t=>t-TAU*Math.floor(t/TAU+.5);
const temp=new T.Object3D(),basis=new T.Matrix4();
const tangent=new T.Vector3(),across=new T.Vector3(),normal=new T.Vector3();
const mat=(color,roughness=.39,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});

// Local -Y is the nozzle. The trigger and the liquid line move independently
// from the merged rigid shells so the tool adds only a handful of draw calls.
function atomizer(parent,col){
  const group=new T.Group(),parts=new Map();
  const pump=mat(0x1c5552,.31),mint=mat(0x67bfad,.44),ivory=mat(0xfff5de,.24);
  const seal=mat(0x203432,.49),copper=col.brass||mat(0xc69852,.21,.63);
  const shell=mat(0xb7efe7,.085,.13),fluid=mat(0x27a994,.15,.09);
  shell.transparent=fluid.transparent=true;shell.depthWrite=fluid.depthWrite=false;
  shell.opacity=.32;fluid.opacity=.76;
  function add(g,m){if(!parts.has(m))parts.set(m,[]);parts.get(m).push(g.index?g.toNonIndexed():g)}
  const box=(x,y,z,w,h,d,r,m)=>add(new RoundedBoxGeometry(w,h,d,3,r).translate(x,y,z),m);
  const rod=(a,b,r,k,m)=>add(new T.CylinderGeometry(k,r,b-a,40).translate(0,.5*(a+b),0),m);
  const lathe=(m,p)=>add(new T.LatheGeometry(p.map(([r,z])=>new T.Vector2(r,z)),56)
    .rotateX(Math.PI/2).translate(0,21,0),m);
  rod(-.24,1.7,2.17,2.57,copper);rod(-.28,-.17,.71,.82,seal);
  rod(1.15,6.71,3.31,4.02,pump);rod(6.23,7.1,4.23,4.29,copper);
  for(let j=0;j<20;j++){
    const a=TAU*j/20;
    box(3.53*Math.cos(a),4.3,3.53*Math.sin(a),.54,3.66,.55,.18,pump);
  }
  box(0,17.54,0,10.3,22.16,10.9,3.1,ivory);
  box(0,23.8,6.1,10.4,14.8,10.9,3.68,pump);
  box(0,23.2,-4.29,8.08,12.5,3.26,1.48,mint);
  add(new T.CylinderGeometry(1.3,1.3,10.71,22).rotateZ(PI*.5).translate(0,12.02,4.1),copper);
  const trigger=new T.Group();group.add(trigger);trigger.position.set(0,12.02,4.1);
  const lever=new T.Mesh(new RoundedBoxGeometry(4.62,4.18,15.93,4,1.71),pump);
  lever.position.set(0,-.37,7.4);trigger.add(lever);
  for(let i=0;i<4;i++){
    const rib=new T.Mesh(new RoundedBoxGeometry(3.9,.51,.61,2,.23),mint);
    rib.position.set(0,-2.39,8+i*1.48);trigger.add(rib);
  }
  lathe(pump,[[0,9.6],[6.52,9.6],[7,10.3],[7,12.4],[6.42,13.2],[0,13.2]]);
  lathe(ivory,[[0,12],[7.22,12],[7.62,12.61],[7.62,18.21],[7.07,18.92],[0,19]]);
  for(let j=0;j<37;j++){
    const a=TAU*j/37;
    box(7.63*Math.cos(a),21+7.63*Math.sin(a),15.47,.45,.46,4.63,.16,ivory);
  }
  lathe(copper,[[6.7,18.61],[7.23,18.8],[7.23,19.52],[6.4,19.78]]);
  lathe(shell,[[6.24,19.43],[6.24,22.12],[7.5,23.04],[11.95,24.83],[13.29,27.34],
    [13.13,34.1],[12.54,36.3],[12.54,44],[13.14,46],[13.14,54.89],
    [13.46,55.75],[13.21,57],[12.33,58],[10,58.5],[8.41,57.83],[0,57.83]]);
  lathe(fluid,[[0,31.2],[11.56,31.21],[12.54,30.9],[12.56,33.81],[12.08,36.31],
    [12.06,44.4],[12.56,46.43],[12.59,54.65],[11.7,57.18],[8.09,57.2],[0,57.18]]);
  add(new T.CylinderGeometry(.47,.56,37,18).rotateX(PI*.5).translate(0,21,37),ivory);
  for(let j=0;j<4;j++){
    add(new T.TorusGeometry(13.14,.19,8,60).translate(0,21,48+j*1.63),shell);
    box(-8.64,29.14,37.7+j*1.74,1.99,.34,.41,.14,ivory);
  }
  lathe(pump,[[12.12,35.84],[12.85,36.04],[12.85,45.08],[12.19,45.22]]);
  for(const [x,z,r] of [[-.34,40.55,2.53],[3.36,38.43,1.09],[-3.57,42.47,.84]])
    add(new T.TorusGeometry(r,.35,7,26).rotateX(PI*.5).translate(x,21+Math.sqrt(12.9**2-x*x),z),ivory);
  for(const [m,geos] of parts){
    const mesh=new T.Mesh(mergeGeometries(geos),m);
    if(m===shell||m===fluid)mesh.renderOrder=m===shell?10:9;
    group.add(mesh);
  }
  group.visible=false;parent.add(group);
  return {group,trigger,tip:group.position,right:new T.Vector3(),forward:new T.Vector3(),impact:null};
}

// Wet film is stored in unwrapped tread coordinates, so rolling the wheel
// never drags the soapy patch over the solid lugs or leaves a mark in space.
function coating(s,R){
  const count=COLUMNS*ROWS,wet=new Float32Array(count),froth=new Float32Array(count);
  const dw=new Float32Array(count),df=new Float32Array(count);
  const bytes=new Uint8Array(count*2);
  const map=new T.DataTexture(bytes,COLUMNS,ROWS,T.RGFormat);
  map.wrapS=T.RepeatWrapping;map.minFilter=map.magFilter=T.LinearFilter;
  map.needsUpdate=true;
  const amplitude={value:1},seen=new Set();
  s.rubber.traverse(m=>{
    if(!m.isMesh||!m.geometry.attributes.mould||seen.has(m.material))return;
    const material=m.material,compile=material.onBeforeCompile;
    const cache=material.customProgramCacheKey();
    seen.add(material);
    material.customProgramCacheKey=()=>cache+'-soap-film';
    material.onBeforeCompile=function(shader,renderer){
      compile.call(this,shader,renderer);
      shader.uniforms.soapMap={value:map};shader.uniforms.soapAmplitude=amplitude;
      shader.vertexShader='varying vec3 treadSoap;\n'+shader.vertexShader.replace('void main() {',`
        void main() {
          treadSoap=position-vec3(0.,${R.toFixed(4)},0.);
      `);
      shader.fragmentShader='varying vec3 treadSoap;uniform sampler2D soapMap;uniform float soapAmplitude;\n'+shader.fragmentShader
        .replace('#include <alphamap_fragment>',`
          #include <alphamap_fragment>
          vec2 pathUV=vec2(atan(treadSoap.x,treadSoap.y)/6.2831853+.5,treadSoap.z/136.+.5);
          vec2 film=texture2D(soapMap,pathUV).rg*soapAmplitude;
          float treadFacing=smoothstep(.27,.82,tyreUv.z);
          float wetness=smoothstep(.006,.69,film.x)*mix(.24,1.,treadFacing);
          vec2 detailUV=pathUV*vec2(1117.,161.);
          detailUV+=.49*vec2(sin(detailUV.y*.84+detailUV.x*.53),sin(detailUV.x*.78-detailUV.y*.56));
          float coverage=film.y*treadFacing;
          if(coverage>.002){
            vec2 ij=floor(detailUV);
            float seed=fract(sin(dot(ij,vec2(31.73,67.43)))*45783.93);
            float dst=length(fract(detailUV)-.5+.183*vec2(sin(seed*6.28),cos(seed*6.28)));
            float thin=abs(dst-.041-.294*seed);
            float pad=max(fwidth(thin),.046);
            float ring=1.-smoothstep(.017,.017+pad,thin);
            float swirl=.48+.26*sin(.57*detailUV.x-.39*detailUV.y)+.26*cos(.79*detailUV.y);
            coverage*=(.085+.69*ring+.04*seed)*mix(.18,.84,swirl);
          }
          diffuseColor.rgb*=1.-.49*wetness;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.47,.69,.66),coverage);
        `)
        .replace('#include <metalnessmap_fragment>',`
          #include <metalnessmap_fragment>
          roughnessFactor=mix(roughnessFactor,.11+.08*coverage,wetness*.93);
        `);
    };
    material.needsUpdate=true;
  });
  let active=false;
  const arc=COLUMNS/(TAU*R),axial=ROWS/SPAN;
  const at=(theta,z)=>((Math.floor((theta/TAU+.5)*COLUMNS)%COLUMNS+COLUMNS)%COLUMNS)+COLUMNS*clamp(Math.floor((z/SPAN+.5)*ROWS),0,ROWS-1);
  const sample=(theta,z)=>wet[at(theta,z)];
  function paint(theta,z,r,amount,foam){
    const u=(theta/TAU+.5)*COLUMNS,v=(z/SPAN+.5)*ROWS;
    const a=r*arc+.63,b=r*axial+.63;
    for(let j=Math.max(0,Math.floor(v-b));j<Math.min(ROWS,v+b);j++){
      for(let i=Math.floor(u-a);i<u+a;i++){
        const k=j*COLUMNS+((i%COLUMNS+COLUMNS)%COLUMNS);
        const f=1-((i+.5-u)/a)**2-((j+.5-v)/b)**2;
        if(f<=0)continue;
        wet[k]=clamp(wet[k]+f*amount);
        froth[k]=clamp(froth[k]+f*foam);
      }
    }
    active=true;
  }
  function step(dt){
    if(!active)return false;
    const roll=s.roll||0,omega=Math.abs(s.omega||0);
    let alive=false;
    for(let i=0;i<count;i++){
      const h=wet[i];if(h<=0)continue;
      const col=i%COLUMNS,row=i/COLUMNS|0;
      const t=TAU*((col+.5)/COLUMNS-.5)+roll;
      const flow=dt*h*h*(.48+8.5*h);
      const run=Math.sin(t)*flow,side=(row/ROWS-.5)*Math.cos(t)*.35*flow;
      const dx=clamp(Math.abs(run),0,h*.53),dz=clamp(Math.abs(side),0,h*.16);
      const dst=run>0?i+(col===COLUMNS-1?1-COLUMNS:1):i+(col? -1:COLUMNS-1);
      const across=i+(side>0?COLUMNS:-COLUMNS);
      const f=froth[i]/h*.51;
      dw[dst]+=dx;df[dst]+=f*dx;
      if(across>=0&&across<count){dw[across]+=dz;df[across]+=f*dz}
      dw[i]-=dx+dz;df[i]-=f*(dx+dz);
    }
    for(let i=0;i<count;i++){
      if(!wet[i]&&!dw[i]&&!bytes[i*2])continue;
      const w=wet[i]=clamp(wet[i]+dw[i]-dt*(.065+.029*omega));
      const f=froth[i]=w?clamp(froth[i]+df[i]-dt*(.095+.26*froth[i]),0,w*.83):0;
      bytes[i*2]=Math.round(w*255);bytes[i*2+1]=Math.round(f*255);
      dw[i]=df[i]=0;
      if(w>0)alive=true;
    }
    active=alive;map.needsUpdate=true;return true;
  }
  function reset(){
    for(const arr of [wet,froth,dw,df,bytes])arr.fill(0);
    active=false;map.needsUpdate=true;
  }
  return {sample,paint,step,reset,amplitude};
}

// Both tiny surface beads and the air-filled membranes reflect the workshop.
// Only visible bubbles request a single screen copy, shared by both batches.
function bubbles(parent){
  const uniforms={backgroundMap:{value:null},resolution:{value:new T.Vector2()}};
  let frame=-1;
  function capture(renderer){
    if(renderer.info.render.frame===frame)return;
    frame=renderer.info.render.frame;
    const res=renderer.getDrawingBufferSize(uniforms.resolution.value);
    let t=uniforms.backgroundMap.value;
    if(!t||t.image.width!==res.x||t.image.height!==res.y){
      t?.dispose();t=uniforms.backgroundMap.value=new T.FramebufferTexture(res.x,res.y);
      t.magFilter=t.minFilter=T.LinearFilter;
    }
    renderer.copyFramebufferToTexture(t);
  }
  const mat=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,toneMapped:false,
    vertexShader:`
      attribute vec4 phase;
      varying vec3 N,eye;
      varying vec4 soapState;
      varying vec2 shift;
      void main(){
        mat3 b=mat3(modelMatrix*instanceMatrix);
        vec4 pos=modelMatrix*instanceMatrix*vec4(position,1.);
        vec3 norm=b*(normal/vec3(dot(b[0],b[0]),dot(b[1],b[1]),dot(b[2],b[2])));
        N=normalize(norm);eye=cameraPosition-pos.xyz;
        soapState=phase;
        gl_Position=projectionMatrix*viewMatrix*pos;
        vec3 ray=refract(-normalize(eye),N,mix(.757,.963,phase.x));
        vec4 bend=projectionMatrix*viewMatrix*vec4(pos.xyz+ray*length(b[0])*1.44,1.);
        shift=(bend.xy/bend.w-gl_Position.xy/gl_Position.w)*.5;
      }`,
    fragmentShader:`
      uniform sampler2D backgroundMap;
      uniform vec2 resolution;
      varying vec3 N,eye;
      varying vec4 soapState;
      varying vec2 shift;
      void main(){
        vec3 n=normalize(N),v=normalize(eye);
        float incidence=clamp(dot(n,v),0.,1.);
        vec3 reflectDir=reflect(-v,n);
        float rim=pow(1.-incidence,1.78);
        float sky=smoothstep(-.55,.26,reflectDir.y-.22*reflectDir.z);
        vec3 base=texture2D(backgroundMap,gl_FragCoord.xy/resolution+shift).rgb;
        vec3 skyColor=mix(vec3(.065,.12,.13),vec3(.76,.93,.99),sky);
        float film=soapState.x;
        float optical=incidence*(17.+soapState.y*3.)+n.y*2.4+soapState.w;
        vec3 spectral=.5+.5*cos(optical+vec3(.0,2.0944,4.1888));
        vec3 water=base*vec3(.89,.95,1.)+vec3(.048,.079,.091);
        water=mix(water,skyColor,.098+.69*rim);
        water+=film*(.056+.32*rim)*spectral;
        float spec=max(.0,dot(reflectDir,normalize(vec3(-.41,.86,-.53))));
        float light=smoothstep(.878,.959,spec)*.42+pow(spec,128.)*.83;
        light+=.43*pow(max(0.,dot(reflectDir,normalize(vec3(.78,.61,-.31)))),35.);
        float thin=smoothstep(.78,1.,rim);
        float caustic=pow(max(0.,dot(n,normalize(vec3(.37,.52,.73)))),14.);
        water+=vec3(.87,.96,1.)*(light+.39*caustic+thin*.39+.084*sky*film);
        gl_FragColor=vec4(water,soapState.z);
      }`
  });
  function create(count,segs){
    const g=new T.SphereGeometry(1,segs,segs*.7|0);
    g.setAttribute('phase',new T.InstancedBufferAttribute(new Float32Array(count*4),4).setUsage(T.DynamicDrawUsage));
    const m=new T.InstancedMesh(g,mat,count);parent.add(m);m.count=0;
    m.visible=m.frustumCulled=false;m.renderOrder=segs>16?5:4;
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.onBeforeRender=capture;
    return m;
  }
  return {beads:create(CAP,12),air:create(MAX_AIR,26)};
}

function upload(mesh){
  mesh.visible=mesh.count>0;
  if(!mesh.visible)return;
  for(const a of [mesh.instanceMatrix,mesh.geometry.attributes.phase]){
    a.clearUpdateRanges();a.addUpdateRange(0,mesh.count*a.itemSize);a.needsUpdate=true;
  }
}

export function createSoap(s,models,col){
  const R=s.radius,sites=s.sites,layer=coating(s,R);
  const tool=atomizer(s.root,col),{beads,air}=bubbles(s.rubber);
  const splash=[],froth=sites.map(()=>[]);
  const target=new T.Vector3(),n=new T.Vector3(),right=new T.Vector3(),down=new T.Vector3();
  const side=new T.Vector3();
  let time=0,hidden=false,mask=0,randomState=937619,lastBubble=0,lastSpray=0,on=false;
  const rnd=()=>((randomState=Math.imul(1664525,randomState)+1013904223|0)>>>0)/4294967296;
  // Preserve the seal state at emission, so mist already airborne before a
  // repair cannot count as a fresh leak test after the plug has been trimmed.
  class Spray extends Mist{
    particle(...args){
      const a=super.particle(...args);
      if(a)a.mask=mask;
      return a;
    }
    impact(hand,t,p,a,speed){
      this.contact=a;
      super.impact(hand,t,p,a,speed);
    }
  }
  const mist=new Spray(s.root);
  const fixture={width:2*R,depth:124,height:2*R+6,id:'rubber',cell:()=>0,soil:{water:[.78]},
    floorAt(x,z){
      if(Math.abs(z)>62||Math.abs(x)>=R)return 0;
      const c=s.crown(z);
      if(Math.abs(x)>=c)return 0;
      const angle=Math.asin(x/c);
      let y=R+Math.sqrt(c*c-x*x);
      const theta=wrap(angle-(s.roll||0));
      const tread=s.radialAt?.(theta,z)??c;
      y-=Math.max(0,c-tread)/Math.max(.38,Math.cos(angle));
      for(let i=0;i<sites.length;i++){
        const q=sites[i];
        if(q.pulled||q.visibleToUser===false||Math.abs(z-q.z)>4.65)continue;
        if((x-q.x)**2+(z-q.z)**2<17.4)y+=4.65;
      }
      return y;
    }};
  function sprinkle(theta,z,r,foam=0){
    if(splash.length>=CAP){
      const j=rnd()*CAP|0;
      if(splash[j].r>r)return;
      splash[j]=splash[splash.length-1];splash.pop();
    }
    splash.push({theta,z,r,foam,v:0,u:0,t:0,life:2.1+rnd()*3.43,seed:rnd()});
  }
  tool.impact=(_,p,x,z,r,jet,speed)=>{
    const particle=mist.contact;
    const theta=wrap(Math.asin(clamp(x/s.crown(z),-1,1))-(s.roll||0));
    if(r<.035)return;
    const dose=clamp(r*r*speed*.013);
    layer.paint(theta,z,.72+8*r,dose,dose*(.41+.44*rnd()));
    if(r>.105&&rnd()<.28)sprinkle(theta,z,.088+2.36*r,rnd()*.53);
    for(let i=0;i<sites.length;i++){
      const q=sites[i];
      if(Math.abs(z-q.z)>7)continue;
      const dist2=(R*wrap(theta-q.theta))**2+(z-q.z)**2;
      if(dist2>44)continue;
      const wet=dose*clamp(1-dist2/44);
      q.soap=clamp(q.soap+.38*wet*(1-.81*q.soap));
      if(!particle.secondary&&!particle.haze&&dist2<22.2&&speed>165&&
         q.visibleToUser!==false&&(!q.trimmed||(particle.mask&(1<<i))))q.sprayHit=true;
    }
  };
  function position(p,active,scale){
    const z=clamp(p.tz??p.z??0,-60.8,60.8),c=s.crown(z),x=clamp(p.tx??p.x??0,-c+.16,c-.16);
    const t=Math.asin(x/c),sin=Math.sin(t),cos=Math.cos(t);
    target.set(x,R+c*cos,z);
    normal.set(sin,cos,.00168*z+.3*(z/63)**7).normalize();
    if(p.camera){
      right.setFromMatrixColumn(p.camera.matrixWorld,0);
      down.setFromMatrixColumn(p.camera.matrixWorld,1).negate();
    }else{right.set(1,0,0);down.set(0,0,1)}
    right.addScaledVector(normal,-normal.dot(right)).normalize();
    if(right.lengthSq()<.001)right.set(cos,-sin,0);
    side.crossVectors(right,normal).normalize();
    if(side.dot(down)<0)side.negate();
    const flip=(p.u??.5)>.68?-1:1;
    tool.right.copy(right);tool.forward.copy(side);
    tool.tip.copy(target).addScaledVector(normal,30*scale).addScaledVector(right,25.6*scale*flip)
      .addScaledVector(side,3.5*scale);
    n.subVectors(tool.tip,target).normalize();
    tangent.crossVectors(n,side).normalize();
    across.crossVectors(tangent,n).normalize();
    tool.group.quaternion.setFromRotationMatrix(basis.makeBasis(tangent,n,across));
    tool.group.scale.setScalar(scale);
    tool.trigger.rotation.x=active?.22+.065*Math.cos(time*22):.46;
    return {tool:'spray',x,z,active,range:scale*.50};
  }
  function rain(dt){
    const roll=s.roll||0,omega=s.omega||0;
    beads.count=0;
    for(let i=splash.length-1;i>=0;i--){
      const a=splash[i];
      a.t+=dt;
      if(a.t>=a.life||Math.abs(a.z)>62){
        splash[i]=splash.at(-1);splash.pop();continue;
      }
      const gravity=Math.sin(a.theta+roll),height=s.crown(a.z);
      const release=clamp((a.r-.23+.15*layer.sample(a.theta,a.z))*3);
      const slip=clamp(1-Math.exp(-dt*11));
      a.v+=(release*(32*gravity-.72*omega)-a.v)*slip;
      a.u+=(release*(.16*a.z*Math.cos(a.theta+roll))-a.u)*slip;
      const theta=wrap(a.theta+a.v*dt/R),z=a.z+a.u*dt;
      const r=s.radialAt?.(a.theta,a.z)??height;
      const next=s.radialAt?.(theta,z)??s.crown(z);
      if(next-r<.89){a.theta=theta;a.z=z}
      else{a.u*=.2;a.v*=.2}
      if(Math.abs(a.v)+Math.abs(a.u)>3)layer.paint(a.theta,a.z,.68,.65*dt,.054*dt);
      const st=Math.sin(a.theta),ct=Math.cos(a.theta),b=.00168*a.z+.3*(a.z/63)**7;
      const size=a.r*clamp((a.life-a.t)*2.4);
      const level=(s.radialAt?.(a.theta,a.z)??s.crown(a.z))+size*.19;
      temp.position.set(st*level,R+ct*level,a.z);temp.rotation.set(Math.atan(b),0,-a.theta,'ZXY');
      temp.scale.set(size*(1+.018*Math.abs(a.v)),size*.79,size);temp.updateMatrix();
      beads.setMatrixAt(beads.count,temp.matrix);
      beads.geometry.attributes.phase.setXYZW(beads.count++,a.foam,a.seed,clamp(size*8),a.t);
    }
    upload(beads);
  }
  function gas(i,dt,emit){
    const q=sites[i],mount=models[i].mount,list=froth[i];
    const theta=q.theta+(s.roll||0),pressure=clamp((s.pressure??245)/240,0,1.1);
    const flow=q.patched?0:Math.max(0,q.flow||0);
    const strength=Math.pow(flow,.67)*Math.sqrt(pressure);
    q.soap=clamp(Math.max(q.soap*Math.exp(-dt*(.114+.091*strength+.055*Math.abs(s.omega||0))),
                          layer.sample(q.theta,q.z)*.7)-dt*.004);
    if(q.patched||q.trimmed){q.bubbles=0;list.length=0;return}
    const wet=clamp((q.soap-.024)*4);
    // Integrate the gas supply as volume (r^3). Increasing pressure grows a
    // bubble faster, while a tightly fitted nail only feeds a small collar.
    const supplied=dt*strength*wet*56;
    if(supplied>0){
      let source=list.find(a=>a.pinned);
      if(!source&&list.length<27){
        const phase=rnd()*TAU,offset=q.pulled?.83:4.06;
        source={x:Math.cos(phase)*offset,z:Math.sin(phase)*offset,h:0,
          phase,v:.012,t:0,burst:0,pinned:true,wobble:0,
          limit:(.87+strength*.81+rnd()*.73)**3,life:.64+.71*rnd()+.38*wet};
        list.push(source);
      }
      if(source){
        source.v+=supplied;
        if(source.v>source.limit){
          source.pinned=false;
          source.h=.02;
          if(q.visibleToUser!==false&&time>lastBubble){
            emit('bubble',clamp(.15+.31*strength+.2*wet),q.x,q.z);
            lastBubble=time+.13+rnd()*.14;
          }
        }
      }
      q.soap=clamp(q.soap-supplied*.00079);
    }
    for(let j=list.length-1;j>=0;j--){
      const a=list[j];a.t+=dt;
      if(a.burst>0){
        a.burst+=dt;
        if(a.burst>.075){list[j]=list.at(-1);list.pop();continue}
      }else if(!a.pinned){
        const lateral=1.95+4.37*strength;
        a.x+=dt*(Math.cos(a.phase)*lateral+Math.sin(theta)*3.1-(s.omega||0)*2.4);
        a.z+=dt*(Math.sin(a.phase)*lateral+.06*q.z*Math.cos(theta));
        a.h+=dt*strength*(.82+Math.cos(theta)*.36);
        a.wobble*=Math.exp(-dt*7);
        // Two draining films merge when the separating wall thins; preserve
        // volume and position of the centre of gas rather than adding radii.
        for(let k=0;k<j;k++){
          const b=list[k];
          if(b.pinned||b.burst||b.t<.18||a.t<.18)continue;
          if((a.x-b.x)**2+(a.z-b.z)**2>(Math.cbrt(a.v)+Math.cbrt(b.v))**2*.28)continue;
          const f=a.v/(b.v+a.v);
          b.x+=(a.x-b.x)*f;b.z+=(a.z-b.z)*f;b.h+=(a.h-b.h)*f;
          b.v+=a.v;b.wobble=.36;b.t*=.82;
          list[j]=list.at(-1);list.pop();break;
        }
        if(list[j]!==a)continue;
      }
      if(!a.burst&&(a.t>a.life||a.v>58||!strength||q.soap<.02)){
        a.burst=.0001;
        const rr=Math.cbrt(a.v);
        if(rr>.76){
          for(let n=0;n<4;n++){
            const angle=rnd()*TAU;
            sprinkle(q.theta+(a.x+rr*1.2*Math.cos(angle))/R,q.z+a.z+rr*Math.sin(angle),.12+.27*rnd(),.97);
          }
          if(q.visibleToUser!==false&&time>lastBubble){
            emit('bubble',clamp(rr*.22),q.x,q.z);lastBubble=time+.15;
          }
        }
      }
    }
    mount.updateMatrix();
    for(const a of list){
      if(air.count>=MAX_AIR)break;
      const r=Math.cbrt(a.v),pop=a.burst/.075;
      const pulse=1+Math.cos(a.t*31)*a.wobble;
      const spread=r*pulse*(1+.42*pop);
      temp.position.set(a.x,.062+a.h+r*.65,a.z);
      temp.rotation.set(0,0,-.12*Math.sin(theta));
      temp.scale.set(spread,Math.max(.012,r*(1.02-.69*pop)/pulse),spread);
      temp.updateMatrix();temp.matrix.premultiply(mount.matrix);
      air.setMatrixAt(air.count,temp.matrix);
      air.geometry.attributes.phase.setXYZW(air.count++,1,a.phase/TAU,.93*clamp(1-pop),a.t*2.9);
    }
    q.bubbles=list.length;
  }
  function hide(value=true){
    hidden=!!value;layer.amplitude.value=hidden?0:1;
    if(hidden)tool.group.visible=mist.cloud.visible=air.visible=beads.visible=false;
    else{air.visible=!!air.count;beads.visible=!!beads.count}
  }
  function reset(){
    hide(false);on=false;time=lastBubble=lastSpray=0;
    randomState=937619;mask=0;
    fixture.soil={water:[.78]};mist.begin(fixture);mist.cloud.visible=false;
    tool.group.visible=false;
    splash.length=air.count=beads.count=0;upload(air);upload(beads);
    layer.reset();
    sites.forEach((q,i)=>{q.soap=0;q.sprayHit=false;q.bubbles=0;froth[i].length=0});
  }
  function step(p,dt,emit=()=>{}){
    mask=0;
    for(let i=0;i<sites.length;i++){
      const q=sites[i];q.sprayHit=false;
      if(q.trimmed)mask|=1<<i;
    }
    if(hidden||s.comparing||s.done){
      if(!hidden)hide(true);
      return false;
    }
    time+=dt;
    const old=on;
    const show=p.tool==='soap'&&!!p.tyreHit&&!s.grabbed&&(p.active||p.hover);
    tool.group.visible=!!show;
    const active=!!show&&p.active;
    const aiming=show?position(p,active,Math.max(.41,p.range??1)):{tool:'spray',active:false};
    const spraying=mist.finish(tool,fixture,aiming,dt,show);
    if(active&&time>=lastSpray){
      emit('spray',.48+.22*Math.cos(time*22),aiming.x,aiming.z);lastSpray=time+.094;
    }
    air.count=0;
    for(let i=0;i<sites.length;i++)gas(i,dt,emit);
    rain(dt);upload(air);
    const moving=layer.step(dt);
    on=!!(show||spraying||moving||air.count||beads.count);
    return old||on;
  }
  reset();
  return {step,reset,hide};
}
