// Layered illustrated skylines in the distance. Units match sky.js.
export function skyline(g,w,h,offset,level,rand){
 const pick=a=>a[Math.floor(rand()*a.length)]
 function rect(x,y,width,height,c){g.fillStyle=c;g.fillRect(x,y,width,height)}
 function oval(x,y,rx,ry,color){g.fillStyle=color;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill()}
 function shape(d,c){g.fillStyle=c;g.fill(new Path2D(d))}
 function at(x,y,s,fn){g.save();g.translate(x,y);g.scale(s,s);fn();g.restore()}
 const colors=[
 ['#95c2e3','#729bc2','#58759b','#ffd4ac','#b4bde2','#f3aa89','#faf0cf'],
 ['#88c4dd','#5b98bc','#396e9d','#a9d5ed','#82bbdd','#88a1cf','#eefedd'],
 ['#dba691','#bf7670','#aa5648','#ffc882','#ffdfb1','#f1ac7d','#fff8c2'],
 ['#e08b59','#cf7046','#9c4742','#f7ab67','#ea9862','#f1b15e','#fff1a8'],
 ['#aa82ba','#89548d','#4a427f','#cb73a0','#cc8cb1','#986fa1','#ffd389']
 ][level]
 const [haze,mid,deep,...walls]=colors
 const drift=offset*.48
 g.save();g.translate(0,h)
 for(let i=-2;i<w/246+2;i++)at(i*246+drift,-1,.6+rand()*1.1,()=>{
  g.scale(1,.46+rand()*.48)
  shape('M-267 4 Q-186 -88 -129 -44 Q-100 -140 -66 -91 Q-9 -177 56 -77 Q77 -111 120 -68 Q185 -68 253 4Z',haze)
 })
 if(level===3){
  for(const [u,s] of [[.87,1.21],[.72,.66],[.22,.79],[.105,.46]]){
   at(w*u+drift,-8,s,()=>{
    shape('M-137 0L0 -174L152 0Z','#e98141')
    shape('M-137 0L0 -174L-29 0Z','#ffd87c')
    shape('M-137 0L-29 0L0 -174L-12 -102L-14 -97L-19 -53L-24 -42L-19 0Z','#fcb04c')
    for(let j=1;j<13;j++)rect(-j*10.1,-172+j*13,20*j,1,'#9b493056')
   })
  }
  for(let x=-200;x<w+300;x+=140)oval(x,-4,196,15+rand()*32,pick(['#ffa950','#ffc86a','#ffd986']))
  for(let i=0;i<38;i++){
   let x=rand()*w
   at(x,-14,rand()*.63+.31,()=>{
    shape('M-3 2 Q-12 -43 1 -60 L5 -62 Q-8 -44 4 2Z',deep)
    for(let j=-3;j<4;j++)at(1,-60,1,()=>{g.rotate(j*.72);shape('M-5 1 Q6 -26 32 1 Q10 -8 -5 3','#8b5147')})
   })
  }
 }else{
  for(let i=-2;i<w/22+6;i++){
   const x=i*22+drift,y=-rand()*(level===1?155:86)-6
   rect(x,y,30,-y,mid)
   rect(x+10,y-rand()*19,12,25,mid)
  }
  if(level===0){
   at(w*.849+drift,0,1.07,()=>{
    oval(0,-162,46,63,deep)
    rect(-56,-167,112,135,'#efbdae')
    rect(-62,-175,124,12,deep)
    rect(-9,-237,18,26,deep);rect(-2,-254,4,28,deep)
    for(let i=-2;i<=2;i++)rect(20*i-6,-153,12,49,mid)
    for(let i of [-1,1]){rect(65*i-16,-142,32,102,mid);oval(65*i,-144,16,21,deep)}
   })
   at(w*.232+drift,0,1.06,()=>{
    rect(-87,-175,174,151,'#ffe3bd');rect(-96,-184,192,15,mid)
    rect(-89,-207,178,24,'#fee5bb');rect(-91,-212,182,5,deep)
    oval(0,-105,37,42,mid);rect(-37,-105,74,84,mid)
    for(let i of [-1,1]){
     rect(60*i-15,-139,30,62,'#dda497')
     rect(60*i-6,-137,12,54,'#fff5c9')
     oval(i*61,-154,6,6,deep)
    }
   })
  }
  if(level===1)for(const [u,s] of [[.8,1],[.26,.7]]){
   at(w*u+drift,0,s,()=>{
    shape('M-48 0L0 -286L45 0Z',deep)
    shape('M-48 0L0 -286L-5 0Z','#d4e6ed')
    rect(-2,-318,4,72,deep)
    rect(-101,-196,54,192,mid);rect(-94,-214,40,34,mid)
    for(let j=0;j<22;j++)rect(-98,-186+j*8,48,3,'#9bccee')
   })
  }
  if(level===2)for(let [u,s] of [[.24,1.24],[.827,.88]]){
   at(w*u+drift,0,s,()=>{
    rect(-56,-129,112,118,'#ffdda2')
    oval(0,-137,58,59,deep)
    oval(-13,-154,35,40,mid)
    rect(-61,-142,122,14,'#ffde9e')
    rect(-9,-214,18,24,deep);rect(-2,-237,4,31,deep)
    for(let i=-3;i<=3;i++)rect(14*i-4,-111,8,43,mid)
   })
  }
  if(level===4){
   for(let u of [.26,.85]){
    at(w*u+drift,0,.98,()=>{
     rect(-4,-241,8,216,deep)
     for(let i=0;i<5;i++)at(0,-43-i*36,1-i*.128,()=>{
      rect(-41,-30,82,41,mid)
      for(let j=-3;j<=3;j++)rect(10*j-3,-22,6,16,'#ffcc88')
      shape('M-76 -43 Q-36 -35 0 -59 Q36 -35 76 -43 L52 -25H-52Z',deep)
     })
    })
   }
  }
  for(let i=-4;i<w/48+5;i++){
   let x=i*48+offset*.68,b=40+rand()*(level===1?104:46),c=pick(walls.slice(0,-1)),f=level===1
   rect(x,-b,48,b,c);rect(x+36,-b,12,b,'#52305236')
   if(f)rect(x+4,-b-9,28,10,c)
   else at(x,-b,1,()=>{
    shape('M-4 0 L4 -16 L42 -16 L52 0Z',deep)
    rect(29,-23,6,12,deep)
    rect(-3,-1,54,4,'#fff1d797')
   })
   for(let j=-b+10;j< -12;j+=f?10:17)for(let k=0;k<4;k++)
    rect(x+5+k*10,j,5,f?6:10,rand()<.38?walls.at(-1):deep)
  }
  if(level===2||level===0||level===4){
   for(let j=0;j<41;j++){
    let x=rand()*w,b=rand()*76+23
    rect(x,-b,4,b,deep)
    for(let i=-1;i<=1;i++)oval(x+14*i,-b+Math.abs(i)*5,level===2?24:18,level===0?24:14,level===4?pick(['#f788aa','#ffb0c7','#e36ca2']):pick(['#4b8093','#5c9ca2','#578693']))
   }
  }
  rect(0,-13,w,18,deep);rect(0,-13,w,4,walls[0])
  if(level===0||level===2)for(let x=offset-230;x<w+240;x+=194){
   at(x,2,1,()=>shape('M-98 -39H98V25H80C79 -39 -79 -39 -80 25H-98Z',mid))
   rect(x-97,-41,194,7,walls[0])
   rect(x+94,-60,5,24,deep);oval(x+96,-62,6,7,'#fffbbc')
  }
 }
 for(let i=0;i<140;i++){
  const y=rand()*rand()*84+8
  rect(rand()*w,y,rand()*52+4,rand()*3+.4,rand()<.5?'#ffffff5e':deep+'43')
 }
 g.restore()
}
