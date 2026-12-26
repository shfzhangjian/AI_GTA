import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {clamp,layer,randomSource} from './soil.js';

function texture(image){
  const t=new T.Texture(image);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.needsUpdate=true;return t;
}
export function wallPanel(id,images){
  const width=336,depth=184,root=new T.Group(),brick=id==='brick',stone=id==='stone',stucco=id==='stucco';
  const material=(color,roughness=.61,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
  const trim=material(0xfff8eb,.31),satin=material(0xb8a580,.32,.78);
  function frame(x,y,z,w,h,d,r,m){
    const item=new T.Mesh(r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m);
    item.position.set(x,y,z);item.userData.staticScenery=true;root.add(item);return item;
  }
  const plaster=material(0xdbd4c4,.95);plaster.map=texture(images.plasterBack||images.stucco);
  frame(0,-3,0,1900,5,1360,0,plaster);
  for(const sign of [-1,1]){
    frame(sign*(width*.5+8),3.7,0,16,8,depth+40,1.3,trim);
    frame(sign*(width*.5+2),7,0,2,2,depth+3,.35,satin);
    frame(0,3,sign*(depth*.5+6),width+4,8,12,.75,trim);
    frame(0,8,sign*(depth*.5+3),width+5,1.2,2,.48,satin);
  }
  const baseMat=material(brick?0xa49982:0xc3bfb4,.92);
  const backing=new T.Mesh(new T.BoxGeometry(width,4.8,depth),baseMat);backing.position.y=2.3;root.add(backing);
  let floorAt;
  if(id==='subway'){
    const grout=material(0xe7e0d3,.81);
    const mortar=new T.Mesh(new T.BoxGeometry(width,.85,depth),grout);
    mortar.position.y=5;root.add(mortar);
    const glaze=material(0xffffff,.21,.04);
    glaze.bumpMap=texture(images.stucco);glaze.bumpScale=.078;
    const tileW=width/6,tileD=depth/8,geos=[],rng=randomSource(268);
    for(let j=0;j<8;j++){
      const offset=(j%2)*tileW*.5;
      for(let k=0;k<6+(j%2);k++){
        const a=Math.max(-width*.5,-width*.5+tileW*k-offset),b=Math.min(width*.5,-width*.5+tileW*(k+1)-offset);
        const geo=new RoundedBoxGeometry(b-a-1.05,3.95,tileD-1.05,3,1.48);
        geo.translate((a+b)/2,6.54,-depth/2+tileD*(j+.5));
        const pos=geo.attributes.position,cols=[];
        const c=new T.Color([0x80b6b4,0x9ccbc3,0x6ba39e,0xa4c9c3,0x8ebdb9,0xb2d6cb,0x78b0ad][Math.floor(rng()*7)]);
        for(let l=0;l<pos.count;l++){
          const x=pos.getX(l),z=pos.getZ(l),y=pos.getY(l);
          const d=.1*Math.sin(z*.39+x*.14)+.04*Math.sin(x*.44-z*.18);
          pos.setY(l,y+d);cols.push(c.r,c.g,c.b);
        }
        geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geos.push(geo);
      }
    }
    glaze.vertexColors=true;root.add(new T.Mesh(mergeGeometries(geos),glaze));
    floorAt=(x,z)=>{
      const v=z+depth/2,y=Math.floor(v/tileD),u=x+width/2+(y%2)*tileW*.5;
      const a=Math.min(u%tileW,tileW-u%tileW,v%tileD,tileD-v%tileD);
      return a<.52?5.42:8.52-1.36*(1-clamp((a-.52)/1.47))**2+.1*Math.sin(z*.39+x*.14)+.04*Math.sin(x*.44-z*.18);
    };
  }else{
    const nx=brick?412:183,ny=brick?224:100,im=images[id],ctx=layer(nx+1,ny+1);
    ctx.drawImage(im,0,0,nx+1,ny+1);
    const data=ctx.getImageData(0,0,nx+1,ny+1).data;
    const geo=new T.PlaneGeometry(width,depth,nx,ny).rotateX(-Math.PI/2),a=geo.attributes.position;
    const weights=new Float32Array(a.count);
    const table=texture(im);const paint=material(0xffffff,brick?.94:stone?.215:.88,stone?.075:0);
    paint.map=table;paint.bumpMap=table;paint.bumpScale=brick?.46:stone?.038:.54;
    for(let k=0;k<a.count;k++){
      const luma=(data[4*k]+data[4*k+1]*2+data[4*k+2])/1020;
      // The red-channel excess separates fired clay from recessed neutral mortar.
      const clay=clamp((data[k*4]-data[k*4+2]-20)/54);
      const value=brick?5.1+clay*2.15+(luma-.43)*.7:stone?6.5+(luma-.5)*.091:6.3+(luma-.5)*2.2;
      weights[k]=value;a.setY(k,value);
    }
    geo.computeVertexNormals();root.add(new T.Mesh(geo,paint));
    floorAt=(x,z)=>{
      const u=clamp((x/width+.5)*nx,0,nx-.0001),v=clamp((z/depth+.5)*ny,0,ny-.0001);
      const i=u|0,j=v|0,f=u-i,g=v-j,k=j*(nx+1)+i;
      return (1-g)*((1-f)*weights[k]+f*weights[k+1])+g*((1-f)*weights[k+nx+1]+f*weights[k+nx+2]);
    };
  }
  return {width,depth,height:8.8,root,wall:true,floorAt};
}
