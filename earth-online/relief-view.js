import * as T from 'three';
import {interpolate} from './region.js';
import {photoOf} from './imagery.js';

const W=72,H=44;
function texture(c){
  const t=new T.CanvasTexture(c);
  t.anisotropy=8;t.colorSpace=T.SRGBColorSpace;return t;
}
function surface(field,rand,noise){
  const unit=32,base=document.createElement('canvas');
  base.width=W;base.height=H;
  const ctx=base.getContext('2d');
  const sea=field.site.naval;
  field.colors.forEach(([r,g,b],i)=>{
    const v=field.terrain[i];
    const sand=field.climate==='desert',ice=field.climate==='tundra';
    const blend=(a,c)=>Math.round(a*.73+c*.47);
    const color=ice?[195,208,211]:sand?[218,171,117]:v===1?[80,129,54]:sea?[114,143,73]:[147,151,100];
    const rgb=color.map((c,j)=>blend([r,g,b][j],c));
    ctx.fillStyle=v===3?'#bea36b':'rgb('+rgb.join(',')+')';
    ctx.fillRect(i%W,Math.floor(i/W),1,1);
  });
  const c=document.createElement('canvas');c.width=W*unit;c.height=H*unit;
  const g=c.getContext('2d');
  g.scale(unit,unit);g.drawImage(base,0,0,W,H);
  const photo=photoOf(field.site);
  if(photo){g.globalAlpha=.35;g.drawImage(photo,0,0,W,H);g.globalAlpha=1;}
  const path=new Path2D();
  for(const line of field.routes){
    path.moveTo(...line[0]);
    for(let i=1;i<line.length-1;i++){
      const p=line[i],q=line[i+1];
      path.quadraticCurveTo(...p,(p[0]+q[0])*.5,(p[1]+q[1])*.5);
    }
    path.lineTo(...line.at(-1));
  }
  g.lineCap='round';g.lineJoin='round';
  for(const [color,w] of [['#bea67d88',1.72],['#d3c398',1.21],['#615e55',1],['#837e70',.91],['#979383',.67]]){
    g.strokeStyle=color;g.lineWidth=w;g.stroke(path);
  }
  g.setLineDash([.32,.23]);g.strokeStyle='#eee2bc';g.lineWidth=.045;g.stroke(path);g.setLineDash([]);
  for(const p of field.camps){
    g.fillStyle='#989587';g.fillRect(p.x-.52,p.y-.52,1.04,1.04);
  }
  for(let i=0;i<24500;i++){
    g.fillStyle=i%2?'#09140f38':'#e1edc329';g.fillRect(rand()*W,rand()*H,.02+rand()*.13,.02+rand()*.08);
  }
  g.globalCompositeOperation='overlay';
  for(const [size,alpha] of [[83,.13],[284,.215],[992,.32]]){
    g.globalAlpha=alpha;g.drawImage(noise(size,rand),0,0,W,H);
  }
  return texture(c);
}
function water(scene,field,noise,rand){
  const c=document.createElement('canvas');c.width=1440;c.height=880;
  const ctx=c.getContext('2d');
  const dry=Float32Array.from(field.terrain,t=>t===3?0:1);
  const scale=8;
  const shade=document.createElement('canvas');shade.width=W*scale;shade.height=H*scale;
  const cs=shade.getContext('2d');
  const img=cs.createImageData(shade.width,shade.height);
  for(let j=0;j<shade.height;j++)for(let i=0;i<shade.width;i++){
    const x=(i+.5)/scale,y=(j+.5)/scale;
    const q=interpolate(dry,x,y);
    const land=interpolate(field.heights,x,y);
    const foam=Math.max(0,1-Math.abs(land+.012)*12)*.72;
    const ripple=rand()*.05+Math.sin(x*.73+y*.2)*.024;
    const tone=field.site.naval?[12,81,115]:[48,107,109];
    const c=4*(i+j*shade.width);
    for(let k=0;k<3;k++)img.data[c+k]=tone[k]+[28,99,83][k]*q+foam*161+ripple*96;
    img.data[c+3]=255;
  }
  cs.putImageData(img,0,0);ctx.drawImage(shade,0,0,c.width,c.height);
  const photo=photoOf(field.site);
  if(photo){ctx.globalAlpha=.18;ctx.drawImage(photo,0,0,c.width,c.height);ctx.globalAlpha=1;}
  for(let i=0;i<16000;i++){
    ctx.fillStyle=i%2?'#c4faff21':'#07284421';
    ctx.fillRect(rand()*c.width,rand()*c.height,rand()*10,.45+rand());
  }
  const currents=new T.CanvasTexture(noise(256,rand));
  const span=field.site.naval?348:0;
  const width=span||W,height=span||H;
  const waterColor=texture(c);
  waterColor.wrapS=waterColor.wrapT=T.MirroredRepeatWrapping;
  waterColor.repeat.set(width/W,height/H);
  waterColor.offset.set((1-width/W)/2,(1-height/H)/2);
  currents.wrapS=currents.wrapT=T.RepeatWrapping;currents.repeat.set(5*width/W,17*height/H);
  const mat=new T.MeshPhongMaterial({map:waterColor,specular:0x8ac1cd,shininess:25,bumpMap:currents,bumpScale:.039});
  mat.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float a=texture2D(bumpMap,vBumpMapUv).r;
      float b=texture2D(bumpMap,vBumpMapUv*.39+vMapUv*9.).g;
      diffuseColor.rgb *= .61+.42*a+.34*b;
      diffuseColor.rgb += vec3(.3,.44,.51)*smoothstep(1.6,1.83,a+b);`);
  };
  const water=new T.Mesh(new T.PlaneGeometry(width,height).rotateX(-Math.PI*.5),mat);
  water.position.set(36,0,22);water.receiveShadow=true;scene.add(water);
  return currents;
}
function block(put,rand,x,z,h,stories,color){
  const w=.65+rand()*.29,d=.68+rand()*.25,y=stories*.36+.32;
  const stone=['#d1c8ac','#a39989','#b7afa3','#b89f80','#99a8a9'][color];
  put('box',stone,x,h+y*.5-.11,z,w,y+.23,d);
  put('box','#6b7475',x,h+y+.02,z,w+.048,.057,d+.048);
  put('box','#a2a9a3',x+.05,h+y+.092,z-.07,w*.35,.14,.37);
  for(let i=0;i<stories;i++){
    const level=h+.37+i*.36;
    for(const side of [-1,1]){
      put('box','#3e5961',x,h+.37+i*.36,z+side*d*.5,w*.82,.185,.016);
      put('box','#45616a',x+side*w*.5,level,z,.017,.185,d*.79);
      for(const k of [-.16,.16])put('box',stone,x+k,level,z+side*d*.5,.024,.225,.026);
    }
  }
}
function grove(put,x,z,y,size,rand,ice){
  put('post','#5c503d',x,y+.4*size,z,.125*size,.96*size,.119*size);
  if(ice){
    for(let i=0;i<3;i++)put('cone',i===2?'#d7e9ed':'#315e54',x,y+(.63+i*.26)*size,z,(1.05-i*.23)*size,.86*size,(1.03-i*.23)*size);
  }else{
    for(let i=0;i<5;i++){
      const a=2.4*i,r=i<4?.21:0;
      put('leaf',['#567638','#476638','#77943d','#638a4a','#89a659'][i],x+Math.cos(a)*r*size,
        y+(i===4?1.03:.75+rand()*.19)*size,z+Math.sin(a)*r*size,.71*size,.77*size,.72*size,a,rand()*.5);
    }
  }
}
export function reliefView(scene,field,rand,batch,noise,sky){
  const sea=field.site.naval;
  const mesh=new T.PlaneGeometry(W,H,W*5,H*5).rotateX(-Math.PI/2);
  const pos=mesh.attributes.position;
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i)+36,y=pos.getZ(i)+22;
    pos.setY(i,interpolate(field.heights,x,y)+(rand()-.5)*.017);
  }
  mesh.computeVertexNormals();
  const land=new T.Mesh(mesh,new T.MeshLambertMaterial({map:surface(field,rand,noise)}));
  land.position.set(36,0,22);land.receiveShadow=true;scene.add(land);
  const currents=water(scene,field,noise,rand);
  const put=batch.put.bind(batch);
  for(const p of field.camps)block(put,rand,p.x,p.y,field.ground(p.x,p.y),p.stories,p.color);
  for(const p of field.parks)grove(put,p.x,p.y,field.ground(p.x,p.y),.54+rand()*1.37,rand,field.climate==='tundra');
  const town=sea&&Math.abs(field.site.lat)<59;
  for(let i=0;i<field.terrain.length;i++){
    const tile=field.terrain[i],x=i%W+.5,y=Math.floor(i/W)+.5,h=field.ground(x,y);
    if(tile===2){
      const [r,g,b]=field.colors[i];
      if(sea&&town&&[i-1,i+1,i-W,i+W].every(j=>field.terrain[j]===2)&&Math.abs(r-b)<24&&g>85&&rand()<.28){
        block(put,rand,x,y,h,1+Math.floor(rand()*5),i%5);
      }else if(sea&&rand()<.37)grove(put,x,y,h,.61+rand()*1.3,rand,Math.abs(field.site.lat)>59);
      else if(!sea||rand()<.18)put('rock',i%2?'#7d7d6b':'#908878',x,h+.175,y,1.19,1.09+rand()*.7,1.35,rand(),rand()*.35);
    }
    if(tile===1||tile===0&&field.lanes[i]>1.3){
      for(let j=0;j<(tile?13:3);j++)put('blade',i%2?'#94a05b':'#758440',x+rand()-.5,h+.04,y+rand()-.5,.062,.065+rand()*.126,.047,rand()*4);
    }
  }
  // Extend the terrain into a low-detail skirt beyond the playable perimeter.
  const horizon=new T.Mesh(new T.PlaneGeometry(356,356).rotateX(-Math.PI/2),new T.MeshLambertMaterial({color:sea?'#175574':field.climate==='desert'?'#ae8f6b':'#606e4b'}));
  horizon.position.set(36,-.27,22);scene.add(horizon);
  for(let j=0;j<160;j++){
    const a=j*2.4,rx=Math.cos(a),ry=Math.sin(a);
    const v=interpolate(field.heights,36+rx*36,22+ry*22);
    if(v<=0)continue;
    const r=rand()*21+7;
    const h=2.5+Math.min(8,v*3)+rand()*3;
    const x=36+rx*(54+r),z=22+ry*(45+r);
    for(let k=0;k<4;k++){
      const t=a+k*2.4;
      put('rock',field.climate==='desert'?'#a59076':k%2?'#587261':'#476759',x+Math.cos(t)*5,-1.1,z+Math.sin(t)*4,
        11+rand()*7,h*(.52+rand()*.57),9+rand()*7,t,(rand()-.5)*.27);
    }
  }
  batch.finish(scene);
  return {currents,sky};
}
