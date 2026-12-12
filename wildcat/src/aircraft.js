import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const V = T.Vector3, PI = Math.PI, TAU = PI * 2, {sin,cos,abs,sqrt} = Math;
const W=2560, H=2432, cache = new Map();
const bodyU = z => (z+3.42)*228;
const bodyV = a => 640-a*640/PI;
const wingU = x => 1280+x*216;
const wingV = z => (z+1.96)*192;
const finU = z => (z-2.6)*260;
const finV = y => (1.91-y)*260;

// The UV atlas is painted once per livery. A single texel block also supplies
// the untextured colours for the metal parts included in the same batches.
function livery(enemy) {
  const canvas = document.createElement('canvas');
  canvas.width=W; canvas.height=H;
  const c = canvas.getContext('2d');
  let seed=4173;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const paint=enemy?'#616951':'#496b83', sun=enemy?'#8a8a69':'#7395ab', shade=enemy?'#393e31':'#284458',
      belly=enemy?'#d7d1b5':'#c4cdcb', white='#f2edda', ink='#111e27', yellow='#efb238', black='#051221';
  const rect=(color,x,y,w,h)=>{ c.fillStyle=color; c.fillRect(x,y,w,h) };
  function disk(color,x,y,r) {
    c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=color;c.fill();
  }
  function grad(x0,y0,x1,y1,...stops) {
    const g=c.createLinearGradient(x0,y0,x1,y1);
    stops.forEach((s,i)=>Array.isArray(s)?g.addColorStop(...s):g.addColorStop(i/(stops.length-1),s));
    return g;
  }
  function lettering(msg,x,y,size,color=white,squeeze=1) {
    c.save();c.translate(x,y);c.scale(squeeze,1);c.fillStyle=color;c.textBaseline='middle';
    c.textAlign='center';c.font='900 '+size+'px Arial, sans-serif';c.fillText(msg,0,size*.05);c.restore();
  }
  function roundel(x,y,r,stretch=1,rotation=0) {
    c.save();c.translate(x,y);c.rotate(rotation);c.scale(r,r*stretch);
    if(enemy) {
      disk('#ebdeb1',0,0,1);disk('#af271d',0,0,.91);
      c.rotate(PI/4);rect(white,-.255,-.255,.51,.51);
    } else {
      disk('#132c48',0,0,1);
      c.beginPath();for(let i=0;i<10;i++){
        const a=i*PI/5,d=i%2?.37:.976;
        c.lineTo(d*sin(a),-d*cos(a));
      }
      c.closePath();c.fillStyle=white;c.fill();
    }
    c.restore();
  }
  function seam(x,y,X,Y,rivets=true,opacity=1) {
    c.save();c.globalAlpha=opacity;
    c.translate(x,y);c.rotate(Math.atan2(Y-y,X-x));const len=Math.hypot(X-x,Y-y);
    rect('#00091883',0,-1,len,1.55);rect('#edfcff5f',0,.55,len,.9);
    if (rivets) for (let i=3;i<len-2;i+=6.7) {
      rect('#06162889',i,-4.6,1.6,1.6);rect('#ffffff6f',i,-3,1.6,.8);
    }
    c.restore();
  }
  function hatch(x,y,w,h) {
    c.fillStyle='#20344626';c.strokeStyle='#0f1b278a';c.lineWidth=1.6;
    c.beginPath();c.roundRect(x,y,w,h,Math.min(6,w/4));c.fill();c.stroke();
    for(const sx of [x+5,x+w-5]) for(const sy of [y+5,y+h-5])disk('#d2ccc99c',sx,sy,1.5);
  }
  function variations(x,y,w,h,amount=1){
    for(let i=0;i<220;i++){
      const a=x+w*random(),b=y+h*random(),d=40+140*random();
      const f=c.createRadialGradient(a,b,0,a,b,d);
      f.addColorStop(0,random()<.5?'#0000000b':'#fffdee0a');f.addColorStop(1,'#00000000');
      rect(f,a-d,b-d,d*2,d*2);
    }
    for(let i=0;i<48000*amount;i++){
      rect(random()<.56?'#0b0e192b':'#fff7db35',x+random()*w,y+random()*h,
        .5+random()**12*5,.45+random()*1.35);
    }
  }
  function start(x,y,w,h) { c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip(); }
  rect(white,0,0,W,H);
  start(0,0,1920,1280);
  rect(grad(0,0,0,1280,[0,'#adb7ba'],[.19,belly],[.212,'#a6b3b9'],[.24,paint],[.435,paint],
    [.51,sun],[.56,paint],[.76,paint],[.787,'#a6b3b9'],[.81,belly],[1,'#adb7ba']),0,0,1920,1280);
  rect(grad(0,0,280,0,[0,shade],[.2,paint],[.895,paint],[1,shade]),0,285,280,710);
  if(enemy)rect('#ac3221',0,0,92,1280);
  for(const side of [-1,1]) {
    c.save();
    c.translate(0,640-320*side);
    rect(grad(278,0,785,0,'#060d1391','#10273400'),278,side>0?-60:-82,522,142);
    c.translate(bodyU(1.98),side*34);c.scale(-side,-side);
    roundel(0,0,106,1.48);
    lettering(enemy?'28':'17',side*223,18,178,white,.89);
    lettering(enemy?'III':'NAVY',-side*179,-35,38,white,.91);
    c.restore();
  }
  for(const z of [-3.27,-3.05,-2.4,-2.18,-2.1,-1.84,-1.42,-1.04,-.5,.03,.49,.86,1.23,1.61,1.96,2.34,2.73,3.11,3.49,3.84,4.15,4.55]) {
    const x=bodyU(z);
    seam(x,0,x,1280,true,z<-.9?.84:.52);
    rect(grad(x,0,x+21,0,'#05122320','#05122300'),x,0,21,1280);
  }
  for(let i=-7;i<=7;i++) seam(24,640+i*80,1892,640+i*80,true,.4);
  for(let k=0;k<24;k++){
    const y=k*1280/24;
    rect(grad(225,0,292,0,'#05122311','#10161fc9'),225,y,67,55);
    seam(224,y,283,y,false);
  }
  for(const s of [-1,1]){
    hatch(333,606+s*103,81,72);hatch(410,617+s*218,68,46);
    hatch(557,620+s*223,27,31);
    seam(448,640+s*125,980,640+s*127,true);
    rect(yellow,650,637+s*127,100,6);
    lettering('STEP',698,650+s*129,13,ink);
    disk(ink,366,640+178*s,8);
    for(let i=0;i<600;i++){
      rect(random()<.5?'#b6b6ab61':'#63574450',260+random()**2*280,640+(85+random()*231)*s,random()*19+.5,.5+random()*3);
    }
  }
  rect(grad(0,0,40,0,'#ccd1cb90','#e9ecf000'),7,0,50,1280);
  variations(0,0,1920,1280);
  c.restore();

  for(let face=0;face<2;face++) {
    start(0,1280+576*face,W,576);
    rect(face?belly:grad(0,0,0,576,[0,shade],[.31,paint],[.57,paint],[.91,sun],[1,shade]),0,0,W,576);
    for(let side of [-1,1]) {
      c.save();c.translate(1280,0);c.scale(side,1);
      rect(grad(135,0,380,0,'#0610218b','#15233900'),133,0,250,576);
      for(let x=182;x<1270;x+=73) {
        seam(x,0,x,560,true,x%146===36?.62:.37);
        rect(grad(x,0,x+10,0,'#00071612','#101c2300'),x,0,10,530);
      }
      for(let y of [88,205,321,402])seam(132,y,1261,y+(y<230?48:-24),true,.64);
      seam(272,407,502,142);seam(502,142,512,0);
      seam(272,407,278,557);
      rect('#0a19238b',278,406,1010,4);seam(280,410,1270,410);
      if(!face){
        if(enemy)rect(yellow,182,0,946,92);
        rect('#121f27ba',153,155,69,411);
        rect('#28343d',227,196,3,370);
        rect('#bca778',152,148,74,4);
        for(let j=0;j<7;j++)rect('#111f2288',450,165+j*7,35,4);
        for(let j=0;j<1150;j++){
          const x=random()**2*1000;
          rect(random()<.5?'#d2cdc34c':'#25212340',179+x,random()**2*414+74,random()*3+1,random()*13);
        }
        for(let i=0;i<11;i++){
          const x=777+i*44;rect(grad(x,0,x+39,0,'#12182221','#fffbe710','#12182221'),x,413,44,160);
        }
      }
      for(let x=290;x<600;x+=94){
        hatch(x,150,76,123);hatch(x+9,286,57,30);
      }
      for(let x=306;x<1100;x+=222) {
        disk('#0716238a',x,366,15);disk(face?belly:paint,x,366,13.5);
        seam(x-11,366,x+11,366,false);
      }
      c.globalAlpha=.92;
      if((side<0)!==!!face)roundel(900,wingV(-.42),166,.89);
      else if(!face) {
        c.save();c.translate(891,wingV(-.42));c.rotate(-.055);
        lettering(enemy?'28':'17',0,0,255,white,1.02);c.restore();
      }
      c.globalAlpha=1;
      seam(783,406,1201,406,true,.42);
      c.restore();
    }
    variations(0,0,W,576,.67);c.restore();
  }
  for(let side=0;side<2;side++){
    start(1920,side*592,640,592);
    rect(grad(0,0,0,592,sun,paint,shade),0,0,640,592);
    for(let i=0;i<13;i++) {
      const y=86+32*i;seam(2,y,639,y-19,true,.48);
      rect(grad(0,y,0,y+32,'#1726292e','#d0e6e211','#17242824'),385,y,255,32);
    }
    const x=finU(4.04);
    seam(x,5,x,565);rect('#0c20358c',x-2,5,5,560);
    for(const s of [x-51,x+20,x+148])seam(s,5,s,549,true,.54);
    if(enemy) rect('#b22b1a',0,0,640,88);
    else {rect(white,0,53,640,28);rect(white,0,91,640,9)}
    c.save();c.translate(x+32,174);c.scale(side?-1:1,1);
    lettering(enemy?'28':'17',0,0,117);if(!enemy)lettering('BUREAU  0276',0,60,16);c.restore();
    variations(0,0,640,592,.22);c.restore();
  }
  rect('#ffffff',1930,1204,610,66);
  const tex=new T.CanvasTexture(canvas);
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
  return new T.MeshStandardMaterial({map:tex,vertexColors:true,roughness:.53,metalness:.19,side:T.DoubleSide});
}

function batches(root,material) {
  const parts=[];
  function add(g,col=0xffffff) {
    if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i));
    if(!g.attributes.normal)g.computeVertexNormals();
    const n=g.attributes.position.count;
    const uv=new Float32Array(n*2), colors=new Float32Array(n*3);
    const paint=new T.Color(col);
    for(let i=0;i<n;i++){
      paint.toArray(colors,i*3);uv[i*2]=2200/W;uv[i*2+1]=1-1232/H;
    }
    if(!g.userData.painted)g.setAttribute('uv',new T.BufferAttribute(uv,2));
    g.setAttribute('color',new T.BufferAttribute(colors,3));parts.push(g);
  }
  function surface(I,J,at,col,reverse=false){
    const v=[],uv=[],idx=[];
    for(let j=0;j<=J;j++)for(let i=0;i<=I;i++) {
      const [x,y,z,a=2200,b=1232]=at(i/I,j/J,i,j);
      v.push(x,y,z);uv.push(a/W,1-b/H);
      if(i&&j){
        const k=j*(I+1)+i,l=k-I-1;
        if(reverse)idx.push(l-1,k-1,l,k-1,k,l);else idx.push(l-1,l,k-1,k-1,l,k);
      }
    }
    const g=new T.BufferGeometry();g.setIndex(idx);
    g.setAttribute('position',new T.Float32BufferAttribute(v,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.userData.painted=true;add(g,col);
  }
  function rod(a,b,r,col,n=8,r2=r) {
    const start=new V(...a),end=new V(...b),d=end.clone().sub(start);
    const g=new T.CylinderGeometry(r2,r,d.length(),n);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),d.normalize()));
    add(g.translate(...start.lerp(end,.5).toArray()),col);
  }
  function ball(x,y,z,a,b,d,col,n=12){
    add(new T.SphereGeometry(1,n,Math.ceil(n*.65)).scale(a,b,d).translate(x,y,z),col);
  }
  function box(x,y,z,a,b,d,col,rx=0,ry=0,rz=0){
    add(new T.BoxGeometry(a,b,d).rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z),col);
  }
  function finish(name,shadow=true) {
    const geo=mergeGeometries(parts);
    const m=new T.Mesh(geo,material);m.name=name;
    m.castShadow=shadow;m.receiveShadow=shadow;
    root.add(m);return m;
  }
  return {add,ball,box,rod,surface,finish};
}

const navy=0x334d60, black=0x151b21, dark=0x22292e, metal=0x95a1a3, rubber=0x181b1c, leather=0x4e3223;
const markings=[0xfd3532,0x44ee9e];
function build(enemy,simple){
  const root=new T.Group();
  const key=enemy?'olive':'blue';
  if(!cache.has(key))cache.set(key,livery(enemy));
  const mat=cache.get(key);
  const paint=enemy?0x575b43:0x476980;
  const hull=batches(root,mat);
  // [longitudinal station, beam/2, height/2, vertical centre]
  const body=[
    [-3.37,.712,.714,-.015],[-3.352,.765,.765,-.015],[-3.30,.813,.813,-.015],
    [-3.231,.837,.836,-.015],[-3.12,.856,.852,-.015],[-2.53,.87,.863,-.015],
    [-2.2,.896,.89,-.015],[-2.17,.899,.892,-.015],[-2.167,.842,.835,-.015],
    [-2.125,.84,.835,-.015],[-2.109,.848,.843,-.015],[-1.71,.85,.866,-.015],[-1.29,.83,.883,-.015],[-1.14,.823,.886,-.014],
    [-.48,.775,.885,-.004],[.15,.739,.867,.016],[.72,.676,.837,.057],
    [1.06,.622,.797,.079],[1.70,.53,.712,.108],[2.26,.428,.595,.134],
    [2.98,.31,.455,.144],[3.46,.237,.371,.135],[4.06,.174,.274,.115],
    [4.42,.115,.179,.119],[4.68,.046,.087,.129],[4.75,.001,.001,.142]
  ];
  // Leave a genuine opening in the fuselage under the glazing.
  // Split the UV seam at the keel so the image never interpolates across it.
  function section(start,end,open=0) {
    for(const side of [-1,1])hull.surface(simple?10:30,end-start,(u,v,i,j)=>{
      const [z,w,h,y]=body[start+j],a=(open+u*(PI-open))*side;
      return [w*sin(a),h*cos(a)+y,z,bodyU(z),bodyV(a)];
    },0xffffff,side===1);
  }
  section(0,13); section(13,16,.545);section(16,body.length-1);
  hull.rod([0,-.015,-3.354],[0,-.015,-3.26],.719,black,simple?20:52,.712);
  hull.rod([0,-.015,-3.355],[0,-.015,-3.487],.29,0x49545b,24,.192);
  if(!simple) for(let j=0;j<9;j++) {
    const a=TAU*j/9,polar=(r,z)=>[r*sin(a),r*cos(a)-.015,z];
    hull.rod(polar(.215,-3.367),polar(.65,-3.367),.097,0x2b3238,9,.148);
    for(let k=0;k<5;k++) hull.rod(polar(.38+k*.05,-3.369),polar(.395+k*.05,-3.369),.132,0x596064,8);
    hull.rod([sin(a+.26)*.22,cos(a+.26)*.22,-3.474],polar(.57,-3.52),.012,metal);
  }
  hull.ball(0,.807,-2.84,.205,.084,.443,paint);
  hull.ball(0,.829,-3.18,.142,.044,.086,black);
  for(const s of [-1,1]) {
    hull.ball(.746*s,-.331,-2.14,.067,.117,.34,dark);
    hull.ball(.674*s,-.426,-1.65,.224,.336,.405,0x202529);
    if(!simple) {
      hull.rod([.813*s,-.3,-2.208],[.843*s,-.328,-1.926],.089,0x4d4943,14,.07);
      hull.rod([.84*s,-.328,-1.949],[.843*s,-.328,-1.919],.051,black,14);
      hull.rod([.729*s,-.691,-2.1],[.757*s,-.691,-1.842],.036,0x676463,12);
    }
  }
  // Airfoils with a rounded leading edge, thin trailing edge and dihedral.
  const wingX=[.512,.802,1.25,1.57,2.05,2.6,3.08,3.55,3.55,4.18,4.77,5.08,5.27,5.43,5.54,5.54,5.67,5.751,5.796,5.81];
  function outline(x){
    const k=Math.max(0,(x-4.97)/.84);
    const fall=sqrt(Math.max(0,1-k*k));
    const mid=-.521+x*.034;
    const width=(1.325-.067*x)*fall;
    return [mid-width,mid+width];
  }
  const hinge=.182;
  function wingPoint(x,z,face,s){
    const [le,te]=outline(x),c=te-le,f=T.MathUtils.clamp((z-le)/(c||1),0,1);
    const thick=c*5*(.169-.009*x)*(.2969*sqrt(f)-.126*f-.3516*f*f+.2843*f**3-.1036*f**4);
    const base=-.175+.075*x;
    const y=base+.036*c*f*(1-f)+face*thick-.045*(z+.52);
    return [s*x,y,z,wingU(s*x),1280+(face<0?576:0)+wingV(z)];
  }
  for (const s of [-1,1]) {
    const aileron=simple?hull:batches(root,mat);
    for (const face of [-1,1]) {
      hull.surface(wingX.length-1,simple?7:16,(u,v,i)=>{
        const x=wingX[i], [le,te]=outline(x);
        const end=(!simple&&i>=8&&i<15)?Math.min(hinge,te):te;
        const z=le+(end-le)*(.5-.5*cos(v*PI));
        return wingPoint(x,z,face,s);
      },0xffffff,face*s>0);
      if(!simple) aileron.surface(6,5,(u,v,i)=>{
        const x=wingX[i+8],[le,te]=outline(x),z=hinge+.002+v*(te-hinge-.002);
        const point=wingPoint(x,z,face,s);
        point[1]-=.15;point[2]-=hinge;
        return point;
      },0xffffff,face*s>0);
    }
    if(!simple) {
      const a=aileron.finish(s<0?'leftAileron':'rightAileron');
      a.position.set(0,.15,hinge);
    }
    // Transparent acrylic navigation caps at the span ends.
    hull.ball(5.74*s,.267,-.455,.061,.052,.132,markings[s<0?0:1],10);
    if(!simple) {
      const light=new T.Mesh(new T.SphereGeometry(.042,8,6),new T.MeshBasicMaterial({color:markings[s<0?0:1],toneMapped:false}));
      light.position.set(5.787*s,.27,-.45);root.add(light);
      hull.rod([s*5.082,.239,-1.057],[s*5.082,.246,-1.908],.016,metal);
      hull.rod([s*5.082,.243,-1.697],[s*5.082,.246,-1.925],.009,black);
    }
  }
  // Tailplane and curved fin. Keep their thickness when seen from directly aft.
  const fin=[
    [-.095,3.8,4.55],[.047,3.42,4.76],[.12,3.22,4.803],[.26,3.133,4.814],
    [.47,3.004,4.804],[.55,3.061,4.799],[.634,3.219,4.79],[.744,3.346,4.775],
    [.964,3.429,4.754],[1.23,3.52,4.711],[1.428,3.621,4.663],
    [1.579,3.752,4.576],[1.674,3.868,4.473],[1.737,4.004,4.33],[1.765,4.17,4.17]
  ];
  const elevator=simple?hull:batches(root,mat);
  for(const s of [-1,1]){
    hull.surface(simple?5:12,fin.length-1,(u,v,i,j)=>{
      const [y,le,te]=fin[j],f=.5-.5*cos(PI*u),z=le+(te-le)*f;
      const x=(te-le)*(.004+.057*sqrt(Math.max(0,sin(f*PI)))*(1.47-.94*f));
      return [s*x,y,z,1920+finU(z),finV(y)+(s>0?592:0)];
    },0xffffff,s>0);
    const xs=[0,.175,.58,1.15,1.51,1.69,1.805,1.903,1.958,1.988,2.001];
    for(const face of [-1,1]) {
      for (const aft of [0,1]) {
        (aft?elevator:hull).surface(xs.length-1,simple?3:7,(u,v,i)=>{
          const x=xs[i],w=(.823-.154*x)*sqrt(Math.max(0,1-(x/2.001)**5));
          const le=3.692-w,te=3.692+w*.83;
          const z=aft?3.692+(.006+w*.83*v):le+w*v;
          const f=(z-le)/(te-le||1);
          const y=.197+.018*x+face*(.005+w*.101*sqrt(Math.max(0,sin(f*PI)))*(1.45-f));
          return [s*x,y-(aft&&!simple?.214:0),z-(aft&&!simple?3.692:0),wingU(s*(1.39+x*.85)),1280+(face<0?576:0)+wingV(z-4.2)];
        },0xffffff,s*face>0);
      }
    }
  }
  if(!simple)elevator.finish('elevator').position.set(0,.214,3.692);

  // Greenhouse. The crown is gently curved across each window.
  const stations=[
    [-1.246,.446,.844,.717],[-.811,.444,1.214,.705],[-.584,.446,1.276,.698],
    [-.095,.438,1.295,.716],[.412,.407,1.262,.727],[.708,.377,1.148,.746],[1.012,.349,.84,.744]
  ];
  const glassPoints=[[-1,0],[-.94,.656],[-.777,.89],[-.4,.972],[0,1],[.4,.972],[.777,.89],[.94,.656],[1,0]];
  const cage=(j,i)=>{
    const [z,w,top,h]=stations[j], [dx,dy]=glassPoints[i];
    return [dx*w,h+(top-h)*dy,z];
  };
  const windows=batches(root,new T.MeshStandardMaterial({color:0x739aac,metalness:.47,roughness:.15,opacity:.44,transparent:true,depthWrite:false,side:T.DoubleSide}));
  windows.surface(8,6,(u,v,i,j)=>cage(j,i),0xffffff,true);
  windows.finish('glass',false);
  const frame=simple?paint:0x192626;
  function fasteners(a,b,r){
    const start=new V(...a),end=new V(...b),d=start.distanceTo(end);
    for(let n=0,N=Math.max(2,Math.ceil(d/.073));n<N;n++){
      const p=start.clone().lerp(end,(n+.5)/N);
      const facing=new V(0,1.035,-.14).sub(p).normalize();
      const contact=p.clone().addScaledVector(facing,r*.96);
      hull.ball(...contact.toArray(),.004,.004,.004,0x525955,6);
    }
  }
  for(const j of [0,1,2,4,5,6]) {
    if(simple&&[2,5].includes(j))continue;
    for(let i=0;i<8;i++){
      const r=[0,1,4].includes(j)?.027:.019;
      hull.rod(cage(j,i),cage(j,i+1),r,frame,simple?4:8);
      if(!simple&&i>0)hull.ball(...cage(j,i),r,r,r,frame,8);
      if(!simple&&j<3)fasteners(cage(j,i),cage(j,i+1),r);
    }
  }
  for(const i of [0,2,6,8])for(let j=0;j<6;j++){
    const r=[0,8].includes(i)?.035:.019;
    hull.rod(cage(j,i),cage(j+1,i),r,frame,simple?4:8);
    if(!simple&&j<3)fasteners(cage(j,i),cage(j+1,i),r);
  }
  for(const s of [-1,1]) {
    hull.rod([s*.45,.714,-1.134],[s*.376,.738,.755],.033,navy);
    hull.box(.386*s,.54,-.147,.059,.356,1.564,0x25313a);
  }
  hull.box(0,.416,-.115,.828,.086,1.68,black);
  hull.box(0,.657,-.796,.796,.351,.114,0x1a2328);
  hull.box(0,.744,-.925,.792,.139,.273,0x24313a);
  hull.rod([-.401,.824,-.896],[.401,.824,-.896],.055,0x344047);
  hull.box(0,.305,-.759,.799,.301,.085,0x1a2328);
  for(let side of [-1,1]){
    hull.box(.418*side,.456,-.418,.107,.326,.651,0x31413e);
    hull.box(.414*side,.598,-.228,.082,.048,.323,0x12191a);
    hull.box(.417*side,.622,-.228,.005,.003,.278,metal);
    hull.box(.401*side,.57,-.557,.082,.073,.255,0x182924);
    for(let i=0;i<4;i++){
      hull.rod([.393*side,.609,-.495-i*.064],[.39*side,.656,-.484-i*.064],.011,metal);
      hull.ball(.39*side,.656,-.484-i*.064,.013,.013,.013,i===0?0xac2814:0x222321,6);
    }
  }
  hull.rod([-.359,.808,-.786],[.359,.808,-.786],.049,0x36251c,16);
  if(!simple){
    for(let i=-7;i<=7;i++){
      hull.ball(i*.047,.815,-.738,.004,.004,.004,0x837761,8);
      hull.ball(i*.047,.504,-.736,.005,.005,.005,0x8e8679,8);
    }
    for(const s of [-1,1]){
      hull.box(s*.378,.646,-.735,.031,.275,.019,0x252c2d);
      for(let k=0;k<6;k++)hull.ball(s*.375,.566+.04*k,-.724,.006,.006,.006,metal,8);
    }
  }
  const pilot=batches(root,mat);
  pilot.box(0,.655,.288,.534,.474,.137,dark);
  pilot.ball(0,.833,.263,.14,.158,.115,leather);
  pilot.ball(0,.724,-.017,.28,.247,.19,0x635841);
  pilot.ball(0,.787,-.086,.222,.113,.199,0xc69643);
  pilot.ball(0,.986,-.091,.135,.173,.143,0x8c583c,18);
  pilot.ball(0,1.049,-.072,.147,.144,.149,leather,15);
  pilot.ball(0,1.051,-.196,.137,.054,.052,black);
  for(const s of [-1,1]){
    pilot.ball(.141*s,1.021,-.073,.032,.076,.068,dark);
    pilot.ball(.157*s,1.021,-.073,.025,.054,.052,0x514937);
    pilot.ball(.064*s,1.048,-.223,.056,.039,.034,0x50646a);
  }
  pilot.finish('pilot');
  hull.rod([0,.829,1.072],[0,1.681,1.233],.042,paint,8,.014);
  hull.rod([0,1.674,1.233],[0,1.807,4.066],.004,black,5);
  hull.rod([0,1.684,4.032],[0,1.812,4.068],.013,metal);
  hull.finish('airframe');

  // Each strut folds in as one articulated assembly.
  for(const s of [-1,1]){
    const gear=batches(root,mat);
    const hub=[.502*s,-.804,0];
    const wheel=new T.TorusGeometry(.269,.092,simple?6:12,simple?16:32);
    wheel.rotateY(PI/2).translate(...hub);gear.add(wheel,rubber);
    gear.rod([.434*s,-.804,0],[.584*s,-.804,0],.204,0x45484b,20);
    gear.rod([.566*s,-.804,0],[.587*s,-.804,0],.16,0x98a4a8,20);
    gear.rod([.409*s,-.804,0],[.598*s,-.804,0],.086,paint,18);
    gear.rod([.409*s,-.804,0],[.605*s,-.804,0],.037,metal);
    if(!simple)for(let k=0;k<8;k++)
      gear.ball(.588*s,-.804+.129*cos(k*PI/4),.129*sin(k*PI/4),.007,.022,.022,dark,6);
    for(const z of [-.315,.291]){
      gear.rod([-.135*s,.008,z],[.416*s,-.798,.002],.039,dark);
      gear.rod([.216*s,.011,z*.77],[.389*s,-.44,0],.041,0x616868);
    }
    gear.rod([.36*s,.102,-.01],[.4*s,-.822,0],.065,metal);
    gear.rod([.36*s,.167,-.01],[.38*s,-.426,0],.083,0x495960);
    gear.rod([-.166*s,.009,.275],[.441*s,-.689,-.002],.021,metal);
    gear.rod([.132*s,-.327,0],[.39*s,-.47,0],.044,black);
    const leg=gear.finish(s<0?'portGear':'starGear');leg.position.set(.439*s,-.485,-1.65);
  }
  const tail=batches(root,mat);
  tail.rod([0,.085,-.014],[0,-.288,.121],.041,metal);
  for(const s of [-1,1])tail.rod([.039*s,-.213,.093],[.059*s,-.319,.198],.023,paint);
  tail.add(new T.TorusGeometry(.098,.045,8,16).rotateY(PI/2).translate(0,-.319,.198),rubber);
  tail.rod([-.062,-.319,.198],[.062,-.319,.198],.065,metal,16);
  tail.finish('tailwheel').position.set(0,-.178,3.602);
  const prop=batches(root,mat);
  prop.rod([0,0,.023],[0,0,-.155],.161,0x9ea5a2,24,.131);
  prop.ball(0,0,-.166,.131,.131,.131,0x989d98,18);
  for(let i=0;i<3;i++) {
    const a=i*TAU/3;
    const local=(x,y,z)=>[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),z];
    prop.rod(local(0,.087,-.064),local(0,.304,-.064),.073,metal,10,.045);
    const shape=[[.215,.043],[.31,.053],[.499,.093],[.723,.115],[1.093,.108],
      [1.318,.088],[1.389,.082],[1.445,.067],[1.474,.044],[1.488,.001]];
    for(const [lo,hi,tint] of [[0,6,black],[6,9,0xe8ae34]])prop.surface(8,hi-lo,(u,v,k,j)=>{
      const [y,w]=shape[lo+j],x=w*cos(u*TAU),z=.017*sin(u*TAU)-.065 + x*(.9-.521*y);
      return local(x+.033*(y-.3),y,z);
    },tint,true);
  }
  prop.finish('propeller').position.set(0,-.015,-3.505);
  // Rotational shutter blur is drawn on a disc independent of frame rate.
  if(!cache.has('blur')){
    const bmp=document.createElement('canvas');bmp.width=bmp.height=512;
    const c=bmp.getContext('2d');c.translate(256,256);
    for(let k=0;k<350;k++){
      const t=(k-.5)*TAU/350;
      c.strokeStyle=k%2?'#1720261a':'#25282810';c.lineWidth=1.2;
      c.beginPath();c.arc(0,0,36+216*k/350,0,TAU);c.stroke();
      if(k>324){c.strokeStyle='#f3b43c1e';c.stroke()}
      for(let i=0;i<3;i++){
        const a=i*TAU/3+.006*k;
        c.beginPath();c.moveTo(0,33);
        c.lineTo(241*cos(a),241*sin(a));c.strokeStyle='#19202002';c.lineWidth=1;c.stroke();
      }
    }
    const tex=new T.CanvasTexture(bmp);tex.colorSpace=T.SRGBColorSpace;cache.set('blur',tex);
  }
  const blur=new T.Mesh(new T.PlaneGeometry(3.02,3.02),new T.MeshBasicMaterial({
    map:cache.get('blur'),transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true
  }));
  blur.name='blur';blur.position.set(0,-.015,-3.581);root.add(blur);
  return root;
}

// The panel lives inside the cockpit, so the needles remain aligned when the
// camera vibrates or the player's head moves. Keep the static artwork cached.
function dashboard(group) {
  const back=document.createElement('canvas');
  back.width=1024;back.height=476;
  let c=back.getContext('2d');
  const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  const disk=(x,y,r,color)=>{
    c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=color;c.fill()
  };
  const text=(message,x,y,size,color='#ede3c6')=>{
    c.textBaseline='middle';c.textAlign='center';c.font='bold '+size+'px Arial';c.fillStyle=color;c.fillText(message,x,y)
  };
  const panel=c.createLinearGradient(0,0,0,476);
  panel.addColorStop(0,'#131616');panel.addColorStop(.2,'#404442');panel.addColorStop(1,'#1b211e');
  box(0,0,1024,476,panel);
  const inset=c.createLinearGradient(0,-98,0,98);
  inset.addColorStop(0,'#8d9591');inset.addColorStop(.32,'#292b2d');inset.addColorStop(.78,'#16181a');inset.addColorStop(1,'#74786c');
  const dials=[
    [112,131,86,'RPM','× 100',30],[307,131,98,'AIR SPEED','KM/H',600],
    [512,131,98,'ATTITUDE','',0],[717,131,98,'ALT','METRES',1000],[912,131,86,'CLIMB','M/S',50],
    [112,344,80,'OIL','TEMP',120],[307,344,90,'MANIFOLD','PRESS',60],
    [512,344,94,'COMPASS','',360],[717,344,90,'TURN','RATE',10],[912,344,80,'FUEL','',100]
  ];
  dials.forEach(([x,y,r,title,units,max],k)=>{
    c.save();c.translate(x,y);c.scale(r/100,r/100);
    disk(0,5,102,'#080e0e');disk(0,0,100,inset);disk(0,0,95,'#181b1b');
    disk(0,0,89,'#66706c');disk(0,0,86,'#0c1214');
    for(let j=0;j<4;j++){
      c.rotate(PI/2);disk(76,76,7,'#191d1d');disk(76,76,5,'#8b9692');box(72,75,9,2,'#242424');
    }
    if(max){
      const n=(k===1||k===0||k===5)?6:k===7?12:10;
      for(let i=0;i<=n*5;i++){
        const a=(k===3||k===7)?i*TAU/(5*n):(2*i/(5*n)-1)*PI*.813;
        c.save();c.rotate(a);box(-1.4,-81,2.8,i%5?7:14,'#ece8dc');c.restore();
        if(i%5===0&&(!(k===3||k===7)||i<n*5)){
          const val=(k===3)?i/5:(k===4||k===8)?max*(i*2/(n*5)-1):max*i/(n*5);
          text(Math.round(val),55*sin(a),-55*cos(a),k===7?11:14);
        }
      }
      text(title,0,-17,11);text(units,0,19,10,'#b8b9ad');
    }else{
      for(let i=-6;i<=6;i++){
        c.save();c.rotate(i*PI/12);box(-1.4,-81,2.8,i%2?4:8,'#ece8dc');c.restore();
      }
    }
    c.restore();
  });
  box(389,444,246,25,'#101517');text('WILDCAT     •     No. 017',512,457,17);
  text('B A N K',512,21,12);
  const image=back.cloneNode();c=image.getContext('2d');
  const map=new T.CanvasTexture(image);map.colorSpace=T.SRGBColorSpace;
  map.generateMipmaps=false;map.minFilter=T.LinearFilter;
  const screen=new T.Mesh(new T.PlaneGeometry(.711,.331),new T.MeshBasicMaterial({map,toneMapped:false}));
  screen.name='instruments';screen.position.set(0,.626,-.727);group.add(screen);
  let updated=-10;
  function refresh(t,power,data={}){
    if(Math.abs(t-updated)<1/20)return;
    updated=t;c.drawImage(back,0,0);
    const bank=data.bank||0,climb=data.climb??data.vs??0;
    const values=[6+power*21,(data.speed||0)*3.6,0,(data.altitude??data.pos?.y??0)%1000,climb,
      70+power*24,15+power*34,(data.heading??data.yaw??0)*180/PI,Math.sin(bank)*8,83];
    dials.forEach(([x,y,r,title,units,max],k)=>{
      c.save();c.translate(x,y);c.scale(r/100,r/100);
      if(max){
        const value=values[k];
        const j=(k===4||k===8)?value/max:(value/max*2-1);
        const a=(k===3||k===7)?value/max*TAU:T.MathUtils.clamp(j,-1,1)*PI*.813;
        c.rotate(a);box(-2.3,-73,4.6,91,'#e8dbc0');box(-1.8,-76,3.6,14,'#f5f0dd');
        disk(0,0,9,'#535959');disk(0,0,5,'#262629');box(-4,-1,8,2,'#050607');
      } else {
        c.save();c.beginPath();c.arc(0,0,72,0,TAU);c.clip();c.rotate(-bank);
        const horizon=T.MathUtils.clamp(data.pitch||0,-.85,.85)*75;
        box(-88,-110,176,110+horizon,'#486579');box(-88,horizon,176,160,'#5d4334');
        box(-80,horizon-1,160,2,'#eee7d9');
        for(let i=-3;i<=3;i++)box(-14,horizon+i*14,28,1,'#e4e3c4');
        c.restore();
        box(-50,-2,41,4,'#ffb521');box(9,-2,41,4,'#ffb521');disk(0,0,4,'#ffb521');
      }
      c.restore();
    });
    map.needsUpdate=true;
  }
  refresh(0,0);
  return refresh;
}

export function makeAircraft({enemy=false,simple=false}={}){
  const key=(enemy?'rival':'player')+(simple?'Small':'Large');
  if(!cache.has(key))cache.set(key,build(enemy,simple));
  const group=cache.get(key).clone();
  const get=name=>group.getObjectByName(name);
  const prop=get('propeller'),blur=get('blur'),gearL=get('portGear'),gearR=get('starGear'),wheel=get('tailwheel');
  const left=get('leftAileron'),right=get('rightAileron'),tail=get('elevator');
  const panel=simple?null:dashboard(group);
  prop.material=prop.material.clone();
  prop.material.transparent=true;
  prop.material.forceSinglePass=true;
  prop.material.depthWrite=false;
  blur.material=blur.material.clone();
  let prev=0, cockpit=false;
  group.userData.eye=new V(0,1.035,-.14);
  group.userData.setCockpit=(inside)=>{
    cockpit=inside;
    get('pilot').visible=get('glass').visible=!inside;
  };
  group.userData.animate=(t=0,power=0,gear=1,roll=0,pitch=0,telemetry)=>{
    if(cockpit&&panel)panel(t,power,telemetry);
    const dt=Math.max(0,Math.min(.1,t-prev));prev=t;
    prop.rotation.z-=(9+power*94)*dt;
    blur.rotation.z=prop.rotation.z*.66;
    const parked=simple&&t===0&&power===0;
    prop.material.opacity=parked?1:(cockpit?.039:.125)+Math.pow(1-power,4)*(cockpit?.07:.314);
    blur.visible=!parked;
    blur.material.opacity=cockpit?.52:1;
    const fold=1-gear, bow=sin(PI*fold);
    // Draw the wheels up into the flank recesses while keeping their axles
    // close to level. The visible sidewalls sit just proud of the fuselage.
    gearL.rotation.z=-.18*bow;gearR.rotation.z=.18*bow;
    gearL.position.y=gearR.position.y=-.485+fold*.842;
    gearR.position.x=.439-.198*fold-.093*bow;
    gearL.position.x=-gearR.position.x;
    gearL.visible=gearR.visible=!simple||gear>.025;
    wheel.rotation.x=-fold*1.57;wheel.visible=gear>.06;
    if(!simple){
      left.rotation.x=.32*roll;right.rotation.x=-.32*roll;tail.rotation.x=-.35*pitch;
    }
  };
  group.userData.animate();
  return group;
}
