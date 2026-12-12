import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// All surfaces use metres. The deck is drawn from above, bow at the top.
const tau=Math.PI*2, V=T.Vector3, grey=0x677685, light=0x8995a0,
  dark=0x354352, recess=0x172330, rail=0xa1a8ad, glass=0x223745;
function rng(seed=1) {
  return () => ((seed=(Math.imul(seed,1664525)+1013904223)>>>0) / 4294967296);
}
function paint(w,h){
  const can=document.createElement('canvas');
  can.width=w; can.height=h; return can.getContext('2d');
}
function tex(c,repeat=false){
  const t=new T.CanvasTexture(c.canvas);
  t.colorSpace=T.SRGBColorSpace; t.anisotropy=8;
  if(repeat) t.wrapS=t.wrapT=T.RepeatWrapping;
  return t;
}
function mark(c,color,x,y,w,h){
  c.fillStyle=color; c.fillRect(x,y,w,h);
}
function grit(c,amp,seed=24){
  const r=rng(seed), w=c.canvas.width,h=c.canvas.height, image=c.getImageData(0,0,w,h),d=image.data;
  for(let j=0;j<d.length;j+=4) {
    const f=(r()+r()-1)*amp;
    d[j]+=f; d[j+1]+=f; d[j+2]+=f;
  }
  c.putImageData(image,0,0);
}
function planks(){
  const c=paint(2048,2048),r=rng(43);
  mark(c,'#363633',0,0,2048,2048);
  // Staggered hand-stained timber lengths, caulk, nail heads, iron battens.
  for(let y=0;y<2048;y+=16){
    let x=-Math.floor(r()*400);
    const tone=(r()-.5)*23;
    while(x<2048) {
      let w=320+Math.floor(r()*210);
      let v=Math.round(tone+122+18*r()), f=r()*16;
      mark(c,'rgb('+v+','+(v-10+f*.36)+','+(v-26+f)+')',x,y,w-1,15);
      for(let i=0;i<64;i++){
        mark(c,i%2?'#1c161115':'#e5f3ff10',x+r()*(w-56),y+15*r(),5+r()*53,r()*.9+.4);
      }
      mark(c,'#121d2650',x,y+14,w,1); mark(c,'#fff4d246',x,y,w,1);
      for(let b of [4,11]){
        mark(c,'#0808088b',x+3,y+b,2,2);
        mark(c,'#0808088b',x+w-5,y+b,2,2);
      }
      x+=w;
    }
  }
  for(let y=80;y<2048;y+=128){
    mark(c,'#101319',0,y-6,2048,13); mark(c,'#505354',0,y-5,2048,10);
    mark(c,'#89918c',0,y-5,2048,1);
    for(let x=11;x<2048;x+=32){
      mark(c,'#181c1d',x-6,y-3,12,6);
      mark(c,'#313336',x-1,y-3,2,6); mark(c,'#b9b8a3',x+10,y,2,1);
    }
  }
  for(let i=0;i<900;i++){
    c.save(); c.translate(r()*2048,r()*2048); c.scale(.45+r(),.35+r()*2);
    let rad=8+r()*88, g=c.createRadialGradient(0,0,0,0,0,rad);
    g.addColorStop(0,r()<.64?'rgba(11,19,30,'+(.18*r())+')':'#fffff424');
    g.addColorStop(1,'#29262400'); mark(c,g,-rad,-rad,2*rad,2*rad); c.restore();
  }
  grit(c,24); return tex(c,true);
}
function insignia(c,x,z,s){
  c.save(); c.translate(x,z); c.scale(s,s*1.6);
  c.beginPath();
  for(let side of [-1,1]){
    c.moveTo(-.34,0);
    for(let [u,v] of [[-.5,.1],[-.5,.39],[-.33,.5],[.33,.5],[.5,.39],[.5,.1],[.34,0]]) c.lineTo(u,v*side);
    c.moveTo(-.21,.092*side); c.lineTo(.21,.092*side); c.lineTo(.21,.32*side); c.lineTo(-.21,.32*side);
    c.closePath();
  }
  c.fillStyle='#f1efdc';c.fill('evenodd'); c.restore();
}
function runway(){
  const c=paint(768,5952),r=rng(671);
  c.scale(24,24); c.translate(16,124);
  let ivory='#f7f1d9ed',yellow='#ffc657f0';
  for(let side of [-1,1]){
    mark(c,ivory,-2+side*8.6-.13,-124,.26,248);
    mark(c,'#eeedd6ad',-2+side*9-.04,-124,.08,248);
    mark(c,ivory,side*14.7-.16,-124,.32,248);
    mark(c,'#242e3ccc',side*15.66-.34,-124,.68,248);
    for(let z=-120;z<124;z+=8) {
      mark(c,ivory,side>0?14.7:-15.8,z,1.1,.22);
      if(z%16===0) mark(c,yellow,side>0?6.6:-12.5,z,1.9,.36);
    }
    for(let i=0;i<6;i++) {
      mark(c,ivory,-2+side*(3.5+i*.86)-.26,115,.52,8);
      mark(c,ivory,-2+side*(3.5+i*.86)-.26,-123,.52,8);
    }
  }
  for(let z=-107;z<110;z+=9) mark(c,yellow,-2.19,z,.38,5.2);
  for(let z of [-116,116]) insignia(c,-2,z,5.8);
  // Lifts flush with the deck
  for(let z of [-68,0,66]){
    mark(c,'#151e2718',-8.25,z-7.7,12.5,15.4);
    for(let side of [-1,1]){
      mark(c,'#1c2123',-2+6.25*side-.1,z-7.8,.2,15.6);
      mark(c,'#1c2123',-8.25,z+7.7*side-.1,12.5,.2);
      for(let i=0;i<15;i++) mark(c,'#f5d986bc',-2+6.5*side-.05,z-7.25+i,.1,.68);
      for(let i=0;i<13;i++) mark(c,'#f5d986bc',-8.25+i,z+7.98*side-.06,.5,.12);
    }
  }
  // Tire tracks, scraped paint and in-ground grime
  for(let i=0;i<310;i++){
    c.save(); c.translate(-2+(r()+r()+r()-1.5)*4.7,r()*275-123); c.rotate((r()-.5)*.054);
    const h=3+r()*45,w=.13+r()*.3;
    let g=c.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#0c141800'); g.addColorStop(.22,'#0c101735'); g.addColorStop(1,'#0c141800');
    for(let x of [-1.21,1.21]){
      c.globalAlpha=.1+r()*.78; mark(c,g,x,0,w,h);
      mark(c,g,x+.02,0,.02,h); mark(c,g,x+w-.04,0,.03,h);
    }
    c.restore();
  }
  c.globalCompositeOperation='destination-out';
  for(let i=0;i<52000;i++) mark(c,'#0007',r()*32-16,r()*248-124,r()*.48,r()*.11);
  for(let i=0;i<4400;i++) mark(c,'#0006',r()*1.1-2.55,r()*248-124,r()*.13,r()*.043);
  c.globalCompositeOperation='source-over';
  for(let i=0;i<165;i++){
    const x=(r()<.5?-1:1)*(5+10*r()),z=228*r()-114;
    c.save();c.translate(x,z);c.rotate(r()*tau);c.scale(.45+r(),.25+r());
    const stain=c.createRadialGradient(0,0,.07,0,0,.65);
    stain.addColorStop(0,'#17171a33');stain.addColorStop(.65,'#17171a1a');stain.addColorStop(1,'#17171a00');
    mark(c,stain,-1,-1,2,2);
    for(let j=0;j<9;j++){
      c.fillStyle='#231f1e22';
      c.beginPath();c.arc((r()-.5)*1.18,(r()-.5)*1.24,r()*.15,0,tau);c.fill();
    }
    c.restore();
  }
  c.save(); c.scale(1,.16);
  for(let i=0;i<13;i++){
    let g=c.createRadialGradient(14.9,0,1,14.9,0,9);
    g.addColorStop(0,'#09151fa1');g.addColorStop(1,'#09151f00');
    c.save();c.translate(0,(-28+i*3.4)/.16);c.scale(1,3);mark(c,g,4,-10,12,20);c.restore();
  }
  c.restore();
  return tex(c);
}
function marinePaint(){
  const c=paint(1024,512),r=rng(41);
  mark(c,'#657684',0,0,1024,512);
  for(let x=0;x<1024;x+=256) for(let y=0;y<512;y+=48){
    mark(c,r()<.5?'#14182012':'#ffffff09',x,y,256,47);
    mark(c,'#00000040',x,y,256,1); mark(c,'#d6f9ff36',x,y+1,256,1);
    mark(c,'#11171b31',x+(y%96?0:128),y,1,48);
  }
  for(let i=0;i<1300;i++){
    const x=r()*1024,y=r()*512;
    let a=r()*170+30,g=c.createLinearGradient(0,y,0,y+a);
    g.addColorStop(0,r()<.3?'#561e0935':'#0f151a33');g.addColorStop(1,'#18263500');
    mark(c,g,x,y,1+r()*4,a);
  }
  const g=c.createLinearGradient(0,0,0,512);
  g.addColorStop(0,'#081524c2');g.addColorStop(.35,'#08152422');g.addColorStop(.72,'#08152408');
  g.addColorStop(.96,'#131b23a8');g.addColorStop(1,'#0e181ed0');
  mark(c,g,0,0,1024,512);grit(c,16);
  return tex(c,true);
}

function solids(root){
  const all=[];
  let matrix=new T.Matrix4(),rot=new T.Quaternion(),up=new V(0,1,0);
  function add(geo,colour,x,y,z,q=null){
    if(geo.index)geo=geo.toNonIndexed();
    geo.deleteAttribute('uv');
    const count=geo.attributes.position.count, a=new Float32Array(count*3), rgb=new T.Color(colour);
    for(let i=0;i<count;i++)rgb.toArray(a,i*3);
    geo.setAttribute('color',new T.BufferAttribute(a,3));
    if(q)geo.applyMatrix4(matrix.makeRotationFromQuaternion(q));
    geo.translate(x,y,z);all.push(geo);
  }
  function box(x,y,z,w,h,d,col,angle=0){
    add(new T.BoxGeometry(w,h,d),col,x,y,z,angle?rot.setFromAxisAngle(up,angle):null);
  }
  function cyl(x,y,z,top,bottom,height,col,n=12){
    add(new T.CylinderGeometry(top,bottom,height,n),col,x,y,z);
  }
  function line(x,y,z,X,Y,Z,r,col,n=5){
    const v=new V(X-x,Y-y,Z-z),len=v.length();
    const geo=new T.CylinderGeometry(r,r,len,n,1,true);
    add(geo,col,(x+X)/2,(y+Y)/2,(z+Z)/2,rot.setFromUnitVectors(up,v.normalize()));
  }
  function ball(x,y,z,w,h,d,col,n=10){
    add(new T.SphereGeometry(1,n,Math.ceil(n*.62)).scale(w,h,d),col,x,y,z);
  }
  function finish(shadows=true){
    const mesh=new T.Mesh(mergeGeometries(all),new T.MeshStandardMaterial({vertexColors:true,roughness:.73,metalness:.13}));
    mesh.castShadow=shadows;mesh.receiveShadow=true;
    all.length=0;root.add(mesh);return mesh;
  }
  return {box,cyl,line,ball,finish};
}

function strips(root,rows,material,top=false){
  const positions=[],uv=[],idx=[];
  rows.forEach(([z,w,y,lower,left=-w,right=w],i)=>{
    if(top){
      positions.push(left,y,z,right,y,z);
      uv.push(.5+left/32,.5-z/lower,.5+right/32,.5-z/lower);
    }else{
      positions.push(w,y,z,left,lower,z);
      uv.push(z/32,1,z/32,0);
    }
    if(i){
      const a=2*i;
      idx.push(a-2,a,a-1, a-1,a,a+1);
    }
  });
  let geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(idx);geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,material);
  mesh.receiveShadow=true; root.add(mesh);
  return mesh;
}

let hullFinish;
function hull(root,k,escort){
  const stations=escort?[[-53,.04],[-42,3.4],[-26,5.2],[29,5.2],[44,4.9],[51,3.3],[52,0]]:
    [[-125,.1],[-117,4.9],[-97,10],[-73,12.6],[-40,13],[62,13],[94,12],[110,9.2],[118,7],[119,0]];
  const height=escort?5:11.5;
  const mat=hullFinish??=new T.MeshStandardMaterial({map:marinePaint(),roughness:.78,side:T.DoubleSide});
  for(let s of [-1,1]){
    const f=stations.map(([z,w])=>[z,s*w,height,-2,s*w*.84]);
    strips(root,f,mat);
  }
  const cap=new T.MeshStandardMaterial({color:dark});
  strips(root,stations.map(([z,w])=>[z,w,height,1]),cap,true);
  if(!escort) {
    k.box(0,12.65,0,22,2.4,191,dark);
    k.box(0,14,0,22.5,4.25,172,recess);
    for(let side of [-1,1]){
      for(let z=-80;z<83;z+=5){
        k.box(side*11.65,13.6,z,.53,4.3,.52,grey);
        if(Math.abs(z)%15!==0){
          k.box(side*11.62,13.8,z+2.5,.15,4.55,4.65,grey);
          k.box(side*11.78,13.45,z+2.5,.15,2.2,3.8,dark);
        }
      }
      for(let z=-103;z<111;z+=4.5){
        let w= z< -71?12.8-(Math.abs(z)-71)*.165:z>94?12-(z-94)*.22:12.8;
        k.line(side*(w-.8),9,z,side*15.45,16.1,z,.21,grey,5);
        if(z%9<5)k.line(side*13.2,12.6,z,side*15.45,16.1,z+4.45,.09,light);
      }
      for(let z=-63;z<83;z+=2.3) {
        k.box(side*13,10.7,z,.13,.41,.68,recess);
      }
      for(let z of [-80,-67,51,62,73]){
        k.box(side*14,11.3,z,3,.24,9.8,dark);
        for(let dz of [-3.2,3.2]){
          k.line(side*13,11.3,z+dz,side*15.55,14.94,z+dz,.14,grey);
          k.line(side*15.55,14.9,z+dz,side*15.55,12.1,z+dz,.042,light);
        }
        k.ball(side*15.1,12.25,z,1.25,.78,4.33,light);
        k.ball(side*15.1,12.52,z,1.19,.52,4.12,0x695e4d);
      }
      for(let z of [-112,-91,98,111]){
        k.box(side*5,13.65,z,.58,4.5,.6,grey);
      }
    }
  }
}

// Rounded station housings and stepped superstructure.
function railing(k,x,y,z,w,d,overhang=false){
  for(let s of [-1,1]){
    for(let h of [.45,.9]){
      k.box(x+s*w/2,y+h,z,.052,.06,d,rail);
      if(!overhang)k.box(x,y+h,z+s*d/2,w,.06,.052,rail);
    }
    const count=Math.ceil(d/2);
    for(let i=0;i<=count;i++) k.box(x+s*w/2,y+.46,z-d/2+d*i/count,.066,.93,.066,grey);
    const steps=Math.ceil(w/2);
    if(!overhang)for(let i=1;i<steps;i++) k.box(x-w/2+w*i/steps,y+.46,z+s*d/2,.066,.93,.066,grey);
  }
}
function island(root,k){
  const {box,line,cyl,ball}=k;
  function platform(x,y,z,w,d,layer=light){
    box(x,y-.18,z,w,.3,d,layer);
    box(x,y-.007,z,w-.25,.055,d-.25,dark);
    railing(k,x,y,z,w-.09,d-.09);
    for(let s of [-1,1])for(let i=-d*.42;i<d*.49;i+=3.1){
      line(x+s*w*.25,y-1.6,z+i,x+s*w*.46,y-.3,z+i,.095,dark);
    }
  }
  function rounded(x,y,z,w,h,d,col){
    box(x,y,z,w,h,d-w,col);
    for(let s of [-1,1]) cyl(x,y,z+s*(d-w)/2,w/2,w/2,h,col,24);
  }
  function wheelhouse(x,y,z,w,d){
    rounded(x,y+.68,z,w,1.36,d,light);
    rounded(x,y+1.8,z,w+.04,.95,d,glass);
    rounded(x,y+1.31,z,w+.27,.11,d,rail);
    rounded(x,y+2.29,z,w+.75,.21,d+.56,grey);
    for(let s of [-1,1]){
      for(let u=0;u<=d-w;u++) box(x+s*w*.5,y+1.8,z+(w-d)/2+u,.12,1,.115,light);
      for(let i=1;i<11;i++){
        const a=i*Math.PI/11;
        cyl(x+Math.cos(a)*w/2,y+1.8,z+s*((d-w)/2+Math.sin(a)*w/2),.071,.071,1,light,5);
      }
    }
  }
  box(15,17.15,-6,7.7,.54,42,grey);
  box(15,19.1,-6,6.2,3.7,40,grey);
  box(15,21.9,-6,5.85,1.95,37,0x758492);
  for(let side of [-1,1]){
    const dx=15+3.105*side;
    for(let z=-24;z<13;z+=1.46) {
      box(dx,19.48,z,.077,.58,.59,light);
      line(dx,19.48,z,dx+.063*side,19.48,z,.233,recess,10);
      box(dx+side*.09,19.48,z,.028,.3,.29,glass);
    }
    for(let z of [-24,-10,1,9]){
      box(dx+.05*side,18.55,z,.1,2.34,1.36,dark);
      box(dx+.09*side,18.55,z,.12,2.25,1.17,light);
      cyl(dx+.18*side,18.65,z-.21,.059,.059,.43,grey);
    }
    for(let z of [-20,-15,-4,6,12]){
      line(dx+side*.12,17.1,z,dx+side*.12,20.73,z,.087,rail,6);
      box(dx+.2*side,20.4,z,.37,.53,.63,recess);
    }
  }
  platform(15,21,-6,7.86,41);
  platform(15,23.55,-7,8.8,39);
  for(let z=-22;z<=11;z+=1.5){
    box(12.04,22.4,z,.1,.6,.84,glass); box(17.96,22.4,z,.1,.6,.84,glass);
  }
  wheelhouse(15,23.55,-18,7,14);
  platform(15,26.26,-18,10.2,16);
  wheelhouse(15,26.28,-18,6,12);
  platform(15,29,-18,7.5,13,grey);
  wheelhouse(15,29,-18,4,8);
  rounded(15,31.42,-18,5,.23,8,light);
  railing(k,15,31.5,-18,3.9,6.1);
  // Funnel, pipes, vents and aft station
  rounded(15,28.05,-2,6.3,9,12.5,grey);
  rounded(15,28.48,-2,6.46,.24,12.7,light);
  rounded(15,33.1,-2,6.34,2.6,12.56,dark);
  rounded(15,34.45,-2,6.7,.28,12.95,recess);
  rounded(15,34.64,-2,5.9,.18,12.23,0x0d121a);
  for(let s of [-1,1]){
    for(let z=-4.25;z<=0;z+=1.45) cyl(15+3.22*s,28.4,z,.15,.15,9.4,grey,8);
    for(let i=0;i<8;i++)box(15+3.18*s,24.6+.315*i,-2,.15,.192,5,recess);
  }
  for(let i=0;i<10;i++)box(15,34.76,-6.1+i*.92,4.9,.14,.17,dark);
  for(let y of [23.55,26.25]){
    wheelhouse(15,y,8.78,5.8,8.8);
    platform(15,y+2.7,8.85,7.3,9.6,grey);
  }
  cyl(15,29.6,9,2.18,2.4,1.3,light);
  cyl(15,30.34,9,2.07,2.07,.25,dark);
  for(let s of [-1,1]){
    cyl(15+s*2.84,30.6,8.55,.18,.35,3,grey);
    ball(15+s*2.84,32,8.55,.62,.62,.62,rail);
    line(15+s*2.84,32,8.55,15+s*2.84,32,9.06,.47,glass,10);
  }
  // Ladders and life rings
  for(let z of [-13,1.35,6.33]) {
    let top=z===1.35?34:z>0?29:31;
    for(let s of [-1,1])line(10.9,17.05,z+.33*s,10.9,top,z+.33*s,.047,light);
    for(let y=17.4;y<top;y+=.39)box(10.9,y,z,.067,.056,.69,light);
    for(let y=18;y<top;y+=3.3)box(11.65,y,z,1.5,.085,.31,grey);
  }
  for(let z of [-21,-5,4.5,11]){
    for(let i=0;i<16;i++){
      const a=i*tau/16,b=(i+1)*tau/16;
      line(11,21.5+Math.sin(a)*.5,z+Math.cos(a)*.5,11,21.5+Math.sin(b)*.5,z+Math.cos(b)*.5,.11,i%4===0?0xf7eece:0xe3501e);
    }
  }
  // Tripod and yardarms
  for(let s of [-1,1]) {
    line(15+s*2.5,24,-10,15,39,-13,.28,grey,7);
    line(15+s*2.34,28.45,11,15,37,9,.175,grey);
    line(15,39,-13,15+s*9.4,37.4,-13,.093,rail);
    line(15,34.5,-13,15+s*7.5,37.4,-13,.11,grey);
    line(15,41.8,-13,15+s*7.5,39.91,-13,.055,rail);
  }
  cyl(15,38,-13,.11,.43,18.8,grey);
  cyl(15,35.44,9,.09,.32,13.8,grey);
  for(let [z,y,w] of [[-13,37.4,19],[-13,39.95,15],[-13,43,10],[9,36,13],[9,38.4,9]]){
    box(15,y,z,w,.22,.22,light);
    for(let s of [-1,1]){
      cyl(15+s*(w*.5-.3),y+.26,z,.14,.14,.55,rail,6);
      line(15,y+2.7,z,15+s*(w*.5-.15),y,z,.03,0x524f4a);
    }
  }
  platform(15,36,-13,3.85,3.08,grey);
  cyl(15,42.1,-13,1.09,.8,1.53,light);
  cyl(15,47.82,-13,.042,.14,4.1,rail);
  ball(15,49.95,-13,.17,.18,.17,0xf64929);
  for(let i of [-2,-1,0,1,2]){
    line(15+i*1.83,43,-13,15+i*1.83,38.4,9,.025,0x524f4a);
    line(15+i*.92,38.4,9,15+i,24,14,.023,0x524f4a);
    line(15+i*.92,43,-13,15+i,26,-24,.023,0x524f4a);
  }
  for(let x of [8.2,9.6,20.5,21.8]) line(x,37.4,-13,x>15?18.25:11.75,29,-17.75,.028,0x524f4a);
  // Stencilled island numbers
  const c=paint(256,384);insignia(c,128,192,217);
  const number=new T.MeshStandardMaterial({map:tex(c),roughness:1,transparent:true,depthWrite:false});
  for(let s of [-1,1]) {
    let n=new T.Mesh(new T.PlaneGeometry(2.3,3.45),number);
    n.position.set(15+3.385*s,30.2,-2);n.rotation.y=Math.PI/2*s;root.add(n);
  }
  let n=new T.Mesh(new T.PlaneGeometry(1.9,2.85),number);
  n.position.set(14.75,19.13,14.02);root.add(n);
  for(let x of [12.22,12.8,16.22,17.29]){
    box(x,19.86,14.04,.35,.52,.18,light);
    box(x,19.86,14.15,.265,.41,.09,recess);
  }
  for(let x of [16.25,16.83,17.41]){
    cyl(x,17.94,14.21,.2,.2,1.26,0xab3521);
    for(let y of [17.64,18.19])cyl(x,y,14.21,.21,.21,.064,dark);
    ball(x,18.57,14.21,.2,.135,.2,0xab3521);
  }
  for(let x of [12.44,13.06]) cyl(x,19.32,14.41,.046,.046,3.98,light);
  for(let i=0;i<12;i++)box(12.75,17.38+.336*i,14.41,.66,.066,.06,light);
}

function pennants(root){
  const atlas=paint(512,6*128);
  const swatches=[['#eee9d3','#d8372c'],['#215393','#f0c35b'],['#fffcee','#d8372c'],['#fffcee','#13559b'],['#c42921','#e7c25a']];
  for(let i=0;i<5;i++){
    const [a,b]=swatches[i];
    mark(atlas,a,0,i*128,512,128);
    if(i===0) mark(atlas,b,151,0,183,128);
    if(i===1||i===3){
      mark(atlas,b,0,i*128+45,512,38);
      mark(atlas,b,171,i*128,118,128);
    }
    if(i===2)for(let j=0;j<4;j++)mark(atlas,b,0,i*128+32*j,512,16);
    if(i===4)for(let j=0;j<4;j++)mark(atlas,b,j*128,i*128+(j%2)*64,128,64);
  }
  mark(atlas,'#fdf5e3',0,640,512,128);
  for(let i=0;i<13;i+=2)mark(atlas,'#b6312e',0,640+128*i/13,512,128/13);
  mark(atlas,'#223555',0,640,210,7*128/13);
  for(let i=0;i<8;i++)for(let j=0;j<6;j++)mark(atlas,'#f6e1c8',11+i*25,645+11*j,6,3);
  const geom=[],data=[];
  function flag(x,y,z,w,h,id){
    let g=new T.PlaneGeometry(w,h,14,2);
    for(let i=0;i<g.attributes.position.count;i++){
      let u=g.attributes.uv.getX(i),v=g.attributes.uv.getY(i);
      g.attributes.position.setXYZ(i,x+u*w*.18,y+(v-.5)*h,z+u*w);
      g.attributes.uv.setXY(i,u,1-(id+.98-.96*v)/6);
      data.push({u,w,x:x+u*w*.18,y:y+(v-.5)*h,z:z+u*w});
    }
    geom.push(g);
  }
  for(let i=0;i<4;i++){
    const d=.15+i*.234;
    flag(8.2+3.55*d,37.4-8.4*d,-13-4.75*d,2.1,1.26,i);
    flag(20.5-2.25*d,37.4-8.4*d,-13-4.75*d,2,1.26,4-i);
  }
  flag(15,46.48,-13,5.7,3.15,5);
  const geo=mergeGeometries(geom);
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({map:tex(atlas),side:T.DoubleSide,roughness:.85}));
  root.add(mesh);
  const pos=geo.attributes.position;
  return time=>{
    for(let i=0;i<data.length;i++) {
      const {x,y,z,u,w}=data[i],phase=z*3.4-time*7;
      pos.setXYZ(i,x+w*.145*Math.sin(phase)*u,y+.11*u*w*Math.sin(phase*.45+3),z);
    }
    pos.needsUpdate=true;geo.computeVertexNormals();
  };
}

function flightDeck(root,k) {
  const outline=[[-124,10.65],[-118,15.7],[-114,16],[112,16],[119,14],[124,10]];
  const base=new T.MeshStandardMaterial({map:planks(),roughness:.84});
  // Blend the paint into the same surface as the timber. Separate decals
  // at this scale would shimmer as the camera pulls away from the ship.
  const markings=runway();
  base.onBeforeCompile=shader=>{
    shader.uniforms.deckMarkings={value:markings};
    shader.fragmentShader='uniform sampler2D deckMarkings;\n'+shader.fragmentShader.replace(
      '#include <map_fragment>',
      `#include <map_fragment>
       vec4 paint=texture2D(deckMarkings,vec2(vMapUv.x,(vMapUv.y-.5)*(32./248.)+.5));
       diffuseColor.rgb=mix(diffuseColor.rgb,paint.rgb,paint.a);`
    );
  };
  const deck=strips(root,outline.map(([z,w])=>[z,w,17,32]),base,true);
  deck.castShadow=true;
  const {box,cyl,line}=k;
  const sides=new T.MeshStandardMaterial({side:T.DoubleSide,color:grey});
  for(let s of [-1,1]){
    strips(root,outline.map(([z,w])=>[z,w*s,17,15.78,w*s]),sides);
    for(let i=1;i<outline.length;i++) {
      const [z0,w0]=outline[i-1], [z1,w1]=outline[i];
      line(s*w0,16.99,z0,s*w1,16.99,z1,.064,dark);
    }
    for(let z=-108;z<113;z+=22) {
      if(s>0 && z>=-36 && z<=16)continue;
      box(16.5*s,15.58,z,1.35,.27,21.9,grey);
      box(16.5*s,15.74,z,1.35,.08,21.9,dark);
      for(let i of [.39,.88]) box(17.14*s,15.8+i,z,.051,.059,21.9,rail);
      for(let i=-10.7;i<10.95;i+=1.94) {
        box(17.14*s,16.2,z+i,.071,.95,.071,grey);
        box(16.1*s,16.36,z+i,.13,1.11,.147,light);
      }
      for(let i=-9;i<11;i+=5.4) line(14.5*s,14.2,z+i,17*s,15.49,z+i,.12,grey);
      box(15.47*s,17.13,z,.54,.25,2.1,dark);
      box(15.47*s,17.3,z,.48,.14,1.86,light);
    }
    for(let z of [-93,-57,-29,18,48,88]){
      if(z===-29 && s===1)continue;
      cyl(17.19*s,15.75,z,2.41,1.62,1.24,grey,14);
      cyl(17.19*s,16.4,z,2.47,2.47,.088,dark,14);
      cyl(17.19*s,16.5,z,1.55,1.7,.38,light);
      cyl(17.19*s,16.81,z,.65,1.4,.35,grey);
      for(let i=-4;i<5;i++){
        const a=i*Math.PI/8, b=(i+1)*Math.PI/8;
        if(i<4)line(s*(17.2+2.4*Math.cos(a)),17.25,z+2.4*Math.sin(a),s*(17.2+2.4*Math.cos(b)),17.25,z+2.4*Math.sin(b),.055,rail);
        line(s*(17.2+2.4*Math.cos(a)),16.4,z+2.4*Math.sin(a),s*(17.2+2.4*Math.cos(a)),17.29,z+2.4*Math.sin(a),.054,light);
      }
    }
  }
  box(0,15.96,0,21,.4,247.98,dark);
  box(0,16.33,-123.92,21.3,1.31,.17,grey);box(0,16.33,123.92,20,1.31,.17,grey);
  for(let s of [-1,1]) for(let j=-9;j<=9;j+=2){
    box(j,16.3,s*124,.98,1.25,.08,0xeae1c0);
    box(j+1,16.3,s*124,.98,1.25,.08,0xb54835);
  }
  for(let x of [-15.7,15.7]){
    for(let z=-111;z<114;z+=8){
      cyl(x,17.06,z,.19,.22,.16,dark,7);
      cyl(x,17.16,z,.144,.146,.061,0xf4ab3c,7);
    }
  }
  k.finish();
  for(let x of [-15.7,15.7])for(let z=-111;z<114;z+=8){
    cyl(x,17.24,z,.091,.107,.12,0xffd485,6);
  }
  const lamps=k.finish(false);
  lamps.material.emissive=new T.Color(0xffb856);lamps.material.emissiveIntensity=2.5;
}

function crew(root,k) {
  const yellow=0xe7a91e,blue=0x225ba6,white=0xe1e0ce,red=0xc0472b;
  const crewList=[
    [-11.84,64,.57,yellow,1],[-12.94,91.5,1.32,white,0],[-14.13,92.8,1.54,blue,2],
    [-13.7,46,1.37,blue,0],[-14.4,47.5,1.85,red,2],[-13.7,-3,1.2,white,0],
    [10.15,84,-1.06,yellow,2],[12.15,87,-1.26,blue,0],[12.8,86,-1.15,blue,2],
    [10.55,55,-1.36,red,2],[11.72,57,-1.23,red,0],[8.9,24,-1.38,white,0],[9.08,-2,-1.43,yellow,1]
  ];
  const {line,ball,cyl}=k,gestures=[];
  for(let [x,z,yaw,shirt,pose] of crewList) {
    const sn=Math.sin(yaw),cs=Math.cos(yaw);
    function point(a,b,c){return [x+cs*a+c*sn,17+b,z+cs*c-a*sn]}
    const p=pose===1,wide=p ? .10 : 0;
    let skin=0xb77f59,pants=0x344352;
    cyl(x,17.95,z,.155,.19,.18,pants,7);
    for(let s of [-1,1]){
      let ankle=point((.16+wide)*s,.114,s*.09),knee=point((.131+wide*.4)*s,.51,s*.052+.045),
        hip=point(.103*s,.9,0);
      line(...ankle,...knee,.087,pants,7);
      line(...knee,...hip,.106,pants,7);
      ball(...knee,.09,.09,.09,pants,6);
      line(...point((.16+wide)*s,.087,s*.09-.065),...point((.16+wide)*s,.087,s*.09+.17),.081,0x292522,6);
      ball(...point((.16+wide)*s,.078,s*.09+.16),.072,.07,.085,0x292522,6);
    }
    ball(...point(0,1.22,.03),.207,.343,.168,shirt,8);
    cyl(x,18.05,z,.181,.175,.2,shirt,7);
    cyl(x,17.955,z,.184,.185,.06,0x44352e,7);
    cyl(...point(0,1.467,.069),.071,.09,.19,skin,7);
    ball(...point(0,1.61,.08),.111,.145,.117,skin,8);
    ball(...point(0,1.69,.056),.131,.111,.136,shirt,9);
    ball(...point(0,1.66,.139),.11,.024,.125,shirt,7);
    line(...point(-.091,1.63,.165),...point(.091,1.63,.165),.034,0x25292b,6);
    for(let s of [-1,1]) {
      line(...point(.118*s,1.41,.136),...point(.1*s,1.042,.148),.025,0x645543,5);
      line(...point(.095*s,1.38,.159),...point(.083*s,1.22,.184),.022,0xdbc9a7,5);
      ball(...point(.115*s,1.606,.046),.04,.07,.056,recess,6);
      const shoulder=point(.192*s,1.395,.052);
      const elbow=point((p ? .39 : .261)*s,p?1.63:1.13,.096);
      const hand=p?point(.44*s,1.92,.187):pose===2?point(.128*s,1.03,.31):point(.282*s,.867,.142);
      const arm=p?solids(root):k;
      arm.line(...shoulder,...elbow,.077,shirt,6);
      arm.ball(...shoulder,.084,.087,.083,shirt,6);
      arm.ball(...elbow,.07,.073,.07,shirt,6);
      arm.line(...elbow,...hand,.058,shirt,6);
      arm.ball(...hand,.06,.078,.063,0xb4a586,6);
      if(p){
        const moving=arm.finish();
        moving.position.set(...shoulder);
        moving.geometry.translate(-shoulder[0],-shoulder[1],-shoulder[2]);
        gestures.push({mesh:moving,axis:new V(sn,0,cs),side:s,phase:z*.43});
      }
    }
  }
  k.finish();
  const c=paint(64,64),g=c.createRadialGradient(32,32,1,32,32,32);
  g.addColorStop(0,'#0b0b10a6');g.addColorStop(1,'#0b0b1000');mark(c,g,0,0,64,64);
  const blobs=crewList.map(([x,z])=>new T.PlaneGeometry(1.23,1.35).rotateX(-Math.PI/2).translate(x,17.025,z));
  const shadow=new T.Mesh(mergeGeometries(blobs),new T.MeshBasicMaterial({map:tex(c),transparent:true,depthWrite:false}));
  shadow.renderOrder=-4;root.add(shadow);
  return time=>{
    for(let {mesh,axis,side,phase} of gestures){
      const a=Math.sin(time*3.3+phase+side*.1);
      mesh.quaternion.setFromAxisAngle(axis,side*(a*.43-.24));
    }
  };
}

let foamMap;
function foam(root,size=1){
  if(!foamMap) {
    const n=128,data=new Uint8Array(n*n),rand=rng(79);
    for(let i=0;i<data.length;i++) data[i]=rand()*256;
    foamMap=new T.DataTexture(data,n,n,T.RedFormat);
    foamMap.wrapS=foamMap.wrapT=T.RepeatWrapping;
    foamMap.generateMipmaps=true;foamMap.magFilter=T.LinearFilter;foamMap.minFilter=T.LinearMipMapLinearFilter;
    foamMap.needsUpdate=true;
  }
  const mat=new T.ShaderMaterial({
    uniforms:{time:{value:0},foamMap:{value:foamMap}},
    vertexShader:`
      #include <logdepthbuf_pars_vertex>
      varying vec2 coord;
      void main(){
        coord=vec2(uv.x-.5,1.-uv.y)*vec2(268.,790.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader:`
      #include <logdepthbuf_pars_fragment>
      varying vec2 coord;
      uniform sampler2D foamMap;
      uniform float time;
      float n(vec2 p){return texture2D(foamMap,p/128.).r;}
      void main(){
        #include <logdepthbuf_fragment>
        float z=coord.y, x=abs(coord.x);
        vec2 p=vec2(coord.x,z-time*10.);
        float f=.46*n(p*.33)+.31*n(p*.88)+.16*n(p*2.72)+.07*n(p*8.);
        float g=n(p*.089)+f*.32-.66;
        float v=z-232.;
        float primary=x-.32*z+g*(.08*z+2.);
        float a=1.-smoothstep(.4,3.5+.045*z,abs(primary));
        float b=1.-smoothstep(.0,4.+z*.087,abs(x-.24*z+g*4.5));
        float r=min(z*.35+.6,12.);
        float side=1.-smoothstep(.0,6.5+g*7.,abs(x-r));
        float wake=1.-smoothstep(.0,20.+max(v,0.)*.086,abs(x+g*19.));
        float trail=1.-smoothstep(.0,4.+max(v,0.)*.071,abs(x-9.-max(v,0.)*.125+g*16.));
        float w=side*(1.-smoothstep(175.,257.,z))*.78;
        w+=((a*.55+b*.26)*(1.-smoothstep(35.,326.,z)));
        w+=smoothstep(227.,259.,z)*(1.-smoothstep(271.,780.,z))*(wake*.93+trail*.55);
        float alpha=smoothstep(0.,6.,z)*min(w*(.17+smoothstep(.28,.84,f)),.94);
        gl_FragColor=vec4(mix(vec3(.11,.63,.71),vec3(1.23,1.32,1.39),smoothstep(.14,.75,f)),alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,depthWrite:false,transparent:true
  });
  const wake=new T.Mesh(new T.PlaneGeometry(268,790).rotateX(-Math.PI/2).translate(0,0,267),mat);
  wake.position.y=.24;wake.scale.set(size,1,size);wake.renderOrder=-8;
  root.add(wake);return time=>mat.uniforms.time.value=time;
}

export function makeCarrier(){
  const root=new T.Group();
  root.name='CV-8';
  // Retain the full outline, deck and wake at every range. Switch only fine
  // fittings to prevent distant rails and signal lines shimmering in flight.
  const lod=new T.LOD(),near=new T.Group(),far=new T.Group();
  lod.addLevel(near,0);lod.addLevel(far,1100,.12);
  root.add(lod);
  const k=solids(near);
  hull(root,k,false);
  flightDeck(root,k);island(near,k);k.finish();
  const signal=crew(near,k);
  const flutter=pennants(near),wake=foam(root);
  const d=solids(far);
  d.box(0,13.74,0,23.2,4.5,190,dark);
  d.box(0,15.53,0,21.3,.59,247.98,grey);
  d.box(15,20.1,-6,7,6.3,40,grey);
  d.box(15,26.9,-18,7.7,7.7,12,light);
  d.box(15,26.3,7.5,6.9,6.7,10,light);
  d.box(15,27.42,-2,6.4,9.7,11,grey);
  d.box(15,33.3,-2,6.8,2.4,11.5,dark);
  for(let z of [-13,9]){
    d.cyl(15,34.4,z,.27,.63,z<0?25:15,grey,5);
    d.box(15,37,z,17,.38,.38,grey);
  }
  for(let z of [-18,7.5]){
    for(let y of [24.9,27.7]){
      d.box(15,y,z,7.95,.88,z<0?12.15:10.11,glass);
      d.box(15,y+.66,z,8.78,.31,z<0?12.9:10.69,grey);
    }
  }
  d.finish(false);
  root.userData.update=time=>{
    if(near.visible){flutter(time);signal(time)}
    wake(time);
  };
  root.userData.update(0);
  return root;
}
export function makeEscort(){
  const root=new T.Group();root.name='Escort';
  const k=solids(root),{box,line,cyl,ball}=k;
  hull(root,k,true);
  box(0,5.53,-18,8.4,1.48,32,grey);
  box(0,6.42,-8,7.6,2.91,34,grey);
  box(0,8.66,-14,6.3,4.2,11,light);
  box(0,11,-14,6.7,.92,9,glass);
  box(0,11.63,-14,7.5,.33,9.4,grey);
  box(0,12.18,-13,4,1.03,6,light);
  box(0,6.5,23,7,3,16,grey);
  box(0,8.77,23,6.5,1.96,6,light);
  for(let z of [-5,7]){
    cyl(0,11.4,z,1.86,2.17,7.2,grey,8);
    cyl(0,15.48,z,1.93,1.88,1.39,dark,8);
    cyl(0,16.2,z,1.52,1.55,.16,recess,8);
  }
  for(let z of [-9,16]){
    cyl(0,15.3,z,.11,.33,16.2,grey,6);
    box(0,20,z,10,.2,.23,light);
    box(0,22,z,6,.15,.2,light);
    for(let s of [-1,1]) {
      line(0,20,z,s*2.65,7.25,z+1,.15,grey);
      line(s*4.8,20,z,0,23.4,z,.061,grey);
      line(s*4.8,20,z,s*2.8,8,z-2,.06,grey);
    }
  }
  line(0,23,-9,0,23,16,.049,dark);
  for(let side of [-1,1])for(let z of [-2,10]){
    ball(side*4.34,8.17,z,1.16,.72,3.56,rail,6);
  }
  k.finish(false);root.userData.update=foam(root,.416);
  return root;
}
