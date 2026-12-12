import {grid,sources} from './tile-grid.js';
import {countries} from './data.js';
import marble from './assets/earth.webp';
import tiles from 'scene:cache';

const cache=new Map(),photos=new Map();
const canvas=(w,h)=>{
  const out=document.createElement('canvas');out.width=w;out.height=h;return out;
};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const decoded=async uri=>{
  const image=new Image();image.src=uri;
  await image.decode();return image;
};
async function getTile(kind,x,y){
  const name=kind+'-'+x+'-'+y+(kind==='photo'?'.jpg':'.png');
  if(tiles[name])return decoded(tiles[name]);
  if(location.protocol!=='file:'&&navigator.onLine){
    const response=await fetch(sources[kind](x,y),{signal:AbortSignal.timeout(7000),referrerPolicy:'no-referrer'});
    if(response.ok)return createImageBitmap(await response.blob(),{colorSpaceConversion:'none'});
  }
  throw Error('Tile unavailable');
}
async function patch(kind,tiles){
  const c=canvas(512,512),ctx=c.getContext('2d',{willReadFrequently:true});
  await Promise.all(tiles.map(async({x,y,dx,dy})=>{
    const image=await getTile(kind,x,y);
    ctx.drawImage(image,dx,dy);image.close?.();
  }));
  return {c,pixels:ctx.getImageData(0,0,512,512).data};
}
async function overview(site){
  const img=await decoded(marble),c=canvas(512,512),ctx=c.getContext('2d');
  const dx=512/(5.4/Math.max(.25,Math.cos(site.lat*Math.PI/180))),dy=512/5.4;
  const mask=canvas(512,512).getContext('2d');
  for(const offset of [-360,0,360]){
    const x=256+(offset-site.lon)*dx,y=256+site.lat*dy;
    ctx.drawImage(img,x-180*dx,y-90*dy,360*dx,180*dy);
    for(const {polygons} of countries)for(const rings of polygons){
      mask.beginPath();
      for(const ring of rings){
        for(const p of ring)mask.lineTo(x+p[0]*dx,y-p[1]*dy);
        mask.closePath();
      }
      mask.fill('evenodd');
    }
  }
  return {cx:256,cy:256,c,pixels:ctx.getImageData(0,0,512,512).data,mask:mask.getImageData(0,0,512,512).data};
}
async function sample(site){
  if(Math.abs(site.lat)>84.95)return overview(site);
  const {tiles,cx,cy}=grid(site);
  const [photo,relief]=await Promise.allSettled([patch('photo',tiles),patch('relief',tiles)]);
  if(photo.status==='rejected')return overview(site);
  return {cx,cy,...photo.value,dem:relief.value?.pixels};
}
const height=(dem,i)=>dem?dem[i]*256+dem[i+1]+dem[i+2]/256-32768:0;
function water(data,i){
  if(data.mask)return data.mask[i+3]<128;
  const p=data.pixels,r=p[i],g=p[i+1],b=p[i+2];
  const h=height(data.dem,i);
  if(data.dem&&h<-.1)return true;
  if(data.dem&&h>2.5)return false;
  return b>r*1.14&&b>g*.92||b>g*1.07&&b>r||!!data.dem&&h<.15&&g>35&&g<180&&r>g*.85;
}
function crop(data,naval){
  // Choose a nearby frame with sufficient sea or land, preserving the original orientation.
  const sampleBox=(x,y)=>{
    let n=0;
    for(let j=-84;j<88;j+=8)for(let i=-140;i<144;i+=8){
      if(water(data,((y+j)*512+x+i)*4)===naval)n++;
    }
    return n/(36*22);
  };
  const left=clamp(Math.round(data.cx),144,368),top=clamp(Math.round(data.cy),88,424);
  let best=-Infinity,x=left,y=top;
  for(let v=-128;v<=128;v+=16)for(let u=-128;u<=128;u+=16){
    const px=clamp(left+u,144,368),py=clamp(top+v,88,424);
    const fit=sampleBox(px,py);
    const score=Math.min(naval?.73:.84,fit)-Math.hypot(px-left,py-top)*.00128;
    if(score>best){best=score;x=px;y=py;}
  }
  return {x:x-144,y:y-88,shifted:Math.hypot(x-data.cx,y-data.cy)>23};
}
function pack(site,data){
  const {x,y,shifted}=crop(data,site.naval);
  const photo=canvas(288,176);photo.getContext('2d').drawImage(data.c,-x,-y);
  let bytes='';
  for(let j=0;j<44;j++)for(let k=0;k<72;k++){
    let r=0,g=0,b=0,h=0,w=0;
    const p=data.pixels;
    for(let d=0;d<16;d++){
      const i=4*((y+4*j+(d>>2))*512+x+4*k+d%4);
      r+=p[i];g+=p[i+1];b+=p[i+2];
      h+=height(data.dem,i);
      if(water(data,i))w++;
    }
    const color=((r>>7)<<10)|((g>>7)<<5)|(b>>7);
    const relief=clamp(Math.round(Math.sqrt(Math.abs(h/16))*2.6),0,255);
    bytes+=String.fromCharCode((color>>8)|(w>=7?128:0),color&255,relief);
  }
  const layout=btoa(bytes);
  photos.set(layout,photo);
  if(photos.size>12)photos.delete(photos.keys().next().value);
  return {...site,layout,shifted,source:data.mask?'marble':data.dem?'s2dem':'s2'};
}
export function photoOf(site){
  if(photos.has(site.layout))return photos.get(site.layout);
  if(!site.layout)return null;
  const bytes=atob(site.layout);
  const mini=canvas(72,44),ctx=mini.getContext('2d');
  for(let i=0;i<72*44;i++){
    const rgb=bytes.charCodeAt(3*i)*256+bytes.charCodeAt(3*i+1);
    ctx.fillStyle='rgb('+[(rgb>>10&31)*8+4,(rgb>>5&31)*8+4,(rgb&31)*8+4].join(',')+')';
    ctx.fillRect(i%72,Math.floor(i/72),1,1);
  }
  return mini;
}
export function originLabel(site){
  return ({s2dem:'Sentinel-2 · Mapzen 高程',s2:'Sentinel-2 · 估算地形',marble:'NASA · 区域概览'})[site.source]||'程序地形';
}
export async function mapSite(site){
  if(site.layout)return site;
  const key=site.lat+','+site.lon;
  if(!cache.has(key))cache.set(key,sample(site));
  if(cache.size>6)cache.delete(cache.keys().next().value);
  return pack(site,await cache.get(key));
}
