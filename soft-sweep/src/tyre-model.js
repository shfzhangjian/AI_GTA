import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const PI=Math.PI,TAU=2*PI;
const specs=[
  {radius:148,repeat:52,depth:5.5,lanes:5,spacing:25,width:10.84,lip:94,spokes:5,
   title:'TOURING   /   SILENT',rows:[2,4,1,3,0]},
  {radius:151,repeat:34,depth:8.7,lanes:4,spacing:32,width:13.32,lip:87,spokes:6,
   title:'OUTLAND   /   A·T',rows:[2,0,3,1,3,0]},
  {radius:148,repeat:44,depth:7,lanes:6,spacing:21,width:9.42,lip:91,spokes:8,
   title:'ALPINE   /   M+S',rows:[2,5,1,3,0,4,1]}
];
export function generator(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
}
export function rubberNoise(){
  const n=512,bytes=new Uint8Array(n*n),rand=generator(673);
  for(let i=0;i<bytes.length;i++)bytes[i]=Math.round(255*(.68*rand()+.32*rand()));
  const map=new T.DataTexture(bytes,n,n,T.RedFormat);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipMapLinearFilter;
  map.generateMipmaps=true;map.needsUpdate=true;return map;
}
function rubber(index,grain){
  const mat=new T.MeshStandardMaterial({color:0xffffff,roughness:.77,vertexColors:true,
    bumpMap:grain,bumpScale:.19});
  mat.customProgramCacheKey=()=>'moulded-tread-'+index;
  // The narrow sipes are evaluated in the local mould coordinates. The main
  // rain channels and all block shoulders are actual gaps between solids.
  mat.onBeforeCompile=shader=>{
    shader.uniforms.rubberGrain={value:grain};
    shader.vertexShader='attribute vec3 mould; varying vec3 tyreUv; varying vec2 dustUV;\n'+
      shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        tyreUv=mould;
        dustUV=uv;
      `);
    shader.fragmentShader='varying vec3 tyreUv; varying vec2 dustUV; uniform sampler2D rubberGrain;\n'+
      shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 uvT=tyreUv.xy;
        float fine=texture2D(rubberGrain,dustUV).r-.5;
        float pores=texture2D(rubberGrain,dustUV*.27).r-.5;
        float wear=texture2D(rubberGrain,dustUV*.018).r-.5;
        float stripe=texture2D(rubberGrain,dustUV*vec2(.02,.75)).r-.5;
        vec3 rub=diffuseColor.rgb*(1.+fine*.57+pores*.37+stripe*.18+wear*.62);
        float v=uvT.y;
        float zig=4.*abs(fract(2.62*v+.25)-.5)-1.;
        ${index===2?`
        float tS=uvT.x+.095*zig;
        float cut=min(min(abs(tS-.32),abs(tS+.32)),min(abs(tS-.66),abs(tS+.66)));
        float gate=1.-smoothstep(.76,.9,abs(v));
        `:index===1?`
        float cut=abs(uvT.x-.16*sign(v)*smoothstep(.0,.2,abs(v))-.05);
        float gate=smoothstep(.1,.37,abs(v));
        `:`
        float cut=abs(abs(uvT.x+.065*sin(v*3.5))-.43);
        float gate=1.-smoothstep(.55,.77,abs(v));
        `}
        float delta=max(fwidth(cut)*.6,.006);
        float slit=gate*(1.-smoothstep(.027-delta,.027+delta,cut))*tyreUv.z;
        float rim=gate*(1.-smoothstep(.009,.026+delta,abs(cut-.05)))*tyreUv.z;
        diffuseColor.rgb=rub*(1.+.19*rim-.91*slit);
      `).replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        roughnessFactor=clamp(roughnessFactor+pores*.45+fine*.34+.16*slit,.49,.94);
      `);
  };
  return mat;
}
function shapeFrom(poly){
  const path=new T.Shape();
  poly.forEach(([u,v],i)=>i?path.lineTo(u,v):path.moveTo(u,v));
  path.closePath();return path;
}
function mould(index,half,width,depth,hole){
  const h=half,w=width;
  let poly;
  if(index===1){
    poly=[[-h+.9,-w],[h-3.3,-w],[h-1,-w+2.6],[h,.04*w],[h-2.3,1.6],
      [h-1.4,w-2.8],[h-3,w],[-h+4,w],[-h+1,w-2.5],[-h,-.15*w],[-h+2.4,-.21*w]];
  }else if(index===2){
    poly=[[-h,-w],[h-1,-w],[h,w-1],[h-.7,w],[-h+.4,w],[-h-.5,-w+1.3]];
  }else{
    poly=[[-h,-w],[h-.75,-w],[h,-w+1.2],[h-.6,w-2],[h-1.8,w],
      [-h,w],[-h-.22,w-1.5],[-h+.29,0]];
  }
  const path=shapeFrom(poly);
  if(hole){const cut=new T.Path();cut.absarc(0,0,1.88,0,TAU,true);path.holes.push(cut)}
  const f=index===1?.72:.46;
  const geo=new T.ExtrudeGeometry(path,{depth:depth-f*2,bevelEnabled:true,
    bevelThickness:f,bevelSize:f,bevelSegments:3,curveSegments:12,steps:1});
  geo.translate(0,0,f);
  return geo;
}
// Split only edges between the drilled lip and the block perimeter. Both
// ends of each radial strip keep their original vertices, so each bevel
// meets the moving surface without cracks on either side.
function refineLip(geo,depth){
  const p=geo.attributes.position,n=geo.attributes.normal,a=[],b=[];
  function copy(k){
    a.push(p.getX(k),p.getY(k),p.getZ(k));b.push(n.getX(k),n.getY(k),n.getZ(k));
  }
  const near=k=>p.getX(k)**2+p.getY(k)**2<9;
  const rings=12;
  for(let k=0;k<p.count;k+=3){
    const which=[near(k),near(k+1),near(k+2)];
    const distinct=which.findIndex((v,i)=>v!==which[(i+1)%3]&&v!==which[(i+2)%3]);
    if(distinct<0||n.getZ(k)<.9999||Math.abs(p.getZ(k)-depth)>.001){
      copy(k);copy(k+1);copy(k+2);continue;
    }
    const origin=k+distinct,l=k+(distinct+1)%3,r=k+(distinct+2)%3;
    const interpolate=(j,target)=>{
      const t=j/rings;
      a.push(p.getX(origin)*(1-t)+p.getX(target)*t,
        p.getY(origin)*(1-t)+p.getY(target)*t,depth);
      b.push(0,0,1);
    };
    for(let j=1;j<=rings;j++){
      interpolate(j-1,l);interpolate(j,l);interpolate(j,r);
      if(j>1){interpolate(j-1,l);interpolate(j,r);interpolate(j-1,r)}
    }
  }
  geo.dispose();
  const result=new T.BufferGeometry();
  result.setAttribute('position',new T.Float32BufferAttribute(a,3));
  result.setAttribute('normal',new T.Float32BufferAttribute(b,3));
  return result;
}
function treads(index,spec,root,grain){
  const {radius:R,repeat,depth,spacing,width,lanes}=spec,pitch=R*TAU/repeat;
  const halfLen=pitch*(index===1?.439:index===2?.446:.435);
  const plain=mould(index,halfLen,width,depth,false),pierced=refineLip(mould(index,halfLen,width,depth,true),depth);
  const lanePhase=row=>index===2?Math.abs((row-(lanes-1)*.5)*spacing)*.62:
    row%2*pitch*(index===1?.49:.42);
  const shift=lanePhase(spec.rows[0]);
  // Choose the closest real tread block to each evenly spaced angular target.
  // Keep the first hole on the very top even for the herringbone pattern.
  const placements=spec.rows.map((row,i)=>{
    const j=Math.round(i*repeat/spec.rows.length-(lanePhase(row)-shift)/pitch);
    return {j:j>=repeat/2?j-repeat:j,row};
  });
  const count=repeat*lanes*plain.attributes.position.count+
    placements.length*(pierced.attributes.position.count-plain.attributes.position.count);
  const pos=new Float32Array(count*3),uv=new Float32Array(count*2),tint=new Float32Array(count*3);
  const mouldUV=new Float32Array(count*3),normal=new Float32Array(count*3);
  const random=generator(14438),sites=[],zones=[],colour=new T.Color();
  const crown=z=>R-z*z*.00084-2.36*(z/63)**8;
  const slope=z=>-.00168*z-2.36*8/63*(z/63)**7;
  let n=0;
  for(let j=-repeat/2;j<repeat/2;j++)for(let row=0;row<lanes;row++){
    const z0=(row-(lanes-1)*.5)*spacing,side=Math.sign(z0);
    const warp=index===2?side*.60:index===1?((row%2)*2-1)*.145:.18*side;
    const arc=j*pitch+lanePhase(row)-shift;
    const slot=placements.findIndex(p=>p.j===j&&p.row===row),hole=slot>=0;
    if(hole){
      const t=arc/R,r=crown(z0),lx=r*Math.sin(t),ly=R+r*Math.cos(t);
      sites[slot]={x:lx,y:ly,lx,ly,z:z0,theta:t,beta:Math.atan(-slope(z0)),hitRadius:12,lift:0,shear:0};
      zones[slot]={start:n,count:pierced.attributes.position.count};
    }
    const geo=hole?pierced:plain,pa=geo.attributes.position,na=geo.attributes.normal;
    colour.setHex(index===1?0x37393b:index===2?0x373a3d:0x36393c);
    const mix=.84+random()*.24;
    for(let v=0;v<pa.count;v++){
      // Unroll in arc length, then wrap the bevel and the drilled puncture
      // around the tyre. Reverse winding since extrusion Z becomes radial Y.
      const k=v%3===0?v:v%3===1?v+1:v-1;
      const u=pa.getX(k),q=pa.getY(k),height=pa.getZ(k);
      const shear=hole?warp*Math.min(1,Math.abs(q)/5):warp;
      const a=arc+u+q*shear,z=z0+q,r=crown(z)-depth+height;
      const t=a/R,s=Math.sin(t),c=Math.cos(t);
      pos[3*n]=s*r;pos[3*n+1]=R+c*r;pos[3*n+2]=z;
      const dx=na.getX(k),dr=na.getZ(k),dz=na.getY(k)-shear*dx-slope(z)*dr;
      normal[3*n]=dx*c+s*dr;normal[3*n+1]=-dx*s+c*dr;normal[3*n+2]=dz;
      uv[2*n]=a/42;uv[2*n+1]=z/42;
      mouldUV[3*n]=u/halfLen;mouldUV[3*n+1]=q/width;mouldUV[3*n+2]=Math.max(0,dr);
      const strength=mix*(.08+.92*height/depth)*(.37+.63*Math.max(0,dr));
      tint[3*n]=colour.r*strength;tint[3*n+1]=colour.g*strength;tint[3*n+2]=colour.b*strength;
      n++;
    }
  }
  plain.dispose();pierced.dispose();
  const geo=new T.BufferGeometry();
  for(const [key,data,size] of [['position',pos,3],['uv',uv,2],['normal',normal,3],['color',tint,3],['mould',mouldUV,3]]){
    geo.setAttribute(key,new T.BufferAttribute(data,size));
  }
  const mesh=new T.Mesh(geo,rubber(index,grain));mesh.name='独立胎块与排水槽';
  mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);
  return {sites,crown,geo,zones};
}

function lettering(spec){
  if(typeof document==='undefined')return null;
  const paper=document.createElement('canvas');paper.width=4096;paper.height=192;
  const ctx=paper.getContext('2d');
  ctx.fillStyle='#474a4e';ctx.fillRect(0,0,4096,192);
  ctx.fillStyle='#6e7174';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font='900 68px Arial';
  for(let i=0;i<2;i++){
    const x=2048*i;
    ctx.fillText(spec.title,x+493,91);
    ctx.font='bold 43px monospace';ctx.fillText('225 / 55   R18     102 V',x+1536,98);
    ctx.font='900 68px Arial';
    for(let k=0;k<24;k++)ctx.fillRect(x+975+5*k,49+(k%3)*5,2.1,76);
  }
  const t=new T.CanvasTexture(paper);
  t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.anisotropy=6;return t;
}
function carcass(spec,root,grain,crown){
  const {radius:R,depth,lip,spokes}=spec;
  const painted=new T.MeshStandardMaterial({color:0x343a40,roughness:.39,metalness:.72});
  const alloy=new T.MeshStandardMaterial({color:0xbbc0c1,roughness:.29,metalness:.91});
  const rubber=new T.MeshStandardMaterial({color:0x202224,roughness:.83,bumpMap:grain,bumpScale:.14});
  const map=lettering(spec);
  const sidewall=new T.MeshStandardMaterial({color:map?0x999999:0x303337,roughness:.75,
    map,bumpMap:map,bumpScale:.53});
  const bevel=new T.MeshStandardMaterial({color:0x252729,roughness:.71});
  function lathe(profile,mat,sign=1,branding=false){
    const N=192,vertices=[],uv=[],indices=[];
    for(let j=0;j<profile.length;j++){
      const [r,z]=profile[j];
      for(let i=0;i<=N;i++){
        const t=i/N*TAU;
        vertices.push(r*Math.sin(t),R+r*Math.cos(t),z*sign);
        if(branding)uv.push(i/N+.13,1-j/(profile.length-1));
        else uv.push(i/N*18,(r+z)/36);
        if(i===N||j===profile.length-1)continue;
        const a=j*(N+1)+i,b=a+N+1;
        if(sign===1)indices.push(a,b,a+1,a+1,b,b+1);
        else indices.push(a,a+1,b,a+1,b+1,b);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();
    const m=new T.Mesh(g,mat);root.add(m);m.castShadow=m.receiveShadow=true;
  }
  const profile=[];
  for(let j=-32;j<=32;j++){
    const z=j*2;
    profile.push([crown(z)-depth+.28,z]);
  }
  lathe(profile,rubber);
  const spokesGeo=[],bolts=[];
  for(const dir of [-1,1]){
    const outer=crown(64)-depth+.28;
    lathe([[outer,64],[outer-1,65.7],[outer-3,67.4],[outer-5,68.5],[outer-6.2,68.8]],bevel,dir);
    lathe([[outer-6.2,68.8],[outer-8,69.5],[outer-11,70.4],[(outer+lip)*.5,71.6],
      [lip+10,71],[lip+7,70],[lip+5,69]],sidewall,dir,true);
    lathe([[lip+5,69],[lip+4,68.7],[lip+3.6,69.44],[lip+2.9,69.46],[lip+2.45,68.73],[lip,66]],bevel,dir);
    lathe([[lip+.7,66],[lip+.2,68.3],[lip-1.1,69.6],[lip-3.2,69.4],[lip-4,68.7],[lip-5,64]],alloy,dir);
    lathe([[lip-5,64],[lip-6,61],[lip-6,20],[lip-12,18],[2,18]],painted,dir);
    lathe([[lip-23,19],[lip-23.7,21],[lip-25,22],[35,22],[33,21]],alloy,dir);
    lathe([[27,18],[27,52],[24.5,56],[21,57],[19,57.2],[16,59],[.01,59]],painted,dir);
    lathe([[14,58],[13.4,60],[11,60.8],[.01,60.8]],alloy,dir);
    for(let i=0;i<spokes;i++){
      const a=i*TAU/spokes;
      for(const side of [-1,1]){
        const path=shapeFrom([[20,side*.25],[29,side*5.7],[lip-4,side*19.4],
          [lip-4,side*11],[36,side*.46]]);
        const spoke=new T.ExtrudeGeometry(path,{depth:7,bevelEnabled:true,bevelSize:1.16,bevelThickness:1.06,bevelSegments:3});
        const pts=spoke.attributes.position;
        for(let k=0;k<pts.count;k++)pts.setZ(k,pts.getZ(k)+46+pts.getX(k)*.115);
        spoke.computeVertexNormals();spoke.rotateZ(a);if(dir<0)spoke.rotateX(PI);
        spoke.translate(0,R,0);spokesGeo.push(spoke);
      }
      const bolt=new T.CylinderGeometry(2.83,3.1,4.5,6);
      bolt.rotateX(PI/2);bolt.translate(Math.cos(a)*19.3,R+Math.sin(a)*19.3,58*dir);bolts.push(bolt);
    }
  }
  for(const pieces of [spokesGeo,bolts]){
    const m=new T.Mesh(mergeGeometries(pieces),alloy);
    m.castShadow=m.receiveShadow=true;root.add(m);
    for(const g of pieces)g.dispose();
  }
}

// Sample the unrolled mould once. Gas and foam use the same channels as
// the mesh even on the underside of the wheel. Angles are local radians.
function buildRadial(spec,geo,crown,sites){
  const R=spec.radius,span=R*TAU,cols=Math.ceil(span*2.5),rows=321;
  const sx=cols/span,uv=geo.attributes.uv.array,p=geo.attributes.position.array;
  const field=new Uint16Array(cols*rows);
  const radius=i=>Math.sqrt(p[i*3]**2+(p[i*3+1]-R)**2);
  for(let i=0;i<geo.attributes.position.count;i+=3){
    const x=uv[2*i]*42*sx,z=uv[2*i+1]*105+160;
    const ux=uv[2*i+2]*42*sx-x,uz=uv[2*i+3]*105+160-z;
    const vx=uv[2*i+4]*42*sx-x,vz=uv[2*i+5]*105+160-z;
    const det=ux*vz-uz*vx;
    if(Math.abs(det)<1e-7)continue;
    const y=radius(i),uy=radius(i+1)-y,vy=radius(i+2)-y;
    const l=Math.ceil(x+Math.min(0,ux,vx)),r=x+Math.max(0,ux,vx);
    const a=Math.max(0,Math.ceil(z+Math.min(0,uz,vz))),b=Math.min(rows-1,z+Math.max(0,uz,vz));
    for(let j=a;j<=b;j++)for(let k=l;k<=r;k++){
      const u=((k-x)*vz-(j-z)*vx)/det,v=((j-z)*ux-(k-x)*uz)/det;
      if(u<-.0001||v<-.0001||u+v>1.0001)continue;
      const id=j*cols+(k+cols)%cols;
      field[id]=Math.max(field[id],(y+u*uy+v*vy)*300);
    }
  }
  for(const site of sites){
    const cx=Math.round(site.theta*R*sx),cz=Math.round(site.z*2.5+160);
    for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++){
      if(i*i+j*j<=27)field[(cz+j)*cols+(cx+i+cols)%cols]=300*crown(site.z+j*.4);
    }
  }
  return (theta,z)=>{
    const side=Math.min(64,Math.abs(z));
    const idx=((Math.round(theta/TAU*cols)%cols)+cols)%cols;
    const y=field[Math.max(0,Math.min(rows-1,Math.round(z*2.5+160)))*cols+idx];
    return y?y/300:crown(side)-spec.depth+.28;
  };
}

function rubberCompliance(geo,sites,zones,depth){
  const pos=geo.attributes.position,norm=geo.attributes.normal;
  pos.setUsage(T.DynamicDrawUsage);norm.setUsage(T.DynamicDrawUsage);
  // For F(p) = p + displacement * influence(p), store both the influence
  // and its gradient in local wheel coordinates. Its inverse-transpose acts
  // on the original normals without blending the bevel's sharp edges.
  for(let i=0;i<sites.length;i++){
    const q=sites[i],zone=zones[i],a=zone.start*3,b=a+zone.count*3;
    const ct=Math.cos(q.theta),st=Math.sin(q.theta),cb=Math.cos(q.beta),sb=Math.sin(q.beta);
    const shape=new Float32Array(zone.count*4);
    const origin=pos.array.slice(a,b),original=norm.array.slice(a,b);
    for(let k=0;k<zone.count;k++){
      const dx=origin[3*k]-q.lx,dy=origin[3*k+1]-q.ly,dz=origin[3*k+2]-q.z;
      const u=dx*ct-dy*st,v=dx*st+dy*ct,h=v*cb+dz*sb,w=dz*cb-v*sb;
      const r=Math.sqrt(u*u+w*w);
      const t=Math.min(1,Math.max(0,(r-2.18)/5.26)),g=1-t*t*(3-2*t);
      const f=Math.min(1,Math.max(0,1+(h+.32)/(depth-.32))),weight=f*f*(3-2*f);
      const gr=-6*weight*t*(1-t)/(5.26*Math.max(.001,r));
      const gh=g*6*f*(1-f)/(depth-.32);
      shape[4*k]=g*weight;
      shape[4*k+1]=gr*(u*ct-w*st*sb)+gh*st*cb;
      shape[4*k+2]=gr*(-u*st-w*ct*sb)+gh*ct*cb;
      shape[4*k+3]=gr*w*cb+gh*sb;
    }
    Object.assign(zone,{shape,origin,original,ct,st,cb,sb,lift:0,shear:0});
  }
  geo.computeBoundingSphere();geo.boundingSphere.radius+=6;
  return function deform(){
    let dirty=false;
    for(let i=0;i<zones.length;i++){
      const z=zones[i],q=sites[i],lift=q.lift||0,shear=q.shear||0;
      if(lift===z.lift&&shear===z.shear)continue;
      dirty=true;z.lift=lift;z.shear=shear;
      const dx=lift*z.st*z.cb+shear*z.ct,dy=lift*z.ct*z.cb-shear*z.st,dz=lift*z.sb;
      const {shape,origin,original}=z;
      for(let j=0;j<z.count;j++){
        const k=j*3,h=j*4,t=shape[h];
        if(t===0)continue;
        const nx=original[k],ny=original[k+1],nz=original[k+2];
        const gx=shape[h+1],gy=shape[h+2],gz=shape[h+3];
        const dot=(dx*nx+dy*ny+dz*nz)/Math.max(.12,1+dx*gx+dy*gy+dz*gz);
        pos.setXYZ(z.start+j,origin[k]+t*dx,origin[k+1]+t*dy,origin[k+2]+t*dz);
        norm.setXYZ(z.start+j,nx-dot*gx,ny-dot*gy,nz-dot*gz);
      }
      pos.addUpdateRange(z.start*3,z.count*3);norm.addUpdateRange(z.start*3,z.count*3);
    }
    if(dirty)pos.needsUpdate=norm.needsUpdate=true;
    return dirty;
  };
}

export function wheel(index){
  const spec=specs[index],root=new T.Group(),rubber=new T.Group(),grain=rubberNoise();
  const {sites,crown,geo,zones}=treads(index,spec,rubber,grain);
  carcass(spec,rubber,grain,crown);
  root.add(rubber);
  const radius=spec.radius,width=radius*2,depth=143.2;
  const radialAt=buildRadial(spec,geo,crown,sites);
  const deform=rubberCompliance(geo,sites,zones,spec.depth);
  function floorAt(x,z){
    if(Math.abs(x)>radius||Math.abs(z)>depth*.5)return 0;
    const r=crown(Math.min(63,Math.abs(z)));
    return radius+Math.sqrt(Math.max(0,r*r-x*x));
  }
  function setRoll(angle){
    const c=Math.cos(angle),u=Math.sin(angle);
    rubber.rotation.z=-angle;
    rubber.position.set(-radius*u,radius*(1-c),0);
    for(const q of sites){
      q.x=q.lx*c+(q.ly-radius)*u;
      q.y=radius+(q.ly-radius)*c-q.lx*u;
    }
    rubber.updateMatrix();
  }
  return {root,rubber,width,height:width,depth,radius,sites,crown,floorAt,radialAt,setRoll,deform};
}
