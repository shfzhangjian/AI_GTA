import {reliefView} from './relief-view.js';
import * as T from 'three';
import {ocean} from './ocean.js';
import {FIELD,roadNodes,random} from './simulation.js';

const {width,height}=FIELD;
const zones={
  temperate:['#939456','#70793e','#8c8363','#cbb38b','#b79c75','#415d32','#748543','#95a84f'],
  desert:['#c29465','#b57d51','#826554','#e6bd86','#caa47c','#657242','#898441','#ab974c'],
  pelagic:['#68955c','#568241','#978570','#dcb987','#ceb282','#32663c','#609649','#85af5a'],
  tundra:['#c6d5da','#9caa99','#777f82','#aa9e90','#837e74','#334c45','#456455','#7c9384']
};
const palette=['#c39063','#a56043','#885242','#495558'];
const randomChoice=(arr,r)=>arr[Math.floor(r()*arr.length)];
const PI=Math.PI;
function noiseCanvas(size,rand){
  const tile=document.createElement('canvas');
  tile.width=tile.height=size;
  const ctx=tile.getContext('2d');
  const pixels=ctx.createImageData(size,size);
  for(let i=0;i<pixels.data.length;i+=4){
    const gray=Math.floor(rand()*255);
    pixels.data.set([gray,gray,gray,255],i);
  }
  ctx.putImageData(pixels,0,0);
  return tile;
}
function foliageTexture(){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=128;
  const c=canvas.getContext('2d'),rand=random(730);
  for(let i=0;i<138;i++){
    const a=rand()*Math.PI*2,r=rand()**.63*52;
    const x=64+r*Math.cos(a),y=64+r*Math.sin(a);
    for(let n=0;n<6;n++){
      const light=148+Math.round(rand()*92);
      c.fillStyle='rgb('+light+','+light+','+light+')';
      c.beginPath();
      c.ellipse(x+rand()*14-7,y+rand()*14-7,4.1+rand()*3,2+rand()*2,rand()*3,0,Math.PI*2);
      c.fill();
    }
  }
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  return texture;
}
function surfaceMap(field,colors,rand){
  const map=document.createElement('canvas');
  const unit=40;
  map.width=width*unit;map.height=height*unit;
  const ctx=map.getContext('2d');
  const [plain,brush,rock,dirt,dust]=colors;
  ctx.scale(unit,unit);
  ctx.fillStyle=plain;ctx.fillRect(0,0,width,height);
  for(let i=0;i<field.terrain.length;i++){
    const x=i%width+.5,y=Math.floor(i/width)+.5;
    const tile=field.terrain[i];
    const color=[plain,brush,rock,'#807358',dust,dust][tile];
    const grad=ctx.createRadialGradient(x,y,.17,x,y,1.48);
    grad.addColorStop(0,color);grad.addColorStop(1,color+'00');
    ctx.fillStyle=grad;ctx.fillRect(x-1.5,y-1.5,3,3);
  }
  const roads=new Path2D();
  for(const line of roadNodes){
    roads.moveTo(...line[0]);
    for(const [x,y] of line.slice(1))roads.lineTo(x,y);
  }
  ctx.lineCap='round';ctx.lineJoin='round';
  for(const [color,size] of [[dust+'50',2.7],[dirt+'99',2.1],[dirt,1.58],[dust,1.17],[dirt,.85],[dust,.62]]){
    ctx.strokeStyle=color;ctx.lineWidth=size;ctx.stroke(roads);
  }
  for(const [x,y] of [[9.8,24.4],[62.4,21.5],[26.5,12.5],[47.5,32.5]]){
    const grad=ctx.createRadialGradient(x,y,.25,x,y,5.3);
    grad.addColorStop(0,dust);grad.addColorStop(1,dust+'00');
    ctx.fillStyle=grad;ctx.fillRect(x-6,y-6,12,12);
  }
  for(let i=0;i<27000;i++){
    const x=rand()*width,y=rand()*height;
    ctx.fillStyle=i%2?'#30281024':'#fff2bb26';
    ctx.fillRect(x,y,.03+rand()*.10,.03+rand()*.08);
  }
  ctx.globalCompositeOperation='overlay';
  for(const [frequency,strength] of [[14,.31],[48,.26],[175,.24],[500,.21],[1180,.34]]){
    ctx.globalAlpha=strength;ctx.drawImage(noiseCanvas(frequency,rand),0,0,width,height);
  }
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
  return map;
}

// Batch the static scenery by geometry, retaining individual colors, rotations and scales.
class Scenery {
  constructor(){
    this.kinds={
      box:new T.BoxGeometry(),post:new T.CylinderGeometry(.41,.5,1,8),cone:new T.ConeGeometry(.5,1,8),
      rock:new T.DodecahedronGeometry(.5),leaf:new T.IcosahedronGeometry(.5),crown:new T.PlaneGeometry(),
      wedge:new T.CylinderGeometry(.5,.5,1,3).rotateX(Math.PI/2).rotateY(Math.PI/2),blade:new T.ConeGeometry(.5,1,3)
    };
    this.groups=new Map();
    this.dummy=new T.Object3D();
  }
  put(kind,color,x,y,z,w,h,d,turn=0,roll=0,pitch=0){
    const o=this.dummy;
    o.position.set(x,y,z);o.scale.set(w,h,d);
    o.rotation.set(pitch,turn,roll,'YXZ');o.updateMatrix();
    if(!this.groups.has(kind))this.groups.set(kind,[]);
    this.groups.get(kind).push([o.matrix.clone(),new T.Color(color)]);
  }
  finish(scene){
    const mat=new T.MeshLambertMaterial({flatShading:true});
    const foliage=new T.MeshLambertMaterial({side:T.DoubleSide,alphaTest:.45,map:foliageTexture()});
    for(const [kind,values] of this.groups){
      const object=new T.InstancedMesh(this.kinds[kind],kind==='crown'?foliage:mat,values.length);
      values.forEach(([matrix,color],index)=>{
        object.setMatrixAt(index,matrix);object.setColorAt(index,color);
      });
      object.castShadow=kind!=='blade'&&kind!=='crown';object.receiveShadow=true;
      scene.add(object);
    }
  }
}
function house(put,x,z,style,snow){
  const h=style===2?1.67:1.02,plaster=['#c3b29b','#e0d0ab','#ad997e','#b5ac98'][style];
  const roof=snow?'#e5e6db':palette[style];
  const front=z+1.01;
  put('box','#68604e',x,.11,z,2.17,.22,2.12);
  put('box',plaster,x,h/2+.12,z,2,h,2);
  put('box','#796957',x,h+.15,z,2.23,.093,2.21);
  for(const sign of [-1,1]){
    put('box',roof,x,h+.39,z+sign*.55,2.28,.085,1.28,0,0,sign*.42);
    for(let i=-5;i<=5;i++)put('box',snow?'#bac4c6':'#713e2e',x+i*.2,h+.436,z+sign*.55,.019,.019,1.26,0,0,sign*.42);
    for(let i=0;i<5;i++)put('box',snow?'#b8bfc4':'#834e37',x,h+.632-i*.095,z+sign*(.106+i*.212),2.30,.031,.025);
    for(let j=0;j<11;j++){
      put('box',plaster,x+sign*.963,h+.21+j*.039,z,.071,.041,1.97-j*.176);
    }
    put('box','#8c7964',x+sign*.96,h/2,z+sign*.96,.10,h+.29,.10);
  }
  put('box','#5f4435',x,h+.67,z,2.30,.103,.123);
  for(const k of [-1,1]){
    put('box','#645547',x,h+.129,z+k*1.01,2.31,.11,.089);
    put('box','#564c41',x+k*1.001,.32,z,.027,.086,2.04);
    if(h>1.46)put('box','#89745e',x+k*1.017,.98,z,.083,.06,2.06);
  }
  put('box','#695443',x-.43,.45,front,.38,.75,.04);
  put('box','#54483c',x-.43,.86,front,.54,.06,.24);
  put('box','#836851',x+.65,h+.58,z-.36,.22,.83,.25);
  put('box','#5e4739',x+.65,h+1.01,z-.36,.26,.08,.29);
  for(const sign of [-1,1]){
    for(let i=0;i<(h>1.4?2:1);i++){
      for(const offset of [-.44,.44]){
        const yy=.61+i*.71;
        const xx=x+sign*1.01;
        put('box','#4b5351',xx,yy,z+offset,.035,.36,.39);
        put('box','#ebe0bc',xx+sign*.024,yy-.195,z+offset,.095,.04,.47);
        put('box','#b3a389',xx+sign*.019,yy,z+offset,.028,.36,.022);
        if(offset>0||i===1){
          put('box','#47565a',x+offset,yy,z+sign*1.012,.36,.37,.04);
          put('box','#ebe0bc',x+offset,yy-.2,z+sign*1.031,.41,.042,.1);
          put('box','#958974',x+offset,yy,z+sign*1.036,.022,.373,.012);
          put('box','#958974',x+offset,yy+.058,z+sign*1.036,.364,.023,.012);
        }
      }
    }
  }
  if(style!==2)for(let i=0;i<4;i++){
    put('box','#6a5545',x+1.13,.27,z-.8+i*.52,.05,.61,.05);
    put('box','#826749',x+1.13,.35,z-.8+i*.52,.025,.09,.53);
  }
}
function tree(put,x,z,s,colors,rand,zone){
  const pale=zone==='tundra',dry=zone==='desert';
  put('post','#624c39',x,.39*s,z,.121*s,.85*s,.12*s);
  if(pale||(!dry&&rand()<.25)){
    for(let k=0;k<4;k++){
      const r=s*(.69-.11*k);
      put('cone',pale&&k===3?'#bfccbc':colors[5+k%2],x,(.52+.176*k)*s,z,r,s*.58,r,rand());
    }
  }else{
    const hue=rand()>.29?5:6;
    for(let i=0;i<9;i++){
      const a=i*2.4,rad=i===8?0:(.18+rand()*.17)*s;
      const size=(.24+rand()*.18)*s;
      const xx=x+Math.sin(a)*rad,zz=z+Math.cos(a)*rad,yy=(i===8?1.06:.69+rand()*.29)*s;
      put('post','#564331',x+(xx-x)*.5,yy*.795,z+(zz-z)*.5,.034*s,rad*1.56,.034*s,a,0,.77);
      put('leaf',colors[i===8?hue+1:hue],xx,yy,zz,size,size*(dry?.68:1.04),size,rand()*PI,rand()*.75);
      for(let j=0;j<3;j++){
        put('crown',colors[j===0?hue+1:hue],xx,yy+size*.05,zz,size*1.74,size*1.42,1,j*1.05,rand()*.65,(rand()-.5)*1.61);
      }
    }
  }
}
function bridge(put,field,row){
  const edge=[];
  for(let x=0;x<width;x++)if(field.terrain[x+row*width]===4)edge.push(x);
  const length=edge.length+1.32,mid=(edge[0]+edge.at(-1)+1)/2;
  put('box','#a09c84',mid,-.05,row+.5,length,.2,3);
  for(let i=0;i<length*3;i++)put('box',i%3?'#947858':'#846546',mid-length/2+i/3,.06,row+.5,.319,.04,2.88);
  for(const dir of [-1,1]){
    const z=row+.5+dir*1.46;
    put('box','#473d33',mid,.35,z,length,.065,.08);
    put('box','#685640',mid,.16,z,length,.048,.06);
    for(let i=0;i<=length;i++)put('post','#473c34',mid-length/2+i,.06,z,.115,.78,.12);
  }
}
function skyDome(scene,rand){
  const cloud=new T.CanvasTexture(noiseCanvas(256,rand));
  cloud.wrapS=cloud.wrapT=T.RepeatWrapping;
  const sky=new T.Mesh(new T.SphereGeometry(149,44,25),new T.ShaderMaterial({
    uniforms:{cloud:{value:cloud}},depthWrite:false,side:T.BackSide,
    vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform sampler2D cloud;varying vec3 dir;
    void main(){
      vec3 d=normalize(dir);
      vec3 color=mix(vec3(.79,.84,.79),vec3(.065,.23,.41),smoothstep(-.10,.64,d.y));
      float sun=max(0.,dot(d,normalize(vec3(.72,.56,-.45))));
      vec2 uv=d.xz/max(.06,d.y+.09)*.022;
      float mist=.0;
      for(int i=0;i<5;i++){mist+=(texture2D(cloud,uv).r-.5)*(.72/pow(1.74,float(i)));uv=uv*2.13;}
      color=mix(color,vec3(.98,.94,.83),smoothstep(.012,.36,mist)*smoothstep(.025,.2,d.y)*.86);
      color+=vec3(1.,.69,.34)*(.53*pow(sun,13.)+1.3*pow(sun,540.));
      gl_FragColor=vec4(color,1.);
      #include <colorspace_fragment>
    }`
  }));
  sky.renderOrder=-100;scene.add(sky);
  return sky;
}
export function landscape(scene,field){
  const colors=zones[field.climate],rand=random(field.seed);
  if(field.heights)return reliefView(scene,field,rand,new Scenery(),noiseCanvas,skyDome(scene,rand));
  if(field.site.naval)return ocean(scene,field,rand,new Scenery(),new T.CanvasTexture(noiseCanvas(256,rand)),skyDome(scene,rand));
  const snow=field.climate==='tundra',dry=field.climate==='desert';
  const map=surfaceMap(field,colors,rand);
  const tex=new T.CanvasTexture(map);
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
  const detail=new T.CanvasTexture(noiseCanvas(256,rand));
  detail.wrapS=detail.wrapT=T.RepeatWrapping;
  detail.repeat.set(width/4,height/4);
  const layer=new T.MeshStandardMaterial({map:tex,bumpMap:detail,bumpScale:.009,roughness:1});
  layer.onBeforeCompile=shader=>{
    shader.uniforms.grainMap={value:detail};
    shader.fragmentShader='uniform sampler2D grainMap;\n'+shader.fragmentShader.replace('#include <map_fragment>',
      '#include <map_fragment>\n diffuseColor.rgb *= .64+.47*texture2D(grainMap,vMapUv*vec2(24.,15.)).r+.27*texture2D(grainMap,vMapUv*vec2(6.,4.)).r;');
  };
  const land=new T.PlaneGeometry(width,height,width*3,height*3).rotateX(-PI/2);
  const pos=land.attributes.position;
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i)+width/2,z=pos.getZ(i)+height/2;
    const cell=Math.min(width-1,Math.floor(x))+Math.min(height-1,Math.floor(z))*width;
    const tile=field.terrain[cell];
    let h=tile===2?.23:tile===1?.022:0;
    if(x>25&&x<48){
      const offset=field.riverCenters[Math.min(height*3,Math.round(z*3))];
      const edge=Math.abs(x-offset)-(field.site.water?4.2:2.25);
      const ripple=.10*Math.sin(z*3.6)+.12*Math.cos(z*2.1);
      h+=T.MathUtils.clamp((edge+ripple-.36)*.46,-.34,0);
    }
    pos.setY(i,h+(rand()-.5)*.019);
  }
  land.computeVertexNormals();
  const floor=new T.Mesh(land,layer);
  floor.position.set(width/2,0,height/2);floor.receiveShadow=true;scene.add(floor);
  const currents=new T.CanvasTexture(noiseCanvas(256,rand));
  currents.wrapS=currents.wrapT=T.RepeatWrapping;
  currents.repeat.set(1.5,18);
  const river=new T.MeshPhongMaterial({color:0x397f85,specular:0xbcd4c8,shininess:17,bumpMap:currents,bumpScale:.036});
  river.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',
      '#include <color_fragment>\n diffuseColor.rgb *= .59+.8*texture2D(bumpMap,vBumpMapUv).r;');
  };
  const water=new T.Mesh(new T.PlaneGeometry(17,height+1).rotateX(-PI/2),river);
  water.position.set(36,-.14,22);water.receiveShadow=true;scene.add(water);
  const surround=new T.Mesh(new T.PlaneGeometry(170,155).rotateX(-PI/2),new T.MeshLambertMaterial({color:colors[0]}));
  surround.position.set(36,-.39,22);surround.receiveShadow=true;scene.add(surround);
  const batch=new Scenery(),put=batch.put.bind(batch);
  for(let i=0;i<field.terrain.length;i++){
    const tile=field.terrain[i],x=i%width+.5,z=Math.floor(i/width)+.5;
    if(tile===3||tile===4||tile===5)continue;
    if(tile===2){
      put('rock',randomChoice([colors[2],'#797362','#817c69','#656253'],rand),x,.35+rand()*.22,z,1.47,1.35+rand()*.72,1.39,rand()*PI,rand()*.65);
      if(rand()>.52)tree(put,x-.28,z+.29,.98+rand()*1.52,colors,rand,field.climate);
    }else if(tile===1&&rand()<(dry?.12:.29)){
      tree(put,x+(rand()-.5)*.5,z+(rand()-.5)*.5,.65+rand()*1.92,colors,rand,field.climate);
    }
    if(field.roads[i]>.95&&tile!==2){
      const count=tile===1?17:6;
      for(let n=0;n<count;n++){
        const xx=x+rand()-.5,zz=z+rand()-.5;
        const h=(.04+rand()*.12)*(tile===1?1.45:.75);
        put('blade',randomChoice([colors[6],colors[7],colors[0]],rand),xx,h*.32,zz,.06,h,.036,rand()*4,(rand()-.5)*.72);
      }
      if(rand()<.25)put('rock',colors[2],x,.018,z,.12+rand()*.13,.09,.2,rand());
    }
  }
  for(const camp of field.camps)house(put,camp.x,camp.y,camp.style,snow);
  for(const row of [9,22,34])bridge(put,field,row);
  for(let i=0;i<150;i++){
    const a=i*2.4,r=rand()*19;
    const x=36+Math.sin(a)*(61+r),z=22+Math.cos(a)*(51+r);
    const size=9+rand()*16;
    put('rock',snow?'#c7d1d3':'#766f5f',x,rand()*2-2,z,size,5+rand()*18,size,rand(),rand()-.5);
  }
  for(let i=0;i<360;i++){
    const x=rand()*(width+15)-8,z=rand()*(height+14)-7;
    if(x>-.55&&x<width+.55&&z>-.55&&z<height+.55)continue;
    tree(put,x,z,1.4+rand()*2.8,colors,rand,field.climate);
  }
  for(const [x,z] of [[6,24],[11,22.8],[17,22.9],[23,23.6],[29,21],[44,21],[51,19],[58,19.5],[65,20.4]]){
    put('post','#6c5438',x,1.06,z,.084,2.14,.084);
    put('box','#473e34',x,1.97,z,.07,.075,.64);
    for(const dir of [-1,1])put('post','#bac1b4',x,2.03,z+dir*.24,.072,.12,.072);
  }
  for(const [x,z] of [[6,22],[12,28],[14,20],[62,23],[66,19],[49,31],[28,14],[29,24]]){
    for(let j=0;j<4;j++){
      put('box','#736043',x+j*.34,.19,z,.33,.39,.4);
      put('box','#998064',x+j*.34,.35,z,.35,.055,.42);
      for(const k of [-.11,.11])put('box','#584934',x+j*.34+k,.19,z,.03,.4,.41);
    }
  }
  batch.finish(scene);
  return {currents,sky:skyDome(scene,rand)};
}
