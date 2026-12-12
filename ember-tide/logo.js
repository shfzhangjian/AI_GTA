// Custom lettering drawn on a square grid, including bevel and offset relief.
(() => {
const c=document.getElementById('logo'),ctx=c.getContext('2d'),dots=new Set();
let origin=0;
function bar(x,y,w,h){
 for(let i=0;i<h;i++)for(let j=0;j<w;j++)dots.add((y+i+3)*112+x+j+origin+Math.floor((22-y-i)/6));
}
origin=3;
for(let i=0;i<6;i++){
 const inset=Math.max(0,9-i*2);
 bar(inset,i,Math.min(23-inset*2,6),2);bar(Math.max(inset,17-inset),i,Math.min(23-inset*2,6),2);
}
bar(4,7,15,2);bar(10,8,4,14);bar(1,11,21,3);bar(7,19,6,3);
for(let i=0;i<5;i++){bar(4-i,15+i,4,2);bar(15+i,15+i,4,2)}
origin=29;
bar(4,1,3,14);bar(0,5,3,7);bar(8,4,2,5);
bar(3,13,4,4);bar(2,16,4,3);bar(0,19,4,3);bar(6,14,2,3);bar(7,16,2,2);
bar(11,1,12,3);bar(11,3,3,11);bar(20,3,3,5);bar(12,7,11,3);
bar(11,12,3,5);bar(10,16,3,4);bar(9,19,3,3);
for(let i=0;i<5;i++)bar(19+i,10+i,3,2);
bar(15,12,2,2);bar(16,13,2,2);bar(17,14,3,2);
for(let i=0;i<4;i++)bar(14+2*i,17+i,5,2);
origin=56;
bar(8,0,5,2);bar(10,2,5,2);bar(2,5,20,4);
for(let i=0;i<6;i++)bar(16-i*2,9+i,5,2);
bar(3,14,5,3);bar(2,16,8,3);bar(1,18,4,3);bar(0,20,3,2);bar(7,17,6,3);bar(10,18,13,4);
origin=81;
bar(1,1,4,3);bar(3,3,4,2);bar(0,7,4,3);bar(2,9,4,2);
bar(3,13,3,4);bar(2,16,3,3);bar(0,19,4,3);
bar(10,0,4,2);bar(9,1,15,3);bar(8,3,4,2);bar(9,6,14,2);
bar(9,7,3,5);bar(8,12,3,7);bar(20,8,3,5);bar(19,13,3,7);bar(16,19,5,3);
bar(7,12,18,2);bar(8,18,16,2);bar(14,9,3,2);bar(13,15,3,2);
for (const [dx,dy,border,color] of [[0,3,1,'#110f21'],[-1,2,1,'#161224'],[0,0,1,'#20152a'],[0,3,0,'#68283a'],[0,2,0,'#823343'],[0,1,0,'#eb8340'],[0,0,0,'']]){
 for(const index of dots){
  const x=index%112,y=Math.floor(index/112);
  ctx.fillStyle=color||(y>22?'#ffd57a':y>19?'#ffe5a2':y>14?'#ffefc0':y>9?'#fff4d4':'#fffce9');
  ctx.fillRect(x+dx-border,y+dy-border,1+2*border,1+2*border);
 }
}
const letters={E:'VGGUGGV',M:'HRLLHHH',B:'UHHUHHU',R:'UHHUKIH',T:'V444444',I:'E44444E',D:'UHHHHHU'};
const ec=document.getElementById('english').getContext('2d');
ec.fillStyle='#ffcc70';
let x=0;
for(const ch of 'EMBER TIDE'){
 if(ch===' '){x+=6;continue}
 let i=0;
 for(const row of letters[ch]){
  for(let j=0;j<5;j++)if(parseInt(row,32)&(16>>j))ec.fillRect(x+j,i,1,1);
  i++;
 }
 x+=7;
}
})();
