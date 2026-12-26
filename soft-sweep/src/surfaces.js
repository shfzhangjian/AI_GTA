import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { W,CELL,COLS,Soil,clamp,randomSource,layer } from './soil.js';
import {windowUnit} from './window.js';
import {wallPanel} from './walls.js';
import {installMicroDetail,refinePile} from './macro.js';
import {sudsTexture} from './lather.js';
import {Traces} from './traces.js';
import {makeRelief} from './relief.js';

export const ids=['keyboard','rug','blanket','wood','tile','leather','screen','glass','hood','stove','subway','brick','stucco','stone'];
export const names=['机械键盘','绒毛地毯','针织毛毯','竹制茶盘','青釉砖板','植鞣皮垫','防尘纱窗','玻璃窗','油烟机','双灶燃气灶','釉面砖墙','红砖墙','灰泥墙','大理石墙'];

export async function loadImages(){
  const result={};
  await Promise.all(['rug','blanket','desk','stains','patina','garden','stone','stucco','brick','kiln','lime','hide','kilnNormal','limeNormal','hideNormal'].map(async id=>{
    const im=new Image(); im.src=photos[id];await im.decode();result[id]=im;
  }));
  return result;
}
export async function keyboard(){
  const bytes=Uint8Array.from(atob(photos.model),c=>c.charCodeAt(0));
  const model=await new GLTFLoader().parseAsync(bytes.buffer,'');
  const root=model.scene;
  const {width,depth,height,floor}=KEYBOARD;
  const rects=KEYBOARD.keys.map(([x,z,w,d])=>[(x-w*.5)/width+.5,(z-d*.5)/depth+.5,w/width,d/depth]);
  // Rasterize the highest triangles in millimetres. This includes rounded key shoulders,
  // the knob, the switch wells and the rim, without a per-grain raycast every frame.
  const scale=5, nx=Math.ceil(width*scale)+1, ny=Math.ceil(depth*scale)+1;
  const field=new Float32Array(nx*ny);
  root.updateMatrixWorld(true);
  root.traverse(m=>{
    if(!m.isMesh)return;
    const g=m.geometry, a=g.attributes.position, index=g.index?.array;
    const points=[],v=new T.Vector3();
    for(let i=0;i<a.count;i++){
      v.fromBufferAttribute(a,i).applyMatrix4(m.matrixWorld);
      points.push({x:(v.x+width/2)*scale,z:(v.z+depth/2)*scale,y:v.y});
    }
    for(let i=0;i<(index?index.length:a.count);i+=3){
      const A=points[index?index[i]:i],B=points[index?index[i+1]:i+1],C=points[index?index[i+2]:i+2];
      const ux=B.x-A.x,uz=B.z-A.z,vx=C.x-A.x,vz=C.z-A.z,det=ux*vz-vx*uz;
      if(Math.abs(det)<.00001)continue;
      const x0=Math.max(0,Math.ceil(Math.min(A.x,B.x,C.x))),x1=Math.min(nx-1,Math.max(A.x,B.x,C.x));
      const z0=Math.max(0,Math.ceil(Math.min(A.z,B.z,C.z))),z1=Math.min(ny-1,Math.max(A.z,B.z,C.z));
      for(let z=z0;z<=z1;z++) for(let x=x0;x<=x1;x++){
        const u=((x-A.x)*vz-(z-A.z)*vx)/det,v=((z-A.z)*ux-(x-A.x)*uz)/det;
        if(u>=-.0001&&v>=-.0001&&u+v<1.0001){
          const k=z*nx+x;
          field[k]=Math.max(field[k],A.y+(B.y-A.y)*u+(C.y-A.y)*v);
        }
      }
    }
  });
  const floorAt=(x,z)=>field[Math.round((z+depth/2)*scale)*nx+Math.round((x+width/2)*scale)]||floor;
  return {root,width,depth,height,rects,floorAt};
}

export function photo(image){
  const t=new T.Texture(image);
  t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.needsUpdate=true;
  return t;
}

function textile(id,image){
  const rug=id==='rug',width=324,depth=rug?162:165,base=rug?7:17;
  const nx=260,ny=134,rand=randomSource(432);
  const ref=layer(nx+1,ny+1);ref.drawImage(image,0,0,nx+1,ny+1);
  const pix=ref.getImageData(0,0,nx+1,ny+1).data;
  const root=new T.Group(),geo=new T.PlaneGeometry(width,depth,nx,ny);
  geo.rotateX(-Math.PI/2);
  const pos=geo.attributes.position,uv=geo.attributes.uv;
  const heights=new Float32Array(pos.count);
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
    const k=j*(nx+1)+i, u=i/nx,v=j/ny,x=pos.getX(k),z=pos.getZ(k);
    const edge=Math.min(u*width,(1-u)*width,v*depth,(1-v)*depth);
    const bump=(pix[k*4+1]/255-.52);
    const fold=rug?0:4.6*clamp((u-.65)*28)*clamp((.51-v)*29);
    const top=base+fold+(rug?(.45*Math.sin(x*.069+z*.11)+rand()*.94):(bump*6.4+.72*Math.cos(x*.37)+rand()*.43))
      -(rug?2.0:4.25)*Math.exp(-edge*.28);
    const corner=clamp((Math.abs(x)-width/2+9)/9)*clamp((Math.abs(z)-depth/2+9)/9);
    pos.setXYZ(k,x-Math.sign(x)*corner*3.4,top,z-Math.sign(z)*corner*3.4);
    uv.setXY(k,.028+u*.944,.963-v*.921); heights[k]=top;
  }
  const floorAt=(x,z)=>{
    const a=clamp((x/width+.5)*nx,0,nx-.001),b=clamp((z/depth+.5)*ny,0,ny-.001);
    const i=a|0,j=b|0,k=j*(nx+1)+i,u=a-i,v=b-j;
    return (heights[k]*(1-u)+heights[k+1]*u)*(1-v)+(heights[k+nx+1]*(1-u)+heights[k+nx+2]*u)*v;
  };
  geo.computeVertexNormals();
  const map=photo(image);
  const mat=new T.MeshStandardMaterial({map,roughness:.97,bumpMap:map,bumpScale:rug?.21:.32});
  root.add(new T.Mesh(geo,mat));
  // Knit sides follow the same irregular border as the top and roll under towards the base.
  const rim=[];
  for(let i=0;i<nx;i++)rim.push(i);
  for(let j=0;j<ny;j++)rim.push(j*(nx+1)+nx);
  for(let i=nx;i>0;i--)rim.push(ny*(nx+1)+i);
  for(let j=ny;j>0;j--)rim.push(j*(nx+1));
  const vert=[],tex=[],idx=[],shades=[];
  for(let q=0;q<rim.length;q++){
    const k=rim[q],x=pos.getX(k),z=pos.getZ(k);
    for(let l=0;l<=9;l++){
      const f=l/9,s=Math.sin(f*Math.PI)*(rug?1.3:2.8)-f*f*2;
      vert.push(x+s*x/(width/2),pos.getY(k)*(1-f),z+s*z/(depth/2));
      tex.push(uv.getX(k)-Math.sign(x)*f*.022,uv.getY(k)+Math.sign(z)*f*.032);
      const dark=1-.48*f+.09*Math.sin(f*15);shades.push(dark,dark,dark);
      if(l<9){const a=q*10+l,b=((q+1)%rim.length)*10+l;idx.push(a,b,b+1,a,b+1,a+1)}
    }
  }
  const wall=new T.BufferGeometry();
  wall.setAttribute("position",new T.Float32BufferAttribute(vert,3));
  wall.setAttribute("uv",new T.Float32BufferAttribute(tex,2));
  wall.setAttribute("color",new T.Float32BufferAttribute(shades,3));
  wall.setIndex(idx);wall.computeVertexNormals();
  const side=mat.clone();side.side=T.DoubleSide;side.vertexColors=true;
  root.add(new T.Mesh(wall,side));
  // refinePile supplies the curved fibre geometry after the height field is ready.
  const tufts=new T.BufferGeometry();
  const tuftMat=new T.MeshBasicMaterial({map,side:T.DoubleSide,color:0xf5f0ed});
  const mesh=new T.Mesh(tufts,tuftMat);mesh.userData.fibers=true;root.add(mesh);
  return {root,width,depth,height:base+(rug?1.5:6),floorAt};
}

function canvasMap(ctx){
  const tex=new T.CanvasTexture(ctx.canvas);
  tex.flipY=false;tex.anisotropy=4;return tex;
}

export class Surface {
  constructor(index,model,images,seed){
    Object.assign(this,model);
    this.kind=index;this.id=ids[index];this.images=images;
    if(index===0||index===9)this.collision=makeRelief(this);
    this.h=Math.round(this.depth*W/this.width);this.cells=Math.ceil(this.h/CELL);
    this.relief=new Float32Array(COLS*this.cells);
    for(let i=0;i<this.relief.length;i++){
      const {x,z}=this.fromGrid((i%COLS+.5)*CELL,((i/COLS|0)+.5)*CELL);
      this.relief[i]=!index&&this.floorAt(x,z)<16?0:1;
    }
    this.grid=new T.DataTexture(new Uint8Array(COLS*this.cells*4),COLS,this.cells);
    this.grid.minFilter=this.grid.magFilter=T.LinearFilter;
    this.film=new T.DataTexture(new Uint8Array(COLS*this.cells*4),COLS,this.cells);
    this.film.minFilter=this.film.magFilter=T.LinearFilter;
    this.traces=new Traces(this.h);
    this.uni={
      swCombed:{value:this.traces.map},
      swMap:{value:this.grid},swPowder:{value:null},swMarks:{value:null},
      swFilm:{value:this.film},swBubbles:{value:sudsTexture()},swClock:{value:0},
      swSize:{value:new T.Vector2(this.width,this.depth)},swOriginal:{value:0},swStrength:{value:1},
      swTool:{value:new T.Vector4(0,0,0,0)}
    };
    this.reset(seed);
    const materials=new Set();
    this.root.traverse(m=>{
      if(!m.isMesh||m.userData.staticScenery)return;
      m.castShadow=!m.userData.fibers&&!m.userData.noCast;m.receiveShadow=true;
      for(const mat of Array.isArray(m.material)?m.material:[m.material])materials.add(mat);
    });
    for(const mat of materials)this.coat(mat);
  }
  reset(seed){
    this.traces.reset();
    this.seed=seed;
    this.done=false;this.comparing=false;
    this.soil=new Soil(this);
    for(const [name,ctx] of [['swPowder',this.soil.dirt],['swMarks',this.soil.mark]]){
      this.uni[name].value?.dispose();this.uni[name].value=canvasMap(ctx);
    }
    this.uni.swOriginal.value=0;this.uni.swStrength.value=1;
    this.flush();
  }
  fromGrid(u,v){return {x:(u/W-.5)*this.width,z:(v/this.h-.5)*this.depth}}
  cell(x,z){return clamp(Math.floor((x/this.width+.5)*COLS),0,COLS-1)+COLS*clamp(Math.floor((z/this.depth+.5)*this.cells),0,this.cells-1)}
  flush(){
    const s=this.soil;if(!s.changed)return;
    const data=this.grid.image.data,fluid=this.film.image.data;
    for(let i=0;i<s.dust.length;i++){
      data[4*i]=255*s.dust[i];data[4*i+1]=255*s.stain[i];
      data[4*i+2]=255*s.water[i];data[4*i+3]=127+126*s.fiber[i];
      fluid[4*i]=255*s.foam[i];fluid[4*i+1]=255*s.oil[i];
      const fur=this.kind===1||this.kind===2;
      fluid[4*i+2]=128+127*(fur?s.napX[i]:s.shiftX[i]);fluid[4*i+3]=128+127*(fur?s.napZ[i]:s.shiftZ[i]);
    }
    this.film.needsUpdate=true;this.grid.needsUpdate=true;s.changed=false;
  }
  coat(mat){
    const cloth=this.kind===1||this.kind===2;
    const pane=mat.userData.pane;
    const oil=this.kind===8||this.kind===9;
    mat.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,this.uni);
      shader.vertexShader='varying vec3 swPt; uniform vec4 swTool;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        swPt=(modelMatrix*vec4(transformed,1.)).xyz;
        ${cloth?'transformed.y-=min(transformed.y*.3,1.55)*swTool.w*(1.0-smoothstep(.0,17.,length(swPt.xz-swTool.xy)));':''}
      `);
      shader.fragmentShader=`
        varying vec3 swPt;
        uniform sampler2D swMap, swPowder, swMarks, swFilm, swBubbles, swCombed;
        uniform vec2 swSize;
        uniform float swOriginal, swStrength, swClock;
        uniform vec4 swTool;
      `+shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        ${this.id==='stucco'?'diffuseColor.rgb=vec3(.52,.48,.416)+vec3(.36,.35,.33)*dot(diffuseColor.rgb,vec3(.3,.6,.1));':''}
        vec2 swUV=swPt.xz/swSize+.5;
        vec3 swN=abs(normalize(cross(dFdx(swPt),dFdy(swPt))));
        float swFacing=smoothstep(.18,.84,swN.y);
        vec2 swSide=vec2((swPt.x+swPt.z)*.009,swPt.y*.015);
        vec4 swF=texture2D(swFilm,swUV);
        float swStroke=texture2D(swCombed,swUV).r*(1.-swOriginal)*swStrength*swFacing;
        vec2 swOffset=(swF.ba*255.-128.)/127.*(1.-swOriginal);
        vec2 swDir=swOffset/max(length(swOffset),.0001);
        float swComb=sin(dot(swPt.xz,vec2(-swDir.y,swDir.x))*15.5);
        vec2 swShift=swOffset*(${cloth?'.12':'3.9+.55*swComb'})/swSize;
        vec4 swD=texture2D(swPowder,swUV),swM=texture2D(swMarks,swUV-swShift);
        vec4 swWall=texture2D(swPowder,fract(swSide+.45));
        swD=mix(swWall*vec4(1.,1.,1.,.79),swD,swFacing);
        swM.a*=.06+.94*swFacing;
        vec4 swG=mix(texture2D(swMap,swUV),vec4(1.,1.,0.,.5),swOriginal);
        swG.rg*=1.-.57*swStroke;
        float strength=swStrength*smoothstep(.01,3.6,swPt.y);
        float wet=swG.b*strength;
        float swLoose=swFacing*strength*(1.-swOriginal);
        float swGrease=swF.g*swLoose;
        float swSuds=swF.r*swLoose*(1.-.76*swStroke);
        vec3 cake=diffuseColor.rgb * mix(vec3(1.),.62*swD.rgb,swD.a*swG.r*strength*1.25);
        cake=mix(cake,swD.rgb*.34,swD.a*swG.r*strength*.23);
        cake*=mix(vec3(1.),swM.rgb*swM.rgb*.99,swM.a*swG.g*strength);
        ${oil?`
        float swStretch=smoothstep(.08,.83,length(swOffset));
        vec4 swSlurry=texture2D(swMarks,swUV-swShift*.32)*.54+texture2D(swMarks,swUV-swShift*1.78)*.46;
        cake=mix(cake,swM.rgb*swM.rgb*vec3(.76,.51,.24),swM.a*swG.g*strength*.76);
        swGrease+=swStretch*swG.g*swSlurry.a*swLoose*.65;
        `:''}
        ${pane?`
        float scaleDust=swD.a*swG.r*strength;
        float trace=swG.g*swM.a*strength;
        diffuseColor.a=clamp(diffuseColor.a+scaleDust*.82+trace*.73+wet*.11,0.,.94);
        cake=mix(cake,swD.rgb*.43,scaleDust);
        cake=mix(cake,swM.rgb*.79,trace);
        `:''}
        vec2 swWash=swPt.xz-swOffset*1.35;
        swWash.y-=${this.wall||this.window?'swClock*.58':'0.'};
        vec4 swCells=texture2D(swBubbles,swWash*.032);
        vec4 swFine=texture2D(swBubbles,swWash.yx*.092);
        float swDepth=swCells.b*.77+swFine.b*.32;
        float swCoverage=smoothstep(.025,.61,swSuds*(.64+1.6*swDepth+.15*swComb));
        float swOilMask=clamp(swGrease*(1.12+.17*swComb+.43*swFine.a),0.,.92);
        vec3 swHoney=mix(vec3(.36,.127,.022),vec3(.69,.326,.065),swDepth);
        cake=mix(cake,swHoney,swOilMask);
        vec3 swLather=mix(vec3(.84,.94,.99),vec3(.93,.61,.28),clamp(swOilMask*2.3,0.,1.));
        swLather*=.59+.67*swDepth;
        swLather+=vec3(.87,.94,1.)*(swCells.g*1.7+.7*swFine.g);
        cake=mix(cake,swLather,swCoverage*.96);
        ${pane?'diffuseColor.a=mix(diffuseColor.a,.985,swCoverage);':''}
        float shade=1.-swTool.z*(1.-smoothstep(.5,23.,length(swPt.xz-swTool.xy)));
        shade*=1.+swStroke*(.09+.18*wet+.24*swCoverage);
        diffuseColor.rgb=max(vec3(.001),cake*shade*(1.-.25*wet+(swG.a-.5)*.23));
      `).replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        roughnessFactor=mix(roughnessFactor,.098+.055*swDepth,clamp(wet*.83+swOilMask,0.,1.));
        roughnessFactor=mix(roughnessFactor,.25+.23*swDepth,swCoverage);
        roughnessFactor=clamp(roughnessFactor-.18*swStroke,.049,1.);
      `).replace('#include <metalnessmap_fragment>',`
        #include <metalnessmap_fragment>
        metalnessFactor*=1.-.97*max(swCoverage,swOilMask);
      `).replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        float swRelief=swCoverage*(swCells.r+.25*swFine.r)+.5*swOilMask+.27*wet-swStroke*(.1+.21*swCoverage);
        vec2 swSlope=vec2(dFdx(swRelief),dFdy(swRelief));
        normal=normalize(normal+vec3(clamp(swSlope*1.32,vec2(-.48),vec2(.48)),0.));
      `).replace('#include <opaque_fragment>',`
        outgoingLight=mix(outgoingLight,swLather*.72+outgoingLight*.42,swCoverage*.86);
        #include <opaque_fragment>
      `);
    };
    mat.customProgramCacheKey=()=>this.id+'/'+(cloth?'nap':pane||(oil?'oily':'surface'));
    installMicroDetail(mat,this.id);
    mat.needsUpdate=true;
  }
}
// Apply the same UV crop to albedo, normal and displacement. Preserve the
// measurements of the photographic relief on the collision mesh.
function scanned(m,id,images){
  const key={leather:'hide',stucco:'lime',brick:'kiln'}[id];
  if(!key)return;
  m.root.traverse(mesh=>{
    if(!mesh.isMesh||mesh.userData.staticScenery)return;
    const mat=mesh.material;
    if(id==='leather'?mat.name!=='Vegetable tanned hide':!mat.map)return;
    const normal=photo(images[key+'Normal']);
    normal.colorSpace=T.NoColorSpace;
    const color=photo(images[key]);
    for(const tex of [normal,color]){
      tex.wrapT=tex.wrapS=T.RepeatWrapping;
      tex.repeat.set(1,m.depth/m.width);tex.offset.y=(1-tex.repeat.y)*.5;
    }
    mat.map.dispose();mat.map=color;mat.normalMap=normal;
    mat.normalScale.setScalar(id==='leather'?.53:id==='stucco'?.68:.77);
    mat.bumpMap=null;
    if(id==='leather')mat.color.setRGB(2.32,1.87,1.42);
    if(id==='brick')mat.color.setRGB(1.59,1.24,1.04);
    if(id==='stucco')mat.color.setRGB(1.36,1.29,1.19);
  });
}
export function createSurface(index,model,images,seed){
  const id=ids[index];
  let wallImages=images;
  if(id==='brick'||id==='stucco'){
    const im=id==='brick'?images.kiln:images.lime;
    const h=Math.round(im.width*184/336);
    const ctx=layer(im.width,h);ctx.drawImage(im,0,-(im.height-h)*.5);
    wallImages={...images,[id]:ctx.canvas,plasterBack:images.stucco};
  }
  const m=!index?model:index<3?textile(id,images[id]):index<6?window.makePiece(T,id):
    index<8?windowUnit(id,images):index===8?window.makeHood(T):index===9?window.makeStove(T):wallPanel(id,wallImages);
  if(index===1||index===2)refinePile(m,id);
  scanned(m,id,images);
  return new Surface(index,m,images,seed);
}
