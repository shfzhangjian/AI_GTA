// The workbench units are millimetres. The original base colour and normal
// maps supply the large shapes. This smaller, mip-filtered relief stays
// resolved when the camera moves within a few centimetres of the subject.
import * as T from 'three';
import {randomSource} from './soil.js';

const swatches = new Map();
function microTexture(kind) {
  if (swatches.has(kind)) return swatches.get(kind);
  const cloth=kind==='wool'||kind==='knit';
  const N=cloth?512:256, mask=N-1, count=N*N;
  const h=new Float32Array(count), pig=new Float32Array(count), rough=new Float32Array(count);
  const rng=randomSource(1088+kind.charCodeAt(0)*72+kind.length), noise=()=>rng()*2-1;
  const index=(x,y)=>(x&mask)+(y&mask)*N;
  const field=(w,d,depth,tint,matte)=>{
    const pixels=Float32Array.from({length:w*d},noise);
    for(let j=0;j<N;j++){
      const y=j*d/N,y0=Math.floor(y),r=(y-y0),v=r*r*(3-2*r),a=y0*w,b=((y0+1)%d)*w;
      for(let i=0;i<N;i++){
        const x=i*w/N,x0=Math.floor(x),x1=(x0+1)%w,s=x-x0,u=s*s*(3-2*s);
        const p=(pixels[a+x0]*(1-u)+pixels[a+x1]*u)*(1-v)+(pixels[b+x0]*(1-u)+pixels[b+x1]*u)*v;
        const k=i+j*N;
        h[k]+=p*depth;pig[k]+=p*tint;rough[k]+=p*matte;
      }
    }
  };
  // Tiny granular inclusions, glaze pinholes, holes in plaster and pores in hide.
  function pits(n,r,w,depth,tint,matte) {
    for(let t=0;t<n;t++){
      const x=N*rng(),y=N*rng(),ry=(.48+.68*rng())*r,rx=ry*(1+rng()*(w-1));
      const scale=1/(rx*rx),gain=.39+.61*rng();
      for(let j=Math.floor(y-ry);j<=y+ry;j++){
        const l=(j-y)**2/(ry*ry);
        for(let i=Math.floor(x-rx);i<=x+rx;i++){
          const v=1-l-(i-x)**2*scale;
          if(v<=0)continue;
          const k=index(i,j),q=v*gain;
          h[k]+=q*depth;pig[k]+=q*tint;rough[k]+=q*matte;
        }
      }
    }
  }
  // Curved strokes follow local yarn bundles. Bilinear splatting keeps thin
  // hairs legible without stair-steps and continues them across tile seams.
  function strokes(n,len,bend,direction,aligned) {
    for(let i=0;i<n;i++){
      let x=rng()*N,y=rng()*N;
      const turn=noise()*bend;
      const a=aligned?direction+noise()*.13+(kind==='wool'?1.67:.86)*Math.sin(x*.049+y*.02455)+.43*Math.sin(y*.06136):rng()*Math.PI*2;
      const count=Math.floor((.26+rng())*len),gain=cloth?.28+rng()*.66:.26+rng()*.74;
      const tint=cloth?noise()*.47:.19,depth=cloth?.94:-.76;
      for(let l=0;l<count;l++){
        const f=l/count,t=aligned?a+turn*f+Math.sin(y*.049+x*.0736)*.42:a+turn*f,scale=gain*Math.min(1,8*f,8-8*f);
        x+=Math.cos(t)*.72;y+=Math.sin(t)*.72;
        const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy;
        for(let yy=0;yy<2;yy++)for(let xx=0;xx<2;xx++){
          const k=index(ix+xx,iy+yy),q=Math.min(.97,(cloth?1.65:1)*scale*(xx?fx:1-fx)*(yy?fy:1-fy));
          h[k]=h[k]*(1-q)+q*depth;
          pig[k]=pig[k]*(1-q)+q*tint;
          rough[k]+=q*(cloth?-.079:.55);
        }
      }
    }
  }
  // Each channel is independent. R,G store the two tangent slopes.
  // B and A hold local offsets for diffuse response and roughness.
  if(cloth){
    field(28,28,.35,.14,.14);field(112,112,.19,.098,.12);
    strokes(7500,75,kind==='wool'?1.85:.9,1.14,true);
    strokes(900,88,2.3,0,false);
  }else if(kind==='satin'||kind==='bamboo'){
    const wood=kind==='bamboo';
    field(3,207,.47,.15,.23);field(16,252,.35,.17,.19);field(92,256,.14,.12,.13);
    if(wood){
      field(6,57,.28,.16,.17);
      pits(1260,1.4,13,-1.32,-.56,.35);
    }
  }else if(kind==='polish'){
    field(9,9,.36,.025,.11);field(76,76,.053,.05,.12);
    strokes(102,81,.26,0,false);
    pits(820,1.2,1.1,-.36,.19,.26);
  }else if(kind==='ceramic'){
    field(8,8,.62,.094,.15);field(37,37,.27,.052,.18);field(178,178,.068,.081,.072);
    pits(238,1.24,1.2,-1.01,-.64,.49);
    pits(450,1.32,1.12,.48,.46,-.14);
  }else if(kind==='hide'){
    field(30,25,.7,.16,-.31);field(140,166,.38,.13,.2);
    pits(2080,1.54,1.43,-1.29,-.54,.37);
  }else if(kind==='granite'){
    field(27,27,.54,.19,.31);field(88,88,.57,.24,.27);field(184,185,.38,.14,.24);
    pits(911,2.62,1.48,-1.55,-.66,.36);pits(3881,1.21,1.26,.72,.47,-.36);
  }else{
    field(53,53,.38,.115,-.22);field(133,133,.59,.17,-.24);
    field(256,256,.32,.12,.14);pits(1310,1.24,1.3,-.94,-.24,.24);
  }
  const data=new Uint8ClampedArray(count*4);
  for(let j=0,k=0;j<N;j++)for(let i=0;i<N;i++,k++){
    data[k*4]=127.5+98*(h[index(i-1,j)]-h[index(i+1,j)]);
    data[k*4+1]=127.5+98*(h[index(i,j-1)]-h[index(i,j+1)]);
    data[k*4+2]=127.5+221*pig[k];
    data[k*4+3]=127.5+175*rough[k];
  }
  const map=new T.DataTexture(new Uint8Array(data.buffer),N,N);
  map.wrapT=map.wrapS=T.RepeatWrapping;
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
  map.generateMipmaps=true;map.anisotropy=4;map.needsUpdate=true;
  map.name='MAT_'+kind+'_relief';swatches.set(kind,map);
  return map;
}

// [swatch, repeat millimetres, slope gain, albedo contrast, roughness gain,
//  window reflection, colour multiplier]. Reuse a shader between all finishes
// except the few that need a distinct UV or edge treatment.
const finishes = {
  pbt:     ['polymer', 9.6,.292,.69,.375, .03,.803],
  ink:     ['polymer', 9.6,.196,.51,.25, .00,1],
  paint:   ['polymer',10.2,.184,.37,.28, .12,.97],
  rubber:  ['polymer',10.8,.274,.51,.27, .00,.99],
  glass:   ['polish', 18.2,.039,.14,.11, 1.9,1],
  enamel:  ['polish', 12.3,.053,.32,.21,1.05,.95],
  cast:    ['granite',12.6,.39,.87,.38,.015,.96],
  brushed: ['satin',  11.3,.166,.48,.235,.18,.865],
  metal:   ['polish',  9.6,.14,.32,.26,.23,.91],
  gold:    ['satin',   8.6,.16,.43,.24,.19,.99],
  clay:    ['granite',15.8,.49,.76,.38,0,.97],
  mortar:  ['granite',11.2,.57,1.04,.36,0,.78],
  plaster: ['granite', 9.8,.46,.68,.41,0,.94],
  marble:  ['granite', 9.4,.085,.42,.16,.44,.97],
  glaze:   ['ceramic',14.8,.153,.68,.22,.86,.96],
  bamboo:  ['bamboo', 12.1,.247,.86,.37,.12,.96],
  hide:    ['hide',   12.5,.31,.63,.31,.08,.96],
  rug:     ['wool',   22.2,.76,1.31,.33,0,.74],
  blanket: ['knit',   21.2,.66,1.19,.32,0,.89]
};
function finish(mat,id) {
  if(mat.userData.micro)return mat.userData.micro;
  const name=mat.name.toLowerCase();
  if(mat.userData.pane==='glass')return 'glass';
  if(/brass|bronze/.test(name))return 'gold';
  if(/satin|aluminium|steel|dial/.test(name))return 'brushed';
  if(/cast iron|burner enamel/.test(name))return 'cast';
  if(/glass/.test(name))return 'enamel';
  if(/rubber|graphite|liner|recess|mesh/.test(name))return 'rubber';
  if(/bamboo/.test(name))return 'bamboo';
  if(/glaze|ceramic/.test(name))return 'glaze';
  if(/joints|terracotta/.test(name))return 'mortar';
  if(mat.metalness>.38)return 'metal';
  if(id==='keyboard')return name.includes('ink')?'ink':'pbt';
  if(id==='rug'||id==='blanket')return id;
  if(id==='leather')return name.includes('linen')?'rug':'hide';
  if(id==='stone')return 'marble';
  if(id==='brick')return 'clay';
  if(id==='subway')return mat.roughness<.4?'glaze':'mortar';
  if(id==='stucco')return 'plaster';
  return mat.roughness>.49?'rubber':'paint';
}

// Weighted triplanar projection keeps the milling marks fixed to the object,
// including the near-vertical key walls and the rounded edges of the hob.
const detailUniforms=`
uniform sampler2D mcRelief;
uniform vec4 mcMeasure;
uniform vec2 mcResponse;
`;
const detailColour=`
  vec3 mcCoord=swPt*mcMeasure.x;
  #ifdef FLAT_SHADED
  vec3 mcWeight=abs(normalize(cross(dFdx(swPt),dFdy(swPt))));
  #else
  vec3 mcWeight=abs(inverseTransformDirection(normalize(vNormal),viewMatrix));
  #endif
  mcWeight*=mcWeight;mcWeight*=mcWeight;
  mcWeight/=max(.001,mcWeight.x+mcWeight.y+mcWeight.z);
  #ifdef MC_TEXTILE
    vec2 mcNapUV=swPt.xz/swSize+.5;
    float mcStroke=texture2D(swMap,mcNapUV).a-.5;
    mcCoord.xz+=sin(swPt.zx*.73+swPt.xz*.26)*.016
      +vec2(-.009,.03)*mcStroke;
  #endif
  #ifdef MC_GRAIN
    mcCoord.z+=.004*sin(swPt.x*.21+swPt.z*.12);
  #endif
  #ifdef MC_LATHE
    // The pan and control dials were turned around different axes.
    vec2 mcOffset=vec2((swPt.z>45.?24.2:80.)*sign(swPt.x),swPt.z>45.?60.:-9.);
    vec2 mcRadial=swPt.xz-mcOffset;
    float mcRadius=max(length(mcRadial),.001);
    mcRadial/=mcRadius;
    mcCoord.xz=vec2(dot(swPt.xz,vec2(.728,.686)),mcRadius)*mcMeasure.x;
  #endif
  vec4 mcUp  =texture2D(mcRelief,mcCoord.xz)-.5;
  vec4 mcSide=texture2D(mcRelief,mcCoord.zy)-.5;
  vec4 mcEnd =texture2D(mcRelief,mcCoord.xy)-.5;
  vec2 mcMottle=mcUp.ba*mcWeight.y+mcSide.ba*mcWeight.x+mcEnd.ba*mcWeight.z;
  vec3 mcSlope=vec3(mcUp.r,0.,mcUp.g)*mcWeight.y+
               vec3(0.,mcSide.g,mcSide.r)*mcWeight.x+
               vec3(mcEnd.rg,0.)*mcWeight.z;
  // A second, incommensurate scale breaks up tiling at medium range.
  vec4 mcWide=texture2D(mcRelief,mcCoord.xz*.413+mcCoord.y*vec2(.15,.32)+.317)-.5;
  mcSlope.xz+=mcWide.xy*.37;
  mcMottle+=mcWide.ba*.44;
  #ifdef MC_LATHE
    mcSlope.xz=mcRadial*mcSlope.z+vec2(mcRadial.y,-mcRadial.x)*mcSlope.x;
  #endif
  #ifdef MC_TEXTILE
    mcSlope.z+=mcStroke*.47;
  #endif
  diffuseColor.rgb*=mcResponse.y*clamp(1.+mcMottle.x*mcMeasure.z,.29,1.66);
  #ifdef MC_GLAZE
    // Glass with a deeper tint pools against each glazed tile's bevel.
    float mcRow=floor((swPt.z+92.)/23.);
    vec2 mcRepeat=vec2(56.,23.);
    vec2 mcDist=mod(swPt.xz+vec2(168.+mod(mcRow,2.)*28.,92.),mcRepeat);
    mcDist=min(mcDist,mcRepeat-mcDist);
    float mcLip=1.-smoothstep(.65,3.1,min(mcDist.x,mcDist.y));
    diffuseColor.rgb*=mix(vec3(1.),vec3(.65,.82,.81),mcLip);
    mcSlope.xz+=.058*sin(swPt.xz*.64-swPt.zx*1.42)+.076*sin(swPt.zx*.47);
  #endif
  #ifdef MC_JOINT
    vec2 mcRepeat=vec2(56.,23.);
    float mcRow=floor((swPt.z+92.)/23.);
    vec2 mcDist=mod(swPt.xz+vec2(168.+mod(mcRow,2.)*28.,92.),mcRepeat);
    vec2 mcEdge=min(mcDist,mcRepeat-mcDist);
    diffuseColor.rgb*=1.-.44*smoothstep(.0,.53,min(mcEdge.x,mcEdge.y));
  #endif
`;
const detailNormals=`
  vec3 mcTangent=mat3(viewMatrix)*mcSlope;
  mcTangent-=normal*dot(normal,mcTangent);
  normal=normalize(normal+mcTangent*mcMeasure.y*(1.-.79*wet));
`;
// Rectangular daylight emitter behind the camera. Reflect the world-space
// ray in the perturbed normal, then widen the source at higher roughness.
// Its highlight tracks orbit, bevels and surface imperfections.
const reflection=`
  vec3 mcWorldN=inverseTransformDirection(normal,viewMatrix);
  vec3 mcEye=normalize(cameraPosition-swPt);
  vec3 mcRay=reflect(-mcEye,mcWorldN);
  vec2 mcPoint=swPt.xz+mcRay.xz*(206./max(mcRay.y,.02));
  mcPoint=mat2(.968,.25,-.25,.968)*mcPoint+vec2(126.,168.);
  float mcBlur=.94+258.*roughnessFactor*roughnessFactor;
  vec2 mcR=vec2(107.,135.)-abs(mcPoint);
  float mcLight=smoothstep(-mcBlur,mcBlur,min(mcR.x,mcR.y));
  mcLight*=.44+.56*smoothstep(2.-mcBlur,3.+mcBlur,abs(mcPoint.x));
  mcLight*=.44+.56*smoothstep(2.-mcBlur,3.+mcBlur,abs(mcPoint.y+32.));
  float mcSpec=.041+.64*pow(1.-clamp(dot(mcWorldN,mcEye),.0,1.),5.);
  float mcAtten=(1.-smoothstep(.14,.58,roughnessFactor))*mcResponse.x;
  mcAtten*=1.-.87*clamp(swG.r*swD.a+swG.g*swM.a,0.,1.)*strength;
  outgoingLight+=vec3(.92,.978,1.)*(mcSpec*mcLight*mcAtten*2.45);
  #ifdef MC_PANE
    diffuseColor.a=clamp(diffuseColor.a+mcSpec*(.43+.76*mcLight),0.,.98);
  #endif
`;
const pileVertex=`
  vec2 mcUv=mcRoot.xz/swSize+.5;
  float mcPress=swTool.w*(1.-smoothstep(.5,16.5,length(mcRoot.xz-swTool.xy)));
  vec4 mcState=texture2D(swMap,mcUv);
  vec2 mcFlow=(texture2D(swFilm,mcUv).ba*255.-128.)/127.;
  float mcBend=clamp(length(mcFlow)+mcPress,.0,1.);
  float mcHeight=mcRoot.w;
  float mcT=position.y;
  float mcFlex=mcT*mcT;
  vec2 mcAxis=mcHair.xy;
  vec2 mcSweep=1.53*mcFlow;
  mcSweep+=mcPress*clamp((mcRoot.xz-swTool.xy)*.09,vec2(-.44),vec2(.44));
  // Distributed bending. Each independent tube keeps its length while
  // leaning under the brush, with small variations in filament stiffness.
  transformed=mcRoot.xyz;
  vec2 flow=mcAxis*(1.-mcBend*.62)+mcSweep*(.44+.64*mcHair.w);
  vec3 slope=vec3(0.,1.,0.);
  for(int seg=0;seg<4;seg++){
    float f=(float(seg)+.5)*.25;
    vec2 tangent=flow*f*(1.44+.28*mcState.b);
    vec3 n=normalize(vec3(tangent.x,1.-f*(mcBend*.61+mcState.b*.18),tangent.y));
    float q=clamp(mcT*4.-float(seg),0.,1.);
    transformed+=mcHeight*.25*q*n;
    slope=mix(slope,n,q);
  }
  vec3 axisU=normalize(cross(slope,vec3(.0,.0,1.)));
  vec3 radial=position.x*axisU+position.z*cross(slope,axisU);
  transformed+=radial*mcHair.z*1.22;
  transformed.y-=.067;
  vMapUv=vec2(.028+mcUv.x*.944,.963-mcUv.y*.921);
  mcShade=(.66+.76*mcT)*mcHair.w*(1.+.29*dot(radial,vec3(-.5,.68,-.5))+.27*mcFlow.x);
`;
function addPile(shader){
  shader.vertexShader=`
    attribute vec4 mcRoot;
    attribute vec4 mcHair;
    uniform vec2 swSize;
    uniform sampler2D swMap;
    uniform sampler2D swFilm;
    varying float mcShade;
  `+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+pileVertex);
  shader.fragmentShader='varying float mcShade;\n'+shader.fragmentShader.replace(
    '#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=mcShade;\n');
}

export function installMicroDetail(mat,id){
  const pile=mat.userData.pile;
  if(!mat.isMeshStandardMaterial&&!pile)return;
  if(mat.userData.pane==='screen')return;
  const which=finish(mat,id);
  const [kind,mm,slope,pigment,matte,shine,gain]=finishes[which];
  const flags=[
    pile&&'PILE', (id==='rug'||id==='blanket')&&'TEXTILE',
    kind==='bamboo'&&'GRAIN', which==='glass'&&'PANE',
    id==='subway'&&(which==='glaze'?'GLAZE':'JOINT'),
    mat.name==='Spun stainless steel'&&'LATHE',
    shine>0&&'REFLECTION'
  ].filter(Boolean);
  const previous=mat.onBeforeCompile, previousKey=mat.customProgramCacheKey();
  const key=previousKey+'|micro4|'+flags.join(',');
  mat.customProgramCacheKey=()=>key;
  mat.onBeforeCompile=function(shader,renderer){
    previous.call(this,shader,renderer);
    if(pile){addPile(shader);return}
    shader.uniforms.mcRelief={value:microTexture(kind)};
    shader.uniforms.mcMeasure={value:new T.Vector4(1/mm,slope,pigment,matte)};
    shader.uniforms.mcResponse={value:new T.Vector2(shine,gain)};
    shader.fragmentShader=flags.map(s=>'#define MC_'+s+'\n').join('')+detailUniforms+
      shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+detailColour)
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        roughnessFactor=clamp(roughnessFactor+mcMottle.y*mcMeasure.w,.045,1.);
      `)
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+detailNormals)
      .replace('#include <opaque_fragment>',(shine>0?reflection:'')+'\n#include <opaque_fragment>');
  };
}

// Each fibre has a distinct anchor, length, direction, compliance and thickness.
// Four tapered segments make up a freestanding circular strand.
export function refinePile(model,id){
  const mesh=model.root.children.find(m=>m.userData.fibers);
  if(!mesh)return;
  const {floorAt,width,depth}=model, rug=id==='rug';
  const count=rug?86500:68200;
  const root=new Float32Array(count*4),hair=new Float32Array(count*4);
  const rand=randomSource(rug?46321:1403);
  for(let i=0;i<count;i++){
    const x=(rand()-.5)*(width-2.6),z=(rand()-.5)*(depth-2.6),k=i*4;
    const h=(rug?1.28:.84)*(.37+rand()*.81);
    const angle=1.24+Math.sin(.63*x+.44*z)*1.38+Math.cos(.37*z-.53*x)+(rand()-.5)*2.84;
    const bend=.34+rand()*.55;
    root[k]=x;root[k+1]=floorAt(x,z);root[k+2]=z;root[k+3]=h;
    hair[k]=Math.cos(angle)*bend;hair[k+1]=Math.sin(angle)*bend;
    hair[k+2]=(.017+rand()*.022)/bend;
    hair[k+3]=.83+rand()*.47;
  }
  const geo=new T.InstancedBufferGeometry();
  const pos=[],idx=[],sides=4;
  for(let j=0;j<=4;j++)for(let k=0;k<sides;k++){
    const angle=k*Math.PI*2/sides,r=1-.75*(j/4)**2;
    pos.push(Math.cos(angle)*r,j/4,Math.sin(angle)*r);
    if(j<4){
      const a=j*sides+k,b=j*sides+(k+1)%sides;
      idx.push(a,b,a+sides,b,b+sides,a+sides);
    }
  }
  idx.push(16,17,18,16,18,19);
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));
  geo.setAttribute('mcRoot',new T.InstancedBufferAttribute(root,4));
  geo.setAttribute('mcHair',new T.InstancedBufferAttribute(hair,4));
  geo.setIndex(idx);
  geo.instanceCount=count;
  geo.boundingSphere=new T.Sphere(new T.Vector3(0,model.height*.5,0),Math.hypot(width,depth,model.height)*.51);
  mesh.geometry.dispose();mesh.geometry=geo;
  mesh.material.userData.pile=true;
  // Subpixel strands are already represented by the filtered fibre map.
  // Each prefix of the seeded instances is evenly distributed over the cloth.
  const bounds=new T.Box3(new T.Vector3(-width/2,0,-depth/2),new T.Vector3(width/2,model.height,depth/2));
  mesh.onBeforeRender=(_renderer,_scene,camera)=>{
    const near=1-T.MathUtils.smoothstep(bounds.distanceToPoint(camera.position),102,328);
    geo.instanceCount=Math.round(count*(.155+.845*near));
  };
}
