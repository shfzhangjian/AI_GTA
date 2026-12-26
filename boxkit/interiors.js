// Three hand-built miniature rooms. The inset stage is left open for movable props.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

const PI=Math.PI, tau=2*PI, {sin,cos}=Math
const V=(...a)=>new T.Vector3(...a)
const palettes=[
 {wood:0xcb8652,rim:0x975437,light:0xf5cb89,wall:0xffedc6,panel:0x8bc0ab,trim:0xfff3ce,dark:0x477b75},
 {wood:0x65609d,rim:0x302e5c,light:0xe1a263,wall:0x35416f,panel:0x4c527d,trim:0xe7b778,dark:0x222746},
 {wood:0xd99859,rim:0x4b7967,light:0xffcf8c,wall:0xd0ecce,panel:0x80beb0,trim:0xfff1cc,dark:0x27584e}
]
const yellow=0xffb627,coral=0xf26b52,cream=0xfff0ce,sea=0x499f9a,brass=0xecaf5b,ink=0x50323f
const seedRandom=seed=>()=>((seed=seed*16807%2147483647)/2147483647)
const maps=new Map()
function paint(id,w,h,draw){
 let c=maps.get(id)
 if(!c){
   c=document.createElement('canvas');c.width=w;c.height=h
   draw(c.getContext('2d'),w,h,seedRandom(8743))
   maps.set(id,c)
 }
 const tx=new T.CanvasTexture(c)
 tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8
 return tx
}
function ellipse(p,x,y,rx,ry,color){
 p.fillStyle=color;p.beginPath();p.ellipse(x,y,rx,ry,0,0,tau);p.fill()
}
function gradient(p,w,h,values){
 let g=p.createLinearGradient(0,0,0,h)
 values.forEach((v,i)=>g.addColorStop(i/(values.length-1),v))
 p.fillStyle=g;p.fillRect(0,0,w,h)
}
function floorMap(t){
 return paint('floor'+t,1536,1024,(p,w,h,r)=>{
   const stone=t===2,night=t===1
   const colors=stone?['#e9c0a0','#ebc59e','#f4c99c','#eec0a1']:night?['#695989','#705e93','#745c89','#69578d']:['#dfa66d','#edb97e','#eab074','#edb37c']
   p.fillStyle=stone?'#fff2d8':night?'#42325d':'#9c5e37';p.fillRect(0,0,w,h)
   const pitch=h/(stone?8:12),bw=stone?w/12:w/3
   for(let y=0;y<h-2;y+=pitch){
     for(let x=stone?0:-bw*r();x<w;x+=bw){
       const pad=stone?4:2.5
       p.fillStyle=colors[Math.floor(r()*4)]
       p.fillRect(x,y,bw-pad,pitch-pad)
       p.fillStyle='#fff8ed35';p.fillRect(x,y,bw-pad,3);p.fillRect(x,y,3,pitch-pad)
       p.fillStyle='#230e2612';p.fillRect(x,y+pitch-7,bw-pad,4)
       if(stone){
         p.save();p.translate(x,y);p.rotate(.7854)
         p.fillStyle='#639b88';p.fillRect(-13,-13,26,26);p.fillStyle='#f9e5c6';p.fillRect(-6,-6,12,12);p.restore()
         for(let j=0;j<60;j++)ellipse(p,x+r()*bw,y+r()*pitch,r()*1.4,r()*1.1,r()>.5?'#ab69482c':'#fffdf335')
       }else {
         for(let j=0;j<35;j++){
           let q=y+7+r()*(pitch-13),a=5+r()*(bw*.69),b=a+r()*(bw-a-8)
           p.beginPath();p.moveTo(x+a,q);p.bezierCurveTo(x+a+34,q-7,x+b-33,q+4,x+b,q)
           p.strokeStyle=r()>.36?'#6d372814':'#fff3e619';p.lineWidth=.7+r()*1.31;p.stroke()
         }
       }
     }
   }
   // Window light and skirting occlusion are painted only on the floor.
   let g=p.createLinearGradient(0,0,0,h)
   for(const [a,c] of [[0,'#34192786'],[.20,'#2d142f1f'],[.44,'#2d132500'],[.9,'#f7c9930b'],[1,'#39172918']])g.addColorStop(a,c)
   p.fillStyle=g;p.fillRect(0,0,w,h)
   g=p.createLinearGradient(0,0,180,0);g.addColorStop(0,'#2b15295b');g.addColorStop(1,'#2b152900')
   p.fillStyle=g;p.fillRect(0,0,180,h)
   p.save();p.transform(1,0,-.54,1,0,0);p.filter='blur(14px)'
   p.fillStyle=night?'#8cbeff1b':'#fff9c932'
   if(night)ellipse(p,1130,530,356,256,'#9cbfff21')
   else for(let i=0;i<4;i++)for(let j=0;j<2;j++)p.fillRect(876+i*197,284+264*j,169,228)
   p.restore()
   // Close-contact shadows sit under built-ins, including the telescope feet.
   p.save()
   p.filter='blur(13px)'
   const footprint=(x,z,w,d)=>{p.fillStyle='#36172863';p.fillRect((x+5-w/2)*153.6,(z-d/2)*150.59,w*153.6,d*150.59)}
   if(t!==2)footprint(-3.627,.583,2.27,.97)
   if(t===0)footprint(.872,.646,6.03,.969)
   if(t===1){
     footprint(.04,.659,4.253,.977)
     for(let [x,z] of [[2.869,1.178],[4.211,1.179],[3.6,.302]])footprint(x,z,.229,.204)
   }
   if(t===2){
     footprint(-1.727,.65,5.886,.977)
     for(let x of [1.867,4.351])footprint(x,.67,.224,.666)
   }
   p.restore()
 })
}
function landscape(t){
 return paint('view'+t,1024,768,(p,w,h,r)=>{
   if(t===1){
    gradient(p,w,h,['#172756','#303873','#6f55ac','#ffb298'])
    const g=p.createRadialGradient(500,289,0,500,289,340);g.addColorStop(0,'#f1c1bf67');g.addColorStop(1,'#fdc2cb00')
    p.fillStyle=g;p.fillRect(0,0,w,h)
    for(let j=0;j<185;j++){
     let x=r()*w,y=r()*h,s=r()*2.15+1
     ellipse(p,x,y,s,s,j%5?'#ffe5ab':'#fffcf5')
     if(j%7===0){ellipse(p,x,y,2,s*4,'#fff0d2');ellipse(p,x,y,s*3,2,'#fff0d2')}
    }
    p.save();p.beginPath();p.arc(471,283,149,0,tau);p.clip()
    p.beginPath();p.rect(0,0,w,h);p.moveTo(692,229);p.arc(548,229,144,0,tau)
    p.fillStyle='#ffe9ae';p.fill('evenodd');p.restore()
   }else{
    gradient(p,w,h,t===0?['#7bd6ec','#bce6e5','#fff2cd']:['#83dabf','#e2f5ca','#fff2cd'])
    ellipse(p,t===0?762:228,188,78,78,'#fff4c2')
    for(let i=0;i<9;i++){
      const x=r()*1110,y=75+r()*252
      for(let j=0;j<4;j++)ellipse(p,x+j*44,y+3*sin(j),54,j===2?46:25,'#fff9e9')
    }
   }
   const hills=t===1?['#624e94','#3b3b71','#2b335c']:t===2?['#97ce8e','#60b17c','#409180']:['#b2dca6','#77bc91','#509c88']
   for(let j=0;j<3;j++){
    p.beginPath();p.moveTo(0,h)
    for(let i=0;i<=w;i+=4){
      let y=420+99*j+82*cos(i*.008+4*j+1)+26*sin(i*.021+j)
      if(t===1)y+=135
      p.lineTo(i,y)
    }
    p.lineTo(w,h);p.fillStyle=hills[j];p.fill()
   }
   if(t!==1){
    for(let i=0;i<13;i++){
      let x=r()*w,y=492+r()*256,s=r()*90+42
      p.fillStyle='#946b4a';p.fillRect(x-6,y,12,180)
      for(let j=0;j<5;j++)ellipse(p,x+s*.43*sin(j*3),y+s*.24*cos(j),s*.75,s*.94,['#65b577','#91c968','#62aa73'][i%3])
    }
    p.fillStyle='#ffffff38'
    for(let i of [151,498,551,888]){
     p.beginPath();p.moveTo(i,0);p.lineTo(i+29,0);p.lineTo(i-384,h);p.lineTo(i-414,h);p.fill()
    }
   }
 })
}
function arcStar(r,n=5,inner=.49){
 const points=[]
 for(let i=0;i<2*n;i++)points.push([r*sin(i*PI/n)*(i%2?inner:1),r*cos(i*PI/n)*(i%2?inner:1)])
 return points
}
function primitives(root){
 // Build in world coordinates, then batch by material for inexpensive redraws.
 let frame=new T.Matrix4()
 const chunks=Array.from({length:3},()=>({position:[],normal:[],color:[],index:[]}))
 const sources=new Map()
 const shape=(key,f)=>{if(!sources.has(key))sources.set(key,f());return sources.get(key)}
 const matrix=(x,y,z,rx=0,ry=0,rz=0)=>new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z)
 const local=(x,y,z,rx,ry,rz,callback)=>{
   const prior=frame
   frame=frame.clone().multiply(matrix(x,y,z,rx,ry,rz));callback();frame=prior
 }
 function add(g,m,col,mat=0){
   let dst=chunks[mat],start=dst.position.length/3
   let a=g.attributes.position,b=g.attributes.normal
   let c=new T.Color(col),tmp=V()
   let wm=new T.Matrix4().multiplyMatrices(frame,m),nm=new T.Matrix3().getNormalMatrix(wm)
   for(let i=0;i<a.count;i++){
     tmp.fromBufferAttribute(a,i).applyMatrix4(wm);dst.position.push(tmp.x,tmp.y,tmp.z)
     tmp.fromBufferAttribute(b,i).applyNormalMatrix(nm);dst.normal.push(tmp.x,tmp.y,tmp.z)
     dst.color.push(c.r,c.g,c.b)
   }
   const index=g.index
   for(let i=0;i<(index?.count||a.count);i++)dst.index.push(start+(index?index.getX(i):i))
 }
 function box(x,y,z,w,h,d,color,r=0,rz=0,mat=0){
   let g=r?shape([w,h,d,r].join(),()=>new RoundedBoxGeometry(w,h,d,1,r)):shape('box',()=>new T.BoxGeometry())
   let m=matrix(x,y,z,0,0,rz);if(!r)m.scale(V(w,h,d));add(g,m,color,mat)
 }
 function ball(x,y,z,a,b,c,col,rz=0,mat=0){
   let m=matrix(x,y,z,0,0,rz).scale(V(a,b,c))
   add(shape('sphere',()=>new T.SphereGeometry(1,10,7)),m,col,mat)
 }
 function cyl(x,y,z,r,h,col,rt=r,mat=0,n=16){
   let ratio=+(rt/r).toFixed(4)
   let g=shape('c'+n+'_'+ratio,()=>new T.CylinderGeometry(ratio,1,1,n))
   add(g,matrix(x,y,z).scale(V(r,h,r)),col,mat)
 }
 function rod(a,b,r,c,mat=0,n=9){
   const dir=V(...b).sub(V(...a)),mid=V(...a).lerp(V(...b),.5)
   let m=new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),dir.clone().normalize())).scale(V(r,dir.length(),r)).setPosition(mid)
   add(shape('r'+n,()=>new T.CylinderGeometry(1,1,1,n)),m,c,mat)
 }
 function disk(x,y,z,r,d,c,mat=0,n=32){rod([x,y,z-d/2],[x,y,z+d/2],r,c,mat,n)}
 function ring(x,y,z,r,tube,col,mat=0){
   const g=shape('ring'+r+'_'+tube,()=>new T.TorusGeometry(r,tube,7,48))
   add(g,matrix(x,y,z),col,mat)
 }
 function polygon(x,y,z,pts,d,c,a=0,mat=0){
   let path=new T.Shape(pts.map(p=>new T.Vector2(...p)))
   let g=new T.ExtrudeGeometry(path,{depth:d,bevelEnabled:false})
   add(g,matrix(x,y,z-d/2,0,0,a),c,mat);g.dispose()
 }
 function picture(x,y,z,w,h,tx,mode=0,rx=0){
   let geo=mode===2?new T.CircleGeometry(w/2,72):new T.PlaneGeometry(w,h)
   let m=mode?new T.MeshBasicMaterial({map:tx}):new T.MeshStandardMaterial({map:tx,roughness:.87})
   let o=new T.Mesh(geo,m)
   o.applyMatrix4(frame.clone().multiply(matrix(x,y,z,rx)))
   o.receiveShadow=!mode;root.add(o)
 }
 function finish(){
  for(let [i,d] of chunks.entries()){
   if(!d.position.length)continue
   let geometry=new T.BufferGeometry()
   for(let n of ['position','normal','color'])geometry.setAttribute(n,new T.Float32BufferAttribute(d[n],3))
   geometry.setIndex(d.index);geometry.computeBoundingSphere()
   const mat=i===2?new T.MeshBasicMaterial({vertexColors:true}):new T.MeshStandardMaterial({vertexColors:true,metalness:i?.45:0,roughness:i?.32:.79})
   const obj=new T.Mesh(geometry,mat)
   obj.name=['Cabinetry','Hardware','Lights'][i]
   obj.castShadow=obj.receiveShadow=i!==2;root.add(obj)
  }
  for(const g of sources.values())g.dispose()
 }
 return {box,local,ball,cyl,rod,polygon,disk,ring,picture,finish}
}


export function makeRoom(theme=0){
 const t=Number(theme)|0
 const root=new T.Group();root.name='Interior_'+t
 const {box,local,ball,cyl,rod,polygon,disk,ring,picture,finish}=primitives(root)
 const rand=seedRandom(4621+t)
 const {wood,rim,light,wall,panel,trim,dark}=palettes[t]||palettes[0]
 const books=[coral,0x6088a8,0xfcbf4c,0x76a992,0xe79095,0x997ac1,0x91cdb8,cream]
 const greens=[0x3f9b6d,0x72ba58,0x73b889,0x378168,0x97c758]
 const flowerColors=[0xff8782,0xffce49,0xffedb4,0xf59ab0]
 function plant(x,y,z,s,pot=0xd3724a,flower=false){
   const h=s*.43
   cyl(x,y+h*.48,z,s*.203,h*.96,pot,s*.288)
   cyl(x,y+h*.927,z,s*.318,s*.091,pot)
   cyl(x,y+h*1.04,z,s*.274,s*.021,0x643d2d)
   for(let i=0;i<7;i++){
    let a=i*tau/7+.15,dx=s*cos(a)*.262, dz=s*sin(a)*.212
    let l=s*(.31+.16*rand())
    rod([x,y+h,z],[x+dx,y+h+l,z+dz],.016*s,0x3f7848)
    ball(x+dx,y+h+l,z+dz,.14*s,l*.58,s*.087,greens[i%5],-.8*cos(a))
   }
   if(flower)for(let i=0;i<3;i++){
    let fx=x+(i-1)*.197*s,fy=y+s*(1.18-Math.abs(i-1)*.18),fz=z+.112*s
    rod([x,y+h,z],[fx,fy,fz],.014*s,dark)
    for(let j=0;j<5;j++){
     const a=j*tau/5
     ball(fx+.071*s*sin(a),fy+.071*s*cos(a),fz,s*.062,s*.099,s*.046,flowerColors[i],-a)
    }
    ball(fx,fy,fz+.045*s,s*.058,s*.058,s*.057,yellow)
   }
 }
 function vine(x,y,z,amount=7,dir=1){
   let prev=[x,y,z]
   for(let i=0;i<amount;i++){
    const pt=[x+.11*dir*sin(i*.81),y-.195*(i+1),z+.017*sin(i*5)]
    rod(prev,pt,.018,0x609248);prev=pt
    let k=i%2?1:-1
    ball(pt[0]+k*.109,pt[1],pt[2]+.025,.096,.182,.041,greens[(i+1)%5],k*.92)
   }
 }
 function library(x,y,z,n,s=1){
   for(let i=0;i<n;i++){
    let w=.147*s,h=(.61+rand()*.305)*s,c=books[Math.floor(rand()*books.length)]
    box(x,y+h*.5,z,w,h,.403*s,c,.014)
    box(x,y+.108*s,z+.205*s,w*.91,.032*s,.014,cream)
    box(x,y+h-.126*s,z+.205*s,w*.87,.046*s,.014,light)
    x+=w+.019*s
   }
 }
 function stack(x,y,z,n,w=.74){
   for(let i=0;i<n;i++){
    const c=books[(i+1)%books.length]
    local(x,y+.07+i*.136,z,0,(i%2?-.16:.09),0,()=>{
      box(0,0,0,w,.124,.42,c,.018)
      box(0,0,.202,w*.92,.078,.023,cream)
    })
   }
 }
 function crayons(x,y,z,s){
   cyl(x,y+s*.31,z,s*.24,s*.62,sea,s*.294)
   cyl(x,y+.59*s,z,.313*s,.089*s,light)
   cyl(x,y+.641*s,z,.245*s,.024*s,ink)
   for(let j=0;j<6;j++){
     local(x+(j-2.5)*s*.074,y+s*.595,z+(j%2?-.08:.08)*s,0,0,(-j+2.5)*.126,()=>{
      const h=s*(.44+rand()*.42)
      cyl(0,h*.45,0,s*.057,h,books[j],s*.057,0,6)
      cyl(0,h+.025*s,0,s*.06,.144*s,cream,.011*s,0,6)
      cyl(0,h+.093*s,0,s*.023,.057*s,books[j],0,0,6)
     })
   }
 }
 function chest(x,y,z,w,h,n){
   const d=.83
   box(x,y+h/2,z,w,h,d,wood,.044)
   box(x,y+h-.021,z,w+.147,.133,d+.108,light,.037)
   box(x,y+.091,z,w+.033,.124,d+.046,rim,.019)
   for(let j=0;j<n;j++){
     let xx=x+w*((j+.5)/n-.5)
     box(xx,y+h*.514,z+.438,w/n-.079,h-.267,.068,panel,.034)
     box(xx,y+h*.514,z+.477,w/n-.206,h-.397,.025,t===1?dark:trim,.013)
     ball(xx,y+h*.514,z+.531,.082,.082,.071,brass,0,1)
   }
 }
 function cabinet(x,w,h=3.947){
   const z=.572
   box(x,h*.5,.194,w-.112,h-.05,.127,dark,.018)
   for(let k of [-1,1])box(x+(w/2-.072)*k,h*.5,z,.144,h,.852,wood,.032)
   for(let j=0;j<=3;j++)box(x,.871+j*.994,z,w,.104,.84,j===3?light:wood,.021)
   box(x,3.944,z,w+.157,.143,.94,wood,.044)
   chest(x,0,z,w,.841,2)
   library(x-w*.5+.259,.926,z+.134,5,.91)
   stack(x+.432,.926,z+.153,3,.75)
   stack(x-.421,1.923,z+.172,4,.72)
   library(x+.098,1.923,z+.136,5,.899)
   library(x-w*.5+.262,2.917,z+.127,5,.98)
   box(x+.501,3.228,z+.089,.706,.61,.57,panel,.042)
   box(x+.501,3.514,z+.089,.736,.12,.623,light,.017)
   box(x+.501,3.219,z+.38,.382,.148,.039,cream,.019)
   box(x+.501,3.216,z+.404,.22,.025,.014,rim)
 }
 function swags(width,y,z,count,stars=false){
   let prev=[-width/2,y,z]
   for(let i=1;i<=count;i++){
    const next=[-width/2+width*i/count,y-.413*4*(1-i/count)*i/count,z]
    rod(prev,next,.016,stars?brass:rim)
    let u=(prev[0]+next[0])/2,v=(prev[1]+next[1])/2
    if(stars){
      let l=i%3===1?.36:.135
      rod([u,v,z],[u,v-l,z],.012,brass)
      if(i%2)polygon(u,v-l-.034,z,arcStar(.164),.062,0xffdc76,.12*sin(i*3),2)
      else ball(u,v-l,z,.075,.095,.073,0xffefbd,0,2)
    }else{
      let rw=width/count*.39
      polygon(u,v-.006,z,[[0,-.414],[-rw,0],[rw,0]],.04,[coral,yellow,sea,0xe19fb4,0x87b17b][i%5],Math.atan2(next[1]-prev[1],next[0]-prev[0]))
    }
    prev=next
   }
 }
 // Thick stepped plinth, solid rear and left walls, matching edge caps.
 box(-.077,-.259,-.059,10.333,.43,7.046,rim,.084)
 box(-.077,-.094,-.064,10.239,.161,6.997,light,.044)
 box(-.077,-.026,-.064,10.171,.05,6.943,t===1?0x6a5e8a:wood)
 picture(0,0,0,10,6.8,floorMap(t),0,-PI/2)
 box(-.063,2.843,-3.498,10.325,5.696,.199,wall,.018)
 box(-5.098,2.843,.024,.199,5.696,6.882,wall,.018)
 for(let side=0;side<2;side++){
  const w=side?6.8:10
  local(side?-5:0,0,side?0:-3.4,0,side?PI/2:0,0,()=>{
   box(0,5.669,-.082,w+.255,.157,.304,wood,.029)
   box(0,5.501,.003,w,.126,.145,light,.022)
   for(let k of [-1,1]){
    box(k*w/2,2.81,-.047,.177,5.621,.273,rim,.02)
    box(k*(w/2-.09),2.81,.034,.071,5.508,.124,light)
   }
   const n=side?13:19
   for(let j=0;j<n;j++)box(w*((j+.5)/n-.5),.647,.046,w/n-.012,1.294,.098,panel,.017)
   box(0,1.28,.077,w,.123,.177,trim,.019)
   box(0,.109,.087,w,.217,.192,rim,.018)
   box(0,.244,.09,w,.064,.201,light,.01)
  })
 }
 for(let k of [-1,1])box(k*4.89,.025,0,.13,.051,6.8,wood,.016)
 box(0,.023,3.353,9.929,.048,.094,wood,.009)
 function pane(x,y,w,h,cols,rows,glazing=true){
   picture(x,y,.112,w,h,landscape(t),1)
   for(let i=0;i<=cols;i++){
    let border=i===0||i===cols
    box(x-w/2+i*w/cols,y,.171,border?.138:.075,h+.111,.126,border?wood:trim,.015)
   }
   for(let i=0;i<=rows;i++){
    let border=i===0||i===rows
    box(x,y-h/2+i*h/rows,.165,w+.13,border?.137:.071,.153,border?wood:trim,.015)
   }
   if(glazing)box(x,y-h/2-.074,.292,w+.38,.137,.575,trim,.031)
 }
 function curtain(x,k){
   for(let i=0;i<8;i++){
    let a=(i/7-.5),b=[x+a*1.03,4.964,.387+i%2*.09],q=[x+.195*k+a*.49,2.658,.431+i%2*.066],e=[x+.185*k+a*.702,1.433-.089*cos(a*PI*2),.461+i%2*.089]
    let c=i%2===0?0xe78873:0xf5aa91
    rod(b,q,.117,c);rod(q,e,.117,c)
    ball(...b,.125,.172,.12,c)
    if(i%2===1)ball(...e,.117,.055,.109,cream)
   }
   box(x+.194*k,2.656,.491,.752,.179,.322,0xffdc88,.064,-k*.067)
   for(let u of [-1,1])ball(x+.195*k+u*.129,2.654,.699,.167,.11,.062,trim,u*.252)
   ball(x+.196*k,2.655,.742,.085,.081,.074,brass)
 }
 function workshop(){
  cabinet(-3.627,2.171)
  plant(-3.979,4.026,.523,.895,sea,true);stack(-3.03,4.026,.614,2,.68)
  pane(.912,3.123,5.678,3.314,4,2)
  rod([-2.738,5.137,.381],[4.556,5.137,.381],.042,rim,1)
  for(let x of [-2.741,4.561])ball(x,5.137,.381,.101,.104,.104,brass,0,1)
  curtain(-1.772,-1);curtain(3.568,1)
  chest(.872,.003,.633,5.964,1.061,5)
  plant(-1.52,1.131,.679,.853,trim,true)
  stack(-.708,1.131,.738,2,.589);crayons(2.059,1.139,.841,.689)
  plant(3.147,1.131,.677,.983,0xf29b46,false)
  // Bright traditional mantel alarm clock.
  const cx=.392,cy=1.726
  disk(cx,cy,.86,.522,.327,sea)
  disk(cx,cy,1.031,.431,.051,cream)
  ring(cx,cy,1.061,.435,.019,brass,1)
  for(let i=0;i<12;i++)disk(cx+.355*sin(i*PI/6),cy+.355*cos(i*PI/6),1.06,.022,.016,ink,0,9)
  rod([cx,cy,1.081],[cx-.169,cy+.091,1.081],.027,ink);rod([cx,cy,1.081],[cx+.163,cy+.258,1.081],.021,ink)
  disk(cx,cy,1.099,.049,.03,coral)
  for(let k of [-1,1]){
   ball(cx+k*.366,cy+.44,.857,.232,.137,.153,coral,-k*.594)
   rod([cx+k*.194,cy-.396,.857],[cx+k*.295,cy-.583,.857],.057,dark)
  }
  // Hanging plant suspended against the window frame.
  vine(4.499,4.569,.333,11);plant(4.496,4.325,.332,.629,sea)
  box(4.496,4.25,.334,.823,.145,.583,light,.018)
 }
 function pegboard(){
   box(0,3.162,.132,5.809,3.118,.194,wood,.08)
   box(0,3.162,.237,5.572,2.898,.038,0xe8b87d,.045)
   for(let i=0;i<17;i++)for(let j=0;j<8;j++)disk((i-8)*.315,3.17+(j-3.5)*.342,.256,.032,.011,0xbc8150,0,7)
   box(-1.241,2.221,.491,2.838,.126,.605,rim,.027)
   crayons(-2.011,2.3,.557,.853);plant(-.863,2.301,.494,.79,cream)
   for(let j=0;j<3;j++){
    let x=-1.92+j*.783
    disk(x,4.049,.338,.268,.127,[coral,sea,yellow][j]);disk(x,4.049,.408,.098,.062,cream)
   }
   local(.841,3.296,.334,0,0,.245,()=>{
    for(let k of [-1,1]){
     ring(.17*k,.612,.035,.154,.051,coral)
     rod([.17*k,.453,.006],[-.18*k,-.647,.006],.047,0x99adba,1)
    }
    disk(0,0,.054,.07,.057,yellow)
   })
   box(1.904,3.294,.329,.326,2.003,.111,0xffd569,.018,-.09)
   for(let i=-7;i<=7;i++)box(1.827+.09*i*.123,3.294+i*.123,.397,i%3===0?.141:.073,.019,.012,rim)
   swags(6.04,5.336,.499,11)
 }


 function telescope(){
   // Three honey-coloured legs and a brass tilt head, all inside the rear strip.
   const x=3.549,y=1.912,z=.716
   for(let [sx,sz] of [[-.69,.451],[.665,.463],[.052,-.417]]){
     rod([x,y,z],[x+sx,.117,z+sz],.071,wood)
     rod([x+sx*.926,.255,z+sz*.926],[x+sx,.049,z+sz],.083,brass,1)
   }
   cyl(x,y,z,.226,.169,brass,.17,1)
   cyl(x,y+.181,z,.095,.222,dark)
   local(x,y+.466,z,0,.093,.503,()=>{
     for(let [a,b,r,c] of [[-1.193,-.682,.123,rim],[-.72,.086,.213,0xb67e54],[.047,1.046,.278,0x5966ad],[-1.227,-1.141,.151,brass],[-.744,-.627,.239,brass],[.046,.164,.317,brass],[.947,1.169,.323,brass],[1.164,1.186,.274,dark]])rod([a,0,0],[b,0,0],r,c,c===brass?1:0,24)
     disk(0,-.14,.31,.119,.12,brass,1)
   })
 }
 function moonroom(){
   for(let j=-10;j<=10;j++){
    const x=j*.455
    box(x,3.421,.007,.022,4.02,.027,0x414f84)
   }
   cabinet(-3.663,2.19)
   const x=-3.65
   cyl(x,4.083,.593,.36,.13,light,.32,1)
   rod([x,4.087,.593],[x,4.569,.593],.041,brass,1)
   ball(x,4.663,.593,.441,.441,.441,0x6087b3)
   ring(x,4.659,.593,.497,.028,brass,1)
   local(x,4.663,.593,0,0,-.341,()=>{local(0,0,0,1.248,0,0,()=>ring(0,0,0,.512,.038,cream))})
   const sx=.036,sy=3.172,r=1.898
   disk(sx,sy,.099,r+.218,.112,rim,0,72)
   picture(sx,sy,.166,2*r,2*r,landscape(1),2)
   ring(sx,sy,.205,r+.094,.122,wood);ring(sx,sy,.267,r+.009,.049,brass,1)
   for(let i=0;i<16;i++){let a=i*PI/8;disk(sx+(r+.137)*cos(a),sy+(r+.137)*sin(a),.337,.043,.044,light,1,9)}
   // Backdrop rail, old star atlas and a small orrery.
   chest(.04,0,.642,4.196,.852,3)
   stack(-1.098,.921,.759,3,.865)
   stack(.071,.921,.712,2,.807)
   cyl(1.202,.969,.715,.311,.101,brass,.29,1)
   cyl(1.202,1.246,.715,.032,.49,brass,.033,1)
   ball(1.202,1.513,.715,.216,.216,.216,0xffbe54,0,2)
   local(1.202,1.513,.715,1.41,0,.22,()=>ring(0,0,0,.475,.018,brass,1))
   ball(.738,1.415,.715,.119,.119,.119,0x92bde5);ball(1.648,1.617,.715,.118,.118,.118,coral)
   telescope()
   for(let i=0;i<24;i++){
    let x=2.299+rand()*2.49,y=1.52+3.56*rand()
    polygon(x,y,.071,arcStar(rand()*.084+.04,4,.281),.028,i%3===0?0xffdf86:0x9aaee6,i*1.8,2)
   }
   local(3.561,4.047,.387,0,0,-.268,()=>{
    rod([0,.517,0],[.36,1.31,0],.011,brass)
    ball(0,0,0,.557,.557,.547,0xea8867)
    local(0,0,0,1.29,0,0,()=>ring(0,0,0,.813,.063,0xffca6a,1))
    ball(0,.125,.012,.56,.103,.542,0xf6b774)
    ball(0,-.118,.009,.561,.067,.536,0xffc987)
   })
   swags(9.78,5.581,.74,20,true)
 }
 function skywall(){
   box(-.121,3.211,.122,5.13,3.253,.162,light,.045)
   box(-.121,3.211,.218,4.871,3.011,.047,0x22274f,.027)
   for(let i=0;i<81;i++){
    const x=4.615*rand()-2.417,y=rand()*2.67+1.892
    disk(x,y,.255,.011+rand()*.021,.013,0xa5b4ed,2,7)
   }
   const constellation=[[-2.025,3.833],[-1.201,4.081],[-.758,3.652],[.018,3.698],[.543,2.993],[1.486,3.272],[1.795,3.964],[.018,3.698]]
   for(let i=0;i<constellation.length;i++){
    let [x,y]=constellation[i]
    if(i)rod([...constellation[i-1],.276],[x,y,.276],.019,0x9ba9d7)
    polygon(x,y,.298,arcStar(.149,i%2?5:4),.028,0xffdf88,.21*i,2)
   }
   for(let k=0;k<5;k++){
    disk(-1.626+k*.79,2.393,.291,.251,.069,cream)
    if(k!==2)disk(-1.626+k*.79-.091*(2-k),2.42,.339,.235,.008,0x22274f)
   }
   swags(6.08,5.371,.55,10,true)
 }
 function greenhouse(){
   pane(0,3.396,9.253,3.948,7,3)
   for(let j=-3;j<=3;j++){
     const x=j*1.322
     for(let k of [-1,1])rod([x,5.31,.29],[x+k*.624,4.101,.29],.036,rim)
   }
   chest(-1.727,0,.641,5.786,1.061,5)
   for(let [x,s,c,f] of [[-4.113,1.01,cream,false],[-3.353,.77,0xfc9a63,true],[-2.521,1.29,0xbc6346,false],[-1.686,.852,cream,true],[.303,.794,sea,true]])plant(x,1.126,.667,s,c,f)
   // Round watering can with a bent handle, socket and spray rose.
   local(-.716,1.123,.795,0,-.145,0,()=>{
     cyl(0,.289,0,.351,.543,sea,.333)
     cyl(0,.576,0,.365,.061,dark)
     ring(-.339,.337,0,.259,.051,sea)
     rod([.211,.155,0],[.73,.762,0],.077,sea)
     rod([.671,.705,0],[.785,.831,0],.126,brass)
   })
   for(let k of [-1,1])box(3.109+1.242*k,1.479,.673,.128,2.961,.603,light,.025)
   for(let j=0;j<3;j++){
    const y=.422+j*1.123
    box(3.121,y,.677,2.949,.164,.751,wood,.025)
    for(let k=-1;k<=1;k++)plant(3.121+.758*k,y+.087,.714,.641+rand()*.31,[cream,0xe28b55,0x98b470][(j+k+2)%3],(k+j)%2===0)
   }
   vine(4.442,2.758,1.053,8,-1)
   for(let [x,y] of [[-3.882,3.73],[-1.458,3.881],[.97,3.627]]){
    for(let k of [-1,1])rod([x,5.507,.568],[x+.357*k,y+.311,.568],.019,0xaa7946)
    cyl(x,y+.165,.568,.229,.34,0xdf9659,.392)
    cyl(x,y+.326,.568,.418,.086,0xbd7245)
    vine(x-.123,y+.337,.983,7);vine(x+.154,y+.341,.976,4,-1)
    for(let i=0;i<5;i++)ball(x+.13*(i-2),y+.444,.591,.135,.287,.081,greens[i],(2-i)*.5)
   }
 }
 function conservatorySide(){
    pane(0,3.34,6.145,3.78,4,2)
    for(let j=-3;j<=3;j+=2){
     let x=.776*j
     rod([x-.742,3.369,.211],[x,5.144,.211],.037,rim)
     rod([x+.742,3.369,.211],[x,5.144,.211],.037,rim)
    }
    for(let [x,s] of [[-2.49,.67],[-1.723,.562],[-.9,.79],[1.063,.69],[2.167,.621]])plant(x,1.462,.365,s,cream,x>0)
    for(let i of [-1,1])vine(i*2.9,5.4,.36,12,i)
    box(-.192,1.029,.323,1.628,.118,.31,rim,.021)
    for(let k of [-1,1]){
     rod([k*.374-.231,.376,.337],[k*.374-.231,.994,.337],.044,wood)
     if(k<0)polygon(k*.374-.231,.431,.361,[[-.165,.178],[.165,.178],[.139,-.081],[0,-.237],[-.139,-.081]],.063,sea)
     else for(let j=-1;j<=1;j++)rod([.134+j*.101,.58,.339],[.134+j*.144,.263,.339],.031,dark)
    }
 }
 local(0,0,-3.4,0,0,0,[workshop,moonroom,greenhouse][t])
 local(-5,0,0,0,PI/2,0,[pegboard,skywall,conservatorySide][t])
 finish();return root
}
