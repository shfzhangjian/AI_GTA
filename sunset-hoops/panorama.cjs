const {chromium}=require('playwright-core');
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true})
const page=await browser.newPage();
let url=await page.evaluate(()=>{
const W=8192,H=1280,Y=837,S=3620;
let c=document.createElement('canvas');c.width=W;c.height=H
let g=c.getContext('2d'),seed=392
const R=()=> (seed=seed*16807%2147483647)/2147483647,blend=(a,b,t)=>a+(b-a)*t,clip=x=>Math.max(0,Math.min(1,x))
let lattice=Float32Array.from({length:65536},R)
function rand(i,j){return lattice[(i&255)+((j&255)<<8)]}
function noise(x,y){
let i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v)
return blend(blend(rand(i,j),rand(i+1,j),u),blend(rand(i,j+1),rand(i+1,j+1),u),v)}
let im=g.createImageData(W,H),p=im.data
let stops=[[0,44,70,137],[280,100,123,188],[490,142,126,184],[613,250,150,152],[757,255,203,139],[1300,255,190,130]]
for(let y=0;y<H;y++){
let j=1;while(stops[j][0]<y)j++
let a=stops[j-1],b=stops[j],col=a.slice(1).map((q,i)=>blend(q,b[i+1],(y-a[0])/(b[0]-a[0])))
for(let x=0;x<W;x++){
let X=x/330,Y1=y/83+Math.sin(x/377)*.16,n=0,k=1
for(let i=0;i<7;i++){n+=noise(X,Y1)*k;k*=.52;X*=2.08;Y1*=2.08}
let d=Math.hypot(x-S,y-692),f=Math.exp(-d*d/295000),u=clip((n-1.025)*5)*clip((790-y)/120),t=clip((n-1.05)*3+.12)
let cloud=[blend(255,138,t)+f*58,blend(179,110,t)+f*44,blend(157,164,t)]
let grit=R()*3-1.5
for(let i=0;i<3;i++)p[(y*W+x)*4+i]=blend(col[i],cloud[i],u*.85)+grit+f*[48,21,-7][i]
p[(y*W+x)*4+3]=255
}}
g.putImageData(im,0,0)
function rect(col,x,y,w,h){g.fillStyle=col;g.fillRect(x,y,w,h)}
function glow(x,y,r,col){
let gr=g.createRadialGradient(x,y,0,x,y,r);col.forEach(([k,v])=>gr.addColorStop(k,v));rect(gr,x-r,y-r,r*2,r*2)}
glow(S,692,350,[[0,'#ffffff'],[.145,'#ffffee'],[.15,'#fffbc6'],[.18,'#ffdf88bb'],[.45,'#ffb43b44'],[1,'#ff873400']])
for(let i=0;i<4;i++){
let pal=['#cb8494','#a16882','#735575','#493f64'][i]
for(let x=-5;x<W;){
let w=12+R()*44+i*6,h=20+(R()**2)*(185-i*40)*(1+.39*Math.sin(x/117)),y=Y-h
if(Math.abs(x-S)<155)y=Math.max(y,772)
if(x>4340&&x<4850&&i==2)y-=R()*117
if(x>3600&&x<3750&&i==2)y-=R()*82
rect(pal,x,y,w,500);rect(pal,x+w*.2,y-6,w*.59,9)
if(R()<.32){rect(pal,x+w*.68,y-22,1.8,23);rect('#ffb988',x+w*.68,y-23,2,2)}
if(R()<.35)rect(pal,x+6,y-16,w-14,18)
rect('#241c4826',x+w*.64,y,w*.36,h)
rect('#ffb39766',x,y,2,h)
for(let v=y+5;v<Y;v+=7)for(let a=x+4;a<x+w-3;a+=6)if(R()<.54)rect(R()<.27?'#ffca83b0':'#f6a9a029',a,v,3,3)
x+=w+R()*9-2
}}
rect('#312d4c',0,Y,W,H-Y)
glow(S,716,520,[[0,'#ffac6044'],[1,'#ff785800']])
for(let i=0;i<13;i++){
let x=3670+R()*216,y=543+R()*70+Math.sin(x/99)*37,w=4+R()*7
g.strokeStyle='#523452';g.lineWidth=1.6;g.beginPath();g.moveTo(x-w,y-4);g.quadraticCurveTo(x-3,y-4,x,y);g.quadraticCurveTo(x+4,y-6,x+w,y-5);g.stroke()
}
return c.toDataURL('image/jpeg',.95)
})
require('fs').writeFileSync('sunset.jpg',Buffer.from(url.split(',')[1],'base64'))
await browser.close()
})()
