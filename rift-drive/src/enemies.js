import * as THREE from 'three';

// A rigid link uses one mesh for its alloy surfaces and another for hot surfaces.
// Geometry is baked at assembly time so the articulated models remain inexpensive.
const { sin, cos, PI } = Math, TAU = 2 * PI;
const black = 0x10111a, carbon = 0x212330, hull = 0x343748, steel = 0x595e70;
const edge = 0x9b9fae, wine = 0x751a2a, red = 0xb42b2c, brass = 0xe08c56;
const hot = -0xff330b, ember = -0xff1806, white = -0xffdf94;
const group = (parent,x=0,y=0,z=0) => {
  const g = new THREE.Group();
  parent?.add(g);
  g.position.set(x,y,z);
  return g;
};
const mirror = (parent,s,...origin) => {
  const g = group(parent,...origin); g.scale.x = s; return g;
};

let flareTexture;
function glow(parent,x,y,z,size) {
  if (!flareTexture) {
    const n = 96, data = new Uint8Array(n*n*4);
    for (let i = 0; i < n*n; i++) {
      const d = Math.hypot((i%n+.5)/n-.5, (Math.floor(i/n)+.5)/n-.5)*2;
      data.set([255,255,255,255*Math.pow(Math.max(0,1-d),3.3)],i*4);
    }
    flareTexture = new THREE.DataTexture(data,n,n);
    flareTexture.magFilter = THREE.LinearFilter;
    flareTexture.needsUpdate = true;
  }
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map:flareTexture, color:0xff3914, depthWrite:false, blending:THREE.AdditiveBlending, toneMapped:false
  }));
  sprite.position.set(x,y,z);
  sprite.scale.setScalar(size);
  parent.add(sprite);
  return sprite;
}

function forge() {
  const root = group();
  const armor = new THREE.MeshStandardMaterial({ vertexColors:true, metalness:.59, roughness:.39 });
  const light = new THREE.MeshBasicMaterial({ vertexColors:true, toneMapped:false });
  const bins = new Map();
  const v = new THREE.Vector3(), q = new THREE.Quaternion(), color = new THREE.Color();
  function bake(g,parent,c,x,y,z,rx=0,ry=0,rz=0) {
    if (!bins.has(parent)) bins.set(parent,[{p:[],c:[]},{p:[],c:[]}]);
    const bin = bins.get(parent)[+(c<0)], attr = g.attributes.position;
    color.setHex(Math.abs(c));
    q.setFromEuler(new THREE.Euler(rx,ry,rz));
    for(let i=0,n=g.index?.count??attr.count; i<n; i++){
      v.fromBufferAttribute(attr,g.index?g.index.getX(i):i).applyQuaternion(q);
      bin.p.push(x+v.x,y+v.y,z+v.z);
      bin.c.push(color.r,color.g,color.b);
    }
    g.dispose();
  }
  // Faceted armor pressed from octagonal cross-sections, ordered bottom to top.
  function shell(parent,c,x,y,z,sections,rx,ry,rz) {
    const pos=[], idx=[];
    for (const [h,w,d,dx=0,dz=0,k=.28] of sections) {
      const n=pos.length/3, a=w*.5, b=d*.5, l=a*(1-k), r=b*(1-k);
      pos.push(-l+dx,h,b+dz,l+dx,h,b+dz,a+dx,h,r+dz,a+dx,h,-r+dz,
               l+dx,h,-b+dz,-l+dx,h,-b+dz,-a+dx,h,-r+dz,-a+dx,h,r+dz);
      if (n) for (let j=0;j<8;j++) {
        const A=n+j, B=n+(j+1)%8;
        idx.push(A-8,B-8,A, A,B-8,B);
      }
    }
    const last=pos.length/3-8;
    for (let i=1;i<7;i++) idx.push(0,i+1,i,last,last+i,last+i+1);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geo.setIndex(idx);
    bake(geo,parent,c,x,y,z,rx,ry,rz);
  }
  function block(parent,c,x,y,z,w,h,d,...rot) {
    const b=Math.min(w,h,d)*.095;
    shell(parent,c,x,y,z,[[-h/2,w-2*b,d-2*b,0,0,.19],[-h/2+b,w,d,0,0,.19],
      [h/2-b,w,d,0,0,.19],[h/2,w-2*b,d-2*b,0,0,.19]],...rot);
  }
  function bar(parent,c,x,y,z,w,h,d,...rot) {
    bake(new THREE.BoxGeometry(w,h,d),parent,c,x,y,z,...rot);
  }
  function disc(parent,c,x,y,z,r,d,rx=PI/2,ry=0,rz=0,n=12) {
    bake(new THREE.CylinderGeometry(r,r,d,n),parent,c,x,y,z,rx,ry,rz);
  }
  function rim(parent,c,x,y,z,r,b,n=24) {
    bake(new THREE.TorusGeometry(r,b,6,n),parent,c,x,y,z);
  }
  function finish() {
    for (const [p, pair] of bins) pair.forEach((bin,i)=>{
      if(!bin.p.length)return;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(bin.p,3));
      g.setAttribute('color',new THREE.Float32BufferAttribute(bin.c,3));
      if(!i)g.computeVertexNormals();
      const mesh = new THREE.Mesh(g,i?light:armor);
      mesh.castShadow = mesh.receiveShadow = !i;
      p.add(mesh);
    });
    bins.clear();
  }
  function heat(hit,charge,phase,dead,time) {
    const pulse=.07*sin(time*5)+.04*sin(time*9);
    armor.emissive.setRGB(hit*1.45+.019*phase+.031*charge, .32*hit,.15*hit);
    const k=(1+pulse+phase*.3+charge*1.3)*(1-dead);
    light.color.setRGB(1.55*k,1.26*k+charge*2,1.18*k+charge*6);
    armor.color.setScalar(1-dead*.72);
  }
  return {root,block,bar,shell,disc,rim,heat,finish};
}

export function createTitan(){
  const {root,block,bar,shell,disc,rim,heat,finish} = forge();
  const hips=group(root,0,23.5,0), body=group(hips,0,1,0), neck=group(body,0,18.5,2);
  const core=group(body,0,11.5,6.3), rotor=group(core,0,0,.7);
  const limbs=[];
  // Central spine, oil-black hydraulics, interlocking torso plates.
  shell(hips,carbon,0,0,0,[[-3.5,6,5],[-1.2,13,7],[1.3,14,7],[3,9,6]]);
  shell(hips,steel,0,0,3,[[-4,2.2,1.9],[-1.1,5.2,3.3],[1.5,6,2.7]]);
  shell(hips,black,0,0,4.45,[[-2.7,.25,.2],[.5,4.4,1]]);
  bar(hips,hot,0,0,4.94,2.1,.22,.2);
  disc(body,black,0,4,0,4.1,9,0);
  for(let i=0;i<5;i++){
    disc(body,i%2?carbon:hull,0,1+i*1.28,0,4.65+i*.13,1,0);
    disc(body,ember,0,1.32+i*1.28,0,4.4+i*.13,.92,0);
  }
  shell(body,hull,0,11,0,[[-5,10,8],[-1,18,12],[4.4,23,11.6],[6.5,18,9],[7.6,10,8]]);
  shell(body,black,0,11,4,[[-5,6,3],[0,14,5],[3,15,4],[5,9,3]]);
  shell(body,carbon,0,12,-5,[[-7,7,2],[-3,14,6],[4,15,6],[7,10,3]]);
  for(let i=0;i<6;i++) block(body,i===0?steel:hull,0,7+i*1.9,-7.8,6,1.3,1.4,-.19);

  // A turbine encircles the target. Its refractory center stays bright in silhouette.
  disc(core,black,0,0,0,5.3,2,PI/2,0,0,24);
  rim(core,steel,0,0,.58,5,.39);
  rim(core,ember,0,0,.76,4.58,.2);
  disc(core,wine,0,0,.95,3.65,.23,PI/2,0,0,24);
  rim(core,hot,0,0,1.04,3.25,.34);
  rim(core,black,0,0,1.29,2.68,.28);
  disc(core,hot,0,0,1.43,2.36,.6,PI/2,0,0,16);
  disc(core,white,0,0,1.78,1.58,.29);
  for(let i=0;i<16;i++){
    const a=i*TAU/16;
    block(rotor,i%2?steel:hull,4.04*cos(a),4.04*sin(a),.47,1.62,1.15,.9,0,-.18,a+.34);
    bar(rotor,i%4?ember:white,4.1*cos(a),4.1*sin(a),.99,.87,.21,.13,0,-.18,a+.34);
  }
  const flare=glow(core,0,0,2.4,21);
  const glare=glow(neck,0,3.8,4.1,10); glare.scale.y=4;
  disc(body,steel,0,18,1,3.15,3,0);
  // A split crown and inset, downturned visor.
  shell(neck,carbon,0,3,0,[[-3.7,2,2.4,0,1],[-1.2,6.5,6],[2.6,7.3,6.4],[4.1,5.7,4.5]]);
  shell(neck,black,0,3.3,2.85,[[-3.3,1.9,2],[-.64,5.1,2.4],[2,6.4,1.2]]);
  shell(neck,steel,0,3.7,3.45,[[-3.6,.6,.53,0,.44],[-1.3,1.56,1.1],[.2,.6,.44]]);
  shell(neck,red,0,6,2.2,[[-2,.26,1.3,0,1],[.4,1.58,3.6],[4,.12,1,0,-1.9]]);

  for(const s of [-1,1]){
    const face=mirror(neck,s), chest=mirror(body,s), hip=mirror(hips,s);
    shell(face,hull,2.4,3,2.6,[[-2.9,.6,1.2,-.62,.34],[-.8,1.2,2.3,.18],[.4,1.5,2,.59]]);
    block(face,hot,1.44,3.76,3.98,2.96,.69,.34,0,.08,.29);
    bar(face,white,1.14,3.72,4.19,1.87,.18,.08,0,.08,.29);
    block(face,hull,1.94,5.18,3.43,4.2,1.59,1.74,0,.12,.29);
    disc(face,steel,3.16,3.25,-.36,2,1.4,0,0,PI/2);
    disc(face,black,3.53,3.25,-.36,1.36,1.29,0,0,PI/2);
    shell(face,wine,3.2,5,.54,[[-2,1.8,3.9],[1.2,2.66,3.45,1],[4,1.66,2,2.4,-.46],[10.4,.15,.16,3.5,-1.1]]);
    shell(face,hot,3.24,5,2.32,[[-.3,.52,.34,.62],[2,.54,.26,1.43,-.18],[7.9,.06,.1,3.09,-2.21]]);
    // Mantle, layered rib plates, and back-mounted heat exchangers.
    shell(chest,steel,6.1,14,4.2,[[-4,5,2,-.4,1],[-1,10,4.4,1.96],[2.4,12,5,1],[4,8,3,.34,-.4]],0,.17);
    block(chest,black,8.35,15.1,6.4,7.8,1.52,1,0,.18,.42);
    bar(chest,hot,8.35,15.1,6.95,7.7,.51,.29,0,.18,.42);
    block(chest,carbon,7.9,16.65,5.9,9.5,1.38,2.3,0,.2,.42);
    for(let j=0;j<4;j++){
      const x=3+j*1.06,y=3.5+j*1.74;
      block(chest,j%2?carbon:hull,x,y,4.32,5.2,1.81,2.67,0,.38,.57);
      bar(chest,j%2?ember:steel,x,y-.54,5.64,4,.19,.2,0,.38,.57);
    }
    block(chest,black,6.9,14.5,-6.3,5.4,13,5,-.18,0,-.14);
    for(let j=0;j<7;j++){
      block(chest,hull,6.65+j*.19,9.22+j*1.62,-8.35-j*.26,5.1,1.12,1.7,.1,0,-.14);
      bar(chest,hot,6.65+j*.19,9.85+j*1.62,-8.65-j*.26,3,.22,.42,0,0,-.14);
    }
    const fin=group(chest,8.91,17.41,-6.33);
    shell(fin,carbon,0,0,0,[[-2,6,5],[4.8,5.46,4.55,1.3,-1],[14.9,2.31,2.6,2.9,-4.2],[20,.09,.16,4,-6.9]]);
    shell(fin,wine,0,2,2.2,[[-2,4,3],[4.8,3,2,1.31,-1.4],[14,.14,.3,3.21,-5.29]]);
    bar(fin,hot,2,9,-.4,.55,9,.42,-.32,0,-.21);
    // The shoulder shell rides above the upper arm, independently of elbow flex.
    const spaulder=group(chest,13.8,16,0);
    shell(spaulder,carbon,0,0,0,[[-4,8,6],[-2,13,11],[3,15,12,.9],[6.5,10,9,1.92]]);
    shell(spaulder,wine,0,0,1.19,[[-3.2,6,6,1.8],[2.44,14,11,.25],[5,15,10,2],[9.1,3,5,6.4,-1.7],[12.8,.1,.17,9.6,-4]]);
    shell(spaulder,hull,0,0,4.2,[[-3,6,3,2,.56],[2,13,6,.65],[4.55,12,6,1.6],[8.55,.4,.8,7.91,-2]]);
    block(spaulder,black,1.62,2.8,7.18,10,1.87,.95,0,.025,.24);
    for(let i=0;i<5;i++){
      bar(spaulder,ember,-1.85+i*1.74,1.96+i*.42,7.79-i*.045,1.16,.69,.24,0,.025,.24);
    }
    block(spaulder,red,2.31,4.38,7.02,11.41,.67,.75,0,.095,.24);
    bar(spaulder,edge,1.36,1.71,7.53,9.86,.16,.35,0,.025,.24);
    for(let j=0;j<3;j++) bar(spaulder,steel,4.48+j*.66,.74+j*.16,7.02,.34,1.62,.25,-.14,0,-.38);
    disc(spaulder,carbon,1.29,-.21,6.85,.97,.49);
    disc(spaulder,brass,1.29,-.21,7.14,.62,.17,PI/2,0,0,6);
    disc(spaulder,black,1.29,-.21,7.25,.37,.13,PI/2,0,0,6);
    for(let i=0;i<3;i++){
      block(spaulder,i===0?steel:carbon,6.8+i*.42,-.1-i*1.77,.9,3.9,2.93,10-i*.46,0,0,.48);
    }
    const arm=group(chest,14.9,14,0), elbow=group(arm,0,-9.9,0), palm=group(elbow,0,-10.7,0);
    disc(arm,black,0,-2,0,3.5,8.4,0);
    shell(arm,hull,0,-4,0,[[-4,5.83,6],[-.41,8.9,9],[2.3,8.9,8.7],[3.74,6,6]]);
    block(arm,carbon,0,-4.15,3.89,6.5,5.3,2.3,.22);
    for(let i=0;i<3;i++) block(arm,i===0?steel:carbon,0,-4.7-i*1.03,4.9-i*.21,4.9,.56,.73,.24);
    disc(elbow,black,0,0,0,3,7.1,0,0,PI/2);
    disc(elbow,steel,3.5,0,0,2.4,1,0,0,PI/2);
    disc(elbow,ember,4.1,0,0,1.4,.3,0,0,PI/2);
    shell(elbow,carbon,0,-5.1,0,[[-5.2,5.9,6.1],[-3,7.6,8.7],[2,9.1,9.4],[4,6.2,7.8]]);
    shell(elbow,hull,1,-5,3.1,[[-4.8,3,2,-.48],[-2,7.2,4],[3.5,8.8,5,0,-.63],[5,6.6,3,.7,-1.33]]);
    block(elbow,black,.79,-4.51,5.1,3.74,6.86,.67,-.07,0,-.14);
    block(elbow,steel,3.26,-4.51,5.1,.58,7.4,.63,-.07,0,-.14);
    for(let i=0;i<4;i++) bar(elbow,hot,.51+.19*i,-6.58+1.28*i,5.58-.08*i,2.41,.51,.17,-.07,0,-.14);
    shell(elbow,wine,4.2,-4,-.73,[[-5,1.4,4,-1],[-1,3,9],[3.6,2.7,8,1],[8.61,.24,.28,2.9,-3]]);
    disc(palm,steel,0,.44,0,3.1,1.7,0);
    block(palm,black,0,-1.28,0,4.9,4,6.45);
    block(palm,hull,2.15,-1.33,0,1.9,3.7,6.36,0,0,-.1);
    const fingers=group(palm,1,-2.43,0);
    for(let i=-1;i<=1;i++){
      block(fingers,steel,.51,-1.1,i*2.04,2.32,3.9,1.84,0,0,.12);
      shell(fingers,carbon,0,-3.3,i*2.04,[[-2.76,.11,.15,-1.8],[.24,1.88,1.64,.27],[1.53,1.58,1.54,.74]]);
    }
    block(palm,steel,-2.38,-1.9,2.1,2.08,4.2,2.3,0,0,-.53);
    block(palm,carbon,-3.17,-4.2,1.93,1.68,2.82,2.08,0,0,.33);
    // Leg chain. Hip clearance and heel contacts are solved in update().
    const leg=group(hip,6.36,0,0), knee=group(leg,0,-11,0), shoe=group(knee,0,-11,0);
    disc(leg,black,0,-5,0,3,12,0);
    shell(leg,hull,0,-5,0,[[-4,5.9,5.3],[-2,7.21,7],[1,7.36,7.81],[4.39,6,6]]);
    block(leg,carbon,.14,-5.49,3.42,5,4.92,1.56,.19);
    for(let j=0;j<3;j++) bar(leg,steel,0,-4.9-j*.98,4.41-.19*j,3.7,.3,.31,.19);
    shell(leg,carbon,2,-1,.4,[[-4,5,7,.49],[-.76,6.79,8],[2,5,6,-1]]);
    block(leg,wine,4.38,-1.42,.3,1.46,5.27,6.21,0,0,.28);
    disc(knee,black,0,0,0,3.1,7.45,0,0,PI/2);
    disc(knee,steel,3.5,0,0,2.2,1.41,0,0,PI/2);
    disc(knee,black,4.16,0,0,1.72,.5,0,0,PI/2);
    shell(knee,carbon,0,-5.2,-.24,[[-5.8,6.6,7],[-1.4,8.76,9.81],[3,7.74,9.19],[4.79,5.39,6]]);
    shell(knee,hull,0,-4,.86,[[-6,5.3,6.58],[1.9,7.9,8],[4.24,6.5,4.31,0,.71]]);
    shell(knee,steel,0,.5,3.21,[[-3.77,4.26,4,0,.7],[1.54,7,5],[4.17,4.92,3.52,0,-1.23]]);
    shell(knee,black,0,.5,5.36,[[-3.12,.79,1,0,.64],[1.53,6.37,1.4],[3.14,4.28,1.1,0,-.98]]);
    block(knee,hot,0,.84,6.21,3.7,.65,.32);
    bar(knee,steel,0,-.05,6.18,2.89,.16,.26);
    bar(knee,steel,0,-.63,6.27,1.95,.16,.26);
    for(let j=0;j<3;j++) block(knee,j===0?wine:carbon,0,-4-j*1.65,4.58-j*.14,5.5-j*.28,1.24,1.18,.18);
    block(shoe,black,0,-2.23,1.95,8.72,1.56,13.58);
    shell(shoe,hull,0,-1,2,[[-.58,8.49,12.82],[1.78,8.28,11.54,0,-.34],[3,6.8,6,0,-1]]);
    block(shoe,carbon,0,-.66,7.17,8.62,2.46,3.15,.13);
    for(let j=-1;j<=1;j++) bar(shoe,steel,j*2.48,-1.03,8.74,1.81,.49,.18);
    limbs.push({s,leg,knee,shoe,fin,spaulder,arm,elbow,palm,fingers});
  }
  finish();
  let stride=0;
  function update({time=0,dt=0,walk=0,charge=0,hit=0,dead=0,phase=0}={}){
    const step=walk*(1-dead), breath=sin(1.85*time);
    stride+=dt*(2.92+phase*.39)*step;
    const buckle=THREE.MathUtils.smoothstep(dead,.17,.9);
    const h=23.5+.16*breath-.45*step*cos(2*stride)-1.44*charge-11.4*buckle;
    hips.position.set(.59*step*cos(stride),h,0);
    body.rotation.set(.021+breath*.018+.097*charge-.18*hit+.95*buckle,
      -.11*step*sin(stride),-.029*step*cos(stride)-.23*buckle);
    neck.rotation.set(.17-.09*charge+breath*.044+.54*buckle, .12*sin(.69*time),.03*cos(.64*time));
    rotor.rotation.z+=dt*(.42+charge*5+phase*1.43);
    flare.scale.setScalar(22+charge*18+phase*6+breath);
    flare.material.opacity=(.95+.95*charge)*(1-dead);
    glare.material.opacity=(.85+.5*charge)*(1-dead);
    heat(hit,charge,phase,dead,time);
    for (const {s,leg,knee,shoe,arm,elbow,palm,fingers,spaulder,fin} of limbs){
      const lift=Math.max(0,s*cos(stride))*step*2.8;
      const front=s*(5*sin(stride)*step+1.43*(1-step));
      const pitch=Math.atan2(front,h-3-lift);
      const bend=Math.acos(Math.min(1,Math.hypot(h-3-lift,front)/22));
      leg.rotation.x=-pitch-bend;
      knee.rotation.x=bend*2;
      shoe.rotation.x=pitch-bend;
      shoe.rotation.y=.13;
      const pumping=.42*s*step*sin(stride);
      arm.rotation.set(.18+pumping-.72*charge+.27*buckle,.09,.36+.04*breath+.54*charge-.15*buckle);
      elbow.rotation.set(-.41-pumping*.22-.28*charge+.22*buckle,.07,-.52-.21*charge);
      palm.rotation.y=-.23-.52*charge;
      fingers.rotation.z=-.64+.87*charge+.064*breath;
      spaulder.rotation.z=.025*breath-.16*charge-.12*phase;
      fin.rotation.z=-.14-.34*phase-.27*charge+.032*breath;
    }
  }
  update();
  return {root,update};
}

export function createDrone() {
  const {root,block,shell,bar,disc,rim,finish,heat}=forge();
  const pod=group(root), wings=[];
  shell(pod,carbon,0,0,0,[[-1.55,1.16,2.26,0,-.21],[-.6,3.72,4.6],[.55,4.26,4.4],[1.36,2.75,2.81,0,-.23]]);
  shell(pod,hull,0,1,-.63,[[-.54,3.44,4.13],[.42,2.35,2.93],[1.22,.18,.74,0,-2.16]]);
  disc(pod,black,0,0,1.93,1.36,.76);
  rim(pod,steel,0,0,2.29,1.2,.16,12);
  disc(pod,ember,0,0,2.37,1.08,.16);
  rim(pod,black,0,0,2.54,.79,.14,12);
  disc(pod,white,0,0,2.58,.67,.21);
  disc(pod,black,0,0,-2.15,1.14,.91);
  rim(pod,hot,0,0,-2.63,.74,.17,12);
  const flare=glow(pod,0,0,2.91,10);
  for(const s of [-1,1]){
    const side=mirror(pod,s), wing=group(side,1.52,0,-.37);
    wings.push({s,wing});
    block(side,hull,1.42,.83,1.79,1.99,.59,1.21,0,.44,.43);
    bar(side,hot,1.57,.69,2.34,1.47,.18,.22,0,.44,.43);
    disc(side,steel,1.92,0,0,.91,1.12,0,0,PI/2);
    // Each wing sweeps around the optic in an armored crescent.
    shell(wing,carbon,0,0,0,[[-.67,2,1.89,1.25],[.01,3.81,3.67,1.76],[.76,2.92,2.88,1.85]],0,-.08,.22);
    shell(wing,wine,2.01,0,.93,[[-.37,2.56,1.29],[.62,2.98,1.92],[1.76,1.28,1.18,1.76,-.74],[2.65,.09,.16,2.94,-2.64]]);
    shell(wing,steel,2.75,0,0,[[-2.69,.13,.13,.79,4.82],[-1.18,.79,1.61,.58,3.18],[.39,1.36,4.27],[1.06,1.2,4.7,.11,-1.23]]);
    shell(wing,hull,2.94,0,.1,[[-2.99,.07,.07,.74,5.27],[-.73,1.1,3.21,.46,2.15],[.82,1.68,5.44,0,-.25],[1.6,.18,2.3,.64,-2.53]]);
    shell(wing,ember,2.94,0,.1,[[-2.54,.09,.15,.67,4.99],[-.73,.44,.37,.46,3.75],[.4,.19,.14,.12,2.84]]);
    disc(wing,black,1.46,-.47,0,.93,3.83);
    rim(wing,steel,1.46,-.47,1.89,.83,.16,10);
    rim(wing,hot,1.46,-.47,1.97,.56,.13,10);
    disc(wing,white,1.46,-.47,2.01,.26,.22);
    disc(wing,hot,1.46,-.47,-1.94,.68,.22);
    for(let i=0;i<3;i++) bar(wing,steel,1.64,.83,-.54-i*.4,1.26,.18,.18,0,.12,.1);
  }
  finish();
  function update({time=0,charge=0,hit=0,phase=0,dead=0}={}){
    pod.rotation.x=.04*cos(time*2.6)-.19*hit+.13*charge;
    pod.rotation.z=.09*cos(time*2.24)+dead*3.4;
    flare.scale.setScalar(10+charge*9);
    flare.material.opacity=1+charge;
    for(const {s,wing} of wings){
      wing.rotation.z=.09*sin(time*3+s*.38)+.36*charge;
      wing.rotation.y=.07*cos(time*2.8)-.29*charge;
    }
    heat(hit,charge,phase,dead,time);
  }
  update();
  return {root,update};
}
