// All dimensions below are in model-local voxel units. The pivot is the
// only movable part of a batch; the entire rigid assembly is a single mesh.
import * as THREE from 'three';

const ink = 0x101423, rubber = 0x222838, steel = 0x374459, edge = 0x54677e;
const silver = 0x94a9be, ice = 0xe4eff2, red = 0xd32242, wine = 0x821635;
const brass = 0xba6020, gold = 0xffb821, plum = 0x473266, violet = 0x7861bb;
const eye = 0xff0031, hot = 0xff7480, pink = 0xff067d, laser = 0xff72df;
const cyan = 0x03dfff, aqua = 0x8effff, green = 0x16ff88, blue = 0x2098ff;
const emissive = new Set([eye, hot, pink, laser, cyan, aqua, green, blue, 0xffdf00, 0xfff3bf, 0xbffff1]);
const geometryCache = new Map();
const materials = new Set();
const shades = new Map();
const sides = fn => { fn(-1); fn(1); };

function surface() {
  const mat = new THREE.MeshLambertMaterial({vertexColors: true});
  // A single shader handles both the painted armor and the luminous inlays.
  mat.onBeforeCompile = shader => {
    shader.vertexShader = 'attribute float luminous; varying float vLight;\n' +
      shader.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\n vLight = luminous;');
    shader.fragmentShader = 'varying float vLight;\n' +
      shader.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vLight * diffuseColor.rgb;');
  };
  materials.add(mat);
  mat.addEventListener('dispose', () => materials.delete(mat));
  return mat;
}

function geometry(key, build) {
  if (geometryCache.has(key)) return geometryCache.get(key);
  const positions = [], colors = [], normals = [], indices = [], glow = [];
  const boxes=[];
  // Voxel block by center and dimensions. Round shared boundaries to avoid
  // hairline slivers when two arithmetic expressions describe the same edge.
  function b(x,y,z, w,h,d, c) {
    boxes.push([x-w/2, y-h/2, z-d/2, x+w/2, y+h/2, z+d/2]
      .map(v => Math.round(v*10000)/10000).concat(c));
  }
  function plate(x,y,z, w,h,d, c, inset=1) {
    b(x,y,z,w-2*inset,h,d,c);
    sides(s => b(x+s*(w-inset)/2,y,z,inset,h,d-2*inset,c));
  }
  build(b,plate);
  // Cut away buried faces and resolve coplanar paint in draw order. This
  // preserves crisp pixel decorations, without a depth bias or extra passes.
  for(let i=0;i<boxes.length;i++) {
    const box=boxes[i], c=box[6];
    if(!shades.has(c)) shades.set(c,new THREE.Color(c));
    const {r,g,b:bl}=shades.get(c), light=emissive.has(c)?1.25:0;
    for(let k=0;k<3;k++) for(const sign of [-1,1]) {
      const u=(k+1)%3, v=(k+2)%3, plane=box[sign===1?k+3:k];
      const faces=[[box[u],box[v],box[u+3],box[v+3]]];
      for(let j=0;j<boxes.length&&faces.length;j++) {
        if(i===j) continue;
        const o=boxes[j];
        if(o[k]>plane || o[k+3]<plane || (j<i && o[sign===1?k+3:k]===plane)) continue;
        for(let l=faces.length-1;l>=0;l--) {
          const [x,y,X,Y]=faces[l];
          const a=Math.max(x,o[u]), b=Math.max(y,o[v]);
          const A=Math.min(X,o[u+3]), B=Math.min(Y,o[v+3]);
          if(a>=A || b>=B) continue;
          faces.splice(l,1);
          if(x<a) faces.push([x,y,a,Y]);
          if(X>A) faces.push([A,y,X,Y]);
          if(y<b) faces.push([a,y,A,b]);
          if(Y>B) faces.push([a,B,A,Y]);
        }
      }
      for(const [x,y,X,Y] of faces) {
        const start=positions.length/3;
        const xyz=[0,0,0], n=[0,0,0];
        xyz[k]=plane; n[k]=sign;
        for(const [a,b] of [[x,y],[X,y],[X,Y],[x,Y]]) {
          xyz[u]=a; xyz[v]=b;
          positions.push(...xyz);
          normals.push(...n);
          colors.push(r,g,bl);
          glow.push(light);
        }
        const a=start+(sign>0?1:3), b=start+(sign>0?3:1);
        indices.push(start,a,start+2,start,start+2,b);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  for (const [name, data, size] of [
    ['position',positions,3], ['normal',normals,3], ['color',colors,3], ['luminous',glow,1]
  ]) geo.setAttribute(name,new THREE.Float32BufferAttribute(data,size));
  geo.setIndex(indices);
  geo.computeBoundingSphere();
  geometryCache.set(key,geo);
  return geo;
}

function rig(kind,unit) {
  const root = new THREE.Group(), base = new THREE.Group();
  const material = surface();
  root.name = kind;
  base.scale.setScalar(unit);
  root.add(base);
  function part(id, parent, x,y,z, build, mat=material) {
    const node = build ? new THREE.Mesh(geometry(kind+'/'+id,build),mat) : new THREE.Group();
    node.name = id;
    node.position.set(x,y,z);
    if (build) node.castShadow = node.receiveShadow = true;
    parent.add(node);
    return node;
  }
  return {root,base,part,material};
}

function chaser() {
  const {root,base,part} = rig('chaser',.1);
  // A hunched sprinter with two forward-facing luminous talons.
  const body = part('carapace',base,0,13,0,(b,p) => {
    p(0,0,1,12,4,8,rubber);
    p(0,3,0,10,4,9,steel);
    p(0,6,0,15,6,11,rubber,2);
    p(0,8,0,13,4,12,red,2);
    b(0,4,-5,5,4,2,steel);
    b(0,4,-6.2,2,2,1,eye);
    b(0,8,-4,10,6,6,ink);
    b(0,6,-7,4,2,2,steel);
    b(0,8,-7.5,8,2,1,eye);
    b(0,8,-8.1,2,2,.4,hot);
    p(0,10.5,-3.5,11,3,10,edge);
    p(0,12,-3,7,2,8,steel);
    b(0,11.5,-7,2,2,4,ice);
    b(0,10,-8.5,2,2,1,steel);
    sides(s => {
      b(5*s,6,-6,2,4,3,wine);
      b(5*s,9,-4,2,4,5,steel);
      b(6*s,11,0,2,5,4,ink);
      b(7*s,13,1,2,5,3,red);
      b(7*s,15,2,2,3,2,ice);
      b(4*s,6,6,4,6,3,steel);
      for(let i=0;i<3;i++) b(4*s,4+i*2,7.6,3,1,.4,i===1?eye:ink);
    });
  });
  const legs=[], arms=[];
  sides(s => {
    const leg = part('leg'+s,base,5*s,12,1,(b,p) => {
      b(0,-2,-1,5,6,5,ink);
      p(s,-4,-2,5,4,6,edge);
      b(s,-4,-5,3,2,1,red);
      b(s,-6,0,3,4,4,rubber);
      b(s,-7,2,4,4,4,steel);
      b(s,-9,1,3,4,3,ink);
      p(s,-10.5,0,5,3,8,rubber);
      sides(i => b(s+1.4*i,-11,-4,2,2,3,silver));
      b(s*3.1,-7,2,1,2,2,ice);
    });
    legs.push(leg);
    const arm = part('claw'+s,body,9*s,6,0,(b,p) => {
      p(0,0,0,6,7,9,steel);
      p(0,2,-1,7,4,9,red);
      b(0,2,-5.8,3,2,1,ice);
      b(s*3.5,1,0,1,2,4,wine);
      b(s,-4,0,4,3,4,rubber);
      p(2*s,-7,-2,5,5,8,steel);
      b(2*s,-7,-6,4,2,2,ink);
      b(2*s,-7,-7,2,1,1,eye);
      for(let j=0;j<3;j++){
        b(3*s,-8-j,-8-2*j,2,3,3,j===2?silver:edge);
        b(1.5*s,-9-j,-8-2*j,1,2,2,eye);
      }
    });
    arms.push(arm);
  });
  function pose(t,run=0,shoot=0) {
    const gait = t*13;
    body.position.y = 13 + .35*Math.sin(3*t) + run*Math.abs(Math.sin(gait)) - shoot*.5;
    body.rotation.x = -.06-run*.14+shoot*.12;
    body.rotation.y = Math.sin(gait)*.13*run;
    for(let i=0;i<2;i++) {
      const step = gait + Math.PI*i;
      legs[i].rotation.x = .65*run*Math.sin(step);
      legs[i].position.y = 12 + 2.5*run*Math.max(0,Math.cos(step));
      arms[i].rotation.x = -.28*run*Math.sin(step)+shoot*.7;
      arms[i].rotation.z = (i*2-1)*(.07+.12*shoot);
    }
  }
  return {root,pose,height:2.92,radius:1.35};
}

function drone() {
  const {root,base,part} = rig('drone',.1);
  const eyePod = part('sensor',base,0,35,0,(b,p) => {
    p(0,0,0,13,7,11,steel,2);
    p(0,4,0,11,2,9,edge,2);
    p(0,5.5,0,7,1,7,silver);
    p(0,-4,0,11,2,9,rubber);
    b(0,0,-5,9,7,3,ink);
    b(0,0,-6.7,7,5,1,wine);
    b(0,0,-7.4,5,3,1,eye);
    b(0,0,-7.4,3,5,1,eye);
    b(0,0,-8,2,2,.5,hot);
    b(0,0,6,7,5,2,ink);
    b(0,0,7.2,5,1,1,eye);
    p(0,-5.5,0,7,2,7,edge);
    p(0,-7,0,5,2,5,pink);
    sides(s => {
      b(s*5,3,-4.5,2,2,3,red);
      b(s*4,6,1,1,4,2,ink);
      b(s*4,8.5,1,1,1,1,eye);
      b(s*8,0,1,4,3,4,ink);
    });
  });
  const fins=[];
  sides(s => {
    fins.push(part('turbine',eyePod,11.5*s,0,1,(b,p) => {
      p(0,0,0,7,6,12,rubber);
      p(0,2,0,8,3,13,red);
      p(0,3.75,0,6,1,10,steel);
      b(0,2,-6.6,4,1,1,ice);
      b(0,0,-6.5,3,1,1,eye);
      for(let i=0;i<3;i++) b(0,4.4,-2+i*2,4,.5,1,ink);
      p(0,-3,0,6,2,10,edge);
      p(0,-5,0,4,2,7,pink);
      b(0,-6.5,0,2,1,5,laser);
      b(0,1,6,4,5,3,steel);
      b(0,2,8,3,4,2,ice);
    }));
  });
  function pose(t,run=0,shoot=0) {
    eyePod.position.y = 35 + Math.sin(t*3.5)*1.7;
    eyePod.rotation.x = -.14*run + shoot*.18;
    eyePod.rotation.z = Math.sin(t*2.5)*.09;
    eyePod.position.z = 1.5*shoot;
    for(let i=0;i<2;i++) fins[i].rotation.z = (2*i-1)*(.19+.13*Math.sin(4*t)+.35*shoot);
  }
  return {root,pose,height:4.5,radius:1.55};
}

function tank() {
  const {root,base,part} = rig('tank',.11);
  part('rolling hull',base,0,0,0,(b,p)=>{
    p(0,6,0,22,8,26,ink,2);
    p(0,9,0,24,5,27,steel,2);
    p(0,12,1,19,3,24,rubber,2);
    b(0,8,-14,10,5,2,ink);
    for(let j=-2;j<=2;j++) b(2*j,8,-15,1,3,1,edge);
    sides(s=>{
      p(14*s,5,0,8,10,29,ink,2);
      for(let j=-4;j<=4;j++){
        b(18*s,5,j*3,1,7,2,rubber);
        if(j%2===0) b(18.5*s,5,j*3,1,3,3,edge);
      }
      for(let j=0;j<3;j++) b(14*s,2+j*3,-14,6,1.5,3,rubber);
      p(13.5*s,11,0,10,5,31,steel,2);
      p(13.5*s,14,-8,9,3,15,red,2);
      b(13.5*s,14,-15.7,4,1,1,ice);
      p(13.5*s,14,8,9,3,13,edge);
      for(let j=0;j<4;j++) b(13.5*s,15.7,4+j*2,6,.5,1,ink);
      b(8*s,8,-14,5,4,3,rubber);
      b(8*s,8,-16,3,2,1,eye);
      b(13*s,11,15.7,5,2,1,eye);
    });
  });
  const head = part('bastion',base,0,14,2,(b,p)=>{
    p(0,2,0,17,4,17,ink,3);
    p(0,7,0,21,8,18,steel,3);
    p(0,11,0,17,3,16,edge,2);
    p(0,13,0,11,2,10,silver);
    b(0,7,-9,14,5,3,ink);
    b(0,7,-11,12,2,1,eye);
    b(0,7,-11.6,4,2,.4,hot);
    b(0,10,-9,12,2,3,red);
    b(0,7,9,12,5,3,rubber);
    for(let j=0;j<4;j++) b(0,5+j*1.3,10.6,10,.6,.5,j===2?red:edge);
    sides(s=>{
      b(6*s,13,3,2,3,3,steel);
      b(6*s,15,3,1,3,1,gold);
      b(10*s,8,-1,4,6,7,ink);
    });
  });
  const coils = part('flux coils',head,0,8,0,b=>{
    sides(s=>{
      b(13*s,0,-2,7,7,15,wine);
      b(13*s,3,-1,8,4,12,red);
      b(13*s,5,-1,3,1,10,ice);
      b(13*s,0,-11,5,5,11,ink);
      for(let i=0;i<3;i++) b(13*s,0,-10-i*2,6,6,1,i===1?eye:edge);
      b(13*s,0,-17,7,7,4,steel);
      b(13*s,0,-19,5,5,1,ink);
      b(13*s,0,-19.7,3,3,1,eye);
      b(13*s,0,-20.3,1,1,.3,hot);
      b(13*s,0,6,6,6,2,edge);
    });
  });
  function pose(t,run=0,shoot=0){
    head.position.y = 14 + .2*Math.sin(t*24)*run;
    head.rotation.x = .09*shoot;
    coils.position.z = 4*shoot;
  }
  return {root,pose,height:3.4,radius:2.02};
}

function anchor() {
  const {root,base,part} = rig('anchor',.16);
  // Salvage gantry. Four independent, offset stomps carry two huge pincers.
  const legs=[], claws=[], hooks=[];
  for (const z of [-1,1]) sides(s=>{
    const leg=part('strut'+s,base,s*9,14,z*7,(b,p)=>{
      b(s*3,-1,0,10,6,6,ink);
      p(s*6,-3,0,8,9,9,steel);
      p(s*6,-1,0,9,4,10,wine);
      b(s*6,-1,-5,5,2,1,red);
      b(s*10,-1,0,2,4,5,rubber);
      b(s*11,-1,0,1,2,3,silver);
      b(s*7,-8,0,5,5,5,silver);
      p(s*7,-10,0,8,4,8,edge);
      p(s*7,-12.5,0,10,3,11,rubber);
      for(let j=-1;j<=1;j++) b(s*7+j*3,-13,-5,2,2,4,brass);
    });
    legs.push(leg);
  });
  const hull = part('dredger',base,0,16,0,(b,p)=>{
    p(0,-2,0,21,7,20,ink,3);
    p(0,2,0,28,5,20,steel,3);
    p(0,6,0,25,5,22,wine,3);
    p(0,11,0,24,7,24,red,4);
    p(0,14,0,18,4,18,steel,2);
    p(0,16,0,15,4,16,edge,2);
    p(0,19,0,11,3,12,red);
    b(0,12,-11,12,11,7,ink);
    b(0,14,-15,10,3,1,eye);
    b(0,14,-15.7,4,2,.5,hot);
    b(0,16,-14,6,3,4,red);
    b(0,17,-13,3,4,5,gold);
    b(0,8,-14,9,6,4,steel);
    for(let j=-2;j<=2;j++) b(2*j,8,-16,1,4,1,ink);
    b(0,2,-10,16,5,3,rubber);
    for(let i=-2;i<=2;i++) b(i*3,2,-12,2,2,1,brass);
    b(0,10,12,12,8,3,ink);
    for(let j=0;j<4;j++) b(0,7+j*2,14,11,1,1,edge);
    sides(s=>{
      b(s*8,12,-10,5,10,6,steel);
      b(s*8,13,-13,4,4,2,brass);
      b(s*8,15,-14,3,3,2,gold);
      b(s*9,18,-14,2,4,2,0xfff3bf);
      b(s*7,18,6,5,10,6,ink);
      b(s*7,20,6,6,3,7,edge);
      b(s*7,23,6,3,1,4,eye);
      b(s*11,16,2,3,8,4,wine);
      b(s*11,22,2,1,6,2,steel);
      b(s*11,25,2,1,1,2,eye);
      b(s*15,8,0,9,9,11,ink);
      p(s*17,11,0,11,9,17,red,2);
      p(s*17,16,0,9,3,14,edge);
      b(s*17,15,-8,6,3,2,ice);
      b(s*17,12,-9,7,2,2,rubber);
      b(s*17,12,-10,4,1,1,eye);
      for(let i=0;i<4;i++) b(s*17,18,-4+i*2.5,6,1,1.4,ink);
    });
  });
  sides(s=>{
    const arm=part('clamp'+s,hull,s*18,7,-6,(b,p)=>{
      b(0,-2,-3,7,9,8,rubber);
      p(0,-4,-8,9,8,12,steel);
      p(0,-3,-12,11,10,11,red,2);
      b(0,2,-13,7,2,7,wine);
      b(0,3,-13,4,1,5,ink);
      b(5*s,-4,-12,3,5,5,ink);
      b(6*s,-4,-12,2,3,3,gold);
      b(0,-3,-18,8,6,2,ink);
      b(0,-3,-19,6,2,1,eye);
      b(s*4,-9,-14,4,7,6,brass);
      b(s*3,-13,-14,4,4,5,gold);
      b(s,-15,-14,4,2,4,ice);
      for(let i=0;i<3;i++) b(s*3,-8-i*2,-17,3,1,1,ink);
    });
    const hook=part('hook'+s,arm,-s*4,-6,-14,b=>{
      b(-s,-3,0,4,7,6,steel);
      b(0,-7,0,4,4,5,edge);
      b(s*2,-9,0,3,2,4,silver);
    });
    claws.push(arm); hooks.push(hook);
  });
  function pose(t,run=0,shoot=0) {
    hull.position.y = 16 + Math.sin(t*2)*.5 + run*.5*Math.sin(t*10);
    hull.rotation.z = run*.04*Math.sin(t*5);
    for(let i=0;i<4;i++) {
      const a=t*5+((i===0||i===3)?Math.PI:0);
      legs[i].rotation.x = .27*run*Math.sin(a);
      legs[i].position.y = 14 + 2.5*run*Math.max(0,Math.cos(a));
    }
    for(let i=0;i<2;i++) {
      claws[i].rotation.x = .15+.08*Math.sin(t*2+i)+.37*shoot;
      hooks[i].rotation.z = (1-i*2)*(.4+.16*Math.sin(3*t+i)-.21*shoot);
    }
  }
  return {root,pose,height:6.85,radius:3.68};
}

function thunder() {
  const {root,base,part} = rig('thunder',.16);
  const wings=[];
  const mask=part('ray',base,0,25,0,(b,p)=>{
    p(0,0,0,20,7,22,ink,3);
    p(0,2,0,22,6,17,plum,3);
    p(0,6,1,17,3,16,violet,3);
    p(0,8,1,11,2,14,silver,2);
    p(0,7,0,5,5,16,plum);
    b(0,1,-9,13,9,7,steel);
    b(0,0,-13,11,7,2,ink);
    b(0,0,-14,7,5,1,pink);
    b(0,0,-14,5,7,1,pink);
    b(0,0,-14.7,3,3,.5,laser);
    b(0,-4,-11,5,4,5,plum);
    b(0,-6,-12,3,3,3,silver);
    b(0,-7,-12,1,2,2,pink);
    b(0,5,-11,5,5,7,plum);
    b(0,6,-14,3,3,2,ice);
    b(0,0,10,10,5,6,steel);
    b(0,0,14,6,4,5,plum);
    b(0,0,18,3,3,5,pink);
    sides(s=>{
      b(s*5,5,-9,5,3,8,violet);
      b(s*7,7,-7,3,4,10,silver);
      b(s*8,10,-4,3,4,7,ice);
      b(s*9,13,-3,2,4,4,laser);
      b(s*8,0,-9,3,5,4,plum);
      b(s*8,-1,-11,2,2,2,pink);
      b(s*6,-4,-1,6,5,14,steel);
      b(s*6,-6,-1,4,3,12,ink);
      for(let j=0;j<4;j++) b(s*6,-8,-4+j*2.5,3,1,1,pink);
      b(s*7,-1,9,5,5,7,rubber);
      b(s*7,-1,12,3,3,2,laser);
    });
  });
  sides(s=>{
    wings.push(part('arc'+s,mask,s*10,1,0,(b,p)=>{
      p(s*2,0,0,6,6,11,steel);
      p(s*6,1,0,8,8,16,plum,2);
      p(s*6,4,0,9,4,16,violet,2);
      p(s*6,7,1,6,3,13,ice);
      b(s*6,2,-8,6,6,3,ink);
      b(s*6,2,-10,4,4,2,pink);
      b(s*6,2,-11,2,2,1,laser);
      b(s*10,2,2,4,7,17,steel);
      // Swept flight feathers, with a live conductor down each edge.
      for(let j=0;j<4;j++) {
        const x=s*(12+j*2),y=4+j*2;
        b(x,y,3+j*3,2,6,16, j<2?plum:violet);
        b(x,y+3,3+j*3,2,2,16,j===3?ice:silver);
        b(x,y,3*j-5,2,3,1,pink);
        b(x,y-3,7+j*3,2,1,9,laser);
        b(x,y-6,9+j*3,2,5,7,plum);
      }
      for(let j=0;j<3;j++) {
        const x=s*(3+j*4);
        b(x,-4,-1+j*3,3,5,9,steel);
        b(x,-8,-1+j*3,3,5,6,violet);
        b(x,-11,-1+j*3,2,4,4,pink);
        b(x,-14,-1+j*3,1,3,2,laser);
      }
    }));
  });
  function pose(t,run=0,shoot=0) {
    mask.position.y = 25 + 1.8*Math.sin(t*2);
    mask.rotation.z = .06*Math.sin(t*2.5);
    mask.rotation.x = shoot*.18 - .12*run;
    for(let i=0;i<2;i++) wings[i].rotation.z = (i*2-1)*(.19*Math.sin(t*3.4)+.21*shoot);
  }
  return {root,pose,height:6.62,radius:3.83};
}

function warden() {
  const {root,base,part} = rig('warden',.152);
  const arms=[], legs=[];
  // The count of spokes around the artificial sun mirrors the twelve islands.
  const halo=part('heliostat',base,0,36,11,b=>{
    for(let i=0;i<72;i++) {
      const a=i*Math.PI/36;
      const x=Math.round(19*Math.cos(a)), y=Math.round(19*Math.sin(a));
      b(x,y,0,2,2,2,i%2?brass:gold);
      if(i%6===0) {
        b(x,y,-1,4,4,3,rubber);
        b(x,y,-3,2,2,1,eye);
        b(22*Math.cos(a),22*Math.sin(a),0,3,3,3,gold);
      }
    }
  });
  const body=part('regent',base,0,20,0,(b,p)=>{
    p(0,0,0,13,6,9,steel);
    p(0,4,0,12,4,9,ink);
    p(0,8,0,15,5,12,rubber);
    p(0,12,0,19,7,13,steel,2);
    p(0,15,0,17,4,12,ice,2);
    p(0,16,0,12,3,10,gold);
    b(0,4,-5,7,6,1,edge);
    for(let j=0;j<3;j++) b(0,2+j*2,-6,6,1,1,ink);
    b(0,11,-7,9,9,4,ink);
    b(0,11,-9,7,7,2,brass);
    b(0,11,-10,5,5,1,eye);
    b(0,11,-10,3,7,1,eye);
    b(0,11,-10,7,3,1,eye);
    b(0,11,-10.6,3,3,.5,hot);
    p(0,18,0,7,5,7,rubber);
    p(0,22,-1,12,8,11,ice,2);
    p(0,26,-1,9,3,9,silver);
    b(0,22,-6,10,5,4,ink);
    b(0,22,-8,8,2,1,eye);
    b(0,19,-7,5,3,3,steel);
    b(0,18,-7,3,2,3,gold);
    b(0,25,-6,4,4,6,brass);
    b(0,27,-6,2,7,5,gold);
    b(0,25,-9,2,2,1,hot);
    b(0,11,7,8,9,3,ink);
    for(let j=0;j<4;j++) b(0,8+j*2,9,6,1,1,eye);
    sides(s=>{
      b(s*6,21,-3,3,6,6,steel);
      b(s*6,19,-5,2,5,3,ice);
      b(s*4,24,-7,4,2,3,gold);
      b(s*7,26,-6,3,4,3,gold);
      b(s*9,29,-5,2,5,3,0xfff3bf);
      b(s*7,12,-6,5,6,5,silver);
      b(s*7,14,-7,6,4,4,ice);
      b(s*9,16,-5,4,3,5,gold);
      b(s*8,9,-7,4,2,3,brass);
      b(s*11,12,0,5,8,7,rubber);
      p(s*14,15,0,10,7,12,ice,2);
      p(s*15,19,1,8,3,10,gold);
      b(s*15,15,-6,4,4,2,steel);
      b(s*15,15,-7,2,2,1,eye);
      b(s*18,11,0,4,5,9,brass);
      b(s*19,8,1,4,4,8,gold);
      b(s*21,5,2,3,4,6,ice);
      b(s*7,-1,0,5,8,10,ice);
      b(s*8,-5,1,6,5,10,silver);
      b(s*8,-6,-5,5,1,2,gold);
      b(s*5,-3,6,7,10,3,wine);
      b(s*6,-10,7,7,8,3,red);
      b(s*7,-15,8,5,4,3,wine);
    });
  });
  sides(s=>{
    legs.push(part('step'+s,base,5*s,19,0,(b,p)=>{
      b(0,-4,-1,6,10,6,steel);
      p(s,-7,-2,7,6,8,rubber);
      b(s,-7,-6,5,4,2,brass);
      b(s,-7,-7,3,2,2,gold);
      p(s,-12,0,7,7,8,silver);
      p(s,-12,-3,5,6,4,ice);
      p(s,-15,0,8,2,8,gold);
      p(s,-17.5,-1,9,3,12,steel,2);
      b(s,-17,-7,5,2,2,brass);
    }));
    arms.push(part('hand'+s,body,s*14,12,0,(b,p)=>{
      b(0,-4,0,5,7,6,steel);
      b(0,-7,0,6,4,6,rubber);
      p(s,-11,-1,8,7,10,brass);
      p(s,-9,-1,9,3,11,gold);
      b(s,-11,-6,6,6,3,ice);
      b(s,-11,-8,4,4,2,ink);
      b(s,-11,-9,2,2,1,eye);
      p(s,-15,-2,7,4,9,rubber);
      for(let j=0;j<3;j++) b(s+j*2-2,-17,-4,1.7,5,5,gold);
      b(-s*2,-15,-6,2,4,3,edge);
    }));
  });
  function pose(t,run=0,shoot=0) {
    halo.rotation.z = t*.24;
    halo.position.y = 36 + Math.sin(t*2)*.5;
    halo.scale.setScalar(1+.045*shoot);
    body.position.y = 20 + Math.sin(t*2)*.5+Math.abs(Math.sin(t*6))*run;
    body.rotation.y = .09*run*Math.sin(t*6);
    for(let i=0;i<2;i++) {
      const a=t*6+i*Math.PI;
      legs[i].rotation.x = .45*run*Math.sin(a);
      legs[i].position.y = 19+2*run*Math.max(0,Math.cos(a));
      arms[i].rotation.x = .16+.82*shoot-.28*run*Math.sin(a);
      arms[i].rotation.z = (i*2-1)*(.11+.07*Math.sin(t*2)+.17*shoot);
    }
  }
  return {root,pose,height:8.99,radius:3.74};
}

const models = {chaser,drone,tank,anchor,thunder,warden};
export function makeFoe(kind) {
  if (!Object.hasOwn(models,kind)) throw new Error('Unknown enemy '+kind);
  const unit = models[kind]();
  unit.pose(0,0,0);
  return unit;
}

function gate(){
  const {root,base,part} = rig('gate',.2);
  const glow = surface();
  part('bridge',base,0,0,0,(b,p)=>{
    sides(s=>{
      p(s*23,1,0,8,2,11,rubber);
      p(s*23,3,0,7,3,9,edge);
      p(s*22,14,0,5,22,6,steel);
      p(s*22,7,0,6,6,8,gold);
      p(s*22,20,0,6,6,8,gold);
      b(s*24,14,0,2,8,4,ice);
      b(s*25,26,0,2,8,3,brass);
      b(s*25,30,0,2,3,3,gold);
      p(s*21,26,0,7,6,8,rubber);
      b(s*19,29,0,7,4,6,steel);
      b(s*17,31,0,6,4,6,gold);
      b(s*12,32,0,5,4,5,ice);
      sides(f=>{
        b(s*22,14,f*3.2,4,8,1,ink);
        b(s*21,26,f*4,5,4,1,edge);
        for(let j=0;j<2;j++) {
          b(s*22,6+j*2,f*4,4,1,1,ink);
          b(s*22,19+j*2,f*4,4,1,1,ink);
        }
      });
    });
    b(0,32,0,20,4,5,steel);
    b(0,33,0,12,4,6,ink);
    b(0,35,0,10,1,4,gold);
  });
  part('signal',base,0,0,0,b=>{
    b(0,29.5,0,31,1,4,cyan);
    b(0,.18,0,39,.16,1,cyan);
    sides(s=>{
      b(s*19,13,0,1,24,4,cyan);
      b(s*18,25,0,1,3,5,cyan);
      b(s*16,27.5,0,2,3,5,cyan);
      b(s*25,32,0,2,2,2,0xffdf00);
      b(s*26,15,0,1,6,2,cyan);
      sides(f=>{
        for(let j=0;j<3;j++){
          b(s*22,12+j*2.5,f*4,2,1.25,1,aqua);
          b(s*(22+1.5),11.2+j*2.5,f*4,1,1,1,cyan);
          b(s*(22-1.5),11.2+j*2.5,f*4,1,1,1,cyan);
          b(s*(1+j),34-j,f*3.2,1.5,1.5,1,0xffdf00);
          b(s*(20+j),26,f*4.6,1,4-j,1,cyan);
        }
      });
    });
  },glow);
  const stream=part('flow',base,0,0,0,b=>{
    sides(s=>{
      for(let i=0;i<4;i++) b(s*18,i*6,0,1,2,3,aqua);
      for(let j=0;j<4;j++) {
        for(let i=0;i<5;i++) b(s*(7+j*3),1+i*4,0,.24,.85,.24,cyan);
      }
    });
  },glow);
  stream.castShadow=false;
  return {root,pose(t,active=true){
    stream.visible=active;
    stream.position.y = (t*7)%4;
    glow.color.setScalar(active ? 1+.15*Math.sin(5*t) : .047);
  }};
}

function tower(){
  const {root,base,part} = rig('tower',.15);
  part('platform',base,0,0,0,(b,p)=>{
    p(0,1,0,24,2,24,ink,5);
    p(0,3,0,22,3,22,steel,4);
    p(0,5,0,18,2,18,red,3);
    p(0,7,0,17,3,17,rubber,4);
    p(0,9,0,13,2,13,edge,3);
    p(0,10,0,10,1,10,eye,2);
    p(0,11,0,8,2,8,wine,2);
    for(let j=0;j<4;j++){
      const x=[-1,0,1,0][j],z=[0,-1,0,1][j];
      b(x*10,11,z*10,5,17,5,rubber);
      b(x*10,11,z*10,3+Math.abs(z),20,3+Math.abs(x),steel);
      b(x*12.5,12,z*12.5,2,12,2,red);
      b(x*13,13,z*13,2,8,2,eye);
      b(x*10,19,z*10,6,4,6,edge);
      b(x*10,21,z*10,5,1,5,eye);
      b(x*10,23,z*10,4,3,4,ink);
      b(x*10,25,z*10,2,2,2,eye);
      b(x*11,4,z*11,7-Math.abs(x)*4,5,7-Math.abs(z)*4,steel);
    }
  });
  const cell=part('extractor',base,0,24,0,(b,p)=>{
    for(let j=-3;j<=3;j++) {
      const d=12-3*Math.abs(j);
      p(0,j*3,0,d,3,d,Math.abs(j)===3?hot:eye,1);
    }
    sides(s=>{
      b(0,0,s*6,3,5,2,hot);
      b(s*6,0,0,2,5,3,hot);
      b(s*5,0,s*5,2,8,2,wine);
      b(s*5,0,-s*5,2,8,2,wine);
    });
  });
  const crown=part('invertor',base,0,36,0,(b,p)=>{
    p(0,0,0,11,2,11,rubber,2);
    p(0,1.5,0,15,1,15,eye,3);
    p(0,3,0,14,2,14,steel,3);
    p(0,4,0,6,1,6,hot,2);
    sides(s=>{
      b(s*7,1,s*5,3,5,4,red);
      b(s*5,1,-s*7,4,5,3,red);
    });
  });
  return {root,pose(t){
    cell.rotation.y = t*1.35;
    cell.position.y = 24+Math.sin(t*3);
    crown.rotation.y = -.55*t;
    crown.position.y = 36+.65*Math.sin(t*3);
  }};
}

function supply(kind){
  const med=kind==='repair', lit=med?green:blue, shell=med?0x067a58:0x173c9e;
  const {root,base,part} = rig(kind,.12);
  part('pad',base,0,0,0,(b,p)=>{
    p(0,.5,0,16,1,16,ink,3);
    p(0,1.4,0,15,1,15,lit,3);
    p(0,2,0,12,1,12,steel,3);
    p(0,2.6,0,7,.5,7,lit,2);
  });
  const icon=part('supply',base,0,12,0,b=>{
    if(med){
      b(0,0,0,6,14,4,shell);
      sides(s=>b(s*5,0,0,4,6,4,shell));
      b(0,0,0,4,12,5,lit);
      sides(s=>b(s*4,0,0,4,4,5,lit));
      b(0,0,0,2,10,6,0xbffff1);
      sides(s=>b(s*3,0,0,4,2,6,0xbffff1));
    } else {
      const rows=[[2,3],[1,3],[0,3],[-1,2],[-2,2],[-3,1],[-4,0],[-5,5],
        [-5,4],[-1,3],[-1,2],[-2,2],[-2,1],[-3,0],[-3,-1],[-3,-2]];
      rows.forEach(([left,right],i)=>{
        const x=-(left+right)/2, y=(7.5-i)*.9, width=right-left+1;
        b(x,y,0,width+2,2.7,4,shell);
        b(x,y,0,width,.9,5,lit);
        b(x,y,0,width-1,.9,6,aqua);
      });
    }
    sides(s=>{
      b(s*9,-3,s*3,1,1,1,lit);
      b(s*6,5,-s*6,1.5,1.5,1.5,lit);
    });
  });
  return {root,pose(t) {
    icon.position.y=12+Math.sin(t*3);
    icon.rotation.y=t*1.65;
  }};
}

export function makeProp(kind) {
  if(kind==='gate') return gate();
  if(kind==='tower') return tower();
  if(kind==='energy'||kind==='repair') return supply(kind);
  throw new Error('Unknown prop '+kind);
}

export function disposeFoes() {
  for(const geo of geometryCache.values()) geo.dispose();
  for(const mat of materials) mat.dispose();
  geometryCache.clear();
  materials.clear();
  shades.clear();
}
