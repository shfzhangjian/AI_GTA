import {skyline} from './horizons.js'
// Painted layers, rendered at display resolution.
export function scenery(c,W,H,horizon,offset,level){
 const g=c.getContext('2d',{willReadFrequently:true}), r=Math.min(H/900,W/980), w=W/r, h=horizon*H/r, bottom=H/r
 c.width=W;c.height=H;g.scale(r,r)
 let seed=237
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 function grad(y,y2,...cols){
  let a=g.createLinearGradient(0,y,0,y2)
  cols.forEach((v,i)=>a.addColorStop(i/(cols.length-1),v))
  return a
 }
 function ellipse(x,y,a,b,color,t=0){
  g.fillStyle=color;g.beginPath();g.ellipse(x,y,a,b,t,0,Math.PI*2);g.fill()
 }
 function path(d,col){g.fillStyle=col;g.fill(new Path2D(d))}
 function at(x,y,s,f){g.save();g.translate(x,y);g.scale(s,s);f();g.restore()}
 g.fillStyle=grad(0,h,...[
 ['#308bee','#6acafa','#fcd5cb','#fff0bb'],['#0779d9','#42bef5','#abe5fa','#fffcd4'],['#437fe3','#7ac9ff','#ffeac6','#fff3bb'],['#727be4','#ee99af','#ffca83','#fff5bb'],['#394ea6','#727edf','#ffacbd','#ffdebd']][level])
 g.fillRect(0,0,w,h+4)
 // hazy rays
 for(let i=0;i<8;i++){
  let x=w*.32+offset+(rand()-.5)*650
  path('M'+x+' 0 l'+(20+rand()*120)+' 0 l-340 '+h+' h-145 Z',grad(0,h,'#ffffff00','#fffff61c'))
 }
 if(level>2){ellipse(w*.41+offset,h*.75,67,67,'#fffbcf');ellipse(w*.41+offset,h*.75,78,78,'#fff9c533')}
 function cloud(x,y,s,opacity){
  at(x,y,s,()=>{
   g.globalAlpha=opacity
   let d='M-201 0 Q-215 -9 -163 -17 Q-165 -55 -121 -49 Q-114 -94 -68 -85 C-61 -186 75 -182 76 -79 Q124 -93 137 -48 Q173 -54 177 -16 Q247 -11 222 0 Q40 24 -201 0'
   path(d,grad(-150,8,'#fffef9','#f3feff','#d4f5ff'))
   g.clip(new Path2D(d))
   path('M-215 -20 Q-160 -28 -138 -15 Q-132 -61 -83 -47 Q-44 -109 7 -63 Q67 -97 85 -39 Q120 -47 150 -19 Q187 -35 239 -9 L228 50 L-215 52Z',grad(-80,30,'#cff2ff','#efffff'))
  })
  ellipse(x-131*s,y+8*s,120*s,3*s,'#f6ffff96')
  ellipse(x+106*s,y+21*s,76*s,3*s,'#f6ffff82')
 }
 for(let i=-1;i<8;i++)cloud(w*i*.16+offset*.45,h+rand()*17,.61+rand()*.37,.53)
 cloud(w*.04+offset,h*.64,1.26,.95)
 cloud(w*.265+offset,h*.42,.48,.93)
 cloud(w*.86+offset,h*.53,.95,.96)
 cloud(w*.99+offset,h*.62,1.43,.96)
 cloud(w*.62+offset,h*.63,.37,.86)
 for(let i=0;i<16;i++){
  let x=rand()*w+offset,y=rand()*h*.67+60
  ellipse(x,y,12+rand()*56,1+rand()*2,'#ffffff45',-.044)
 }
 g.fillStyle=grad(h,bottom,...[['#92d7fa','#30b4e6','#3986cb'],['#5ed2f6','#19abda','#028fb8'],['#ffc092','#d48093','#715c90'],['#f6d981','#da9c4c','#ba6543'],['#f39bbb','#9068ae','#484a95']][level])
 g.fillRect(0,h,w,bottom+1-h)
 for(let i=0;i<450;i++){
  let x=rand()*w,y=rand()**1.55,ww=rand()*(20+60*y)
  ellipse(x,h+y*(bottom+25-h),ww,rand()*2.3+.4,rand()<.57?'#dfffff58':'#008dc327')
 }
 skyline(g,w,h,offset,level,rand)
 // skiff
 if(level!==3)at(w*.442+offset*1.45,h+82,.85,()=>{
  ellipse(0,8,56,3,'#e8ffff')
  path('M-39 -5 L36 -6 L24 5 H-26Z','#338db3')
  path('M-3 -9V-84H0V-9Z','#3c94bc')
  path('M-7 -74 L-7 -12 L-39 -12 Q-17 -42 -7 -74 M3 -76 Q33 -50 30 -16 L3 -10Z','#fffdec')
  path('M0 -84 l21 6 -21 4Z M3 -34 L29 -40 L31 -31 L3 -25Z','#ff8768')
 })
 for(let [x,y,s] of [[.417,.38,1],[.447,.345,.62],[.468,.395,.74],[.542,.72,.55],[.56,.68,.41]]){
  at(w*x+offset,h*y,s,()=>path('M-16 -5 Q-6 -8 0 0 Q6 -9 17 -7 Q6 -5 1 4 L-1 4 Q-8 -4 -16 -5','#2586b9'))
 }
 for(let i=0;i<45;i++)at(rand()*w,h+rand()*(bottom-h),.2+rand(),()=>path('M0 -10 Q1 -1 6 0 Q1 1 0 10 Q-1 1 -6 0 Q-1 -1 0 -10','#f5ffffda'))
}
