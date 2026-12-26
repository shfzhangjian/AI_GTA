export const clamp=(x,l=0,h=1)=>Math.max(l,Math.min(h,x)),mix=(a,b,t)=>a+(b-a)*t
export function smooth(a,b,t){const f=clamp((t-a)/(b-a));return f*f*(3-2*f)}
export function random(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
export const suits=[
 {name:'猎隼',tag:'FALCON',type:'全能',color:'#ff5935',mass:88,area:1.62,drag:.078,k:.29,cl:1.03,roll:3.8,bank:.93,trim:.365},
 {name:'雨燕',tag:'SWIFT',type:'竞速',color:'#47d9ff',mass:90,area:1.36,drag:.063,k:.303,cl:1.04,roll:3.2,bank:1.045,trim:.42},
 {name:'金雕',tag:'EAGLE',type:'长航',color:'#ffcd39',mass:86,area:1.88,drag:.084,k:.226,cl:1.13,roll:2.55,bank:.75,trim:.323}
]
function profile(pts){
 return s=>{
 if(s<pts[0][0])return pts[0][1]
 for(let i=1;i<pts.length;i++){
 let [b,y,d]=pts[i];if(s<=b){
 let [a,x,c]=pts[i-1],u=(s-a)/(b-a),v=1-u
 return (1+2*u)*v*v*x+(1+2*v)*u*u*y+v*u*(v*c-u*d)*(b-a)
 }}
 return pts[pts.length-1][1]
 }}
export const path=profile([[0,2430,0],[300,2313,-.51],[950,2050,-.36],[1450,1790,-.44],[1970,1615,-.32],[2600,1360,-.39],[3150,1140,-.4],[3600,997,-.37],[3930,844,-.46],[4070,801,-.06],[4225,797,-.045],[4470,714,-.52],[4860,556,-.35],[5130,441,-.59],[5380,293,-.54],[5510,237,-.23],[5600,222,-.07],[5730,214,-.02],[5850,211,-.065],[5990,185,-.28],[6150,143,-.28],[6630,4,-.3]])
export const center=profile([[-500,0,0],[500,0,0],[1050,-62,0],[1620,91,0],[2200,-45,0],[2750,96,0],[3220,-30,-.22],[3560,-77,0],[3990,0,0],[4320,0,0],[4850,125,0],[5215,-18,0],[5445,36,0],[5870,36,0],[6090,22,-.13],[6280,0,0],[7200,0,0]])
const gap=profile([[-500,605,0],[0,530,0],[550,370,0],[930,210,0],[1270,38,0],[1610,15,0],[1850,36,0],[2010,94,0],[2260,57,0],[2530,19,0],[2810,43,0],[3150,133,0],[3500,58,0],[3880,28,0],[4070,44,0],[4220,65,0],[4600,31,0],[4870,27,0],[5190,75,0],[5550,135,0],[5910,115,0],[6190,90,0]])
export const width=profile([[-600,500,0],[0,355,0],[870,220,0],[1320,74,0],[1580,44,0],[1980,114,0],[2250,64,0],[2630,37,0],[3020,80,0],[3190,70,0],[3510,26,0],[3700,31,0],[4030,50,0],[4280,50,0],[4700,158,0],[5000,152,0],[5500,80,0],[6000,300,0],[7000,580,0]])
export const gates=[545,1020,1370,1650,1970,2250,2510,2780,3150,3490,3720,3930,4158,4500,4870,5220,5460,5700,5885]
export const zones=[[0,'云顶冰川','GLACIER'],[1120,'雪脊垭口','STORM PASS'],[1920,'冷杉林海','BLACK FOREST'],[2890,'回声峡谷','ECHO GORGE'],[3850,'穿山隧道','THE PORTAL'],[4340,'山麓小镇','ALPINE VILLAGE'],[4960,'云上都会','GRAND AVENUE'],[5990,'海角降落区','LANDING ZONE']]
export const zone=s=>zones.findLastIndex(z=>z[0]<=Math.max(0,s))
export const clearance=s=>path(s)-gap(s)
export const tunnel={x:0,y:799,s:4100,length:120,radius:18}
export const dt=1/120
export function spawn(gear=0){return {gear, x:0,y:2430,s:0,v:47,gamma:0,heading:0,roll:0,time:0,spin:0,load:0,chute:0,deploy:false,dive:0,stall:false,score:0,passed:0,topspeed:0,gate:0,combo:0,proximity:0}}
const {sin,cos,atan,exp,abs,sqrt}=Math
export function startRoll(p,dir){
 if(p.deploy||p.time<2.5||p.time<(p.rollStart??-5)+2.4)return
 p.rollStart=p.time
 p.rollSign=dir
}
export function step(p,input,h=dt){
 const k=suits[p.gear],g=9.81, {x,y,s,heading,gamma,v,time}=p
 const assist=input.assist,stick=input.turn||0,pitch=input.pitch||0
 const fall=smooth(.22,1.78,time), rho=1.225*exp(-Math.max(0,y)/9200)
 let wx=1.9*sin(s*.006)+1.1*sin(.027*s+time*.25),wy=.52*cos(s*.015)+.24*sin(s*.1)
 const forward=Math.max(8,cos(gamma)*v),approach=smooth(3930,4080,s)*(1-smooth(4220,4330,s))
 wx*=1-approach;wy*=1-approach
 if(p.deploy){
  p.chute=clamp(p.chute+h/1.85)
  const f=smooth(0,1,p.chute),dir=atan(-x/Math.max(22,6465-s))
  const cmd=stick?stick:assist?clamp((dir-heading)*2.2,-1,1):0
  p.roll+= (cmd*.49-p.roll)*h*2.45
  p.heading=clamp(heading+h*p.roll*1.02,-1.42,1.42)
  let vs=v*sin(gamma),hz=v*cos(gamma)
  const glide=assist&&6465>s?clamp(5.2*(6465-s)/Math.max(3,y-5.45),12.7,15.6):14.15
  hz+=(glide+pitch*3.3-hz)*(1-exp(-h*(.21+1.47*f)))
  vs+=h*(g*(1-f)+(5.2+pitch*1.65+abs(p.roll)*2-vs)*1.9*f)
  p.v=Math.hypot(hz,vs);p.gamma=Math.atan2(vs,hz)
  p.load=1+3.2*sin(p.chute*Math.PI)
 }else{
  const slope=(path(s-5)-path(s+30))/35
  // Velocity feedback commands lift. No direct changes to position or energy.
  const target=assist?atan(clamp(slope+(y-path(s))*.013+wy/forward,-.19,.92)):k.trim
  const command=clamp(target+pitch*(pitch>0?.55:.48),-.31,1.14)
  const lead=clamp(forward*1.38,55,100)
  const desired=atan((center(s+lead)-x)/lead-wx/forward)
  let bank=assist?clamp((desired-heading)*3.65,-1,1):0
  if(stick)bank=stick
  const prior=p.roll
  p.roll+=(bank*k.bank-p.roll)*(1-exp(-h*k.roll))*fall
  p.rollRate=mix(p.rollRate??0,(p.roll-prior)/h,1-exp(-h*10))
  p.rollLag=mix(p.rollLag??0,p.roll,1-exp(-h*4.8))
  p.turnLead=mix(p.turnLead??0,bank*k.bank*fall,1-exp(-h*11))
  const q=.5*rho*v*v*k.area/k.mass
  const need=(g*cos(gamma)+(gamma-command)*v*1.58)/Math.max(.58,cos(p.roll))
  const cl=clamp(need/q,.06,k.cl)*fall
  p.stall=fall>.99&&need>k.cl*q*1.03&&v<35
  const rtime=(p.time-(p.rollStart??-5))/1.42
  p.spin=rtime<1?p.rollSign*Math.PI*2*smooth(0,1,rtime):0
  const lift=q*cl*(p.spin?1-.64*sin(Math.PI*rtime):1),drag=q*(mix(.175,k.drag,fall)+k.k*cl*cl+(p.stall?.11:0))
  p.v=clamp(v+(g*sin(gamma)-drag)*h,10,97)
  p.gamma=clamp(gamma+(g*cos(gamma)-lift*cos(p.roll+p.spin))*h/v,-.42,1.47)
  p.heading=clamp(heading+h*lift*sin(p.roll+p.spin)/forward,-1.44,1.44)
  p.load=lift/g
  // Finite response time from ram-air inflation and from moving the hips
  // against the turn. Store the transient state for seekable 120 Hz replays.
  const airMath=(prev,target,freq)=>mix(prev??target,target,1-exp(-h*freq))
  p.ribLoad=airMath(p.ribLoad,p.load,9)
  p.legLoad=airMath(p.legLoad,p.ribLoad,4.1)
  const pressure=clamp((rho*v*v*.5)/1750,.1,1.6)
  p.armFill=airMath(p.armFill??0,smooth(.76,1.46,time)*pressure,7.4)
  p.tailFill=airMath(p.tailFill??0,p.armFill*smooth(.97,1.68,time),5.5)
  const mx=clamp(p.rollLag*.89-.061*p.rollRate,-1,1)
  p.pelvisRate=((p.pelvisRate??0)+h*52*(mx-(p.pelvis??0)))*exp(-h*10.35)
  p.pelvis=(p.pelvis??0)+p.pelvisRate*h
  p.dive+=(clamp((command-.32)*1.7,-1,1)-p.dive)*h*4
 }
 p.time+=h
 p.x+=h*(p.v*cos(p.gamma)*sin(p.heading)+wx)
 p.s+=h*p.v*cos(p.gamma)*cos(p.heading)
 p.y+=h*(-p.v*sin(p.gamma)+wy)
 p.topspeed=Math.max(p.topspeed,p.v*3.6)
 if(p.gate<gates.length&&p.s>=gates[p.gate]){
  let at=gates[p.gate++],r=Math.hypot(p.x-center(at),p.y-path(at))
  if(r<=22&&!p.deploy){p.passed++;p.combo++;p.score+=100+Math.max(0,100-5*r)+Math.min(p.combo*15,120)}else p.combo=0
  p.eventTime=p.time;p.hit=r<=22&&!p.deploy
 }
}
