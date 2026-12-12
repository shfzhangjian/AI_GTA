import * as T from 'three';
import {coast} from './simulation.js';

const tau=Math.PI*2;
function waterColors(islands,rand){
  const c=document.createElement('canvas');
  c.width=2560;c.height=1792;
  const ctx=c.getContext('2d');
  ctx.scale(16,16);ctx.translate(44,34);
  ctx.fillStyle='#0b4461';ctx.fillRect(-44,-34,160,112);
  for(let j=0;j<130;j++){
    const x=rand()*98-12,y=rand()*64-10;
    const light=ctx.createRadialGradient(x,y,0,x,y,2+rand()*10);
    light.addColorStop(0,rand()>.39?'#139cad44':'#0527466e');light.addColorStop(1,'#15425900');
    ctx.fillStyle=light;ctx.fillRect(x-12,y-12,24,24);
  }
  for(const a of islands){
    ctx.save();ctx.translate(a.x,a.y);ctx.scale(a.rx,a.ry);
    const shallows=ctx.createRadialGradient(0,0,.85,0,0,2.1);
    for(const [t,color] of [[0,'#88ecd5'],[.26,'#2ac4bf'],[.55,'#068e9dc9'],[1,'#02789700']])shallows.addColorStop(t,color);
    ctx.fillStyle=shallows;ctx.fillRect(-2.1,-2.1,4.2,4.2);
    for(let i=0;i<6;i++){
      ctx.beginPath();
      for(let j=0;j<=112;j++){
        const t=j*tau/112,r=coast(a,t)+.011+i*.057+rand()*.043;
        ctx.lineTo(Math.cos(t)*r,Math.sin(t)*r);
      }
      ctx.closePath();
      ctx.lineWidth=i===0?.056:.016;ctx.strokeStyle=i===0?'#f5fff6ca':'#dafdfb4a';ctx.stroke();
    }
    ctx.restore();
  }
  for(let i=0;i<29000;i++){
    const x=rand()*103-14,y=rand()*70-13;
    ctx.fillStyle=i%3?'#c5ffff28':'#02263951';ctx.fillRect(x,y,.035+rand()*.44,.016+rand()*.054);
  }
  const texture=new T.CanvasTexture(c);
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=8;
  return texture;
}
function island(scene,a,rand){
  const points=[],colors=[],n=64;
  let prev;
  const add=(p,color)=>{points.push(...p);colors.push(...new T.Color(color).toArray());};
  for(const [rad,h,color] of [[1.14,-.37,'#caa369'],[.94,.18,'#f9e5b7'],[.78,.25,'#e3c786'],[.70,.32,'#95b35b'],[.50,.48,'#608844'],[.19,.57,'#648646'],[.0,.57,'#66894c']]){
    const loop=Array.from({length:n},(_,i)=>{
      const t=i*tau/n,r=rad*coast(a,t);
      return [a.x+a.rx*r*Math.cos(t),h+(rand()-.5)*.054,a.y+a.ry*r*Math.sin(t)];
    });
    if(prev)for(let i=0;i<n;i++){
      const j=(i+1)%n;
      for(const p of [prev[i],loop[i],loop[j],loop[j],prev[j],prev[i]])add(p,color);
    }
    prev=loop;
  }
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));geom.computeVertexNormals();
  const mesh=new T.Mesh(geom,new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide}));
  mesh.receiveShadow=true;scene.add(mesh);
}
function palm(put,x,y,s,rand){
  const turn=rand()*tau;
  put('post','#886244',x,.9*s+.29,y,.12*s,s*1.73,.13*s,turn,.13);
  const cx=x-Math.cos(turn)*.1*s,cy=y+Math.sin(turn)*.1*s;
  for(let i=0;i<10;i++){
    const t=turn+i*2.4,size=(.56+rand()*.33)*s;
    const up=i%3===0;
    put('leaf',up?'#a3c952':i%2?'#347345':'#5d9b3c',cx+Math.cos(t)*size*.59,.29+(up?1.83:1.63)*s,cy-Math.sin(t)*size*.59,size*1.6,.13*s,.48*s,t,up?.32:-.32);
  }
}
function tower(put,a){
  const {x,y:z}=a;
  put('post','#616466',x,.75,z,1.6,.61,1.6);
  for(let i=0;i<4;i++)put('post',i%2?'#e45e44':'#fff5df',x,1.25+.46*i,z,1.14-i*.073,.48,1.14-i*.073);
  put('post','#354751',x,2.97,z,1.18,.15,1.18);
  put('post','#ffdc6b',x,3.25,z,.70,.44,.7);
  put('cone','#be4032',x,3.68,z,1.08,.52,1.08);
}
export function ocean(scene,field,rand,batch,currents,sky){
  const put=batch.put.bind(batch);
  const mat=new T.MeshPhongMaterial({map:waterColors(field.islands,rand),color:'#f0fbff',
    specular:'#88c6c9',shininess:27,bumpMap:currents,bumpScale:.032});
  currents.wrapS=currents.wrapT=T.RepeatWrapping;
  currents.repeat.set(9,22);
  mat.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float wave = texture2D(bumpMap,vBumpMapUv).r;
      float chop = texture2D(bumpMap,vBumpMapUv*0.38+vMapUv*14.).g;
      diffuseColor.rgb *= .66+.39*wave+.32*chop;
      diffuseColor.rgb += vec3(.36,.48,.52)*smoothstep(1.58,1.84,wave+chop);`);
  };
  const surface=new T.Mesh(new T.PlaneGeometry(160,112).rotateX(-Math.PI/2),mat);
  surface.position.set(36,0,22);surface.receiveShadow=true;scene.add(surface);
  const sea=new T.Mesh(new T.PlaneGeometry(315,315).rotateX(-Math.PI/2),new T.MeshLambertMaterial({color:'#125072'}));
  sea.position.set(36,-.018,22);scene.add(sea);
  field.islands.forEach((a,index)=>{
    island(scene,a,rand);
    const beacon=[2,8,10,13].includes(index);
    if(beacon)tower(put,a);
    for(let j=0;j<27;j++){
      const t=rand()*tau,r=.24+rand()*.66;
      const x=a.x+Math.cos(t)*a.rx*r,y=a.y+Math.sin(t)*a.ry*r;
      if(j<9&&(!beacon||r>.45))palm(put,x,y,.47+rand()*.94,rand);
      if(j<16&&r<.78)put('leaf',j%2?'#548236':'#376942',x,.53,y,1.42,.87,1.28,rand());
      else put('rock',j%2?'#a4967e':'#817d6f',x,.29,y,.75,.36+rand()*.76,.86,rand(),rand()*.3);
    }
    if(!beacon)for(let k=0;k<6;k++)put('rock',k%2?'#7e8175':'#686b61',a.x+rand()*1.6-.8,.67,a.y+rand()*1.48-.74,1.1+rand()*1.25,1.12+rand()*2.4,1.4,rand(),rand()*.36);
  });
  for(let i=0;i<44;i++){
    const t=i*2.4,r=50+rand()*22;
    put('rock','#53746f',36+Math.cos(t)*r,-1,22+Math.sin(t)*r,6+rand()*13,4+rand()*14,8+rand()*11,rand(),rand()-.5);
  }
  batch.finish(scene);
  return {currents,sky};
}
export function makeWake(){
  const c=document.createElement('canvas');c.width=240;c.height=128;
  const ctx=c.getContext('2d');
  for(const side of [-1,1]){
    for(let j=0;j<32;j++){
      ctx.beginPath();ctx.moveTo(235,64);
      ctx.quadraticCurveTo(196,64+side*(22+Math.random()*5),5,64+side*(44+Math.random()*15));
      ctx.strokeStyle='#dcffff17';ctx.lineWidth=1+Math.random()*2;ctx.stroke();
    }
  }
  const grad=ctx.createLinearGradient(0,0,230,0);
  grad.addColorStop(0,'transparent');grad.addColorStop(.54,'#fff');grad.addColorStop(1,'#fff');
  ctx.globalCompositeOperation='destination-in';ctx.fillStyle=grad;ctx.fillRect(0,0,240,128);
  const mat=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false});
  const wake=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),mat);
  return wake;
}
