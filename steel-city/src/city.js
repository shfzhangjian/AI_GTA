'use strict';
const lake=[[-97,-68],[-87,-86],[-50,-93],[-30,-87],[-17,-74],[3,-75],[12,-93],[49,-100],[80,-88],[93,-69],[102,-42],[77,-16],[83,-2],[99,17],[95,52],[78,81],[52,91],[9,94],[-10,87],[-37,86],[-56,91],[-86,78],[-104,35],[-98,4],[-78,-12],[-82,-34],[-101,-46]];
const roadX=[-303,-239,-181,-120,-58,2,61,120,182,246,308],roadZ=[-304,-241,-178,-116,-56,0,57,110,175,239,305],trackX=-209;
const roadWidth=n=>[110,-116,-120,120,239,182].includes(n)?21:15;
const streets=[],buildings=[],wrecks=[],traffic=[],facades=[],modules=[],obstacles=[],islands=[],birds=[],boats=[],train=group(),canopy=new T.DodecahedronGeometry(1,0);
const texCache=new Map();
function labelMat(str,bg='#173f52',fg='#fff9e6',vertical=false){
 const key=[str,bg,fg,vertical].join();if(texCache.has(key))return texCache.get(key);
 const tex=surface(vertical?96:512,vertical?512:96,(a,w,h)=>{a.fillStyle=bg;a.fillRect(0,0,w,h);a.fillStyle=fg;a.textAlign='center';a.textBaseline='middle';a.font='900 68px "Microsoft YaHei",sans-serif';
 if(vertical){for(let i=0;i<str.length;i++)a.fillText(str[i],w/2,h*(i+.5)/str.length,85)}else a.fillText(str,w*.5,h*.54,w*.93);});
 let mat=basic(0xffffff,{map:tex,side:T.DoubleSide});texCache.set(key,mat);return mat
}
function label(g,text,x,y,z,w,h,rot=0,bg,fg,v=false){const o=obj(plane,labelMat(text,bg,fg,v),g,x,y,z);o.rotation.y=rot;o.scale.set(w,h,1);return o}
function onLake(x,z){let b=false;for(let i=0,j=lake.length-1;i<lake.length;j=i++){const a=lake[i],c=lake[j];if(a[1]>z!==c[1]>z&&x<(c[0]-a[0])*(z-a[1])/(c[1]-a[1])+a[0])b=!b}return b}
function island(x,z,r){islands.push([x,z,r]);peb(x,-1.36,z,r*1.04,2.16,r,0x89aa54,canopy);peb(x,-2.4,z,r*1.09,2.6,r*1.07,0x9d927d,canopy)}
function pond(x,z){return (x<-331||onLake(x,z))&&!islands.some(([a,b,r])=>Math.hypot(x-a,z-b)<r*.85)}
function cityBase(){
 const floorTex=surface(4096,4096,(a,w,h)=>{
  a.scale(w/672,w/672);a.translate(336,336);a.fillStyle='#b9b8ac';a.fillRect(-336,-336,672,672);
  a.fillStyle='#95b861';a.fillRect(-110,-106,221,208);a.fillRect(-329,176,80,119);a.fillRect(198,121,101,47);
  for(const [dirs,vert] of [[roadX,true],[roadZ,false]])for(const n of dirs){
   if(vert&&Math.abs(n)<110||!vert&&Math.abs(n)<105){streets.push([vert,n,-336,vert?-116:-120],[vert,n,vert?110:120,336])}else streets.push([vert,n,-336,336])
  }
  function road([vert,n,s,e],pass){a.save();if(vert){a.transform(0,1,-1,0,n,0)}else a.translate(0,n);let l=roadWidth(n)/2;
   if(!pass){a.fillStyle='#e3dac8';a.fillRect(s,-l-2.75,e-s,2*l+5.5);a.fillStyle='#999891';a.fillRect(s,-l-.45,e-s,l*2+.9)}
   if(pass===1){a.fillStyle='#4b565f';a.fillRect(s,-l,e-s,2*l);a.fillStyle='#697376';a.fillRect(s,-l,e-s,.24);a.fillRect(s,l-.24,e-s,.24)}
   if(pass===2){for(const side of [-1,1]){a.fillStyle='#ffc357';a.fillRect(s,side*.28,e-s,.19);a.fillStyle='#f8f5e7';a.fillRect(s,side*(l-1.1),e-s,.2);for(let k=s;k<e;k+=6){a.fillRect(k,side*(l*.45),3,.21)}}}a.restore()}
  for(let p=0;p<3;p++)for(const s of streets)road(s,p);
  for(const x of roadX)for(const z of roadZ){if(Math.abs(x)<110&&Math.abs(z)<105)continue;
   const l=roadWidth(x)/2,h=roadWidth(z)/2;a.fillStyle='#4b565f';a.fillRect(x-l-1,z-h-1,2*l+2,2*h+2);
   a.fillStyle='#e3e7dc';for(const d of [-1,1]){for(let j=-h+1;j<h-1;j+=1.35)a.fillRect(x+d*(l+2)-1.1,z+j,2.2,.69);for(let i=-l+1;i<l-1;i+=1.35)a.fillRect(x+i,z+d*(h+2)-1.1,.69,2.2)}
  }
  a.strokeStyle='#fff2cc';a.lineWidth=2.4;a.lineJoin='round';a.beginPath();for(const [x,z] of lake)a.lineTo(x,z);a.closePath();a.stroke();
  for(let i=0;i<72000;i++){a.fillStyle=i%2?'#0e192910':'#ffffff10';a.fillRect(range(-336,336),range(-336,336),range(.2,1.2),range(.06,.32))}
 });
 const shape=new T.Shape([[-331,-336],[336,-336],[336,336],[-331,336]].map(([x,z])=>new T.Vector2(x,-z)));
 shape.holes=[new T.Path(lake.map(([x,z])=>new T.Vector2(x,-z)))];
 const geo=new T.ShapeGeometry(shape);const {uv,position:pos}=geo.attributes;
 for(let i=0;i<pos.count;i++)uv.setXY(i,(pos.getX(i)+336)/672,(pos.getY(i)+336)/672);
 const grass=obj(geo,lit(0xffffff,{map:floorTex,side:T.DoubleSide}),ground);grass.rotation.x=-PI/2;grass.receiveShadow=true;
 water(0,0,235,220);water(-632,0,602,1320);
 block(-1,-2,-505,675,3.5,340,0x789552,0,0,0,solid,ground);block(-1,-2,505,675,3.5,340,0x789552,0,0,0,solid,ground);block(516,-2,0,361,3.5,1350,0x789552,0,0,0,solid,ground);
 for(let i=0;i<lake.length;i++){
  const [x,z]=lake[i],[x2,z2]=lake[(i+1)%lake.length];beam(V(x,-.41,z),V(x2,-.41,z2),1.15,0xbab7a6,1.15);
  const len=Math.hypot(x-x2,z-z2);for(let j=0;j<len;j+=6){let k=j/len;let a=lerp(x,x2,k),b=lerp(z,z2,k);block(a,.51,b,.21,1.15,.21,0xe9dfce)}
  beam(V(x,1,z),V(x2,1,z2),.12,0xfff6d9)
 }
}
function tree(x,z,s=1,y=0){
 const c=pick([0x6ea344,0x46854e,0x619342,0x779e36,0x3a8058,0xa3ad38,0xd68c2e]);
 block(x,y+1.6*s,z,.42*s,3.4*s,.4*s,0x664833);
 peb(x,y+4.1*s,z,2.2*s,2.5*s,2.2*s,c,canopy);peb(x-.67*s,y+5.15*s,z+.65*s,1.63*s,1.96*s,1.64*s,color(c).multiplyScalar(1.22));
 if(s>.9)peb(x+.98*s,y+3.74*s,z+.4*s,1.5*s,1.4*s,1.6*s,color(c).multiplyScalar(.87));
}
function lamp(x,z,dx,dz){
 block(x,3.4,z,.16,6.8,.16,0x505967);block(x,.5,z,.36,1,.36,0x334759);
 beam(V(x,6.1,z),V(x+dx*1.8,7.1,z+dz*1.8),.14,0x64758a);
 block(x+dx*2,7.08,z+dz*2,Math.abs(dx)+.34,.16,Math.abs(dz)+.34,0xffefb3,0,0,0,glow)
}
function furniture(){
 for(const [v,n,start,end] of streets){
 for(let i=start+12;i<end-4;i+=7.5){
  if((v?roadZ:roadX).some(k=>Math.abs(k-i)<12.8))continue;
  for(const d of [-1,1]){const off=n+d*(roadWidth(n)/2+1.38),x=v?off:i,z=v?i:off;
   if(i%3<1.15)lamp(x,z,v?-d:0,v?0:-d);else tree(x,z,range(.68,1.13))
  }
 }}
 for(let i=0;i<360;i++){const x=range(-105,105),z=range(-103,96);if(!onLake(x,z)&&Math.abs(x-37)>4)tree(x,z,range(.65,1.4))}
 for(const [x,z,str] of [[120,110,'湖南路'],[-120,110,'湖西中路'],[120,-116,'湖北路'],[-120,-116,'红旗路'],[182,110,'江东大道'],[120,175,'湖东中路'],[-239,239,'采石矶'],[2,239,'雨山路'],[2,110,'湖南路'],[-181,110,'长江路']]){
  block(x+11.1,3.45,z+13,.24,6.9,.24,0x657a83);block(x+7.55,6.75,z+13,7.3,.15,.16,0x657a83);
  label(scene,str,x+6.7,5.85,z+13,5.7,1.56,0,'#0965a3');label(scene,str,x+6.7,5.85,z+12.96,5.7,1.56,PI,'#0965a3');
  for(let i=0;i<3;i++){block(x+10.9,4.9-i*.5,z+13.15,.59,.54,.2,0x15202c);block(x+10.9,4.9-i*.5,z+13.28,.3,.28,.08,i===2?0x3dffc8:0x472b2b,0,0,0,glow)}
 }
}
function facade(wall,glass,style){
 const windows=[];
 function paint(a,w,h,night=false){
 a.fillStyle=night?'#000':wall;a.fillRect(0,0,w,h);
 const rect=(x,y,w,h,col)=>{a.fillStyle=col;a.fillRect(x,y,w,h)};
 for(let panel=0;panel<4;panel++){
 const x=panel%2*128,y=Math.floor(panel/2)*128;
 if(!night){rect(x,y,128,4,'#ffffff88');rect(x,y+119,128,9,'#25394b55');rect(x+2,y,3,128,'#ffffff60');rect(x+121,y,5,128,'#00162438')}
 const l=style===0?6:style===1?15:23,b=style===0?9:style===1?22:28;
 const xx=x+l,yy=y+b,ww=128-2*l,hh=128-b-(style===0?10:27);
 if(!night){rect(xx-3,yy-3,ww+6,hh+6,'#203647');const g=a.createLinearGradient(x,yy,x+52,yy+hh);g.addColorStop(0,glass);g.addColorStop(1,'#243c53');rect(xx,yy,ww,hh,g);
 rect(xx,yy,ww,6,'#ffffff3b');rect(xx+3,yy,ww*.19,hh,'#cde8ff23');if(style===2){rect(xx-8,yy+hh+3,ww+16,13,'#23374888');rect(xx-8,yy+hh,ww+16,6,'#f3e5d5')}
 }else if(panel===1||panel===2||style===1&&panel===3)rect(xx,yy,ww,hh,panel===1?'#ffde8b':'#e69954');
 for(let j=1;j<(style===0?4:2);j++)rect(xx+j*ww/(style===0?4:2),yy,3,hh,night?'#000':'#233748');
 rect(xx,yy+hh*.68,ww,3,night?'#000':'#233748')
 }}
 const map=surface(256,256,paint),em=surface(256,256,(a,w,h)=>paint(a,w,h,true));
 const mat=lit(0xffffff,{map,emissiveMap:em});nightWindows.push(mat);
 const geo=cube.clone(),uv=geo.attributes.uv;
 for(let i=0;i<24;i++){if(i>=8&&i<16)uv.setXY(i,.007,.007);else uv.setXY(i,uv.getX(i),uv.getY(i))}
 facades.push({mat,geo,slots:[]})
}
function tower(x,z,w,d,floors,type,sign='',facing=0){
 const h=FLOOR*floors,nx=Math.max(2,Math.round(w/5)),nz=Math.max(2,Math.round(d/5)),ny=Math.ceil(floors/2),sx=w/nx,sy=h/ny,sz=d/nz;
 const b={x,z,w,d,h,nx,ny,nz,sx,sy,sz,type,cells:[],counts:Array(ny).fill(nx*nz),roof:group(scene,x,h,z),fall:null,destroyed:false,decor:[],sign};
 const row=facades[type];buildings.push(b);
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)for(let k=0;k<nz;k++){
 const p=V(x-w/2+(i+.5)*sx,(j+.5)*sy,z-d/2+(k+.5)*sz),slot=row.slots.length;
 const cell={p,j,b,slot,dead:false,m:matrix(p.x,p.y,p.z,sx,sy,sz).clone(),tint:color(0xffffff).multiplyScalar((j===0?.75:j===ny-1?1:.94)*range(.9,1.03))};
 row.slots.push(cell);b.cells.push(cell)
 }
 const cap=b.roof;
 const extra=(x,y,z,w,h,d,c)=>{const o=box(cap,x,y,z,w,h,d,c);o.castShadow=true;return o};
 extra(0,.36,0,w+.45,.72,d+.45,0xd9d9ca);
 if(floors>4){extra(0,1.72,0,w*.51,2.4,d*.48,0x87959a);extra(-w*.28,1.22,d*.28,w*.18,1.65,d*.16,0xb9b2a3)}
 if(floors>10){extra(0,3.04,0,w*.58,.38,d*.54,0xf0f1ec);extra(-w*.15,6.23,0,.23,6.6,.23,0x425766);box(cap,-w*.15,9.48,0,.45,.5,.45,basic(0xff622c))}
 if(sign){const hor=Math.abs(Math.sin(facing))>.5,len=hor?d:w,off=(hor?w:d)*.5+.15;
 const bg=pick(['#ba412a','#107579','#164463','#21568a','#c34c26']);
 const o=label(cap,sign,Math.sin(facing)*off,-2.55,Math.cos(facing)*off,len*.83,3.5,facing,bg,'#fff8da');b.decor.push(o);
 if(len>18){
 const shop=sign==='金鹰广场'?'金鹰国际购物中心':sign;
 label(cap,shop,Math.sin(facing)*off,4.6-h,Math.cos(facing)*off,len*.96,2.12,facing,bg,'#ffe9be');
 const shelf=extra(Math.sin(facing)*off,3.36-h,Math.cos(facing)*off,hor?2.3:len,.26,hor?len:2.3,0x374858);
 shelf.castShadow=false
 }
 if(sign==='金鹰广场'){
 extra(0,2.18,0,w*.92,2.8,d*.92,0x4c6d78);extra(0,3.61,0,w*.93,.24,d*.93,0xe5bf74);
 extra(0,4.65,0,w*.75,1.89,d*.75,0x98b0ad);
 for(const k of [-1,1]){extra(k*w*.355,7.85,0,.36,8.15,.36,0xe9e2d2);box(cap,k*w*.355,12,0,.35,.61,.35,basic(0xff5b40))}
 }
 if(floors>8){const x0=Math.sin(facing)*off+Math.cos(facing)*(len*.36),z0=Math.cos(facing)*off-Math.sin(facing)*(len*.36);
 label(cap,sign,x0,-13.75,z0,3.3,16.5,facing,'#152739','#ffc34c',true)}
 }
 return b
}
function buildBlocks(){
 [['#a7c5ca','#74c9e5',0],['#e8d8be','#86a5b0',1],['#ece7db','#678fa3',2],['#cf8460','#6795af',2],['#70939e','#458fb2',0],['#f1e7ce','#5992ad',1],['#b5b6b2','#91a9ad',2],['#d6a26a','#396d87',1]].forEach(a=>facade(...a));
 const stores=['诗城书店','江南茶社','钢城百货','采石茶干','湖畔旅店','雨山面馆','太白酒楼','皖江宾馆','姑孰小吃','花山商场','凌云大厦','长江影城','江东饭店','诗城超市','江岸公寓','春晓花店'];
 for(let i=0;i<10;i++)for(let j=0;j<10;j++){
 const x=(roadX[i]+roadX[i+1])/2,z=(roadZ[j]+roadZ[j+1])/2;
 if(Math.abs(x)<118&&Math.abs(z)<110||i===1||i===0&&(j<5||j>6)||i===7&&j===7||i===8&&j===7)continue;
 if(j===7&&i===5){tower(31,143,28,27,22,0,'金鹰广场',PI);tower(49,148,7,25,8,5);tower(10,148,9,29,6,1);continue}
 if(j===7&&i===4){tower(-28,144,32,27,11,1,'大华商圈',PI);continue}
 if(i===3&&j===7){tower(x,z,28,28,14,4,'雨山湖畔',PI);continue}
 if(i===6&&j===7){tower(x,z,29,30,8,5,'诗城大厦',PI);continue}
 if(i===2&&j===4){tower(x,z,25,29,6,1,'富园',PI/2);continue}
 if(i===7&&j===4){tower(x,z,34,30,6,3,'佳山书院',-PI/2);continue}
 if(i===4&&j===2){tower(x,z,28,24,15,5,'湖北路',0);continue}
 const high=(j===7||j===8||i===7)&&random()<.44;
 if(random()<.32&&!high){
 const typ=pick([1,2,2,3,6]),f=pick([4,5,6,7]);for(let k=-1;k<=1;k+=2)tower(x,z+9.9*k,range(25,33),13,f,typ,k===-1&&random()<.5?pick(stores):'',PI);
 }else{
 const tall=high?Math.floor(range(12,21)):Math.floor(range(4,12));
 tower(x+range(-2,2),z,range(22,33),range(22,33),tall,tall>=13?pick([0,4,5]):pick([1,2,3,5,6,7]),random()<.84?pick(stores):'',i===7?-PI/2:i===2?PI/2:j>4?PI:0)
 }}
}
function fillPools(){
 for(const row of facades){const pool=new T.InstancedMesh(row.geo,row.mat,row.slots.length);pool.castShadow=pool.receiveShadow=true;pool.frustumCulled=false;pool.instanceMatrix.setUsage(T.DynamicDrawUsage);for(const c of row.slots){c.pool=pool;pool.setMatrixAt(c.slot,c.m);pool.setColorAt(c.slot,c.tint)}scene.add(pool);row.pool=pool}
}
function pagoda(x,y,z,levels,s=1){
 const o=group(scene,x,y,z);o.scale.setScalar(s);
 pipe(o,0,.72,0,6.7,1.44,0xd6ceb9,'y',6.3,8);
 for(let j=0;j<levels;j++){
  const r=5.35-j*.48,b=1.44+j*4.1;
  pipe(o,0,b+1.6,0,r*.63,3.25,0xd79050,'y',r*.63,8);pipe(o,0,b+1.8,0,r*.646,1.68,0x412827,'y',r*.646,8);
  pipe(o,0,b+.17,0,r*1.01,.34,0xa53821,'y',r*1.01,8);
  pipe(o,0,b+3.16,0,r*1.29,.3,0xcb471d,'y',r*1.29,8);
  pipe(o,0,b+3.91,0,r*1.32,1.38,0x264653,'y',j===levels-1?0:r*.51,8);
  for(let k=0;k<8;k++){const a=k*PI/4,dx=Math.sin(a),dz=Math.cos(a);
   const pt=(t,h)=>V(x+r*t*s*dx,y+(b+h)*s,z+r*t*s*dz);
   beam(pt(.8,.26),pt(.8,3.17),.28*s,0xb83018);beam(pt(.908,3.65),pt(1.43,3.91),.2*s,0x2a4140);
   beam(pt(.94,1.03),V(x+r*.94*s*Math.sin(a+PI/4),y+(b+1.03)*s,z+r*.94*s*Math.cos(a+PI/4)),.11*s,0xe08535);
   beam(pt(.94,.26),pt(.94,1.07),.14*s,0xc44821);
   const L=pt(1.18,2.75);peb(L.x,L.y,L.z,s*.38,s*.58,s*.38,0xfe5625);
  }
 }
 pipe(o,0,levels*4.1+3,0,.44,4.4,0xe79b2f,'y',.045);
 o.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true});
 obstacles.push([x,z,4*s,4*s,(levels*4.1+2)*s+y])
}
function arch(a,b,height,width,col){
 let prev;
 const d=b.clone().sub(a).normalize(),v=V(-d.z,0,d.x),n=24;
 for(let j=0;j<=n;j++){
 const t=j/n,p=a.clone().lerp(b,t);p.y+=height*Math.sin(t*PI);
 if(prev){beam(prev,p,.56,col,width);for(const k of [-1,1]){const side=q=>q.clone().addScaledVector(v,k*(width/2-.14));const u=side(p),w=side(prev);
 beam(u,u.clone().add(V(0,1.38,0)),.17,0xd64420);for(const h of [.55,1.28])beam(u.clone().add(V(0,h,0)),w.clone().add(V(0,h,0)),.13,0xff5528);
 if(j%5===0)beam(u,V(u.x,-.4,u.z),.38,0x823e30)
 }}
 prev=p
 }}
function sights(){
 island(-36,18,14);island(-19,28,8);island(51,-52,12);island(24,61,5);
 pagoda(-36,.66,18,4,1.05);pagoda(51,.72,-52,1,.86);
 for(const [x,z,r] of islands)for(let i=0;i<12;i++){const a=range(0,TAU);tree(x+Math.sin(a)*r*.74,z+Math.cos(a)*r*.74,range(.5,1.12),.35)}
 arch(V(-103,.28,31),V(-45,.67,19),4.1,4.2,0xf1c795);
 arch(V(-23,.58,25),V(70,.38,87),2.2,2.9,0xe3c192);
 for(let i=0;i<6;i++){let g=group();box(g,0,.16,0,1.76,.79,4.25,0xf3f0df);box(g,0,.35,0,1.85,.22,4.34,i%2?0xd35527:0x109d9f);box(g,0,.76,0,1.45,.65,2.3,0x286076);box(g,0,1.17,0,1.67,.16,2.48,0xffbf47);boats.push(g)}
 for(let i=0;i<14;i++){const g=group();for(let j of [-1,1]){let wing=box(g,.42*j,0,0,1,.075,.22,0xe6eaea);wing.rotation.z=.3*j}birds.push(g)}
 for(let i=0;i<108;i++){const a=TAU*i/108,r=range(500,750)+(Math.sin(a)<-.35?482:Math.abs(Math.cos(a))>.52?151:66);peb(Math.sin(a)*r,-6,Math.cos(a)*r,range(86,202),range(66,162),range(92,175),pick([0x476752,0x61785b,0x2a5f55,0x416e63]),canopy)}
 for(let i=0;i<315;i++){let a=i*TAU/315,r=range(378,494),x=r*Math.sin(a),z=r*Math.cos(a);if(x<-321||Math.abs(x)<343&&Math.abs(z)<343)continue;
 const h=range(9,73),w=range(11,31);block(x,h*.5,z,w,h,22,pick([0xbfa898,0x88a0a3,0xe1d1bd,0x8396a2,0x768b93]));for(let j=5;j<h;j+=6)block(x,j,z,w+.12,1.9,22.1,0x486076)
 }
 for(let i=0;i<18;i++){const x=range(199,228),z=range(128,161);peb(x,0,z,range(6,18),range(9,28),range(7,14),0x408550,canopy)}
 pagoda(218,20,145,1,.86);
 for(let i=0;i<39;i++){const x=range(-326,-267),z=range(188,222);peb(x,-1,z,range(14,31),range(15,41),range(11,17),pick([0x518140,0x416d45,0x325e3b]),canopy)}
 pagoda(-310,34,205,5,1.2);
 for(let x=-920;x<=-372;x+=55){block(x,8,239,3.8,18,13,0xb1b9b7)}
 block(-646,16,239,548,1.8,21,0x8d979a);block(-646,17,239,548,.4,19,0x596069);
 const slope=Math.atan2(17.2,89),length=Math.hypot(17.2,89);
 block(-327.5,8.38,239,length,.43,20,0x596069,0,0,-slope);block(-327.5,7.61,239,length,1.14,21,0x8d979a,0,0,-slope);
 for(const k of [-1,1])block(-327.5,9.02,239,length,.72,.55,0xebdcc4,0,0,-slope);
 for(let x=-910;x<-372;x+=9)block(x,17.25,239,4,.08,.38,0xffde8d);
 for(const s of [-1,1]){block(-646,17.91,239+s*10,548,.82,.5,0xe8e5d2);for(const p of [-401,-583,-765]){
  block(p,45,239+s*10,4.5,92,3.8,0xf3e9d1);block(p,91.3,239+s*10,4.6,2.5,3.9,0xf14a2c);
  for(let k=0;k<19;k++){let x=p+k*9.58,x2=x+9.58,y=31+53*Math.pow(2*k/19-1,2),y2=31+53*Math.pow(2*(k+1)/19-1,2);
   beam(V(x,y,239+s*10),V(x2,y2,239+s*10),.82,0xdb4b2e);block(x,(y+17)/2,239+s*10,.185,y-17,.19,0xf1e6ce)
  }
  for(let y of [62,82])block(p,y,239,4,4,22,0xe6e1d7)
 }}
 for(let i=0;i<4;i++){
 const x=-275,z=-268+i*58;
 tower(x+7,z-2,20,28,3,3,'钢城工坊',PI/2);
 const g=group(scene,x-11,0,z-6);
 pipe(g,0,24,0,3.8,48,0xd4c6aa,'y',2.58);
 for(let y=33;y<=48;y+=6)pipe(g,0,y-1.4,0,3.1-(y-33)/30,2.75,0xd74a31);
 for(let j=0;j<3;j++){
 const off=j*6;block(x+off-9,8,z+14,4,16,5,0x576572);beam(V(x+off-9,14,z+14),V(x+off-9,22,z+1),1.2,0xbb6745);
 }
 block(x-23,12,z,1.7,24,2.1,0xf6902c);block(x-26,23,z,21,1.4,2.15,0xfb9827);beam(V(x-36,23,z),V(x-23,28,z),.42,0xd77521);beam(V(x-36,23,z),V(x-36,10,z),.18,0x394049)
 }
}
function lineAndCars(){
 for(let z=-333;z<334;z+=24){if(roadZ.every(a=>Math.abs(a-z)>9))block(trackX,4.4,z,2.8,9,3,0xb9baba)}
 block(trackX,8.76,0,8.3,.94,680,0xb1bab9);block(trackX,9.24,0,6.32,.32,680,0x536067);
 for(let k of [-1,1])block(trackX+k*1.23,9.51,0,.2,.31,680,0xd9dbd9);
 for(let i=0;i<6;i++){const z=i*15.1;
 box(train,0,11.23,z,4.7,3.24,14.77,i===2?0xffa51b:0xf1eeea);box(train,0,11.68,z,4.76,1.12,14.9,0x162f40);
 box(train,0,10.55,z,4.78,.43,14.86,i===2?0xf54923:0x098caa);
 for(let k=-5;k<=5;k+=2.6)box(train,0,11.68,z+k,4.8,1.14,.23,0xdfdfd9);
 box(train,0,9.79,z,3.9,.68,13.9,0x202b39);box(train,0,12.91,z,3,.27,10,0xc2c9ca);
 if(i===0){box(train,0,11.45,z-7.5,4.25,1.28,.2,0x213b49);for(let k of [-1,1])box(train,1.62*k,10.53,z-7.5,.62,.34,.25,basic(0xfffabc))}
 }
 train.position.x=trackX;train.traverse(o=>{if(o.isMesh)o.castShadow=true});
 const lanes=[[false,110],[false,-116],[false,175],[false,239],[true,120],[true,-120],[true,182],[true,-181],[true,-239],[true,246]];
 const carcolors=[0xe2ad33,0xf7f3e9,0x4b95b3,0xe35c3d,0x1b3e51,0x6fc7ad,0x909ba1];
 const carGeom=new T.BoxGeometry(),tyre=new T.CylinderGeometry(.39,.39,.24,10);tyre.rotateZ(PI/2);
 const data=[];function part(x,y,z,w,h,d,col,geo=carGeom){data.push({m:matrix(x,y,z,w,h,d).clone(),col,geo})}
 part(0,.72,0,2,.77,4.42,null);part(0,1.34,.14,1.76,.76,2.54,0x254455);part(0,1.74,.14,1.85,.16,2.58,null);part(0,1.39,.24,1.81,.79,.16,null);part(0,.52,0,2.04,.22,4.54,0x263841);
 for(const s of [-1,1]){part(.7*s,.87,2.22,.48,.22,.09,0xfff6b3);part(.7*s,.87,-2.22,.5,.27,.1,0xff3c1a);for(const j of [-1,1])part(s*.94,.45,1.4*j,1,1,1,0x182330,tyre)}
 for(const [vert,n] of lanes)for(let i=0;i<6;i++){
 const d=i%2?1:-1;traffic.push({vert,n,d,s:-308+i*106+range(-18,18),speed:range(9,15),p:V(),rot:V(),v:V(),air:0,col:pick(carcolors),parts:[]})
 }
 for(const g of [carGeom,tyre]){const parts=data.filter(p=>p.geo===g),pool=new T.InstancedMesh(g,solid,traffic.length*parts.length);pool.castShadow=true;pool.frustumCulled=false;scene.add(pool);let index=0;
 for(const car of traffic)for(const p of parts){pool.setColorAt(index,color(p.col||car.col));car.parts.push({pool,i:index++,m:p.m})}}
}
let trainZ=143;
function updateTraffic(dt,t){
 trainZ-=dt*18;if(trainZ<-418)trainZ+=773;train.position.z=trainZ;
 for(const a of traffic){
 if(a.occupied){a.p.y=-120;for(const pt of a.parts){pt.pool.setMatrixAt(pt.i,nil);pt.pool.instanceMatrix.needsUpdate=true}continue}
 if(a.air>0){
  a.air-=dt;a.v.y-=dt*24;a.p.addScaledVector(a.v,dt);a.rot.z+=dt*2.7;a.rot.x+=dt*1.3;
  if(a.p.y<.32){a.p.y=.32;a.v.y=Math.abs(a.v.y)*.33;a.v.x*=.85;a.v.z*=.85}
 }else{
  a.s+=a.d*dt*a.speed;if(a.s>345)a.s=-345;if(a.s< -345)a.s=345;
  a.p.set(a.vert?a.n-3.7*a.d:a.s,0,a.vert?a.s:a.n+3.7*a.d);a.rot.set(0,(a.vert?0:PI/2)+(a.d<0?PI:0),0)
 }
 const q=matrix(a.p.x,a.p.y,a.p.z,1,1,1,a.rot.x,a.rot.y,a.rot.z);
 for(const part of a.parts){part.pool.setMatrixAt(part.i,mt.multiplyMatrices(q,part.m));part.pool.instanceMatrix.needsUpdate=true}
 }
 boats.forEach((o,i)=>{let a=i*1.04+t*.053;o.position.set(13+Math.cos(a)*43,-.3+.068*Math.sin(i+t*2),-10+Math.sin(a)*35);o.rotation.y=-a});
 birds.forEach((o,i)=>{let a=i*.37+t*.11;o.position.set(5+Math.cos(a)*74,35+Math.sin(i*3)*6+Math.cos(a)*6,19+Math.sin(a)*63);o.rotation.y=-a;o.children.forEach((f,k)=>f.rotation.z=(k?1:-1)*Math.sin(i+t*6)*.55)})
}
function createCity(){cityBase();buildBlocks();furniture();sights();fillPools();lineAndCars();flush();lighting();updateTraffic(0,0)}

