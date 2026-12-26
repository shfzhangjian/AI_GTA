import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const decorNames = ['小花地毯','星月地毯','双人沙发','圆茶几','落地灯','大叶盆栽','小熊坐垫','向日葵','小收音机','礼物堆','小城堡','摇摇木马'];
const themes = [
  { main:0xf98a64, light:0xffad83, dark:0xc44f35, accent:0x4fbbaa, trim:0xf7be43 },
  { main:0x958ace, light:0xb6acf2, dark:0x53478d, accent:0x699cd8, trim:0xffc267 },
  { main:0x56b99d, light:0x8edcbb, dark:0x227468, accent:0xf5846f, trim:0xfaca63 }
];
const pi=Math.PI, tau=2*pi, V=(...p)=>new THREE.Vector3(...p);
const cream=0xffedc9, milk=0xfff5df, brown=0x79412c, oak=0xbc6e3e, caramel=0xd88b4c;
const straw=0xe9af70, ink=0x452b28, coral=0xf06254, lemon=0xffc333, brass=0xeaa240;
const leaf=0x429b60, moss=0xa4ce56, teal=0x3ca49b;
const circle=(n,fn)=>Array.from({length:n},(_,i)=>fn(i*tau/n,i));
const star=(r,n=5,k=.47)=>circle(n*2,(a,i)=>[Math.sin(a)*r*(i%2?k:1),Math.cos(a)*r*(i%2?k:1)]);

// Bake the hierarchy once per object. All opaque material colours are linear
// vertex attributes, so any number of painted details share one draw call.
function kit() {
  const layers={};
  let frame=new THREE.Matrix4();
  function at(x,y,z,rx,ry,rz,draw) {
    const last=frame;
    frame=last.clone().multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z));
    draw();frame=last;
  }
  function add(g,colour,kind='matte') {
    const a=layers[kind]??={p:[],n:[],c:[],idx:[]};
    g.applyMatrix4(frame);
    const p=g.attributes.position,n=g.attributes.normal,col=new THREE.Color(colour);
    const off=a.p.length/3;
    for(let i=0;i<p.count;i++) {
      a.p.push(p.getX(i),p.getY(i),p.getZ(i));
      a.n.push(n.getX(i),n.getY(i),n.getZ(i));
      a.c.push(col.r,col.g,col.b);
    }
    if(g.index)for(const j of g.index.array)a.idx.push(off+j);
    else for(let i=0;i<p.count;i++)a.idx.push(off+i);
    g.dispose();
  }
  function done(name) {
    const out=new THREE.Group();
    out.name=name;out.castShadow=out.receiveShadow=true;
    for(const [kind,{p,n,c,idx}] of Object.entries(layers)) {
      const geo=new THREE.BufferGeometry();
      for(const [key,values] of [['position',p],['normal',n],['color',c]])
        geo.setAttribute(key,new THREE.Float32BufferAttribute(values,3));
      geo.setIndex(idx);
      geo.computeBoundingBox();geo.computeBoundingSphere();
      const m=new THREE.MeshStandardMaterial({
        vertexColors:true,roughness:kind==='metal'?.35:kind==='glaze'?.3:.84,
        metalness:kind==='metal'?.44:0,emissive:kind==='glow'?0xffa12c:0,
        emissiveIntensity:kind==='glow'?.46:0
      });
      const mesh=new THREE.Mesh(geo,m);
      mesh.name=name+'_'+kind;
      mesh.castShadow=mesh.receiveShadow=true;
      out.add(mesh);
    }
    return out;
  }
  function box(x,y,z,w,h,d,c,b=0,k) {
    const g=b>0?new RoundedBoxGeometry(w,h,d,b>.08?3:1,b):new THREE.BoxGeometry(w,h,d);
    add(g.translate(x,y,z),c,k);
  }
  function ball(x,y,z,w,h,d,c,k,segments=12) {
    add(new THREE.SphereGeometry(1,segments,Math.max(6,segments/2)).scale(w,h,d).translate(x,y,z),c,k);
  }
  function cyl(x,y,z,base,top,h,c,k,n=24) {
    add(new THREE.CylinderGeometry(top,base,h,n).translate(x,y,z),c,k);
  }
  function rod(p,q,r,c,k,r2=r,n=10) {
    const a=V(...p),b=V(...q),axis=b.clone().sub(a),m=a.add(b).multiplyScalar(.5);
    const g=new THREE.CylinderGeometry(r2,r,axis.length(),n);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),axis.normalize()));
    g.translate(m.x,m.y,m.z);
    if (p[1]===0 && q[1]>r) {
      // A sloped leg still has a flat saw cut against the floor.
      const pos=g.attributes.position;
      for (let j=0;j<pos.count;j++) if (pos.getY(j)<q[1]*.5) pos.setY(j,0);
      g.computeVertexNormals();
    }
    add(g,c,k);
  }
  function lathe(pairs,c,k,steps=32) {
    add(new THREE.LatheGeometry(pairs.map(p=>new THREE.Vector2(...p)),steps),c,k);
  }
  function curve(points,r,c,k,steps=12,closed=false) {
    const path=new THREE.CatmullRomCurve3(points.map(p=>V(...p)),closed);
    add(new THREE.TubeGeometry(path,steps,r,5,closed),c,k);
  }
  function ring(x,y,z,r,t,c,k,front=false) {
    const g=new THREE.TorusGeometry(r,t,6,32);
    if(!front)g.rotateX(pi/2);
    add(g.translate(x,y,z),c,k);
  }
  function plate(points,z,d,c,b=0,k) {
    const s=new THREE.Shape(points.map(v=>new THREE.Vector2(...v)));
    add(new THREE.ExtrudeGeometry(s,{
      depth:d-2*b,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:5
    }).translate(0,0,z-d*.5+b),c,k);
  }
  return {at,add,box,ball,cyl,rod,lathe,curve,ring,plate,done};
}

function rug(t,p,night) {
  const {at,box,plate}=t;
  const w=night?1.8:1.85,d=night?1.15:1.175;
  const edge=night?0x3a406c:0xcf793c, field=night?0x5d639f:0xffce70;
  const patch=(x,y,z,shape,c,turn=0)=>at(x,y,z,-pi/2,turn,0,()=>plate(shape,0,.004,c));
  const ribbon=(r,c,base,thick)=>at(0,base,0,-pi/2,0,0,()=>{
    const pts=circle(84,a=>{
      const s=night?1:.969+.031*Math.cos(14*a);
      return [w*r*s*Math.cos(a),d*r*s*Math.sin(a)];
    });
    plate(pts,thick/2,thick,c);
  });
  ribbon(1,edge,0,.022);ribbon(.981,night?p.trim:cream,.022,.004);ribbon(.947,field,.026,.004);
  for(let i=0;i<52;i++){
    const a=tau*i/52;
    at(w*.864*Math.cos(a),.031,-d*.862*Math.sin(a),0,Math.atan2(d*Math.cos(a),-w*Math.sin(a)),0,
      ()=>box(0,0,0,.088,.003,.017,night?0xaab5ec:0xee9845));
  }
  if(night){
    const moon=[];
    for(let j=0;j<=30;j++){let a=pi*(.36+1.34*j/30);moon.push([Math.cos(a)*.68,Math.sin(a)*.68])}
    for(let j=0;j<=20;j++){let a=pi*(1.57-.98*j/20);moon.push([.305+.60*Math.cos(a),.049+.58*Math.sin(a)])}
    patch(-.28,.033,0,moon,0xffdc86,.2);
    for(const [x,z,s] of [[.53,-.19,.36],[1,.29,.19],[.19,.46,.13],[-1.23,-.176,.16],[-1.13,.39,.106],[1.12,-.34,.064],[-.82,-.64,.065],[.22,-.61,.059],[.67,.56,.062],[-.71,.649,.064]]){
      patch(x,.034,z,star(s,s<.14?4:5),s>.3?cream:0xffcf63,x*.32);
    }
  }else{
    for(const [x,z,r,c] of [[0,0,.74,milk],[-1.08,.12,.32,p.main],[1.09,-.12,.32,p.accent]]){
      const pts=circle(80,a=>{
        const b=r*(.79+.21*Math.cos(8*a));
        return [b*Math.cos(a),b*Math.sin(a)];
      });
      patch(x,.032,z,pts,c,x*.32);
      patch(x,.036,z,circle(20,a=>[r*.295*Math.cos(a),r*.295*Math.sin(a)]),x?cream:coral);
    }
    for(const sign of [-1,1])for(let j=0;j<2;j++){
      patch(sign*(.69+.19*j),.032,sign*(.589-.16*j),circle(12,a=>[.145*Math.cos(a),.069*Math.sin(a)]),p.dark,.4+j*.28)
    }
  }
}

function sofa({at,rod,box,ball,curve},p){
  for(const k of [-1,1])for(const j of [-1,1])
    rod([1.085*k,0,.44*j],[1.015*k,.25,.382*j],.077,brown,undefined,.096);
  box(0,.289,0,2.53,.286,1.26,p.dark,.117);
  box(0,.353,.012,2.58,.199,1.305,p.main,.078);
  at(0,.917,-.501,-.115,0,0,()=>box(0,0,0,2.48,1.229,.359,p.main,.174));
  for(const k of [-1,1]){
    at(k*.526,1.024,-.318,-.132,0,0,()=>{
      box(0,0,0,1.043,.991,.366,p.light,.179);
      for(const q of [-.207,.207]){
        ball(q,.067,.173,.061,.06,.021,p.main);
        ball(q,.071,.185,.03,.03,.016,p.dark);
      }
    });
    box(k*.514,.521,.209,1.012,.25,.976,p.light,.111);
    curve([[k*.978,.531,.654],[k*.925,.531,.697],[k*.124,.531,.697],[k*.035,.531,.65]],.012,cream);
    box(k*1.142,.617,.089,.359,.737,1.228,p.main,.166);
    at(k*.687,.929,.155,-.177,.18*-k,-k*.236,()=>{
      box(0,0,0,.599,.561,.259,k<0?cream:p.accent,.127);
      if(k<0){
        for(let i=0;i<6;i++){
          at(0,0,.135,0,0,tau*i/6,()=>ball(0,.109,0,.054,.09,.016,p.main));
        }
        ball(0,0,.145,.071,.071,.021,lemon);
      }else{
        for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++)
          ball(i*.091,j*.122+(i%2?.036:-.02),.126,.019,.019,.009,cream,undefined,8);
      }
    });
  }
}

function coffee({at,rod,lathe,ring,box},p) {
  for(const a of [0,tau/3,-tau/3])at(0,0,0,0,a,0,()=>{
    rod([0,0,.545],[0,.583,.394],.065,brown,undefined,.092);
    rod([0,0,.544],[0,.128,.512],.068,p.main,undefined,.075);
  });
  lathe([[0,.534],[.667,.534],[.731,.548],[.75,.588],[.749,.631],[.723,.668],[.665,.68],[0,.68]],straw);
  ring(0,.572,0,.735,.011,oak);
  ring(0,.675,0,.664,.012,cream);
  for(let i=0;i<8;i++)at(0,0,0,0,tau*i/8,0,()=>box(0,.681,.612,.084,.004,.019,oak));
}

function lamp({at,cyl,lathe,rod,ring,ball},p){
  lathe([[0,0],[.343,0],[.378,.034],[.371,.092],[.318,.132],[0,.134]],p.dark);
  cyl(0,.166,0,.175,.107,.088,brass,'metal');
  rod([0,.154,0],[0,2.146,0],.046,brown,'metal',.038);
  for(const y of [.234,1.69])cyl(0,y,0,.074,.074,.068,brass,'metal');
  ball(0,1.992,0,.185,.224,.185,0xffecae,'glow');
  lathe([[.517,1.911],[.319,2.455],[.292,2.47],[.284,2.433],[.493,1.911],[.517,1.911]],0xffd870,'glow',20);
  for(const y of [1.911,2.456])ring(0,y,0,y<2?.514:.304,.025,p.main);
  for(let i=0;i<20;i++)at(0,0,0,0,tau*i/20,0,()=>{
    rod([0,1.923,.514],[0,2.439,.321],.011,cream,undefined,.008,6);
    if(!(i%2))ball(0,1.866,.512,.046,.055,.046,p.trim);
  });
  rod([.224,2.143,.189],[.224,1.573,.189],.009,brown);
  ball(.224,1.551,.189,.044,.067,.044,brass,'metal');
}

function plant({lathe,ring,cyl,at,curve,ball,add},p) {
  lathe([[0,0],[.281,0],[.311,.055],[.385,.496],[.406,.533],[.398,.615],[.354,.622],[.34,.536],[0,.531]],p.main,'glaze');
  ring(0,.544,0,.392,.012,cream);
  cyl(0,.576,0,.351,.351,.015,brown);
  for(let j=0;j<15;j++)at(0,0,0,0,tau*j/15,0,()=>ball(0,.267,.345,.028,.059,.014,cream,undefined,8));
  for(let i=0;i<11;i++){
    const phase=i*2.39996;
    const reach=.24+.016*i,rise=1.097-.073*i,bend=.12+.018*i;
    at(0,.58,0,0,phase,0,()=>{
      const point=(u,side)=>{
        const w=(.182-.006*i)*Math.sin(Math.PI*u)**.73;
        return [w*side,u*rise+Math.sin(Math.PI*u)*bend-.034*Math.abs(side)*Math.sin(pi*u),reach*u*u+.093*u];
      };
      const g=new THREE.PlaneGeometry(1,1,2,8);
      for(let j=0;j<9;j++)for(let k=0;k<3;k++)g.attributes.position.setXYZ(j*3+k,...point(j/8,k-1));
      const ix=Array.from(g.index.array);
      const normals=g.attributes.normal;
      for(let j=0;j<9;j++)for(let k=0;k<3;k++){
        const z=rise+pi*bend*Math.cos(j*pi/8);
        const normal=V((k-1)*.32,2*reach*j/8+.093,-z).normalize();
        normals.setXYZ(j*3+k,normal.x,normal.y,normal.z);
      }
      // Front and back of folded leaves both face out.
      const back=g.clone();back.setIndex([...ix].reverse());
      for(let j=0;j<normals.count;j++)back.attributes.normal.setXYZ(j,-normals.getX(j),-normals.getY(j),-normals.getZ(j));
      add(g,[leaf,0x59b46b,0x28845d,moss][i%4]);
      add(back,[0x347d55,0x79b85c,0x349878][i%3]);
      curve(Array.from({length:7},(_,j)=>point(.145*j,0)),.009,0xc1df72);
    });
  }
}

function bear({at,ball,curve},p){
  ball(0,.26,.038,.416,.25,.294,caramel,undefined,20);
  for(const k of [-1,1]){
    ball(k*.318,.831,-.032,.18,.18,.131,caramel);
    ball(k*.318,.842,.048,.109,.11,.067,0xe98967);
    ball(k*.272,.13,.231,.175,.13,.145,caramel);
    ball(k*.272,.128,.353,.103,.081,.047,cream,undefined,16);
  }
  ball(0,.582,0,.468,.376,.301,caramel,undefined,24);
  ball(0,.516,.263,.194,.132,.064,cream);
  ball(0,.568,.327,.061,.042,.029,ink,'glaze');
  for(const k of [-1,1]){
    ball(k*.188,.639,.279,.038,.051,.029,ink,'glaze');
    ball(k*.181,.658,.306,.012,.013,.007,milk,undefined,8);
    ball(k*.272,.537,.239,.055,.028,.013,0xf0836a);
    curve([[0,.558,.33],[.053*k,.502,.326],[.099*k,.527,.317]],.009,ink);
    at(k*.096,.307,.326,0,0,k*.18,()=>ball(0,0,0,.096,.078,.036,p.main));
  }
  ball(0,.312,.367,.063,.066,.035,p.dark);
}

function flowers({at,lathe,ring,rod,ball},p) {
  lathe([[0,0],[.135,0],[.192,.056],[.219,.171],[.205,.239],[.128,.358],[.123,.444],[.154,.482],[.143,.511],[.108,.509],[.098,.392],[0,.362]],p.accent,'glaze');
  ring(0,.473,0,.147,.018,cream);
  ring(0,.156,0,.214,.017,cream);
  for(const [x,y,z,r,a] of [[-.201,.739,-.07,.176,-.43],[.205,.765,-.056,.168,.32],[.004,.914,.013,.19,.02]]){
    rod([0,.386,0],[x,y,z],.016,leaf);
    at(x,y,z,-.26,a,0,()=>{
      for(let j=0;j<11;j++)at(0,0,0,0,0,tau*j/11,()=>ball(0,r*.693,0,.034,r*.345,.024,j%2?lemon:0xffad28,undefined,8));
      ball(0,0,.026,r*.485,r*.485,.037,brown);
      for(let j=0;j<6;j++)ball(.051*Math.sin(j*pi/3),.051*Math.cos(j*pi/3),.056,.009,.009,.006,caramel,undefined,6);
    });
  }
  for(const k of [-1,1])at(.172*k,.563,.068,0,0,.422*k,()=>ball(0,0,0,.158,.047,.055,k<0?moss:leaf));
}

function radio({at,box,rod,ball,ring,curve},p){
  for(const k of [-1,1])box(.434*k,.061,0,.2,.122,.311,brown,.034);
  box(0,.481,0,1.3,.801,.551,p.main,.106);
  box(0,.487,.267,1.198,.699,.058,cream,.086);
  box(0,.487,.289,1.131,.642,.037,p.light,.051);
  for(const k of [-1,1])box(k*.637,.463,.002,.041,.128,.214,brass,.019,'metal');
  rod([-.242,.486,.301],[-.242,.486,.33],.272,ink);
  ring(-.242,.486,.343,.274,.021,cream,undefined,true);
  for(let j=-5;j<=5;j++){
    const y=.487+j*.042,half=Math.sqrt(.244**2-(j*.042)**2);
    box(-.242,y,.34,2*half,.021,.023,caramel,.008);
  }
  box(.292,.638,.314,.427,.176,.051,ink,.031);
  box(.292,.637,.343,.364,.105,.016,0xfbe097,.008,'glow');
  for(let j=-4;j<=4;j++)box(.292+j*.035,.655,.357,.01,j%2?.033:.049,.016,brown);
  box(.336,.64,.365,.016,.102,.01,coral);
  for(const k of [-1,1]){
    const x=.296+k*.115;
    rod([x,.384,.3],[x,.384,.391],.091,p.dark);
    rod([x,.384,.389],[x,.384,.433],.077,cream);
    at(x,.384,.432,0,0,.84*k,()=>box(0,.033,0,.015,.062,.014,p.dark));
  }
  curve([[-.407,.82,0],[-.407,1.054,0],[-.318,1.11,0],[.318,1.11,0],[.407,1.054,0],[.407,.82,0]],.039,brown,undefined,24);
  rod([.471,.827,-.12],[.623,1.292,-.12],.019,brass,'metal',.013);
  ball(.623,1.292,-.12,.034,.034,.034,p.trim);
}

function gifts({at,box,curve,ball},p){
  function gift(x,y,z,w,h,d,a,c,tie){
    at(x,y+.0055,z,0,a,0,()=>{
      box(0,h*.43,0,w*.95,h*.86,d*.95,c,.024);
      box(0,h*.912,0,w,h*.176,d,c,.016);
      box(0,h/2,0,w*.132,h+.009,d+.012,tie,.006);
      box(0,h/2,0,w+.012,h+.011,d*.145,tie,.006);
      for(const k of [-1,1]){
        curve([[0,h+.02,0],[w*k*.196,h+w*.21,.022],[w*k*.254,h+.067,.012],[w*k*.194,h+.027,.034],[0,h+.023,0]],.018,tie);
        if(w>.62){
          for(let j=0;j<2;j++)for(let n=0;n<3;n++)
            ball(k*w*(.168+j*.185),h*(.144+n*.223),d*.476,.016,.016,.007,cream,undefined,6);
        }
      }
      ball(0,h+.046,0,.057,.051,.044,tie);
    });
  }
  gift(-.231,0,-.074,.793,.583,.723,-.067,p.main,cream);
  gift(-.253,.593,-.139,.451,.456,.43,.192,p.trim,coral);
  gift(.383,0,.179,.539,.412,.568,-.179,p.accent,p.trim);
}

function castle({at,box,plate,cyl,rod,ball},p){
  box(0,.056,0,1.647,.112,1.097,p.dark,.047);
  box(0,.497,-.099,1.313,.864,.733,cream,.03);
  for(const x of [-.441,-.221,0,.221,.441])box(x,.988,.17,.133,.144,.161,cream,.012);
  box(0,.357,.287,.407,.536,.051,brown,.018);
  rod([0,.612,.264],[0,.612,.319],.205,brown);
  for(let k=-2;k<=2;k++)box(.078*k,.391,.323,.058,.526-Math.abs(k)*.031,.021,oak);
  ringGate();
  function ringGate(){
    for(const y of [.261,.472])box(0,y,.351,.391,.048,.046,ink,.008);
    ball(.098,.363,.383,.043,.039,.032,brass);
  }
  const tower=(x,z,r,h,c)=>{
    at(x,.104,z,0,0,0,()=>{
      cyl(0,h*.5,0,r,r,h,c,undefined,16);
      cyl(0,h-.071,0,r+.025,r+.025,.111,p.trim,undefined,16);
      cyl(0,h+.169,0,r+.072,.013,.436,p.main,undefined,16);
      box(0,h*.58,r,.122,.184,.046,p.dark,.019);
      rod([0,h*.58+.075,r-.025],[0,h*.58+.075,r+.021],.061,p.dark);
      box(0,h*.597,r+.025,.019,.196,.022,p.trim);
      ball(0,h+.383,0,.041,.041,.041,brass);
    });
  };
  tower(-.587,.24,.221,.842,milk);
  tower(.587,.24,.221,.842,milk);
  tower(0,-.205,.315,1.037,p.light);
  rod([0,1.46,-.205],[0,1.726,-.205],.016,brown);
  plate([[0,1.728],[.271,1.645],[0,1.578]],-.205,.025,coral);
}
function horse({at,rod,plate,ball,box,curve},p){
  for(const z of [-.229,.229]){
    const rocker=[];
    for(let j=-12;j<=12;j++)rocker.push([j*.064,.193*(j/12)**2+.114]);
    for(let j=12;j>=-12;j--)rocker.push([j*.064,.189*(j/12)**2+.01100231]);
    plate(rocker,z,.109,oak,.011);
    for(const k of [-1,1]){
      rod([k*.452,.177,z],[k*.276,.723,z*.614],.061,straw,undefined,.088);
      ball(.453*k,.127,z+.054,.031,.031,.011,brass);
    }
  }
  for(const k of [-1,1])rod([k*.446,.155,-.255],[k*.446,.155,.255],.039,brown);
  curve([[-.445,.736,0],[-.639,.725,0],[-.678,.558,0],[-.782,.469,0]],.074,p.main);
  ball(0,.718,0,.51,.235,.229,cream,undefined,20);
  plate([[.068,.758],[.13,1.14],[.279,1.271],[.419,1.206],[.525,.684]],0,.26,cream,.052);
  for(let i=0;i<5;i++)ball(.079+.036*i,.894+.09*i,-.018,.092,.093,.111,p.main);
  at(.436,1.21,0,0,0,-.261,()=>{
    box(.011,0,0,.552,.307,.343,cream,.129);
    ball(.218,-.032,0,.133,.141,.166,straw);
    for(const k of [-1,1]){
      ball(-.115,.15,.104*k,.061,.135,.048,cream);
      ball(.02,.02,k*.167,.038,.046,.021,ink);
    }
    rod([-.111,-.05,-.325],[-.111,-.05,.325],.039,brown);
    for(const k of [-1,1])ball(-.111,-.05,k*.332,.059,.059,.051,p.dark);
  });
  box(-.095,.872,0,.502,.156,.463,p.accent,.067);
  box(-.095,.95,0,.531,.082,.479,p.main,.039);
  at(-.106,.826,0,0,0,0,()=>plate(star(.082),.245,.026,p.trim));
}

const makers=[(t,p)=>rug(t,p,false),(t,p)=>rug(t,p,true),sofa,coffee,lamp,plant,bear,flowers,radio,gifts,castle,horse];
export function makeDecor(index,theme=0) {
  if(!makers[index])throw new RangeError('Unknown decor '+index);
  const t=kit();
  makers[index](t,themes[theme]||themes[0]);
  return t.done(decorNames[index]);
}
