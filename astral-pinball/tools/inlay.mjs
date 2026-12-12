// Printed enamel maps, drawn in the same millimetre coordinates as the playfields.
import {createCanvas} from '@napi-rs/canvas'
import fs from 'node:fs'
const layouts=JSON.parse(fs.readFileSync('src/layout.json'))
const W=720,H=1080,S=3,T=2*Math.PI
const canv=createCanvas(W*S,H*S),c=canv.getContext('2d')
c.scale(S,S)
let seed=5319
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function path(col,l,...p){c.beginPath(); p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(l){c.strokeStyle=col;c.lineWidth=l;c.stroke()}else{c.fillStyle=col;c.fill()}}
function arc(x,y,r,col,l=1,a=0,b=T){c.beginPath(); c.arc(x,y,r,a,b); if(l){c.strokeStyle=col;c.lineWidth=l;c.stroke()}else{c.fillStyle=col;c.fill()}}
function pt(x,y,r,t){return [x+r*Math.cos(t),y+r*Math.sin(t)]}
function star(x,y,r,color,n=4){path(color,0,...Array.from({length:n*2},(_,k)=>pt(x,y,k%2?r*.27:r,k*Math.PI/n)))}
function glow(x,y,r,col){const g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.substring(0,7)+'00');arc(x,y,r,g,0)}
for (let j=0;j<3;j++){
const [dark,lit,neb,neb2,bright,metal]=[
['#061130','#163b79','#168fe3','#825fef','#9bebff','#ffca66'],
['#03152f','#0e5264','#00dac5','#8f45f2','#8efff9','#ffaee9'],
['#220e20','#651721','#e6520c','#ca003d','#ff9851','#ffc151']
][j]
const C=328,Y=663
c.fillStyle=dark;c.fillRect(0,0,W,H)
glow(C,330,407,lit);glow(350,770,350,lit)
c.globalCompositeOperation='screen'
for(let i=0;i<460;i++){
 const t=random(),u=(random()+random()+random()-1.5)*100
 const x=t*790-30, y=(i%2?800:376)-200*t+115*Math.sin(5*t+j)+u
 glow(x,y,random()*104+15,(i%3?neb:neb2)+'0b')
}
for(let i=0;i<2710;i++){
 let x=random()*720,y=random()*1080,r=random()**5*1.25+.21
 arc(x,y,r,(i%3?bright:metal)+(r>1.25?'ca':'77'),0)
 if(r>1.25){glow(x,y,8,bright+'83');star(x,y,r*(random()*4+1),'#fff9d1')}
}
c.globalCompositeOperation='source-over'
for(let i=0;i<15;i++){
 let x=random()*625,y=random()*970,r=random()*40
 let ps=Array.from({length:6},(_,a)=>[x+Math.sin(a*2)*r,y+random()*70+a*18])
 path(metal+'70',.7,...ps)
 for(const [u,v] of ps)star(u,v,random()*3+3,metal+'c0')
}
const M=metal+'b8',L=bright+'88',B=bright+'44'
for(let r of [252,259,312])arc(360,350,r,M,1.1,Math.PI,T)
for(let i=1;i<90;i++){
 const a=Math.PI*(1+i/90)
 path(i%5?L:M,1.2,pt(360,350,307,a),pt(360,350,i%5?302:295,a))
 if(!(i%5))star(...pt(360,350,287,a),4,metal)
}
for(let x of [104,552]){
 for(let r of [161,174,245,247])arc(x,326,r,B,.91)
}
for(let {x,y,r} of layouts[j].bumpers){
 glow(x,y,114,neb+'9f')
 for(let a of [r+6,r+10,r+22,r+24])arc(x,y,a,a===r+10?M:L,1)
 for(let k=0;k<32;k++){
   const t=k*T/32
   if(k%4===0)star(...pt(x,y,r+22,t),k%8?6:10,metal)
   path(M,1.5,pt(x,y,r+13,t),pt(x,y,r+18,t))
 }
}
for(let {x,y} of layouts[j].gems){
 glow(x,y,35,neb+'95');arc(x,y,16,M,1.35);arc(x,y,20,L,.9)
}
for(let {x,y,r} of layouts[j].pegs){arc(x,y,r+8,M,1.4);arc(x,y,r+11,B)}
// A concentric astrolabe, nautilus and solar dial.
glow(C,Y,196,dark);glow(C,Y,110,neb+'ac')
for(const r of [48,64,70,99,104,122,126,149,204,210,228,280])arc(C,Y,r,r===104||r===126?M:r>160?B:L,r===104?2:1.1)
for(let k=0;k<96;k++){
 const a=T*k/96
 path(M,k%4?1:2,pt(C,Y,k%4?115:109,a),pt(C,Y,121,a))
 if(!(k%4)){
   let t=k/4
   if(t%3===0){star(...pt(C,Y,149,a),t%2?7:12,metal);arc(...pt(C,Y,149,a),10,M)}
   else arc(...pt(C,Y,149,a),1.7,M,0)
   if(t%3===0){path(M,1,pt(C,Y,126,a+.12),pt(C,Y,186,a),pt(C,Y,126,a-.12))}
   if(j===2){
     let ps=Array.from({length:23},(_,n)=>pt(C,Y,30+n*3.15,a+.55*Math.sin(-n/12)+.8))
     path(t%2?M:L,1.9,...ps)
   }
 }
}
if(j===1){
 for(let i=0;i<9;i++){
  let ps=Array.from({length:91},(_,n)=>pt(C,Y,n*1.07,i*T/9+n*.018))
  path(M,2,...ps)
  for(let n=20;n<90;n+=6)arc(...ps[n],1.7,bright,0)
 }
}else{
 for(let k=0;k<16;k++){
 const a=k*T/16, len=k%2?54:k%4?83:110
 const p=pt(C,Y,len,a),o=[C,Y],b=pt(C,Y,32,a+.2),d=pt(C,Y,32,a-.2)
 path(k%2?L:metal+'df',0,o,b,p);path(k%2?neb:metal+'55',0,o,p,d)
 path(metal,1.2,b,p,d)
 }
}
arc(C,Y,23,dark,0);arc(C,Y,21,metal,2);glow(C,Y,20,neb)
star(C,Y,16,'#fff0be')
for(let sign of [-1,1]){
 for(let i=0;i<3;i++){
 let x=C+sign*(155+i*7)
 arc(x,Y-248,345,i==1?M:B,i==1?1.4:1.1,1.05,2.08)
 }
}
// Indicators on the return lanes and the launch runway.
function chev(x,y,t,w,col){c.save();c.translate(x,y);c.rotate(t);path(col,0,[-w,6],[0,-6],[w,6],[0,2]);c.restore()}
for(let i=0;i<12;i++){chev(660,816-i*37,0,13,i%3?L:metal)}
for(let x of [48,52,604,608,643,677])path(M,1,[x,453],[x,840])
for(let s of [-1,1]){
 for(let i=0;i<3;i++)chev(328+221*s,704+i*22,Math.PI,10,i==1?bright:metal)
 for(let i=0;i<3;i++)chev(328+(72+12*i)*s,838-i*25,s*.45,14,metal)
}
for(let i=0;i<5;i++){arc(328+(i-2)*30,900-Math.abs(i-2)*8,8,M,1.5);star(328+(i-2)*30,900-Math.abs(i-2)*8,5,metal)}
fs.writeFileSync('art/dial'+j+'.png',canv.toBuffer('image/png'))
}
