import * as THREE from 'three';

// Each tuft shares its colour, prevailing wind and growth habit. The blades
// separate towards their tips. Flowers use the same wind field as the blades.
const vertex = /* glsl */ `
  #include <common>
  #include <fog_pars_vertex>
  uniform float uTime;
  uniform vec3 uFeet;
  varying vec3 pigment;
  #ifdef BLADE
    attribute vec4 base;
    attribute vec4 blade;
    attribute vec3 wash;
  #else
    attribute vec4 stem;
    attribute vec3 color;
  #endif
  void main() {
    #ifdef BLADE
      vec3 foot = base.xyz;
      float h = base.w;
      float t = position.y;
      float bend = t * (.77 + .23*t);
      vec3 p = foot;
      p.xz += blade.xy * position.x + blade.zw * bend;
      p.y += h * t - .046 * (1.0 - t);
      vec3 lime = mix(vec3(.125,.465,.089), vec3(.97,.877,.141), wash.x);
      vec3 green = mix(vec3(.008,.120,.045), vec3(.128,.297,.020), wash.x);
      pigment = mix(green, lime, t*t*.95 + .05*t) * wash.z;
      float shade = wash.y;
      float wind = .26;
    #else
      vec3 p = position;
      vec3 foot = vec3(stem.x, position.y - stem.z, stem.y);
      float h = stem.z;
      float bend = 1.;
      float shade = stem.w;
      float wind = .19;
      pigment = color;
    #endif
    vec2 away = foot.xz - uFeet.xz;
    float dist = length(away);
    float stepOver = (1.0-smoothstep(.16,.81,dist)) *
                     (1.0-smoothstep(.42,1.15,abs(foot.y-uFeet.y)));
    float beat = dot(foot.xz,vec2(-1.42,-2.24)) + 3.47*uTime;
    float gust = sin(beat + .64*sin(.81*foot.z+uTime)) +
                 .43*sin(1.86*beat + foot.x + 2.65*uTime);
    vec2 delta = vec2(1.,-.23)*wind*gust;
    delta += 1.08*stepOver*(away/max(dist,.001));
    p.xz += h*bend*delta;
    p.y -= h*bend*(.72*stepOver + .08*gust);
    pigment *= mix(vec3(1.),vec3(.16,.47,.87),shade);
    pigment += shade*vec3(.001,.012,.041);
    pigment *= 1.0 - .42*stepOver;
    #ifdef BLADE
      pigment *= (1. + gust*.082*t);
    #endif
    vec4 mvPosition = modelViewMatrix * vec4(p,1.);
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`;
const fragment = /* glsl */ `
  #include <common>
  #include <fog_pars_fragment>
  varying vec3 pigment;
  void main() {
    gl_FragColor=vec4(pigment,1.);
    #include <colorspace_fragment>
    #include <fog_fragment>
  }
`;

const { sin, cos, abs, sqrt, PI } = Math;
const tau = PI * 2;
const sat = t => Math.max(0, Math.min(1, t));
const path = s => -2.12 + 1.75*sin(.23*s);
const colour = h => new THREE.Color(h).toArray();
const shadeAt = (x,z) => {
  const underTree = 1 - Math.min(
    ((x+6.7)**2 + (z-1.16)**2)/21,
    ((x-7.1)**2 + (z+6.35)**2)/14,
    ((x-10.6)**2 + (z-8.64)**2)/22,
    ((x+14.2)**2 + (z-6.61)**2)/18
  );
  const boughs = .35*sin(1.47*x+1.85*z)+.31*sin(.71*x-2.08*z)+.27*sin(2.91*x-.63*z);
  const dapple = .25*sin(5.4*x+4*z) + .13*sin(11*x-7*z);
  const shade = Math.max(underTree, .25*boughs + .30*sin(.43*x+.57*z)-.24,
    .24*(z-.29*x-3.57)*Math.exp(-((x+2)**2+(z-4)**2)*.045));
  return sat(1.87*(shade + .50*boughs + dapple -.09));
};

export function makeGarden(scene,land,material) {
  const garden = new THREE.Group();
  garden.name = 'Meadow • poppies, bluebells and windblown grass';
  scene.add(garden);
  let seed = 120706;
  function rand() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const range = (a,b) => a+(b-a)*rand();
  const uniforms = THREE.UniformsUtils.clone(THREE.UniformsLib.fog);
  uniforms.uTime = { value:0 };
  uniforms.uFeet = { value:new THREE.Vector3(-2.12,0,0) };
  const enamel = blade => new THREE.ShaderMaterial({
    side:THREE.DoubleSide, fog:true, toneMapped:false,
    uniforms, defines:blade ? { BLADE:1 } : {},
    vertexShader:vertex, fragmentShader:fragment,
  });
  const grassMaterial = enamel(true), flowerMaterial = enamel(false);
  const getHeight = (x,z) => land(x,-z);
  function growth(x,z) {
    const d = Math.max(-14-z,0);
    const r = Math.hypot(x-path(Math.min(14,-z)),d);
    const verge = sat((r-.55+.065*sin(5*z) + .042*sin(11*x))/.47);
    return Math.min(verge,sat((Math.hypot(x+2.12,z)-1.065)*3.1),
      sat( (Math.hypot(x+5.6,z)-.56)*2.5 ),sat((Math.hypot(x+.88,z+10)-1.05)*2.8));
  }
  // Group into 16 plots for ordinary frustum culling. The instanced blades
  // share a four-float growth axis and two colour coefficients per tuft.
  const plots = Array.from({length:16},()=>({base:[],blade:[],wash:[]}));
  const grove = (x,z) => plots[Math.min(3,Math.floor((x+22)/10.25)) +
                                  4*Math.min(3,Math.floor((z+17)/9.25))];
  let bladeCount = 0;
  function tuft(x,z) {
    const trim = growth(x,z);
    if (trim <= .01 || bladeCount >= 103000) return;
    const y = getHeight(x,z);
    if (!(y > -29)) return;
    const plot = grove(x,z);
    const field = .27*sin(.86*x+.59*z)+.19*sin(2.4*x-1.86*z)+.12*cos(3.71*x+3.27*z);
    const sunlight = sat(.42+field+range(-.22,.21));
    const shade = shadeAt(x,z);
    const ht = range(.234,.429)*(1+.17*sin(x*3.1-z)+.08*sin(z*4+x))*(.36+.64*trim);
    const wiggle = .14*cos(-1.64*x-2*z);
    const rotation = range(0,tau);
    for (let k=0;k<5;k++) {
      const a = rotation + k*2.39996;
      const rad = range(.006,.096);
      const h = ht*range(.66,1.14);
      const w = range(.014,.031)*(.82+h);
      const turn = range(-1.36,1.36);
      plot.base.push(x+cos(a)*rad,y,z+sin(a)*rad,h);
      plot.blade.push(w*cos(turn),w*sin(turn),
        h*(.37+wiggle + cos(a)*range(.17,.64)),h*sin(a)*range(.24,.61));
      plot.wash.push(rand()<.054 ? 1 : sat(sunlight+range(-.16,.14)),shade,range(.75,1.19));
      bladeCount++;
    }
  }
  // Denser front lawn around the overlook, then the full walkable island.
  for(let i=0;i<3500;i++) tuft(range(-7,4),range(-2.4,5.1));
  for(let i=0;i<32000;i++) tuft(range(-22,19),range(-17,20));
  for(const p of plots) {
    if(!p.base.length) continue;
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute([
      -1,0,0, 1,0,0, -.67,.52,0, 0,1,0
    ],3));
    g.setIndex([0,1,2,2,1,3]);
    for(const name of ['base','blade','wash']) {
      g.setAttribute(name,new THREE.InstancedBufferAttribute(
        new Float32Array(p[name]),name==='wash'?3:4));
    }
    g.instanceCount = p.base.length/4;
    const box = new THREE.Box3().setFromBufferAttribute(g.attributes.base);
    g.boundingBox = box.expandByScalar(1.12);
    g.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
    const o = new THREE.Mesh(g,grassMaterial);
    o.name = 'Windward grass';
    garden.add(o);
  }

  // One indexed mesh for all flowering stems, leaves, petals and seed heads.
  const xyz=[], rgb=[], stems=[], indices=[];
  const palettes = [
    [7,0xffa21d,0xffebba,0xfffdf7], [5,0x652127,0xcc2215,0xff5932],
    [6,0xe25a0d,0xffab08,0xffef50], [5,0x4261f5,0x4546b6,0x96b3ff],
    [0,0xe1a02b,0xeac361,0xfff6ab]
  ].map(([n,...palette])=>[n,...palette.map(colour)]);
  const leafBase = colour(0x186039), leafTip = colour(0x9cc940);
  let flowerCount = 0;
  function flower(x,z,style,sizing=1) {
    if(flowerCount>=1450 || growth(x,z)<.7) return;
    const y = getHeight(x,z);
    if(!(y>-29)) return;
    const R=range(.048,.089)*sizing;
    const h=range(.32,.58)*(.74+.26*sizing)+(style>=3?.065:0);
    const dx=h*range(.04,.32), dz=h*range(-.18,.18), shade=shadeAt(x,z)*.68;
    const [count,center,base,tip] = palettes[style];
    const a=range(0,tau);
    const X=x+dx,Y=y+h,Z=z+dz;
    function v(px,py,pz,c,f=h) {
      rgb.push(...c);
      stems.push(x,z,f,shade);
      xyz.push(px,py,pz);
      return xyz.length/3-1;
    }
    let i = v(x-.006,y-.017,z,leafBase,0);
    v(x+.006,y-.017,z,leafBase,0);
    v(X-.005,Y,Z,leafTip);
    v(X+.005,Y,Z,leafTip);
    indices.push(i,i+1,i+2,i+1,i+2,i+3);
    for(let j=0;j<3;j++){
      const t=.18+.18*j, r=range(.065,.134), ang=a+j*2.4;
      const lx=x+dx*t,ly=y+h*t,lz=z+dz*t;
      const cx=cos(ang)*r,cz=sin(ang)*r;
      const k=v(lx,ly,lz,leafBase,h*t);
      v(lx+.52*cx-.21*cz,ly+r*.46,lz+.52*cz+.21*cx,leafTip,h*t);
      v(lx+cx,ly+.68*r,lz+cz,leafTip,h*t);
      v(lx+.52*cx+.21*cz,ly+r*.46,lz+.52*cz-.21*cx,leafBase,h*t);
      indices.push(k,k+1,k+2,k+2,k+3,k);
    }
    if(style<3) {
      const lean=range(.28,1.29), yaw=range(-1.78,1.78);
      const u=cos(yaw),w=sin(yaw),s=sin(lean),c=cos(lean);
      function dot(ang,r,sweep,height,col) {
        const e=cos(ang)*r-sin(ang)*sweep, f=sin(ang)*r+cos(ang)*sweep;
        return v(X+R*(u*e+w*(c*f+s*height)),Y+R*(c*height-s*f),
          Z+R*(-w*e+u*(c*f+s*height)),col);
      }
      const disk = dot(0,0,0,.39,center);
      for(let j=0;j<count;j++) {
        const ang=a+tau*j/count, width=2.32/count, end=range(.88,1.13);
        const n=dot(ang,.06,0,0,base);
        dot(ang,.61,-width,.12,tip);
        dot(ang,end,-width*.57,.34,tip);
        dot(ang,end,width*.57,.37,tip);
        dot(ang,.61,width,.12,tip);
        dot(ang,.35,0,.14,center);
        indices.push(n,n+1,n+4,n+1,n+2,n+4,n+2,n+3,n+4,
          disk,n+5,disk+6*((j+1)%count+1));
      }
    } else {
      const bells=style===3;
      for(let j=0;j<9;j++) {
        const t=j/9,r=a+j*2.4,radius=R*(1-.55*t);
        const px=X-dx*(1-t)*.31,py=Y-h*(1-t)*.31,pz=Z-dz*(1-t)*.31;
        const ox=radius*(cos(r)+(bells?0:1.18)), oz=radius*sin(r);
        const n=v(px,py,pz,base);
        const lift=bells? .45:1.37, width=bells?.52:.29;
        v(px+ox-width*radius,py+lift*radius,pz+oz,tip);
        v(px+ox,py+(lift+.76)*radius,pz+oz,tip);
        v(px+ox+width*radius,py+lift*radius,pz+oz,tip);
        indices.push(n,n+1,n+2,n,n+2,n+3);
        if (bells) {
          v(px+ox,py+.4*radius,pz+oz+.53*radius,center);
          indices.push(n,n+4,n+2,n+1,n+2,n+4);
        }
      }
    }
    flowerCount++;
  }
  function bed(x,z,n,style,r) {
    for(let j=0;j<n;j++){
      const a=rand()*tau, d=rand()**.63*r;
      flower(x+d*cos(a),z+d*sin(a),style,range(.78,1.17));
    }
  }
  [
    [-4.36,.54,24,0,.82],[-3.79,.48,12,1,.46],[-4.8,2.06,15,3,.68],
    [-3.98,1.29,15,2,.51],[-1.33,1.94,11,0,.46],[-.66,2.48,8,3,.42],
    [-.89,.66,12,2,.46],[-.41,.49,20,0,.86],[.5,1.53,9,1,.5],
    [1.32,1.4,12,3,.51],[1.66,2.53,15,2,.7],[1.86,2.99,19,0,.73],
    [2.5,2.46,12,1,.56],[3.2,3.48,12,3,.52],[3.15,3.04,17,0,.57],
  ].forEach(p=>bed(...p));
  for(let j=0;j<230;j++){
    const x=range(-21,18),z=range(-16.7,19.4);
    if(getHeight(x,z)>-29) bed(x,z,range(6,13),[0,0,0,1,2,3,4][Math.floor(7*rand())],range(.4,1.08));
  }
  for(let j=0;j<750;j++) flower(range(-20,18),range(-16,19),rand()<.63?4:0,range(.34,.61));
  const flowers=new THREE.BufferGeometry();
  flowers.setIndex(indices);
  flowers.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
  flowers.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
  flowers.setAttribute('stem',new THREE.Float32BufferAttribute(stems,4));
  const petals = new THREE.Mesh(flowers,flowerMaterial);
  petals.name='Poppies • sun daisies • bluebells • oats';
  garden.add(petals);

  // Weathered stones along the footpath, with darker buried sides.
  const rocks=[], stoneRGB=[], tris=[];
  const stonePalette=[0x524e43,0x85836d,0xd4c694,0xe4d4a7].map(colour);
  const mossPalette=[0x344940,0x6d8059,0xb6bc79,0xc1cb73].map(colour);
  function pebble(x,z,r) {
    const y=getHeight(x,z);
    if(!(y>-29) || Math.hypot(x+2.12,z)<1.08) return;
    const h=r*range(.38,.89), a=rand()*tau, w=range(.61,.89);
    const palette=rand()<.54?stonePalette:mossPalette;
    const brightness=range(.74,1.09);
    const k=rocks.length/3;
    const shape=Array.from({length:6},()=>range(.73,1.11));
    for(let j=0;j<3;j++){
      const ry=[-.61,.44,.93][j], scale=[1.23,1,.77][j];
      for(let q=0;q<6;q++){
        const angle=a+tau*q/6, radius=r*scale*shape[q];
        rocks.push(x+radius*cos(angle),y+h*(ry+.08*sin(angle)),z+radius*sin(angle)*w);
        stoneRGB.push(...palette[j].map(t=>t*brightness));
        if(j>0){
          const u=k+6*j+q,v=k+6*j+(q+1)%6;
          tris.push(u-6,u,v,v,v-6,u-6);
        }
      }
    }
    rocks.push(x,y+h,z); stoneRGB.push(...palette[3]);
    for(let q=0;q<6;q++) tris.push(k+18,k+12+(q+1)%6,k+12+q);
  }
  for(let j=0;j<90;j++){
    const s=range(-18,14);
    pebble(path(s)+range(.61,1.09)*(rand()<.5?-1:1),-s,range(.044,.17));
  }
  for(let j=0;j<240;j++) {
    const x=range(-21,18),z=range(-16,19),r=range(.12,.43);
    if(growth(x,z)>.8) pebble(x,z,r);
  }
  const stones = new THREE.BufferGeometry();
  stones.setIndex(tris);
  stones.setAttribute('position',new THREE.Float32BufferAttribute(rocks,3));
  stones.setAttribute('color',new THREE.Float32BufferAttribute(stoneRGB,3));
  stones.computeVertexNormals();
  const cobbles = new THREE.Mesh(stones, material?.isMaterial ? material :
    new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}));
  cobbles.name = 'Lichen-covered trail stones';
  garden.add(cobbles);
  return function update(time,heroPosition) {
    uniforms.uTime.value = time;
    uniforms.uFeet.value.copy(heroPosition);
  };
}
