// Logical coordinates are east / north, matching Blender X and Y.
// Height is converted to Three Y only for display.
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b))
export const mix=(a,b,t)=>a+(b-a)*t
export const dist=(ax,as,x,s)=>Math.hypot(ax-x,as-s)
const {abs,min,max,sin,cos,hypot,exp}=Math
export function rng(seed){ return ()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296} }
export const isles=[
 // east, north, short & long radii, elevation, name
 [-1,-2,19,17,.02,'风起原'],
 [-2,32,9.2,8.1,-2.85,'浮叶屿'],
 [14,56,9.5,9,-1.32,'回声台'],
 [22.8,77.6,8.1,7.35,-2.24,'长桥渡'],
 [-12.1,19.7,4.3,4.7,-2.35,'西岬'],
 [10,23,4.3,4.8,-2.41,'双松岬'],
 [10,40,4.8,4.7,-3.42,'落雨石'],
 [-4,53,6.1,6.3,-4.15,'青石滩'],
 [8.1,70,4.7,4.6,-3.49,'低语岩'],
 [24.5,101,10.8,10.1,-1.44,'天晷圣殿']
]
export const bells=[
 {x:-.88,s:10,name:'晨风铃'}, {x:-3.1,s:32.8,name:'湖心铃'}, {x:14.5,s:56.5,name:'回声铃'}
]
export const gate={x:24.53,s:97.07,name:'天晷圣殿'}
export const motes=[[-10,-2],[8.6,-6],[-12.3,20.3],[10.7,23.4],[9.9,40.7],[-4.5,53.4],[8.1,70.2],[26.3,78.2]]
export const springs=[[-12,20],[10,23],[10,40],[-4,53],[8,70],[22,76]]
export const treeSites=[[-5.6,.45,1.1],[11,7,.85],[12,-8,1.22],[-13,-6,.95],[-7,34,.68],[20,54,.57],[17.55,74.17,.71]]
export const pillars=[[-8,10.7,.78],[7.75,9.8,.75],[-6.5,30,1.1],[3.6,35,.9],[8.7,55.9,1.2],[18.1,60.8,.73],[18.2,78.7,.93],[26.9,80.3,.84]]
export function rim(i,a){return 1+.035*sin(a*5+i)+.044*cos(a*3+2.32*i)+.013*sin(9*a-1.9*i)}
export function rel(i,x,s){
 let [cx,cs,rx,rz]=isles[i],u=(x-cx)/rx,v=(s-cs)/rz
 return hypot(u,v)/rim(i,Math.atan2(v,u))
}
function slope(i,x,s,r){
 let y=isles[i][4]
 if(!i){
   let t=clamp((hypot(x+2.12,s)-1.1)*.36)
   let h=(.18*sin(x*.65+s*.38)+.12*cos(x*.81-s*.42)+.33*sin(x*.3))*t
   return y+h+max(-s-4,0)*.15+(.7+sin(s*.55)*.45)*clamp((abs(x)-6)*.17)-.215*max(s-1.55,0)+1.42*exp(-((x+12)**2+(s-3)**2)/23)
 }
 if(i===9)return -1.44
 return y+.17*sin(x*.87+s*.5)*sin(s*.91)+.12*cos(x*.63-s*.68)-.34*clamp((r-.72)*4)
}
// Level the engraved stone, feathering its foundation into the grass.
const pads=[[-2.12,0,0],[bells[0].x,10,0],[-3.1,32.8,1],[14.5,56.5,2],[22,76,3],...springs.slice(0,5).map(([x,s],n)=>[x,s,n+4])]
for(const a of pads)a.push(slope(a[2],a[0],a[1],0))
export function top(i,x,s,r=rel(i,x,s)){
 let y=slope(i,x,s,r)
 for(const [cx,cs,n,flat] of pads){
    if(i!==n||abs(cx-x)>2.08||abs(cs-s)>2.08)continue
    const a=clamp((hypot(cx-x,cs-s)-1.42)/.66)
    y=mix(flat,y,a*a*(3-2*a))
 }
 return y
}
export function land(x,s){let r=rel(0,x,s);return r>1?-30:top(0,x,s,r)}
export function islandAt(x,s){
 let mx=-31,k=-1
 for(let i=0;i<isles.length;i++){
    let [a,b,w,d]=isles[i]
    if(abs(x-a)>w*1.12||abs(s-b)>d*1.12)continue
    let r=rel(i,x,s)
    if(r<=1&&top(i,x,s,r)>mx){mx=top(i,x,s,r);k=i}
 }
 return k
}
export function height(x,s){
 let i=islandAt(x,s)
 let h=i<0?-30:top(i,x,s)
 if(s>81&&s<94.35 && abs(x-24.53)<1.78)h=max(h,mix(-2.12,-1.32,clamp((s-81)/12.5)))
 if(s>93.3&&s<110){
   if(abs(x-24.55)<1.58 && s>94.085&&s<97.8)h=max(h,-1.12+.41*clamp(Math.floor((s-94.085)/.24),0,7))
   if(hypot((x-24.5)/7.98,(s-102)/6.16)<1)h=max(1.79,h)
 }
 return h
}
export const blocks=[
 ...treeSites.map(([x,s,r])=>[x,s,.55*r,3.65*r]),
 ...pillars.map(([x,s,r])=>[x,s,.475*r,r*3.35]),
 [24.5,102,3.19,24],[22.55,96.58,.91,10],[26.51,96.54,.91,10],[19.95,98.61,1.16,13],[18.57,101.37,1.52,15],[28.11,98.39,1.45,15],[30.21,98.54,.85,13],[30.29,103,1.6,19],[20.8,104.2,1.04,15],
 ...Array.from({length:6},(_,i)=>[i%2?26.32:22.74,82.92+Math.floor(i/2)*4.42,.18,1.1])
]
