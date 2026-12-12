import * as THREE from 'three';

// A plate is cut in XY, bevelled and extruded back from its specified face Z.
// Bake all hard surfaces sharing a joint into one draw, including emissive details.
const PI = Math.PI, TAU = 2*PI;
const {sin,cos,max,min} = Math;
const obsidian = 0x101622, black = 0x070a10, iron = 0x273242, metal = 0x46556a,
      alloy = 0x8494a1, bone = 0xe7dcc3, yellow = 0xff9213, rust = 0xba3323,
      copper = 0x773628, red = 0xff1a05, gold = 0xff6b13, white = 0xffdfac;
const vec = (x=0,y=0,z=0) => new THREE.Vector3(x,y,z);
const ramp = (v,a,b)=>THREE.MathUtils.smoothstep(v,a,b);
function node(parent, x=0,y=0,z=0) {
  const o = new THREE.Group();
  o.position.set(x,y,z);
  parent?.add(o);
  return o;
}
let texture, flareTex;
function metalSkin() {
  if (texture) return texture;
  const n = 512, bytes = new Uint8Array(4*n*n);
  let seed=185;
  const rand = ()=>(seed=Math.imul(seed,16807)>>>0)/4294967296;
  function rect(x,y,w,h,b) {
    for(let j=y; j<min(y+h,n); j++)
      for(let i=x; i<min(x+w,n); i++) bytes.fill(b,(j*n+i)*4,(j*n+i)*4+3);
  }
  rect(0,0,n,n,231);
  for (let y=0;y<n;y+=128){
    for (let x=0;x<n;){
      const w=(1+Math.floor(rand()*3))*128;
      rect(x,y,w,128,29);
      rect(x+3,y+3,w-4,124,186+69*rand());
      rect(x+3,y+3,w-4,2,255);
      for(const a of [x+8,x+w-12])for(const b of [y+9,y+115])rect(a,b,4,4,22);
      rect(x+14,y+99,64,2,67);
      if(rand()>.5)for(let k=0;k<9;k++) rect(x+w-58+k*5,y+106,3,9,48);
      if(rand()>.45) {
        rect(x+17,y+11,38,23,30);
        rect(x+20,y+14,32,17,253);
        rect(x+25,y+17,19,4,53);
      }
      x+=w;
    }
  }
  for(let k=0;k<710;k++) rect(~~(rand()*n),~~(rand()*n),1,~~(rand()*84),90+165*rand());
  // Slanted chips where the enamel has worn through to bare metal.
  for(let k=0;k<110;k++){
    const x=rand()*n,y=rand()*n,m=rand()*2-1, len=9+rand()*49;
    for(let i=0;i<len;i++){
      const a=~~(x+i),b=~~(y+i*m);
      if(a<n && b>=0 && b<n && rand()>.08)rect(a,b,2,2,255);
    }
  }
  for(let i=0;i<bytes.length;i+=4){
    const b=max(0,min(255,bytes[i]+(rand()-.5)*64));
    bytes[i]=bytes[i+1]=bytes[i+2]=b;
    bytes[i+3]=255;
  }
  texture=new THREE.DataTexture(bytes,n,n);
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  texture.minFilter=THREE.LinearMipMapLinearFilter;
  texture.magFilter=THREE.LinearFilter;
  texture.generateMipmaps=texture.needsUpdate=true;
  return texture;
}
function rig(name,unit){
  const root = node(); root.name = name;
  const state = new THREE.Vector3(1,1,0); // running lights, high-energy optics, hit
  const mat = new THREE.MeshStandardMaterial({map:metalSkin(),bumpMap:metalSkin(),bumpScale:.40,
    vertexColors:true,metalness:.38,roughness:.46});
  mat.onBeforeCompile = shader=>{
    shader.uniforms.power = {value:state};
    shader.vertexShader = 'attribute vec3 flux; varying vec3 vFlux;\n' + shader.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\n vFlux=flux;');
    shader.fragmentShader = 'uniform vec3 power; varying vec3 vFlux;\n' + shader.fragmentShader.replace('#include <emissivemap_fragment>', `
      float patina = texture2D(map, vMapUv * 1.73 + vec2(.19,.13)).r;
      float wear = smoothstep(.73,1.,patina) * vFlux.z;
      diffuseColor.rgb += wear * vec3(.24,.22,.18);
      roughnessFactor = clamp(roughnessFactor+.34*(.75-patina)-wear*.28, .22, .82);
      if (vFlux.y>0.) diffuseColor.rgb *= .045;
      totalEmissiveRadiance += vColor.rgb * dot(power.xy, vFlux.xy);
      totalEmissiveRadiance += vec3(1.,.27,.058) * power.z * (.50 + .50*patina);
    `);
  };
  function forge(parent,callback) {
    const pos=[],uv=[],rgb=[],flux=[];
    const tint=new THREE.Color();
    function face(a,b,c,d,edge=0) {
      const ab=b.clone().sub(a),ac=c.clone().sub(a), n=ab.cross(ac);
      const x=Math.abs(n.x),y=Math.abs(n.y),z=Math.abs(n.z);
      let u='x',v='y';
      if (x>=y && x>z) u='z';
      else if (y>x && y>z) v='z';
      function put(p){
        pos.push(p.x,p.y,p.z);
        uv.push(p[u]/unit+.36,p[v]/unit+.19);
        rgb.push(tint.r,tint.g,tint.b);
        flux.push(max(0,output),max(0,-output),edge);
      }
      put(a);put(b);put(c);
      if(d){put(a);put(c);put(d);}
    }
    let output=0;
    function plate(color,xy,z,depth=1,bevel=0,emit=0,rotation,center,convex=false) {
      tint.setHex(color); output=emit;
      const poly=[];
      for(let i=0;i<xy.length;i+=2)poly.push(new THREE.Vector2(xy[i],xy[i+1]));
      if(THREE.ShapeUtils.isClockWise(poly))poly.reverse();
      const n=poly.length;
      const tris=convex ? Array.from({length:n-2},(_,i)=>[0,i+1,i+2]) : THREE.ShapeUtils.triangulateShape(poly,[]);
      const transform=(x,y,z)=>{
        const p=vec(x,y,z);
        if(rotation)p.applyQuaternion(rotation);
        return center?p.add(center):p;
      };
      const back=poly.map(p=>transform(p.x,p.y,z-depth));
      const rim=poly.map(p=>transform(p.x,p.y,z-bevel));
      const front=bevel?poly.map((p,i)=>{
        const prev=p.clone().sub(poly[(i+n-1)%n]).normalize();
        const next=poly[(i+1)%n].clone().sub(p).normalize();
        const distance=bevel/max(.55,1+prev.dot(next));
        return transform(p.x-(prev.y+next.y)*distance,p.y+(prev.x+next.x)*distance,z);
      }):rim;
      for(const [i,j,k] of tris) {
        face(front[i],front[j],front[k]);
        face(back[k],back[j],back[i]);
      }
      for(let i=0;i<n;i++) {
        const j=(i+1)%n;
        if(bevel)face(rim[i],rim[j],front[j],front[i],1);
        face(back[i],back[j],rim[j],rim[i]);
      }
    }
    function box(c,x,y,z,w,h,d,b=0,rz=0,emit=0,rx=0,ry=0) {
      const rot=rz||rx||ry?new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)):null;
      const a=w/2,t=h/2;
      plate(c,[-a,-t,a,-t,a,t,-a,t],d/2,d,b,emit,rot,vec(x,y,z),true);
    }
    function pipe(c,x,y,z,r,d,emit=0,n=12,b=0,rx=0,ry=0) {
      const pts=[];
      for(let i=0;i<n;i++)pts.push(r*cos(TAU*i/n),r*sin(TAU*i/n));
      const rot=rx||ry?new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,0)):null;
      plate(c,pts,d/2,d,b,emit,rot,vec(x,y,z),true);
    }
    function link(c,p1,p2,w,d,b=0,emit=0) {
      const a=vec(...p1), delta=vec(...p2).sub(a), length=delta.length();
      a.addScaledVector(delta,.5);
      const rot=new THREE.Quaternion().setFromUnitVectors(vec(0,1,0),delta.normalize());
      plate(c,[-w/2,-length/2,w/2,-length/2,w/2,length/2,-w/2,length/2],d/2,d,b,emit,rot,a,true);
    }
    function studs(c,x,y,z,reach,r,count,emit=0,start=0){
      for(let i=0;i<count;i++){
        const a=TAU*i/count+start;
        pipe(c,x+reach*cos(a),y+reach*sin(a),z,r,r,emit,6);
      }
    }
    function slits(c,x,y,z,w,h,count,step,emit=0,tilt=0){
      for(let i=0;i<count;i++)box(c,x,y+(i-(count-1)/2)*step,z,w,h,h,0,tilt,emit);
    }
    callback({plate,box,pipe,link,studs,slits});
    const geo=new THREE.BufferGeometry();
    const attr=(k,arr,dim)=>geo.setAttribute(k,new THREE.Float32BufferAttribute(arr,dim));
    attr('position',pos,3); attr('color',rgb,3); attr('uv',uv,2); attr('flux',flux,3);
    geo.computeVertexNormals();
    const mesh=new THREE.Mesh(geo,mat);
    mesh.castShadow=true;mesh.receiveShadow=true;
    parent.add(mesh);return mesh;
  }
  return {root,state,forge};
}
function halo(parent,x,y,z,color,scale,ratio=1) {
  if(!flareTex) {
    const n=128, bytes=new Uint8Array(4*n*n);
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const r=Math.hypot(i-63.5,j-63.5)/64, k=(j*n+i)*4;
      bytes[k]=bytes[k+1]=bytes[k+2]=255;
      bytes[k+3]=255*max(0,1-r)**3;
    }
    flareTex=new THREE.DataTexture(bytes,n,n);
    flareTex.magFilter=THREE.LinearFilter;
    flareTex.needsUpdate=true;
  }
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:flareTex,color,transparent:true,opacity:.65,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));
  s.scale.set(scale,scale*ratio,1);
  s.position.set(x,y,z);parent.add(s);
  return s;
}

// Hexapod. The knees follow the planted foot and the chassis independently.
export function makeBeast() {
  const {root,state,forge}=rig('魇蛛',24);
  const body=node(root,0,60,0);
  const target=node(body,0,0,41);
  const ring=node(body,0,0,39);
  const heat=halo(body,0,0,45,0xff3200,75);
  const streak=halo(body,0,0,44,0xff6325,102,.064);
  const limbs=[],mandibles=[],sails=[];
  forge(body,({box,plate,pipe,studs})=>{
    box(iron,0,-6,-6,66,35,52,6);
    box(obsidian,0,4,1,61,34,49,5);
    box(copper,0,6,-19,47,46,26,6);
    plate(iron,[-29,15,-21,25,21,25,29,15,19,-17,0,-30,-19,-17],24,32,3);
    plate(black,[-23,13,-16,23,16,23,23,13,16,-14,0,-27,-16,-14],26,7,1.5);
    // Serrated ridge above the furnace.
    plate(rust,[-16,23,-9,29,9,29,16,23,9,18,0,15,-9,18],29,35,1.3);
    plate(iron,[-6,26,0,33,6,26,0,18],31,36,.65);
    plate(black,[-4,26,0,31,4,26,0,20],31.4,3,.45);
    pipe(metal,0,26,31.7,2.5,2,0,8,.3);
    pipe(black,0,26,32.7,1.95,.9,0,8);
    pipe(red,0,26,33,1.2,.68,-2);
    pipe(black,0,0,26,18.6,16,0,20,1.8);
    pipe(alloy,0,0,33,16.7,4,0,20,.6);
    pipe(obsidian,0,0,35,15.5,3,0,20,.4);
    pipe(red,0,0,36,13.8,1.4,-1.9,32);
    pipe(black,0,0,37,12.9,1.4,0,32);
    pipe(copper,0,0,38,11.7,1.6,0,24);
    pipe(gold,0,0,39,10.1,1.9,-2.9,24,.9);
    pipe(black,0,0,39.9,8.2,.8,0,16);
    pipe(gold,0,0,40.4,7.1,1.2,-4,16,.5);
    pipe(white,0,0,40.95,4.6,.9,-2.6,16);
    studs(black,0,0,35.3,15.9,.45,20);
    studs(red,0,0,36.65,14.7,.33,20,-2.2);
    for(let k=0;k<5;k++)box(black,0,-21-k*1.4,27,19-3*k,.9,4,.15);
    for(let k=0;k<6;k++)box(metal,0,27-k*4,-23-k*2,33,3,20,.6,0,0,-.5);
  });
  forge(ring,({box})=>{
    for(let i=0;i<14;i++){
      const a=i*TAU/14;
      box(iron,11.2*cos(a),11.2*sin(a),.2,4.6,2.7,2.3,.34,a+.3);
      box(i%2?gold:alloy,11.4*cos(a),11.4*sin(a),1.37,3.4,.72,.61,0,a+.3,i%2?-2:0);
    }
  });
  const flank=node(body);
  forge(flank,({plate,pipe,box,studs,slits,link})=>{
    plate(rust,[8,21,18,29,36,23,44,11,32,-9,21,-10,14,1],29,37,2.4);
    plate(iron,[14,12,26,18,37,9,29,-10,18,-13],32,9,1.2);
    plate(obsidian,[10,16,27,24,39,17,29,3,18,1],34,10,1.2);
    plate(gold,[12,14,26,20,32,19,22,12,15,11],35,3,.3,-2.9);
    plate(white,[14,14,24,18,21,15],35.5,2,0,-2.5);
    plate(rust,[5,19,17,29,36,27,45,30,38,21,25,22,12,16],36,16,1.15);
    plate(bone,[11,19,25,25.6,35,24.8,31,23.4,25,23.6,12,17.7],36.3,2);
    for(let k=0;k<4;k++)box(black,15+2.4*k,23+k,36,1.1,2.4,.9,0,.76);
    pipe(black,29,25.6,36.5,1.14,1,0,6);
    pipe(metal,29,25.6,37,.76,.67,0,6);
    pipe(iron,29,25.6,37.4,.43,.51,0,6);
    link(black,[21,7,34.4],[29,11.5,34.4],1.3,1.2);
    for(let k=0;k<3;k++)box(gold,23+k*2.25,8+k*1.3,35,1.25,.58,.8,0,.52,-1.4);
    plate(iron,[25,10,39,17,44,14,36,6,30,2],34,6,.6);
    slits(black,34,10,34.5,9,1,4,1.7,0,.32);
    for(let j=0;j<3;j++){
      const x=24+5*j;
      plate(j?metal:rust,[x,19,x+4,26,x+14,36-j*3,x+11,23-j*2],4-j*4,18,.8);
    }
    plate(rust,[19,-7,28,-3,40,5,36,-7,22,-20,11,-25],30,17,1.4);
    link(yellow,[18,-17,31],[32,-8,31],1.9,1.5,.25);
    pipe(obsidian,29,-1,33,5,8,0,10,.6);pipe(metal,29,-1,37,3.4,2,0,10);
    studs(black,29,-1,38,2.6,.38,6);
    pipe(red,29,-1,38.3,1.35,1,-1.8);
    for(let k=0;k<4;k++)box(iron,16+k*3.8,-20-k*1.5,14,3.3,10,17,.6,-.4);
  });
  const mirror=flank.clone();mirror.scale.x=-1;body.add(mirror);
  for(const s of [-1,1]){
    const half=node(body);half.scale.x=s;
    const jaw=node(half,28,-2,31);mandibles.push({jaw,s});
    forge(jaw,({plate,box})=>{
      plate(obsidian,[-6,-1,-1,4,6,-2,4,-16,-7,-29,-2,-15],4,10,.85);
      plate(metal,[0,0,6,-2,8,-14,4,-20,-13,-34,-1,-15],6,8,.8);
      plate(bone,[1,-18,5,-16,-12,-33],6.3,6);
      plate(rust,[-9,-3,-3,-1,3,-8,1,-15,-9,-25,-6,-13],7,7,.76);
      plate(gold,[-6,-7,-2,-10,-4,-16],7.2,2,0,-2);
      for(let i=0;i<3;i++) box(black,-1-i,-9-2.1*i,7.4,3.6,.68,1,0,.35);
    });
    const sail=node(half,18,19,-6);sails.push(sail);
    forge(sail,({plate,box})=>{
      plate(iron,[-9,-10,-9,9,5,20,21,30,17,13,8,-6],12,22,1.5);
      plate(rust,[-7,2,-1,15,19,28,9,10],14,7,1);
      plate(bone,[6,17,21,31,15,19],15,8,.6);
      for(let i=0;i<4;i++)box(gold,3+i*2.1,7+i*1.4,15,1,5,2,0,-.28,-1.2);
    });
    // Six splayed struts, with forward knee armour and articulated claws.
    for(let j=0;j<3;j++){
      const thigh=node(root), shin=node(root),foot=node(root),hub=node(root);
      limbs.push({s,j,thigh,shin,foot,hub,hip:vec(),knee:hub.position,toe:vec()});
      forge(thigh,({box,link})=>{
        box(black,0,16,0,10,35,11,1.3);
        box(rust,0,22,0,13,18,13,2.2);
        for(const q of [-1,1]){
          box(alloy,q*5.2,10,4,2.3,15,3,.4);
          box(iron,q*5,20,4,3.5,12,5,.6);
        }
        for(let k=0;k<3;k++)box(black,0,22+k*2,6.4,8,1,1.6);
        link(metal,[-5,5,1],[0,30,8],2,2);
      });
      // Keep the bearing circular as the pistons on either side extend.
      forge(hub,({pipe,studs})=>{
        pipe(iron,0,0,0,8.4,17,0,10,.72);
        pipe(alloy,0,0,9,5.3,2,0,10,.6);
        pipe(black,0,0,10,4.3,1.3,0,10,.3);
        pipe(red,0,0,11,2.6,1.5,-1.5,10);
        pipe(iron,0,0,11.8,2,1.1,0,10);
        pipe(red,0,0,12.5,1,1,-2,8);
        studs(alloy,0,0,10.7,3.5,.36,8);
      });
      hub.rotation.y=s*.18;
      forge(shin,({box,plate,pipe,link})=>{
        box(black,0,27,-.5,7,53,9,1.1);
        for(const q of [-1,1]){
          box(alloy,q*3,19,2,2.5,29,4,.57);
          box(obsidian,q*3,33,2,3.8,19,5,.55);
        }
        plate(iron,[-6,25,-3,12,5,20,9,47,5,54,-7,49],7,13,1);
        plate(rust,[-6,37,-2,24,4,30,8,50,-4,47],8,6,1);
        plate(bone,[-4,35,-2,28,4,33,4,35,-3,32],8.26,3);
        for(let k=0;k<4;k++)box(black,.6,38+k*1.9,8.25,7,1,1,0,.24);
        for(let k=0;k<3;k++)box(metal,-.7+k*1.4,33.8+k*.44,8.6,.65,1.6,.8,0,.59);
        for(const sign of [-1,1]){
          pipe(black,sign*4.6,46.3,8.3,.96,.84,0,6);
          pipe(alloy,sign*4.6,46.3,8.9,.52,.62,0,6);
          link(black,[sign*6.1,31,6.9],[sign*6.8,47,6.8],1.27,1.68,.26);
          link(iron,[sign*6.2,31.4,7.8],[sign*6.7,43,7.6],.81,1.23,.15);
          link(red,[sign*6.1,35,8.5],[sign*6.45,39,8.4],.52,.68,0,-1.5);
        }
        plate(metal,[-5,27,-1,22,3,24,-2,15],7.5,7,.63);
        plate(black,[-3,24,0,22,-2,18],7.9,2);
        pipe(metal,0,5,0,5,10,0,9,.7);
      });
      forge(foot,({plate,box,pipe})=>{
        box(iron,0,4,1,11,7,15,1.4);
        for(const q of [-1,1])box(metal,q*3,3,9,4,5.8,12,1,0,0,.18,q*.12);
        plate(rust,[-6,2,-3,11,5,9,6,3],8,11,1);
        pipe(black,0,6.3,8,2.7,2,0,8);
        pipe(metal,0,6.3,9,1.9,1,0,8);
        pipe(red,0,6.3,9.7,.8,.85,1.55,8);
      });
    }
  }
  const up=vec(0,1,0),delta=vec();
  function aim(obj,a,b,length){
    obj.position.copy(a);
    delta.subVectors(b,a);
    obj.scale.y=delta.length()/length;
    obj.quaternion.setFromUnitVectors(up,delta.normalize());
  }
  function update(t,{hit=0,charge=0,death=0}={}){
    const collapse=ramp(death,.05,.93), live=1-collapse;
    state.set(live*(1+charge),live*(1+.18*sin(5*t)+charge*2.0),hit*.37);
    const gait=t*3.4;
    body.position.y=60+live*(1.25*sin(gait*2)+charge*2.2-hit*1.3)-45*collapse;
    body.rotation.set(.035*sin(gait)-.06*charge-.09*hit+.42*collapse,.062*sin(gait*.52)*live,.036*sin(gait)*live+.13*collapse);
    ring.rotation.z=t*1.15+charge*3.7;
    heat.material.opacity=live*(.48+charge*.44+.08*sin(t*8));
    heat.scale.setScalar(65+charge*60);
    streak.material.opacity=live*(.24+.54*charge+.38*hit);
    for(const {jaw,s} of mandibles)jaw.rotation.z=-.12+.11*sin(t*3.4+s*.3)+charge*.52+collapse*.72;
    for(const sail of sails)sail.rotation.z=.08*sin(t*2.5)+charge*.32-collapse*.72;
    for(const {s,j,hip,knee,toe,thigh,shin,foot} of limbs){
      const phase=gait+j*PI+s*PI/2;
      const x=[44,67,45][j],z=1-j, step=max(0,sin(phase))*live;
      hip.set(s*21,-11,z*16).applyEuler(body.rotation).add(body.position);
      knee.set(s*(x+3+3*sin(phase)+collapse*13),[68,57,65][j]+step*5-collapse*47,z*28+cos(phase)*5);
      toe.set(s*([55,78,59][j]+collapse*8),step*9,z*51+cos(phase)*12*live);
      foot.position.copy(toe);foot.rotation.y=s*.43;
      aim(thigh,hip,knee,33);aim(shin,toe,knee,54);
    }
  }
  update(0);
  return {root,update,target};
}

// Atlas is modelled in metres. Keep the optical centre as the head pivot so
// that the camera can follow the gaze through the entire landing and recoil.
export function makeTitan() {
  const {root,state,forge}=rig('天阙',41);
  const trunk=node(root,0,220,0);
  const head=node(trunk,0,235,52);
  const target=node(head);
  const eyeLights=[], joints=[];
  const porcelain=0xc5c3b5, carbon=0x141d2a, armor=0x333e4c;
  const eyeColor=0xff1005;
  // Pelvis, waist bearing, longitudinal cryogenic lines.
  forge(root,({box,pipe,plate})=>{
    box(black,0,211,0,110,51,75,9);
    plate(iron,[-69,232,-51,239,51,239,69,232,49,189,21,175,-21,175,-49,189],40,81,4);
    plate(armor,[-32,230,-19,236,19,236,32,230,16,181,-16,181],45,52,3);
    plate(obsidian,[-23,225,23,225,15,193,0,184,-15,193],49,24,2);
    for(let k=0;k<3;k++)box(iron,0,199+k*7,49,25+5*k,5,9,1.4);
    pipe(metal,0,235,0,44,15,0,20,2,PI/2);
  });
  const slab=node(root);
  forge(slab,({box,pipe,plate,slits,link,studs})=>{
    // Each leg bears a pair of independent load pistons.
    box(iron,48,162,0,40,106,49,5.2,-.13);
    for(let q of [-1,1]){
      link(alloy,[51+q*12,110,17],[39+q*12,202,20],8,9,1);
      link(carbon,[46+q*12,148,17],[38+q*12,202,20],11,11,1);
    }
    plate(metal,[19,190,63,193,76,155,56,106,32,120],28,56,3.7);
    plate(armor,[21,188,55,180,59,158,48,133,33,133],32,8,2);
    plate(iron,[22,217,62,230,82,221,70,166,37,177],43,49,3.1);
    plate(armor,[26,215,62,225,72,219,66,184,38,181],46,11,2);
    box(yellow,51,194,47,24,3,3,0,.14);
    slits(black,53,209,47,22,2,3,4,0,.14);
    pipe(obsidian,58,104,1,26,47,0,10,2);
    pipe(metal,58,104,26,18,6,0,12,1);
    studs(black,58,104,29,13.5,1.3,10);
    plate(iron,[31,102,71,122,84,88,98,17,41,20],28,60,3.6);
    plate(metal,[34,112,62,104,74,83,67,19,43,27],35,15,3.2);
    plate(porcelain,[38,111,61,103,66,88,41,95],37,16,1.4);
    plate(carbon,[41,93,62,84,69,21,50,27],39,8,1.3);
    box(yellow,54,78,40,10,2,2,0,-.38);
    slits(black,55,69,40,11,2,3,3.1,0,-.38);
    link(metal,[80,87,14],[88,19,20],5,8,.8);
    box(iron,65,15,11,63,30,96,5);
    box(obsidian,65,7,19,67,14,103,3.2);
    box(armor,65,17,48,60,22,45,5,0,0,.21);
    for(let j=0;j<5;j++)box(iron,42+j*12,11,68,10,17,18,2);
  });
  const otherLeg=slab.clone();otherLeg.scale.x=-1;root.add(otherLeg);

  // Torso and nested turbine. The pressure plates form a chevron around it.
  forge(trunk,({box,pipe,plate,studs,slits})=>{
    box(carbon,0,72,-1,105,134,78,11);
    for(let k=0;k<5;k++) {
      const y=14+k*15;
      plate(k%2?iron:armor,[-46,y+15,-19,y+7,19,y+7,46,y+15,33,y-1,15,y-5,-15,y-5,-33,y-1],44,74,2);
      box(black,0,y+3,44,24,5,2);
      box(metal,0,y+3,45,20,1.3,1.5);
    }
    plate(iron,[-121,181,-78,198,78,198,121,181,94,112,54,66,-54,66,-94,112],26,86,9);
    plate(carbon,[-109,167,-79,186,79,186,109,167,84,114,38,72,-38,72,-84,114],44,65,5);
    box(obsidian,0,193,-6,77,54,63,6);
    for(let i=0;i<6;i++)pipe(i%2?iron:metal,0,193+i*5,-2,38,5,0,16,1,PI/2);
    box(black,0,153,28,61,61,47,5);
    plate(armor,[-44,151,-35,173,35,173,44,151,29,97,0,82,-29,97],52,34,4);
    pipe(black,0,133,52,29,14,0,16,1.4);
    pipe(metal,0,133,58,25.3,7,0,16,1);
    pipe(carbon,0,133,61,22.8,5,0,16,.7);
    pipe(red,0,133,63.2,20.8,3,1.9,24,.6);
    pipe(obsidian,0,133,65,18.5,4,0,24,.6);
    pipe(red,0,133,67,12,3,-1.8,12);
    slits(black,0,133,69,27,2.1,6,4);
    studs(black,0,133,61.4,24,1.1,16);
    for(let j=0;j<18;j++){
      const a=j*TAU/18;
      box(j%3?armor:alloy,18*cos(a),133+18*sin(a),66,4,3,6,.5,a+.25);
    }
    plate(iron,[-22,172,22,172,11,158,-11,158],57,24,1.8);
    plate(yellow,[-7,168,7,168,0,161],58,2);
  });
  const chest=node(trunk);
  forge(chest,({plate,pipe,box,slits,link,studs})=>{
    // Lateral cooling pipes and ribs.
    for(let i=0;i<3;i++){
      const x=34+8*i;
      link(black,[x,24,21],[x+22,112,25],8,11,.8);
      link(i===1?copper:alloy,[x+2,33,28],[x+16,93,31],5,8,.5);
    }
    for(let i=0;i<4;i++) {
      const y=26+i*15;
      plate(iron,[36+i*3,y+5,64+i*5,y+27,63+i*5,y+12,36+i*3,y-5],39,55,1.5);
      link(metal,[42+i*3,y+4,39],[58+i*5,y+18,39],2,2,.3);
      box(i%2?red:yellow,49+i*4,y+7,40,5,1,1,0,.58,i%2?1.7:0);
    }
    plate(metal,[41,84,83,105,104,132,95,92,46,67],47,43,1.8);
    plate(iron,[22,154,48,192,91,188,122,168,110,116,74,99,43,102,28,123],52,77,6);
    plate(armor,[22,161,40,187,89,188,114,170,96,132,38,117],58,25,3.5);
    plate(obsidian,[32,161,54,181,102,170,88,137,42,131],60,8,1.9);
    for(let i=0;i<6;i++) {
      const y=135+i*6.3;
      link(i===5?alloy:metal,[44+i*1.5,y,62],[83+i*2.5,y+6,62],3.1,6,.48);
      link(red,[46+i*1.5,y-1.7,61],[84+i*2.5,y+4.3,61],1.1,1.3,.12,-1.1);
    }
    plate(porcelain,[24,156,40,193,69,207,105,195,122,176,74,182,49,178],62,31,2.4);
    plate(iron,[27,164,41,199,62,210,77,200,50,190],64,16,1.9);
    plate(yellow,[48,183,65,192,102,187,112,181,74,185],62.6,2);
    plate(iron,[22,108,86,131,104,133,77,107,39,91],59,18,2.4);
    plate(metal,[26,105,78,124,70,117,37,101],59.7,4);
    link(red,[38,109,60],[59,117,60],1.6,2,0,1.4);
    for(let i=0;i<4;i++)box(black,78+i*6,191-i,62.1,3,6,1,0,-.6);
    for(let j=0;j<9;j++) {
      const x=63+j*4.4;
      box(j===1||j===7?white:black,x,197-j*1.13,62,2,.9,1.2,0,-.2,j===1||j===7?1.2:0);
    }
    for(let j=0;j<12;j++){
      const x=32+j*3.9;
      pipe(black,x,102+j*1.64,59.93,.59,.65,0,6);
    }
    pipe(black,41,197,62,6.2,7);
    pipe(metal,41,197,65,4.7,3,0,9);
    studs(black,41,197,67,3.1,.69,6);
    slits(red,97,145,59,6,.85,3,2.8,1.7);
    // Offset dorsal pylons and aviation lights.
    box(carbon,79,198,-43,33,110,48,5,-.23);
    plate(armor,[67,199,71,257,84,286,102,245,95,214],-26,33,2);
    plate(iron,[74,211,78,248,90,267,99,244,93,211],-22,13,1.4);
    link(yellow,[77,239,-21],[95,231,-21],3,2,.15);
    link(metal,[85,231,-45],[96,298,-48],2.3,3);
    box(red,96,298,-48,3,2.7,4,0,0,3);
    slits(red,86,222,-20,12,1.3,4,3.4,1.7);
  });
  const otherChest=chest.clone();otherChest.scale.x=-1;trunk.add(otherChest);
  // Split shoulder pauldrons ride on a rotating bushing. Right hand opens
  // independently for a slight asymmetry while the machine brakes its fall.
  for(const s of [-1,1]){
    const side=node(trunk); side.scale.x=s;
    const arm=node(side,112,157,0);
    const shell=node(arm,8,12,0);
    const elbow=node(arm,27,-85,0);
    const hand=node(elbow,0,-79,0);
    joints.push({s,arm,shell,elbow,hand});
    forge(arm,({pipe,plate,box,link,studs})=>{
      pipe(black,0,0,0,37,62,0,16,4);
      pipe(armor,0,0,30,31,12,0,16,2);
      pipe(obsidian,0,0,36,24,9,0,16,1);
      studs(metal,0,0,41,21,1.6,12);
      plate(carbon,[-21,4,27,9,54,-59,41,-88,11,-92,-8,-50],21,42,3);
      link(metal,[11,-26,19],[23,-77,20],13,16,1.2);
      link(alloy,[28,-16,15],[39,-62,15],7,9,1.2);
      for(let j=0;j<4;j++){
        const x=j*3,y=-16-j*10;
        plate(iron,[x-15,y+3,x+27,y+7,x+34,y-6,x-13,y-10],29,51,1.9);
        box(armor,x+6,y-4,29,27,2,2,0,.14);
      }
      pipe(black,27,-85,0,21,45,0,14,1);
      pipe(metal,27,-85,24,15,6,0,12,1);
      pipe(carbon,27,-85,27,11,4);
      studs(iron,27,-85,29,7,1.2,6);
    });
    forge(shell,({plate,box,slits,pipe,studs})=>{
      plate(iron,[-38,26,-14,63,27,50,65,18,61,-27,31,-49,-3,-34,-25,-14],37,85,4.6);
      plate(armor,[-39,32,-21,58,24,53,58,23,54,-5,24,4,-9,-5],42,70,3.6);
      plate(porcelain,[-38,32,-19,56,24,50,54,23,46,6,14,18,-6,19,-22,12],45,42,3.5);
      plate(iron,[-34,47,-19,67,13,61,37,50,25,45,-20,52],43,75,2);
      plate(yellow,[-24,51,-16,60,19,53,26,48],44,14,.85);
      plate(iron,[-23,16,-5,27,22,20,63,1,60,-26,16,-11,3,-22,-13,-13],43,28,3.5);
      plate(black,[-10,12,3,21,45,4,41,-8,2,2,-7,-6],45,7,1);
      for(let k=0;k<7;k++)box(k===0?yellow:metal,4+k*6.1,11-k*2,45,3,12,3,.54,-.3);
      plate(metal,[31,41,57,30,76,-15,49,1],42,65,2.4);
      plate(obsidian,[40,33,55,25,68,-5,51,5],43,7,1.4);
      slits(red,54,17,44,8,1.3,4,3.1,1.2,-.4);
      pipe(carbon,20,-18,39,11,12,0,10,.7);
      studs(alloy,20,-18,45,8,.85,8);
      pipe(red,20,-18,45,4.3,3,1.5);
      for(let k=0;k<3;k++)box(black,-10+k*5,37,45,3,11,2,0,-.44);
      // Different squad numerals on opposite shoulders.
      if(s>0){
        box(carbon,18,32,45.1,2.5,14,.9,0,-.28);
        box(carbon,14.9,37,45.1,5,2.5,.9,0,-.28);
      }else{
        box(carbon,17,36,45.1,10,2.4,.9,0,-.28);
        box(carbon,21,31,45.1,2.2,12,.9,0,-.46);
      }
    });
    forge(elbow,({box,plate,slits,pipe})=>{
      box(black,0,-43,0,34,77,39,6);
      box(iron,18,-38,-3,16,57,54,3.1);
      plate(iron,[-22,-14,8,-13,31,-2,27,-57,13,-77,-21,-68],29,60,4);
      plate(armor,[0,-24,30,-7,26,-51,8,-67],33,43,2);
      plate(yellow,[2,-25,27,-11,25,-19,4,-31],34,5,.65);
      plate(carbon,[-24,-21,4,-16,8,-67,-15,-79,-24,-65],32,41,2.1);
      slits(metal,-11,-42,32,17,2.3,6,5.2,0,.1);
      box(red,-8,-64,32,13,2,3,0,.1,1.6);
      pipe(black,0,-77,0,23,15,0,14,1.4,PI/2);
      pipe(metal,0,-79,0,23.6,4,0,14,.5,PI/2);
    });
    forge(hand,({box,pipe})=>{
      box(iron,0,-12,3,44,26,32,4);
      for(let i=0;i<4;i++){
        const x=i*11-16;
        box(metal,x,-15,18,10,17,9,1.3);
        box(carbon,x,-27,12,10,17,16,2);
        box(iron,x,-35,3,10,11,20,2);
        box(obsidian,x,-28,-8,10,18,11,2);
        pipe(black,x,-20,22,3.7,3,0,8);
      }
      box(metal,-24,-19,7,14,26,15,2,.58);
      box(iron,-20,-27,-2,14,18,20,2,.5);
    });
  }

  // A deep empty visor underneath a three-piece helmet. Face plates hang
  // lower than the optics, leaving a hard silhouette even before ignition.
  forge(head,({box,plate,pipe,slits})=>{
    box(iron,0,1,-36,83,70,59,10);
    plate(black,[-46,21,-25,43,25,43,46,21,41,-20,19,-44,-19,-44,-41,-20],-3,52,4);
    plate(armor,[-40,24,-23,47,23,47,40,24,35,14,0,5,-35,14],1,49,3.2);
    plate(black,[-36,12,0,6,36,12,31,-6,0,-18,-31,-6],0,9,.8);
    plate(iron,[-22,-17,0,-4,22,-17,13,-41,0,-48,-13,-41],8,28,2.4);
    plate(obsidian,[-14,-18,0,-11,14,-18,9,-39,0,-42,-9,-39],11,16,1.6);
    for(let k=0;k<6;k++){
      box(armor,0,-18-k*3.65,11.4,19-k*1.45,2,3,.35);
      box(black,0,-17.8-k*3.65,13,12-k,1.3,.9);
    }
    plate(metal,[-8,-1,0,5,8,-1,5,-14,0,-19,-5,-14],11,15,1.5);
    plate(iron,[-6,1,0,4,6,1,3,-10,0,-16,-3,-10],13,4,1);
    plate(iron,[-19,32,0,44,19,32,12,8,0,1,-12,8],8,17,1.6);
    plate(metal,[-10,37,-4,52,4,52,10,37,6,13,0,7,-6,13],10,30,1.7);
    plate(black,[-6,38,6,38,4,20,0,15,-4,20],11,8,.8);
    pipe(metal,0,29,11.5,4.4,1.2,0,12,.5);
    pipe(black,0,29,12.1,3.6,1.4);
    pipe(red,0,29,12.7,2,1.3,-2.4);
    pipe(0xffaf77,0,29,13.2,.71,1,-2);
    box(metal,0,38,11,9,2,1);
    for(let j=-3;j<=3;j++)box(black,j,38,11.6,.59,1,.6);
    slits(metal,0,22,12,4,.7,3,1.4);
    box(yellow,0,45,10,7,2,1.2);
    pipe(black,0,-4,13,2.3,1.1,0,8);
    pipe(armor,0,-4,13.7,1.81,.8,0,6);
    box(metal,0,-3,14.2,.34,2,.4);
    box(black,0,-10,12.9,2,5,1.4);
    for(let k=0;k<4;k++)box(armor,0,-8.4-k,13.6,1.8,.43,.4);
    box(black,0,-40,11.2,8,2,1);
    box(yellow,0,-40,11.8,5,.81,.5);
  });
  const cheek=node(head);
  forge(cheek,({plate,pipe,box,studs,slits,link})=>{
    plate(obsidian,[24,15,34,32,55,20,51,-19,27,-41,21,-18],-4,49,3);
    pipe(iron,43,5,-6,16,23,0,12,1.3);
    pipe(metal,43,5,4,12,5,0,12,.7);
    pipe(black,43,5,6,10,5,0,12);
    studs(alloy,43,5,8.7,8.4,.72,10);
    pipe(armor,43,5,8.5,6.75,1.7,0,16,.52);
    pipe(black,43,5,9.3,5.5,2,0,16);
    pipe(red,43,5,10,4.13,1.1,.44,16);
    pipe(iron,43,5,10.5,3.6,1.1,0,12);
    pipe(black,43,5,11.3,2.7,1.5,0,12);
    pipe(red,43,5,12,1.43,.9,1.45,12);
    studs(alloy,43,5,10.1,5.98,.33,12);
    studs(black,43,5,9.21,8.4,.43,10);
    for(let k=0;k<16;k++) {
      const a=TAU*k/16;
      box(k%4===0?yellow:iron,43+9.86*cos(a),5+9.86*sin(a),8.9,2.15,.72,1,.1,a);
    }
    plate(armor,[22,29,31,46,45,41,46,28,38,17],4,37,1.5);
    plate(iron,[24,23,37,61,51,85,49,31,44,12],-3,18,2.5);
    plate(metal,[34,35,51,83,45,36],-1,6,.9);
    plate(yellow,[34,39,41,55,42,42,37,31],-.1,4,.7);
    link(metal,[52,9,-27],[64,67,-27],2,3,.4);
    pipe(red,64,67,-27,1.7,3,2.8,6);
    for(let i=0;i<5;i++){
      const y=31+6*i;
      box(i%2?red:bone,53+y*.16,y,-25.5,2.3,.65,1.2,0,-.2,i%2?1.7:0);
    }
    plate(armor,[37,22,67,48,58,24,43,13],3,16,1.4);
    plate(porcelain,[42,19,64,44,56,25],4,6,.76);
    plate(iron,[48,24,60,39,55,27],4.4,2);
    link(yellow,[51,27,4.68],[58,36,4.68],.85,.6,.1);
    link(black,[40,31,4],[46,50,4],1.3,1.8);
    for(let i=0;i<4;i++)box(i===3?red:metal,40.6+i*1.42,33+i*4.3,5,1.1,1.95,.7,.1,-.32,i===3?3:0);
    plate(iron,[21,-12,48,-4,49,-23,35,-47,20,-42,13,-29],6,24,1.8);
    plate(metal,[25,-16,41,-8,39,-28,32,-41,23,-38],8,10,1.3);
    plate(black,[28,-17,38,-12,36,-27,30,-35,26,-33],9,6,1);
    for(let k=0;k<5;k++)box(armor,33-k*.77,-17-k*3.1,9,7,1.25,2,0,.5);
    link(black,[37,-34,8],[42,-14,8],1.4,1.8,.14);
    for(let k=0;k<6;k++){
      box(k===1||k===5?gold:iron,37.4+k*.86,-32.6+k*3.4,9.1,1,2,.7,.14,-.25,k===1||k===5?1.3:0);
    }
    plate(armor,[6,-10,31,-3,25,-16,13,-38],10,23,1.5);
    plate(porcelain,[7,-10,29,-4,18,-14,12,-22],11,5,.65);
    link(black,[12.6,-19.8,11.2],[17,-11.7,11.2],.44,.64);
    link(black,[17,-11.7,11.2],[24.5,-6.7,11.2],.44,.64);
    for(let k=0;k<5;k++)box(iron,14+k*1.56,-13.5+k*1.03,11.34,.73,2,.45,0,-.15);
    plate(carbon,[9,-11,12,-12,10,-14],11.2,.9);
    pipe(black,13.1,-11,11.6,.55,.8,0,6);
    pipe(metal,13.1,-11,12,.32,.6,0,6);
    link(metal,[14,-32,10],[22,-16,10],1.74,1.72,.29);
    link(black,[14,-32,11],[22,-16,11],.81,.62);
    link(alloy,[15,-30,11.5],[18,-24,11.5],.61,.64);
    for(let k=0;k<7;k++)pipe(metal,9-k*.61,-19-k*2.72,13.1,.42,.75,0,6);
    link(red,[12,-8,11],[25,-4,11],1.5,1.8,.2,-1.5);
    // Recessed optical slot and iris, with luminous returns behind the brow.
    plate(black,[2,2,29,13,36,9,25,-3,5,-7],1,10,.52);
    plate(eyeColor,[3,1,31,10,25,1,8,-5],2,4,.29,-3.5);
    link(0xff6648,[5,-.3,2.6],[28,7,2.6],1.6,1.2,0,-3.1);
    pipe(0xff4725,16,2.5,2.8,3.25,1.2,-5.5,16);
    pipe(0xffd7ab,16,2.5,3.4,1.55,1,-4.6,12);
    plate(armor,[0,4,12,25,35,32,45,26,30,10,13,5],7,18,1.7);
    plate(porcelain,[4,6,14,20,36,29,44,27,29,12,12,6],9,12,1.4);
    plate(iron,[10,8,30,17,39,24,32,15,22,10],9.3,5,.55);
    for(let k=0;k<4;k++)box(black,14+k*2.9,16.2+k*1.25,9,1.3,4.6,.8,0,-.57);
    pipe(black,30,22,9,1.7,1.2,0,8);
    pipe(alloy,30,22,9.6,.92,.7,0,6);
    pipe(black,30,22,10,.51,.6,0,6);
    link(black,[13,18,9.2],[33,26,9.2],.32,.44);
    link(black,[25,23,9.2],[31,15,9.2],.44,.44);
    link(metal,[9,7,9.2],[29,14,9.2],.27,.44);
    for(let i=0;i<7;i++){
      pipe(black,12+i*2.21,9+i*.86,9.5,.43,.5,0,6);
      if(i<4)box(white,16+i*2.5,20+i*1.04,9.6,1.3,.48,.6,0,.37,1.45);
    }
    // Cast-in cable guides and the perimeter of the cooling manifold.
    link(black,[7,17,9],[11,38,9],1.2,2,.25);
    for(let i=0;i<3;i++) box(metal,8+i*.98,22+i*5,9.8,1.86,.87,.85,.18,-.18);
    link(metal,[35,14,5],[46,18,5],1.5,1.7,.37);
    pipe(black,40,16,6,1.6,1,0,8);
    pipe(gold,40,16,6.6,.72,.71,2.1,8);
    plate(obsidian,[12,25,28,33,25,42,13,38],5,16,.86);
    slits(armor,20,34,5,10,1.4,3,2.7,0,.22);
  });
  const otherFace=cheek.clone();otherFace.scale.x=-1;head.add(otherFace);
  for(const s of [-1,1]) {
    eyeLights.push(halo(head,s*16,2.5,6,0xff0b00,63));
    eyeLights.push(halo(head,s*16,2.5,7,0xff3c15,133,.044));
  }
  function update(t,{rise=1,hit=0}={}){
    const bend=ramp(rise,.08,1), gaze=ramp(rise,.24,.93);
    const ignition=ramp(rise,.55,.72);
    const burst=ignition*(1-ramp(rise,.69,.91));
    const current=ignition*(1+.065*sin(8*t))+.66*burst;
    trunk.position.y=220-9.15*bend;
    trunk.rotation.x=.202*bend;
    head.rotation.set(.49+.43*gaze,.21*(1-gaze),-.036*(1-gaze));
    state.set(.68+ignition*.62,current,hit*.6);
    for(const {s,arm,shell,elbow,hand} of joints){
      arm.rotation.z=.086+.25*(1-bend)+s*.052;
      arm.rotation.x=-.36*(1-bend)+.06;
      shell.rotation.z=.15*(1-gaze)+.042*s;
      elbow.rotation.x=-.34-(s===1?.5:.13)*gaze;
      hand.rotation.set(.2*bend,-.55*gaze,.14*s);
    }
    eyeLights.forEach((s,i)=>s.material.opacity=min(1,current*(i%2?.85:.54)));
  }
  update(0,{rise:0});
  return {root,update,target};
}
