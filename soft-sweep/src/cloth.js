import * as T from 'three';
import {clamp,layer,randomSource} from './soil.js';

// The dampness grid is attached to the cloth's weave. Moving the pad does
// not move a stain relative to its threads, even during a stroke reversal.
const WX=32,WZ=20,CELLS=WX*WZ;
const NX=48,NZ=30,STRIDE=NX+1,SIZE=STRIDE*(NZ+1);
const HALF=23.8,DEPTH=14.7;
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
const expStep=(hz,dt)=>1-Math.exp(-hz*dt);
const sideProfile=[
  [.96,.35,.96],[.84,.72,.88],[.7,.84,.82],[.6,.68,.68],[.52,.29,.52],
  [.48,.14,.41],[.41,.55,.70],[.28,.74,.74],[.11,.59,.63],[0,.14,.50]
];

// Generate a fine curled terry pile with two rows of chain stitching. A
// single full-pad UV sheet avoids repeating a conspicuous border at zoom.
function weave(){
  const W=1152,H=720,ctx=layer(W,H),rng=randomSource(91881);
  const pixels=ctx.createImageData(W,H),data=pixels.data;
  for(let y=0,k=0;y<H;y++){
    const edgeZ=Math.min(y,H-y);
    for(let x=0;x<W;x++,k+=4){
      const margin=Math.min(edgeZ,x,W-x);
      const a=.28*Math.sin(y*.054+x*.02)+.11*Math.sin(x*.27+y*.12);
      const loop=Math.sin(x*1.28+.8*Math.sin(y*.44)+a)*Math.sin(y*.92+a);
      const tuft=Math.sin(x*.53+Math.sin(y*.061)*.52)*Math.sin(y*.51+.3*Math.cos(x*.08));
      const shadow=margin<23?.72:margin<28?.58:margin<31?.86:1;
      const band=(x>W-167&&x<W-157)||(x>W-148&&x<W-142);
      const ridge=Math.sin(y*.83+a+2*Math.sin(x*.041)+.82*Math.sin(x*.111+y*.018));
      const v=(.804+.26*rng()+tuft*.084+loop*.072+ridge*.078)*shadow;
      data[k]=(band?255:244)*v;data[k+1]=(band?246:194)*v;
      data[k+2]=(band?206:86)*v;data[k+3]=255;
    }
  }
  ctx.putImageData(pixels,0,0);
  ctx.lineCap='round';
  for(let i=0;i<55000;i++){
    const x=rng()*W,y=rng()*H;
    const a=.95+Math.sin(x*.033+y*.016)*.83+rng()*.97;
    const u=Math.cos(a),v=Math.sin(a),s=2+rng()*8;
    ctx.beginPath();ctx.moveTo(x,y);
    ctx.quadraticCurveTo(x+u*s-v*s*.56,y+v*s+u*s*.56,x+u*s,y+v*s);
    ctx.lineWidth=.71+rng()*1.62;
    ctx.strokeStyle=i%4===0?'#6f381442':'#ffffe448';ctx.stroke();
  }
  for(let k=0;k<4;k++){
    const length=k%2?H:W;
    ctx.save();ctx.translate(k===1||k===2?W:0,k>1?H:0);ctx.rotate(k*Math.PI*.5);
    for(let i=0;i<length+7;i+=7){
      ctx.beginPath();ctx.moveTo(i+3,-3);
      ctx.bezierCurveTo(i-6,6,i+3,24,i+6,24.5);
      ctx.quadraticCurveTo(i+11,22,i+12,-3);
      ctx.lineWidth=4.8;ctx.strokeStyle='#65350c87';ctx.stroke();
      ctx.lineWidth=3.2;ctx.strokeStyle=i%3?'#ffe4a4':'#ffedb5';ctx.stroke();
    }
    ctx.beginPath();ctx.moveTo(20,31);ctx.lineTo(length-20,31);
    ctx.lineWidth=3.1;ctx.strokeStyle='#fff4cd';ctx.setLineDash([12,4]);ctx.stroke();ctx.restore();
  }
  const map=new T.CanvasTexture(ctx.canvas);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;map.flipY=false;
  return map;
}

function cotton(map,loads,lint){
  const mat=lint?new T.MeshBasicMaterial({map,side:T.DoubleSide,vertexColors:true}):
    new T.MeshStandardMaterial({map,vertexColors:true,bumpMap:map,bumpScale:.084,roughness:.91});
  mat.name=lint?'Wipe · flyaway fibres':'Wipe · folded microfibre';
  mat.customProgramCacheKey=()=>lint?'microfibre.hairs.1':'microfibre.twine.1';
  mat.onBeforeCompile=shader=>{
    shader.uniforms.wipeLoad={value:loads};
    shader.fragmentShader='uniform sampler2D wipeLoad;\n'+shader.fragmentShader
    .replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 wipeUV=vMapUv;
      vec4 wipePatch=texture2D(wipeLoad,wipeUV);
      float wipeNap=dot(diffuseColor.rgb,vec3(.43,.49,.08));
      float wipeWet=smoothstep(.006,.65,wipePatch.x*(1.43-.43*wipeNap));
      float wipeDust=pow(clamp(wipePatch.y*(1.28-.5*wipeNap),0.,1.),.74);
      float wipeOil=pow(clamp(wipePatch.z*(1.3-.47*wipeNap),0.,1.),.62);
      vec3 wipeTint=mix(vec3(1.),vec3(.28,.18,.115),wipeDust);
      wipeTint*=mix(vec3(1.),vec3(.31,.107,.046),wipeOil);
      diffuseColor.rgb*=wipeTint*mix(vec3(1.),vec3(.31,.34,.39),wipeWet);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.94,.96,.94),wipePatch.w*.66);
    `)
    .replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=clamp(roughnessFactor-.39*wipeWet-.15*wipeOil,.34,.97);
    `);
  };
  return mat;
}

// Round a corner without distorting the interior of the pad.
function rest(x,z) {
  const r=2.7,dx=Math.max(0,Math.abs(x)-(HALF-r)),dz=Math.max(0,Math.abs(z)-(DEPTH-r));
  const pinch=1-Math.max(dx,dz)/(Math.hypot(dx,dz)||1);
  return [x-Math.sign(x)*pinch*dx,z-Math.sign(z)*pinch*dz];
}

function makeShell(cloth,map){
  const ring=[];
  for(let i=0;i<NX;i++)ring.push(i);
  for(let j=0;j<NZ;j++)ring.push(j*STRIDE+NX);
  for(let i=NX;i>0;i--)ring.push(NZ*STRIDE+i);
  for(let j=NZ;j>0;j--)ring.push(j*STRIDE);
  const len=ring.length,total=SIZE*2+len*sideProfile.length;
  const color=new Float32Array(total*3),uv=new Float32Array(total*2),indices=[];
  const points=new T.BufferAttribute(new Float32Array(total*3),3).setUsage(T.DynamicDrawUsage);
  const nodes=[],rng=randomSource(83497);
  for(let z=0,k=0;z<=NZ;z++)for(let x=0;x<=NX;x++,k++){
    const u=x/NX,v=z/NZ;
    const [a,b]=rest((u*2-1)*HALF,(v*2-1)*DEPTH);
    const edge=Math.max(Math.abs(2*u-1),Math.abs(2*v-1));
    const contour=.12*Math.sin(a*.51+b*.58)+.13*Math.sin(b*1.07-a*.248);
    const n={a,b,edge,loose:edge*edge,contour,rng:rng()-.5,
      tuck:.5+.5*Math.sin(a*.58+Math.sin(b*.33)+.19*b),base:0,touch:1};
    nodes.push(n);
    uv[k*2]=uv[(k+SIZE)*2]=u;
    uv[k*2+1]=uv[(k+SIZE)*2+1]=v;
    color.fill(1+n.rng*.049,k*3,k*3+3);
    color.fill(.58+n.rng*.06,(k+SIZE)*3,(k+SIZE)*3+3);
    if(x<NX&&z<NZ){
      const l=k+STRIDE,j=k+SIZE,m=l+SIZE;
      indices.push(k,l,k+1,l,l+1,k+1,j,j+1,m,m,j+1,m+1);
    }
  }
  for(let i=0;i<len;i++){
    const current=nodes[ring[i]],prev=nodes[ring[(i+len-1)%len]],next=nodes[ring[(i+1)%len]];
    const dx=next.a-prev.a,dz=next.b-prev.b,inv=1/Math.hypot(dx,dz);
    current.normalX=dz*inv;current.normalZ=-dx*inv;
    const j=(i+1)%len;
    for(let r=0;r<=sideProfile.length;r++){
      const a=r?2*SIZE+len*(r-1)+i:ring[i],b=r?2*SIZE+len*(r-1)+j:ring[j];
      const c=r<sideProfile.length?2*SIZE+len*r+i:SIZE+ring[i];
      const d=r<sideProfile.length?2*SIZE+len*r+j:SIZE+ring[j];
      indices.push(a,b,c,b,d,c);
      if(r===sideProfile.length)continue;
      const [h,,shade]=sideProfile[r];
      uv[c*2]=uv[ring[i]*2]-current.normalX*(1-h)*.042;
      uv[c*2+1]=uv[ring[i]*2+1]-current.normalZ*(1-h)*.065;
      color.fill(shade,c*3,c*3+3);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',points);
  geo.setAttribute('color',new T.BufferAttribute(color,3).setUsage(T.DynamicDrawUsage));
  geo.setAttribute('uv',new T.BufferAttribute(uv,2));
  geo.setIndex(indices);
  const mesh=new T.Mesh(geo,cotton(map,cloth.loads,false));
  mesh.frustumCulled=false;
  cloth.group.add(mesh);
  Object.assign(cloth,{nodes,mesh,points,ring});
}

// The loops stay registered to individual cells in the moving fabric.
// Four texel fetches interpolate a root with the exact same deformed mesh
// as the cloth. This only uploads a 49 × 31 control lattice per frame.
function makePile(cloth,map){
  const count=13300,seed=randomSource(13519);
  const grid=new T.DataTexture(new Float32Array(SIZE*4),STRIDE,NZ+1,T.RGBAFormat,T.FloatType);
  grid.needsUpdate=true;
  const geo=new T.InstancedBufferGeometry(),roots=new Float32Array(count*4);
  for(let i=0;i<count;i++){
    let u=seed(),v=seed();
    if(i>count*.88){
      const k=i%4;
      if(k<2)u=k?1-seed()*.012:seed()*.012;
      else v=k===2?1-seed()*.012:seed()*.012;
    }
    const a=1.13*Math.sin(u*38+v*7)+.73*Math.cos(v*41)+(seed()-.5)*4.5;
    roots[4*i]=u;roots[4*i+1]=v;roots[4*i+2]=a;
    roots[4*i+3]=(.138+seed()**1.51*.41)*(i%7?.94:1.26);
  }
  geo.setAttribute('position',new T.Float32BufferAttribute([
    -1,0,0,1,0,0,-.84,.63,0,.84,.63,0,-.62,.91,0,.62,.91,0,0,1,0
  ],3));
  geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(14),2));
  geo.setAttribute('color',new T.Float32BufferAttribute([.35,.31,.29,.56,.49,.46,.82,.76,.69,1.13,1.11,.99,1.48,1.4,1.29,1.43,1.42,1.17,1.19,1.3,1.28],3));
  geo.setAttribute('tuft',new T.InstancedBufferAttribute(roots,4));
  geo.setIndex([0,1,2,2,1,3,2,3,4,4,3,5,4,5,6]);
  geo.instanceCount=count;
  const fabric=new T.Vector4(),mat=cotton(map,cloth.loads,true);
  const before=mat.onBeforeCompile;
  mat.onBeforeCompile=shader=>{
    before(shader);
    shader.uniforms.wipeNodes={value:grid};shader.uniforms.wipeFlex={value:fabric};
    shader.vertexShader=`
      uniform sampler2D wipeNodes;
      uniform vec4 wipeFlex;
      attribute vec4 tuft;
    `+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vMapUv=tuft.xy;
      vec2 xy=tuft.xy*vec2(48.,30.);
      ivec2 cell=ivec2(floor(xy));
      vec2 t=fract(xy);
      vec4 a=texelFetch(wipeNodes,cell,0);
      vec4 b=texelFetch(wipeNodes,cell+ivec2(1,0),0);
      vec4 c=texelFetch(wipeNodes,cell+ivec2(0,1),0);
      vec4 d=texelFetch(wipeNodes,cell+ivec2(1,1),0);
      vec3 tangent=normalize(mix(b.xyz-a.xyz,d.xyz-c.xyz,t.y));
      vec3 warp=normalize(mix(c.xyz-a.xyz,d.xyz-b.xyz,t.x));
      vec3 up=normalize(cross(warp,tangent));
      vec4 base=mix(mix(a,b,t.x),mix(c,d,t.x),t.y);
      float h=position.y;
      float curl=h*h;
      float scale=wipeFlex.x;
      vec3 lean=cos(tuft.z)*tangent+sin(tuft.z)*warp;
      vec3 transverse=cos(tuft.z)*warp-sin(tuft.z)*tangent;
      float cling=clamp(base.w*.58+wipeFlex.w*.16,.0,.72);
      float lengthMM=tuft.w*scale;
      transformed=base.xyz+transverse*(position.x*scale*.031);
      transformed+=up*(lengthMM*(h-.16*curl)*(1.-cling)-.023*scale);
      transformed+=lean*(.86*curl*lengthMM);
      transformed.xz+=wipeFlex.yz*(curl*lengthMM*.68);
    `);
  };
  const m=new T.Mesh(geo,mat);m.frustumCulled=false;
  cloth.group.add(m);cloth.grid=grid;cloth.fabric=fabric;
}


// Render a small, height-matched penumbra instead of rebuilding the scene's
// high-resolution shadow map during each pointer move.
const SHX=32,SHZ=20;
function makeContact(cloth){
  const g=new T.PlaneGeometry(1,1,SHX,SHZ);
  g.attributes.position.setUsage(T.DynamicDrawUsage);
  const tint=new T.BufferAttribute(new Float32Array(g.attributes.position.count*4),4);
  g.setAttribute('color',tint.setUsage(T.DynamicDrawUsage));
  const shadow=new T.Mesh(g,new T.MeshBasicMaterial({
    color:0x341f0f,transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexColors:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1
  }));
  shadow.frustumCulled=false;shadow.material.forceSinglePass=true;shadow.renderOrder=2;
  cloth.group.add(shadow);cloth.shadow=shadow;
}
function contact(cloth,s,p){
  const g=cloth.shadow.geometry,{position:points,color:tint}=g.attributes;
  const ax=p.clothXX,az=p.clothXZ,scale=p.range||1;
  const lift=1-cloth.press+cloth.squeeze,offset=.88+1.61*lift;
  const dark=(s.id==='keyboard'||s.id==='stove')?.48:1;
  const radius=2.49+lift*2.58;
  for(let j=0,i=0;j<=SHZ;j++)for(let k=0;k<=SHX;k++,i++){
    const a=(2*k/SHX-1)*(HALF+5),b=(2*j/SHZ-1)*(DEPTH+5);
    const side=Math.max(Math.abs(a/HALF),Math.abs(b/DEPTH));
    const drag=.71*clamp(side*side);
    const x=p.clothX+scale*(ax*a-az*b+offset)+cloth.dragX*drag;
    const z=p.clothZ+scale*(az*a+ax*b+offset*1.15)+cloth.dragZ*drag;
    const inBounds=Math.abs(x)<=s.width*.5&&Math.abs(z)<=s.depth*.5;
    const u=Math.abs(a)-HALF+3,v=Math.abs(b)-DEPTH+3;
    const d=Math.hypot(Math.max(0,u),Math.max(0,v))+Math.min(Math.max(u,v),0)-3;
    const alpha=inBounds?dark*(.36-lift*.14)*(1-smooth((d+radius)/(radius*2.3))):0;
    const y=s.floorAt(clamp(x,-s.width*.5+.04,s.width*.5-.04),clamp(z,-s.depth*.5+.04,s.depth*.5-.04));
    points.setXYZ(i,x,y+.085*scale,z);tint.setXYZW(i,1,1,1,alpha);
  }
  points.needsUpdate=tint.needsUpdate=true;
}

export class Cloth {
  constructor(scene){
    this.group=new T.Group();this.group.name='微纤维抹布';
    this.group.visible=false;scene.add(this.group);
    this.loads=new T.DataTexture(new Uint8Array(CELLS*4),WX,WZ);
    this.loads.minFilter=this.loads.magFilter=T.LinearFilter;
    this.local=new Float32Array(CELLS*4);
    this.transfer=new Float32Array(CELLS);
    this.support=new Float32Array(SIZE);this.buffer=new Float32Array(SIZE);
    this.press=0;this.dragX=0;this.dragZ=0;this.yawDrag=0;this.enabled=false;
    this.rinse();
  }
  rinse(){
    // A rinse empties the reservoirs immediately. A short-lived colour copy
    // only drives the wringing animation, independent of the contact state.
    this.squeeze=this.wringTime=0;
    if(this.mesh&&this.pointer?.tool==='cloth'&&this.saturation+this.soiled>.001){
      this.beforeRinse=this.loads.image.data.slice();
      this.wringTime=.54;
      this.lastPose={};
      for(const key of ['clothXX','clothXZ','clothX','clothZ','range'])
        this.lastPose[key]=this.pointer[key];
    }
    this.saturation=this.soiled=0;
    this.local.fill(0);this.loads.image.data.fill(0);this.loads.needsUpdate=true;
    if(this.pointer){
      this.pointer.saturation=0;
      this.pointer.soiled=0;
    }
  }
  update(hand,s,p,yaw,enabled){
    this.pointer=p;p.saturation=this.saturation;p.soiled=this.soiled;
    this.enabled=enabled&&!s.done;
    if(p.tool!=='cloth'||s!==this.surface||p.active)this.wringTime=0;
    if(!this.enabled){this.lastTime=undefined;return}
    if(!this.mesh){
      const map=weave();makeShell(this,map);makePile(this,map);makeContact(this);
    }
    this.hand=hand;
    hand.group.visible=hand.pointer.visible=false;
    const t=p.time||0,scale=p.range||1;
    const reset=this.surface!==s||this.lastTime===undefined||t-this.lastTime>.22;
    if(reset){
      this.dragX=this.dragZ=this.yawDrag=0;this.press=p.active?.62:0;
      this.surface=s;this.fresh=true;this.lastX=p.x;this.lastZ=p.z;
    }
    const dt=reset?1/120:clamp(t-this.lastTime,0,.066);
    const dx=p.x-this.lastX,dz=p.z-this.lastZ,travel=Math.hypot(dx,dz);
    this.lastTime=t;this.lastX=p.x;this.lastZ=p.z;
    const relax=Math.exp(-dt*(p.active?14:24));
    this.dragX=this.dragX*relax-dx*.54;this.dragZ=this.dragZ*relax-dz*.54;
    const maxShift=(p.active?4.1:2.1)*scale;
    const f=Math.min(1,maxShift/(Math.hypot(this.dragX,this.dragZ)||1));
    this.dragX*=f;this.dragZ*=f;
    const torque=(this.dragZ*Math.cos(yaw)+this.dragX*Math.sin(yaw))/maxShift;
    this.yawDrag+=(torque*.135-this.yawDrag)*expStep(14,dt);
    const angle=yaw+.153+this.yawDrag;
    p.clothXX=Math.cos(angle);p.clothXZ=-Math.sin(angle);
    p.clothX=p.x+this.dragX*.22;p.clothZ=p.z+this.dragZ*.22;
    p.clothHalf=HALF*scale;p.clothDepth=DEPTH*scale;
    if(p.active){
      // Called before each contact pass, while liquid and soil still exist.
      // Same-frame pointer substeps contribute by travel rather than time.
      const work=dt+Math.min(.045,travel/(350*scale));
      if(work>0)this.pickup(s,p,work);
    }
  }
  pickup(s,p,dt){
    const soil=s.soil,buf=this.local,grease=soil.greasy;
    const ax=p.clothXX,az=p.clothXZ;
    let total=0,soilLoad=0;
    for(let j=0,i=0;j<WZ;j++)for(let k=0;k<WX;k++,i+=4){
      const u=(k+.5)/WX,v=(j+.5)/WZ;
      const x=(u*2-1)*p.clothHalf,z=(v*2-1)*p.clothDepth;
      const wx=p.clothX+x*ax-z*az,wz=p.clothZ+x*az+z*ax;
      if(Math.abs(wx)<s.width*.5&&Math.abs(wz)<s.depth*.5){
        const pt=this.nodes[Math.round(u*NX)+STRIDE*Math.round(v*NZ)];
        const f=s.cell(wx,wz),dirt=soil.dust[f]*soil.baseDust[f],spot=soil.stain[f]*soil.baseStain[f];
        const oil=soil.oil[f],foam=soil.foam[f],water=soil.water[f];
        const edge=1+.27*pt.rng+.21*pt.tuck;
        const pressure=dt*edge*(this.fresh?1:pt.touch);
        const wet=water+.42*foam;
        const grime=.69*dirt+.61*spot;
        const brown=oil*6+(grease?1.79:.14)*spot;
        buf[i]+=(1-buf[i])*clamp(pressure*7.9*wet);
        buf[i+1]+=(1-buf[i+1])*clamp(pressure*1.67*grime*(1+.6*wet));
        buf[i+2]+=(1-buf[i+2])*clamp(pressure*2.36*brown);
        buf[i+3]+=(1-buf[i+3])*clamp(pressure*5*foam);
      }
      total+=buf[i];soilLoad+=1-(1-buf[i+1])*(1-buf[i+2]);
    }
    p.saturation=this.saturation=clamp(total/CELLS*1.38);
    p.soiled=this.soiled=clamp(soilLoad/CELLS*1.23);
  }
  wick(dt){
    const buf=this.local,out=this.loads.image.data;
    const a=Math.min(.23,dt*2.75);
    // A no-flux boundary at the stitched hem keeps wicking conservative.
    for(let z=0,k=0;z<WZ;z++)for(let x=0;x<WX;x++,k++){
      const c=k*4,v=buf[c];
      this.transfer[k]=a*((x?buf[c-4]-v:0)+(x+1<WX?buf[c+4]-v:0)+
        (z?buf[c-WX*4]-v:0)+(z+1<WZ?buf[c+WX*4]-v:0));
    }
    const drain=Math.exp(-dt*1.87);
    for(let i=0;i<buf.length;i+=4){
      buf[i]+=this.transfer[i/4];buf[i+3]*=drain;
      out[i]=Math.round(clamp(buf[i])*255);out[i+1]=Math.round(buf[i+1]*255);
      out[i+2]=Math.round(buf[i+2]*255);out[i+3]=Math.round(buf[i+3]*255);
    }
    this.loads.needsUpdate=true;
  }
  // A tensioned cloth drapes over a ledge, but cannot collapse into a
  // key well. Two projection passes enforce a slope limit along the warp
  // and weft. Relax the bends while preserving the collision lower bound.
  drape(scale){
    const field=this.support,tmp=this.buffer,slope=scale*(.66+.37*this.press);
    for(let i=0;i<SIZE;i++){
      if(i%STRIDE)field[i]=Math.max(field[i],field[i-1]-slope);
      if(i>=STRIDE)field[i]=Math.max(field[i],field[i-STRIDE]-slope);
    }
    for(let i=SIZE-1;i>=0;i--){
      if(i%STRIDE!==NX)field[i]=Math.max(field[i],field[i+1]-slope);
      if(i+STRIDE<SIZE)field[i]=Math.max(field[i],field[i+STRIDE]-slope);
    }
    for(let pass=0;pass<2;pass++){
      for(let i=0;i<SIZE;i++){
        const y=field[i],a=i%STRIDE?field[i-1]:y,b=i%STRIDE===NX?y:field[i+1];
        const c=i>=STRIDE?field[i-STRIDE]:y,d=i+STRIDE<SIZE?field[i+STRIDE]:y;
        tmp[i]=Math.max(this.nodes[i].floor,(a+b+c+d+1.5*y)/5.5);
      }
      field.set(tmp);
    }
  }
  deform(s,p,dt){
    const {nodes,points,ring,support,press}=this,scale=p.range||1;
    const tint=this.mesh.geometry.attributes.color,wring=this.squeeze;
    const ax=p.clothXX,az=p.clothXZ,cx=p.clothX,cz=p.clothZ;
    const lagX=this.dragX/scale,lagZ=this.dragZ/scale,stress=Math.hypot(lagX,lagZ)*.24;
    const left=ax*lagX+az*lagZ,toward=ax*lagZ-az*lagX;
    const spread=1+.017*press,sag=expStep(31+press*21,dt);
    const frame=this.grid.image.data;
    const soft=s.id==='rug'||s.id==='blanket';
    const w=s.width*.5-.05,d=s.depth*.5-.05;
    const ground=(x,z)=>s.floorAt(clamp(x,-w,w),clamp(z,-d,d));
    // The middle follows the hand. Edges have more slack and carry the
    // previous stroke into the next, including wet drag on reversal.
    for(let i=0;i<SIZE;i++){
      const n=nodes[i];
      const flex=n.loose*(.61+.22*n.tuck+.1*this.saturation);
      const a=n.a*spread*(1-.17*wring)+n.contour*.44+n.loose*n.contour;
      const b=n.b*spread*(1-.47*wring)*Math.cos(wring*n.a*.033)+n.contour*.25+n.loose*n.contour*.69;
      n.x=cx+(ax*a-az*b)*scale+this.dragX*flex;
      n.z=cz+(az*a+ax*b)*scale+this.dragZ*flex;
      let floor=ground(n.x,n.z);
      if(n.normalX!==undefined){
        const ox=ax*n.normalX-az*n.normalZ,oz=az*n.normalX+ax*n.normalZ;
        floor=Math.max(floor,ground(n.x+ox*scale*.77,n.z+oz*scale*.77)-.31*scale);
      }
      if(soft)floor-=press*clamp(1-Math.hypot(n.a,n.b)/17)*1.04;
      n.floor=support[i]=floor;
    }
    this.drape(scale);
    let high=0;
    if(wring>0)for(const y of support)high=Math.max(high,y);
    for(let i=0;i<SIZE;i++){
      const n=nodes[i],q=(i%STRIDE)/NX,v=Math.floor(i/STRIDE)/NZ;
      const patch=4*(Math.min(WX-1,q*WX|0)+Math.min(WZ-1,v*WZ|0)*WX);
      const wet=this.local[patch];
      n.base=this.fresh?support[i]:Math.max(support[i],n.base+(support[i]-n.base)*sag);
      n.touch=clamp(1-(n.base-n.floor)/Math.max(.7,1.64*scale));
      const along=(n.a*left+n.b*toward)*.012;
      const wave=Math.sin(.74*n.a-.26*n.b+1.39*along+Math.cos(.36*n.b));
      const ripple=n.tuck*n.tuck*(.48+.77*stress)*(.46+n.loose);
      const buckling=Math.max(0,-along)*press*n.loose;
      const edge=n.loose*n.loose;
      const corner=Math.abs(q*2-1)*Math.abs(v*2-1);
      const curl=(.23+.72*n.tuck+.99*corner+.38*wave)*edge;
      const twist=wring>0?n.b*Math.sin(wring*n.a*.033)*(1-.47*wring):0;
      const lift=wring*(7.76+.62*Math.cos(n.b*1.27+n.a*.52));
      const bottom=n.base+Math.min(high-n.base,scale*3.4)*wring+scale*(.095+3.03*(1-press)+curl*(1-.34*wet)+buckling*.92+twist+lift);
      const depth=3.55-press*(1.66-.85*n.loose)-.48*wet;
      const top=bottom+scale*(depth+n.contour+.105*n.rng+ripple+.26*wave+.62*buckling);
      // The pile shades itself in the troughs of the compressed weave.
      const shadow=clamp(.094+.072*wave+.09*n.tuck+.056*n.rng+.05*ripple+.024*buckling);
      const shade=.801+shadow-.07*edge;
      tint.setXYZ(i,shade,shade,shade);
      points.setXYZ(i,n.x,top,n.z);points.setXYZ(i+SIZE,n.x,bottom,n.z);
      frame[i*4]=n.x;frame[i*4+1]=top;frame[i*4+2]=n.z;frame[i*4+3]=wet;
    }
    for(let i=0;i<ring.length;i++){
      const k=ring[i],n=nodes[k];
      const nx=ax*n.normalX-az*n.normalZ,nz=az*n.normalX+ax*n.normalZ;
      const lo=points.getY(k+SIZE),hi=points.getY(k);
      for(let j=0;j<sideProfile.length;j++){
        const profile=sideProfile[j],out=profile[1]*scale;
        points.setXYZ(2*SIZE+j*ring.length+i,n.x+out*nx,lo+(hi-lo)*profile[0],n.z+out*nz);
      }
    }
    points.needsUpdate=tint.needsUpdate=true;this.mesh.geometry.computeVertexNormals();
    this.fabric.set(scale,lagX*.23,lagZ*.23,press);this.grid.needsUpdate=true;
    s.uni.swTool.value.set(cx,cz,.13+.17*press,press*.66);
    this.hand.tip.set(cx,points.getY(Math.floor(SIZE/2)),cz);
    this.fresh=false;
  }
  finish(s,p,dt){
    const valid=!s.done&&this.surface===s&&p.tool==='cloth';
    if(!valid||p.active)this.wringTime=0;
    const on=valid&&(this.enabled||this.wringTime>0);
    const was=this.group.visible;
    this.group.visible=on;
    if(!on)return was;
    this.hand.group.visible=this.hand.pointer.visible=false;
    this.press+=((p.active?1:0)-this.press)*expStep(p.active?36:23,dt);
    this.wick(dt);
    this.squeeze=0;
    let pose=p;
    if(this.wringTime>0){
      // stop() clears the pointer before the button callback. Preserve the
      // last valid pose only while displaying the squeeze over that surface.
      if(!this.enabled)pose=this.lastPose;
      this.wringTime=Math.max(0,this.wringTime-dt);
      const progress=1-this.wringTime/.54;
      this.squeeze=Math.sin(progress*Math.PI)**1.52;
      const data=this.loads.image.data;
      for(let i=0;i<data.length;i+=4){
        const u=(i/4%WX+.5)/WX;
        const fade=1-smooth((progress-.09-.31*Math.abs(2*u-1))/.39);
        for(let c=0;c<4;c++)data[i+c]=Math.round(this.beforeRinse[i+c]*fade);
      }
    }
    this.deform(s,pose,dt);contact(this,s,pose);
    return true;
  }
}
