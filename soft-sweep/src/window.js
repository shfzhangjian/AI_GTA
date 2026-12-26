import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {randomSource,clamp,layer} from './soil.js';

// The window is kept in workbench coordinates. A recessed plate behind the
// opening supplies a distant view. Every jamb, gasket and screen wire is nearer.
export function windowUnit(id,images){
  const mesh=id==='screen',root=new T.Group(),width=328,depth=191;
  const rng=randomSource(418),batches=new Map();
  function material(color,roughness,metalness=0){
    return new T.MeshStandardMaterial({color,roughness,metalness});
  }
  const shell=material(mesh?0x506967:0xf7f2e7,.29,mesh?.44:.06);
  const lip=material(mesh?0x8b9c92:0xe3dfd4,.36,.29);
  const gasket=material(0x26302f,.58),inner=material(0x252e2c,.54);
  const nickel=material(0xdbd4bd,.26,.77),detail=material(0x776c5b,.34,.69);
  const paint=material(0xfff1dc,.87);
  const noise=layer(512,512),buf=noise.createImageData(512,512);
  for(let i=0;i<buf.data.length;i+=4){
    let d=160+90*rng();
    buf.data[i]=buf.data[i+1]=buf.data[i+2]=d;buf.data[i+3]=255;
  }
  noise.putImageData(buf,0,0);
  const bump=new T.CanvasTexture(noise.canvas);bump.wrapS=bump.wrapT=T.RepeatWrapping;
  paint.bumpMap=bump;paint.bumpScale=1.4;shell.bumpMap=bump;shell.bumpScale=.044;
  const batch=(obj,m)=>{
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(obj.index?obj.toNonIndexed():obj);
  };
  function bar(x,z,y,w,d,h,r,m){
    const g=(r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d));
    batch(g.translate(x,y,z),m);
  }
  function trim(size,w,y,h,r,m){
    const a=width-2*size,b=depth-2*size;
    for(const sign of [-1,1]){
      bar(0,sign*(b-w)/2,y,a,w,h,r,m);
      bar(sign*(a-w)/2,0,y,w,b-2*w,h,r,m);
    }
  }
  trim(0,mesh?12:15,1,16,1.6,shell);
  trim(.75,1.25,9.08,1,.36,lip);
  trim(2.5,.41,9.02,.21,.08,inner);
  trim(mesh?8:10,2,9.45,1.35,.44,lip);
  trim(mesh?10:12,2.2,9.17,1.55,.54,gasket);
  trim(mesh?12:14,1,7.74,1.47,.35,inner);
  trim(-3.5,4.5,-3.6,6.9,.35,lip);
  trim(-9,6,-5.8,8,.55,paint);
  // A deep reveal and plaster wall mask the far plane outside the frame.
  trim(-3,11,-12.7,16,0,paint);
  trim(-1350,1349,-6,4,0,paint);
  for(const sign of [-1,1])for(const x of [-155,155]){
    const z=sign*87;
    batch(new T.CylinderGeometry(1.64,1.76,.49,20).translate(x,9.24,z),nickel);
    for(let j=0;j<2;j++)batch(new T.BoxGeometry(2.18,.14,.35).rotateY(.45+j*1.571).translate(x,9.5,z),detail);
  }
  for(const z of [-55,55]){
    bar(-158,z,10,7,22,2.8,.72,lip);
    batch(new T.CylinderGeometry(2.6,2.6,23,20).rotateX(Math.PI/2).translate(-161,11,z),nickel);
    for(const dz of [-6,6])batch(new T.CylinderGeometry(2.68,2.68,.57,20).rotateX(Math.PI/2).translate(-161,11,z+dz),detail);
  }
  bar(157,0,10,10.5,29,3.7,1.8,lip);
  for(const z of [-10,10]){
    batch(new T.CylinderGeometry(1.45,1.45,.3,20).translate(157,12,z),nickel);
    bar(157,z,12.16,1.8,.29,.06,0,detail);
  }
  batch(new T.CylinderGeometry(3.7,3.7,6,24).translate(157,14,0),nickel);
  bar(157,12,17,6.7,30,4.9,2,mesh?nickel:shell);
  bar(157,13,19.45,3.6,24,.34,.16,lip);
  const bw=width-(mesh?23:27),bd=depth-(mesh?23:27);
  const pane=new T.MeshPhysicalMaterial({
    color:mesh?0x7c857c:0xa7c4c6,transparent:true,opacity:mesh?.018:.205,
    roughness:mesh?.79:.073,metalness:0,depthWrite:false,
    clearcoat:mesh?0:1,clearcoatRoughness:.06
  });
  pane.userData.pane=mesh?'screen':'glass';
  const film=new T.Mesh(new T.PlaneGeometry(bw,bd).rotateX(-Math.PI/2),pane);
  film.position.y=mesh?7.66:7.16;film.renderOrder=1;film.userData.noCast=true;
  root.add(film);
  if(mesh){
    // Weave a single physical thread per row and column. The two directions
    // have opposite phase at every crossing, with contact on the underside.
    const metal=material(0x656962,.39,.54);
    metal.userData.micro='metal';
    const dx=1.66,dz=1.63,segments=6;
    const directions=[
      [91,Math.ceil(bd*.5/dz),dx,dz,false],
      [51,Math.ceil(bw*.5/dx),dz,dx,true]
    ];
    function woven(coarse){
      const rings=directions.reduce((sum,[a,b])=>sum+(a*2+1)*(coarse?2:b*2+1),0);
      const wires=directions.reduce((sum,[a])=>sum+a*2+1,0);
      const pos=new Float32Array(rings*segments*3);
      const normal=new Int16Array(pos.length),colour=new Uint8Array(pos.length);
      const idx=new Uint32Array((rings-wires)*segments*6);
      let cursor=0,face=0;
      const sin=[],cos=[];
      for(let t=0;t<segments;t++){
        sin.push(Math.sin(t*Math.PI*2/segments));cos.push(Math.cos(t*Math.PI*2/segments));
      }
      for(const [count,half,spacing,pitch,turn] of directions){
        for(let i=-count;i<=count;i++){
          const offset=i*spacing+(rng()-.5)*.032,r=.136+.008*rng();
          const tint=.91+.09*rng();
          for(let k=-half;k<=half;k+=coarse?half*2:1){
            const a=k*pitch,phase=coarse?(turn?.66:-.66):((k+i)&1?-1:1)*(turn?-1:1);
            const y=7.33+.146*phase,base=cursor/3;
            for(let t=0;t<segments;t++){
              const u=cos[t],q=sin[t],x=offset+u*r;
              const light=Math.min(255,Math.round(255*tint*(phase<0?.75:.98)*(.92+.11*q)));
              pos[cursor]=turn?a:x;pos[cursor+1]=y+q*r;pos[cursor+2]=turn?x:a;
              normal[cursor]=turn?0:32767*u;normal[cursor+1]=32767*q;normal[cursor+2]=turn?32767*u:0;
              colour[cursor]=colour[cursor+1]=colour[cursor+2]=light;
              cursor+=3;
              if(k>-half){
                const lo=base-segments+t,hi=base+t,b1=base+(t+1)%segments,b0=b1-segments;
                idx[face++]=lo;idx[face++]=turn?hi:b0;idx[face++]=b1;
                idx[face++]=lo;idx[face++]=b1;idx[face++]=turn?b0:hi;
              }
            }
          }
        }
      }
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.BufferAttribute(pos,3));
      g.setAttribute('normal',new T.BufferAttribute(normal,3,true));
      g.setAttribute('color',new T.BufferAttribute(colour,3,true));
      g.setIndex(new T.BufferAttribute(idx,1));metal.vertexColors=true;
      const filter=new T.Mesh(g,metal);filter.userData.noCast=true;return filter;
    }
    // At normal viewing distance the vertical displacement is below one pixel.
    // Switch to full interlacing as soon as individual threads become visible.
    const detail=new T.LOD();
    detail.addLevel(woven(false),0);
    detail.addLevel(woven(true),303,.065);
    root.add(detail);
  }
  for(const [m,shapes] of batches){
    const geo=mergeGeometries(shapes),part=new T.Mesh(geo,m);
    if(m===paint)part.userData.staticScenery=true;
    root.add(part);
  }
  const map=new T.Texture(images.garden);map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true;
  map.wrapS=map.wrapT=T.MirroredRepeatWrapping;
  // Compress the far edges of the garden into a soft sky or foliage band.
  // At grazing angles there is no hard plane border or mirrored house.
  map.repeat.set(7,7);map.offset.set(-3,-3);
  const backdrop=new T.MeshBasicMaterial({map,toneMapped:false});
  backdrop.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 gardenRay=(vMapUv-.5)*2.;
      vec2 gardenUV=.5+.5*gardenRay*inversesqrt(sqrt(vec2(1.)+pow(abs(gardenRay),vec2(4.))));
      vec3 garden=texture2D(map,gardenUV).rgb;
      vec3 horizon=mix(vec3(.185,.293,.126),vec3(.601,.803,.927),
        smoothstep(-.74,.74,gardenRay.y));
      float haze=smoothstep(.9,1.72,max(abs(gardenRay.x),abs(gardenRay.y)));
      diffuseColor.rgb*=mix(garden,horizon,haze);
    `);
  };
  const view=new T.Mesh(new T.PlaneGeometry(712*7,400*7).rotateX(-Math.PI/2),backdrop);
  view.position.y=-126;view.userData.staticScenery=true;root.add(view);
  const floorAt=(x,z)=>{
    if(Math.abs(x-157)<4&&z>-3&&z<27)return 19.6;
    if(Math.abs(x-157)<5&&Math.abs(z)<14)return 12;
    if(x<-154&&Math.abs(Math.abs(z)-55)<11)return 13;
    const dist=Math.min(width*.5-Math.abs(x),depth*.5-Math.abs(z));
    if(dist<2)return 9.5;
    if(dist<(mesh?8:10))return 9;
    if(dist<(mesh?13:15))return 10.1;
    return mesh?7.65:7.2;
  };
  return {root,width,depth,height:19.65,floorAt,window:true};
}
