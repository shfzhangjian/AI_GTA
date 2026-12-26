/* Original illustrated cartons and the matching paper underneath their print.
   All artwork is local, deterministic and generated once per material. */
const covers = [], papers = [];
const pigments = ['#e0a367','#ffafba','#8ad7be','#88c3f5'];
const cream='#fff9e7', cocoa='#512d22', rose='#ed3755', royal='#243869';
const pi=Math.PI;
function seeded(seed){
  return () => ((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
}
function surface(w,h){
  const c=document.createElement('canvas');
  c.width=w; c.height=h; return c;
}
function tools(ctx) {
  ctx.lineJoin='round';ctx.lineCap='round';
  function art(x,y,r,s,paint) {
    ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.scale(s,s);
    paint();ctx.restore();
  }
  function brush(p,color,edge,width) {
    if(color){ctx.fillStyle=color;ctx.fill(p);}
    if(edge){ctx.strokeStyle=edge;ctx.lineWidth=width;ctx.stroke(p);}
  }
  function path(d,c,edge,width=2){brush(new Path2D(d),c,edge,width);}
  function rect(x,y,w,h,r,c,edge,width=2){
    const p=new Path2D();p.roundRect(x,y,w,h,r);brush(p,c,edge,width);
  }
  function dot(x,y,r,c,ry=r,turn=0,edge,width=2){
    const p=new Path2D();p.ellipse(x,y,r,ry,turn,0,2*pi);brush(p,c,edge,width);
  }
  function star(x,y,r,c,n=4,angle=0,ratio=.36){
    const p=new Path2D();
    for(let i=0;i<2*n;i++){
      const a=angle+pi*i/n,d=i%2?r*ratio:r;
      p.lineTo(x+Math.sin(a)*d,y-Math.cos(a)*d);
    }
    p.closePath();brush(p,c);
  }
  function txt(s,x,y,size,c,edge,width=1){
    ctx.font='900 '+size+'px "Arial Rounded MT Bold","Arial Black","Microsoft YaHei",sans-serif';
    ctx.textAlign='center';ctx.textBaseline='middle';
    if(edge){ctx.lineWidth=width;ctx.strokeStyle=edge;ctx.strokeText(s,x,y);}
    ctx.fillStyle=c;ctx.fillText(s,x,y);
  }
  function face(x,y,s,ink=cocoa,blush='#f88a78',wink=false) {
    art(x,y,0,s,()=>{
      for(const side of [-1,1]){
        dot(41*side,7,10,blush,5.6);
        if(wink&&side>0)path('M20 0 Q26 -11 33 -2',null,ink,5);
        else{
          dot(26*side,-4,5.5,ink,8);
          dot(26*side-1.6,-7,1.9,cream);
        }
      }
      path('M-8 4 Q0 18 8 4',null,ink,4.2);
    });
  }
  // Large outlined characters on a shallow arch stay readable in the tray.
  function title(han,latin,y,ink,shade){
    art(192,y,-.055,1,()=>{
      for(let pass=0;pass<3;pass++){
        Array.from(han).forEach((ch,i)=>{
          const u=i-(han.length-1)/2;
          art(u*66,3.8*u*u+(pass===0?6:0),u*.083,1,()=>{
            txt(ch,0,0,60,pass===0?shade:ink,
              pass===0?shade:pass===1?cream:ink,[15,13,2.1][pass]);
          });
        });
      }
      rect(-90,44,180,24,12,ink);
      txt(latin,0,56.5,13,cream,cream,.45);
    });
  }
  function sprinkles(colors,count,seed){
    const rnd=seeded(seed);
    for(let i=0;i<count;i++){
      const x=rnd()*384,y=12+rnd()*456,r=1.4+rnd()*5;
      if((y<145&&x>38&&x<346)||(y>170&&y<380&&x>85&&x<299))continue;
      const c=colors[i%colors.length];
      if(i%3)dot(x,y,r*.48,c);
      else star(x,y,r*1.7,c,4,rnd()*.6);
    }
  }
  return {art,path,rect,dot,star,txt,face,title,sprinkles};
}
function kraft(g){
  const {art,path,rect,dot,star,txt}=g,ink='#683721',tape='#eec488';
  rect(0,0,384,480,0,'#daa166');
  // A waxed seam and the serrated ends of the tape.
  rect(188,0,7,480,0,'#975126');
  rect(150,0,84,480,0,'#edba78b3');
  for(const y of [0,480]){
    art(192,y,y?pi:0,1,()=>{
      let end='M-49 -2 H49 V77';
      for(let i=0;i<14;i++)end+=' l-3.5 5 -3.5 -5';
      path(end+'Z',tape);
      path('M-3 0 L-2 79 H2 L3 0Z','#b47b48');
      for(let i=-2;i<3;i++)rect(15*i-6,0,2.5,76,0,'#ffe0aa77');
    });
  }
  path('M0 18 H384 M0 461 H384',null,'#a5653690',2);
  art(318,62,.06,1,()=>{
    rect(-41,-31,82,63,4,null,ink,3);
    for(const x of [-16,16])art(x,-3,0,1,()=>path('M-5 16 V-4 H-12 L0 -18 12 -4 H5 V16Z',ink));
    rect(-29,18,58,4,1,ink);
  });
  art(65,69,-.09,1,()=>{
    rect(-43,-30,86,60,4,'#fff5d6');
    for(let i=-35;i<35;i+=5)rect(i,-21,i%3?2:4,29,0,ink);
    txt('7 0 0 2 8 6',0,17,9,ink);
  });
  // Printed cat courier with a tiny cap, ears and an envelope.
  art(192,211,-.065,1,()=>{
    dot(0,0,111,ink);
    dot(0,0,105,'#e7b677');
    dot(0,0,101,ink);
    path('M-76 -11 L-75 -62 Q-75 -70 -67 -64 L-33 -43 Q0 -51 34 -43 L66 -64 Q75 -69 75 -60 L75 -10 C98 45 58 65 0 65 C-59 65 -97 44 -76 -11Z','#fbe0ab');
    for(const side of [-1,1]){
      art(side*60,-40,0,1,()=>{
        path(side>0?'M-12 5 L5 -10 L5 11Z':'M12 5 L-5 -10 L-5 11Z','#b66c3e');
      });
      dot(side*36,5,7,ink,10);
      dot(side*36-2,2,2.2,cream);
      dot(side*51,19,12,'#d47f50',6);
      for(const y of [15,27])path('M'+side*67+' '+y+' l'+side*18+' '+(y===15?-3:4),null,ink,4);
    }
    path('M-8 11 Q0 7 8 11 L0 19Z',ink);
    path('M-14 21 Q-8 32 0 18 Q8 32 14 21',null,ink,3.9);
    path('M-39 -45 L-37 -64 Q0 -86 38 -64 L38 -45Z','#db5d31','#fbe0ab',4);
    rect(-44,-49,88,12,6,ink,'#fbe0ab',4);
    star(0,-60,10,'#fff0bd',5,0,.53);
    rect(-45,43,90,48,6,'#ffedce',ink,3.1);
    path('M-43 46 L0 73 L42 46',null,ink,3);
    dot(0,69,8.4,'#cb522a');
    for(const s of [-1,1])dot(s*49,55,13,'#fbe0ab',16,s*.41,ink,3);
  });
  art(194,362,-.05,1,()=>{
    rect(-132,-34,264,68,11,'#fce6b9',ink,4);
    txt('喵喵快递',0,1,48,ink,ink,1);
    for(const s of [-1,1])star(s*111,0,10,ink);
  });
  for(let i=0;i<3;i++)rect(16+i*6,215+i*14,41-i*6,6,3,ink);
  for(let i=0;i<2;i++)star(342+i*16,190+i*30,13-i*5,ink);
}
function milk(g){
  const {art,path,rect,dot,face,title,sprinkles}=g;
  rect(0,0,384,480,0,'#ff9cb1');
  sprinkles([cream,'#ff6485','#ffe28d'],86,9);
  path('M0 0 H384 V33 Q350 53 318 29 T249 28 T172 30 T90 26 T0 32Z',cream);
  path('M0 261 C75 243 42 347 108 335 Q143 331 97 249 C71 203 96 176 115 202 C163 296 234 382 292 277 C312 242 298 192 334 205 C358 213 312 297 347 278 Q366 264 384 242 V480 H0Z','#fff1cc');
  path('M0 285 C68 249 48 364 118 349 C172 337 92 246 108 222 C119 202 141 303 198 317 C286 344 279 269 313 249 C339 243 302 334 356 290 Q375 279 384 284 V480 H0Z',cream);
  dot(344,173,8,cream,14,.35);dot(72,202,10,cream,14,-.62);
  function berry(x,y,r,s,eyes){
    art(x,y,r,s,()=>{
      path('M0 -77 C65 -105 107 -64 88 3 Q66 83 6 106 C-24 115 -99 28 -91 -34 Q-84 -100 0 -77Z','#c42040',cream,10);
      path('M0 -77 C54 -98 99 -55 78 3 Q49 78 0 95 C-17 98 -90 21 -90 -33 Q-85 -97 0 -77Z','#ff424f');
      path('M-74 -27 Q-66 -57 -43 -57',null,'#ff8e8b',12);
      const seeds=[[-64,3],[-43,-31],[-19,-42],[9,-49],[38,-36],[63,-20],[59,12],[39,41],[15,62],[-14,56],[-42,38],[9,-20]];
      for(const [a,b] of seeds)dot(a,b,3.5,'#ffe1a4',6,a*.006);
      path('M-5 -75 Q-48 -106 -65 -81 L-31 -68 Q-55 -61 -59 -46 Q-10 -48 -2 -65 Q10 -41 47 -44 Q39 -62 25 -67 Q54 -62 68 -79 Q45 -95 7 -76 Q31 -106 15 -112 Q-4 -112 -5 -75Z','#29855e');
      path('M-3 -70 Q-31 -86 -48 -79 Q-33 -70 -3 -70 Q12 -51 32 -51 Q25 -65 -3 -70Z','#69bc6f');
      if(eyes)face(0,7,1.04,'#521c35','#ff9c89',true);
    });
  }
  berry(189,263,-.21,1.1,true);
  berry(325,367,.54,.38,false);
  berry(55,383,-.53,.32,false);
  path('M0 423 Q60 453 136 433 T277 434 T384 425 V480 H0Z','#ef3960');
  for(let j=0;j<24;j++)dot(8+j*16,465,3,cream);
  title('莓莓牛奶','BERRY  MILK',87,rose,'#c74568');
}
function cookies(g){
  const {art,path,rect,dot,face,title,sprinkles}=g;
  rect(0,0,384,480,0,'#67cdb1');
  for(let j=-4;j<10;j++)art(j*48,225,.28,1,()=>rect(-11,-330,22,670,0,'#8ce3c122'));
  sprinkles(['#fff4cf','#ffe471','#16856c'],85,97);
  dot(192,286,161,'#f7f3cb');
  for(let i=0;i<30;i++)dot(192+154*Math.cos(i*pi/15),286+154*Math.sin(i*pi/15),14,'#f7f3cb');
  function biscuit(x,y,s,angle,eyes){
    art(x,y,angle,s,()=>{
      const rnd=seeded(15);
      dot(0,8,103,'#89492c',100,0,'#6e361e',4);
      for(let j=0;j<17;j++)dot(83*Math.cos(j*2*pi/17),4+83*Math.sin(j*2*pi/17),20,'#ad5726');
      dot(0,0,98,'#f39a39');
      for(let j=0;j<17;j++)dot(78*Math.cos(j*2*pi/17),-6+78*Math.sin(j*2*pi/17),19,'#ffc260');
      dot(0,-8,90,'#ffc260');
      for(let i=0;i<53;i++){
        const a=rnd()*2*pi,d=90*Math.sqrt(rnd());
        dot(Math.cos(a)*d,Math.sin(a)*d-5,1.1+rnd()*2.4,i%3?'#e6983e':'#ffe69e');
      }
      for(const [a,b] of [[-70,-32],[-17,-71],[39,-59],[68,-20],[61,37],[12,64],[-41,57],[-74,18],[-26,-33],[24,-28],[-13,39]]){
        art(a,b,rnd()*3,.77+rnd()*.51,()=>{
          path('M-10 6 Q-16 -5 -4 -11 Q7 -16 11 -4 L11 6 Q4 14 -10 6Z','#66311f');
          path('M-10 -1 Q-7 -11 1 -9',null,'#aa633d',4);
        });
      }
      if(eyes)face(0,7,1.04,cocoa,'#f58c56');
    });
  }
  biscuit(282,320,.77,.18,false);
  biscuit(103,334,.73,-.33,false);
  biscuit(187,260,1.08,-.15,true);
  for(let s of [-1,1]){
    art(192+s*119,411,s*.29,1,()=>{
      path('M0 14 Q6 -19 0 -70',null,'#c88329',3);
      for(let i=0;i<4;i++)for(const d of [-1,1])dot(3+d*9,-i*14,5.5,'#e8a02e',12,d*.65);
      dot(0,-63,6,'#e8a02e',13);
    });
  }
  path('M0 395 Q205 444 384 395 V480 H0Z','#0f846e');
  for(let i=0;i<19;i++)dot(12+i*20,455,4.5,'#e6f3b8');
  title('可可曲奇','CHOCO  COOKIE',83,cocoa,'#228472');
}
function cereal(g) {
  const {art,path,rect,dot,star,face,title,sprinkles}=g;
  rect(0,0,384,480,0,'#4269b8');
  path('M0 109 Q119 54 262 91 Q325 103 384 81 V480 H0Z','#5b97dd');
  path('M0 324 Q67 285 188 316 Q297 344 384 290 V480 H0Z','#87c7f3');
  sprinkles(['#e4f3ff','#ffd76b','#fff7de'],102,328);
  for(const [x,y,s] of [[26,413,1],[323,426,1],[315,167,.43],[12,202,.46]]){
    art(x,y,0,s,()=>path('M-42 16 Q-40 -9 -11 -8 C-9 -42 44 -48 47 -10 Q81 -20 88 15Z','#fffde7'));
  }
  art(135,214,-.31,1,()=>{
    path('M12 -62 C-12 -27 16 19 64 15 C53 75 -34 88 -60 27 C-84 -24 -39 -72 12 -62Z','#ffd65e',cream,5);
    path('M-44 -2 Q-38 9 -30 -2 M-24 -3 Q-18 7 -11 -3',null,royal,3.5);
    dot(-44,11,6,'#ff9077',3.4);
  });
  for(const [x,y,r] of [[232,191,32],[292,239,23],[59,262,18],[310,300,18]]){
    star(x,y,r+5,cream,5,.2,.56);star(x,y,r,'#ffba2f',5,.2,.56);
  }
  // Breakfast bowl, pale rim with layered crunchy cereal rings.
  dot(193,403,98,'#558fd8',13);
  rect(148,382,91,20,9,'#e87953');
  path('M62 302 Q70 397 192 398 Q308 397 322 302Z','#e75254',royal,4);
  path('M79 310 Q91 384 192 385 Q292 380 303 310Z','#ff8570');
  dot(192,301,130,cream,29,0,royal,4);
  dot(192,300,110,'#ffe8b2',19);
  const ring=(x,y,r,a,k)=>{
    const cs=['#ffb33b','#f88363','#f5d457'];
    dot(x,y+4,r,'#cc712d',r*.76,a);
    dot(x,y,r,cs[k%3],r*.76,a,'#c47939',1.4);
    dot(x,y,r*.42,'#b76028',r*.31,a);
    dot(x,y+3,r*.34,'#fff1c7',r*.24,a);
    dot(x-4,y-r*.52,r*.25,'#ffe5a2',2,a);
  };
  for(let i=0;i<9;i++)ring(101+i*23,286+12*Math.sin(i*5.4),16,i*.63,i);
  for(let i=0;i<6;i++)ring(118+i*29,304+5*Math.sin(i*4),15,i*1.1,i+1);
  ring(244,246,18,-.55,1);ring(190,229,15,.45,2);
  face(192,352,.98,royal,'#fa5264');
  path('M0 455 Q132 427 231 449 Q330 465 384 444 V480 H0Z',royal);
  title('星星麦片','STAR  CEREAL',82,royal,'#315c9f');
}
function grain(ctx,seed,amount,ribs) {
  const {width:w,height:h}=ctx.canvas,rnd=seeded(seed);
  const img=ctx.getImageData(0,0,w,h),p=img.data;
  const row=new Float32Array(w);
  for(let x=0;x<w;x++)row[x]=ribs*Math.sin(2*pi*x*32/w)+rnd()*1.7;
  for(let i=0;i<p.length;i+=4){
    const value=amount*(rnd()+rnd()-1)+row[(i/4)%w]-.85;
    p[i]+=value;p[i+1]+=value;p[i+2]+=value;
  }
  ctx.putImageData(img,0,0);
  const fibers=[new Path2D(),new Path2D()];
  for(let i=0;i<w*h/75;i++){
    const x=rnd()*w,y=rnd()*h,t=rnd()*pi,d=1+rnd()*5;
    const p=fibers[i%2];
    p.moveTo(x,y);p.lineTo(x+d*Math.cos(t),y+d*Math.sin(t));
  }
  ctx.lineWidth=.8;
  ctx.strokeStyle='#fffcea2c';ctx.stroke(fibers[0]);
  ctx.strokeStyle='#582e1d1a';ctx.stroke(fibers[1]);
}
export function packageArt(i){
  if(!Number.isInteger(i)||i<0||i>3)i=0;
  if(!covers[i]){
    const canvas=surface(768,960),ctx=canvas.getContext('2d',{willReadFrequently:true});
    const g=tools(ctx);
    ctx.save();ctx.scale(2,2);
    [kraft,milk,cookies,cereal][i](g);
    ctx.restore();
    grain(ctx,355+i,i===0?15:8,i===0?2.8:.6);
    covers[i]=canvas;
  }
  return covers[i];
}
export function stock(i){
  if(!Number.isInteger(i)||i<0||i>3)i=0;
  if(!papers[i]){
    const canvas=surface(512,512),ctx=canvas.getContext('2d',{willReadFrequently:true});
    const {rect,dot,star}=tools(ctx);
    rect(0,0,512,512,0,pigments[i]);
    if(i>0)for(let y=0;y<6;y++)for(let x=0;x<6;x++){
      const u=(x+.25+.5*(y%2))*512/6,v=(y+.5)*512/6;
      if(i===1)dot(u,v,8,'#fff8e83b');
      else star(u,v,11,'#fff9e537',i===2?4:5,(x+y)%2?.3:0,.51);
    }
    grain(ctx,704+i,i===0?19:13,i===0?3.6:.5);
    papers[i]=canvas;
  }
  return papers[i];
}
