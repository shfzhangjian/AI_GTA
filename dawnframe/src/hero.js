// 隼 · 07 — 1 grid step is 5 cm. Each rigid assembly is a single coloured mesh.
import * as THREE from 'three';

const mix = THREE.MathUtils.lerp, smooth = THREE.MathUtils.smoothstep;
const { sin, cos, PI } = Math, HALF = PI * .5;
const paints = [
  // body, recessed panel, edge, underplate, ceramic, ceramic underside
  [0xff7419,0xde410d,0xffb02b,0x922b1e,0xfff7de,0xb3c5cc],
  [0x148bef,0x1354be,0x38defd,0x16386c,0xf5feff,0xb3c9dc],
  [0xe92241,0x9d0c31,0xff6250,0x5d112c,0x3c495f,0x222637],
  [0xffbf34,0xd97607,0xffed91,0x96571d,0xfffcea,0xffe2ab]
];

export function createHero(paint = 0) {
  const [A,B,C,D,W,F] = paints[paint] || paints[0];
  const K=0x0a111e, I=0x172236, M=0x2e455b, L=0x637e91, S=0xa1bbcd;
  const G=0x04cdff, H=0xacffff, E=0x087991, R=0xff342b, Y=0xffde50;
  const root = new THREE.Group(), frame = new THREE.Group(), muzzle = new THREE.Object3D();
  root.add(frame);
  frame.scale.setScalar(.05);
  const material = new THREE.MeshPhongMaterial({vertexColors:true, specular:0x262833, shininess:30});
  material.onBeforeCompile = shader => {
    shader.vertexShader = 'attribute float glow; varying float vGlow;\n'+
      shader.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\nvGlow = glow;');
    shader.fragmentShader = 'varying float vGlow;\n'+shader.fragmentShader.replace(
      '#include <emissivemap_fragment>','totalEmissiveRadiance += diffuseColor.rgb * vGlow;');
  };
  const meshes = [], cube = new THREE.BoxGeometry(1,1,1);
  const pos=cube.attributes.position, norm=cube.attributes.normal;
  const vec=new THREE.Vector3(), rgb=new THREE.Color(), eul=new THREE.Euler();

  let blockId=0;
  function assemble(name, build, parent = frame) {
    const xyz=[], n=[], c=[], glow=[], ix=[];
    function box(color,x,y,z,w,h,d,rx=0,ry=0,rz=0) {
      const offset=xyz.length/3;
      // Give adjacent overlapping plates distinct depths at camera distance.
      const pad=(++blockId*.61803399%1)*.039;
      w+=pad;h+=pad;d+=pad;
      eul.set(rx,ry,rz);
      rgb.setHex(color);
      for(let i=0;i<pos.count;i++) {
        vec.fromBufferAttribute(pos,i);
        // Keep shallow recessed seams visible even in direct sunlight.
        const gy=vec.y;
        vec.set(vec.x*w,vec.y*h,vec.z*d).applyEuler(eul);
        xyz.push(vec.x+x,vec.y+y,vec.z+z);
        vec.fromBufferAttribute(norm,i).applyEuler(eul);
        n.push(vec.x,vec.y,vec.z);
        const shade=vec.y<-.4?.78:1+gy*.145;
        c.push(rgb.r*shade,rgb.g*shade,rgb.b*shade);
        glow.push(color===G||color===H?1.32:color===R||color===Y?.72:0);
      }
      for(const i of cube.index.array) ix.push(i+offset);
    }
    build(box);
    const geo = new THREE.BufferGeometry();
    for(const [key, attr, size] of [['position',xyz,3],['normal',n,3],['color',c,3],['glow',glow,1]])
      geo.setAttribute(key,new THREE.Float32BufferAttribute(attr,size));
    geo.setIndex(ix);
    const mesh = new THREE.Mesh(geo, material);
    mesh.name=name; mesh.castShadow=mesh.receiveShadow=true;
    parent.add(mesh); meshes.push(mesh);
    return mesh;
  }

  // Pixel-stamped serials. Face indicates outward normal along Z.
  function serial(b,color,x,y,z,size,face=-1) {
    ['1110111','1010001','1010010','1010010','1110010'].forEach((line,row)=>{
      for(let i=0;i<line.length;i++) if(line[i]==='1')
        b(color,x+(i-3)*size*face,y+(2-row)*size,z,size*1.015,size*1.015,.26);
    });
  }
  const signs=[-1,1];
  const skull=assemble('冠羽 · 光学阵列', b=>{
    b(K,0,0,0,17,13,15);
    b(I,0,-4,1,14,9,14);
    b(M,0,-4,7,11,6,4);
    b(A,0,3,2,19,9,12.7);
    b(B,0,.4,7,17,7,3.8);
    b(A,0,6,0,17,5,15);
    b(C,0,8,0,13,2,12);
    b(A,0,5,-7,15,4,4);
    b(K,0,0,-7.8,16.8,7,3.5);
    b(E,0,0,-9.58,14,2,.5);
    for(const s of signs) {
      // Slotted cheek guards, recessed scanners under the brow.
      b(B,s*8.7,-.8,-4,3,10,7);
      b(A,s*8.45,-3.5,-6,3.3,7.5,6);
      b(C,s*8.45,-1.5,-9,3.35,1,1);
      b(W,s*6.3,-4.8,-7.7,2.8,5,3.1);
      b(I,s*6.2,-4.8,-9.35,1.25,2.8,.6);
      b(A,s*5.7,3.5,-8,7,3.8,4,.08,0,s*.13);
      b(C,s*5.7,4.8,-10,6.9,.72,.48,0,0,s*.13);
      b(G,s*4.15,.1,-10,5.4,2.36,1,0,0,s*.16);
      b(H,s*3.3,.05,-10.54,3.2,1.37,.35,0,0,s*.16);
      b(M,s*2.5,-3.3,-9.15,4,3.4,2,0,s*-.23);
      b(K,s*2.5,-3.2,-10.05,2.1,.75,.7);
      b(W,s*3.1,-5.1,-8.9,3,2.6,2.4);
      b(I,s*10,.5,1,3,10,11);
      b(M,s*11.1,.8,1,2,7.7,8);
      b(W,s*12,.8,.5,1.4,6.2,6.2);
      b(K,s*12.75,.8,.5,.7,4,4);
      b(G,s*13,.8,.5,1,2.2,2.2);
      b(B,s*10.1,4.5,1.1,2.3,9,3,.43,0,-s*.22);
      b(C,s*11.6,8.8,3,2,9,2.1,.43,0,-s*.27);
      b(W,s*12.45,12,4.45,2.05,2.6,2.16,.43,0,-s*.27);
      b(I,s*5,2,9,4,6,1);
      for(let i=0;i<3;i++) b(L,s*5,i*1.7+.35,9.45,3,.8,.7);
    }
    b(I,0,7,-1.5,6,4.5,16);
    b(W,0,9,-1.8,4,3.1,12);
    b(W,0,6.6,-8.9,4,5,2.9);
    b(M,0,5,-10,2.65,3.55,1);
    b(G,0,5.4,-10.55,1.7,1.96,.5);
    b(I,0,1.9,-10.25,2,3,1);
    b(W,0,-3.7,-10.25,3.6,5,2);
    b(S,0,-6.6,-9.95,4.1,1.45,1.6);
    b(B,0,-7.8,-9.35,3.6,2.8,3.1);
    b(C,0,-7.5,-10.9,2.4,1.9,.68);
    b(G,0,1,9,2,4,.8);
  });
  const core=assemble('胸甲 · 分流芯', b=>{
    b(I,0,0,0,31,16,18);
    b(M,0,1,-6,27,16,9);
    b(K,0,9,.6,15,4.5,14);
    b(L,0,11,.6,11,3.3,11);
    b(I,0,-9,0,21,6,14);
    b(L,0,-10,-6.7,15,2,3);
    b(M,0,-11.2,-6.1,18,1.65,3);
    b(I,0,-1,-10.4,14,14,4);
    b(K,0,-2.4,-12.2,12,9,2.2);
    b(S,0,-.6,-13.4,11,6,1.2);
    b(E,0,-.8,-14.1,9.6,4.55,1.2);
    b(G,0,-.4,-14.8,7.9,2.55,.54);
    b(G,0,-2.1,-14.8,4.3,1.2,.57);
    b(H,0,0,-15.15,5.9,1,.5);
    b(A,0,5,-10,13,5,6);
    b(C,0,6.3,-13.2,10,1,1);
    b(B,0,-6,-10.7,10,3,4);
    b(A,0,-7,-9.8,7,3.2,4);
    b(W,0,-5.5,-13.48,4.8,1,.73);
    for(const s of signs) {
      b(B,s*13,.6,.5,8,17,17);
      b(A,s*12,5,-.5,10,10,16);
      b(C,s*13,9.6,0,6,1.6,12);
      b(W,s*11.3,-3.9,-8.6,10.5,7.5,6.2,0,-s*.19,s*.25);
      b(F,s*10,-6.8,-7.6,8,4,5,0,-s*.19,s*.3);
      b(A,s*11.9,3.8,-9.5,13.8,9.8,6.7,.03,-s*.18,s*.12);
      b(B,s*11.5,.2,-12.2,11,2,2,0,-s*.18,s*.12);
      b(C,s*12,7.76,-12.6,12.8,1,1,0,-s*.18,s*.12);
      b(W,s*6.55,4.1,-13.35,3.1,8.6,1,0,-s*.18,s*.12);
      b(K,s*13.3,3.8,-12.9,7,5,1.3,0,-s*.18,s*.12);
      for(let j=0;j<3;j++) b(L,s*13.3,2.38+j*1.56,-13.62,6,.74,.95,-.08,-s*.18,s*.12);
      b(K,s*11.8,-4,-11.62,6,2,1,0,-s*.19,s*.25);
      b(G,s*11.8,-4,-12.15,4.6,1,.6,0,-s*.19,s*.25);
      b(M,s*11.5,-2,9.5,6,10,4);
      b(W,s*12,-6,11,6,3,3);
    }
  });
  const hip=assemble('龙骨',b=>{
    b(K,0,0,1,22,10,13);
    b(M,0,2,0,20,8,15);
    b(I,0,2,-7,15,6,4);
    b(W,0,2,-9,9,5,2);
    b(A,0,.8,-10.3,5,6.5,2);
    b(B,0,-2,-8,6,4,4);
    b(L,0,-4,0,11,2.3,10);
    b(I,0,-5,-1,17,2,7);
    for(const s of signs){
      b(B,s*11,0,0,6,9,15,0,0,s*.14);
      b(A,s*12,.2,0,4.6,8,12,0,0,s*.14);
      b(W,s*8,-1,-7,6.3,8,5,.17,0,s*.11);
      b(F,s*8,1.2,-9.62,6.3,1.3,.8,0,0,s*.11);
      b(I,s*8,-2,-9.5,4,2,.8);
      b(Y,s*8,-2,-10,3,1,.5);
      b(A,s*7,-.5,7.2,8,8,3);
      b(M,s*7,-2,8.9,6,2,.8);
    }
  });

  // Sliding split windshield stows as the spine between the two thrust pods.
  const glass=assemble('脊背 · 驾驶舱',b=>{
    b(I,0,0,0,23,10,28);
    b(M,0,-5.36,-1,11,1.8,21);
    b(K,0,-6.45,-1,9,1,13);

    for(let j=0;j<3;j++) b(L,0,-7.13,1+j*1.6,7,.74,.68);
    b(E,0,-7.33,-4.5,6,.86,3.1);
    b(G,0,-7.81,-4.5,4,.5,1.55);
    b(M,0,3,0,22,8,25);
    b(0x0d3858,0,6,0,19,7,20);
    b(0x115278,0,7.8,-1,16,5,15);
    b(0x217fa1,0,10,-1,14,2.8,11);
    b(0x17466f,0,11,-.3,13,1.2,9);
    b(0x4bbed0,0,8,-10,15,1.72,3);
    b(0x77d6df,4,9.6,-7,4,1.54,3.23);
    b(0x247b9b,3,11.65,-2.85,5,.62,2);
    b(0x76c7dd,5,11.59,.3,2,.4,2);
    b(K,0,7,11,17,5.5,5);
    b(A,0,7,12,14,4.25,5);
    for(let j=0;j<3;j++) b(L,0,8.6,6+j*2.2,9,.73,1);
    b(0x0c2643,0,9,7,15,2.5,3);
    b(0x075077,0,5.6,-11.5,18,2.9,5.25);
    b(0x1186a3,0,7.12,-11.5,14,1.2,2);
    b(E,0,5,-14,12,2,2);
    for(const s of signs) {
      b(B,s*10.6,1,-1.4,3.7,6,26);
      b(A,s*10,3,.5,2.5,5,24);
      b(W,s*9.5,5,2,1.7,4.2,16);
      b(G,s*7,8,-7,1.4,.85,4);
      b(K,s*4,4,11.5,5,5,3);
      b(R,s*4,5,13,4,1,.8);
    }
  });
  const pod=[],plume=[],fin=[],shoulder=[],upper=[],arm=[],fist=[],thigh=[],shin=[],boot=[],wheel=[];
  for(const s of signs) {
    pod.push(assemble('涡轮舱',b=>{
      b(K,0,0,0,11,22,10);
      b(M,0,1,0,12,17,12);
      b(A,0,6,0,13,10,12.8);
      b(C,0,11,0,10,2.4,11.2);
      b(B,s*4.17,-2,1,4,9,12);
      b(W,0,3,6.4,11,3,2);
      b(I,0,6.5,6.7,7,4.5,2);
      b(G,0,6.7,8,5,1.6,1);
      b(K,0,-4,5.5,9,10,4);
      for(let i=0;i<3;i++) b(L,0,-6+i*2.4,7.5,7,1,1,-.17);
      b(L,0,-9,0,11,3.5,11);
      b(K,0,-11.3,0,9,2.5,9);
      b(E,0,-12.5,0,8,1.4,8);
      b(G,0,-13.4,0,6,1.4,6); b(H,0,-14,.1,4,1,4);
    }));
    plume.push(assemble('尾焰',b=>{
      b(G,0,-3,0,4.2,7,4.2);
      b(H,0,-2,0,5.2,5,2.6);
      b(H,0,-5,0,2.6,10,2.6);
      b(E,0,-10,0,1.2,6,1.2);
    },pod.at(-1)));
    plume.at(-1).position.y=-14.2;
    fin.push(assemble('翼梢 · 尾翼',b=>{
      b(I,0,0,0,7,25,5);
      b(M,0,-6,0,10,13,6);
      b(B,0,1,-.8,9,21,5.5);
      b(A,s,4,-.9,7.2,20,6);
      b(W,s,8,-1,7.4,3.5,6.1);
      b(C,s*2.4,12,-.8,4.3,8,5);
      b(A,s*3.3,16,-.9,2.7,6.2,4);
      b(C,s*3.8,18.5,-.9,1.8,3,3);
      b(K,-s*2,.3,-3.9,1.7,10,1);
      b(G,-s*2,1,-4.4,.74,7,.5);
      b(W,s*2,0,2.11,3,7,1);
      b(I,0,0,2.79,4,6,1);
      b(G,0,0,3.44,2,4,.8);
    }));
    shoulder.push(assemble('肩甲',b=>{
      b(M,0,0,0,15,14,16);
      b(I,0,0,-6,15.8,12,10);
      b(B,0,4,-.5,17,13,19);
      b(A,s,7,-.4,18,10,19.5);
      b(C,s,12,.1,15,1.5,16.5);
      b(A,s,13,.4,11,1.7,13);
      b(W,s*4.4,10,-.5,4.3,6.5,20.3);
      b(W,s*4.4,13,0,4.3,1.8,13.2);
      b(A,0,3,-10,17,12,4);
      b(C,0,8.85,-11.9,15,1,1);
      b(W,s*4.35,3,-12,4,11.9,.55);
      b(B,0,-2.8,-11.9,17,1,1);
      b(K,0,-4.8,-10.8,14,3,2);
      b(G,s*2,-4.8,-12,7,1.4,.6);
      b(W,-s*3.4,-4.8,-12,2,1.4,.55);
      if(s>0) serial(b,W,-2.4,3,-12.12,1.08);
      else {
        b(I,2.7,3,-12.2,7,2.2,.58);b(W,2.7,3,-12.38,2.2,7,.54);
        b(W,2.7,3,-12.45,7,2.2,.54);
      }
      b(A,0,3.4,9.3,15,10,3);
      b(I,0,2,10.8,11,5,1);
      b(G,0,2,11.35,9,1.35,.55);
      b(W,s*4.4,7.5,10.7,4,6.5,1);
      b(I,s*9,9,0,3,4,15);
      b(A,s*10,9.5,0,2,3.5,12);
      b(W,s*10.3,9.5,-3,1.9,3.6,3);
    }));
    upper.push(assemble('肱臂',b=>{
      b(K,0,0,0,9,13,10);
      b(M,0,1,0,11,7,11);
      b(F,0,1,-4,10,6,5);
      b(L,s*5.5,-3,0,2.8,6,7);
      b(I,s*5.8,-3,0,3,4,4);
      b(C,0,-3,-4,7,2,3);
    }));
    arm.push(assemble('腕甲',b=>{
      b(M,0,0,0,11,15,12);
      b(K,0,-6.6,0,10,3,13);
      b(A,0,1,-.5,13.6,12,15);
      b(B,0,-4,-1.08,14.1,2,14);
      b(C,0,6.7,-.2,12,1.8,13);
      b(W,0,2.7,-.7,14,3.1,15.2);
      b(I,s*6.5,.5,0,3,10.5,10.8);
      b(A,s*7.3,.6,0,2,9,9);
      b(K,s*8.4,.8,-.3,1,6,4);
      b(G,s*8.9,.8,-.3,.5,4,1.7);
      b(K,0,-1,-8.2,9,2,.82);
      b(W,0,-1,-8.74,6,1,.4);
      b(I,0,0,7.4,9,8,2);
      b(M,0,0,8.5,6,5,1.2);
    }));
    fist.push(assemble('机械手',b=>{
      b(I,0,0,0,9,6.6,10);
      b(M,s*4,1,0,2,4,9.5);
      for(let f=0;f<4;f++){
        b(K,0,-2,f*2.45-3.65,8,5,2.23);
        b(L,s*3.2,-2,f*2.45-3.65,2.5,3,2.09);
      }
      b(M,-s*4,0,-2.6,4,6,4);
      b(I,-s*4,-2,-1,3,3,4);
    }));
    thigh.push(assemble('承重骨架',b=>{
      b(I,0,0,0,10,14,11);
      b(M,0,1,0,12,9,12.5);
      b(F,0,0,-2,12.7,9,12);
      b(W,0,1,-4.5,11.9,8,8);
      b(I,0,-2,-8.3,7,1.8,1.1);
      b(A,s*5,2.2,0,5.1,8.5,10);
      b(C,s*7.5,3.2,.5,1,3,7);
      b(L,0,-3,6.1,8,7,1.8);
      b(K,0,-5,7,6,3,1);
    }));
    shin.push(assemble('滑行装甲',b=>{
      b(I,0,2,0,13,20,13.7);
      b(L,s*5,7,.4,5,8,10);
      b(M,s*7,7,.4,3,6,8);
      b(A,0,0,1.1,15.2,17,15);
      b(B,0,-6,1,16,5,16);
      b(W,0,-7,1,15.5,3,16.2);
      b(B,0,-.5,-5.4,12,15,8);
      b(A,0,-.6,-6.3,11,14,7);
      b(K,0,7,-7,12,9,6);
      b(W,0,7,-8.3,10.6,8.7,6.8);
      b(F,0,3,-10.1,8,2,2.1);
      b(A,0,7.7,-11.9,6,3,.8);
      b(C,0,7.7,-12.4,4,1,.4);
      b(K,0,-2,-10,5.3,6,1);
      b(G,0,-2,-10.55,2.5,4,.6);
      b(M,0,0,8,10,10,4);
      b(I,0,1,9.8,8,9,2);
      for(let j=0;j<3;j++) b(L,0,j*2.5-1.6,11,6,1.2,.8,-.16);
      b(R,0,-5,9.8,6,1.6,1.2);
      b(K,0,-9,0,11,5,12);
    }));
    boot.push(assemble('足部 · 尾灯',b=>{
      b(K,0,1,-3,17,2,24);
      b(M,0,2.7,-3,17.4,2,23);
      b(I,0,5,-1,16,4,18);
      b(L,0,3,-14,15,2,4);
      b(A,0,5.2,-9.3,16.5,5.1,12);
      b(B,0,4,-14.3,15,3,4);
      b(W,0,6.2,-15.6,13,2.9,2);
      b(A,0,8.1,-7,14,3.8,11);
      b(C,0,9,-11.3,12.5,1.9,2.8);
      b(I,0,7.9,-14,6,1.5,2);
      b(R,0,7.9,-15,4.9,1,.5);
      b(B,0,6,6.3,17,7,6);
      b(W,s*7,5,-6,3,4,4);
      b(M,s*7,6,1,3,6,6);
      b(K,s*8.3,6,1,1.7,4,4);
      b(G,s*9,6,1,.7,2,2);
    }));
    for(let i=0;i<2;i++) wheel.push(assemble('折叠磁轮',b=>{
      function disc(color,x,r,d) {
        for(let j=0;j<4;j++) b(color,s*x,0,0,d,2*r,.82*r,j*PI*.25);
      }
      disc(K,0,8.5,5.7);
      for(let j=0;j<16;j++) {
        const a=j*PI*.125;
        b(I,0,8.27*cos(a),8.27*sin(a),6.3,1.2,2.7,a);
      }
      disc(M,2.8,6.6,1.4);disc(I,3.26,5.55,1.3);
      for(let j=0;j<6;j++){
        const a=j*PI/3;
        b(L,s*3.92,4.3*cos(a),4.3*sin(a),.7,3.2,1.9,a);
        b(G,s*3.75,6*cos(a),6*sin(a),.7,1,2.7,a);
      }
      disc(A,4.11,3.25,.85);disc(K,4.5,2.1,.71);disc(G,4.94,1.18,.41);
    }));
  }
  const gun=assemble('脉冲炮', b=>{
    b(K,0,0,0,4,11,4);
    b(I,0,7,-6,9,10,25);
    b(M,0,7,-11,10,9,17);
    b(W,0,7,-18,11,11.4,6);
    b(A,0,8,-15,11.5,9,7);
    b(M,0,7,-25,8,8,13);
    b(I,0,7,-32,9,9,6);
    b(L,0,7,-34,8,8,5);
    b(K,0,7,-36,7,7,3);
    b(G,0,7,-37.5,5,5,.65);
    b(H,0,7,-38,3,3,.6);
    b(I,0,12,-6,7,4,12);
    b(L,0,14,-5,5,2,9);
    b(G,0,12.6,-12.25,4,1.8,1);
    b(A,0,7,5,9.6,9,6);
    b(C,0,11.5,5,8,1.5,6);
    for(const s of signs){
      b(K,s*4.2,7,-25,1,5,11);
      b(G,s*4.75,7,-25,.7,1.6,9);
      b(K,s*5.4,7,-5,1,7,11);
      b(M,s*5.9,7,-5,1,5,9);
      for(let j=0;j<3;j++) b(G,s*6.5,7,-7.5+j*2.6,.6,3,1.3,-.35);
      b(W,s*5.88,9,-15,.64,2,5);
    }
  });
  muzzle.position.set(0,7,-38.5); gun.add(muzzle);
  const splitter=assemble('前唇 · 巡航灯',b=>{
    b(I,0,0,0,49,6,8);
    b(K,0,-2.8,-1.65,46,3,9);
    b(M,0,-3.6,-5,41,1.8,5.35);
    b(B,0,-4,-7.2,31,1.8,3.2);
    b(A,0,-3,-8,26,1.24,2.2);
    b(W,0,2,1.5,30,6,8);
    b(B,0,4,3,24,4,9);
    b(A,0,5.25,4,19,3,7);
    b(C,0,5.5,.6,15,1.5,1.25);
    for(const s of signs){
      b(A,s*19,1,1,11.42,7.4,8.4);
      b(W,s*14,1,.92,3,7.7,8.45);
      b(C,s*20,4,1,7,1.75,8);
      b(A,s*14,-.3,-3,15,6.5,6.8);
      b(K,s*14,.6,-5.96,13,4.5,2.2);
      b(G,s*14,1,-7.12,11,2.4,.78);
      b(H,s*13,1,-7.57,7,1.46,.52);
      b(I,s*23,-1,-3.67,5,4,5);
      b(M,s*23,-2,-6.05,4,1,1);
      b(A,s*24,-3,-1.5,5,2,7);
      b(G,s*24,1.3,-3.16,1.8,1.3,2);
      b(M,s*8,4,1,5,2,4);
    }
  });
  const struts=assemble('空气套件',b=>{
    b(I,0,0,0,32,6,37);
    b(M,0,-4,-1,37,4,43);
    b(K,0,-6,-1,38,3,45);
    b(K,0,3,-20,27,7,4);
    b(A,0,4.5,-19.5,22,7,6);
    b(B,0,4,-23,15,4,5);
    b(A,0,6,-22,14,2,6);
    b(W,0,7.1,-21,5,1,7);
    b(I,0,10,-14,29,5,13);
    b(0x15577b,0,12.5,-15,23,2,9,-.34);
    b(0x288bb1,0,13.6,-14.5,17,1.2,6,-.34);
    b(A,0,13,16,33,5,12);
    b(I,0,14.8,17,25,4,10);
    for(let j=0;j<3;j++) b(L,0,16.9,13.8+3.3*j,20,.92,1.3);
    for(const s of signs){
      b(I,s*23,0,1,8,9,26);
      b(A,s*16,10,1,6,6.5,35);
      b(W,s*16,13.3,-1,5,1.4,29);
      b(M,s*16,13.8,-1,2,1.15,23);
      b(A,s*24,7.5,.5,7,5,23);
      b(W,s*24,8,5,7.4,5.3,4);
      b(I,s*20,9.5,1,4,3,20);
      b(G,s*20,11.2,1,1.3,.85,15);
      b(I,s*29,4,-10,4,3.6,5.8);
      b(A,s*30.5,4,-9,4,3.9,4);
      b(G,s*30.5,4,-11.25,3,1.3,.65);
      b(B,s*23,13,29,5,7,10);
      b(W,s*24,16,29,3,2,8);
      b(C,s*24,17,29,2.3,1.6,6);
      b(I,s*29,13.6,39,3,9,10);
      b(A,s*29,13.7,39,3.35,7.4,9.2);
      b(M,s*27,-2,1,4,6,24);
      b(A,s*27,3,1,4,6,21);
      b(B,s*25,4,1,4,7,20);
      b(G,s*29,-1,1,1,1.4,16);
      b(W,s*29,3,5,1,6,4);
      b(B,s*29,-5,1,3,3,21);
      b(I,s*20,4,41,11,15,6);
      b(A,s*20,3,42,12,8.5,6);
      b(K,s*20,2,44.8,12,5,2.8);
      b(R,s*20,3,46.5,10,2,.8);
      b(M,s*20,-3,44,10,3,5);
      b(G,s*20,-3,46.5,6,1,.75);
    }
  });
  // The mast emerges from the fore and aft intake block. The four blades
  // telescope independently so that even a direct wheel-to-air shift reads.
  const rotorHouse=assemble('主旋翼桅杆',b=>{
    b(I,0,1,0,26,14,32);
    b(B,0,7,0,23,9,30);
    b(A,0,10,1,20,7,24);
    b(W,0,13,1,15,3,13);
    b(K,0,16,0,11,5,11);
    b(L,0,18,0,7,5,7);
    b(M,0,21,0,5,5,5);
    b(G,0,20,0,7.5,1.4,7.5);
    b(I,0,23,0,12,2,12);
    for(const s of signs){
      b(M,s*10,7,-9,5,7,13);
      b(K,s*10,7,-15,4,5,3);
      b(G,s*10,7,-16.6,2,2,.8);
      b(I,s*10,8,6,4,6,9);
      for(let i=0;i<3;i++) b(L,s*10,11.2,3+i*2.5,3,.83,1.1);
      b(A,s*7,7,15,8,6,4);
      b(K,s*7,8,17,6,3,1.45);
      b(R,s*7,8,17.9,4,1,.8);
    }
  });
  const rotor=assemble('主旋翼',b=>{
    b(M,0,0,0,13,4,13);
    b(A,0,2,0,10,4,10);
    b(W,0,4,0,7,2,7);
    b(C,0,5,0,5,1.4,5);
    for(const s of signs){
      b(L,s*9,0,0,11,2.2,4);
      b(L,0,0,s*9,4,2.2,11);
      b(I,s*10,0,0,3,3.5,5);
      b(I,0,0,s*10,5,3.5,3);
    }
  });
  const blades=[];
  for(let i=0;i<4;i++){
    const bld=assemble('折展桨叶',b=>{
      b(M,4,0,0,12,2.5,5.2);
      b(K,32,0,0,53,2,6.5);
      b(I,29,.45,.65,47,1.8,4.5);
      b(L,28,.45,-2.7,43,1.7,1.4);
      b(A,9,0,0,4,2.75,6.75);
      b(A,50,0,0,12,2.25,6.78);
      b(W,52,0,0,3.5,2.5,6.93);
      b(C,60,0,1,5,2.18,4.48);
      b(G,62,0,1,2.5,1.73,4.5);
    },rotor);
    blades.push(bld);
  }
  const boom=assemble('伸缩尾梁',b=>{
    b(I,0,0,6,17,16,23);
    b(B,0,3,13,15,12,24);
    b(A,0,5,20,13,11,25);
    b(C,0,10,17,9,2,21);
    b(W,0,5,26,13.3,11.5,5);
    b(M,0,6.5,34,10,9,14);
    b(I,0,8,44,8,8,17);
    b(A,0,9,45,8.6,7,16);
    b(W,0,9,41,8.96,7.32,3);
    b(B,0,10,51,7,17,11,.2);
    b(A,0,16,52,7.5,19,10,.2);
    b(C,0,23,54,7.9,6,9,.2);
    b(I,0,26,55,5,3,6,.2);
    b(R,0,27.9,55,3,1.5,4);
    b(W,0,19,52,8,4,11,.2);
    b(M,0,11,51,12,6,6);
    b(I,0,3,40,31,3,9);
    b(A,0,4.5,40,27,2.5,8);
    for(const s of signs){
      b(A,s*14,4,40,6,3.5,9.5);
      b(W,s*12,4,40,2.25,3.7,9.8);
      b(C,s*16,5.6,40,2.64,5.5,8);
      b(s>0?R:G,s*17,7,40,1.1,1.9,4);
      b(I,s*6.6,5,18,1,5,11);
      b(G,s*7.2,5,18,.7,1.8,9);
      b(K,s*4.5,9,46,1,5,3.5);
      b(L,s*4.8,9,46,.9,3,2);
    }
  });
  const tailRotor=assemble('尾桨',b=>{
    b(I,0,0,0,5,6,6);
    b(G,2,0,0,3,3,3);
    for(const s of signs){
      b(K,0,0,s*8,2,3.6,14);
      b(K,0,s*8,0,2,14,3.6);
      b(W,0,s*11,0,2.2,3,3.7);
      b(W,0,0,s*11,2.2,3.7,3);
      b(A,0,s*14,0,2.2,3,3.7);
      b(A,0,0,s*14,2.2,3.7,3);
    }
  });
  const skid=assemble('缓冲滑橇',b=>{
    b(I,0,17,-2,33,9,42);
    b(M,0,12,-2,29,6,38);
    for(const s of signs){
      b(K,s*20,1.7,-2,4,3.4,55);
      b(M,s*20,3,-2,3.5,2.7,53);
      b(I,s*20,3.7,-31,4,3.4,9,.48);
      b(C,s*20,5.6,-34.7,4.11,3.5,3,.48);
      b(A,s*20,2,23,4.23,4.26,4);
      for(const z of [-17,13]){
        b(L,s*16,9,z,3.5,19,4,0,0,s*.52);
        b(I,s*20,4,z,5,4,6);
        b(A,s*14,13,z,6,7,7,0,0,s*.52);
        b(G,s*16,12,z,3,1.6,4,0,0,s*.52);
      }
    }
  });
  const flightTrim=assemble('舷侧装甲',b=>{
    b(M,0,23,-27,31,12,27);
    b(B,0,20,-37,26,10,13);
    b(A,0,21,-40,24,9,10);
    b(W,0,25,-42,20,4,7);
    b(I,0,21,-45,17,5,3);
    b(G,0,21,-46.8,14,2.7,1);
    b(H,0,21,-47.4,7,1.3,.5);
    b(K,0,31,-37,3,2.5,20,-.53);
    b(M,0,39,-27,3,2.5,13,-.31);
    for(const s of signs){
      b(A,s*24,24,-2,28,5,16,0,0,-s*.12);
      b(W,s*28,25,-2,4,5.5,16.2,0,0,-s*.12);
      b(I,s*32,22,-1,13,7,12);
      b(I,s*16,24,-26,6,9,18);
      b(A,s*16,26,-24,7,9,18);
      b(B,s*19.5,25,-25,1,7,11);
      for(let i=0;i<3;i++) b(I,s*20.2,25,-28+i*3,1,5,1.6,-.24);
      b(A,s*36,17,8.5,10,9,3);
      b(K,s*36,17,10,8,6,2);
      b(R,s*36,17,11.35,7,2,.85);
      b(L,s*36,15,11.22,5,.9,.65);
      b(W,s*16.4,27,-18,6.8,9,5);
      b(K,s*16.5,26,-35,4,5,2);
      b(G,s*16.5,26,-36.3,2.4,2,.9);
      b(B,s*13,30,-37,2.3,3,14,-.52);
      b(C,s*13,36.8,-26,2.3,3,14,-.44);
      b(I,s*35,16,-5,11,10,10);
      for(let j=0;j<2;j++)for(let k=0;k<2;k++){
        b(L,s*(32.5+5*k),13.5+5*j,-10,4.3,4.3,5);
        b(K,s*(32.5+5*k),13.5+5*j,-13,3.7,3.7,2.7);
        b(G,s*(32.5+5*k),13.5+5*j,-14.5,1.9,1.9,1);
      }
    }
  });
  cube.dispose();

  const airborne=[rotorHouse,rotor,boom,tailRotor,skid,flightTrim];
  let lastTime=0, rotorAngle=0, wheelAngle=0, rack=0;
  function pose(t=0,car=0,run=0,shoot=0,boost=0,aim=0,heli=0,steer=0,signedSpeed=undefined) {
    const dt=Math.min(.1,Math.max(0,t-lastTime));
    lastTime=t;
    // Rotate by travel / tire radius. Keep the six spokes below half a step
    // per frame, so high speed and low refresh rates never look like reverse.
    const turn=dt*(signedSpeed===undefined ? run*26 : signedSpeed/.45);
    wheelAngle=(wheelAngle+THREE.MathUtils.clamp(turn,-.475,.475))%(2*PI);
    const input=THREE.MathUtils.clamp(steer,-1,1);
    rack=car>0 ? mix(rack,input,dt ? 1-Math.exp(-dt*23) : 1) : 0;
    const slope=.35*rack*smooth(car,.61,1);
    rotorAngle+=dt*heli*(9.5+run*3+boost*2);
    const morph=Math.min(1,car+heli);
    const raised=smooth(shoot,0,.65);
    const h=smooth(morph,.02,.85), k=smooth(morph,.12,.94), p=smooth(morph,.24,1);
    const rise=sin(PI*morph), breath=sin(t*2)*.52, step=sin(t*11)*run;
    const sway=step*.84, bob=breath+Math.abs(step)*1.3-boost*1.3;
    const hover=sin(t*4)*.36+.6;
    // Interleaved folding sequence: head retracts, shoulders split, wheels lower last.
    function set(o,f,x,y,z,rx,ry,rz,X,Y,Z,RX=0,RY=0,RZ=0) {
      o.position.set(mix(x,X,f),mix(y,Y+hover,f),mix(z,Z,f));
      o.rotation.set(mix(rx,RX,f),mix(ry,RY,f),mix(rz,RZ,f),'YXZ');
    }
    const open=smooth(car,.16,.95);
    splitter.visible=struts.visible=open>0;
    struts.position.set(0,11.25+hover,0);
    struts.scale.set(open,open,open);
    splitter.position.set(0,11+hover,-44*open);
    splitter.scale.set(open,open,open);
    const headFold=smooth(morph,.01,.43);
    set(skull,headFold,sway,75+bob,-1.8-boost*4,aim*.39-.073+.024*cos(t*2),-.11+.066*sin(t*.9),-.025,0,13,0,1.5);
    skull.scale.setScalar(1-.78*headFold); skull.visible=headFold<1;
    set(core,h,sway,55+bob,-boost*2,-boost*.14+aim*.12,-.09+step*.1,-step*.035,0,11,-20,HALF);
    set(hip,h,sway*.55,41+bob*.52,0,0,-step*.08,0,0,11,-35,HALF);
    set(glass,k,sway,56+bob,11,-HALF,0,0,0,21+rise*13,1);
    glass.scale.set(1+.19*k,1+.18*k,1+.14*k);
    for(let j=0;j<2;j++){
      const s=signs[j], r=s*step, q=run*Math.max(0,s*cos(t*11));
      set(pod[j],k,s*11+sway,55+bob,15,-.12-boost*.9,0,s*-.12,s*7,15,32.18,-HALF);
      plume[j].scale.y=(.17+boost*1.68+run*.32+rise*.38)*(.8+.2*cos(t*45+j));
      set(fin[j],p,s*23+sway,70+bob,14,.19,0,-s*.69,s*12,25+rise*18,40,0,0,-s*HALF);
      const armX=s*25+sway;
      set(shoulder[j],k,armX,55+bob,0,0,0,s*.04,s*(21+rise*11),12,-20,HALF);
      set(upper[j],k,armX+s*1,46+bob,-1+r*3,-.18+r*.45,0,s*.16,s*20,11,-3.18,HALF);
      const lift = s>0? .74+raised*.58+aim*.68:.34-.46*r;
      let ax=armX+s*2, ay=40+bob-7*cos(lift), az=-2-7*sin(lift)+r*3;
      set(arm[j],k,ax,ay,az,lift,0,s*.12,s*(17+rise*18),10,-35,HALF);
      let fx=ax+s,fy=ay-10*cos(lift),fz=az-10*sin(lift);
      set(fist[j],k,fx,fy,fz,lift,0,0,s*9,8,-36,HALF);
      if(s>0){
        set(gun,p,fx,fy,fz+shoot*3,-.385+raised*.385+aim+breath*.03,-.62+raised*.62,0,
            0,4.25+rise*13,-15+shoot*2,aim*.27);
      }
      set(thigh[j],h,s*9.5+sway*.5,32+bob*.35,-1-r*6-q*4,.14+r*.68+q*.6,-s*.09,s*.22,s*20,12.18,7,HALF,PI);
      set(shin[j],k,s*13.1,16.8+q*5.2,1-r*6+q*2,-.1-q*.65,-s*.19,s*.16,s*20,12,25,HALF,PI);
      const a=s*.19;
      set(boot[j],k,s*15,q*8,-r*8+.65,-q*.34,-a,0,s*19,1.72,28.5,0,s*PI);
      set(wheel[j*2],k,s*34+sway,54+bob,2.5,0,0,0,s*(28+rise*11),9.18,-20);
      set(wheel[j*2+1],k,s*21.5,16+q*5,2.4-r*6+q*2,-q*.65,-a,s*.12,s*28,9.18,25);
      // Inner wheel turns further. Slide the folding axle just outside the
      // fender as the tire swings into it (half track 28, wheelbase 45).
      const yaw=-Math.atan(slope/(1-s*28/45*slope));
      wheel[j*2].rotation.y+=yaw;
      wheel[j*2].position.x+=s*7.4*Math.abs(sin(yaw));
      const spin=wheelAngle*car;
      wheel[j*2].rotation.x-=spin;
      wheel[j*2+1].rotation.x-=spin;
    }
    // The chassis rises into the forward fuselage, its winglets unfold into
    // stub wings, the front wheels become intakes and the rear pair exhausts.
    const flight=smooth(heli,0,1);
    const fold=smooth(heli,.1,.94), stretch=smooth(heli,.21,1);

    for(const o of airborne) o.visible=flight>0;
    if(flight===0) return;
    const arc=sin(PI*heli);
    function into(o,x,y,z,rx=0,ry=0,rz=0){
      o.position.set(mix(o.position.x,x,flight),mix(o.position.y,y,flight),mix(o.position.z,z,flight));
      o.rotation.set(mix(o.rotation.x,rx,flight),mix(o.rotation.y,ry,flight),mix(o.rotation.z,rz,flight),'YXZ');
    }
    into(core,0,21,-22,HALF);
    into(hip,0,20,-34,HALF);
    into(glass,0,30+arc*8,-24,-.32);
    glass.scale.set(mix(glass.scale.x,1.28,flight),mix(glass.scale.y,1.33,flight),mix(glass.scale.z,1.18,flight));
    into(gun,0,6,-21+shoot*2,Math.max(-.2,aim*.74)-.04);
    for(let j=0;j<2;j++){
      const s=signs[j];
      into(shoulder[j],s*17,28,0,0,0,-s*.08);
      into(upper[j],s*10,22,-10,HALF);
      into(arm[j],s*(35+arc*8),17,1,HALF);
      into(fist[j],s*30,17,-1,HALF);
      into(thigh[j],s*7,26,15,HALF,PI);
      into(shin[j],s*9,22,9,HALF,PI);
      into(boot[j],s*9,14,8,0,s*PI);
      into(fin[j],s*(28+arc*8),27,-1,0,0,-s*1.68);
      into(pod[j],s*16,29,16,-HALF);
      into(wheel[j*2],s*17,30,-11,0,s*HALF);
      into(wheel[j*2+1],s*16,29,26,0,-s*HALF);
      pod[j].position.y+=arc*3;
      plume[j].scale.y+=flight*.4;
    }
    skid.position.set(0,13*(1-flight),0);
    skid.scale.setScalar(flight);
    flightTrim.scale.setScalar(flight);
    flightTrim.position.y=20*(1-flight);
    boom.position.set(0,20+5*flight,17);
    boom.scale.set(flight,flight,Math.max(.01,stretch));
    tailRotor.position.set(7*flight,20+16*flight,17+51*stretch);
    tailRotor.scale.setScalar(Math.max(.01,stretch));
    tailRotor.rotation.x=-rotorAngle*1.73;
    rotorHouse.position.set(0,32+8*arc,-4);
    rotorHouse.scale.setScalar(flight);
    rotor.position.set(0,32+8*arc+25*flight,-4);
    rotor.rotation.y=rotorAngle;
    rotor.scale.setScalar(flight);
    for(let j=0;j<4;j++){
      const bld=blades[j];
      const a=j*HALF;
      bld.position.set(10*cos(a),0,-10*sin(a));
      bld.rotation.set(0,a+(1-fold)*.8,(1-fold)*.21,'YXZ');
      bld.scale.x=.1+.9*stretch;
    }
  }
  pose();
  return {root,pose,muzzle,dispose(){
    for(const mesh of meshes) mesh.geometry.dispose();
    material.dispose();
    root.removeFromParent();
  }};
}
