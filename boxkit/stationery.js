import * as THREE from 'three';

// All six props rest on the XZ plane. Batch the little printed details into
// vertex colours, keeping reflective pieces separate from the matte card.
const PI = Math.PI, TAU = 2 * PI;
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const polar = (r, a, y) => [r * Math.sin(a), y, r * Math.cos(a)];
const ink = 0x482e31, white = 0xfff9e8, steel = 0xabc0ca, silver = 0xe6f2f3;
const mint = 0x4fd7bc, teal = 0x18988e, coral = 0xff7056, gold = 0xffbd32;

// Place a group of vertices in a local coordinate system, then fold that
// transform into its geometry. No per-frame callbacks or texture downloads.
function tools() {
  const matte = [], metal = [];
  let pose = new THREE.Matrix4();
  function at([x,y,z], [rx=0,ry=0,rz=0], f) {
    const prev = pose;
    const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz,'YXZ'));
    pose = prev.clone().multiply(m.setPosition(x,y,z));
    f();
    pose = prev;
  }
  function put(g, color, shiny = false) {
    g.applyMatrix4(pose);
    (shiny ? metal : matte).push({g, color: new THREE.Color(color)});
  }
  function finish(name) {
    const root = new THREE.Group();
    root.name = name;
    root.castShadow = root.receiveShadow = true;
    for (const batch of [matte,metal]) {
      if (!batch.length) continue;
      const p = [], n = [], c = [], idx = [];
      for (const {g, color} of batch) {
        const pos = g.getAttribute('position'), nor = g.getAttribute('normal');
        const start = p.length / 3;
        for (let i = 0; i < pos.count; i++) {
          p.push(pos.getX(i),pos.getY(i),pos.getZ(i));
          n.push(nor.getX(i),nor.getY(i),nor.getZ(i));
          c.push(color.r,color.g,color.b);
        }
        if (g.index) for (const i of g.index.array) idx.push(start+i);
        else for (let i=0; i<pos.count; i++) idx.push(start+i);
        g.dispose();
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
      geometry.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));
      geometry.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
      geometry.setIndex(idx);
      const isMetal = batch === metal;
      const material = new THREE.MeshStandardMaterial({
        vertexColors:true, roughness:isMetal ? .37 : .78, metalness:isMetal ? .31 : 0
      });
      const mesh = new THREE.Mesh(geometry,material);
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.name = name + (isMetal ? ' trim' : ' body');
      root.add(mesh);
    }
    return root;
  }
  function cyl(bottom,top,y0,y1,color,sides=24,shiny=false) {
    put(new THREE.CylinderGeometry(top,bottom,y1-y0,sides).translate(0,(y0+y1)/2,0),color,shiny);
  }
  function lathe(points,color,sides=36,shiny=false) {
    put(new THREE.LatheGeometry(points.map(([x,y])=>new THREE.Vector2(x,y)),sides),color,shiny);
  }
  function dot(x,y,z,w,h,d,color) {
    put(new THREE.SphereGeometry(1,14,8).scale(w,h,d).translate(x,y,z),color);
  }
  function ring(y,r,t,color,shiny=false) {
    put(new THREE.TorusGeometry(r,t,8,40).rotateX(-PI/2).translate(0,y,0),color,shiny);
  }
  function slab(shape,y,thickness,bevel,color,shiny=false) {
    const geom = new THREE.ExtrudeGeometry(shape,{
      steps:1,depth:thickness-2*bevel,bevelEnabled:bevel>0,
      bevelSize:bevel,bevelThickness:bevel,bevelSegments:2,curveSegments:12
    });
    put(geom.rotateX(-PI/2).translate(0,y+bevel,0),color,shiny);
  }
  function chip(points,y,h,b,col,shine=false) {
    slab(new THREE.Shape(points.map(([x,z])=>new THREE.Vector2(x,-z))),y,h,b,col,shine);
  }
  // Print a decal directly on the curved face of a cylinder.
  function print(r,a,y,points,color) {
    const g = new THREE.ShapeGeometry(new THREE.Shape(points.map(([x,b])=>new THREE.Vector2(x,b))));
    const p = g.getAttribute('position'), n = g.getAttribute('normal');
    for (let i=0;i<p.count;i++) {
      const theta = a+p.getX(i)/r;
      p.setXYZ(i,...polar(r,theta,y+p.getY(i)));
      n.setXYZ(i,Math.sin(theta),0,Math.cos(theta));
    }
    put(g,color);
  }
  function smile(r,y,s) {
    for (const i of [-1,1]) {
      at([0,0,0],[0,i*s*.178/r],()=>{
        dot(0,y,r,.039*s,.052*s,.019,ink);
        dot(-.011*s,y+.017*s,r+.016,.011*s,.013*s,.007,white);
      });
      at([0,0,0],[0,i*s*.27/r],()=>dot(0,y-.08*s,r,.059*s,.032*s,.011,0xfa8670));
    }
    const ps = Array.from({length:9},(_,i)=>{
      const k = i/4-1;
      return v3(...polar(r+.008,k*s*.064/r,y+s*(-.093+.041*k*k)));
    });
    put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ps),8,.013*s,6),ink);
  }
  return {at,put,cyl,lathe,dot,ring,slab,chip,print,smile,finish};
}

function star(r,points=5,ratio=.51,angle=0) {
  return Array.from({length:points*2},(_,i)=>{
    const a=PI*i/points+angle, d=i%2===0 ? r : r*ratio;
    return [Math.sin(a)*d,Math.cos(a)*d];
  });
}
function circle(r) {return star(r,7,1);}

function scissors({at,cyl,put,chip,slab,dot},only=0) {
  // Blades cross at the brass pivot. Two outlines make the cutting edge
  // bright from a high camera even when the environment has no reflections.
  for (const side of [-1,1]) {
    if(only&&side!==only)continue;
    const y = side<0 ? .026 : .086;
    const mirror = pts => pts.map(([x,z])=>[x*side,z]);
    chip(mirror([[-.37,-1.58],[-.301,-1.54],[.108,-.118],[.12,.073],
      [.207,.438],[.027,.491],[-.102,.046],[-.386,-1.36],[-.39,-1.538]]),y,.055,.012,steel,true);
    chip(mirror([[-.37,-1.58],[-.299,-1.54],[.099,-.115],[.035,-.157]]),
      y+.055,.006,0,silver,true);
    chip(mirror([[.01,.265],[.186,.212],[.388,.586],[.248,.671],[.064,.698]]),
      .035,.152,.031,teal);
    const handle = new THREE.Shape();
    handle.absellipse(side*.361,-1.054,.3,.492,0,TAU,false);
    const hole = new THREE.Path();
    hole.absellipse(side*.361,-1.07,.215,.386,0,TAU,true);
    handle.holes.push(hole);
    slab(handle,0,.207,.044,mint);
    chip(mirror([[.037,.295],[.151,.263],[.326,.604],[.184,.652]]),.17,.029,.012,mint);
    for (let i=0;i<3;i++) dot(side*(.12+i*.032),.202,.35+i*.076,.023,.009,.024,0xb8ffdf);
  }
  if(only===-1)return;
  cyl(.147,.147,.142,.169,0x708b95,28,true);
  cyl(.128,.114,.169,.21,gold,28,true);
  cyl(.091,.094,.21,.218,0xffdd78,28,true);
  at([0,.219,0],[0,.66],()=>put(new THREE.BoxGeometry(.115,.01,.022),0x8e6336));
}

function tape({at,lathe,ring,print}) {
  for (let layer=0;layer<2;layer++) {
    const base=layer ? coral : gold;
    const edge=layer ? 0xff987b : 0xffda70;
    at([layer*.022,layer*.371,-layer*.021],[0,layer*.34],()=>{
      lathe([[.411,.008],[.418,0],[.628,0],[.652,.007],[.66,.022],[.66,.347],
        [.653,.362],[.637,.37],[.421,.37],[.412,.363],[.411,.008]],base,64);
      lathe([[.371,.006],[.413,.005],[.418,.364],[.411,.373],[.376,.373],[.37,.365],[.371,.006]],0xe7be89,48);
      ring(.37,.416,.008,white);
      for (const r of [.47,.535,.598,.639]) ring(.367,r,.005,edge);
      for(let i=0;i<16;i++) {
        const a=TAU*i/16, big=i%2===0;
        const points = big ? (layer ? star(.09,5,.53,a*.5) : circle(.052)) : circle(.024);
        print(.666,a,big ? .184 : .151+.057*Math.sin(i*2),points,white);
      }
      for (let i=0;i<24;i++)
        print(.664,TAU*i/24,.308,[[-.036,-.009],[.036,-.009],[.036,.009],[-.036,.009]],edge);
    });
  }
}

function pencil({at,cyl,put},paint) {
  // The raw wood frustum and coloured lead meet at a common radius.
  at([0,0,0],[0,PI/6],()=>{
    cyl(.096,.096,-1.16,.916,paint,6);
    cyl(.097,.097,-1.127,-1.081,white,6);
    cyl(.097,.097,-1.054,-1.037,gold,6);
    cyl(.091,.096,-1.243,-1.16,paint,6);
    cyl(.096,.032,.916,1.199,0xf9ce91,6);
    cyl(.032,.005,1.199,1.319,paint,6);
  });
  for(const [y,h] of [[-.76,.346],[-.522,.048],[-.44,.038]])
    put(new THREE.BoxGeometry(.027,h,.004).translate(0,y,.084),white);
}

function pencils(t) {
  [0xf86664,0xffbb25,0x43bfb4].forEach((paint,i)=>{
    t.at([(i-1)*.245,.084,i===1 ? -.047 : .046],[-PI/2,(i-1)*.031],()=>pencil(t,paint));
  });
}

function glue({at,cyl,lathe,ring,smile,print}) {
  lathe([[0,.002],[.314,0],[.365,.01],[.397,.049],[.405,.12],[.405,.96],
    [.395,1.035],[.357,1.082],[.24,1.144],[.214,1.174],[.214,1.27],[0,1.27]],white,44);
  cyl(.409,.409,.202,.879,0x75dcd6,44);
  ring(.206,.406,.011,teal);
  ring(.872,.406,.012,teal);
  for (let i=0;i<12;i++) print(.414,i*TAU/12,.768,circle(.026),white);
  smile(.411,.575,.9);
  print(.42,0,.335,star(.07,5,.5,-.14),white);
  cyl(.25,.25,1.16,1.24,0xeb6b37);
  cyl(.271,.271,1.216,1.379,0xff9445);
  for (let i=0;i<20;i++) {
    const a=TAU*i/20;
    at(polar(.271,a,1.299),[],()=>cyl(.013,.013,-.069,.069,0xffb657,6));
  }
  lathe([[0,1.373],[.254,1.375],[.218,1.409],[.163,1.429],[.091,1.774],
    [.086,1.854],[.066,1.887],[0,1.891]],0xff8531);
  ring(1.793,.087,.012,0xffaa52);
}

function cup(t) {
  const {at,cyl,lathe,ring,smile,print,put}=t;
  lathe([[0,0],[.515,0],[.573,.012],[.608,.058],[.619,.152],[.655,1.447],
    [.661,1.505],[.644,1.557],[.606,1.561],[.58,1.527],[.582,1.465],
    [.54,.306],[.507,.28],[0,.28]],0xffda73,40);
  ring(1.513,.628,.048,0xffe6a1);
  ring(.15,.612,.024,0xf2a145);
  cyl(.567,.579,1.077,1.119,0x9a5933);
  smile(.644,.824,1.37);
  for (let i=0;i<20;i++) print(.66,TAU*i/20,1.311,circle(.036),white);
  for (let i=0;i<11;i++) print(.636,TAU*i/11,.37,star(.079,4,.43),white);
  function marker(body,tip,h) {
    cyl(.115,.115,-.35,h-.41,body,18);
    cyl(.123,.123,h-.56,h-.49,tip,18);
    cyl(.134,.134,h-.46,h-.083,tip,18);
    cyl(.134,.112,h-.083,h-.028,tip,18);
    cyl(.094,.096,h-.025,h-.015,body,16);
    put(new THREE.BoxGeometry(.067,.428,.038).translate(0,h-.315,.137),tip);
  }
  function brush(color,wood,height,width) {
    const neck=height-.78;
    cyl(.066,.092,-.39,neck,wood,16);
    cyl(.097,.119,neck,neck+.32,steel,18,true);
    ring(neck+.034,.095,.012,silver,true);
    ring(neck+.279,.113,.012,silver,true);
    const b=neck+.306;
    lathe([[.096,b],[width,b+.124],[width*.91,b+.23],[width*.46,b+.39],[0,height]],color,16);
  }
  at([-.313,1.449,-.214],[-.046,.05,.24],()=>brush(0x925339,teal,2.18,.136));
  at([.279,1.449,-.259],[-.064,.02,-.271],()=>brush(0xcc8742,0xe35a52,1.95,.16));
  at([.037,1.448,-.392],[-.114,0,-.061],()=>{
    put(new THREE.CylinderGeometry(.097,.097,1.96,6).translate(0,.589,0),0xa383dc);
    cyl(.097,.037,1.569,1.842,0xf5cb94,6);
    cyl(.037,.006,1.842,1.963,0xa383dc,6);
  });
  at([-.313,1.449,.132],[.073,.12,.272],()=>marker(white,0x47cabe,1.415));
  at([.306,1.449,.183],[.141,.2,-.309],()=>marker(white,0x559ce6,1.614));
  at([.044,1.449,.026],[.108,-.164,.094],()=>marker(0xffcec0,coral,1.786));
  at([-.038,1.449,.36],[.203,.13,-.043],()=>marker(white,gold,1.209));
}

function scraps({at,chip,slab}) {
  chip([[-.636,-.28],[-.539,-.433],[.574,-.299],[.512,.38],[-.602,.21]],0,.032,.005,0xc99158);
  chip([[-.592,-.139],[.261,-.509],[.55,-.194],[.312,.02],[.587,.219],[-.236,.462]],
    .032,.019,.004,0xffc04b);
  chip([[-.39,-.178],[.514,-.337],[.623,-.006],[.442,.032],[.493,.27],[-.3,.404]],
    .051,.024,.006,0x59cfc0);
  at([-.102,0,.002],[0,-.215],()=>{
    const heart = new THREE.Shape();
    heart.moveTo(0,.156);
    heart.bezierCurveTo(-.204,.459,-.647,.134,0,-.34);
    heart.bezierCurveTo(.647,.134,.204,.459,0,.156);
    slab(heart,.08,.026,.009,coral);
  });
  at([.396,0,-.066],[0,.3],()=>chip(star(.14),.083,.021,.003,white));
}

const factories = {scissors,tape,pencils,glue,cup,scraps};
export function drawingTool(color) {
  const t=tools();
  if (color) {
    t.at([0,1.319,0],[0,0,PI],()=>pencil(t,color));
  } else {
    t.at([0,.415,0],[PI/2],()=>{
      t.chip([[-.19,-.14],[.19,-.14],[.19,.415],[-.19,.415]],-.097,.194,.034,0xff9d96);
      t.chip([[-.208,-.02],[.208,-.02],[.208,.316],[-.208,.316]],-.112,.224,.021,mint);
      t.chip(star(.079),.116,.01,.001,white);
    });
  }
  return t.finish(color?'pencil':'eraser');
}
export function blade(side) {
  const t=tools();scissors(t,side);return t.finish('blade')
}
export function makeProp(name) {
  const t=tools();
  if (!Object.hasOwn(factories,name)) throw new RangeError('Unknown prop: '+name);
  factories[name](t);
  return t.finish(name);
}
