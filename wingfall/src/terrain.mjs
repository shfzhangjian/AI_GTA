import {center,width,path,clearance,tunnel,smooth,clamp,mix,random} from './flight.mjs'
const {sin,cos,abs,floor,hypot,pow,min,max}=Math
const prng=random(277)
const data=Float32Array.from({length:65536},()=>prng()*2-1)
export function noise(x,y){
 let a=floor(x),b=floor(y),u=x-a,v=y-b;u*=u*(3-2*u);v*=v*(3-2*v)
 let c=(a+b*391)&65535
 return mix(mix(data[c],data[(c+1)&65535],u),mix(data[(c+391)&65535],data[(c+392)&65535],u),v)
}
const ridge=(x,s)=>1-abs(noise(x,s))
export function height(x,s){
 const c=center(s),d=abs(x-c),a=x*.001,b=s*.001
 const n=noise(a*3.6,b*3.6),m=noise(a*13,b*13),sm=noise(a*49,b*49),f=noise(a*130,b*130)
 const coast=smooth(5400,6110,s)
 let w=width(s)*(1+.29*n+.10*m+.034*sm)
 let wall=max(0,d-w),ramp=smooth(.55*w,1.42*w,d)
 let gorge=smooth(2720,3080,s)*(1-smooth(3940,4500,s))
 const scale=smooth(10,153,d),scrub=smooth(18,80,d)
 let valley=clearance(s)+(.72*m+sm*.42+f*.29)*mix(1.1,9,scrub)
 valley+=scrub*(n*17+7)+ramp*(18+gorge*40)
 const gn=noise(a*1.52+37,b*1.55)
 let t=wall
 let steep=(1.12+gorge*2.6+.48*n+.148*m)
 let upper=(1-Math.exp(-t/520))*630
 let mass=upper*steep/(1+gorge*1.65)+gorge*224*(1-Math.exp(-t/46))
 let peaks=(.98*ridge(a*.62+gn*.18,b*.72)+.40*ridge(a*1.37,b*1.37)+.22*ridge(a*3.8,b*3.8)+.106*ridge(a*7.5,b*7.5)+.046*ridge(a*17,b*17))
 mass+=smooth(80,1120,t)*(peaks*1140-640+gn*310)
 mass+=smooth(0,180,t)*(51*m+18*sm+f*6)+ramp*(m*13+sm*7+f*3)
 // Weathered, oblique breaks through the ridgeline. Noise at each scale is
 // rotated, so the creases do not follow the terrain sampling grid.
 const breakage=ridge((x*.81+s*.48)/88+n,(s*.76-x*.37)/52+.21*m)
 const spur=noise((x+s*.28)/160,(s-x*.52)/83)
 const cut=abs(noise((x*.75-s*.6)/18+spur,s/34+x/54))
 const bank=smooth(0,250,t)
 mass+=bank*(78*breakage-42+54*spur-23*cut)+ramp*(6*breakage-8*cut)
 const ribs=abs(noise((s*.65+x*.75)*.148+m,(x*.19-s)*.125))
 mass+=smooth(18,60,d)*(2.9*(.33-ribs)+.9*noise(x*.45,s*.31))
 let relief=valley+mass
 const gap=path(s)-clearance(s)
 const shelf=smooth(1190,1430,s)*(1-smooth(1700,1910,s))*(gap-6.05-(gap-15)*.20)+
 smooth(2130,2390,s)*(1-smooth(2680,2900,s))*(gap-6.8-(gap-19)*.13)+
 smooth(3190,3370,s)*(1-smooth(3760,4020,s))*(gap-9.7)+
 smooth(4390,4650,s)*(1-smooth(4920,5090,s))*12.9
 relief+=shelf*(1-smooth(36,107,d))
 relief+=smooth(940,1310,s)*(1-smooth(5050,5220,s))*(1-ramp)*(.4*(.4-ribs)+.23*noise(x*.44,s*.39))
 relief+=smooth(-50,-700,s)*smooth(460,1000,d)*(272*ridge(a*1.85,b*2.3)-128)-smooth(0,-400,s)*260
 let snowland=smooth(-70,-2300,s)*(peaks*515-280+gn*300)
 relief+=snowland
 if(s<1400){
 // Buttresses emerge from the glacier, backed by a recessed ice cirque.
 const skirt=smooth(350,1270,d)*(1-smooth(680,1400,s))
 relief+=skirt*(112*spur+noise((s-x*.3)/264,x/201)*183+112*(breakage-.5))
 }
 // In the distance the same high-frequency vertical range turns a summit
 // into isolated needles. Use folded, long glacial ridges for the skyline.
 if(s<5600&&t>40){
  const strength=smooth(40,420,t)*(1-smooth(4880,5600,s))
  const ia=.65*a+.37*b,ib=.81*b-.25*a
  const domain=noise(ia*.91,ib*.92)*.31
  const u=ia+domain,v=ib+.13*noise(ib*.8,ia*.52)
  const ridge1=ridge(u*.84+1.26,v*.59)
  const ridge2=ridge(u*1.61+.55,v*1.95)
  const ridge3=ridge(u*3.4,v*4.11)
  const summit=915*ridge1+370*ridge2+145*ridge3+72*ridge(u*7.4,v*8.31)+42*ridge(v*17,u*15)
  const reliefBase=clearance(s)-smooth(0,-1700,s)*127
  const rise=1-Math.exp(-t/770)
  const skyline=reliefBase+(380+summit+260*gn)*rise+gorge*193+22*breakage+11*sm+8*cut
  relief=mix(relief,skyline,strength)
 }
 const point=hypot((x+102)*1.26,(s-6060)*1.26)
 const beach=max(-22,(1-smooth(5860+n*80+sm*8,6170+n*95+sm*8,s))*max(0,clearance(s))+n*12+m*3-16,
  65-smooth(25,140,point)*88+sm*3+m*7)
 const fjord=smooth(6110,7100,s)
 const farcoast=mass*(1-.77*fjord)+max(0,d-500)*.055
 relief=mix(relief,beach+farcoast*(1-smooth(7000,8950,s)),coast)
 // A high river terrace above the fjord. Both city squares share one datum.
 const shelfEdge=smooth(4985,5125,s)*(1-smooth(5896,6008,s))
 const bench=1-smooth(495,635+46*m,abs(x))
 relief=mix(relief,198,shelfEdge*bench)
 const dist=hypot(x,(s-6465)*.82)
 if(dist<200)relief=max(relief,4.5+smooth(40,115,dist)*(5*n+3*sm)-smooth(88+17*m,175,dist)*32)
 if(s>6960)relief+=smooth(6960,8450,s)*(max(0,peaks*430-480+gn*80)-70)
 return relief
}
export function portal(x,s){
 let u=(s-4100)/120
 return 843+111*sin(u*Math.PI)+.86*abs(x)+noise(x*.045,s*.07)*14+noise(x*.2,s*.2)*4
}
export function floorAt(x,s,y){
 if(s>=4100&&s<=4220&&abs(x)<210){
 if(x*x+(y-799)**2<18*18)return 799-Math.sqrt(324-x*x)
 return max(height(x,s),portal(x,s))
 }
 return max(height(x,s),0)
}
export const landmarks={center,height,bridge:{x:center(3150),s:3150,y:path(3150)},town:{x:center(4850),s:4850,y:path(4850)},tunnel,lighthouse:{x:-102,s:6060,y:height(-102,6060)}}
