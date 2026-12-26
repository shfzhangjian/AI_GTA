import * as T from 'three';
import {clamp,randomSource} from './soil.js';

// World units are millimetres. One linked strand per instance, all in one draw.
const ROWS=5, COLS=21, PER=10, COUNT=ROWS*COLS*PER, SEG=10;
import {friction} from './resistance.js';
import {ContactGrid} from './filament-grid.js';
const turns=[.45,1.02,1.57,2.17,2.69,Math.PI].map(a=>[Math.cos(a),Math.sin(a)]);
const profiles={
  // mean tangential grip, resistance to splaying, per-strand surface variation
  keyboard:[.68,.95,.16],rug:[1.12,1.14,.53],blanket:[.94,1.06,.43],
  wood:[.74,.94,.17],tile:[.48,.78,.04],leather:[.83,1.02,.22],
  screen:[.96,1.04,.38],glass:[.39,.76,.02],hood:[.88,1.13,.35],
  stove:[.58,.87,.14],subway:[.49,.83,.06],brick:[1.12,1.21,.46],
  stucco:[.98,1.14,.31],stone:[.55,.91,.12]
};

export function finishHandle(wood,silver){
  for(const mat of [wood,silver]){
    const timber=mat===wood;
    mat.customProgramCacheKey=()=>timber?'brushWood':'brushNickel';
    mat.onBeforeCompile=shader=>{
      shader.vertexShader='varying vec3 grip;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        grip=position;
      `);
      shader.fragmentShader='varying vec3 grip;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        ${timber?`
          float grain=grip.x+.72*grip.z+.18*sin(grip.y*.245+grip.x*.58)+.031*grip.y;
          float rings=grain*8.3+cos(grain*2.82+.3*grip.z)+.4*sin(grain*5.);
          float veins=.5+.5*cos(rings);
          float fleck=sin(grain*68.+sin(grip.y*1.7));
          diffuseColor.rgb*=1.05-.19*pow(veins,5.)+.07*sin(rings*.46)+.045*fleck;
        `:`
          float mill=sin(grip.y*23.+.42*sin(grip.x*2.5))+cos(grip.y*59.);
          diffuseColor.rgb*=.96+.04*mill;
        `}
      `);
    };
  }
}

function filamentMesh(){
  const cyl=new T.CylinderGeometry(1,1,1,5,SEG*2);
  const g=new T.InstancedBufferGeometry();
  g.index=cyl.index;
  g.setAttribute('position',cyl.attributes.position);
  g.setAttribute('normal',cyl.attributes.normal);
  g.instanceCount=COUNT;
  const nodes=[];
  for(let j=0;j<=SEG;j++){
    const a=new T.InstancedBufferAttribute(new Float32Array(COUNT*4),4);
    a.setUsage(T.DynamicDrawUsage);
    g.setAttribute('knot'+j,a);nodes.push(a);
  }
  const colors=new T.InstancedBufferAttribute(new Float32Array(COUNT*3),3);
  g.setAttribute('color',colors);
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.74});
  mat.onBeforeCompile=shader=>{
    shader.vertexShader=`
      attribute vec4 knot0,knot1,knot2,knot3,knot4,knot5,knot6,knot7,knot8,knot9,knot10;
      varying vec4 strand;
    `+shader.vertexShader.replace('#include <beginnormal_vertex>',`
      float f=.5-position.y;
      int k=int(10.*f+.01);
      vec3 nodes[11]=vec3[11](knot0.xyz,knot1.xyz,knot2.xyz,knot3.xyz,knot4.xyz,knot5.xyz,knot6.xyz,knot7.xyz,knot8.xyz,knot9.xyz,knot10.xyz);
      vec3 prev=nodes[max(0,k-1)],center=nodes[k],next=nodes[min(10,k+1)];
      vec3 axis=prev-next;
      if(10.*f-float(k)>.3){
        // Extra rings on the smooth interpolated path, without dipping below
        // either endpoint where a hair has already turned flat.
        vec3 farPoint=nodes[min(10,k+2)];
        axis=1.125*(center-next)-.125*(prev-farPoint);
        vec3 mid=.5*(center+next)+.0625*(center+next-prev-farPoint);
        center=vec3(mid.x,max(mid.y,min(center.y,next.y)),mid.z);
      }
      vec3 up=normalize(axis+vec3(0.,.00001,0.));
      if(up.y<-.99)up=vec3(0.,1.,0.);
      vec3 across=normalize(vec3(1.,0.,0.)-up.x*(up+vec3(0.,1.,0.))/max(.001,1.+up.y));
      mat3 basis=mat3(across,up,cross(across,up));
      vec3 objectNormal=basis*normal;
      float radius=knot0.w*mix(1.,.41,pow(f,1.7));
      strand=vec4(f,knot1.w*smoothstep(.16,.89,f),knot2.w*smoothstep(.46,.95,f),knot3.w*smoothstep(.68,.98,f));
    `).replace('#include <begin_vertex>',`
      vec3 transformed=center+radius*(basis*vec3(position.x,0.,position.z));
    `);
    shader.fragmentShader='varying vec4 strand;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        diffuseColor.rgb*=mix(.31,.95,smoothstep(.0,.74,strand.x))*(1.-.47*strand.y);
        diffuseColor.rgb*=mix(vec3(1.),vec3(.56,.25,.09),strand.z);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.7,.8,.82),strand.w*.73);
      `).replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        roughnessFactor=mix(.72,.22,strand.y);
      `);
  };
  const mesh=new T.Mesh(g,mat);
  mesh.frustumCulled=false;mesh.visible=false;mesh.name='柔性毛束';
  return {mesh,nodes,colors};
}

// Contact occlusion follows individual tips, including those inside key wells.
// Share the link buffers rather than redrawing the scene shadow map per stroke.
function contactShade(nodes){
  const g=new T.InstancedBufferGeometry(),plane=new T.PlaneGeometry(2,2);
  g.index=plane.index;
  g.instanceCount=COUNT;
  g.setAttribute('position',plane.attributes.position);
  for(const j of [0,4,5,9,10])g.setAttribute('knot'+j,nodes[j]);
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    vertexShader:`
      attribute vec4 knot0,knot4,knot5,knot9,knot10;
      varying vec3 shade;
      void main(){
        vec2 d=knot10.xz-knot9.xz;
        vec2 a=normalize(d+vec2(.0001,0.));
        vec2 r=knot0.w*(a*position.x*7.2+vec2(-a.y,a.x)*position.y*4.);
        vec2 c=knot10.xz-.15*d+r;
        shade=vec3(position.xy,knot4.w);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(c.x,knot5.w,c.y,1.);
      }
    `,
    fragmentShader:`
      varying vec3 shade;
      void main(){
        float edge=max(0.,1.-dot(shade.xy,shade.xy));
        gl_FragColor=vec4(.12,.075,.045,.18*shade.z*edge*edge);
      }
    `
  });
  const m=new T.Mesh(g,mat);
  m.renderOrder=2;m.frustumCulled=false;
  return m;
}

// Millimetre height queries use exactly the same triangles as dirt collisions.
// Knit and carpet sink under the pad as in the surface vertex shader.
function ground(s,x,z,cx,cz,press){
  if(Math.abs(x)>=s.width*.5||Math.abs(z)>=s.depth*.5)return 0;
  const y=s.collision?s.collision.height(x,z):s.floorAt(x,z);
  if(s.kind!==1&&s.kind!==2)return y;
  const d=Math.min(1,Math.sqrt((x-cx)**2+(z-cz)**2)/17);
  return y-Math.min(y*.3,1.55)*press*(1-d*d*(3-2*d));
}

const EMPTY=[];
const ROOT=14.21;
export class Bristles{
  constructor(scene){
    const {mesh,nodes,colors}=filamentMesh(),rand=randomSource(806),color=new T.Color();
    this.mesh=mesh;scene.add(mesh);
    mesh.add(contactShade(nodes));
    this.nodes=nodes;
    this.tuft=new Float32Array((SEG+1)*3);this.hairs=[];this.tips=[];this.shafts=[];
    for(let row=0;row<ROWS;row++)for(let col=0;col<COLS;col++){
      const bx=(col-10)*1.06+(rand()-.5)*.13,bz=(row-2)*1.46+(rand()-.5)*.11;
      const tint=rand()*.12,phase=rand()*6.28,flex=.79+rand()*.43;
      for(let j=0;j<PER;j++){
        const theta=j*2.4+phase,rad=.55*Math.sqrt((j+.5)/PER);
        const u=rad*Math.cos(theta),v=rad*Math.sin(theta)*1.22;
        const h={
          x:bx+u,z:bz+v,u,v,flex:flex*(.9+rand()*.2),
          spreadX:(rand()-.5)*1.12,spreadZ:(rand()-.5)*1.23,
          // Each filament has a fixed cut length, mass and independent state.
          length:ROOT+(bz+v)*.61+(rand()-.43)*1.36,shade:rand()*.069+.168,
          cluster:row*COLS+col,bond:0,moist:0,grime:0,suds:0,omega:0,rest:0,
          // Three tangent components + rates at each joint.
          links:new Float32Array(SEG*6)
        };
        h.omega=62/(Math.sqrt(h.flex)*(h.shade/.2));
        color.setHSL(.074+rand()*.026,.34+rand()*.23,.28+tint+rand()*.29);
        colors.setXYZ(this.hairs.length,color.r,color.g,color.b);
        this.shafts.push({x:0,y:0,z:0,pressure:0,j:0});
        this.hairs.push(h);this.tips.push({x:0,z:0,pressure:0});
      }
    }
    this.press=this.lagX=this.lagZ=this.release=0;
    this.swing=this.roll=0;
    this.contacts=new ContactGrid(COUNT);
    this.s=null;this.started=false;
    this.patch={};this.slide={};
  }

  contact(s,p,yaw){
    if(this.soil!==s.soil){
      for(const h of this.hairs)h.bond=h.moist=h.grime=h.suds=0;
      this.soil=s.soil;this.moisture=0;
      this.started=false;this.press=0;
    }
    this.s=s;this.yaw=yaw;
  }

  update(hand,s,p,dt,enabled){
    const visible=p.tool==='brush'&&s===this.s&&!s.done;
    if(enabled&&visible)this.release=p.active?.32:0;
    else this.release-=dt;
    if(!visible||(!enabled&&this.release<=0)){
      const changed=this.mesh.visible;
      this.mesh.visible=false;
      this.press=this.swing=this.roll=this.lagX=this.lagZ=0;
      this.started=false;this.s=null;this.down=false;
      p.tips=p.shafts=EMPTY;p.brushPressure=0;p.brush=null;
      return changed;
    }
    const down=enabled&&p.active,scale=1.24*p.range,relief=s.collision;
    const cx=p.x,cz=p.z,soil=s.soil;
    const continuous=this.started&&(!down||this.stroke===p.stroke||!this.down)
      &&Math.abs(this.x-cx)+Math.abs(this.z-cz)<32;
    const track=continuous&&down&&this.down&&this.stroke===p.stroke;
    const [grip,stiffness,variation]=profiles[s.id];
    const force=clamp(p.force??.65),drag=p.drag??grip*.55;
    // The rigid ferrule travels with pressure. A light pass just grazes
    // the longest fibres, a hard pass compresses even the shortest ones.
    const push=force-.65,depth=.57+.66*force;
    const mx=track?cx-this.x:0,mz=track?cz-this.z:0;
    const viscous=Math.exp(-dt*(26-14*drag));
    this.lagX=track?this.lagX*viscous-mx*(.63+drag):0;
    this.lagZ=track?this.lagZ*viscous-mz*(.63+drag):0;
    const cap=scale*(3.4+5.2*drag)*(1+.48*push);
    const limit=Math.max(1,Math.sqrt(this.lagX**2+this.lagZ**2)/cap);
    this.lagX/=limit;this.lagZ/=limit;
    if(down&&this.press<.34)this.press=.34;
    this.press+=((down?1:0)-this.press)*(1-Math.exp(-dt*(down?33:20)));
    const press=this.press*depth,right=Math.cos(this.yaw),forward=Math.sin(this.yaw);
    const dragX=this.lagX/(7.5*scale),dragZ=this.lagZ/(7.5*scale);
    const response=1-Math.exp(-dt*22);
    this.swing+=(clamp(dragX*right-dragZ*forward,-1,1)-this.swing)*response;
    this.roll+=(clamp(dragZ*right+dragX*forward,-1,1)-this.roll)*response;
    const angle=this.yaw-.34+(relief?.33:.66)*this.swing;
    const tilt=relief?.21+.067*this.roll:.53+.085*press+.18*this.roll;
    const ct=Math.cos(tilt),st=Math.sin(tilt);
    const bX=Math.cos(angle),bZ=-Math.sin(angle),nX=-bZ,nZ=bX;
    const high=s.kind===9?28.77:22.7,low=s.kind===9?7.54:9.55;
    const reach=high-low+4+6.7*scale;
    const aim=ground(s,cx,cz,cx,cz,press);
    // Only a rigid ferrule needs clearance. Its working plane stays fixed
    // across wells. Long filaments retain the extra depth at macro zoom.
    let ry;
    if(relief){
      const lift=push>0?-push*3.65*scale:-push*(s.kind===0?high-low+2:2.35);
      ry=high+1.8+6.7*scale+this.press*lift+(1-this.press)*(high-low+5.4*scale);
    }else{
      let mean=0;
      for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){
        mean+=ground(s,cx+(bX*i*4+nX*j*3)*scale,cz+(bZ*i*4+nZ*j*3)*scale,cx,cz,press);
      }
      const rest=mean/15;
      this.level=continuous?this.level+(rest-this.level)*(1-Math.exp(-dt*55)):rest;
      ry=this.level+(ROOT*ct+4.7-press*(8.05+.88*stiffness))*scale;
    }
    const inset=relief?reach*st+1.3*scale*press:(ROOT*st+1.7*press+Math.min(0,this.roll)*5*press)*scale;
    const rx=cx-nX*inset,rz=cz-nZ*inset;
    hand.group.visible=this.mesh.visible=true;
    hand.group.scale.setScalar(scale);
    hand.group.rotation.set(-tilt,angle,0,'YXZ');
    hand.axis.set(-nX*st,ct,-nZ*st);
    hand.tip.set(rx+nX*st*ROOT*scale,ry-ct*ROOT*scale,rz+nZ*st*ROOT*scale);
    hand.pointer.visible=enabled&&!p.active&&press<.1;
    hand.pointer.position.set(cx,aim+.45,cz);
    hand.pointer.scale.setScalar(scale*12.5);
    hand.pointer.material.opacity=.46;
    const knots=this.nodes,patch=this.patch,slide=this.slide;
    const ox=cx,oz=cz;
    let weight=0,sx=0,sz=0,sxx=0,szz=0,sxz=0,water=0;
    let hydration=0;
    const tuft=this.tuft;
    let bent=0,released=0,edges=0,onSurface=0,slips=0,suds=0,taps=0;
    const dirsX=p.dirX||0,dirsZ=p.dirZ||0;
    if(down)this.contacts.reset(cx,cz);
    for(let i=0;i<COUNT;i++){
      const h=this.hairs[i],tip=this.tips[i],links=h.links;
      if(i%PER===0){
        // The preceding state is sampled before updating any member. Only
        // wet neighbours contribute to the capillary centreline. Store
        // displacement from the roots, so sudden hand motion stays local.
        hydration=0;
        for(let u=i;u<i+PER;u++)hydration+=this.hairs[u].moist;
        if(continuous&&hydration>.07){
          tuft.fill(0);
          for(let u=i;u<i+PER;u++){
            const w=this.hairs[u].moist/hydration;
            if(w<.0001)continue;
            for(let j=0;j<=SEG;j++){
              const a=knots[j].array,k=u*4,q=j*3;
              tuft[q]+=w*a[k];tuft[q+1]+=w*a[k+1];tuft[q+2]+=w*a[k+2];
            }
          }
        }
        hydration/=PER;
      }
      let x=rx+(bX*h.x+nX*h.z*ct)*scale;
      let y=ry+h.z*st*scale;
      let z=rz+(bZ*h.x+nZ*h.z*ct)*scale;
      const length=relief?reach+((h.length-ROOT)*.62+h.z*(st-.378))*scale:h.length*scale;
      const seg=length/SEG;
      const tx=cx+((h.x+h.spreadX*.87)*bX+(h.z+h.spreadZ*.74)*nX)*scale;
      const tz=cz+((h.x+h.spreadX*.87)*bZ+(h.z+h.spreadZ*.74)*nZ)*scale;
      let goalX=tx,goalZ=tz,edge=0,slideX=0,slideZ=0;
      let first,well=0;
      if(relief){
        relief.sample(tx,tz,patch);
        first=patch.y;
        const rim=patch.high-patch.low;
        if(rim>1.6&&patch.d<2.6){
          const outer=first<patch.high-.4;
          const weight=clamp(1-patch.d/(outer?1.35:2.55));
          // Split the tuft at the lip. A strand on a sloped side is
          // deflected towards the open channel by its own contact normal.
          const offset=(outer?.96:1.95)*weight*(1+.36*h.spreadX);
          goalX+=patch.ex*offset;goalZ+=patch.ez*offset;
          slideX=patch.ex*weight;slideZ=patch.ez*weight;
          edge=weight*.29;
          first=Math.min(first,relief.height(goalX,goalZ));
        }
        if(track&&tip.y<high-1.45&&tip.y<first-1&&tip.pressure>.01){
          // A wedged strand slides parallel to the wall, then peels off.
          // Its neighbours may already be over the shoulder.
          const arm=Math.sqrt((x-tip.x)**2+(z-tip.z)**2);
          if(arm<length*.76&&relief.move(tip.x,tip.z,goalX,goalZ,tip.y+.15,h.shade*.5*scale,slide)){
            const hold=clamp((length*.72-arm)/(length*.22));
            goalX+=(slide.x-goalX)*hold;goalZ+=(slide.z-goalZ)*hold;
            first=relief.height(goalX,goalZ);
            edge=Math.max(edge,hold);slideX=slide.ex;slideZ=slide.ez;
          }
        }
        well=clamp((high-first-1.35)/Math.max(3,high-low-4));
      }else first=ground(s,tx,tz,cx,cz,press);
      const k0=track&&tip.pressure>.03?s.cell(tip.x,tip.z):s.cell(tx,tz);
      const local=friction(s,k0,dirsX,dirsZ,first);
      const squeeze=clamp((first-y+length*ct+.7*scale)/(3.8*scale))*press;
      const cling=h.moist,rough=variation*(1-.62*cling);
      water+=cling;
      const wetness=continuous?clamp(2.35*Math.sqrt(cling*hydration)):0;
      const bond=wetness*(1-.17*force);
      h.bond+=(bond-h.bond)*(1-Math.exp(-dt*(bond>h.bond?24:13)));
      const adhesion=hydration>.007&&continuous?h.bond:0;
      // Static friction. When the anchor settles, an already compressed
      // fibre can hold its shape. Re-evaluate the friction cone per hair as
      // the handle moves or water changes adhesion. A resting contact must
      // not generate sliding sound, lift crumbs or keep scouring the surface.
      const root=knots[0],anchorMotion=(root.getX(i)-x)**2+(root.getY(i)-y)**2+(root.getZ(i)-z)**2;
      const tol=(.0012+.008*local)*scale;
      if(track&&mx===0&&mz===0&&anchorMotion<tol*tol&&Math.abs(h.moist-(h.lastWater||0))<.018&&Math.abs(h.bond-bond)<.005)
        h.rest+=dt;
      else h.rest=0;
      const hold=h.rest>.038+.052*h.flex/(.72+local);
      if(!hold){
        h.lastWater=h.moist;
        root.setXYZW(i,x,y,z,h.shade*scale);
      }
      const split=squeeze*stiffness*h.flex*(1+.55*push)*(1-.43*adhesion);
      const grain=Math.sin(tx*1.6+tz*2.25)*rough*squeeze;
      const wing=h.x/(1.7+Math.abs(h.x));
      const lateral=h.x*.009+(wing*.41+h.x*.051)*split+h.spreadX*(.12+.22*split)+grain*.3;
      const lengthwise=h.z*(.033+.146*split)+h.spreadZ*(.12+.18*split)-grain*.22;
      const slip=(.32+.89*squeeze)*(.7+.26*h.flex)*(.76+.69*local);
      const bendX=bX*lateral+nX*lengthwise+dragX*slip+slideX*.65;
      const bendZ=bZ*lateral+nZ*lengthwise+dragZ*slip+slideZ*.65;
      const shiftX=rx-tuft[0]+(bX*(h.x-h.u)+nX*(h.z-h.v)*ct)*scale;
      const shiftY=ry-tuft[1]+(h.z-h.v)*st*scale;
      const shiftZ=rz-tuft[2]+(bZ*(h.x-h.u)+nZ*(h.z-h.v)*ct)*scale;
      const stick=clamp(.19+.65*local)*squeeze;
      const omega=h.omega/(1+.32*local+.24*cling);
      const shaft=this.shafts[i],lastJoint=shaft.j;
      let touched=false,side=false,curvature=0;
      if(hold){
        x=tip.x;y=tip.y;z=tip.z;
        side=tip.side;touched=!!shaft.j;edge=tip.edge;
        curvature=tip.flex*SEG/2.25;
        shaft.vx=shaft.vz=0;
        for(let k=3;k<links.length;k+=6)links[k]=links[k+1]=links[k+2]=0;
      }else{
        shaft.pressure=0;shaft.j=0;
      }
      for(let j=1;!hold&&j<=SEG;j++){
        const t=(j-.5)/SEG,idx=(j-1)*6,bend=t*(.72+.88*t);
        const radius=h.shade*scale*(1-.59*t*t);
        const knot=knots[j],prevX=knot.getX(i),prevZ=knot.getZ(i),prevY=knot.getY(i);
        let dx=nX*st+bendX*bend,dz=nZ*st+bendZ*bend;
        let dy=-ct*(1-squeeze*.37*t*t);
        if(track&&tip.pressure>.01&&j>=5){
          // Static friction applies to each previously touching segment.
          const hold=stick*t*tip.pressure;
          dx+=clamp((prevX-x)/seg-dx,-1.7,1.7)*hold;
          dz+=clamp((prevZ-z)/seg-dz,-1.7,1.7)*hold;
        }
        const inv=1/Math.sqrt(dx*dx+dy*dy+dz*dz);
        dx*=inv;dy*=inv;dz*=inv;
        if(continuous){
          const w=omega*(1.68-.75*t),wd=w*dt,k=wd*w;
          const denom=1+(1.02+.41*local)*wd+wd*wd;
          let vx=(links[idx+3]+k*(dx-links[idx]))/denom;
          let vy=(links[idx+4]+k*(dy-links[idx+1]))/denom;
          let vz=(links[idx+5]+k*(dz-links[idx+2]))/denom;
          dx=links[idx]+vx*dt;dy=links[idx+1]+vy*dt;dz=links[idx+2]+vz*dt;
          links[idx+3]=vx;links[idx+4]=vy;links[idx+5]=vz;
        }else{
          links[idx+3]=links[idx+4]=links[idx+5]=0;
        }
        if(adhesion>.01){
          // Surface tension is strongest at the free ends. Leave a finite
          // bundle radius, and break the bridge at opposite sides of a lip.
          const q=j*3,a=scale*(1-.69*t);
          const gx=tuft[q]+shiftX+(bX*h.u+nX*h.v*ct)*a-x;
          const gy=tuft[q+1]+shiftY+h.v*st*a-y;
          const gz=tuft[q+2]+shiftZ+(bZ*h.u+nZ*h.v*ct)*a-z;
          const dist=Math.sqrt(gx*gx+gy*gy+gz*gz);
          const range=seg*1.55+scale*2.35;
          const bridge=clamp((range-dist)/(range-seg))*(.19+.78*t)*adhesion;
          const inv=1/Math.max(.001,dist);
          dx+=bridge*(gx*inv-dx);dy+=bridge*(gy*inv-dy);dz+=bridge*(gz*inv-dz);
        }
        if(well>.01){
          const gapX=goalX-x,gapZ=goalZ-z;
          const drop=Math.max(y-high+1.2,seg*.96);
          const q=1/Math.sqrt(gapX*gapX+gapZ*gapZ+drop*drop);
          // Guide an uncompressed tip down an opening, leaving enough
          // length to reach the bottom. Do not follow a neighbour's path.
          const a=clamp(well*(.86+.13*press))*(y>first+.28?1:.18);
          dx+=(gapX*q-dx)*a;dz+=(gapZ*q-dz)*a;dy+=(-drop*q-dy)*a;
        }
        const mul=seg/Math.sqrt(dx*dx+dy*dy+dz*dz+1e-12);
        let nx=x+dx*mul,ny=y+dy*mul,nz=z+dz*mul;
        if(!relief||ny<high+radius+.12||y<high+.5){
          if(relief&&y<high-.04&&relief.move(x,z,nx,nz,y,radius,slide)){
            nx=slide.x;nz=slide.z;
            edge=1;side=true;
            ny=y-Math.sqrt(Math.max(0,seg*seg-(nx-x)**2-(nz-z)**2));
          }
          let floor=ground(s,nx,nz,cx,cz,press)+radius;
          if(floor>y+.28&&relief){
            // Turn into the tangent plane instead of jumping over a step.
            relief.sample(nx,nz,patch);
            const dot=Math.min(0,dx*patch.ex+dz*patch.ez);
            dx-=dot*patch.ex;dz-=dot*patch.ez;
            const len=seg/Math.sqrt(dx*dx+dz*dz+dy*dy+1e-12);
            nx=x+dx*len;nz=z+dz*len;ny=y+dy*len;
            floor=ground(s,nx,nz,cx,cz,press)+radius;edge=1;side=true;
          }
          const limit=!relief&&squeeze>.3?Math.max(floor,y-(y-floor)/(SEG-j+1)*1.08):Infinity;
          if(ny<floor||ny>limit){
            let rise=clamp((ny<floor?floor:limit)-y,-seg*.991,seg*.37);
            if(dx*dx+dz*dz<1e-7){dx=nX;dz=nZ}
            if(j>1&&Math.abs(links[idx-5])<.44){
              const size=Math.sqrt(dx*dx+dz*dz),u=dx/size,v=dz/size;
              const px=links[idx-6],pz=links[idx-4];
              if(u*px+v*pz<.47){
                const dir=u*pz-v*px>0?1:-1;
                dx=.53*px+.85*pz*dir;dz=.53*pz-.85*px*dir;
              }
            }
            const travel=Math.sqrt(Math.max(0,seg*seg-rise*rise)/(dx*dx+dz*dz));
            nx=x+dx*travel;nz=z+dz*travel;ny=y+rise;
            links[idx+4]=Math.max(0,links[idx+4])*.18;
            let nextFloor=ground(s,nx,nz,cx,cz,press)+radius;
            if(nextFloor>ny+.014){
              // A shallow slope changes the vertical component. At a
              // wall, test tangential escape directions on this side only.
              let solved=false;
              if(nextFloor<y+seg*.32&&Math.abs(nextFloor-ny)<.39){
                const f=(nextFloor-y)/seg;
                const correction=Math.sqrt((1-f*f)/(dx*dx+dz*dz))*seg;
                nx=x+dx*correction;nz=z+dz*correction;
                if(ground(s,nx,nz,cx,cz,press)+radius<=nextFloor+.008){
                  ny=nextFloor;solved=true;
                }
              }
              if(!solved){
                let found=false;
                const sign=h.u>0?1:-1;
                for(let turn=0;turn<turns.length&&!found;turn++){
                  const cos=turns[turn][0],sin=turns[turn][1]*sign;
                  for(let dir=1;dir>=-1;dir-=2){
                    const ax=x+(dx*cos+dz*sin*dir)*travel,az=z+(dz*cos-dx*sin*dir)*travel;
                    if(ground(s,ax,az,cx,cz,press)+radius<=ny+.014){
                      nx=ax;nz=az;found=true;break;
                    }
                  }
                }
                edge=1;side=true;
                if(!found){nx=x;nz=z;ny=y+seg}
              }
            }
            touched=true;
            // A long filament may fold over a grate with its tip suspended
            // below the bar. Retain the first load-bearing joint as well.
            if(relief&&!shaft.j&&j<SEG-1&&ny>low+2.8&&
              Math.abs(ny-ground(s,nx,nz,cx,cz,press)-radius)<.09){
              shaft.x=nx;shaft.y=ny;shaft.z=nz;shaft.j=j;
              shaft.pressure=clamp(press*(1+.86*push)*(.79-.033*j));
              shaft.vx=track?(nx-prevX)/dt:0;shaft.vz=track?(nz-prevZ)/dt:0;
              shaft.same=lastJoint===j;
            }
          }
        }
        if(track&&(j>=SEG-2||j===shaft.j)){
          this.contacts.add(i,j===SEG,prevX,prevY,prevZ,nx,ny,nz,radius,dt);
        }
        links[idx]=(nx-x)/seg;links[idx+1]=(ny-y)/seg;links[idx+2]=(nz-z)/seg;
        curvature+=clamp(1-(nX*links[idx]+nZ*links[idx+2])*st+links[idx+1]*ct);
        x=nx;y=ny;z=nz;
        knot.setXYZW(i,x,y,z,0);
      }
      const plane=ground(s,x,z,cx,cz,press);
      const touching=plane>0?clamp(1.38-(y-plane)/(.255*scale)):0;
      const pressure=clamp(touching*press*(1+.86*push)*clamp(.52+.63*squeeze)*clamp(1.02*h.shade/(.2*h.flex)));
      const flex=clamp(curvature*2.25/SEG);
      const moving=continuous&&(!down||track);
      const vx=moving?(x-tip.x)/dt:0,vz=moving?(z-tip.z)/dt:0,vy=moving?(y-tip.y)/dt:0;
      const freed=track?clamp((tip.flex-flex)*3.5+Math.max(0,vy-25)/235+((tip.side&&!side)?.42:0)):0;
      if(down){
        if(pressure>.02||shaft.pressure>.02)onSurface++;
        if(pressure>.02||side||touched){
          bent+=flex;
          edges+=edge*(side&&!tip.side?1.3:side?.6:.27);
          const rubbing=clamp(Math.sqrt(vx*vx+vz*vz)/170)*clamp(pressure*1.6);
          slips+=shaft.j?Math.max(rubbing,clamp(Math.abs(shaft.vx)+Math.abs(shaft.vz),0,180)/210):rubbing;
          if(tip.pressure<.03&&pressure>.11)taps+=clamp(-vy/145);
        }
        released+=freed;
      }
      tip.edge=edge;tip.vx=vx;tip.vy=vy;tip.vz=vz;tip.release=freed;
      tip.x=x;tip.z=z;tip.y=y;tip.flex=flex;tip.pressure=pressure;tip.side=side;
      const contact=shaft.pressure>pressure?shaft:tip,load=contact.pressure;
      if(load>0){
        const a=contact.x-ox,b=contact.z-oz;
        weight+=load;sx+=a*load;sz+=b*load;
        sxx+=a*a*load;sxz+=a*b*load;szz+=b*b*load;
      }
      const k=s.cell(contact.x,contact.z),absorb=load*s.soil.water[k];
      const grime=load*clamp((s.soil.oil?.[k]||0)*3),foam=load*(s.soil.foam?.[k]||0);
      suds+=foam;
      h.grime+=(grime-h.grime)*(1-Math.exp(-dt*(grime>h.grime?17:1+absorb*4)));
      h.suds+=(foam-h.suds)*(1-Math.exp(-dt*(foam>h.suds?26:4)));
      knots[1].setW(i,h.moist);
      knots[2].setW(i,h.grime);
      knots[3].setW(i,h.suds);
      knots[4].setW(i,plane>0?clamp(1-(y-plane)/scale):0);
      knots[5].setW(i,plane+.047);
    }
    // Weighted moments of the actual contact patch, in world millimetres.
    // Motion and roughness can rotate the patch relative to the ferrule.
    this.started=true;
    p.tips=this.tips;p.shafts=relief?this.shafts:EMPTY;
    this.loaded=down;
    p.brushPressure=this.load=clamp(weight*1.48/COUNT*press);
    this.down=down;this.stroke=p.stroke;this.x=cx;this.z=cz;
    this.moisture=water/COUNT;
    p.brush={force,moist:this.moisture,shed:p.shed||0,contact:onSurface/COUNT,bend:bent/COUNT,edge:clamp(edges*2.25/COUNT),
      release:clamp(released*2.5/COUNT),slip:clamp(slips/Math.max(1,onSurface)),
      body:clamp(taps*3/COUNT),foam:clamp(suds/Math.max(weight,1)),drag:clamp(drag)};
    s.uni.swTool.value.set(cx,cz,.08+.12*press,press);
    if(weight>1){
      const a=sx/weight,b=sz/weight;
      const xx=sxx/weight-a*a,xz=sxz/weight-a*b,zz=szz/weight-b*b;
      const principal=.5*Math.atan2(2*xz,xx-zz);
      const sign=Math.cos(principal)*bX+Math.sin(principal)*bZ<0?-1:1;
      const spread=Math.sqrt((xx-zz)**2+4*xz*xz);
      this.offsetX=a;this.offsetZ=b;
      p.brushX=ox+a;p.brushZ=oz+b;
      p.brushXX=this.xx=sign*Math.cos(principal);
      p.brushXZ=this.xz=sign*Math.sin(principal);
      p.brushHalf=this.half=clamp(Math.sqrt(1.5*Math.max(0,xx+zz+spread)),8.3*scale,18*scale);
      p.brushDepth=this.depth=clamp(Math.sqrt(1.8*Math.max(0,xx+zz-spread)),3*scale,8.7*scale);
      s.uni.swTool.value.set(p.brushX,p.brushZ,.08+.12*press,press);
    }else{
      this.offsetX=this.offsetZ=0;
      p.brushX=ox;p.brushZ=oz;
      p.brushXX=this.xx=bX;p.brushXZ=this.xz=bZ;
      p.brushHalf=this.half=scale*12;p.brushDepth=this.depth=scale*4;
    }
    for(const node of knots)node.needsUpdate=true;
    return true;
  }
}
