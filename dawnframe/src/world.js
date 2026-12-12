import * as THREE from 'three';

// Sky zenith / horizon / fog / cloud light / cloud shade / key light / sky fill / ground bounce / guide paint / deck / seam / kind
const regions = [
  '0076d7 a6fcff a8e7ff fffff5 9cc5eb fff0ce c6e4ff b3b1d4 ff8224 778e9c 435c71 dock',
  '0875d6 bdf9f4 a3e3ed fffdec 91cce3 fff0d6 cffbff abb9cf 48d6bd 99b8bc 4e767e wind',
  '309dc7 ffe5bc eec5a7 fffbe1 e6b9a3 ffdeb0 cde8fb e4a393 fcc734 ae8873 71494b quarry',
  '6e529f ffba71 f39e70 ffdfa1 c16d73 ffb04c f6cfe7 dca6b3 ffaf46 877279 544554 crane',
  '639cce d9f5ff c8e8fa ffffff bbdcfb f9ffff d6efff c0d1ff 1faed6 ccdfea 7994b5 forest',
  '080f32 736ccd 3e508b 8299ff 2b386e 73c7ff 96acff b1a6ef 02f4ef 475373 253457 pipes',
  'ad79ca fcd5c0 f6b1c2 fffce0 c380b3 ffdfae ebd9fa e8abcb 95ffcd b98094 864a6d crystal',
  '152047 808fbc 6078ab 8994ca 353966 acdffe c5c9ff a980c9 e0fa25 4c657f 2f3859 storm',
  '1867ba c3eaf3 9cdef9 fbffff 87c4eb fffaea c5eaff c5c7f0 ff7025 bdcfd8 718496 frost',
  '07052a 9e7dde 59499c cba7ff 342659 a98aff bbb7ff af78e9 eb78ff 544b73 2c2258 stars',
  'd16b40 ffe2a4 f6c083 fff4c8 d78242 ffc968 ffecc8 f4b28e ffb300 bc9870 835646 solar',
  '4442a1 ffd5a3 e5968a ffe7ba c46978 ffd5a3 f3d3ed d48786 ffd07e c6b5a4 8a6265 core'
].map(s=>s.split(' ').map((x,i)=>i===11?x:parseInt(x,16)));
const PI = Math.PI;
const tau = 2*PI;
const menuAxis = -Math.atan2(5,9);
const C = c=>new THREE.Color(c);
const fade = (c,d,a)=>C(c).lerp(C(d),a);
const alloy=0xd4e6ea, steel=0x5f7e92, basalt=0x2e4358, ink=0x1a2c40, white=0xf2f6ef, yellow=0xffb824, orange=0xff7425, mint=0x56ffff;
const cube=new THREE.BoxGeometry();
const {position:bp,normal:bn}=cube.attributes;
const bpIndex=cube.index.array;

// Bake thousands of hard-edged pieces into a few static, vertex-painted meshes.
function batch(parent, opt='distant') {
  const p=[],n=[],c=[],ix=[];
  const v=new THREE.Vector3(), t=new THREE.Vector3(), m=new THREE.Matrix4(), r=new THREE.Matrix4(), e=new THREE.Euler();
  function b(x,y,z,w,h,d,color,rz=0,ry=0,rx=0) {
    const base=p.length/3, rgb=C(color);
    r.makeRotationFromEuler(e.set(rx,ry,rz,'YXZ'));
    m.copy(r).scale(t.set(w,h,d)).setPosition(x,y,z);
    for(let i=0; i<24; i++){
      v.fromBufferAttribute(bp,i).applyMatrix4(m);
      p.push(v.x,v.y,v.z);
      v.fromBufferAttribute(bn,i).applyMatrix4(r);
      n.push(v.x,v.y,v.z);
      c.push(rgb.r,rgb.g,rgb.b);
    }
    for(let i=0; i<36; i++) ix.push(base+bpIndex[i]);
  }
  function finish(){
    if(!p.length) return;
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    geo.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    geo.setIndex(ix);
    const mat=opt==='sky'||opt==='light' ? new THREE.MeshBasicMaterial({vertexColors:true,fog:opt!=='sky'}) : new THREE.MeshLambertMaterial({vertexColors:true});
    const mesh=new THREE.Mesh(geo,mat);
    mesh.castShadow=mesh.receiveShadow=opt==='near';
    parent.add(mesh);
    p.length=n.length=c.length=ix.length=0;
    return mesh;
  }
  return {b,finish};
}
function group(parent,x=0,y=0,z=0,ry=0){
  const g=new THREE.Group(); g.position.set(x,y,z); g.rotation.y=ry; parent.add(g); return g;
}
function makeSky(scene,palette,night,menu,rand){
  const [sky,horizon,,bright,dark]=palette;
  const sunDir = new THREE.Vector3(...(menu?[.258,.178,1]:[-.36,.245,-1])).normalize();
  if(menu)sunDir.applyAxisAngle(new THREE.Vector3(0,1,0),menuAxis);
  const material=new THREE.ShaderMaterial({
    side:THREE.BackSide,depthWrite:false,
    uniforms:{topColor:{value:C(sky)},bottomColor:{value:C(horizon)},sunDir:{value:sunDir},day:{value:night?0:1}, steep:{value:menu?8.5:3.33}},
    vertexShader:`varying vec3 viewDir;
    void main(){
      viewDir = (modelMatrix*vec4(position,0.)).xyz;
      gl_Position = projectionMatrix*vec4(mat3(viewMatrix)*viewDir,1.);
    }`,
    fragmentShader:`varying vec3 viewDir;
    uniform vec3 topColor, bottomColor, sunDir;
    uniform float day, steep;
    void main(){
      vec3 dir=normalize(viewDir);
      float a=clamp(1.-exp(-max(dir.y+.013,0.)*steep),0.,1.);
      vec3 sky=mix(bottomColor,topColor,pow(a,.68));
      float light=max(dot(dir,sunDir),0.);
      vec3 glow=mix(vec3(.3,.48,.9),vec3(1.,.68,.3),day);
      sky+=glow*(.82*pow(light,170.)+.16*pow(light,28.));
      if(length(floor((dir-sunDir)*248.+.5)) < 10.) sky=mix(vec3(.86,.96,1.),vec3(1.,1.,.85),day);
      gl_FragColor=vec4(sky,1.);
      #include <colorspace_fragment>
    }`
  });
  const skyMesh=new THREE.Mesh(new THREE.SphereGeometry(326,42,18),material);
  skyMesh.frustumCulled=false; skyMesh.renderOrder=-15;
  const frame=group(scene,0,0,0,menu?menuAxis:0);
  frame.add(skyMesh);
  const {b,finish}=batch(frame,'sky');
  if(night){
    for(let i=0;i<870;i++){
      const a=rand()*tau,y=rand()*.94+.02,k=rand()**4*.57+.17;
      const x=Math.cos(a)*Math.sqrt(1-y*y), z=Math.sin(a)*Math.sqrt(1-y*y);
      b(250*x,250*y,250*z,k,k,k,fade(bright,0xffffff,rand()));
      if(k>.698) { b(250*x,250*y,250*z,.16,k*3.8,.16,white); b(250*x,250*y,250*z,k*3.2,.16,k*3.2,white); }
    }
  }
  // Build clouds as stratified banks of bright stepped billows and shaded undersides.
  function cloud(x,y,z,s,rot=0){
    const cb=(u,h,w,d,col,zz=0)=>b(x+s*(u*Math.cos(rot)+zz*Math.sin(rot)),y+s*h,z+s*(zz*Math.cos(rot)-u*Math.sin(rot)),s*w,s*d,s*3,col,0,rot);
    const shadow=fade(dark,bright,rand()*.28);
    const mid=fade(shadow,bright,.42);
    const cream=fade(shadow,bright,.84);
    cb(0,.05,49,1.1,shadow);
    cb(-5,1.5,34,2.1,mid,-.3);
    cb(-8,-.8,20,.72,fade(shadow,bright,.17));
    cb(23,1.3,16,.7,mid,-.2);
    cb(-30,.6,7,.65,cream);
    let q=0;
    for(const u of [-16,-8,0,7,15]){
      let h=(6+rand()*8)*(1-Math.abs(u)/29);
      const dz=(q++%2)*1.3;
      cb(u,1.3+h*.37,11.8,h*.68,mid,dz);
      cb(u,1.7+h*.59,10.2,h*.66,cream,dz+.14);
      cb(u-.3,2+h*.75,6.6,h*.5,bright,dz+.12);
      cb(u+1.8,1.4+h*.5,8.3,h*.72,bright,dz-.24);
    }
    cb(-9,1.7,10,.72,cream,-1.2);
    cb(7,1.1,12,1.1,mid,-1.3);
  }
  if (menu){
    cloud(97,22,185,1.36); cloud(20,13,170,1.04);
    cloud(-53,26,187,1.41); cloud(-26,11,145,.8);
    cloud(79,23,160,1.35); cloud(7,6,186,.9); cloud(98,34,125,1.4);
  }
  for(let j=0;j<(menu?10:21);j++){
    let a=rand()*tau;
    if(menu && Math.cos(a)>.57) a+=1.8;
    const d=172+rand()*50;
    cloud(Math.sin(a)*d,11+rand()*57,Math.cos(a)*d,(.73+rand()*1.64)*(night? .73:1),a);
  }
  const skyCloud=finish();
  return t=>{skyCloud.rotation.y=(menu? .022:.06)*Math.sin(t*.077)};
}
const hex=c=>'#'+c.toString(16).padStart(6,'0');
function makeDeck(scene,menu,palette,level,rand){
  // A single mipmapped atlas keeps fine deck seams from shimmering at grazing angles.
  const side=menu?24:92, width=2048;
  const [, , , , , , , , signal,plate,groove,kind]=palette;
  const cv=document.createElement('canvas');cv.width=cv.height=width;
  const g=cv.getContext('2d',{alpha:false});
  g.translate(width/2,width/2);g.scale(width/side,width/side);
  const grid=menu?2:4;
  const dark=hex(menu?0x224057:groove);
  const whiteLine=hex(menu?0xf8faf5:0xe9ede9);
  const high=hex(menu?0xff7925:signal);
  const base=menu?0x6b899d:plate;
  const shade=hex(fade(base,0x09182a,.3).getHex());
  const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  function path(data,color,w,closed){
    g.beginPath();g.moveTo(...data[0]);for(let i=1;i<data.length;i++)g.lineTo(...data[i]);
    if(closed)g.closePath();
    if(!w){g.fillStyle=color;g.fill()}else{g.lineWidth=w;g.strokeStyle=color;g.stroke()}
  }
  fill(-side/2,-side/2,side,side,dark);
  const r=side*.5;
  for(let x=-r; x<r;x+=grid)for(let y=-r;y<r;y+=grid){
    const c=hex(fade(base,rand()>.5?0xffffff:groove,rand()*(menu? .062:.08)).getHex());
    const bevel=grid*.055, a=grid*(menu? .006:.01);
    const coords=[[x+a,y+bevel],[x+bevel,y+a],[x+grid-bevel,y+a],[x+grid-a,y+bevel],[x+grid-a,y+grid-bevel],[x+grid-bevel,y+grid-a],[x+bevel,y+grid-a],[x+a,y+grid-bevel]];
    path(coords,c);
    g.globalAlpha=.3;
    fill(x+bevel,y+a,grid-2*bevel,a,whiteLine);
    fill(x+bevel,y+grid-a*2,grid-2*bevel,a,dark);
    for(const i of [.08,.9])for(const j of [.08,.9])fill(x+grid*i,y+grid*j,grid*.021,grid*.021,dark);
    if(rand()<.19){
      fill(x+grid*.39,y+.12*grid,.22*grid,grid*.048,dark);
      fill(x+grid*.4,y+.145*grid,.2*grid,grid*.025,shade);
    }
    g.globalAlpha=1;
  }
  // Decals: maintenance rails, hazard chevrons, runway markings and a central launch disk.
  function repeat(count,f,off=0) {
    g.save();g.rotate(off);for(let i=0;i<count;i++){f(i);g.rotate(tau/count)}g.restore();
  }
  function cautions(x,y,d,n){
    fill(x,y,d*n,d*.82,dark);
    for(let i=0;i<n;i++){
      const a=x+d*i;
      path([[a,y],[a+.55*d,y],[a+d,y+.82*d],[a+.45*d,y+.82*d]],high);
    }
  }
  function radial(radius,thick,color,n=64){
    const arr=[];
    for(let i=0;i<n;i++)arr.push([Math.sin(tau*(i+.5)/n)*radius,Math.cos(tau*(i+.5)/n)*radius]);
    path(arr,color,thick,true);
  }
  if(menu){
    repeat(4,()=>{
      fill(-6,5.2,12,.6,dark);
      fill(-5.9,5.39,11.8,.045,0===level?high:whiteLine);
      fill(-5.9,5.06,11.8,.048,whiteLine);
      for(let i=-16;i<16;i++)fill(i*.296,5.47,.208,.23,shade);
      cautions(1.8,4.5,.35,7);cautions(-4.25,4.5,.35,7);
      fill(-1.43,4.5,2.86,.26,whiteLine);
      for(let i=-5;i<=5;i++)fill(i*.9-.33,6.05,.67,.11,whiteLine);
    });
    radial(3.27,.91,dark,16);
    radial(3.28,.55,shade,16);
    radial(3.78,.062,whiteLine,16);
    radial(2.72,.09,dark,16);
    radial(2.49,.22,high,16);
    radial(2.25,.042,whiteLine,16);
    radial(1.97,.018,dark,16);
    repeat(16,i=>{
      fill(-.49,3,.98,.45,i%4===0?high:'#6f8496');
      fill(-.47,3.52,.94,.025,i%2?high:whiteLine);
      fill(-.295,3.12,.59,.13,dark);
      fill(-.25,3.14,.5,.066,i%4?'#90ebff':'#fffcce');
      for(let j=-2;j<=2;j++)fill(j*.166-.05,2.055,.1,.075,whiteLine);
    });
    repeat(4,()=>{
      path([[-.48,4.06],[0,3.87],[.48,4.06],[.48,4.26],[0,4.07],[-.48,4.26]],high);
      fill(-.11,1.56,.22,.38,whiteLine);
    });
  }else{
    g.globalAlpha=.84;
    repeat(4,()=>{
      fill(-44,43.52,88,.66,dark);
      fill(-44,43.64,88,.35,high);
      fill(-43.5,42.85,87,.135,whiteLine);
      for(let j=-4;j<=4;j++){
        fill(j*9-2.3,42.21,4.6,.31,high);
        cautions(j*9-2.1,44.8,.72,6);
      }
      for(const dir of [-1,1]){
        fill(dir*5.6,9,.18,33,whiteLine);
        fill(dir*6.2,11,.37,28,dark);
        fill(dir*6.2,11,.37,4.6,high);fill(dir*6.2,35,.37,4,high);
        for(let j=0;j<8;j++)fill(dir*5.1-.06,10.8+j*4,.12,1.86,whiteLine);
        for(let j=0;j<14;j++)fill(dir*6.2,16.1+j*1.35,.37,.11,shade);
      }
      for(let j=0;j<6;j++)fill(-.083,12+j*4,.166,1.7,whiteLine);
      path([[-2.4,40.6],[0,39.3],[2.4,40.6],[2.4,41.4],[0,40.1],[-2.4,41.4]],high);
      path([[8,14],[8,8],[14,8]],high,.32);
      path([[39,32],[39,39],[32,39]],whiteLine,.22);
      path([[28,24],[28,28],[24,28]],shade,.15);
      path([[16,22],[16,16],[22,16]],shade,.15);
    });
    // Each sector gets a different airfield plan, including a charge circuit on the late islands.
    if(kind==='dock'||kind==='crane'){
      repeat(4,()=>{
        for(let i=0;i<3;i++){
          const x=10+i*10.8;
          fill(x,10,9.55,29.2,'rgba(0,21,49,.12)');
          for(let j=0;j<3;j++){
            const y=10.1+j*10;
            path([[x,y+2],[x,y],[x+2.2,y]],whiteLine,.16);
            path([[x+9.4,y+7],[x+9.4,y+9],[x+7.2,y+9]],whiteLine,.16);
          }
          cautions(x+2.75,11,.5,8);
          cautions(x+2.75,37.14,.5,8);
        }
        fill(-3.9,15.3,7.8,.12,whiteLine);
        fill(-3.9,34.9,7.8,.12,whiteLine);
        for(const i of [-1,1]){
          fill(i*3.45-.14,17,.28,12,'rgba(4,18,39,.24)');
          for(let j=0;j<9;j++)fill(i*3.45-.1,17.6+j,.2,.18,dark);
        }
      });
    }else if(kind==='wind'||kind==='pipes'||kind==='stars'){
      const c=kind==='stars'?'#95edff':high;
      radial(32.7,10.6,'rgba(3,21,51,.18)',16);
      radial(38.12,.27,c,16);
      radial(37.78,.11,whiteLine,16);
      radial(27.35,.2,c,16);
      radial(27.65,.08,whiteLine,16);
      repeat(16,()=>{
        for(let j=-1;j<=1;j++){
          const u=j*1.54;
          path([[u-1.5,29],[u+1.1,32.1],[u-1.5,35.2],[u-2.2,35.2],[u+.4,32.1],[u-2.2,29]],c);
        }
        fill(-3.2,36.32,6.4,.29,whiteLine);
        fill(-3.2,27.84,6.4,.29,whiteLine);
      });
      repeat(4,()=>{
        for(let j=0;j<4;j++){
          let y=12+j*3.4;
          path([[-2.2,y+.6],[0,y-.6],[2.2,y+.6],[2.2,y+1.12],[0,y-.08],[-2.2,y+1.12]],high);
        }
        cautions(30,40,.89,9);
      });
    }else if(kind==='quarry'||kind==='crystal'){
      repeat(4,()=>{
        for(let j=0;j<2;j++) {
          const x=j===0?9.5:31;
          fill(x,10,7.2,29,shade);
          for(let i=0;i<22;i++){
            fill(x+.31,10.32+i*1.29,6.62,.12,dark);
            fill(x+.31,10.46+i*1.29,6.62,.12,hex(plate));
          }
          fill(x+.34,10,.34,29,dark);
          fill(x+6.62,10,.34,29,dark);
          cautions(x+.33,10,.82,8);
          cautions(x+.33,38,.82,8);
        }
      });
    }else if(kind==='solar'||kind==='core'||kind==='storm'){
      radial(30.44,2.39,dark,32);
      radial(30.44,1.74,shade,32);
      radial(30.44,.26,high,32);
      radial(28.62,.19,whiteLine,32);
      radial(22.2,.52,shade,16);
      radial(21.43,.18,high,16);
      repeat(16,i=>{
        fill(-1.12,29.11,2.24,2.39,dark);
        fill(-.69,29.6,1.38,1.38,high);
        fill(-.26,29.97,.52,.53,whiteLine);
        fill(-.32,22.2,.64,7,dark);
        fill(-.09,22.2,.18,7,high);
        const trace=[[0,22],[0,18.6],[1.63,16.96],[1.63,12.8],[0,11.16],[0,9]];
        path(trace,dark,.42);
        path(trace,high,.12);
        fill(-.36,18.6,.72,.72,high);
        if(i%4===2){
          fill(-1.9,32.8,3.8,21.6,shade);
          fill(-1.71,32.8,.18,21.6,high);fill(1.53,32.8,.18,21.6,high);
          for(let j=0;j<10;j++)fill(-1.12,33.2+j*2.14,2.24,.32,dark);
        }
      });
    }

    radial(8.64,1.4,dark,16);
    radial(8.6,.73,shade,16);
    radial(7.53,.18,whiteLine,16);
    radial(6.61,.42,high,16);
    repeat(16,()=>{
      fill(-1.17,8.22,2.34,.4,high);
      fill(-1.55,5.37,3.1,.16,dark);
    });
    const glyphs=['75557','26227','71747','71717','55711','74717','74757','71111','75757','75717'];
    const id=String(level+1).padStart(2,'0');
    for(let n=0;n<2;n++){
      const digit=glyphs[id[n]];
      for(let y=0;y<5;y++)for(let x=0;x<3;x++){
        if(Number(digit[y])&(4>>x))fill((n*4+x-3.5)*.95,(y-2.5)*1.16,.951,1.161,whiteLine);
      }
    }
    g.globalAlpha=1;
  }
  // Fine chips make painted metal read as a material instead of a flat color.
  for(let i=0;i<12500;i++){
    const unit=grid*.012, x=rand()*side-r,y=rand()*side-r;
    g.globalAlpha=.06+rand()*.105;
    fill(x,y,(1+Math.floor(rand()*3))*unit,unit,rand()>.64?whiteLine:dark);
  }
  if(kind==='forest'||kind==='frost'){
    // Frost irregularly fills seams near the deck edges.
    for(let j=0;j<82;j++){
      const x=rand()*90-45,y=rand()*90-45;
      if(Math.max(Math.abs(x),Math.abs(y))<10)continue;
      const w=rand()*4.22+1.86;
      g.globalAlpha=.17;
      for(let k=0;k<9;k++)fill(x+(rand()-.5)*w,y+(rand()-.5)*w,w*(.24+rand()*.84),w*(.24+rand()*.56),'#ffffff');
    }
  }
  if(menu){
    g.globalAlpha=1;
    const ao=g.createRadialGradient(0,0,.41,0,0,2.74);
    ao.addColorStop(0,'rgba(4,19,42,.56)');
    ao.addColorStop(.54,'rgba(10,30,50,.34)');
    ao.addColorStop(1,'rgba(10,34,58,0)');
    fill(-3,-3,6,6,ao);
  }
  const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(side,side),new THREE.MeshLambertMaterial({map:tex}));
  floor.rotation.x=-PI/2; floor.receiveShadow=true;
  scene.add(floor);
  return tex;
}

/**
 * Adds one island to a fresh scene. Level numbers are zero-based, t is seconds.
 * The returned obstacle footprints cover every solid inside the playable square.
 * Dispose the shadow map and deck atlas here, then release the scene's meshes
 * and materials with the same traversal used for other game objects.
 */
export function createWorld(scene,level=0,menu=false){
  let seed=1729+level*521;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const pick=arr=>arr[Math.floor(rand()*arr.length)];
  const palette=regions[menu?0:level];
  const [,,mist,,,sunlight,fill,bounce,paint,,,kind]=palette;
  const night=['pipes','storm','stars'].includes(kind), snow=kind==='forest'||kind==='frost';
  const amber=['crane','solar','core','quarry'].includes(kind);
  const jewel=kind==='crystal',barren=night||amber||jewel;
  const neon=night?paint:mint;
  const anim=[],obstacles=[];
  const skyLight=new THREE.HemisphereLight(fill,bounce,menu?2.1:night?1.75:2.05);
  const sun=new THREE.DirectionalLight(sunlight,menu?2.64:night?2.05:2.13);
  sun.position.set(...(menu?[14,15,-9]:[-42,78,31]));
  sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048);
  const reach=menu?10:62;
  Object.assign(sun.shadow.camera,{left:-reach,right:reach,bottom:-reach,top:reach,near:.5,far:menu?60:214});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias=-.0003;
  sun.shadow.normalBias=menu? .012:.044;
  const rim=new THREE.DirectionalLight(night?0x92faff:0xd8f8ff,menu?1.04:.64);
  rim.position.set(-.51,.35,1);
  scene.add(sun,skyLight,rim);
  scene.fog=new THREE.Fog(mist,menu?5:30,menu?116:night?168:185);
  anim.push(makeSky(scene,palette,night,menu,rand));
  const tex=makeDeck(scene,menu,palette,level,rand);
  const scenery=group(scene,0,0,0,menu?menuAxis:0);
  const close=batch(scene,'near'),decor=batch(scenery),lit=batch(scenery,'light');
  const {b}=decor, glow=lit.b, piece=close.b;

  const grass=snow?[white,0xd2efff,0xb5d7f2]:jewel?[0xf9b5a2,0xeb8a9f,0xce6387]:amber?[0xe49352,0xdd6539,0xb15d4f]:night?[steel,basalt,0x6274a0]:[0xaddc4f,0x8ec53a,0x509a4b];
  const rock=amber?[0xbd6148,0x833f38,0x814849,0xd17b4c]:jewel?[0xae6287,0x815189,0xbf6d86]:[0x416877,0x497586,0x678399,0x5e757e];
  function tree(x,y,z,s){
    if(jewel || kind==='quarry') {
      for(let i=-1;i<=1;i++){
        const h=(i===0?4.9:1.3+rand()*2.3)*s;
        b(x+i*.98*s,y+h*.39,z,s,h,s,i?0xfbc863:0x6de6ea,-i*.27);
        glow(x+i*1.4*s,y+h*.85,z,s*.57,.6*s,s*.6,i?0xff937b:0xaffffa,-i*.24);
      }
      return;
    }
    const leaf=snow?[0xb7dff2,0x4d91a2,0x2a6877]:[0x88cb4a,0x4baf58,0x257668];
    b(x,y+1.4*s,z,.48*s,2.8*s,.48*s,0x524b45);
    if(kind==='frost'){
      b(x,y+2.9*s,z,.48*s,5.8*s,.48*s,white);
      for(let i=0;i<6;i++)b(x,y+s*(i*.6+.77),z,.5*s,s*.096,.5*s,ink);
      b(x,y+4.5*s,z,1.88*s,2.12*s,1.8*s,0x7dbed9);
      b(x-.54*s,y+5.32*s,z,1.18*s,1.77*s,1.48*s,0xd7ebf0);
      b(x+.44*s,y+5.94*s,z,1.16*s,1.16*s,1.3*s,0xebfafe);
    }else if(snow){
      for(let i=0;i<3;i++){
        const w=(2.4-i*.61)*s;
        b(x,y+(1.22+i*.86)*s,z,w,.92*s,w,leaf[2-i]);
        b(x,y+(1.62+i*.86)*s,z,w+.16*s,.38*s,w+.16*s,white);
      }
    } else {
      b(x,y+2.2*s,z,2.36*s,1.25*s,2.26*s,leaf[2]);
      b(x+.18*s,y+2.9*s,z,2.4*s,1.32*s,2.48*s,leaf[1]);
      b(x-.74*s,y+2.88*s,z-.83*s,1.64*s,1.26*s,1.32*s,leaf[0]);
      b(x+.45*s,y+3.62*s,z+.12*s,1.58*s,.76*s,1.63*s,leaf[0]);
    }
  }
  function island(x,y,z,s,fine=true){
    const n=fine?9:5;
    for(let i=0;i<n;i++){
      const dx=i?Math.sin(tau*i/(n-1))*s*.69:0;
      const dz=i?Math.cos(tau*i/(n-1))*s*.66:0;
      const size=s*(i? .58+rand()*.4:1.45), h=i?s*(.7+rand()*.96):s*2;
      const top=i?y-rand()*s*.67:y;
      b(x+dx,top-h*.5,z+dz,size,h,size,pick(rock));
      b(x+dx,top-.052*s,z+dz,size+.07*s,.109*s,size+.066*s,pick(grass));
      if(!fine)continue;
      b(x+dx*.97,top-h,z+dz*.97,size*.72,h*.38,size*.7,pick(rock));
      b(x+dx*1.12,top-.14*s,z+dz*1.14,size*.81,.21*s,size*.95,grass[2]);
      if(rand()>.33&&!night)tree(x+dx,top,z+dz,s*(.054+rand()*.082));
      if(!i||rand()>.35) continue;
      const a=x+dx*1.22,c=z+dz*1.22;
      b(a,top-.46*h,c,size*.72,.8*h,size*.77,pick(rock));
      b(a,top-.08*h,c,size*.75,.11*h,size*.8,grass[2]);
    }
  }
  function turbine(x,y,z,s,angle=0){
    b(x,y+5.2*s,z,.71*s,10.4*s,.71*s,alloy);
    b(x,y+1.65*s,z,1.17*s,3.3*s,1.17*s,steel);
    b(x,y+3.33*s,z,1.17*s,.44*s,1.17*s,orange);
    b(x,y+10.28*s,z,1.6*s,1.6*s,3*s,white,0,angle);
    const g=group(scenery,x-Math.sin(angle)*1.67*s,y+10.3*s,z-Math.cos(angle)*1.67*s,angle);
    const rotor=batch(g);
    rotor.b(0,0,0,1.2*s,1.2*s,.85*s,steel);
    rotor.b(0,0,-.44*s,.9*s,.9*s,.63*s,orange);
    for(let i=0;i<3;i++){
      const a=i*tau/3;
      for(const [offset,size,width,col] of [[1.74,2.6,.73,white],[4.31,2.56,.51,white],[5.85,.57,.51,orange],[6.5,.77,.38,white]]){
        rotor.b(-Math.sin(a)*offset*s,Math.cos(a)*offset*s,0,width*s,size*s,s*.32,col,a);
      }
    }
    const mesh=rotor.finish();const a=rand()*tau;
    anim.push(t=>{mesh.rotation.z=a+t*.43;});
  }
  function tower(x,y,z,s,accent=paint){
    const T=(a,h,c,w,d,e,col)=>b(x+a*s,y+h*s,z+c*s,w*s,d*s,e*s,col);
    T(0,6,0,5.4,12,5.4,steel);
    T(.66,6,0,3.7,11.9,5.76,alloy);
    T(.55,10,0,5.32,1.24,5.89,accent);
    T(-1.85,5.9,0,1.1,11.2,5.88,basalt);
    for(let i=0;i<5;i++)T(-1.85,4+i*1.36,0,.81,.27,5.97,white);
    for(const d of [-1,1]){
      T(d*3.12,3.6,.24,1.16,7.2,4.9,alloy);
      T(d*3.1,7.1,.24,1.25,.34,5.02,accent);
      T(d*2.65,8.7,0,.63,3.5,3.2,steel);
      T(d*2.66,8.7,.5,.7,3.5,.97,basalt);
    }
    T(0,12.1,0,5.97,.83,5.97,ink);
    T(0,12.78,0,7.2,.55,7.2,white);
    T(0,13.46,0,6.4,.86,6.4,0x205974);
    T(0,14.16,0,7.37,.74,7.37,accent);
    T(0,14.65,0,6.9,.31,6.9,white);
    T(0,15.32,0,3.9,1.04,3.9,alloy);
    T(0,16.97,0,1.27,2.36,1.32,steel);
    T(0,18.9,0,.33,4,.32,white);
    T(-1.43,16.2,0,.16,2.14,.16,basalt);
    glow(x,y+20.89*s,z,.47*s,.62*s,.47*s,orange);
    for(let i=-2;i<=2;i++)T(i*1.2,13.4,0,.13,.98,6.5,alloy);
    for(let j=0;j<4;j++)glow(x+.3*s,y+(3.72+j*1.6)*s,z,1.86*s,.21*s,5.85*s,neon);
  }
  function gantry(x,y,z,s,theta=0){
    const G=(a,h,c,w,d,e,col)=>b(x+(a*Math.cos(theta)+c*Math.sin(theta))*s,y+h*s,z+(c*Math.cos(theta)-a*Math.sin(theta))*s,w*s,d*s,e*s,col,0,theta);
    G(0,3.4,0,3.6,6.8,3.8,basalt);
    G(0,8,0,2.65,12,2.45,orange);
    G(0,9,0,1.53,8,2.56,steel);
    G(0,15.7,0,2.1,4,2.22,white);
    G(0,15.4,0,2.35,1.2,2.54,orange);
    G(4.3,13.32,0,19.3,1.7,2.34,orange);
    G(4.26,13.1,0,18.73,.23,2.42,white);
    G(-3,11.7,0,3.76,1.8,2.58,steel);
    G(1.38,11,0,2.45,2.3,3.25,alloy);
    G(1.84,11.48,0,1.77,.73,3.36,0x1b6384);
    for(const i of [-1,1])G(8+i*.9,10,0,.1,6,.1,ink);
    G(8,6.48,0,4.5,2.18,2.22,0x3280a4);
    G(8,7.56,0,4.58,.24,2.36,yellow);
    for(let j=0;j<6;j++)G(6.19+j*.72,6.48,0,.19,1.78,2.29,steel);
  }
  // Silhouettes on the adjacent islands identify each sector even from the air.
  function relay(x,z,theta){
    const s=1.08;
    const B=(u,y,v,w,h,d,col,rz=0)=>b(x+s*(u*Math.cos(theta)+v*Math.sin(theta)),s*y,z+s*(v*Math.cos(theta)-u*Math.sin(theta)),w*s,h*s,d*s,col,rz,theta);
    B(0,3,0,6,9,6,steel);
    B(0,7.4,0,6.6,.76,6.6,orange);
    B(0,9,0,3.75,3.6,3.75,white);
    B(0,11,0,3.06,1.83,3.06,basalt);
    for(let i=-5;i<=5;i++){
      const xx=1.42*i,y=12+i*i*.104,depth=15.49*Math.sqrt(1-i*i/32);
      B(xx,y,0,1.54,1.25,depth,steel,0);
      B(xx,y+.62,0,1.52,.48,depth+.17,white);
      B(xx+.24, y-.32,0,.12,.73,depth+.38,basalt);
    }
    for(const sign of [-1,1])B(sign*3.12,17.7,0,.24,8.25,.24,steel,sign*.73);
    B(0,20.6,0,1.08,2.16,1.08,orange);
    glow(x,21.9*s,z,1.16,.49,1.16,neon);
    B(4.35,8.31,0,.38,17.33,.38,steel);
    B(4.35,17,0,.68,.68,.68,yellow);
  }
  function panels(x,z,theta){
    const G=(u,y,v,w,h,d,col)=>b(x+u*Math.cos(theta)+v*Math.sin(theta),y,z+v*Math.cos(theta)-u*Math.sin(theta),w,h,d,col,0,theta);
    G(0,4,0,3.5,10,3.6,basalt);
    G(0,8,0,5.2,4.6,5.4,alloy);
    G(0,10.25,0,5.7,.72,5.7,paint);
    const slope=-.77;
    const module=(u,v,e,w,d,h,col)=>{
      const a=v*Math.cos(slope)+e*Math.sin(slope);
      b(x+u*Math.cos(theta)+a*Math.sin(theta),12+e*Math.cos(slope)-v*Math.sin(slope),z+a*Math.cos(theta)-u*Math.sin(theta),w,h,d,col,0,theta,slope);
    };
    module(0,0,0,23.2,15,.52,alloy);
    for(let i=-3;i<=3;i++) for(let j=-2;j<=2;j++){
      module(i*3.19,j*2.82,.39,3.03,2.65,.28,pick([0x436cb2,0x154886,0x355696]));
      module(i*3.19,j*2.82,.54,.065,2.64,.05,0xa3dfff);
    }
  }
  function orbit(x,y,z,r,theta,speed,core){
    const g=group(scenery,x,y,z,theta),rig=batch(g),illum=batch(g,'light');
    for(let i=0;i<32;i++){
      const a=i*tau/32,u=Math.sin(a),v=Math.cos(a),k=i%8===0;
      rig.b(u*r,v*r,0,k?r*.24:r*.18,k?r*.25:r*.056,2.04,k?alloy:steel,-a);
      illum.b(u*r*.973,v*r*.973,-.04,r*.152,k?r*.08:r*.029,2.23,core?0xffdd7c:0xd48aff,-a);
      if(i%4===0){
        rig.b(u*r*1.05,v*r*1.05,.5,r*.16,r*.22,2.68,core?orange:basalt,-a);
        illum.b(u*r*1.08,v*r*1.08,.5,r*.09,r*.09,2.75,core?0xffffac:0x85feff,-a);
      }
    }
    if(core){
      const m=r*.54;
      for(const j of [-1,0,1])illum.b(0,0,0,j?m:1.64*m,j===0?m:j>0?m*1.64:m,j<0?m*1.64:m,0xffee91);
      illum.b(0,0,0,1.39*m,1.39*m,1.39*m,0xffd757);
      const heart=new THREE.Mesh(new THREE.BoxGeometry(m*.87,m*.87,m*1.94),new THREE.MeshBasicMaterial({color:0xffffec,fog:false}));
      g.add(heart);
    }
    rig.finish();illum.finish();
    anim.push(t=>{g.rotation.z=t*speed;g.rotation.y=theta+.19*Math.sin(t*.5)});
  }
  function conduit(x,z,theta,storm){
    const A=(u,y,v,w,h,d,color,f=b)=>f(x+u*Math.cos(theta)+v*Math.sin(theta),y,z+v*Math.cos(theta)-u*Math.sin(theta),w,h,d,color,0,theta);
    for(const i of [-1,0,1]){
      const y=7+i*3;
      A(0,y,0,30,2.54,2.46,basalt);A(0,y,0,30,.49,2.52,i===0?0x73eaff:neon,glow);
      for(const j of [-10,-5,5,10]) A(j,y,0,.7,2.91,2.71,steel);
    }
    A(0,6,0,4.9,16,4.9,steel);
    A(0,14,0,5.9,.73,5.9,neon,glow);
    A(0,15,0,5.62,1.21,5.62,alloy);
    if(storm){
      A(0,24,0,.74,18,.74,basalt);
      for(let j=0;j<6;j++) {
        const w=6-j*.6;
        A(0,16.42+j*1.72,0,w,1.03,w,steel);
        A(0,16.72+j*1.72,0,w+.2,.33,w+.2,j%2?neon:white,glow);
      }
      A(0,30.4,0,1.66,2,1.66,white);
      A(0,33.7,0,.84,1.52,.84,neon,glow);
    }
  }
  function ship(x,y,z,theta,scale){
    const g=group(scenery,x,y,z,theta),hull=batch(g),strips=batch(g,'light');
    const H=hull.b;
    g.scale.setScalar(scale);
    H(0,0,0,14,2.6,4.4,steel);
    H(0,-1,0,11,1.92,3.6,basalt);
    H(5.6,.1,0,4.36,1.78,3.65,alloy);
    H(6.4,.6,0,3.1,.92,3.86,0x205173);
    H(6.32,.94,0,3.16,.18,4.02,white);
    H(1.42,1.27,0,9,.63,4.8,white);
    H(-4.1,1.72,0,3.35,2.7,3.44,alloy);
    H(-4.1,2.75,0,4.41,1.02,4.1,0x225375);
    H(-4.1,3.29,0,4.6,.37,4.32,orange);
    H(-4.1,3.78,0,1.6,1,1.65,steel);
    H(-4.1,4.9,0,.14,2.5,.17,white);
    for(const i of [-1,1]){
      const dz=i*2.58;
      H(-2.6,-.84,dz,8.96,1.6,1.8,orange);
      H(-3.4,-1.1,dz,6.5,.68,1.86,alloy);
      H(-6.92,-.87,dz,1.32,1.47,1.57,basalt);
      strips.b(-7.78,-.87,dz,.46,1.06,1.1,mint);
      H(3.62,.13,i*2.26,4.89,.24,.28,orange);
      for(let j=0;j<3;j++){
        H(-.92+j*2,2.1,i*1.08,1.9,1.08,1.86,[orange,0x2971a6,yellow][j]);
        strips.b(1.5+j*1.4,-.66,i*2.24,.73,.28,.06,mint);
      }
    }
    hull.finish();strips.finish();
    anim.push(t=>{g.position.y=y+Math.sin(t*.72)*.44*scale;g.position.x=x+Math.sin(t*.19)*2.7*scale;});
  }
  if(menu || kind==='dock'||kind==='wind'){
    const flock=group(scenery),gulls=batch(flock,'light');
    for(let i=0;i<6;i++){
      const x=rand()*10,y=rand()*2.42,z=rand()*5,s=.46+rand()*.52;
      gulls.b(x,y,z,s*.24,s*.21,s*.52,basalt);
      for(const sign of [-1,1]){
        gulls.b(x+sign*s*.29,y+s*.12,z,s*.6,s*.16,s*.21,basalt,sign*.42);
        gulls.b(x+sign*s*.74,y+s*.18,z,s*.34,s*.12,s*.17,basalt,sign*-.31);
      }
    }
    const birds=gulls.finish();birds.scale.setScalar(menu? .68:1.64);
    anim.push(t=>{
      birds.position.set((menu?3.9:8)+Math.sin(t*.12)*22,(menu?12.62:23)+Math.sin(t*.89)*.43,menu?45:-71);
    });
  }
  if(!menu){
    if(kind==='dock')ship(22,16,-59,.29,1.25);
    else if(kind==='crane')ship(-16,17,-66,-.32,2.18);
    if(kind==='stars'){
      orbit(0,18,-64,17,Math.PI,.103,false);
      orbit(64,18,0,17,-PI/2,-.12,false);
      orbit(-64,18,0,17,PI/2,-.12,false);
      orbit(0,18,64,17,0,.11,false);
    }
    if(kind==='core'){
      orbit(0,16,-62,13,PI,.17,true);
      orbit(0,16,-62,18,PI,-.11,false);
    }
    if(kind==='quarry'){
      for(let i=0;i<4;i++){
        const a=i*PI/2;
        const conveyor=(u,y,w,h,d,color,rz=0)=>b(u*Math.cos(a)-62*Math.sin(a),y,-u*Math.sin(a)-62*Math.cos(a),w,h,d,color,rz,a);
        for(const sign of [-1,1]){
          conveyor(sign*20,5,3,14,6,steel);
          conveyor(sign*20,11,6,2.33,8,orange);
          conveyor(sign*20,13,4,2.62,4,basalt);
        }
        conveyor(0,12.6,38,1.2,4,basalt);
        conveyor(0,12.74,38,.31,4.18,yellow);
        for(let j=-6;j<=6;j++){
          conveyor(j*2.76,11.36,2.3,.76,4.2,steel);
          if(rand()>.41)conveyor(j*2.76,14,2.3,1.8,2.8,pick(rock));
        }
      }
    }
    if(kind==='crystal'){
      const shards=batch(scenery,'light');
      for(let j=0;j<96;j++){
        const a=rand()*tau,d=58+rand()*12,h=5+rand()*19,w=rand()*1.83+.38;
        shards.b(Math.cos(a)*d,h,Math.sin(a)*d,w,w,w,pick([0xffc478,0xff97c8,0xadffff]),a,rand()*tau,PI/4);
      }
      const crystals=shards.finish();
      anim.push(t=>{crystals.position.y=Math.sin(t*.8);crystals.rotation.y=t*.017;});
    }
  }
  if(snow||kind==='storm'){
    const rain=!snow, n=rain?1350:910;
    const weather=batch(scene,'sky');
    for(let j=0;j<n;j++){
      const w=rain? .025:rand()*.085+.039;
      weather.b(rand()*119-59.5,rand()*48,rand()*119-59.5,w,rain? .84:w,w,rain?0x99b3ee:white,rain? .2:rand()*PI);
    }
    const flecks=weather.finish();
    const pos=flecks.geometry.attributes.position,centers=new Float32Array(pos.count);
    for(let i=0;i<pos.count;i+=24){
      let y=0;
      for(let j=0;j<24;j++)y+=pos.getY(i+j);
      centers.fill(y/24,i,i+24);
    }
    flecks.geometry.setAttribute('centerY',new THREE.BufferAttribute(centers,1));
    flecks.material.transparent=true;
    flecks.material.opacity=rain? .35:.81;
    flecks.material.depthWrite=false;
    flecks.frustumCulled=false;
    flecks.material.onBeforeCompile=shader=>{
      shader.uniforms.fall=time;
      shader.vertexShader='uniform float fall; attribute float centerY;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        'vec3 transformed=position; transformed.y+=mod(centerY-fall,48.)-6.-centerY;');
    };
    const time={value:0};
    anim.push(t=>{
      time.value=(t*(rain?26:2.38))%48;
      flecks.position.x=Math.sin(t*(rain?1.42:.56))*2.36;
      if(rain)sun.intensity=2.05+1.14*Math.pow(Math.max(0,Math.sin(t*.72)),134);
    });
  }

  // A broad ring of distant ridges hides the platform horizon at every bearing.
  for(let i=0;i<(menu?22:58);i++){
    const a=menu?-.8+i*.08:tau*i/58;
    const d=(menu?88:110)+rand()*38, h=(menu?1:2)+rand()*(menu?8:26);
    const w=7+rand()*13;
    const x=d*Math.sin(a),z=d*Math.cos(a);
    b(x,h/2-18,z,w,h+36,w,pick(rock));
    b(x,h-3.54,z,w*.76,8,w*.77,pick(rock));
    b(x,h+1.3,z,w*.42,6,w*.48,pick(rock));
    if(snow || rand()>.7)b(x,h+4.44,z,w*.44,.94,w*.5,snow?white:pick(grass));
  }

  if(menu){
    island(14,-3.5,44,6.7);
    tower(14.1,-3.5,44,.605);
    tower(21.6,-5.4,54,.53);
    island(31,-2,53,7.6);
    turbine(30.5,-2,52,1.04,.46);
    turbine(35,-2,54,.72,.45);
    island(-14,-2.2,48,6.7);
    turbine(-14.36,-2.2,48,.85,-.37);
    island(-9.58,-3.45,25,4.6);
    tree(-8.21,-3.45,25,1.08);
    tree(-7.22,-3.45,26.2,1.36);
    tree(-9.86,-3.45,25.3,1.26);
    island(5.6,-4.5,25,3.9);
    tree(5.53,-4.5,25,.98);
    island(-6.6,-5.2,45,4.56);
    tower(-6.7,-5.2,45,.4);
    island(39,5.7,77,5.15);
    island(8,3.9,85,2.65);
    island(-35.6,9,102,4.25);
    gantry(37,-4.1,38,.76,2.8);
    for(let i=0;i<13;i++) {
      const x=-28+i*5.5;
      b(x,-4-i%3,70,3.8,12+rand()*8,4,i%3?alloy:steel);
    }
  }else{
    for(let i=0;i<16;i++){
      const a=i*tau/16, d=(74+rand()*11)/Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a)));
      const x=Math.sin(a)*d,z=Math.cos(a)*d,s=8+rand()*5,y=rand()*7-5;
      island(x,y,z,s);
      if(kind==='storm'||kind==='pipes')conduit(x,z,a,kind==='storm');
      else if(kind==='solar'&&i%3!==0)panels(x,z,a);
      else if(snow&&i%3===0)relay(x,z,a);
      else if(kind==='wind' || (kind==='dock'&&i%4===1))turbine(x,y,z,1.7+rand()*.58,a);
      else if(['dock','crane'].includes(kind) && i%2===0)gantry(x,y,z,1.45+rand()*.56,a);
      else if(['quarry','crystal','forest','frost'].includes(kind)&&i%3!==0){
        for(let j=-1;j<=1;j++)tree(x+5*j,y,z,1.8+rand()*2.55);
      }else if(kind==='solar'||kind==='core'||kind==='stars'){
        if((kind==='stars'&&i%4===0)||(kind==='core'&&i===8))continue;
        if(i%4===0)tower(x,y,z,1.66);
        else{
          for(let q=0;q<2;q++){
            const h=11+q*6, w=5;
            b(x+q*3,y+h*.5,z,w,h,w,alloy,0,a);
            b(x+q*3,y+h,z,w+.33,2.5,w+.33,basalt,0,a);
            glow(x+q*3,y+h,z,w+.5,.64,w+.5,paint,0,a);
            b(x+q*3,y+h+4,z,w,6,w,white,0,a);
          }
        }
      }else tower(x,y,z,.73+rand()*.97,paint);
    }
  }
  // Four-sided low crash barriers, kept below the chase camera.
  const side=menu?10:45.52,count=menu?8:18,spacing=side*2/count;
  for(let i=0;i<4;i++){
    const horizontal=i%2===0;
    const edge=(x,y,z,w,h,d,c,fn=piece)=>fn(horizontal?x:z,y,horizontal?z:x,horizontal?w:d,h,horizontal?d:w,c);
    const dir=i<2?1:-1;
    edge(0,.14,dir*side,side*2,.28,.64,basalt);
    for(let j=0;j<count;j++){
      const x=-side+spacing*(j+.5);
      edge(x,.48,dir*side,.55,.96,.72,steel);
      edge(x,.86,dir*side,.63,.22,.75,paint);
      edge(x,.46,dir*(side-.36),.35,.36,.09,ink);
      edge(x,.46,dir*(side-.42),.18,.25,.05,neon,menu?piece:glow);
      if(j===count-1)continue;
      for(const y of [.53,.89])edge(x+spacing*.5,y,dir*side,spacing-.32,.12,.15,y>.7?alloy:steel);
      edge(x+spacing*.5,.95,dir*side,spacing*.62,.094,.133,j%2?paint:alloy,menu?piece:glow);
    }
    if(menu || !barren){
      const n=menu?7:15;
      for(let j=0;j<n;j++){
        const x=side*(rand()*1.92-.96),z=dir*(side+.5);
        edge(x,.22,z,1.8,.44,.76,grass[2]);
        for(let k=0;k<4;k++){
          const h=.46+rand()*.73,a=x+(rand()-.5)*1.55;
          edge(a,h*.5,z,.25+rand()*.5,h,.33+rand()*.55,pick(grass));
          if(rand()>.51)edge(a,h+.081,z,.15,.16,.18,pick([yellow,white,orange]));
        }
      }
    }
  }
  if(menu){
    // Wind-swept planters outside the hangar railing.
    for(const [x,z,angle] of [[.85,10.7,0],[-10.7,5.94,PI/2],[7.9,10.68,0]]){
      const flower=(u,h,d,w,l,k,col)=>piece(x+u*Math.cos(angle)+d*Math.sin(angle),h,z+d*Math.cos(angle)-u*Math.sin(angle),w,l,k,col,0,angle);
      flower(0,.37,0,3.37,.74,.82,steel);
      flower(0,.72,0,3.48,.17,.94,alloy);
      for(let i=0;i<22;i++){
        const u=rand()*3.12-1.56,h=.88+rand()*.44,d=rand()*.63-.315;
        flower(u,h-.19,d,.31,.44,.29,pick([0x2e9c67,0x71ce4e,0xa5d743,0x50b14b]));
        if(i%2===0){
          const top=h+.14+rand()*.14;
          flower(u,h+.12,d,.044,.26,.05,0x4b973c);
          flower(u,top,d,.16,.17,.16,pick([yellow,white,0xff8763]));
        }
      }
    }
  }
  function cargo(x,z,w,d,h,col,base=0) {
    const y=base+h*.5;
    piece(x,y,z,w-.26,h-.27,d-.22,col);
    for(const i of [-1,1]){
      piece(x,y+i*(h-.24)*.5,z,w-.06,.24,d-.07,basalt);
      piece(x,y+i*(h-.62)*.5,z,w-.12,.18,d-.05,col);
      for(const j of [-1,1]){
        piece(x+i*(w-.37)*.5,y,z+j*(d-.35)*.5,.37,h,.35,steel);
        piece(x+i*(w-.37)*.5,base+h-.38,z+j*(d-.31)*.5,.38,.39,.3,yellow);
      }
    }
    for(const along of [true,false]){
      const len=along?w:d;
      const n=Math.ceil(len/.76);
      for(let j=1;j<n;j++){
        const u=(j/n-.5)*(len-.37);
        piece(x+(along?u:0),y,z+(along?0:u),along? .16:w-.14,h-.73,along?d-.13:.16,fade(col,ink,.24));
      }
      for(const i of [-1,1]){
        const u=i*len*.268;
        piece(x+(along?u:0),y+.39,z+(along?0:u),along? .87:w-.02,.47,along?d-.02:.87,white);
        piece(x+(along?u:0),y+.36,z+(along?0:u),along? .62:w,.13,along?d:.62,basalt);
      }
    }
  }
  function cover(x,z,w,d,h,idx) {
    obstacles.push({x,z,w,d,h});
    const shape=kind==='quarry'||jewel;
    if(shape){
      const cols=4,rows=3;
      piece(x,h*.28,z,w,h*.56,d,pick(rock));
      for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
        const a=x+((i+.5)/cols-.5)*w,c=z+((j+.5)/rows-.5)*d;
        const top=(j===1&&i===2)?h:(.65+.32*rand())*h;
        piece(a,top*.5,c,w/cols-.012,top,d/rows-.012,pick(rock));
        piece(a,top-.15,c,w/cols-.015,.31,d/rows-.015,pick(grass));
        if(rand()>.32 && top+.55<h)piece(a,top+.27,c,.84,.56,.77,jewel?0x38f6d8:yellow);
      }
    }else if(['dock','wind','crane'].includes(kind) || (snow && idx%3===0)) {
      const col=pick([0x3491af,0xde6632,0xeb9d21,0x4687a4,alloy]);
      if(h>5){cargo(x,z,w,d,h*.5,col);cargo(x,z,w,d,h*.5,col===alloy?orange:alloy,h*.5);}
      else cargo(x,z,w,d,h,col);
      if(snow)piece(x,h-.04,z,w,.25,d,white);
    }else if(snow){
      piece(x,h*.4,z,w-.22,h*.8,d-.27,steel);
      piece(x,h*.78,z,w,.51,d,0xabc9dd);
      piece(x,h*.8+.19,z,w-.23,.33,d-.33,white);
      for(let j=0;j<5;j++){
        const u=x+(rand()-.5)*w*.72,v=z+(rand()-.5)*d*.66;
        piece(u,h-.35,v,w*.24,.71,d*.32,white);
      }
      piece(x,h*.58,z,w-.12,.34,d-.09,paint);
      piece(x,h*.13,z,w,.84,d,basalt);
      for(const dir of [-1,1])piece(x+dir*w*.31,h*.37,z,w*.096,h*.74,d-.06,alloy);
    }else{
      piece(x,h*.5,z,w-.42,h-.28,d-.42,basalt);
      for(const i of [-1,1]){
        piece(x,h*.5+i*(h*.5-.32),z,w,.64,d,steel);
        piece(x,h*.5+i*(h*.5-.16),z,w-.04,.32,d-.04,alloy);
        for(const j of [-1,1]){
          piece(x+i*(w*.5-.33),h*.5,z+j*(d*.5-.33),.66,h-.39,.66,night?steel:white);
          piece(x+i*(w*.5-.33),h*.5,z+j*(d*.5-.33),.68,h*.36,.68,paint);
        }
      }
      for(let i=0;i<4;i++)piece(x,h*.32+i*h*.107,z,w-.31,.16,d-.31,ink);
      glow(x,h*.73,z,w-.23,.18,d-.23,neon);
      for(let i=0;i<4;i++)piece(x+w*(i-1.5)*.18,h-.11,z,w*.126,.26,d*.7,basalt);
    }
    piece(x,.008,z,w+.3,.016,d+.3,ink);
  }
  if(!menu){
    // Open lanes for racing, offset shelter for defense, and spacious central arenas for bosses.
    const layouts=[
      [[-18,18,9,4],[17,21,6,5],[-31,1,5,11],[29,-4,6,11],[-13,-11,5,7],[15,-15,8,5],[-26,-29,10,5],[28,-29,6,6],[-30,32,7,5],[34,29,5,7]],
      [[-31,25,9,5],[28,28,7,6],[-13,10,5,8],[15,3,6,6],[-34,-9,5,8],[33,-7,7,7],[-13,-29,8,6],[9,-22,7,5]],
      [[-24,24,7,8],[17,29,8,6],[15,9,4,8],[-15,2,9,4],[-32,-7,5,6],[30,-7,6,9],[-17,-21,10,5],[15,-22,7,7],[-2,-36,6,5],[36,11,4,5]],
      [[-20,19,8,5],[23,21,6,6],[-31,0,4,9],[31,-4,6,9],[-21,-24,10,4],[19,-23,9,5],[-33,32,5,6],[34,32,6,7]],
      [[-16,15,6,5],[13,17,7,5],[-13,-16,7,6],[16,-11,7,6],[-34,0,8,6],[35,2,7,12],[-30,29,7,7],[30,28,6,6],[-32,-28,8,7],[30,-32,9,7],[0,-31,8,5]]
    ];
    const layout=layouts[[0,1,2,3,4,1,2,3,4,1,2,3][level]];
    layout.forEach(([x,z,w,d],i)=>{
      // Leave room for the swept path of the second hairpin at the wind farm.
      if(level===1&&i===6){x=-7;z=-14}
      const shift=level<5?0:Math.sin(i*11.5+level)*3;
      cover((level%3===1?-x:x)+shift,z+Math.round(shift*.82),w,d,i%4===1?5.35:i%3===2?4.6:3.35,i);
    });
  }

  close.finish();decor.finish();lit.finish();
  return {obstacles,sun,update(t,delta){for(const fn of anim)fn(t,delta);},
    dispose(){sun.shadow.dispose();tex.dispose();}};
}
