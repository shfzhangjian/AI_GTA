import {painted} from './art.js';

// A repeating UV skin keeps the rolling props at a single draw call each.
const cache=new Map();
export function skin(id){
 if(cache.has(id))return cache.get(id);
 const map=painted(512,256,(c,w,h)=>{
  let n=17;
  const rand=()=>((n=n*16807%2147483647)/2147483647);
  const disk=(x,y,r,color,ry=r)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,r,ry,0,0,Math.PI*2);c.fill()};
  const line=(x,y,X,Y,width,color)=>{c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()};
  c.fillStyle={bj:'#e2251b',sh:'#411481',cq:'#dd531f',cd:'#99a937',gz:'#ffebc8',hrb:'#f1fcff',xa:'#d72117',hz:'#87c738',sy:'#995023'}[id];
  c.fillRect(0,0,w,h);
  if(id==='sh'||id==='xa'){
   const neon=id==='sh';
   for(let j=-1;j<=4;j++){
    const a=j*128;
    for(const m of [-1,1]){
     line(a-m*80,0,a+m*80,h,20,neon?'#f93baf':'#fec232');
     line(a-m*80,0,a+m*80,h,6,neon?'#ffcef0':'#fff332');
    }
    disk(a+64,128,21,neon?'#00f6ff':'#ffc219');disk(a+64,128,11,neon?'#fff':'#bc190e');
   }
   for(let y of [42,214])line(0,y,w,y,12,neon?'#00faff':'#fde85b');
  }else if(id==='cd'){
   for(let j=-8;j<17;j++){
    for(let m of [-1,1]){
     line(j*32,0,j*32+h*m,h,16,'#42551d');line(j*32,0,j*32+h*m,h,11,m>0?'#d6ca64':'#7a9536');
    }
   }
  }else if(id==='sy'){
   for(let j=0;j<740;j++){
    const x=rand()*w,y=rand()*h;
    line(x,y,x+rand()*4,y+rand()*55,1+rand()*3,j%3?'#66331388':'#edb36299');
   }
   for(let x of [120,376])for(let [a,b] of [[-24,0],[24,0],[0,38]]){
    disk(x+a,110+b,20,'#bf8546');disk(x+a,110+b,14,'#321809');
   }
  }else if(id==='gz'){
   for(let j=0;j<14;j++){
    const x=j*w/14;c.beginPath();c.moveTo(x,0);c.quadraticCurveTo(x+31,15,x+3,102);c.quadraticCurveTo(x+10,27,x-10,0);c.fillStyle='#d09555';c.fill();
   }
   for(let y of [138,184])line(0,y,w,y,6,'#ffd497');
   line(0,3,w,3,16,'#aa391a');
  }else{
   let palette={hrb:['#b9def9','#d6f3f6','#a9cfe9'],bj:['#fbb25a','#ffeea6','#a11818'],cq:['#8e2310','#f9af37','#ef2c0c'],hz:['#f9f596','#a6e23e','#548a12']}[id];
   for(let j=0;j<490;j++)disk(rand()*w,rand()*h,(id==='cq'?6:2)*rand()+1,palette[j%3]);
   if(id==='hrb')for(let x=32;x<w;x+=96)for(let j=0;j<6;j++){
    const a=j*Math.PI/3,y=112+32*Math.sin(x);
    line(x,y,x+Math.sin(a)*24,y+Math.cos(a)*24,5,'#84bdeb');
   }
   if(id==='hz'||id==='bj'){
    line(0,9,w,9,21,'#603410');
    for(let j=0;j<6;j++)disk(42+86*j,18,28,'#6b3617',22);
   }
  }
 });
 cache.set(id,map);return map;
}
