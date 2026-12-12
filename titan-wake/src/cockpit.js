import * as THREE from 'three';

// Geometry is drafted in the view of the seated pilot. Each assembly has an
// independent depth, pitch and yaw, so moving the head gives true parallax.
const W = 1920, H = 1080, F = 1280, TAU = Math.PI * 2;
const black = 0x0c1016, tyre = 0x171c25, graphite = 0x28303b, enamel = 0x394450;
const edge = 0x52616e, steel = 0x7e8c95, brass = 0xc27629, orange = 0xf29b2d;
const aqua = 0x67fbff, honey = 0xffb24c, red = 0xff4c2a;
const clamp = THREE.MathUtils.clamp;
const canvas = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c.getContext('2d');
};
function canvasMap(ctx) {
  const tex = new THREE.CanvasTexture(ctx.canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
function brushedPaint() {
  const ctx = canvas(512,512);
  let seed = 421;
  const random = () => ((seed = Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const img = ctx.createImageData(512,512);
  for (let y=0;y<512;y++) {
    const striation = (random()-.5)*13;
    for (let x=0;x<512;x++) {
      const i = (y*512+x)*4;
      img.data[i] = img.data[i+1] = img.data[i+2] = 232+(random()-.5)*40+striation;
      img.data[i+3] = 255;
    }
  }
  ctx.putImageData(img,0,0);
  for(let i=0;i<720;i++){
    const x=random()*512, y=random()*512;
    ctx.beginPath(); ctx.moveTo(x,y);
    ctx.lineTo(x+(random()-.5)*34,y+(random()-.5)*11);
    ctx.strokeStyle=random()<.45?'#0002':'#fff8'; ctx.lineWidth=.45+random()*.85; ctx.stroke();
  }
  const map=canvasMap(ctx);
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  return map;
}

const screenUV = [[0,0,320,158],[324,0,320,158],[0,162,144,144],[148,162,144,144],[298,162,370,104]];
function instruments(){
  // Single dynamic atlas shared by all five physical displays.
  const c = canvas(1344,620), map = canvasMap(c);
  const mint='#7ffbff', paper='#e2ffff', ice='#3abbc8', blue='#1b5966', amber='#ffb553', warn='#ff6246';
  function text(s,x,y,size=10,col=mint,align='left'){
    c.fillStyle=col; c.textAlign=align;
    c.font='bold '+size+'px "Consolas",monospace';
    c.fillText(s,x,y);
  }
  function rect(x,y,w,h,col){ c.fillStyle=col;c.fillRect(x,y,w,h); }
  function line(x1,y1,x2,y2,col=mint,w=1) {
    c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();
  }
  function arc(x,y,r,col,w=1,a=0,b=TAU){
    c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,r,a,b);c.stroke();
  }
  function start(i){
    const [x,y,w,h]=screenUV[i];
    c.save(); c.translate(x,y); c.beginPath(); c.rect(0,0,w,h); c.clip();
    const base=c.createLinearGradient(0,0,0,h); base.addColorStop(0,'#153f4a'); base.addColorStop(.28,'#08222d');base.addColorStop(1,'#031018');
    rect(0,0,w,h,base);
    for(let x=5;x<w;x+=16) line(x,0,x,h,'#78e0ff14',.7);
    for(let y=5;y<h;y+=16) line(0,y,w,y,'#78e0ff14',.7);
  }
  function finish(i) {
    const [,,w,h]=screenUV[i];
    const sheen=c.createLinearGradient(0,0,w*.26,h);
    sheen.addColorStop(0,'#cffaff25');sheen.addColorStop(.4,'#b9faff08');sheen.addColorStop(.401,'#c2faff00');
    rect(0,0,w,h,sheen);
    for(let y=0;y<h;y+=2)rect(0,y,w,.44,'#0005');
    c.restore();
  }
  function dial(i,value,label,unit,number,col){
    start(i); c.translate(72,72);
    const a=-Math.PI*1.25,b=Math.PI*.25;
    const v=clamp(value,0,1),theta=a+(b-a)*v;
    arc(0,0,66,blue,1); arc(0,0,48,blue,1,a,b);
    for(let n=0;n<36;n++){
      const ang=a+(b-a)*n/36, r=n%6===0?47:51;
      arc(0,0,59,v>n/36?col:blue,7,ang,ang+.102);
      line(r*Math.cos(ang),r*Math.sin(ang),54*Math.cos(ang),54*Math.sin(ang),n%6===0?paper:ice,1.2);
    }
    line(42*Math.cos(theta),42*Math.sin(theta),65*Math.cos(theta),65*Math.sin(theta),paper,3);
    text(label,0,-14,11,col,'center');text(number,0,15,28,paper,'center');text(unit,0,32,11,ice,'center');
    rect(-17,46,34,4,col); c.translate(-72,-72);finish(i);
  }
  function draw(t,s) {
    const speed = Math.round(Math.abs(s.speed)*3.6);
    const alt = Math.round(s.altitude);
    const elev = s.pitch*30;
    c.setTransform(2,0,0,2,0,0);
    start(0);
    // Artificial horizon with moving pitch ladder and bank indices.
    c.save(); c.translate(160,83);
    c.beginPath();c.arc(0,0,65,0,TAU);c.clip(); c.rotate(-s.bank*.65); c.translate(0,elev*1.8);
    rect(-125,-160,250,160,'#0c7489');rect(-125,0,250,160,'#583e2d');line(-115,0,115,0,paper,1.7);
    for(let k=-6;k<=6;k++) {
      if(!k)continue;
      let y=k*15;
      line(k%2?-12:-23,y,k%2?12:23,y,paper);
      if(!(k%2)) text(Math.abs(k*5),28,y+3,9,paper);
    }
    c.restore();arc(160,83,66,mint,1.5);
    for(let i=-6;i<=6;i++){
      const a=i*.19635;
      line(160+Math.sin(a)*66,83-Math.cos(a)*66,160+Math.sin(a)*(i%3===0?57:61),83-Math.cos(a)*(i%3===0?57:61),paper,1.45);
    }
    line(107,83,138,83,amber,3);line(182,83,213,83,amber,3);
    line(138,83,145,91,amber,3);line(175,91,182,83,amber,3);arc(160,83,3,amber,3);
    for(let k=0;k<2;k++){
      const x=k?232:10;
      const num=k?alt:speed;
      text(k?'ALT':'IAS',x+37,24,15,mint,'center');
      rect(x,57,76,41,'#06222a'); c.strokeStyle=ice;c.lineWidth=1;c.strokeRect(x,57,76,41);
      text(String(num).padStart(3,'0'),x+38,87,30,paper,'center');
      text(k?'M':'KM/H',x+38,115,12,mint,'center');
      for(let n=0;n<12;n++){
        const v=k?alt/335:speed/740;
        rect(x+4+n*6,128,4,10,n/12<v?mint:blue);
        line(k?226:94,38+n*8,k?226+(n%3?5:10):94-(n%3?5:10),38+n*8,ice,.9);
      }
    }
    finish(0);
    start(1);
    // Forward range scanner.
    const tx=90, ty=81;
    for(let r=16;r<=72;r+=16)arc(tx,ty,r,blue);
    for(let n=0;n<64;n++){
      const a=n*TAU/64, r=n%8===0?67:71;
      line(tx+Math.cos(a)*r,ty+Math.sin(a)*r,tx+Math.cos(a)*74,ty+Math.sin(a)*74,n%8?ice:paper,1);
    }
    for(let n=0;n<8;n++){
      const a=n*TAU/8;
      line(tx,ty,tx+Math.cos(a)*68,ty+Math.sin(a)*68,blue,.9);
    }
    const sweep=t*2.5;
    for(let n=0;n<44;n++) {
      const a=sweep-n*.021;
      c.globalAlpha=.58*(1-n/44);line(tx,ty,tx+Math.cos(a)*67,ty+Math.sin(a)*67,mint,1.45);
    }
    c.globalAlpha=1;
    line(tx-6,ty-1,tx,ty-10,paper,2);line(tx+6,ty-1,tx,ty-10,paper,2);
    const inCombat=s.phase==='fight';
    const alarm=s.threat>.01 || s.eye>0;
    const contact=(alarm || inCombat || s.phase==='finale') && s.range>0;
    const waypoint=s.phase==='flight' && s.range>0;
    const tone=alarm?warn:contact?amber:mint;
    if(contact || waypoint){
      const distance=clamp(s.range/7,20,61);
      const a=inCombat?Math.atan2(s.bx-s.x,s.z-s.bz)+(s.yaw||0):0;
      const x=tx+Math.sin(a)*distance,y=ty-Math.cos(a)*distance;
      rect(x-3,y-3,6,6,tone);arc(x,y,7+4*(t*1.5%1),tone,1.4);
    }
    text('FWD  /  SCAN',181,25,13,mint);
    line(180,32,304,32,ice);
    text(alarm?'WARNING':contact?'TRACK':waypoint?'ROUTE':'SWEEP',181,53,14,tone);
    text(contact || waypoint?Math.round(s.range):'----',181,86,31,paper);
    text('M',288,86,14,ice);
    for(let n=0;n<32;n++){
      const v=4+Math.abs(Math.sin(n*.52+t*4.6)*Math.cos(n*.34+t*1.3))*(contact?27:12);
      rect(182+n*3.8,128-v,2,v,n%4===0?tone:ice);
    }
    line(181,130,304,130,blue);
    text('TW-07',181,147,10,ice);text('LINK',305,147,10,mint,'right');
    finish(1);
    dial(2,s.boost,'BOOST','%',Math.round(s.boost*100),mint);
    dial(3,s.heat,'HEAT','%',Math.round(s.heat*100),s.heat>.75?warn:amber);
    start(4);
    // Active airframe diagram, damage indication and turbine power.
    for(let side of [-1,1]){
      c.save(); c.translate(185,0);c.scale(side,1);
      const damage=s.hp<=30 || s.damage>.1;
      const part=(pts,ink=mint)=>{
        c.beginPath(); c.moveTo(...pts[0]);
        for(const p of pts.slice(1))c.lineTo(...p);
        c.closePath();
        c.fillStyle=ink===warn?'#9e3923':'#197083';
        c.fill();c.strokeStyle=ink;c.lineWidth=1.35;c.stroke();
      };
      part([[0,8],[6,8],[7,15],[4,19],[0,19]]);
      line(0,14,5,14,amber,2);
      part([[0,23],[10,23],[15,19],[21,23],[17,35],[10,38],[0,34]],damage?warn:mint);
      part([[0,37],[11,41],[9,49],[0,49]]);
      part([[0,52],[14,52],[18,60],[7,59],[0,62]]);
      part([[22,18],[34,15],[41,24],[37,29],[23,27]],s.hp<100 && side<0?amber:mint);
      part([[24,31],[34,32],[33,41],[24,43]]);
      part([[25,46],[36,42],[37,51],[31,61],[25,60]]);
      part([[25,63],[33,64],[31,70],[24,69]]);
      part([[5,62],[16,63],[17,72],[8,71]]);
      part([[8,75],[20,74],[18,90],[10,90]]);
      part([[10,92],[19,92],[24,97],[8,97]]);
      line(41,26,51,16,ice);line(51,16,62,16,ice);line(26,80,42,91,ice);line(42,91,62,91,ice);
      c.restore();
    }
    function info(x,label,value,col){
      text(label,x,23,13,col);text(Math.round(value*100),x,57,34,paper);
      text('%',x+78,55,15,col);
      for(let n=0;n<14;n++)rect(x+n*7.2,67,5,14,n/14<value?col:blue);
      line(x,87,x+102,87,blue);
    }
    info(13,'HULL',s.hp/100,s.hp<=30?warn:mint);
    info(257,'CORE',s.power,s.power<.8?amber:mint);
    finish(4);
    map.needsUpdate=true;
  }
  return {draw,map};
}

function bevelRect(x,y,w,h,b){
  b=Math.min(b,w*.48,h*.48);
  if(!b)return [[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
  return [[x+b,y],[x+w-b,y],[x+w,y+b],[x+w,y+h-b],[x+w-b,y+h],[x+b,y+h],[x,y+h-b],[x,y+b]];
}
function offset(poly,a){
  return poly.map(([x,y],i) => {
    const [ax,ay]=poly[(i+poly.length-1)%poly.length], [bx,by]=poly[(i+1)%poly.length];
    const n=Math.hypot(x-ax,y-ay),m=Math.hypot(bx-x,by-y);
    const u=(x-ax)/n,v=(y-ay)/n,p=(bx-x)/m,q=(by-y)/m;
    const k=a/Math.max(.35,1+u*p+v*q);
    return [x-(v+q)*k,y+(u+p)*k];
  });
}
function disk(x,y,r,n=16,rad=0) {
  return Array.from({length:n},(_,i)=>[x+Math.cos(i*TAU/n+rad)*r,y+Math.sin(i*TAU/n+rad)*r]);
}
function strip(a,b,w) {
  const [x,y]=a,[x2,y2]=b;
  const r=w*.5/Math.hypot(x2-x,y2-y),sx=r*(y2-y),sy=r*(x2-x);
  return [[x+sx,y-sy],[x2+sx,y2-sy],[x2-sx,y2+sy],[x-sx,y+sy]];
}

export function createCockpit(){
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(360/Math.PI*Math.atan(H*.5/F),W/H,50,3500);
  const lcd = instruments(), labels = canvas(1024,512);
  const bindings=[];
  const solid = (m) => {
    const g={p:[],uv:[],rgb:[],m};
    m.side=THREE.DoubleSide; m.vertexColors=true;
    bindings.push(g); return g;
  };
  const metal = solid(new THREE.MeshStandardMaterial({map:brushedPaint(), metalness:.26,roughness:.53}));
  const lamps = solid(new THREE.MeshBasicMaterial());
  const screen = solid(new THREE.MeshBasicMaterial({map:lcd.map}));
  const stencil = solid(new THREE.MeshBasicMaterial({map:canvasMap(labels),transparent:true,depthWrite:false}));
  const alert = solid(new THREE.MeshBasicMaterial());
  const glare = solid(new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,opacity:.058,blending:THREE.AdditiveBlending}));
  const reflection = solid(new THREE.MeshBasicMaterial({map:lcd.map,transparent:true,depthWrite:false,opacity:.08,blending:THREE.AdditiveBlending}));
  const colors=new Map();
  function tint(c){
    if(!colors.has(c))colors.set(c,new THREE.Color(c));
    return colors.get(c);
  }
  let side=1,X=0,Y=0,Z=1300,U=1,V=0,R=0,S=1,Zx=0,Zy=0;
  // Optical depth is interpolated reciprocally to keep the instruments planar.
  function frame(x=0,y=0,z=1300,u=1,v=0,r=0,s=1,zx=0,zy=0){
    X=x;Y=y;Z=z;U=u;V=v;R=r;S=s;Zx=zx;Zy=zy;
  }
  function project([x,y],h=0){
    const d=(Z-h)/(1+Zx*x+Zy*y);
    return [side*(X+U*x+R*y-W*.5)*d/F, (H*.5-Y-V*x-S*y)*d/F,-d];
  }
  function face(b,poly,h,c,uv=null){
    const col=tint(c);
    const pp=poly.map((p,i)=>project(p,Array.isArray(h)?h[i]:h));
    for(let i=2;i<poly.length;i++){
      for(let n of [0,i-1,i]){
        const p=pp[n];
        b.p.push(...p);
        b.rgb.push(col.r,col.g,col.b);
        if(uv)b.uv.push(...uv[n]);else b.uv.push((p[0]+p[2]*.58)/225,(p[1]+p[2]*.39)/225);
      }
    }
  }
  function rim(p,q,z1,z2,c) {
    for(let n=0;n<p.length;n++){
      const k=(n+1)%p.length;
      face(metal,[p[n],p[k],q[k],q[n]],[z1,z1,z2,z2],c);
    }
  }
  function plate(p,h,color=graphite,bevel=3,lip=edge){
    if(bevel>0){
      const q=offset(p,bevel);
      rim(p,q,h-bevel*1.3,h,lip);
      p=q;
    }
    face(metal,p,h,color);
  }
  function box(x,y,w,h,z,c,b=3,bev=1.5,lip=edge){
    plate(bevelRect(x,y,w,h,b),z,c,bev,lip);
  }
  function bar(x,y,x2,y2,w,z,c,bev=0,lip=edge) {
    plate(strip([x,y],[x2,y2],w),z,c,bev,lip);
  }
  function light(p,z,c,b=lamps){
    face(b,p,z,c);
  }
  function lit(x,y,w,h,z,c=aqua,b=lamps) {
    const p=bevelRect(x,y,w,h,0);
    light(p,z,c,b);
    if(h>=2) light(bevelRect(x-h*.85,y-h*.78,w+h*1.7,h*2.56,.6*h),z+.08,c,glare);
  }
  function lamp(x,y,w,h,z,col,b=lamps){
    box(x-3,y-3,w+6,h+6,z,black,1.3,1.2,edge);lit(x,y,w,h,z+1,col,b);
  }
  function bolt(x,y,r,z){
    const n=Math.floor(x+y)%60/10;
    plate(disk(x,y,r*1.18,12),z,black,.65,edge);
    plate(disk(x,y,r*.84,10),z+1.9,steel,r*.25,enamel);
    face(metal,disk(x,y,r*.4,6,n),z+2.1,black);
  }
  function segment(x,y,r,z,c) {
    plate(disk(x,y,r,28),z,c,2,edge);
    for(let i=0;i<12;i++){
      const a=i*TAU/12;
      bar(x+.7*r*Math.sin(a),y+.7*r*Math.cos(a),x+.95*r*Math.sin(a),y+.95*r*Math.cos(a),2,z+.5,black);
    }
    plate(disk(x,y,r*.68,16),z+4,enamel,1.2,steel);
    bar(x,y,x-r*.48,y-r*.44,2,z+4.4,orange);
  }
  function tex(b,p,z,[u,v,w,h],color=0xffffff){
    const {width,height}=b.m.map.image;
    const l=(u+(side<0?w:0))/width, r=(u+(side<0?0:w))/width;
    const t=1-v/height, bot=1-(v+h)/height;
    face(b,p,z,color,[[l,t],[r,t],[r,bot],[l,bot]]);
  }
  function display(i,x,y,w,h,z){
    const atlas=screenUV[i].map(v=>v*2);
    if(i!==2 && i!==3) return tex(screen,bevelRect(x,y,w,h,0),z,atlas);
    const circle=disk(x+w*.5,y+h*.5,w*.464,40);
    const uv=circle.map(([u,v])=>[
      (atlas[0]+2*(side>0?u-x:x+w-u))/lcd.map.image.width,
      1-(atlas[1]+2*(v-y))/lcd.map.image.height
    ]);
    face(screen,circle,z,0xffffff,uv);
  }
  let lineX=0,lineY=0;
  const stamps=new Map();
  function label(x,y,w,h,z,str,color=0xb6c4c6){
    if(!stamps.has(str)){
      labels.font='bold 36px "Consolas",monospace';
      const width=Math.ceil(labels.measureText(str).width)+4;
      if(lineX+width>=1024) {lineY+=44;lineX=0;}
      labels.fillStyle='white';
      labels.fillText(str,lineX+2,lineY+34);
      stamps.set(str,[lineX,lineY,width,42]);lineX+=width+2;
    }
    tex(stencil,bevelRect(x,y,w,h,0),z,stamps.get(str),color);
  }
  function tube(points,r,z,c) {
    const path = new THREE.CatmullRomCurve3(points.map(([x,y,d])=>new THREE.Vector3(...project([x,y],z+(d||0)))));
    const g=new THREE.TubeGeometry(path,points.length*5,r*Z/F,8,false);
    const p=g.attributes.position, col=tint(c);
    for (let i=0;i<g.index.count;i++) {
      const n=g.index.getX(i),x=p.getX(n),y=p.getY(n),d=p.getZ(n);
      metal.p.push(x,y,d);metal.rgb.push(col.r,col.g,col.b);
      metal.uv.push((x+d*.58)/225,(y+d*.39)/225);
    }
    g.dispose();
  }
  function chips(a,b,z,n=18){
    const seed=(n*23+a[0]+a[1])/41;
    for(let i=0;i<n;i++){
      const t=Math.abs(Math.sin(i*45.23+seed));
      if(t>.98)continue;
      const u=Math.min(1,t+.004+.017*Math.abs(Math.cos(i*37)));
      const p=a[0]+(b[0]-a[0])*t, q=a[1]+(b[1]-a[1])*t;
      bar(p,q,a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,.65,z,i%4?steel:black);
    }
  }
  function windscreen() {
    // A faint secondary image on the inner glass. UVs run from bottom to
    // top so the coaming, scanner and attitude indicator reflect together.
    frame(0,0,1660);
    const [x,y,w,h]=screenUV[side>0?0:1];
    tex(reflection,[[247,656],[496,720],[520,820],[266,754]],0,[x*2,(y+h)*2,w*2,-h*2]);
    const [u,v,a,b]=screenUV[side>0?2:3];
    tex(reflection,[[584,757],[684,782],[691,862],[597,845]],0,[u*2,(v+b)*2,a*2,-b*2]);
    // Corners of the laminate catch the light from inside the cabin.
    for(let k=0;k<3;k++){
      light(strip([72+k*4,275],[116+k*4,630],k===0?2:1),1,0x89cedf,glare);
      light(strip([109+k*3,625],[202+k*3,722],k===0?2:1),1,0x89cedf,glare);
      light(strip([83+k*5,243],[224+k*5,82],k===0?2:1),1,0xffdea9,glare);
    }
    frame(83,302,1640,.98,-.124,.145,.95);
    for(let i=0;i<9;i++){
      const y=22+i*19,col=i>=3?0x8cdbe6:0xf69d45;
      light(bevelRect(0,y,23,5,1),1,col,glare);
      light(bevelRect(1,y+2,23,4,1),1,col,glare);
    }
    frame(207,734,1620,.97,.25,.10,.98);
    for(let i=0;i<6;i++)
      light(bevelRect(161+i*17,-3,12,4,1),1,i<5?aqua:honey,glare);
  }
  function canopy(){
    frame(0,0,1540);
    // Inner pressure seal, retaining strip and separate outer structural beam.
    const seal=[[-10,348],[74,219],[219,60],[355,17],[654,-44],[980,-48]];
    const arch=[[-106,338],[26,148],[170,5],[340,-82]];
    for(const [coords,w] of [[seal,17],[arch,82]]) {
      for(let n=1;n<coords.length;n++){
        const a=coords[n-1],b=coords[n];
        bar(...a,...b,w,0,tyre,4,black);
        if(coords===seal){
          bar(...a,...b,3,4,steel);
          chips(a,b,6);
        }
      }
    }
    frame(0,0,1430,1,0,0,1,-.00016,.0002);
    plate([[-120,-160],[740,-140],[322,12],[205,52],[44,226],[-120,373]],4,tyre,9,graphite);
    plate([[-125,-70],[366,-102],[198,30],[18,203],[-133,231]],42,graphite,12,enamel);
    bar(49,203,228,6,14,50,black,2,edge);
    bar(68,181,176,63,4,51,brass);
    bar(183,55,203,33,4,51,brass);
    tube([[-60,280],[43,175],[126,85],[204,8],[396,-68]],7,64,black);
    tube([[-55,287],[50,180],[133,90],[211,14],[405,-62]],3,65,edge);
    // Heavy roof hinge plate.
    frame(196,49,1150,.961,-.278,.26,.971,-.00036,0);
    box(-38,-72,258,68,0,black,13,5,graphite);
    box(-21,-64,213,55,8,enamel,10,3,edge);
    box(12,-52,106,32,16,black,5,2,tyre);
    for(let i=0;i<9;i++)bar(20+i*11,-48,15+i*11,-25,6,20,graphite,1,edge);
    bolt(0,-35,7,23); bolt(173,-35,7,23);
    box(126,-57,22,53,26,graphite,3,1.5,edge);
    lit(131,-48,13,3,27,honey);
    lit(131,-38,13,3,27,honey);
    lit(131,-28,13,3,27,honey);
    frame(38,216,1160,.67,-.742,.742,.67,.00038,0);
    box(-18,-152,261,142,8,tyre,16,4,enamel);
    box(14,-132,199,96,22,graphite,12,6,edge);
    box(40,-99,131,51,33,tyre,5,2.3,black);
    lamp(52,-87,105,8,38,aqua);
    label(57,-73,97,16,39,side>0?'CNP / LOCK':'SYS / CTRL');
    bolt(27,-66,7,35);bolt(195,-66,7,35);
    box(50,-35,106,19,28,black,5,1,graphite);
    for(let i=0;i<8;i++)box(56+12*i,-33,5,15,33,enamel,1,1,edge);
    box(179,-32,45,33,40,graphite,5,2,steel);
    bolt(200,-17,6,45);
    chips([12,-42],[182,-42],43);
    // Split side window and insulated hydraulic lines.
    frame(0,0,1340,1,0,0,1,-.00014,.00022);
    plate([[-163,215],[48,186],[18,310],[-48,592],[-145,610]],18,black,6,edge);
    plate([[-97,258],[57,615],[179,775],[69,859],[-131,746]],34,tyre,5,enamel);
    bar(26,243,77,603,23,44,tyre,4,edge);
    bar(79,600,187,756,23,44,tyre,4,edge);
    bar(31,255,83,621,3,47,steel);
    plate([[4,263],[31,265],[84,597],[58,629]],52,graphite,3,tyre);
    tube([[9,168],[14,304],[24,416],[50,594],[92,666],[188,788]],14,75,black);
    tube([[21,250],[30,330],[41,420],[65,587],[104,666],[193,751]],5.2,82,edge);
    tube([[-15,415],[4,565],[51,656],[145,775]],9.5,98,tyre);
    tube([[-19,489],[-5,570],[42,655],[141,775]],4.5,97,brass);
    frame(32,235,1160,.99,-.127,.139,.99,-.00026,.00022);
    box(-132,-69,148,162,10,black,22,5,enamel);
    box(-74,-52,94,126,23,graphite,16,4,edge);
    box(-69,-36,66,93,28,tyre,11,3,black);
    segment(-23,11,19,37,steel);
    bolt(7,-31,6,31);bolt(7,54,6,31);
    box(-66,98,65,198,22,black,10,3,enamel);
    box(-61,106,50,177,31,graphite,6,3,edge);
    for(let i=0;i<9;i++){
      box(-56,116+i*17,39,10,36,black,1,1,enamel);
      lit(-37,119+i*17,15,3,37,i<3?honey:aqua);
    }
    for(let y of [88,293,328]){
      box(-45,y,59,18,64,graphite,2,2,steel);
      bolt(2,y+9,4,68);
    }
    // Lower canopy spline and the raised lip of the dashboard.
    frame(0,0,1290,1,0,0,1,-.00026,0);
    const ledge=[[51,603],[137,713],[253,770],[630,868],[903,923],[976,925]];
    for(let n=1;n<ledge.length;n++){
      const a=ledge[n-1],b=ledge[n];
      bar(...a,...b,23,38,black,4,graphite);
      bar(...a,...b,3,45,edge);
    }
    plate([[-85,526],[130,705],[253,777],[420,1120],[-84,1150]],57,tyre,9,edge);
    plate([[119,719],[269,778],[676,885],[914,923],[1012,926],[1012,1133],[132,1172]],57,graphite,8,edge);
    bar(184,740,609,857,7,66,graphite,1.4,edge);
    bar(603,855,843,907,8,66,graphite,1.4,edge);
    for(let i=0;i<5;i++) bolt(262+77*i,762+21*i,3.7,70);
    chips([196,745],[607,858],71);
    bar(276,789,648,889,13,65,tyre,2,enamel);
    for(let i=0;i<31;i++)bar(287+i*11,788+i*2.95,283+i*11,799+i*2.95,4,70,enamel,1,edge);
    bar(643,897,832,938,19,74,black,2,enamel);
    for(let i=0;i<8;i++)bar(659+i*18,900+i*3.9,672+i*18,903+i*3.9,3,76,steel);
    tube([[61,654],[182,742],[353,813],[624,899],[726,918],[872,965]],12,102,black);
    tube([[61,665],[177,747],[351,823],[612,908],[729,930],[886,964]],5,118,edge);
    frame(86,623,980,.77,-.638,.638,.77,0,.0003);
    box(-165,-59,164,231,13,tyre,28,7,edge);
    box(-113,-47,105,202,30,enamel,14,5,graphite);
    box(-91,-26,74,98,34,black,6,3,edge);
    for(let i=0;i<5;i++){
      box(-81,-18+i*17,55,11,40,tyre,2,1,edge);
      lit(-77,-15+i*17,43,4,42,i===0?honey:0xa8d7d2);
    }
    box(-104,83,86,33,41,orange,3,2,brass);
    for(let i=0;i<4;i++)bar(-89+i*17,86,-99+i*17,113,8,43,tyre);
    bolt(-34,132,7,45);bolt(-91,132,7,45);
    box(-31,159,42,35,38,tyre,6,2,steel);
    bolt(-11,176,8,43);
  }
  function consoleWing() {
    // Exposed drive joint, hinge and safety cover on either side of the seat.
    frame(-43,703,890,.924,.38,.17,.96,-.00039,.00066);
    box(-129,-40,315,440,0,black,17,6,graphite);
    box(-44,-25,197,227,16,enamel,16,5,edge);
    box(-24,-2,155,143,23,tyre,9,4,black);
    label(4,12,75,14,25,side>0?'AUX BUS':'HYD BUS',0xd6d9d2);
    for(let i=0;i<4;i++){
      lamp(-7,38+23*i,52,9,29,i===0?honey:aqua);
      box(60,32+23*i,51,18,33,enamel,3,1.4,edge);
      lit(66,37+23*i,7,7,36,i===3?red:honey,i===3?alert:lamps);
      label(79,35+i*23,25,12,36,['L01','L02','PWR','ERR'][i]);
    }
    bolt(128,163,8,32);
    box(-21,148,118,28,36,black,3,1,graphite);
    for(let k=0;k<7;k++)bar(0+k*14,151,-10+k*14,173,6,38,brass);
    box(-49,196,174,222,22,graphite,16,5,edge);
    segment(54,244,32,47,tyre);
    segment(54,320,32,47,tyre);
    tube([[-14,165],[18,196],[29,246],[30,346],[-42,391]],14,106,black);
    tube([[-16,147],[31,184],[53,251],[59,349],[-20,399]],11,111,brass);
    for(let i of [214,334])box(6,i,79,26,152,tyre,4,3,steel);
    // Instrument coaming. The top surface catches light from the canopy.
    frame(130,777,987,.984,.205,.186,.91,-.00025,.00048);
    box(-19,-8,464,384,0,tyre,35,8,black);
    box(-7,2,439,370,15,enamel,22,5,edge);
    box(58,7,282,17,18,black,4,2,graphite);
    for(let j=0;j<25;j++)bar(67+j*11,10,61+j*11,20,5,19,graphite,.8,edge);
    box(14,28,391,264,27,graphite,14,3,tyre);
    box(31,35,353,236,40,black,11,5,edge);
    box(43,47,330,180,47,tyre,7,3,enamel);
    box(52,54,312,166,53,black,4,2,0x47737a);
    display(side>0?0:1,56,58,304,158,54);
    label(76,26,92,15,56,side>0?'NAV / 01':'SNR / 02');
    for(let i=0;i<5;i++)lit(258+i*16,30,11,5,57,i===4?honey:aqua);
    for(let x of [14,398]){
      bolt(x+2,23,7,58);bolt(x+2,244,7,58);
      for(let i=0;i<6;i++){
        box(x-9,50+i*31,23,26,55,black,3,1,graphite);
        box(x-6,53+i*31,17,19,61,enamel,2,2,edge);
        lit(x-2,62+i*31,9,2,63,i%4===0?honey:0xaccfd3);
      }
    }
    for(let i=0;i<9;i++){
      const x=52+35*i;
      box(x,232,30,21,59,graphite,3,2,edge);
      label(x+4,236,21,12,61,['A','B','C','D','CAL','UP','DN','SEL','OK'][i]);
      lit(x+3,258,24,2.5,63,i===4?honey:aqua);
    }
    chips([30,26],[389,26],58);
    // Raised machined gauge pod between MFD and diagnostics.
    frame(561,882,923,1,.134,.11,.956,-.00014,.00049);
    box(-9,-5,189,260,4,black,15,4,enamel);
    box(1,1,174,252,16,graphite,13,4,edge);
    box(13,7,151,36,22,tyre,3,1,black);
    for(let i=0;i<3;i++)lamp(22+i*48,17,34,10,27,i!==2?aqua:honey);
    const x=89,y=123;
    plate(disk(x,y,86,40),29,black,4,enamel);
    plate(disk(x,y,80,40),39,edge,3,steel);
    for(let i=0;i<40;i++){
      const a=i*TAU/40, sn=Math.sin(a),cs=Math.cos(a);
      bar(x+sn*72,y+cs*72,x+sn*78,y+cs*78,4,41,tyre);
    }
    plate(disk(x,y,75,40),50,black,3,tyre);
    display(side>0?2:3,x-72,y-72,144,144,55);
    rim(disk(x,y,74,40),disk(x,y,68,40),61,63,graphite);
    rim(disk(x,y,68,40),disk(x,y,65,40),63,56,black);
    bolt(13,53,6,48);bolt(162,53,6,48);
  }
  for(side of [1,-1]){windscreen();canopy();consoleWing();}
  side=1;
  frame(960,928,930,1,0,0,.95,0,.00054);
  box(-231,-4,462,280,14,black,28,7,enamel);
  box(-218,3,436,260,30,graphite,21,6,edge);
  box(-190,7,380,22,40,black,6,1.7,tyre);
  label(-48,9,96,17,45,'TW - 07',0xe2eddd);
  for(let k of [-1,1]){
    bolt(205*k,34,6,43);
    bolt(205*k,122,6,43);
    for(let n=0;n<6;n++)lit(k*(64+n*20)-7,15,14,6,47,n===5?honey:aqua);
    chips([k*28,3],[k*178,3],42,9);
  }
  box(-198,31,396,123,46,tyre,11,3,black);
  box(-189,36,378,112,51,black,4,2,enamel);
  display(4,-185,40,370,104,53);
  for(let n=0;n<12;n++){
    box(-185+n*31,155,27,24,52,tyre,3,1,enamel);
    lit(-180+n*31,160,17,4,55,n%4===0?red:honey);
  }
  // Match a low, warm key outside the left windscreen. Dashboard spill
  // illuminates bevels underneath the dark upper parts of the canopy.
  scene.add(new THREE.HemisphereLight(0xd5eaff,0x497286,1.68));
  const sun=new THREE.DirectionalLight(0xffb36d,3.25);
  sun.position.set(-.89,.85,-.36);scene.add(sun);
  const fill=new THREE.DirectionalLight(0x8cc5ff,1.05);
  fill.position.set(.727,.38,.55);scene.add(fill);
  const spill=new THREE.PointLight(0x47dfff,72000,860,2);
  spill.position.set(0,-180,-600);scene.add(spill);
  const warning=new THREE.PointLight(0xff420a,0,1300,2);
  warning.position.set(335,-87,-483);scene.add(warning);
  for(const a of bindings){
    const g = new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(a.p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(a.uv,2));
    g.setAttribute('color',new THREE.Float32BufferAttribute(a.rgb,3));
    if(a===metal)g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,a.m);
    if(a===glare || a===reflection)mesh.renderOrder=2;
    scene.add(mesh);
  }
  lcd.draw(0,{altitude:38,speed:0,hp:100,pitch:0,boost:1,power:.35,heat:0,bank:0});
  let last=-1;
  function update(t,s){
    const {bank=0,pitch=0,shake=0,power=1,recoil=0,threat=0}=s;
    const energy=.32+power*.68;
    const pulse=Math.max(threat,s.eye||0)*(.5+.5*Math.sin(t*11));
    const vibe=shake*3+.25*power;
    if(t<last || t-last>=1/27){
      lcd.draw(t,s);last=t;
    }
    spill.intensity=65000*energy;
    warning.intensity=135000*pulse+180000*recoil;
    alert.m.color.setScalar(.08+1.3*pulse);
    lamps.m.color.setScalar(energy*1.24);
    screen.m.color.setScalar(energy*1.16);
    glare.m.opacity=.05*energy;
    reflection.m.opacity=.091*energy;
    camera.position.set(6*bank+.95*Math.sin(t*.92)+vibe*Math.sin(43*t),
      4*pitch+1.4*Math.sin(t*1.36)+vibe*Math.cos(36*t)-3*recoil,4*recoil);
    camera.rotation.z=bank*.008+.0013*shake*Math.sin(t*29);
  }
  return {scene,camera,update};
}
