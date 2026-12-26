import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {WIDTH,HEIGHT,ROCKS,BEACON} from './rules.js';

export const CELL=2.6;
const XMAX=WIDTH*CELL/2,ZMAX=HEIGHT*CELL/2;
export const point=({x,z},y=0)=>new T.Vector3((x-(WIDTH-1)*.5)*CELL,y,(z-(HEIGHT-1)*.5)*CELL);
let seed=32731;
function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
const rnd=(a,b)=>a+(b-a)*rand();
const pick=a=>a[Math.floor(rand()*a.length)];
const pi=Math.PI,tau=pi*2;
const color=c=>new T.Color(c);
export function tex(w,h,paint){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d');paint(ctx,w,h);
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
  return texture;
}
let shadowMap;
export function contact(w,d,opacity=.5){
  shadowMap??=tex(128,128,g=>{
    const f=g.createRadialGradient(64,64,0,64,64,64);
    f.addColorStop(0,'#100d16');f.addColorStop(.36,'#100e17b5');f.addColorStop(.67,'#17162052');f.addColorStop(1,'#06041000');
    g.fillStyle=f;g.fillRect(0,0,128,128);
  });
  const m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:shadowMap,transparent:true,opacity,depthWrite:false}));
  m.rotation.x=-pi/2;return m;
}
function topTile(i){
  return tex(384,384,(g,w,h)=>{
    g.fillStyle=['#d7c5a7','#d1c1a8','#dfcfb4','#d8c9b0','#d2c5ac','#dbccb6'][i];g.fillRect(0,0,w,h);
    for(let k=0;k<145;k++){
      const x=rnd(0,w),y=rnd(0,w),r=rnd(6,120),grad=g.createRadialGradient(x,y,0,x,y,r);
      grad.addColorStop(0,rand()<.5?'#8f725714':'#fff1d814');grad.addColorStop(1,'#dccbb200');
      g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r);
    }
    for(let k=0;k<4600;k++){
      g.fillStyle=rand()<.5?'#37261720':'#fffde834';g.fillRect(rand()*w,rand()*w,rnd(.5,2.4),rnd(.5,2));
    }
    for(let k=0;k<55;k++){
      const x=rnd(0,w),y=rnd(0,w);
      g.fillStyle='#44322020';g.fillRect(x,y,rnd(1,5),rnd(1.5,3));
    }
    for(let j=0;j<4;j++){
      g.fillStyle='#554638c9';g.beginPath();g.arc(18,18,4.2,0,tau);g.fill();
      g.fillStyle='#aa9885';g.beginPath();g.arc(17,17,2.6,0,tau);g.fill();
      g.fillStyle='#ffffffad';g.fillRect(2,0,50,4);g.fillRect(0,0,4,50);
      g.fillStyle='#624e393f';g.fillRect(70,1,244,3);
      if((i+j)%3===0){
        g.fillStyle='#60534868';g.fillRect(164,12,56,4);
        for(let k=0;k<5;k++)g.fillRect(167+11*k,10,5,7);
      }
      g.translate(w,0);g.rotate(pi/2);
    }
    if(i==2||i==5) {
      function crack(x,y,a,n){
        for(let j=0;j<n;j++){
          const r=rnd(7,24);a+=rnd(-.74,.74);
          g.beginPath();g.moveTo(x,y);x+=Math.cos(a)*r;y+=Math.sin(a)*r;g.lineTo(x,y);
          g.lineWidth=(n-j)*.13+.4;g.strokeStyle='#4d402d62';g.stroke();
          if(rand()<.19&&n>5)crack(x,y,a+rnd(.7,1.2),4);
        }
      }
      crack(0,210,-.3,10);
    }
  });
}
function sea(scene,coasts){
  const map=tex(1024,1024,(g)=>{
    g.fillStyle='#000';g.fillRect(0,0,1024,1024);g.translate(512,512);g.scale(16,16);
    g.fillStyle='white';g.shadowColor='white';g.shadowBlur=40;
    g.fillRect(-XMAX-.22,-ZMAX-.22,2*XMAX+.44,2*ZMAX+.44);
    for(const [x,z,r] of coasts){
      g.beginPath();g.arc(x,z,r,0,tau);g.fill();
    }
  });
  map.flipY=false;map.colorSpace=T.NoColorSpace;
  const mat=new T.ShaderMaterial({
    uniforms:{t:{value:0},coast:{value:map}},
    vertexShader:`varying vec3 wp;
      void main(){vec4 pos=modelMatrix*vec4(position,1.);wp=pos.xyz;gl_Position=projectionMatrix*viewMatrix*pos;}`,
    fragmentShader:`uniform float t;
    uniform sampler2D coast;
    varying vec3 wp;
    float hash(vec2 p){
      vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);
    }
    float n(vec2 p){
      vec2 f=fract(p);vec2 u=f*f*(3.-2.*f);vec2 i=floor(p);
      return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),u.x),u.y);
    }
    void main(){
      vec2 p=wp.xz;
      float c=texture2D(coast, p/64.+.5).r;
      float wave=n(p*.57+vec2(t*.12,t*.08));
      float broad=n(p*.19+vec2(-t*.034,0.));
      vec2 u=vec2(p.x*.94-p.y*.32,p.y*2.+p.x*.67);
      float a=n(u*2.+vec2(t*.35,t*.28)+wave*1.8);
      float b=n(u*4.+vec2(-t*.42,t*.2));
      float glint=a*.64+b*.36;
      float ripples=n(u*1.7+wave*3.-vec2(t*.11,t*.23));
      float depth=clamp(c*.9+wave*.19+broad*.5-.16,0.,1.);
      vec3 col=mix(vec3(.008,.163,.249),vec3(.035,.58,.55),depth);
      col=mix(col,vec3(.235,.831,.72),depth*c);
      col+=.046*glint+.036*step(.56,ripples)+.045*step(.7,glint);
      col+=vec3(.57,.68,.73)*smoothstep(.79,.92,glint)*(.3+.7*wave);
      float foam=c+.12*wave+.26*a+.18*b;
      col=mix(col,vec3(.8,1.,.96),.76*smoothstep(1.14,1.20,foam));
      col+=.17*step(.955,foam)*(1.-step(1.,foam));
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`
  });
  const mesh=new T.Mesh(new T.PlaneGeometry(260,260),mat);mesh.rotation.x=-pi/2;mesh.position.y=-1.25;scene.add(mesh);return mat;
}

export function makeTerrain(scene,foreground) {
  seed=32731;
  const rough=[],bright=[],coasts=[];
  // Batch fixed scenery by shading model to keep a single draw call per layer.
  function geom(shape,tint,x,y,z,rx=0,ry=0,rz=0,glow=false){
    const g=shape.index?shape.toNonIndexed():shape;
    g.deleteAttribute('uv');
    g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')));g.translate(x,y,z);
    if(!g.getAttribute('normal'))g.computeVertexNormals();
    if(!g.getAttribute('color')){
      const c=color(tint),a=new Float32Array(g.getAttribute('position').count*3);
      for(let i=0;i<a.length;i+=3)c.toArray(a,i);
      g.setAttribute('color',new T.BufferAttribute(a,3));
    }
    (glow?bright:rough).push(g);
  }
  function box(x,y,z,w,h,d,c,rot=0,glow=false){geom(new T.BoxGeometry(w,h,d),c,x,y,z,0,rot,0,glow)}
  function cyl(x,y,z,r,rb,h,s,c,glow=false){geom(new T.CylinderGeometry(r,rb,h,s,1),c,x,y,z,0,0,0,glow)}
  function tri(pts,colors) {
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geom(g,null,0,0,0);
  }
  function beam(u,v,r,c,n=6,rb=r){
    const tube=new T.CylinderGeometry(r,rb,u.distanceTo(v),n,1);
    tube.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().sub(u).normalize()));
    const mid=u.clone().lerp(v,.5);geom(tube,c,mid.x,mid.y,mid.z);
  }
  const P=(x,y,z)=>new T.Vector3(x,y,z);
  function boulder(x,y,z,w,h,d,hue=0){
    const points=[],colors=[],sides=Math.floor(rnd(6,10));
    const tint=pick(hue===1?['#b96d4b','#d68c5b','#bf7350','#d68856']:hue===2?['#657471','#778181','#697272']:['#cf8d5c','#db995f','#c68050']);
    const base=color(tint),top=base.clone().lerp(color('#ffdfa5'),rnd(.25,.55));
    const dx=rnd(-.22,.22),dz=rnd(-.2,.2);
    const rings=[[],[],[],[]],rot=rnd(0,pi);
    for(let j=0;j<sides;j++){
      const a=(j+rnd(-.18,.18))*tau/sides+rot,r=rnd(.84,1.16),X=r*Math.cos(a),Z=r*Math.sin(a);
      rings[0].push([x+X*w,y,z+Z*d]);
      rings[1].push([x+X*w*.96,y+h*rnd(.52,.76),z+Z*d*.96]);
      rings[2].push([x+(X*.76+dx)*w,y+h*rnd(.81,.93),z+(Z*.76+dz)*d]);
      rings[3].push([x+(X*.59+dx)*w,y+h*(1+X*.063),z+(Z*.59+dz)*d]);
    }
    const face=(u,v,b,col)=>{points.push(...u,...v,...b);const c=col.clone().multiplyScalar(rnd(.93,1.04)).toArray();colors.push(...c,...c,...c)};
    for(let i=0;i<sides;i++){
      const k=(i+1)%sides;
      for(let j=0;j<3;j++){
        const c=base.clone().lerp(top,[.02,.16,.58][j]);
        face(rings[j][i],rings[j+1][i],rings[j][k],c);face(rings[j+1][k],rings[j][k],rings[j+1][i],c);
      }
      face(rings[3][i],[x+dx*w,y+h,z+dz*d],rings[3][k],top);
    }
    tri(points,colors);
    if(y< -1.1)coasts.push([x,z,Math.min(w,d)*.89]);
  }
  function plant(x,y,z,scale,palm=false){
    let origin=P(x,y,z);
    if(palm){
      const dir=rnd(0,tau),v=P(.54*Math.cos(dir),0,.54*Math.sin(dir));
      for(let i=0;i<8;i++){
        const p=P(x,y+(i+1)*scale*.32,z).addScaledVector(v,scale*Math.sin(.24*(i+1)));
        beam(origin,p,(.135-.006*i)*scale,pick(['#774631','#845438','#a87044']),7,(.17-.007*i)*scale);
        origin=p;
      }
      for(let i=0;i<3;i++)geom(new T.DodecahedronGeometry(.13*scale),'#83522d',origin.x+Math.cos(i*2)*.14,origin.y-.07,origin.z+Math.sin(i*2)*.14);
    }
    const count=palm?12:8;
    const pts=[],cs=[];
    for(let i=0;i<count;i++){
      const dir=i*2.4+rnd(-.34,.34),side=P(-Math.sin(dir),0,Math.cos(dir));
      const out=P(Math.cos(dir),0,Math.sin(dir));
      const len=palm?rnd(1.25,1.8):rnd(.43,.91),width=palm?rnd(.16,.29):rnd(.1,.2);
      const dark=color(pick(palm?['#177a50','#239354','#409b41','#298944']:['#408a49','#729839','#508133','#28734e']));
      const tip=dark.clone().lerp(color('#badd46'),rnd(.18,.6));
      const steps=palm?7:3;
      let l=origin,r=origin,mid=origin;
      for(let j=1;j<=steps;j++){
        const k=j/steps;
        const q=origin.clone().addScaledVector(out,scale*len*k*(i>count*.72?.65:1));
        q.y+=scale*(palm?k*(i>8?1.8:1.36)-k*k*(i>8?1.45:1.95):k*(i>4?1.3:.9)-k*k*.55);
        const w=width*(Math.sin(pi*k)**.67)*(j%2?.78:1)*scale;
        const left=q.clone().addScaledVector(side,-w),right=q.clone().addScaledVector(side,w);left.y-=w*.55;right.y-=w*.55;
        const t=dark.clone().lerp(tip,k);
        const f=(a,b,c,v)=>{pts.push(...a.toArray(),...b.toArray(),...c.toArray());const col=t.clone().multiplyScalar(v).toArray();cs.push(...col,...col,...col)};
        f(mid,q,left,.83);f(mid,left,l,.85);f(mid,right,q,1.07);f(mid,r,right,1);
        l=left;r=right;mid=q;
      }
    }
    tri(pts,cs);
  }
  // Floating concrete causeway, armoured pontoons and inset trim.
  box(0,-.84,0,2*XMAX+.65,1.23,2*ZMAX+.65,'#374955');
  box(0,-.34,0,2*XMAX+.52,.27,2*ZMAX+.52,'#86929a');
  box(0,-.17,0,2*XMAX+.08,.14,2*ZMAX+.08,'#534c48');
  const tiles=Array.from({length:6},(_,i)=>new T.MeshStandardMaterial({map:topTile(i),roughness:.92}));
  const tileGeom=new T.PlaneGeometry(CELL-.06,CELL-.06);
  for(let x=0;x<WIDTH;x++) for(let z=0;z<HEIGHT;z++){
    const p=point({x,z});
    box(p.x,-.116,p.z,CELL-.031,.215,CELL-.031,'#a79c87');
    const tile=new T.Mesh(tileGeom,pick(tiles));tile.rotation.x=-pi/2;tile.rotateZ(Math.floor(rand()*4)*pi/2);tile.position.copy(p);tile.receiveShadow=true;scene.add(tile);
  }
  for(const sign of [-1,1]){
    for(const side of [true,false]){
      const n=side?HEIGHT:WIDTH;
      function bar(dist,y,along,width,h,len,c,light=false){
        const axis=(side?XMAX:ZMAX)+dist;
        box(side?axis*sign:along,y,side?along:axis*sign,side?width:len,h,side?len:width,c,0,light);
      }
      for(let i=0;i<n;i++){
        const along=(i-(n-1)/2)*CELL;
        bar(.28,-.43,along,.52,1.01,2.54,'#525e65');
        bar(.25,.055,along,.36,.085,2.46,'#7d898c');
        bar(.085,.085,along,.075,.045,2.47,'#bac4bc');
        bar(.36,.108,along,.09,.04,1.72,'#303948');
        for(const end of [-1,1]){
          bar(.33,.12,along+end*1.11,.46,.09,.21,'#263b47');
          bar(.31,.17,along+end*1.11,.28,.024,.074,'#ffc045');
        }
        if(side){
          bar(.565,-.51,along,.13,1.09,.86,'#2b404e');
          bar(.26,.147,along,.33,.09,.77,'#33424c');
          bar(.26,.2,along,.16,.025,.6,sign===-1?'#3cdcff':'#ff684d',true);
        }else if(i%3===0||i===n-1){
          for(let j=-3;j<4;j++)bar(.31,.14,along+.215*j,.185,.043,.104,'#ffb248');
        }
      }
    }
  }
  // Weathered landing lines run clear of movement cues and the centre tiles.
  const paint=(x,z,dx,dz,c,angle=0)=>box(x,.009,z,dx,.009,dz,c,angle);
  for(const sign of [-1,1]){
    const stripe=sign>0?'#d97250':'#518699';
    for(const side of [-1,1]){
      if(side===1)for(let i=0;i<WIDTH;i++){
        const x=(i-(WIDTH-1)/2)*CELL;
        paint(x,sign*(ZMAX-.48),CELL-.12,.074,'#eee5cb');
        if(i%3===0){
          for(let j=-2;j<=2;j++)paint(x+j*.37,sign*(ZMAX-.72),.21,.39,'#f4e3bb',-.52);
        }
      }
      for(let i=0;i<5;i++){
        const x=sign*(XMAX-CELL*(i+.51));
        paint(x,side*CELL*.54,1.88,.078,'#edead9');
        paint(x,side*CELL*.61,.98,.039,'#e2b666');
      }
    }
    for(let i=0;i<HEIGHT;i++){
      const z=(i-(HEIGHT-1)/2)*CELL;
      paint(sign*(XMAX-.36),z,.16,CELL-.12,stripe);
      paint(sign*(XMAX-.54),z,.078,CELL-.12,'#f8edd0');
      if(i===1||i===HEIGHT-2||i===BEACON.z){
        for(let j=0;j<2;j++)for(const e of [-1,1])
          paint(sign*(XMAX-1.22-j*.46),z+e*.31,.205,.78,stripe,sign*e*.52);
      }
    }
  }
  const zone=tex(768,768,g=>{
    g.translate(384,384);
    g.strokeStyle='#fff6dbb5';g.lineWidth=7;g.setLineDash([46,16]);g.beginPath();g.arc(0,0,308,0,tau);g.stroke();
    g.strokeStyle='#cf8d31cc';g.lineWidth=4;g.setLineDash([]);g.beginPath();g.arc(0,0,293,0,tau);g.stroke();
    for(let j=0;j<4;j++){
      g.fillStyle='#f6eac5';g.fillRect(-6,262,12,54);g.rotate(pi/2);
    }
  });
  const mZone=new T.Mesh(new T.PlaneGeometry(8.2,8.2),new T.MeshBasicMaterial({map:zone,transparent:true,depthWrite:false}));
  mZone.rotation.x=-pi/2;mZone.position.copy(point(BEACON,.026));scene.add(mZone);
  const deck=rough.splice(0);
  // Outcrops inside the arena provide adjacent cover.
  for(const rock of ROCKS){
    const {x,z}=point(rock);
    const s=contact(3.8,3.6,.78);s.position.set(x,.024,z);scene.add(s);
    if(rock.x===BEACON.x){
      boulder(x+.36,-.025,z-.07,.85,1.04,.91,1);
      boulder(x+.03,-.02,z+.56,.64,.54,.5);
      crate(x-.57,.005,z-.35,.81);
      plant(x+.69,.012,z+.76,.8);
      plant(x+.08,.048,z-.42,.98,true);
    } else {
      boulder(x+.18,-.03,z-.17,.95,1.34,.85,1);
    boulder(x-.52,-.04,z+.22,.57,.89,.68);
    boulder(x+.43,-.035,z+.53,.54,.54,.42);
      if(rock.x===3||rock.x===WIDTH-4){
        plant(x+.72,.12,z+.12,1.32);
        plant(x-.73,.08,z-.44,.91);
        plant(x-.45,.09,z+.53,.81);
      }
    }
    plant(x-.55,.015,z+.72,.7);
    for(let j=0;j<14;j++){
      const a=rnd(0,tau),r=rnd(.82,1.15),w=rnd(.055,.18);boulder(x+r*Math.cos(a),0,z+r*Math.sin(a),w,w*rnd(.62,1.51),w*.72,1);
    }
  }
  // Neutral signal tower, with a hovering standard.
  const rocks=rough.splice(0);
  const bp=point(BEACON);
  cyl(bp.x,.025,bp.z,1.15,1.21,.09,8,'#48525b');
  cyl(bp.x,.075,bp.z,1.045,1.05,.065,8,'#ffc04a');
  cyl(bp.x,.114,bp.z,.93,.94,.07,8,'#445159');
  cyl(bp.x,.16,bp.z,.69,.83,.073,8,'#536471');
  for(let i=0;i<8;i++){
    const a=i*pi/4+pi/8;
    box(bp.x+Math.sin(a)*1.072,.128,bp.z+Math.cos(a)*1.072,.31,.099,.228,'#293947',a);
    box(bp.x+Math.sin(a)*1.072,.185,bp.z+Math.cos(a)*1.072,.2,.028,.092,'#fff4b1',a,true);
  }
  function crate(x,y,z,s){
    const body=pick(['#e7893f','#e6ae49','#a6b4ab','#c56133']);
    box(x,y+.47*s,z,1.41*s,.94*s,s,body);
    for(const e of [-1,1]){
      box(x+e*.53*s,y+.48*s,z,.119*s,1.02*s,1.07*s,'#37414c');
      box(x,y+.53*s,z+e*.51*s,.87*s,.51*s,.04*s,'#83503b');
      box(x,y+.62*s,z+e*.54*s,.45*s,.115*s,.018*s,'#f7dfae');
    }
    box(x,y+.96*s,z,.68*s,.04*s,.53*s,'#edd29e');
  }
  function radio(x,y,z,s){
    cyl(x,y+.33*s,z,.43*s,.58*s,.73*s,8,'#394553');
    cyl(x,y+1.49*s,z,.098*s,.246*s,2*s,8,'#e9e4ca');
    for(let j=0;j<3;j++)cyl(x,y+(.91+.61*j)*s,z,(.232-.04*j)*s,(.253-.04*j)*s,.22*s,8,'#e85430');
    cyl(x,y+2.87*s,z,.033*s,.063*s,1.37*s,6,'#232e3e');
    cyl(x,y+3.54*s,z,.08*s,.08*s,.13*s,6,'#ff5831',true);
    for(let i=0;i<2;i++){
      box(x+.21*s,y+(2.24+.25*i)*s,z,.82*s,.068*s,.066*s,'#40434c');
      box(x+.57*s,y+2.4*s,z,.14*s,.56*s,.16*s,'#f9f1d3');
    }
  }
  deck.push(...rough.splice(0));
  const islands=[
    [-12.65,-6.7,2.6,1.86,1],[-14.35,-4.95,1.85,2.5,1],[-12,-3.95,1.82,1.45,0],
    [-8.27,-9.57,2.79,1.73,2],[-5.55,-10.76,2.52,1.98,1],[-15.5,1.48,1.8,1.8,1],
    [-12.36,6.57,1.96,1.84,1],[-11,8.58,1.94,1.52,0],[-8.6,9.84,1.71,1.69,2],
    [12.66,-6.55,2.47,1.75,0],[13.95,-3.55,2.18,2.46,1],[10.73,-9.32,2.35,1.58,1],
    [8.21,-10.08,1.68,1.91,2],[12.63,4.26,2.05,1.63,1],[14.52,5.77,2.19,1.86,1],
    [12.72,8.68,2.64,2,2],[10.34,9.52,2.03,1.55,0],[6.65,10.05,1.88,1.22,1],
    [-18,-8.5,2.6,2.6,1],[18,1.5,2.7,2.1,1],[2,-14,2.1,1.7,1],[-1.9,14.7,3.46,1.92,1]
  ];
  islands.push([-13,2.7,2.14,1.6,1],[11.7,1.88,1.22,1.3,2],[12.06,-1.8,1.6,1.2,0],
    [3.7,-10.3,2.51,2.03,1],[2,-9.11,1.34,1.17,1],[-1.12,10.55,2.43,2.15,1],
    [-3.14,9.9,1.55,1.51,0],[-13,9.38,2.61,2.08,1],[15.07,-8.82,3.26,2.7,1]);
  for(const [ox,oz,size,h,prop] of islands){
    let x=ox< -10.4?ox-XMAX+10.4:ox>10.4?ox+XMAX-10.4:ox*XMAX/10.4;
    let z=Math.abs(oz)>7.8?oz+Math.sign(oz)*(ZMAX-7.8):oz*ZMAX/7.8;
    const w=size*1.21;
    if(Math.abs(x)<XMAX+w && Math.abs(z)<ZMAX+w){
      if(Math.abs(z)-ZMAX>Math.abs(x)-XMAX)z=Math.sign(z)*(ZMAX+w+.04);
      else x=Math.sign(x)*(XMAX+w+.04);
    }
    boulder(x,-1.41,z,w,h,w*.92,1);
    for(let i=0;i<8;i++){
      const a=rnd(0,tau),r=rnd(.71,1.52)*w,rw=rnd(.08,.49)*w;
      const X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;
      if(Math.abs(X)<XMAX+.32+rw&&Math.abs(Z)<ZMAX+.3+rw)continue;
      boulder(X,-1.35,Z,rw,rnd(.25,1.53)*rw,rw*.91,rand()<.18?2:1);
    }
    if(prop===1){
      plant(x,h-1.56,z,rnd(1,1.52),true);
      for(let j=0;j<7;j++)plant(x+rnd(-.35,.35)*w,h-1.56,z+rnd(-.35,.35)*w,rnd(.53,1.21));
    }
    if(prop===2){crate(x,h-1.45,z,.88);crate(x+.1,h-1.44,z+.91,.72)}
    if(prop===0)radio(x-(ox===-11?1:0),h-1.5,z,rnd(1,1.45)*(ox===-11?.82:1));
  }
  for(const [x,z] of [[-19.8,.5],[20.45,.45],[-4.78,-14.04],[4.36,14.43],[-6.31,14.91],[9.6,-16.4]]){
    for(let j=0;j<5;j++){const r=rnd(.15,.69);boulder(x+rnd(-1.18,1.18),-1.4,z+rnd(-1,1),r,r*rnd(.65,1.35),r*.9,1)}
  }
  const surface=new T.MeshStandardMaterial({vertexColors:true,roughness:.94,flatShading:true,side:T.DoubleSide});
  const obstructions=surface.clone();
  obstructions.clippingPlanes=[foreground];
  rough.push(...rocks);
  for(const [group,mat] of [[deck,surface],[rough,obstructions],[bright,new T.MeshBasicMaterial({vertexColors:true})]]){
    const m=new T.Mesh(mergeGeometries(group),mat);scene.add(m);m.castShadow=m.receiveShadow=group!==bright;
    group.forEach(g=>g.dispose());
  }
  const water=sea(scene,coasts);
  const beacon=new T.Group();scene.add(beacon);beacon.position.copy(bp);
  const halo=new T.Mesh(new T.RingGeometry(.78,.873,48),new T.MeshBasicMaterial({color:'#ffe562',side:T.DoubleSide}));
  halo.rotation.x=-pi/2;halo.position.y=.21;beacon.add(halo);
  const cone=new T.Mesh(new T.CylinderGeometry(.74,.8,1.94,32,1,true),new T.MeshBasicMaterial({map:tex(8,128,g=>{
    const f=g.createLinearGradient(0,0,0,128);f.addColorStop(0,'#ffffff00');f.addColorStop(1,'#ffffffa4');g.fillStyle=f;g.fillRect(0,0,8,128)
  }),color:'#ffbc27',transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}));
  cone.position.y=1.16;beacon.add(cone);
  const flag=new T.Sprite(new T.SpriteMaterial({map:tex(256,256,g=>{
    g.translate(128,128);g.rotate(pi/4);g.fillStyle='#302513';g.fillRect(-82,-82,164,164);g.strokeStyle='#fff2bd';g.lineWidth=6;g.strokeRect(-80,-80,160,160);g.fillStyle='#ffbf27';g.fillRect(-72,-72,144,144);
    g.rotate(-pi/4);g.fillStyle='#322711';g.beginPath();g.moveTo(-34,51);g.lineTo(-34,-51);g.lineTo(50,-51);g.lineTo(33,-20);g.lineTo(50,11);g.lineTo(-22,11);g.lineTo(-22,51);g.closePath();g.fill();
  }),transparent:true,depthWrite:false}));
  flag.scale.setScalar(1.52);beacon.add(flag);flag.name='SignalFlag';
  return (time,owner,shot)=>{
    water.uniforms.t.value=time;
    beacon.visible=shot<.67||!!owner;
    flag.position.y=1.5+.09*Math.sin(time*2.6);flag.visible=!owner;
    cone.material.color.set(owner?(owner==='blue'?'#16ecff':'#ff533b'):'#ffbc27');
    halo.material.color.copy(cone.material.color);
  };
}
