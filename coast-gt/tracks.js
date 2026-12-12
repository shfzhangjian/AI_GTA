import {CatmullRomCurve3, Vector3} from 'three'

export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),mix=(x,y,f)=>x+(y-x)*f,ang=x=>Math.atan2(Math.sin(x),Math.cos(x)),mod=(s,L)=>((s%L)+L)%L
const {sin,cos,abs,sqrt,atan2,min,max}=Math

const coast=[
 [0,23,70],[0,22,-55],[-6,19,-154],[-44,14,-236],[-125,10,-278],[-214,9,-275],[-291,11,-224],[-361,15,-210],[-438,21,-246],[-527,27,-274],[-610,33,-245],[-650,37,-178],[-639,41,-106],[-565,44,-64],[-457,40,-63],[-395,34,-18],[-395,28,47],[-460,23,100],[-534,22,158],[-549,21,235],[-490,19,301],[-391,15,333],[-313,15,329],[-235,18,279],[-165,22,285],[-90,24,322],[-30,25,305],[0,25,243],[0,24,154]
]

const maanshan=[
 [0,15,65],[0,14,-45],[-14,13,-143],[-55,16,-210],[-135,24,-242],[-203,32,-221],
 [-269,45,-248],[-333,47,-304],[-416,42,-305],[-479,33,-244],[-475,30,-168],[-433,26,-123],
 [-373,25,-91],[-367,20,-26],[-416,17,34],[-467,17,92],[-473,16,165],[-425,14,226],
 [-344,12,232],[-281,11,192],[-225,11,209],[-164,11,273],[-82,12,280],[-23,14,239],[0,15,154]
]
const canyon=[
 [0,21,88],[0,20,-36],[8,20,-170],[-30,25,-260],[-110,31,-290],[-176,39,-241],
 [-157,45,-165],[-207,52,-94],[-294,56,-125],[-337,56,-227],[-418,52,-306],[-538,46,-309],
 [-623,38,-239],[-645,30,-139],[-610,24,-58],[-534,19,-9],[-477,18,56],[-496,19,131],
 [-455,23,220],[-359,28,259],[-269,32,232],[-225,29,161],[-141,24,141],[-80,21,217],[-23,22,222]
]

const city=[
 [55,1.1,172],[-60,1.1,172],[-214,1.15,171],[-276,1.2,166],[-303,1.3,139],[-309,1.35,87],
 [-309,1.44,-30],[-308,1.53,-155],[-296,1.64,-196],[-257,1.65,-212],[-194,1.66,-214],
 [-56,1.73,-214],[88,1.78,-215],[206,1.76,-213],[258,1.73,-203],[286,1.7,-166],
 [294,1.68,-102],[329,1.57,-59],[379,1.46,-43],[406,1.34,-10],[405,1.25,56],
 [390,1.18,107],[352,1.12,127],[286,1.1,129],[241,1.1,151],[193,1.1,171],[138,1.1,172]
]

const metro=[
 [0,1.55,75],[0,1.6,-49],[0,1.65,-185],[5,1.7,-315],[34,1.88,-403],[98,2.03,-439],
 [179,2.21,-409],[212,2.78,-350],[208,3.54,-266],[256,5.04,-185],[335,6.48,-167],
 [397,7.77,-111],[401,7.46,-30],[369,6.11,28],[301,4.66,62],[272,3.67,124],
 [304,2.95,200],[293,2.28,269],[234,1.77,303],[157,1.64,297],[82,1.57,243],[25,1.54,206],[0,1.54,161]
]

const tunnel=[
 [0,15,160],[0,15,43],[0,16,-100],[-5,19,-239],[-33,22,-328],[-106,22,-376],
 [-205,24,-367],[-259,29,-300],[-264,33,-199],[-264,34,-65],[-264,31,65],
 [-289,25,156],[-243,20,243],[-150,16,284],[-59,15,272],[-9,15,227]
]

const bridge=[
 [100,5,350],[100,9,243],[100,22,140],[100,31,0],[100,22,-140],[100,9,-243],
 [98,5,-340],[62,4.8,-406],[-20,4.7,-428],[-140,4.9,-414],[-209,5,-363],
 [-224,9,-243],[-224,22,-140],[-224,31,0],[-224,22,140],[-224,9,243],
 [-220,5,346],[-183,4.8,414],[-100,4.7,442],[10,4.8,444],[76,4.9,412]
]

function circuit(info,controls){
 const spline=new CatmullRomCurve3(controls.map(p=>new Vector3(...p)),true)
 spline.arcLengthDivisions=6500
 const L=Math.round(spline.getLength())
 const road=Array.from({length:L},(_,i)=>spline.getPointAt(i/L))
 const strip=s=>road[mod(Math.round(s),L)]
 for(let i=0;i<L;i++){
  const a=strip(i-1),b=strip(i+1),p=road[i]
  p.yaw=atan2(b.x-a.x,a.z-b.z);p.h=(b.y-a.y)/2
  p.rx=cos(p.yaw);p.rz=sin(p.yaw)
 }
 for(let i=0;i<L;i++){
  const p=road[i]
  p.k=ang(strip(i+5).yaw-strip(i-5).yaw)/10
  p.bank=clamp(-ang(strip(i+18).yaw-strip(i-18).yaw)*.124,-.075,.075)
 }
 for(let i=0;i<L;i++){
  const p=road[i]
  p.line=clamp((strip(i-10).k+p.k+strip(i+10).k)*90-(strip(i-65).k+strip(i+65).k)*148,-3.7,3.7)
  p.limit=min(79,sqrt(11.6*info.grip/(abs(p.k)+.0003)))
 }
 function point(s,d=0,up=0){
  const i=Math.floor(s),k=s-i,a=strip(i),b=strip(i+1)
  return {x:mix(a.x,b.x,k)+mix(a.rx,b.rx,k)*d,y:mix(a.y,b.y,k)+mix(a.bank,b.bank,k)*d+up,z:mix(a.z,b.z,k)+mix(a.rz,b.rz,k)*d,yaw:a.yaw+ang(b.yaw-a.yaw)*k}
 }
 const x=road.map(p=>p.x),z=road.map(p=>p.z)
 const bounds={minX:min(...x),maxX:max(...x),minZ:min(...z),maxZ:max(...z)}
 const apexes=[]
 if(info.id==='coast')apexes.push(316,504,656,882,1094,1352,1597,1884,2183,2330)
 else for(let s=120;s<L-35;s++){
  const turn=abs(strip(s).k)
  if(turn>.007&&turn>=abs(strip(s-1).k)&&turn>=abs(strip(s+1).k)&&s-(apexes.at(-1)??0)>130)apexes.push(s)
 }
 const tunnels=(info.tunnels??[]).map(([start,end])=>({start,end}))
 function shelter(s){
  if(!tunnels.length)return 0
  const distance=mod(s,L)
  for(const {start,end} of tunnels){
   if(distance>start&&distance<end)return clamp(min(distance-start,end-distance)/9,0,1)
  }
  return 0
 }
 return {...info,L,road,strip,point,bounds,apexes,tunnels,shelter}
}

export const tracks=[
 circuit({id:'coast',name:'海湾环线',region:'滨海公路',weather:'晴',color:'#60c7fa',base:'#19354b',
  description:'海岸长直道接开阔高速弯，沿途可见帆船与海崖。',grip:1},coast),
 circuit({id:'maanshan',name:'马鞍山 · 采石矶',region:'安徽马鞍山',weather:'江雾',color:'#9ae2bc',base:'#203e38',
  description:'沿长江岸线驶过太白楼风格的楼阁，再穿过翠螺山崖与林间连续弯。',grip:.975},maanshan),
 circuit({id:'city',name:'马鞍山市区 · 雨山湖',region:'安徽马鞍山',weather:'蓝调夜景',color:'#b4c0ff',base:'#303865',
  description:'从湖南路发车，沿雨山湖穿过商圈、湖畔直道和路口弯。封闭街道赛。',grip:.99},city),
 circuit({id:'metro',name:'马鞍山 · 宁马线沿线',region:'安徽马鞍山',weather:'高架晨光',color:'#ff91a9',base:'#5b2b48',
  description:'与宁马线高架列车并行，从站台下方穿过，接上起伏的快速弯。',grip:1},metro),
 circuit({id:'canyon',name:'暮色峡谷',region:'红岩高原',weather:'日落',color:'#ffaf75',base:'#4d2d2a',
  description:'沙岩峭壁、陡坡和收紧的弯心。越过垭口后有一段高速下坡。',grip:.95},canyon),
 circuit({id:'tunnel',name:'峡岭隧道',region:'山地隧道',weather:'山间晨光',color:'#ffc786',base:'#443627',
  description:'穿过两座带灯带的山岭隧道。下雨时洞外路面更湿，出洞前记得提前刹车。',grip:.985,
  tunnels:[[103,406],[878,1143]]},tunnel),
 circuit({id:'bridge',name:'马鞍山 · 长江双桥',region:'安徽马鞍山 · 虚构赛道',weather:'江面晴光',color:'#7bded9',base:'#214253',
  description:'沿引桥爬上两座斜拉桥，在江心直道冲刺，再从两岸的回头弯折返。',grip:.995,
  bridges:[{start:116,end:588,towers:[241,458]},{start:1194,end:1668,towers:[1321,1537]}]},bridge)
]
export const trackById=id=>tracks.find(track=>track.id===id)??tracks[0]
export const trackDistance=track=>(track.L/1000).toFixed(2)+' km'

export function mapProjection(track,width,height,margin){
 const {minX,maxX,minZ,maxZ}=track.bounds
 const scale=min((width-margin*2)/(maxX-minX),(height-margin*2)/(maxZ-minZ))
 return {x:value=>width/2+(value-(minX+maxX)/2)*scale,z:value=>height/2+(value-(minZ+maxZ)/2)*scale}
}
export function traceMap(ctx,track,projection){
 ctx.beginPath()
 const start=track.road[0]
 ctx.moveTo(projection.x(start.x),projection.z(start.z))
 for(let i=5;i<track.L;i+=5){
  const p=track.road[i]
  ctx.lineTo(projection.x(p.x),projection.z(p.z))
 }
 ctx.closePath()
}

export function drawMapFeatures(ctx,track,projection){
 const sections=track.bridges??track.tunnels
 if(!sections.length)return
 ctx.save()
 ctx.lineWidth=5
 ctx.strokeStyle=track.bridges?'#5bf0ea':'#ffc36e'
 if(!track.bridges)ctx.setLineDash([8,5])
 for(const {start,end} of sections){
  const p=track.strip(start)
  ctx.beginPath();ctx.moveTo(projection.x(p.x),projection.z(p.z))
  for(let s=start+5;s<end;s+=5){
   const p=track.strip(s)
   ctx.lineTo(projection.x(p.x),projection.z(p.z))
  }
  const finish=track.strip(end)
  ctx.lineTo(projection.x(finish.x),projection.z(finish.z));ctx.stroke()
 }
 ctx.restore()
}
