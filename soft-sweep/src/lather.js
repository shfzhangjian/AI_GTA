import * as T from 'three';
import {randomSource,clamp} from './soil.js';

// One periodic patch of surfactant. Red stores the liquid meniscus, green
// stores the reflection of the key light, blue stores the foam's local depth.
let tile;
export function sudsTexture(){
  if(tile)return tile;
  const n=768,data=new Uint8Array(n*n*4),rng=randomSource(75204);
  for(let i=0;i<data.length;i+=4){
    data[i]=128;data[i+2]=80+rng()*40;data[i+3]=96+155*rng();
  }
  for(let t=0;t<7900;t++){
    const r=t<6800?1+rng()**2*5:t<7730?5+rng()*6:9+Math.pow(rng(),2)*16;
    const x=rng()*n,y=rng()*n,alpha=.68+.32*rng();
    for(let j=Math.floor(y-r);j<=y+r;j++)for(let i=Math.floor(x-r);i<=x+r;i++){
      const u=(i-x)/r,v=(j-y)/r,d=u*u+v*v;
      if(d>=1)continue;
      const k=4*((j+n)%n*n+(i+n)%n);
      const ring=clamp(1-Math.abs(d-.78)*6.1);
      const sparkle=Math.exp(-((u+.4)**2+(v+.5)**2)*37)+.38*Math.exp(-((u-.5)**2+(v-.5)**2)*66);
      data[k]=clamp(.22+.56*d+.2*ring)*255;
      data[k+1]=clamp(sparkle+ring*.18)*255;
      data[k+2]=clamp((.31+ring*.43+.21*v)*alpha)*255;
    }
  }
  tile=new T.DataTexture(data,n,n);
  tile.wrapS=tile.wrapT=T.RepeatWrapping;tile.generateMipmaps=true;
  tile.magFilter=T.LinearFilter;tile.minFilter=T.LinearMipmapLinearFilter;tile.anisotropy=4;tile.needsUpdate=true;
  return tile;
}
