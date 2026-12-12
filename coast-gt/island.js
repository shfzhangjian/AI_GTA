import * as T from 'three'
import {tracks,clamp} from './tracks.js'
import {addScenery,atmospheres} from './scenery.js'
import {buildCity} from './city.js'
import {buildBridges,buildTunnels,tunnelRoadColor} from './structures.js'
import {ribbon} from './render-resources.js'
import {localWeather,wetGrip,visibilityPace} from './weather.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const {cos,sin,abs,floor,PI}=Math
let seed=1189
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
const range=(a,b)=>a+(b-a)*rand()
function canvas(w,h,fn){
 let cv=document.createElement('canvas');cv.width=w;cv.height=h;fn(cv.getContext('2d'),w,h)
 let t=new T.CanvasTexture(cv);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;t.colorSpace=T.SRGBColorSpace;return t
}
function grain(c,w,h,ground){
 let m=c.createImageData(w,h),data=m.data,levels=[]
 for(let n=4;n<=(ground?512:128);n*=2){
  let layer=Float32Array.from({length:n*n},()=>rand()-.5)
  levels.push((x,y)=>{
    let s=x*n/w,t=y*n/h,i=floor(s),j=floor(t),u=s-i,v=t-j
    let a=j*n,b=(j+1)%n*n,l=(i+1)%n
    return (layer[a+i]*(1-u)+layer[a+l]*u)*(1-v)+(layer[b+i]*(1-u)+layer[b+l]*u)*v
  })
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  let i=(y*w+x)*4,f=rand()-.5,g=0
  for(let l of levels)g+=l(x,y)
  let n=ground?146+36*g+38*f:92+8*g+31*f+rand()**8*23
  if(ground)n-=Math.max(0,1-abs(g-.16)*7)*21
  data[i]=n+(ground?10:0);data[i+1]=n+2;data[i+2]=n+(ground?-9:8);data[i+3]=255
 }
 c.putImageData(m,0,0)
}
function tarmac(){
 return canvas(1024,2048,(c,w,h)=>{
  grain(c,w,h,false)
  for(let i=0;i<1250;i++){
   let x=rand()*w
   c.fillStyle='rgba(18,23,24,'+rand()*.118+')';c.fillRect(x,range(-100,h),range(.5,3),range(20,490))
  }
  for(let i=0;i<82;i++){
   let x=range(90,w-90),y=range(0,h)
   c.beginPath();c.moveTo(x,y)
   for(let j=0;j<9;j++){x+=range(-8,9);y+=range(-3,13);c.lineTo(x,y)}
   c.strokeStyle='rgba(28,25,23,.22)';c.lineWidth=range(.3,1.8);c.stroke()
  }
  for(let x of [0,225,365,655,795,w]){
   let g=c.createLinearGradient(x-73,0,x+73,0)
   g.addColorStop(0,'rgba(10,13,21,0)');g.addColorStop(.5,'rgba(10,13,21,'+(x===0||x===w?.4:.24)+')');g.addColorStop(1,'rgba(10,13,21,0)');c.fillStyle=g;c.fillRect(x-73,0,146,h)
  }
  c.fillStyle='#e9e3cf';for(let i of [2,w-14])c.fillRect(i,0,12,h)
  for(let i=0;i<h;i+=512){c.fillStyle='#ddd8c4';c.fillRect(506,i,12,210)}
  for(let j=0;j<1100;j++){c.fillStyle='rgba(44,44,48,.36)';c.fillRect([2,506,w-14][j%3]+rand()*12,rand()*h,range(1,2),range(1,7))}
 })
}
const mtl=(map,other={})=>new T.MeshLambertMaterial({map,side:T.DoubleSide,...other})
export function buildWorld(scene,trees,track=tracks[0]){
 const {L,strip,point}=track,coast=track.id==='coast',desert=track.id==='canyon'
 const urban=track.id==='city'||track.id==='metro'
 const tunnel=track.tunnels.length>0,bridge=track.id==='bridge'
 const rural=!urban&&!tunnel&&!bridge
 seed=coast?1189:desert?3947:6143
 let fixed=new T.Group();scene.add(fixed)
 const asphalt=mtl(tarmac(),{vertexColors:tunnel}),rockTex=canvas(1024,1024,(c,w,h)=>grain(c,w,h,true))
 const wetRoad=new T.Group();wetRoad.visible=false;fixed.add(wetRoad)
 const waterMask=canvas(128,256,(ctx,w,h)=>{
  ctx.fillStyle='#757575';ctx.fillRect(0,0,w,h)
  for(let i=0;i<27;i++){
   const x=(i*83+17)%w,y=(i*113+29)%h,radius=6+(i*41)%14,patch=ctx.createRadialGradient(x,y,0,x,y,radius)
   patch.addColorStop(0,'#efefef');patch.addColorStop(1,'#75757500')
   ctx.fillStyle=patch;ctx.fillRect(x-radius,y-radius,radius*2,radius*2)
  }
 })
 const sheen=new T.MeshStandardMaterial({map:asphalt.map,alphaMap:waterMask,color:0x5d7180,roughness:.16,
  metalness:.53,envMapIntensity:1.48,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,
  vertexColors:tunnel,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})

 const rock=mtl(rockTex,{vertexColors:true,flatShading:true})
 const steel=mtl(canvas(32,128,(c,w,h)=>{
  let g=c.createLinearGradient(0,0,0,h)
  ;['#ebebdf','#aaa99e','#676664','#838b91','#dee3e4','#595e62','#a1abae','#ccccbf','#393e45'].forEach((col,j)=>g.addColorStop(j/8,col))
  c.fillStyle=g;c.fillRect(0,0,w,h)
 }))
 const shoulder=mtl(rockTex,{color:atmospheres[track.id]?.shoulder??0x9b8e7b}),curb=mtl(canvas(128,256,(c,w,h)=>{
  c.fillStyle='#f3efe9';c.fillRect(0,0,w,h);c.fillStyle='#d32a20';c.fillRect(0,0,w,h/2)
  for(let i=0;i<2700;i++){c.fillStyle='rgba(36,20,10,.19)';c.fillRect(rand()*w,rand()*h,2,rand()*4)}
  c.fillStyle='#0004';c.fillRect(0,0,10,h);c.fillRect(118,0,10,h)
 }))
 const paint=mtl(null,{color:0xf2ede0})
 const sidewalk=mtl(rockTex,{color:0xaeb3b9})
 const sidewalkEdge=mtl(null,{color:0xaaa9a0})
 const light=mtl(null,{color:0xefdcaf,emissive:0xffce83,emissiveIntensity:1.2})
 const banner=mtl(canvas(2048,256,(c,w,h)=>{
  c.fillStyle='#12161c';c.fillRect(0,0,w,h);c.fillStyle='#ffda16'
  for(let j=0;j<4;j++){c.beginPath();let x=j*94;c.moveTo(x+95,0);c.lineTo(x+160,0);c.lineTo(x+66,256);c.lineTo(x,256);c.fill()}
  c.fillStyle='#fffefa';c.font='italic 1000 176px Helvetica, Arial';c.textAlign='center';if(coast){c.fillText('COAST',917,190);c.fillStyle='#ffce00';c.fillText('GT',1375,190)}
  else{c.font='bold 129px sans-serif';c.fillText(track.name,1030,173)}
  for(let x=0;x<7;x++)for(let y=0;y<5;y++)if((x+y)%2===0)c.fillRect(w-(x+1)*52,y*52,52,52)
 }))
 const flag=mtl(canvas(128,512,(c,w,h)=>{
  c.fillStyle='#ffca02';c.fillRect(0,0,w,h);c.fillStyle='#191f23';c.translate(93,256);c.rotate(-PI/2);c.font='italic 1000 74px Arial';c.textAlign='center';c.fillText('COAST GT',0,0)
 }))
 const checker=mtl(canvas(256,256,c=>{c.fillStyle='#fbf5eb';c.fillRect(0,0,256,256);c.fillStyle='#121217';c.fillRect(0,0,128,128);c.fillRect(128,128,128,128)}))
 const arrows=[-1,1].map(a=>mtl(canvas(256,192,(c,w,h)=>{
  c.fillStyle='#181b1d';c.fillRect(0,0,w,h);c.fillStyle='#ffd62c';c.translate(128,96);c.scale(a,1)
  c.beginPath();c.moveTo(-91,-85);c.lineTo(0,-85);c.lineTo(92,0);c.lineTo(0,85);c.lineTo(-91,85);c.lineTo(0,0);c.fill()
 })))
 const mark=[50,100,150].map(n=>mtl(canvas(256,144,(c,w,h)=>{c.fillStyle='#e3e3dc';c.fillRect(0,0,w,h);c.fillStyle='#13181b';c.font='bold 111px Arial';c.textAlign='center';c.fillText(n,128,115)})))
 const forest=new T.MeshBasicMaterial({map:trees,alphaTest:.485,vertexColors:true,side:T.DoubleSide})
 const boxmat=mtl(null,{vertexColors:true})
 for(let start=0;start<L;start+=128){
  const block=new T.Group(),n=Math.min(128,L-start)
  const groups=new Map()
  function part(mat,g,color){
   if(color){
    let col=new T.Color(color),arr=[]
    for(let i=0;i<g.attributes.position.count;i++)arr.push(col.r,col.g,col.b)
    g.setAttribute('color',new T.Float32BufferAttribute(arr,3))
   }
   if(!groups.has(mat))groups.set(mat,[])
   groups.get(mat).push(g)
  }
  function box(s,d,y,w,h,l,color,rot=0){
   let p=point(s,d,y)
   let g=new T.BoxGeometry(w,h,l);g.rotateZ(strip(s).bank);g.rotateX(strip(s).h);g.rotateY(-p.yaw+rot);g.translate(p.x,p.y,p.z)
   part(boxmat,g,color)
  }
  function plane(mat,s,d,y,w,h,r=0,flat=false){
   let p=point(s,d,y),g=new T.PlaneGeometry(w,h)
   if(flat)g.rotateX(-PI/2)
   g.rotateZ(strip(s).bank).rotateX(strip(s).h).rotateY(-p.yaw+r).translate(p.x,p.y,p.z)
   part(mat,g)
  }
  function tree(s,d,y,H,k){
   let p=point(s,d,y-.3),base=rand()*PI
   let scale=range(.77,1.13),c=new T.Color(scale,scale,scale)
   for(let i=0;i<2;i++){
    let g=new T.PlaneGeometry(H*1.05,H),uv=g.attributes.uv
    for(let j=0;j<4;j++)uv.setXY(j,(k%2)*.5+.006+uv.getX(j)*.488,(1-floor(k/2))*.5+.009+uv.getY(j)*.483)
    g.rotateY(base+i*PI/2).translate(p.x,p.y+H*.485,p.z)
    part(forest,g,c)
   }
  }
  const roadBands=tunnel?4:1
  const pavement=ribbon(block,asphalt,n,roadBands,(i,j)=>{
   const s=start+i,u=j/roadBands,d=12.8*u-6.4
   return [point(s,d),u,s/25.6,tunnel?tunnelRoadColor(track,s,d):null]
  })
  let wetGeometry=pavement.geometry
  if(tunnel){
   wetGeometry=wetGeometry.clone()
   const colors=pavement.geometry.getAttribute('color'),rgba=[]
   for(let i=0;i<colors.count;i++){
    const s=start+Math.floor(i/(roadBands+1))
    rgba.push(colors.getX(i),colors.getY(i),colors.getZ(i),1-.86*track.shelter(s))
   }
   wetGeometry.setAttribute('color',new T.Float32BufferAttribute(rgba,4))
  }
  const wetSurface=new T.Mesh(wetGeometry,sheen);wetSurface.receiveShadow=true;wetRoad.add(wetSurface)
  for(let a of [-1,1]){
   ribbon(block,shoulder,n,1,(i,j)=>[point(start+i,a*(6.39+3.65*j),-.018-j*.08),j,i/5])
   ribbon(block,curb,n,2,(i,j)=>{
    let s=start+i,v=clamp((abs(strip(s).k)-.001)*400,0,1)
    return [point(s,a*(6.398+j*(.075+.31*v)),j===1?.055:.009),j/2,s/3.5]
   })
   ribbon(block,steel,n,1,(i,j)=>[point(start+i,a*8.28,.386+j*.492),i,j],true)
   if(tunnel)ribbon(block,shoulder,n,2,(i,j)=>{
    const s=start+i
    return [point(s,a*[10,19,42][j],j===0?-.095:(11.8-strip(s).y)*[0,.72,1][j]),j,i/4]
   })
   if(urban){
    ribbon(block,sidewalk,n,2,(i,j)=>[point(start+i,a*[8.67,11.2,14.75][j],j===2?-.21:.06),j,i*.42])
    ribbon(block,sidewalkEdge,n,1,(i,j)=>[point(start+i,a*8.67,j*.16-.10),j,i])
    ribbon(block,shoulder,n,1,(i,j)=>{
     const s=start+i,h=strip(s).y
     return [point(s,a*(14.75+Math.max(4,h*1.8)*j),j?-h:-.21),j,i]
    })
   }
  }
  const cliff=s=>{
   const d=2*PI*s/L
   if(coast)return clamp(6.2+8*sin(s*.014)+4*cos(s*.027)+(s>735&&s<1110?7:0),1.7,22)
   if(desert)return 11+25*Math.abs(sin(3*d+.51))**2+8*cos(5*d)
   return 6+18*Math.abs(sin(2*d+.35))**2+7*Math.abs(sin(7*d))
  }
  if(rural){
  ribbon(block,rock,Math.ceil(n/3),9,(i,j)=>{
   let s=start+Math.min(n,i*3),h=cliff(s)
   let q=sin(s*1.37+j*72)*.55
   let d=9.04+[0,.79,1.45,2.18,2.59,3.6,5.5,9.65,18,33][j]+q*.8
   let y=[-1,.08,.18,.33,.53,.77,1,1.1,.97,-.4][j]*h+q*.94
   let green=j>=6||h<4
   const light=range(.72,1.12)
   const tint=desert?[.98,.48+(j%3)*.049,.30+(j%3)*.039]:
    green?coast?[.33,.425,.134]:[.26,.42,.19]:coast?[1,.93,.91]:[.79,.84,.72]
   return [point(s,-d,y),s/6,(y+d)/6,tint.map(channel=>channel*light)]
  },true)
  ribbon(block,rock,Math.ceil(n/3),4,(i,j)=>{
   let s=start+Math.min(n,i*3),h=sin(s*.024)+1
   const d=coast?[9,10,14,21,33]:[9,10,15,26,49]
   const y=coast?[-.39,-.23,-1.7-h,-12,-57]:[-.39,-.25,-1.6-h,-9,-58]
   return [point(s,d[j],y[j]),s/8,j*.7,desert?[.83,.49,.31]:j<3?[.29,.44,.146]:[.67,.6,.49]]
  })
  }
  for(let i=0;i<n;i++){
   let s=start+i,a=strip(s),bend=abs(a.k)
   if(s%4===0)for(let dir of [-1,1]){
    box(s,dir*8.42,.409,.167,1.021,.142,0x677074)
    if(s%12===0){
     box(s,dir*8.3,.999,.173,.238,.073,0xdde0dc)
     box(s,dir*8.3,1.01,.122,.08,.084,dir>0?0xdf3328:0xf1b533)
    }
   }
   if(s%7===0&&bend>.0086){
    let dir=a.k>0?1:-1
    box(s,-dir*8.63,1.104,.117,2.34,.124,0x555960)
    plane(arrows[dir===1?1:0],s,-dir*8.54,1.818,1.48,1.08,dir*.32)
   }
   if(urban&&s%34===8&&bend<.012)for(const dir of [-1,1]){
    box(s,dir*11.45,3.41,.19,7,.19,0x546074)
    box(s,dir*10.55,6.76,1.9,.13,.19,0x545f70)
    plane(light,s,dir*9.68,6.67,.77,.37,0,true)
    if(track.id==='city'||s%68===8)tree(s+8,dir*14,.02,range(5,9),s%3===0?0:1)
   }
   if(rural&&!desert&&s%5===0){
    tree(s+rand()*4,-range(15,19),cliff(s)*.87,range(6,15),rand()<.355?0:rand()<.6?3:1)
    if(rand()>.35)tree(s,-9.95,.23,range(1.22,2.64),2)
   }
   if(rural&&!desert&&s%6===0&&rand()<.61)tree(s,range(10.7,13),-.55,range(1.6,3.74),2)
   if(rural&&!desert&&s%11===0&&s>86&&s<L-64&&(sin(s*.039)>.4||rand()<.18)){
    tree(s,range(12.5,15),-2.95,range(8,18),rand()<.5?0:1)
   }
   if(desert&&s%19===0&&rand()<.7){
    const d=range(10.9,13.7),h=range(1.2,3.5),green=0x596644
    box(s,d,h*.38,.31,h,.32,green)
    box(s+range(-.2,.2),d+.31,h*.53,.72,.13,.19,green)
    box(s,d+.64,h*.61,.16,h*.27,.18,green)
    box(s,d-.32,h*.26,.58,.13,.16,green)
    box(s,d-.59,h*.36,.15,h*.24,.18,green)
   }
   if(tunnel&&s%8===4&&track.tunnels.every(({start,end})=>s<start-16||s>end+16)){
    for(const side of [-1,1]){
     tree(s+rand()*5,side*range(25,38),12-a.y,range(6,13),s%3===0?0:1)
     if(rand()>.38)tree(s,side*range(11.5,17),-.75,range(1.6,3.6),2)
    }
   }
   if(bridge&&s%12===4&&abs(a.z)>255){
    tree(s,range(22,32),3.01-a.y,range(7,12),s%5===0?0:1)
    tree(s,-range(21,42),3.01-a.y,range(7,13),s%3===0?3:0)
   }
   if((s<84||s>L-77||abs(s-L*.46)<58)&&s%(urban||bridge?24:12)===0){
    for(let dir of [-1,1]){
     box(s,dir*8.98,2.91,.067,6,.065,0xc2c2c5)
     plane(flag,s,dir*9.5,3.94,1.04,4,dir*-.85)
    }
   }
   if(urban&&s%289===141&&bend<.006){
    for(let j=-5;j<=5;j++)plane(paint,s,j*1.07,.025,.57,3.1,0,true)
   }
   if(s%9===0&&bend>.0068&&rand()<.65){
    let dir=a.k>0?1:-1
    for(let tr of [-.79,.79]){
     let h=range(.05,.155),m=new T.MeshBasicMaterial({transparent:true,opacity:h,depthWrite:false,color:0x080a0b,side:T.DoubleSide})
     ribbon(block,m,13,1,(i,j)=>[point(s+i,a.line*.6+tr+.174*j+dir*.008*(i-6)**2,.013),j,i])
    }
   }
  }
  for(let apex of track.apexes){
   for(let i=0;i<3;i++){
    let s=apex-50*(i+1)
    if(s<start||s>=start+n)continue
    let d=strip(apex).k<0?8.6:-8.6
    box(s,d,1.17,.082,2.53,.109,0x4c535b);plane(mark[i],s,d,2.24,1.78,1,-Math.sign(d)*.29)
   }
  }
  for(let s of [0,Math.round(L*.30),Math.round(L*.72)])if(s>=start&&s<start+n){
   for(let a of [-1,1]){
    box(s,a*8.85,3.697,.792,7.44,.738,0x1c2025)
    box(s,a*8.84,4.86,.844,.31,.853,0xffc800)
   }
   box(s,0,6.55,18.35,2.07,.716,0x1b1d21)
   plane(banner,s-.38,0,6.55,18.24,2.04)
   if(s===0){
    ribbon(block,checker,1,1,(i,j)=>[point(i*.81,12.8*j-6.4,.019),j*16,i])
    for(let i=0;i<6;i++){
     let dist=-4-i*8.2,d=i%2?2.25:-2.25
     plane(paint,dist+2.6,d,.023,2.9,.135,0,true)
     for(let a of [-1,1])plane(paint,dist+1.95,d+a*1.417,.022,.095,1.38,0,true)
    }
   }
  }
  for(let [m,gs] of groups){
   let o=new T.Mesh(mergeGeometries(gs),m);o.castShadow=m!==paint;o.receiveShadow=m!==forest
   block.add(o);for(let g of gs)g.dispose()
  }
  fixed.add(block)
 }
 // 海边帆船
 if(coast)for(let j=0;j<29;j++){
  let t=rand()*PI*2,r=range(495,725)
  const ship=new T.Group(),h=range(8,23)
  ship.position.set(-320+r*cos(t),.3,10+r*sin(t))
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,0,0,0,h,0,h*.45,0,0,-.6,0,0,-.6,h*.8,0,-h*.33,0,0],3));g.computeVertexNormals()
  ship.add(new T.Mesh(g,paint));ship.add(new T.Mesh(new T.BoxGeometry(h*.98,1.74,2.54),paint));ship.rotation.y=-t+1.57
  fixed.add(ship)
 }
 const animate=urban?buildCity(fixed,track):bridge?buildBridges(fixed,track):null
 if(tunnel)buildTunnels(fixed,track)
 if(rural)addScenery(fixed,track)
 const line=new T.Group();scene.add(line)
 let arrowsGeo=new T.BufferGeometry()
 arrowsGeo.setAttribute('position',new T.Float32BufferAttribute([-.6,0,.53,0,0,-.26,-.6,0,-.04,0,0,-.26,0,0,-.87,-.6,0,-.04,.6,0,.53,.6,0,-.04,0,0,-.26,0,0,-.26,.6,0,-.04,0,0,-.87],3))
 for(let i=0;i<24;i++){
  let o=new T.Mesh(arrowsGeo,new T.MeshBasicMaterial({color:0xfde727,transparent:true,depthWrite:false,side:T.DoubleSide,opacity:.53}));line.add(o)
 }
 return function update(c,show,time=0){
  animate?.(time)
  wetRoad.visible=c.weather.wet>.02
  sheen.opacity=c.weather.wet*.85
  line.visible=show
  for(let i=0;i<line.children.length&&show;i++){
   let s=Math.floor(c.s/4)*4+8+i*4,a=strip(s),p=point(s,a.line,.051),o=line.children[i]
   o.position.set(p.x,p.y,p.z);o.rotation.set(a.h,-p.yaw,a.bank,'YXZ')
   const weather=localWeather(c.weather,track.shelter(s))
   const safePace=Math.sqrt(c.spec.grip*wetGrip(c.spec,weather))*visibilityPace(weather)
   const limit=Math.min(a.limit,strip(s+10).limit,strip(s+20).limit)*safePace
   o.material.color.set(c.v>limit?0xff3620:c.v>limit*.845?0xffcf09:0x34efb1)
   o.material.opacity=.56*clamp((s-c.s-6)/9,0,1)*(1-i/24)**.42
  }
 }
}
