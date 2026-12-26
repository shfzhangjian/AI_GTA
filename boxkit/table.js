// Local 4:3 colour maps. A fixed seed keeps the grain and old cuts in place
// when switching between the bench and the close-up camera.
const W = 2048, H = 1536;
let oak, cuttingMat;

function random(seed) {
  return () => {
    seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
    return seed / 4294967296;
  };
}
function surface(w=W,h=H) {
  const canvas=document.createElement('canvas');
  canvas.width=w;
  canvas.height=h;
  return canvas.getContext('2d',{alpha:false});
}
function line(c,x0,y0,x1,y1) {
  c.moveTo(x0,y0); c.lineTo(x1,y1);
}
function stroke(c,width,color) {
  c.lineWidth=width; c.strokeStyle=color; c.stroke();
}
// One small, neutral noise tile works at several scales. Stretch it along
// the length of a board for open pores and keep it isotropic for PVC.
function noise(rand) {
  const c=surface(383,317), img=c.createImageData(383,317), p=img.data;
  for(let i=0;i<p.length;i+=4) {
    p[i]=p[i+1]=p[i+2]=Math.floor(255*rand());
    p[i+3]=255;
  }
  c.putImageData(img,0,0);
  return c.canvas;
}
function grain(c,tile,x,y,a) {
  c.save();
  c.globalCompositeOperation='overlay';
  c.globalAlpha=a;
  c.scale(x,y);
  c.fillStyle=c.createPattern(tile,'repeat');
  c.fillRect(0,0,W/x,H/y);
  c.restore();
}

// The long grain bends around each board's own heartwood. The two offset
// bands in each annual ring have different widths and different falloff.
function plank(c,r,top,bottom,base,branch) {
  c.save();
  const h=bottom-top;
  c.beginPath(); c.rect(0,top,W,h); c.clip();
  c.fillStyle=base; c.fillRect(0,top,W,h);
  const light=c.createLinearGradient(0,top,0,bottom);
  light.addColorStop(0,'#9c562414');
  light.addColorStop(.12+r()*.25,'#ffedbc21');
  light.addColorStop(.6+r()*.15,'#ab54200b');
  light.addColorStop(1,'#fff1cd14');
  c.fillStyle=light; c.fillRect(0,top,W,h);
  const a=2+r()*7, b=120+r()*85, phase=r()*8, slant=(r()-.5)*.027;
  const x0=branch ? branch[0] : W*r(), y0=branch ? branch[1] : h*(r()-.5);
  const strength=branch ? 1 : .28;
  function wave(x,y) {
    const dx=(x-x0)*.0021, dy=(y-y0)/h;
    const bend=55*strength*Math.exp(-1.25*dx*dx-5*dy*dy);
    const sweep=(a*Math.sin(x/b+phase+y*.009)+6*Math.sin(.003*x+phase)+
      1.37*Math.sin(.013*x+y*.037)+.66*Math.sin(.029*x+y*.019));
    let knot=0;
    if(branch) {
      const d=(x-x0)*.0083, v=(y-y0)/41;
      knot=17*v*Math.exp(-d*d-v*v);
    }
    return top+y+slant*(x-W*.5)+bend+knot+sweep;
  }
  const nodes=new Float32Array(65);
  for(let y=-102;y<h+65;) {
    const spacing=5+r()*11;
    let jitter=0;
    for(let i=0;i<=64;i++) {
      jitter=.76*jitter+(r()-.5);
      nodes[i]=wave(i*32,y)+jitter;
    }
    // Each strip is continuous. Only a few sections are conspicuous.
    const alpha=.6+r()*.4;
    for(let j=0;j<4;j++) {
      const offset=[0,-2.4,1.6,r()*spacing][j];
      c.beginPath();
      for(let i=0;i<=64;i++) c.lineTo(i*32,nodes[i]+offset+(r()-.5)*.84);
      c.globalAlpha=alpha;
      stroke(c,[2+r()*3,.9+r()*1.4,.45+r(),.48][j],
        ['#9c502711','#fff3c329','#97441c2e','#994b1933'][j]);
    }
    c.globalAlpha=1;
    y+=spacing;
  }
  // Small tapered flecks are scattered along the same grain, not across it.
  for (let pass=0;pass<3;pass++) {
    c.beginPath();
    for(let i=0;i<h*2;i++) {
      const x=r()*(W+56)-56, y=(h+100)*r()-68, w=2+42*r()**3;
      const yy=wave(x,y), end=yy+w*(slant+.022*Math.cos(.008*x+y*.02));
      c.moveTo(x,yy); c.lineTo(x+w*.32,yy+(end-yy)*.32-.31-r()*.95);
      c.lineTo(x+w,end); c.closePath();
    }
    c.fillStyle=['#8d471c30','#ffe4ad57','#90491923'][pass]; c.fill();
  }
  if(branch) {
    c.save();
    c.translate(x0,wave(x0,y0)); c.rotate(slant-.03);
    c.scale(3.6,.92);
    const spot=c.createRadialGradient(0,0,1,0,0,17);
    spot.addColorStop(0,'#74351460'); spot.addColorStop(.43,'#9b502432');
    spot.addColorStop(1,'#b9622500');
    c.fillStyle=spot; c.fillRect(-18,-18,36,36);
    for(let i=1;i<=4;i++) {
      c.beginPath(); c.ellipse(i*.87,-.3*i,i*4.7,i*3.4,.04,0,Math.PI*2);
      stroke(c,.5,'#98522636');
    }
    c.restore();
  }
  c.restore();
}

export function wood() {
  if(oak) return oak;
  const c=surface(), r=random(781), tile=noise(r);
  const boards=[
    [-90,154,'#e4ad74'], [154,421,'#eab77e',[1519,72]],
    [421,713,'#dfaa70'], [713,997,'#e9b77f'],
    [997,1269,'#e4ad77',[267,48]], [1269,1579,'#ecb982']
  ];
  boards.forEach(row=>plank(c,r,...row));
  grain(c,tile,101,9,.069);
  grain(c,tile,31,2.5,.085);
  grain(c,tile,8,1,.09);
  for(const [top] of boards) {
    if(top<0) continue;
    const seam=c.createLinearGradient(0,top-4,0,top+5);
    for (const [t,color] of [[0,'#ce823500'],[.23,'#fff1bc60'],[.44,'#98511fa8'],
      [.52,'#73300cb4'],[.69,'#96491528'],[1,'#79481a00']]) seam.addColorStop(t,color);
    c.fillStyle=seam; c.fillRect(0,top-4,W,9);
  }
  grain(c,tile,1,1,.042);
  oak=c.canvas;
  return oak;
}

const ink='rgba(220,255,241,';
function frame(c,margin,radius,width,alpha) {
  c.beginPath(); c.roundRect(margin,margin,W-margin*2,H-margin*2,radius);
  stroke(c,width,ink+alpha+')');
}
function guides(c) {
  // 40 x 30 squares of 48 texels. The origin lies inside the rounded rim.
  const x=64,y=48,cell=48;
  for(let major=0;major<=1;major++) {
    c.beginPath();
    for(let i=0;i<=40;i++) {
      if((i%5===0)!==Boolean(major)) continue;
      line(c,x+i*cell,y,x+i*cell,H-y);
      if(i<=30) line(c,x,y+i*cell,W-x,y+i*cell);
    }
    stroke(c,major ? 2 : 1.45,ink+(major ? '.37)' : '.23)'));
  }
  // Tick marks on all four sides, sub-divided into fifths.
  c.beginPath();
  for(let i=0;i<=200;i++) {
    const u=x+i*9.6,v=y+i*9.6;
    const d=i%25===0?24:i%5===0?16:7;
    line(c,u,y,u,y-d); line(c,u,H-y,u,H-y+d);
    if(i<=150) {
      line(c,x,v,x-d,v); line(c,W-x,v,W-x+d,v);
    }
  }
  stroke(c,1.85,ink+'.57)');
  c.beginPath();
  for(let i=1;i<8;i++) {
    for(let j=1;j<6;j++) {
      const u=x+i*240,v=y+j*240;
      line(c,u-6,v,u+6,v); line(c,u,v-6,u,v+6);
    }
  }
  stroke(c,2.5,ink+'.34)');
  // Compass and angle guides fit inside the corners of the scale.
  c.save(); c.translate(x,H-y);
  c.beginPath();
  for(const a of [Math.PI/6,Math.PI/4,Math.PI/3]) line(c,0,0,248*Math.cos(a),-248*Math.sin(a));
  for(const radius of [96,192,240]) {
    c.moveTo(0,-radius); c.arc(0,0,radius,-Math.PI/2,0);
  }
  for(let i=1;i<18;i++) {
    const a=i*Math.PI/36, d=i%3===0 ? 16 : 8;
    line(c,240*Math.cos(a),-240*Math.sin(a),(240-d)*Math.cos(a),-(240-d)*Math.sin(a));
  }
  stroke(c,1.95,ink+'.44)'); c.restore();
  c.save(); c.translate(W-x,y);
  c.beginPath();
  for (const radius of [72,120,168,216]) {
    c.moveTo(-radius,0); c.arc(0,0,radius,Math.PI,Math.PI/2,true);
  }
  line(c,0,0,-171,171); stroke(c,2,ink+'.39)'); c.restore();
  // Tiny scissors stencil followed by a dashed line.
  c.save(); c.translate(x+48,y+48); c.lineCap='round'; c.lineJoin='round';
  c.beginPath();
  for(const s of [-1,1]) {
    c.moveTo(-4,s*14); c.ellipse(-17,14*s,13,10,0,0,Math.PI*2);
    line(c,-7,s*9,29,-s*14);
  }
  stroke(c,4,ink+'.82)');
  c.setLineDash([11,10]); c.beginPath(); line(c,45,0,180,0); stroke(c,3,ink+'.72)'); c.restore();
  c.save(); c.translate(W-x-48,H-y-48);
  c.beginPath();
  for (let i=0;i<4;i++) {
    const r=7+i*3.6;
    c.moveTo(r-48*i,0); c.arc(-48*i,0,r,0,Math.PI*2);
  }
  stroke(c,2.6,ink+'.57)'); c.restore();
}

export function mat() {
  if(cuttingMat) return cuttingMat;
  const c=surface(), r=random(897), tile=noise(r);
  c.fillStyle='#368f83';
  c.fillRect(0,0,W,H);
  grain(c,tile,68,73,.024);
  frame(c,12,33,2.6,.55);
  frame(c,20,25,1.25,.31);
  guides(c);
  c.save();
  c.beginPath(); c.roundRect(26,26,W-52,H-52,18); c.clip();
  for(let i=0;i<122;i++) {
    const x=W*r(), y=H*r(), a=Math.PI*r(), d=28+410*r()**2;
    const u=x+d*Math.cos(a),v=y+d*Math.sin(a);
    c.beginPath(); line(c,x,y,u,v); stroke(c,.5+r(),'#05332e21');
    c.beginPath(); line(c,x+.8,y+.8,u+.8,v+.8); stroke(c,.8,'#c1f9de17');
  }
  c.restore();
  grain(c,tile,1,1,.055);
  cuttingMat=c.canvas;
  return cuttingMat;
}
