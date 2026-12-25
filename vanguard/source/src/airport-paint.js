// Airport paint belongs to the existing ground, with a single depth value and
// a single receiver for lighting and shadows. Even a 24-bit perspective depth
// buffer cannot distinguish stacked centimetre offsets in an aerial view.
import {RUNWAYS} from './airbridge.js'

const taxi=[0,537,1190],pads=[[-97,95],[309,87],[263,116],[203,132],[-200,-88]]
const runway=Math.abs(RUNWAYS[0])
export function airportPaved(x,z){
  x=Math.abs(x);z=Math.abs(z)
  return x<561&&z<197||x<1361&&Math.abs(z-runway)<25||
    x<1201&&Math.abs(z-249)<12||z<runway&&taxi.some(i=>Math.abs(x-i)<11.5)
}

// Integrate the footprint of each stripe across a pixel. A subpixel centreline
// fades to its coverage instead of blinking fully on and off when panning.
export const airportPaint=`
float stripMask(float d,float width,float pixel){
  return clamp(.5+(.5*width-abs(d))/pixel,0.,min(1.,width/pixel));
}
float paintBox(vec2 d,vec2 size,vec2 px){
  return stripMask(d.x,size.x,px.x)*stripMask(d.y,size.y,px.y);
}
float repeatLine(float d,float spacing){
  return mod(d+.5*spacing,spacing)-.5*spacing;
}
vec3 landingPad(vec3 c,vec2 p,vec2 px){
  const vec3 ivory=vec3(.87,.83,.72),yellow=vec3(.91,.50,.041);
  float h=max(paintBox(vec2(abs(p.x)-3.,p.y),vec2(1.49,10.),px),paintBox(p,vec2(6.,1.33),px));
  float ring=stripMask(length(p)-10.4,.57,max(px.x,px.y));
  vec3 tile=mix(vec3(.103,.127,.127),ivory,h);
  return mix(c,mix(tile,yellow,ring),paintBox(p,vec2(24.),px));
}
vec4 airportPaint(vec2 p){
  vec2 px=max(fwidth(p),vec2(.0001)),q=abs(p);
  if(q.x>1360.+px.x||q.y>374.+px.y)return vec4(0.);
  const vec3 ivory=vec3(.87,.83,.72),yellow=vec3(.91,.50,.041);
  float lane=${taxi.map(x=>'abs(q.x-'+x+'.)').reduce((a,b)=>'min('+a+','+b+')')};
  float taxiway=paintBox(vec2(lane,p.y),vec2(21.,700.),px);
  float apron=paintBox(p,vec2(1120.,392.),px);
  float apronRoad=paintBox(vec2(p.x,q.y-249.),vec2(2401.,23.),px);
  float z=q.y-${runway}.;
  float runway=paintBox(vec2(p.x,z),vec2(2720.,48.),px);
  float alpha=max(max(taxiway,apronRoad),max(apron,runway));
  if(alpha<=.0)return vec4(0.);
  vec3 c=vec3(.14,.145,.145);
  float guide=max(paintBox(vec2(lane,p.y),vec2(.33,675.),px),
    paintBox(vec2(p.x,q.y-249.),vec2(2380.,.35),px));
  c=mix(c,yellow,guide);
  if(apron>0.){
    vec2 slab=floor(p/28.);
    float tile=mod(abs(slab.x*173.+slab.y*37.+slab.x*slab.y*5.),5.);
    vec3 concrete=vec3(.25,.252,.234)+(tile-2.)*.0075;
    float joint=max(stripMask(repeatLine(p.x,28.),.092,px.x),stripMask(repeatLine(p.y,28.),.092,px.y));
    concrete=mix(concrete,vec3(.096,.105,.10),joint);
    float lines=max(stripMask(q.y-193.,.68,px.y),stripMask(q.y-11.,.38,px.y));
    float bay=repeatLine(p.x,84.);
    lines=max(lines,paintBox(vec2(bay,q.y-101.),vec2(.31,178.),px));
    lines=max(lines,paintBox(vec2(bay-19.,q.y-55.),vec2(38.,.31),px));
    concrete=mix(concrete,yellow,lines);
    float bars=paintBox(vec2(repeatLine(p.x+550.,14.),q.y-8.),vec2(7.,.23),px);
    concrete=mix(concrete,ivory,max(bars,stripMask(q.y-188.,.39,px.y)));
    ${pads.map(([x,z])=>'concrete=landingPad(concrete,p-vec2('+x+'.,'+z+'.),px);').join('\n    ')}
    c=mix(c,concrete,1.-taxiway*(1.-apron));
  }
  if(runway>0.){
    vec3 asphalt=vec3(.061,.07,.073);
    float rubber=paintBox(vec2(q.x-1090.,z),vec2(172.,17.),px);
    asphalt*=1.-rubber*(.17+.075*cos(z*4.)*(1.-smoothstep(.2,1.4,px.y)));
    float edge=stripMask(abs(z)-22.,.65,px.y);
    float centre=paintBox(vec2(repeatLine(p.x+1110.,42.),z),vec2(23.,.95),px)*stripMask(p.x,2244.,px.x);
    float stripes=paintBox(vec2(q.x-1305.,repeatLine(z-2.575,5.15)),vec2(39.,2.8),px)*stripMask(z,41.,px.y);
    float aim=paintBox(vec2(q.x-1070.,abs(z)-12.),vec2(52.,5.6),px);
    float bars=paintBox(vec2(repeatLine(q.x-970.,92.),abs(z)-10.),vec2(23.,2.18),px)*stripMask(q.x-786.,410.,px.x);
    float white=max(edge,max(max(centre,stripes),max(aim,bars)));
    c=mix(c,mix(asphalt,ivory,white),1.-taxiway*(1.-runway));
  }
  return vec4(c,alpha);
}`
