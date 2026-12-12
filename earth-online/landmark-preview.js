import * as T from 'three';

const material=(color,metalness=.14)=>new T.MeshStandardMaterial({color,metalness,roughness:.56});
const stone=material('#d2bca3'),pale=material('#e5d9bf'),blue=material('#5a91a4',.44),iron=material('#74665f',.28),
  orange=material('#c96349'),pink=material('#b66f83',.28),dark=material('#283f49');
const box=(w,h,d)=>new T.BoxGeometry(w,h,d);
const cylinder=(r1,r2,h,segments=24)=>new T.CylinderGeometry(r1,r2,h,segments);
const sphere=(r)=>new T.SphereGeometry(r,32,20);
function place(group,geom,mat,x,y,z){
  const mesh=new T.Mesh(geom,mat);
  mesh.position.set(x,y,z);group.add(mesh);return mesh;
}
function rod(group,a,b,r,mat){
  const p=new T.Vector3(...a),q=new T.Vector3(...b);
  const line=place(group,cylinder(r,r,p.distanceTo(q),8),mat,0,0,0);
  line.position.copy(p).lerp(q,.5);
  line.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),q.sub(p).normalize());
}
function tower(mat){
  const group=new T.Group();
  const levels=[[-.62,.08],[-.44,.58],[-.26,1.02],[-.13,1.44],[-.072,1.81],[-.045,2.1]];
  function corner(value,n){return [value*(n<2?1:-1),value*(n%2?1:-1)];}
  for(let i=1;i<levels.length;i++){
    const [bottom,y0]=levels[i-1],[top,y1]=levels[i];
    for(let n=0;n<4;n++){
      const [x,z]=corner(bottom,n),[nx,nz]=corner(top,n);
      rod(group,[x,y0,z],[nx,y1,nz],i===1?.041:.023,mat);
      if(i!==1){
        const [dx,dz]=corner(top,n^1);
        rod(group,[x,y0,z],[dx,y1,dz],.011,mat);
      }
    }
    place(group,box(Math.abs(top)*2+.10,.034,Math.abs(top)*2+.10),i%2?pale:mat,0,y1,0);
  }
  place(group,cylinder(.012,.025,.33,12),mat,0,2.27,0);
  return group;
}
function pearl(){
  const g=new T.Group();
  for(let i=0;i<3;i++){
    const a=i*Math.PI*2/3;
    rod(g,[Math.cos(a)*.53,.12,Math.sin(a)*.53],[Math.cos(a)*.082,1.04,Math.sin(a)*.082],.052,stone);
    rod(g,[Math.cos(a)*.10,.02,Math.sin(a)*.10],[Math.cos(a)*.10,1.94,Math.sin(a)*.10],.034,pale);
  }
  place(g,cylinder(.090,.12,1.78),stone,0,1,0);
  for(const [y,r] of [[.56,.29],[1.47,.225],[2.02,.092]]){
    const s=place(g,sphere(r),pink,0,y,0);s.scale.y=.89;
    place(g,cylinder(r*.99,r*.99,.032),blue,0,y,0);
  }
  place(g,cylinder(.010,.04,.47,12),iron,0,2.29,0);
  return g;
}
function shanghaiTower(){
  const g=new T.Group(),vertices=[],indices=[];
  const sides=36,levels=48;
  for(let i=0;i<=levels;i++){
    const p=i/levels,y=p*2.43;
    for(let j=0;j<sides;j++){
      const base=j/sides*Math.PI*2,angle=base+p*2.03;
      const radius=(.49-p*.20)*(1+.13*Math.cos(base*3));
      vertices.push(Math.cos(angle)*radius,y,Math.sin(angle)*radius);
      if(i<levels){
        const a=i*sides+j,b=i*sides+(j+1)%sides;
        indices.push(a,b,a+sides,b,b+sides,a+sides);
      }
    }
    if(i%4===0){
      const ring=place(g,new T.TorusGeometry(.474-p*.19,.008,5,54),pale,0,y,0);ring.rotation.x=Math.PI/2;
    }
  }
  const facade=new T.BufferGeometry();
  facade.setAttribute('position',new T.Float32BufferAttribute(vertices,3));facade.setIndex(indices);facade.computeVertexNormals();
  const glass=blue.clone();glass.side=T.DoubleSide;
  place(g,facade,glass,0,0,0);
  place(g,cylinder(.25,.25,.05),blue,0,2.43,0);
  return g;
}
function pyramid(){
  const g=new T.Group();
  for(const [x,z,r,h] of [[-.42,-.13,.78,.84],[.51,-.01,.58,.65],[.45,.72,.42,.46]]){
    const pyramid=place(g,new T.ConeGeometry(r,h,4),stone,x,h/2,z);pyramid.rotation.y=Math.PI/4;
    const cap=place(g,new T.ConeGeometry(r*.19,h*.19,4),pale,x,h*.909,z);cap.rotation.y=Math.PI/4;
  }
  return g;
}
function taj(){
  const g=new T.Group();
  place(g,box(2.4,.16,2.4),stone,0,.08,0);
  place(g,box(1.23,.69,1.23),pale,0,.49,0);
  const dome=place(g,sphere(.42),pale,0,.99,0);dome.scale.y=1.18;
  place(g,cylinder(.007,.027,.21),iron,0,1.53,0);
  for(const x of [-.92,.92])for(const z of [-.92,.92]){
    place(g,cylinder(.045,.069,1.10),pale,x,.71,z);
    place(g,sphere(.085),pale,x,1.29,z);
  }
  place(g,box(.32,.38,.026),dark,0,.42,.628);
  place(g,sphere(.16),dark,0,.62,.635).scale.z=.05;
  return g;
}
function palace(){
  const g=new T.Group();
  for(const [y,w,h,depth] of [[.08,2.72,.16,1.47],[.42,2.26,.57,1.12]]){
    place(g,box(w,h,depth),y<.1?stone:orange,0,y,0);
  }
  const roof=place(g,cylinder(.38,1.66,.42,4),material('#b8853e'),0,.91,0);
  roof.rotation.y=Math.PI/4;roof.scale.z=.72;
  for(let i=0;i<7;i++)place(g,cylinder(.04,.045,.61,12),pale,(i-3)*.32,.423,.548);
  return g;
}
export const models = new Map([
  ['oriental',pearl],['shanghai-tower',shanghaiTower],['eiffel',()=>tower(iron)],
  ['tokyo-tower',()=>tower(orange)],['giza',pyramid],['taj',taj],['forbidden',palace],
]);
export function mountLandmark(container,id){
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));container.append(renderer.domElement);
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(36,1,.01,100);
  const model=models.get(id)();
  scene.add(model,new T.HemisphereLight(0xc2e8ff,0x6b5545,2.6));
  const light=new T.DirectionalLight(0xffdfc1,2.9);light.position.set(2,5,4);scene.add(light);
  place(scene,cylinder(1.65,1.73,.105,72),dark,0,-.061,0);
  const ring=place(scene,new T.TorusGeometry(1.55,.009,5,100),blue,0,0,0);ring.rotation.x=Math.PI/2;
  let yaw=.61,tilt=.42,drag=null,frame=0,last=performance.now();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas=renderer.domElement;
  canvas.ariaLabel='地标简化 3D 模型，拖动旋转';
  canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];});
  canvas.addEventListener('pointermove',e=>{if(drag){yaw+=(drag[0]-e.clientX)*.012;tilt=T.MathUtils.clamp(tilt+(e.clientY-drag[1])*.009,.10,1.1);drag=[e.clientX,e.clientY];}});
  canvas.addEventListener('pointerup',()=>{drag=null;});
  canvas.addEventListener('pointercancel',()=>{drag=null;});
  const size=()=>{const w=container.clientWidth,h=container.clientHeight;if(w&&h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}};
  const observer=new ResizeObserver(size);observer.observe(container);size();
  function draw(now){
    frame=requestAnimationFrame(draw);
    if(!drag&&!reduced)yaw+=Math.min(.04,(now-last)/1000)*.28;
    last=now;
    camera.position.set(Math.cos(yaw)*5.1,1.02+Math.sin(tilt)*4.5,Math.sin(yaw)*5.1);
    camera.lookAt(0,.95,0);renderer.render(scene,camera);
  }
  frame=requestAnimationFrame(draw);
  return ()=>{
    cancelAnimationFrame(frame);observer.disconnect();renderer.dispose();
    scene.traverse(o=>o.geometry?.dispose());renderer.forceContextLoss();canvas.remove();
  };
}
