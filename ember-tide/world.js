// Ember Tide • scenery, parallax and traversable surfaces.
// Bake static pixel work once on entering a chapter, then scroll the strips independently.
(() => {
  'use strict';
  const W = 640, H = 360, Y = 209, PI = Math.PI, { sin, cos, floor, round, abs, sqrt } = Math;
  const colors = [
    // zenith, twilight, horizon, cloud shadow, cloud belly, rim, distant, middle, close, sea, tile, shadow, leaf, light, halo
    '443562 fd5556 ffc46a 614073 ce455f ff8a40 c85960 624062 29294f 6b3659 284058 101a35 479f84 ffc964 fff2ac',
    '2677aa 45c5cf ffe9a5 6eaed0 aadce0 fff6cf 78b4bd 437795 204459 156380 2f4a59 14233a 72c982 ffe493 ffffdf',
    '100d3a 442c83 fd6c99 2e2061 5f3b95 a0559d 86459b 472674 211949 25175b 263358 0e0c27 4ce5f8 ff6a9f ffc9c8',
    '092743 156278 8ef3ce 145973 2a7d8b 8dd7b4 358e91 1a626c 103752 0b4054 1a4354 061832 39d798 d4fd84 a3ffcf',
    '23255c 775a92 f7a091 3c346b 86547d cb7793 8a5d89 504170 242544 24254a 303452 101330 cc8146 ffc861 ffe2be',
    '2c0f2d b22737 ff9c30 531b2d 982938 ff6240 c33f35 742338 461631 d93619 562339 1c1128 e96438 ffbb37 ffe471',
    '31598f 78bfdf fff0d6 769aca a8c9e8 fff7fb 8aa9cc 446d9d 27365f 4774a9 284368 101a3c 84cee6 e9ffff ffffff',
    '141039 4f3a90 ff93b0 2b2057 553a8a 9661be 704898 462968 261649 2b1e57 41355d 130e31 65dadd f084f6 f4d2ff',
    '111641 384898 fc89a6 29275b 5d5093 987ab7 83578e 4b3473 251f4a 272655 413052 160f30 e76386 ffc286 fff3df',
    '491c40 e0494a ff973e 942440 cf3e41 ff8543 bc3d45 79213b 40172e 831c34 502538 1d1023 f36c42 ffbb42 ffd675',
    '070c29 282579 b86de5 302574 392fa1 6f6ac8 7a54b9 453989 211b53 342464 2d3361 090e29 5d9fe1 6cf5ef f5ceff',
    '240e32 8c2246 ffad53 4a143a 861638 ff5032 b93b44 651432 38132b 8e1832 402037 190e23 dc7645 ffd762 fff4c7'
  ].map(row => row.split(' ').map(v => '#' + v));
  let s = -1, seed, c, sky, cloud, far, mid, near, sea, tile, rays, rotors, dots, foam;
  const rng = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;
  const ri = (a, b) => floor(a + rng() * (b - a + 1));
  const mix = (a, b, t) => {
    const x = parseInt(a.slice(1),16), y = parseInt(b.slice(1),16);
    const n = k => round((1-t)*(x>>k&255)+t*(y>>k&255));
    return '#' + (0x1000000 + (n(16)<<16) + (n(8)<<8) + n(0)).toString(16).slice(1);
  };
  function layer(w,h,fn) {
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    const g = canvas.getContext('2d');
    g.imageSmoothingEnabled = false;
    if (fn) fn(g,w,h);
    return canvas;
  }
  function box(g,ink,x,y,w=1,h=1) {
    g.fillStyle=ink; g.fillRect(round(x),round(y),round(w),round(h));
  }
  function line(g,col,x,y,u,v,size=1) {
    const n=Math.max(abs(u-x),abs(v-y))|0;
    g.fillStyle=col;
    for(let i=0;i<=n;i++) {
      const k=i/(n||1);
      g.fillRect(round(x+(u-x)*k),round(y+(v-y)*k),size,size);
    }
  }
  function oval(g,col,x,y,a,b=a) {
    g.fillStyle=col;
    for(let i=-floor(b);i<=b;i++){
      const d=round(a*sqrt(1-(i/(b+.12))**2));
      g.fillRect(round(x)-d,round(y)+i,d*2+1,1);
    }
  }
  function wire(g,col,x,y,u,v,h,size=1) {
    g.fillStyle=col;
    const n=round(u-x);
    for(let i=0;i<n;i++) {
      const k=i/n;
      g.fillRect(round(x)+i,round(y+(v-y)*k+4*h*k*(1-k)),size,size);
    }
  }
  function gradient(g,w,y,h,a,b) {
    const l=g.createLinearGradient(0,y,0,y+h);
    l.addColorStop(0,a);l.addColorStop(1,b);
    box(g,l,0,y,w,h);
  }
  function glow(g,x,y,r,col,alpha=1) {
    const l=g.createRadialGradient(x,y,0,x,y,r), al=g.globalAlpha;
    l.addColorStop(0,col);l.addColorStop(1,col+'00');
    g.globalAlpha=al*alpha;
    box(g,l,x-r,y-r,2*r,2*r);
    g.globalAlpha=al;
  }
  function star(g,x,y,col,r) {
    box(g,col,x-r,y,r*2+1);
    box(g,col,x,y-r,1,r*2+1);
  }
  function skybox(g,w) {
    gradient(g,w,0,125,c[0],c[1]);
    gradient(g,w,125,Y-125,c[1],c[2]);
    if([2,3,7,8,10,11].includes(s)) {
      for(let i=0;i<(s===10?1350:265);i++){
        const x=ri(0,w),y=ri(0,160);
        g.globalAlpha=rng()*(1-y/200);
        star(g,x,y,c[14],rng()<.05?ri(1,2):0);
      }
      g.globalAlpha=1;
    }
    if([2,3,5,7].includes(s)) return;
    const x=430, y=[127,77,0,0,140,0,90,0,100,128,136,112][s];
    const r=[54,29,0,0,39,0,38,0,44,55,101,65][s];
    glow(g,x,y,r*3.4,c[2],.54);
    glow(g,x,y,r*1.5,c[14],.75);
    if (s===10) {
      oval(g,c[14],x,y,r+2);
      for(let a=-r;a<=r && a<Y-y;a++){
        const d=round(sqrt(r*r-a*a));
        box(g,mix('#ffbfb7','#4037a6',(a+r)/(2*r)),x-d,y+a,2*d+1);
        const stripe=ri(0,d*2);
        if(rng()<.6) box(g,'#ffdeee38',x-d,y+a,stripe,ri(1,2));
        box(g,'#1c134a66',x-d*.32,y+a,1.32*d);
      }
      for(let k=-3;k<3;k++){
        const a=205+k*5;
        for(let f=0;f<PI*2;f+=.003){
          if(sin(f)<0&&abs(a*cos(f))<r)continue;
          box(g,k===-1?'#ffefa8':'#ceafff70',x+cos(f)*a,y+sin(f)*27-cos(f)*a*.32,2,k===1?3:1);
        }
      }
    } else if (s===11) {
      for(let k=0;k<350;k++){
        const a=rng()*PI*2,d=r+ri(9,87);
        line(g,'#fffac426',x+cos(a)*r,y+sin(a)*r,x+cos(a)*d,y+sin(a)*d);
      }
      for(let k=1;k<4;k++)for(let a=0;a<6.29;a+=.006){
        const d=r+k*14;
        box(g,'#ffdc879b',x+d*cos(a),y+d*sin(a),1,1);
      }
      oval(g,c[14],x,y,r+3);
      oval(g,c[11],x,y,r);
      glow(g,x,y-6,r,c[8],.75);
      star(g,x,y,c[13],7);
      box(g,'#fff1bf91',x,y-r,1,r*2);
      glow(g,x,y,43,c[5],.36);
      glow(g,x,y,12,c[14],.72);
      star(g,x,y,c[14],6);
    } else {
      oval(g,c[14],x,y,r);
      if(s===8) for(let k=0;k<38;k++){
        const a=rng()*PI*2, d=rng()*(r-7);
        oval(g,'#e8aabb4a',x+cos(a)*d,y+sin(a)*d,ri(1,6));
      }
      if([0,4,9].includes(s)) for(let j=0;j<4;j++){
        box(g,c[2],x-r+2+j*4,y+r*(.4+j*.14),2*r-4-j*8,j%2+1);
      }
    }
  }
  // Pixel cumulus banks: backlit rounded lobes and ragged islets of reflected light.
  function cloudBank(g,x,y,w,h) {
    const bot=c[5],top=c[3],light=mix(c[5],c[2],.5);
    let lumps=[];
    for(let i=0;i<22;i++) {
      let k=rng(),q=sin(k*PI),a=ri(4,14)+w*q*.1,b=h*(.13+rng()*.32)*q+2;
      lumps.push([round(x+w*k),round(y-h*q*(.1+rng()*.4)),round(a),round(b)]);
    }
    for(let i=0;i<10;i++){
      const k=rng();
      lumps.push([x+w*k,y-ri(1,4),ri(7,19),ri(2,5)]);
    }
    const face=mix(c[3],c[4],.56);
    const more=[];
    for(const [u,v,a,b] of lumps) {
      for(let j=0;j<9;j++) {
        const ang=rng()*PI*2;
        const r=ri(1,5);
        more.push([u+round(a*cos(ang)),v+round(b*sin(ang)),r+ri(1,6),r]);
      }
    }
    const lit=[...lumps,...more];
    for(const [u,v,a,b] of lit)oval(g,light,u+1,v+1,a,b);
    for(const [u,v,a,b] of lit)oval(g,bot,u,v,a,b);
    for(const [u,v,a,b] of lit)if(b>=2)oval(g,c[4],u-2,v-1,a,b);
    for(const [u,v,a,b] of lit)if(b>=3)oval(g,face,u-3,v-3,a,b-1);
    for(const [u,v,a,b] of lit)if(b>=5)oval(g,top,u-7,v-6,a,b-1);
    for(let i=0;i<w*.34;i++){
      const u=ri(x-18,x+w+10),v=ri(y-4,y+8);
      box(g,v>y?(rng()<.4?bot:light):c[4],u,v,ri(3,24),ri(1,2));
    }
  }
  function clouds(g,w) {
    if(s===5||s===3)return;
    if(s===11) {
      g.globalAlpha=.83;
      for(let x=-28;x<w;x+=ri(140,242))cloudBank(g,x,ri(18,37),ri(163,262),ri(21,54));
      return;
    }
    if(s===10) {
      for(let i=0;i<21;i++){
        const u=ri(50,w-50),v=ri(18,145);
        line(g,'#efe2ff62',u,v,u+ri(8,45),v-12);
      }
      return;
    }
    for(let i=0;i<98;i++){
      g.globalAlpha=rng()*.7;
      box(g,c[5],ri(0,w),ri(61,162),ri(3,72),ri(1,2));
    }
    g.globalAlpha=.92;
    if(s===0){
      // A warm break in high marine cloud over the harbour.
      cloudBank(g,-62,69,177,94);
      cloudBank(g,27,45,201,78);
      cloudBank(g,127,24,154,65);
      cloudBank(g,232,14,131,50);
      cloudBank(g,461,62,198,69);
      cloudBank(g,501,36,212,81);
      cloudBank(g,673,46,245,59);
      cloudBank(g,927,52,142,41);
      cloudBank(g,1127,23,217,45);
      g.globalAlpha=.66;
      cloudBank(g,46,99,94,16);
      cloudBank(g,544,99,93,15);
      cloudBank(g,893,87,114,14);
      for(let j=0;j<268;j++){
        const x=ri(0,w),y=ri(49,166);
        const n=(x%640)/640;
        if(n>.44&&n<.69&&rng()<.66)continue;
        box(g,rng()<.5?c[5]:c[4],x,y,ri(2,28),ri(1,2));
      }
      return;
    }
    const extra=s===2||s===7;
    for(let x=70;x<w-50;x+=ri(175,300)){
      cloudBank(g,x,ri(26,65),ri(99,231),ri(34,80));
      if(extra) cloudBank(g,x-55,ri(73,126),ri(81,200),ri(44,87));
    }
    for(let x=-40;x<w;x+=ri(98,229)){
      if (x>205&&x<425) continue;
      g.globalAlpha=.74;
      cloudBank(g,x,ri(107,146),ri(64,168),ri(15,46));
    }
    g.globalAlpha=1;
  }
  function ridge(g,w,base,h,ink,ice=false) {
    let n=0,d=0;
    const phase=ri(0,86);
    for(let x=0;x<w;x++){
      d=d*.65+(rng()-.5)*1.7; n=n*.94+d;
      const p=x+phase;
      const edge=round(base+n-h*(abs(sin(p*PI/256))*.6+abs(cos(p*PI/128))*.32+sin(p*PI/32)*.1));
      box(g,ink,x,edge,1,Y-edge);
      if(ice) box(g,c[14],x,edge,1,Math.max(1,round((base-edge-h*.44)*(.24+sin(p*.18)*.18)+rng()*3)));
    }
  }
  function building(g,x,y,w,h,ink,lit) {
    const edge=mix(ink,c[2],.24), side=mix(ink,c[0],.22),lux=[2,7,10].includes(s);
    box(g,ink,x,y,w,h);
    const flank=ri(2,Math.max(3,w*.4));
    box(g,side,x,y,flank,h);
    box(g,edge,x+w-1,y,1,h);
    if(rng()<.7){
      box(g,ink,x+2,y-ri(2,6),w*.6,8);
      for(let a=0;a<3;a++)box(g,ink,x+ri(2,w-2),y-1,1,-ri(5,27));
    }
    if(!lit)return;
    for(let a=0;a<ri(1,5);a++){
      const u=x+ri(2,w-4), color=(rng()<.35?(lux?c[12]:c[5]):edge);
      box(g,color,u,y+2,1,ri(6,h*.8));
    }
    for(let j=6;j<h;j+=5){
      const q=ri(3,6);
      for(let i=2;i<w-2;i+=q)if(rng()<.35)box(g,rng()<.32?(lux?c[13]:c[5]):edge,x+i,y+j,q-2,ri(1,2));
    }
    if(lux&&w>12) {
      const col=rng()>.6?c[12]:c[13], yy=y+ri(3,15);
      box(g,col,x,yy,w,1);
      if(rng()<.75) {
        box(g,side,x-3,yy+5,8,29);
        for(let k=0;k<4;k++){
          const py=yy+7+k*6;
          box(g,col,x-2,py,6);
          box(g,col,x+ri(-2,2),py,1,5);
          box(g,col,x-2,py+3,ri(1,6));
        }
        glow(g,x+1,yy+17,24,col,.28);
      }
    }
  }
  function conifer(g,x,y,h,col,snow) {
    box(g,col,x-1,y,2,-h);
    for(let k=1;k<13;k++){
      const dx=h*k*.016*(.7+rng()*.5), v=y-h+h*k*.067;
      line(g,col,x,v,x+dx,v+dx*.59,2);
      line(g,col,x,v,x-dx,v+dx*.59,2);
      box(g,col,x-dx*.5,v+dx*.4,dx,h/10);
      if(snow&&k%3===1)line(g,'#d5edff',x-1,v,x-dx,v+dx*.59);
    }
  }
  function tree(g,x,y,h,col,lit) {
    const u=x+ri(-20,20),v=y-h,thick=Math.max(2,round(h*.036));
    const tint=s===8?mix(col,c[12],lit?.76:.45):mix(col,c[12],lit?.13:.04);
    const rim=mix(tint,c[12],.58),bright=s===8?'#ffbbb1':c[12];
    line(g,col,x,y,u,v,thick);
    const ends=[];
    for(let i=0;i<13;i++){
      const direction=i%2?-1:1;
      const spread=i===0?0:direction*(.07+rng()*.33);
      const tip=u+spread*h, high=v+(abs(spread)*.63+rng()*.14)*h;
      const a=high+.14*h,center=u+(a-v)/h*(x-u)+thick*.38;
      const mx=center+(tip-center)*.77;
      line(g,col,center,a,mx,high+.08*h,thick>>1||1);
      line(g,col,mx,high+.08*h,tip,high,Math.max(1,thick>>2));
      ends.push([tip,high]);
      if(s===3&&lit&&i%3===0)vine(g,tip,high,ri(19,55),col,c[12]);
    }
    ends.push([u,v]);
    for(const [tip,high] of ends) {
      const rad=Math.max(11,round(h*.115));
      oval(g,tint,tip,high,rad,rad*.42);
      for(let j=0;j<18;j++){
        const a=tip+ri(-rad,rad),b=high+ri(-7,8),r=ri(2,8);
        oval(g,tint,a,b,r,r*.6);
        if(lit&&j%2) {
          box(g,rim,a-2,b-r*.51,ri(3,7),1);
          box(g,bright,a+2,b-2,2,1);
        }
      }
    }
  }
  function cavern(g,w,ink) {
    let f=0;
    for(let x=0;x<w;x+=2){
      f=f*.82+ri(-5,5);
      let y=26+19*sin(x*.031)+abs(sin(x*.11))*9+f;
      box(g,ink,x,0,2,y);
      if(rng()<.3)box(g,ink,x,y-3,2,ri(4,21));
    }
    for(let x=0;x<w;x+=ri(85,187)){
      const t=ri(5,18);
      box(g,ink,x,0,t,Y);
      box(g,ink,x-5,0,t+8,ri(55,123));
      box(g,'#ffbc3566',x+t,80,1,123);
      const u=x+ri(19,44);
      box(g,'#ff812e',u,0,4,Y);
      box(g,c[13],u+1,0,1,Y);
      box(g,c[5],u+7,0,1,Y);
      glow(g,u+2,Y-9,44,c[13],.7);
    }
  }
  function distant(g,w) {
    if(s===5)cavern(g,w,c[6]);
    if(s===3) {
      for(let x=-10;x<w;x+=ri(17,73)){
        const u=x+ri(-25,26);
        line(g,c[6],x,0,u,Y,ri(5,14));
        for(let j=0;j<5;j++){
          const y=ri(13,105);
          line(g,c[6],x,y,x+ri(-36,36),y-37,3);
        }
      }
      for(let x=-60;x<w;x+=ri(47,65))tree(g,x,Y,ri(38,86),c[6],false);
      gradient(g,w,53,156,c[2]+'00',c[2]+'99');
      return;
    }
    ridge(g,w,205,s===6?145:s===8?85:46,c[6],s===6);
    if([0,2,4,7,9,10,11].includes(s)) {
      for(let x=0;x<w;x+=ri(7,21)) {
        const y=Y-ri(13,s===2?124:s===9?84:53);
        building(g,x,y,ri(6,19),Y-y,c[6],false);
      }
    }
    if(s===1||s===6||s===8){
      ridge(g,w,221,77,mix(c[6],c[7],.38));
      for(let x=0;x<w;x+=ri(8,15))conifer(g,x,Y,ri(16,45),c[6],false);
    }
    gradient(g,w,Y-86,86,c[2]+'00',c[2]+'73');
  }
  function bridge(g,x,u,y,w,col,dismantled=false) {
    const tall=s===6||s===0;
    for(let p=x;p<u;p+=w) {
      const h=tall?round(w*.37):0;
      if(dismantled&&rng()<.26)continue;
      box(g,col,p,y-h,5,Y-y+h);
      if(s!==5)box(g,c[5],p+1,y-h,2);
      box(g,col,p-3,y+4,11,3);
      box(g,col,p,y,w,4);
      box(g,col,p,y-3,w);
      for(let i=1;i<w;i+=7){
        box(g,col,p+i,y-3,1,3);
        if(h)box(g,col,p+i,y-h+4*(h-9)*i*(w-i)/w/w,1,h-4*(h-9)*i*(w-i)/w/w);
      }
      if(h) {
        wire(g,col,p,y-h,p+w,y-h,h-9,2);
        box(g,col,p+w,y-h,4,Y-y+h);
      } else {
        for(let j=p;j<p+w;j+=20){
          line(g,col,j,y+4,j+10,y+13);
          line(g,col,j+10,y+13,j+20,y+4);
        }
        box(g,col,p,y+13,w);
      }
    }
  }
  function crane(g,x,y,size,dir,ink) {
    const end=x+dir*size;
    box(g,ink,x-1,y-17,4,Y-y+17);
    box(g,ink,x-6,y-3,11,8);
    box(g,ink,x-dir*22,y,dir*(size+22),3);
    box(g,ink,x-dir*23,y,dir*10,7);
    box(g,ink,x-2,y-22,4,9);
    line(g,ink,x-dir*24,y,x,y-21);
    line(g,ink,x,y-21,end,y);
    line(g,ink,x,y-21,end-dir*17,y);
    box(g,ink,end-dir*9,y,1,29);
    box(g,ink,end-dir*11,y+26,4,4);
    box(g,c[13],x,y-21,2,1);
    line(g,ink,x,y+23,x-11,Y,3);
    line(g,ink,x,y+23,x+11,Y,3);
  }
  function wreck(g,x,y,d,col) {
    const w=ri(99,164);
    const top=(a)=>y+round(a*d*.18);
    for(let i=0;i<w;i++)box(g,col,x+i,top(i),1,Math.min(Y-top(i),i));
    for(let i=3;i<w;i+=7)box(g,c[5],x+i,top(i)+3,3,1);
    let p=x+w*.59,v=top(w*.59);
    box(g,col,p,v-18,32,25);
    box(g,col,p-3,v-25,35,10);
    for(let j=0;j<5;j++)box(g,c[6],p+j*6,v-22,4,2);
    box(g,col,p+21,v-42,9,22);
    line(g,col,p+3,v-20,p+12*d,v-62,2);
    line(g,col,p+12*d,v-62,x+9,top(9));
    line(g,col,p+12*d,v-62,x+w,top(w));
    for(let j=0;j<3;j++)box(g,col,x+16+j*13,top(16+j*13)-ri(5,11),12,14);
  }
  function beacon(g,x,h,col,lit) {
    const y=Y-h;
    for(let k=0;k<4;k++) {
      line(g,col,x,y+5,x-11,Y,2);
      line(g,col,x,y+5,x+11,Y,2);
      let v=y+h*k/4;
      line(g,col,x-3*k,v,x+3*k+3,v+h/4);
      line(g,col,x+3*k,v,x-3*k-3,v+h/4);
      box(g,col,x-k*4-6,v,k*8+14,3);
      box(g,col,x-k*4+1,v-7,k*8+2,8);
      box(g,c[13],x+k*4+1,v-4,1,2);
    }
    box(g,col,x,y-22,2,30);
    if(lit)glow(g,x,y-22,18,c[12]);
    star(g,x,y-22,c[14],1);
  }
  function palace(g,x,y,n) {
    const col=c[7];
    box(g,col,x,y-28,2,29);
    for(let j=0;j<n;j++){
      const w=18+j*3,v=y+j*17;
      for(let i=-w;i<=w;i++){
        const z=abs(i/w);
        box(g,col,x+i,v-z**7*4+z**.65*12,1,4);
      }
      box(g,col,x-w*.55,v+6,w*1.1,17);
      for(let i=-w*.5;i<w*.5;i+=4)box(g,c[13],x+i,v+12,2,4);
    }
    box(g,col,x-23,y+n*17,46,Y-y-n*17);
  }
  function citadel(g,x,h,ink) {
    let y=Y-h;
    building(g,x-11,y,23,h,ink,true);
    building(g,x-19,y+29,14,h-29,ink,true);
    building(g,x+5,y+41,13,h-41,ink,true);
    box(g,ink,x-7,y-13,10,16);
    box(g,ink,x-5,y-35,2,31);
    box(g,ink,x+4,y-19,1,30);
    for(let i=0;i<7;i++)box(g,ink,x-11+ri(1,18),y,2,-ri(3,16));
    box(g,c[13],x+3,y+7,2,19);
    box(g,c[13],x-5,y-35,2,2);
    if(s===11) {
      line(g,c[13],x-16,y+50,x,y+75);
      line(g,c[13],x,y+75,x+16,y+50);
      star(g,x,y+54,c[14],4);
    }
  }
  function landscape(g,w) {
    const ink=c[7];
    if(s===0) {
      for(let x=0;x<w;x+=640){
        bridge(g,x-6,x+305,186,106,ink);
        for(let i=0;i<17;i++){
          const u=x+ri(5,196),h=ri(20,73);
          building(g,u,Y-h,ri(7,25),h,ink,true);
        }
        citadel(g,x+129,117,ink);
        building(g,x+179,110,19,99,ink,true);
        building(g,x+205,155,17,54,ink,true);
        crane(g,x+243,145,65,1,ink);
        crane(g,x+507,134,63,-1,ink);
        crane(g,x+535,109,67,-1,ink);
        for(let i=0;i<16;i++){
          const u=x+ri(536,626),h=ri(27,86);
          building(g,u,Y-h,ri(7,18),h,ink,true);
        }
        box(g,ink,x+463,Y-6,177,6);
        box(g,ink,x+10,Y-5,310,5);
        // Last fragments of the coastal transit ring.
        const ox=x+85;
        for(let a=2.9;a<4.75;a+=.012) {
          box(g,ink,ox+42*cos(a),171+42*sin(a),5,5);
          box(g,ink,ox+47*cos(a),171+47*sin(a),1,1);
          if(round(a*100)%12===0)box(g,ink,ox+45*cos(a),171+45*sin(a),3,3);
        }
        building(g,x+82,115,13,95,ink,true);
        for(let n=0;n<3;n++) {
          const h=ri(3,8);
          box(g,ink,x+ri(367,448),Y-h,16,h);
        }
      }
    } else if (s===1) {
      bridge(g,0,w,189,100,ink);
      for(let x=44;x<w;x+=ri(111,207)){
        const r=ri(30,61),y=Y-r*2;
        box(g,ink,x-2,y,5,Y-y);
        box(g,ink,x-3,y+r,7,r);
        box(g,c[5],x-2,y,1,2*r);
        rotors.push([x,y,r]);
      }
    } else if(s===2||s===7){
      for(let x=0;x<w;x+=ri(17,45)){
        const h=ri(22,s===2?143:58);
        building(g,x,Y-h,ri(12,37),h,ink,true);
      }
      if(s===2)for(let x=60;x<w;x+=ri(213,319))citadel(g,x,ri(141,175),ink);
      if(s===7)for(let x=63;x<w;x+=ri(105,183))beacon(g,x,ri(54,169),ink,true);
      bridge(g,0,w,175,80,ink);
    } else if (s===3) {
      for(let x=-36;x<w;x+=ri(84,154)){
        const u=x+ri(-27,27),t=ri(12,30);
        line(g,ink,x,0,u,Y,t);
        for(let j=0;j<8;j++)line(g,ink,u,Y-36,u+ri(-44,44),Y,ri(3,11));
        tree(g,u,Y,ri(167,226),ink,false);
        const v=ri(24,51);
        for(let j=0;j<10;j++) {
          const px=x+ri(-31,49),h=ri(10,63);
          box(g,ink,px,v,1,h);
          box(g,c[12],px,v+h,1,3);
        }
      }
      for(let x=0;x<w;x+=ri(25,77)){
        const h=ri(15,39);
        box(g,ink,x-2,Y-h,4,h);
        oval(g,ink,x,Y-h,h*.42,h*.18);
        box(g,c[12],x-h*.37,Y-h,h*.74,2);
        glow(g,x,Y-h,18,c[12],.64);
      }
    } else if(s===4) {
      for(let x=21;x<w;x+=ri(220,265))crane(g,x,ri(86,151),ri(49,83),rng()<.5?1:-1,ink);
      for(let x=3;x<w;x+=ri(179,242))wreck(g,x,ri(172,190),rng()<.5?1:-1,ink);
    } else if(s===5) {
      bridge(g,0,w,116,80,ink);
      for(let x=15;x<w;x+=160) {
        building(g,x,143,25,66,ink,true);
        box(g,ink,x+4,78,9,76);
        box(g,c[5],x+4,79,9,1);
        wire(g,ink,x+5,111,x+165,97,32,2);
      }
      wire(g,ink,-140,111,20,97,32,2);
    } else if(s===6) {
      bridge(g,0,w,154,127,ink);
      for(let x=0;x<w;x+=ri(4,24))conifer(g,x,Y,ri(21,59),ink,true);
    } else if(s===8) {
      for(let x=64;x<w;x+=ri(276,344))palace(g,x,ri(88,112),5);
      for(let x=0;x<w;x+=ri(69,148))tree(g,x,Y,ri(28,71),ink,true);
    } else if(s===9){
      for(let x=0;x<w;x+=120){
        box(g,ink,x,152,120,57);
        for(let k=0;k<6;k++){
          box(g,ink,x+k*20,144,13,8);
          box(g,c[13],x+k*20+4,172,2,9);
        }
        citadel(g,x+17,ri(76,123),ink);
      }
    } else if(s===10) {
      for(let x=0;x<w;x++){
        const v=round(146+60*cos(x*PI*4/w));
        box(g,ink,x,v,1,6);
        box(g,c[12],x,v,1);
        if(x%16===0)box(g,c[13],x,v+3,3);
      }
      for(let x=53;x<w;x+=ri(172,258))citadel(g,x,ri(37,114),ink);
    } else if(s===11) {
      for(let x=0;x<w;x+=640){
        for(let k=0;k<3;k++) {
          citadel(g,x+109+k*55,81+k*35,ink);
          citadel(g,x+514+k*50,166-k*30,ink);
        }
      }
    }
    if(s!==5)gradient(g,w,Y-70,70,c[2]+'00',c[2]+(s===0?'36':'52'));
  }
  function vine(g,x,y,h,ink,tip) {
    const bend=ri(-5,4);
    for(let j=0;j<h;j++){
      const u=x+round(bend*j/h+sin(j*.43));
      box(g,ink,u,y+j);
      if(j%3===0) {
        const d=ri(1,3)*(j%2?-1:1);
        box(g,rng()<.24?tip:ink,u,y+j,d,2);
        box(g,ink,u+d,y+j+1,1,2);
      }
    }
  }
  function pole(g,x,y) {
    const ink=c[8],edge=mix(ink,c[5],.44);
    box(g,ink,x-3,y-8,6,H);
    box(g,edge,x+2,y-8,1,H);
    for(let j=0;j<2;j++){
      box(g,ink,x-18,y+j*16,37,3);
      box(g,edge,x-18,y+j*16,37);
      for(let a=-16;a<=16;a+=8)box(g,ink,x+a,y+j*16-4,3,5);
      line(g,ink,x,y+j*16+15,x+16,y+j*16,2);
    }
    box(g,ink,x-11,y+28,10,19);
    box(g,edge,x-10,y+29,2,16);
    for(let j=0;j<8;j++)box(g,edge,x-3,y+ri(2,144),6);
    line(g,ink,x-8,y+38,x+2,y+79,2);
    box(g,c[13],x-9,y+31,6);
    glow(g,x-8,y+31,10,c[13],.35);
    if(s===0||s===1)for(let j=0;j<6;j++)vine(g,x+ri(-16,17),y+18,ri(7,36),ink,edge);
  }
  function jetty(g,x,y,w) {
    const ink=c[8],edge=mix(ink,c[6],.45);
    box(g,ink,x,y,w,10);
    box(g,edge,x,y,w);
    box(g,ink,x,y-12,w,2);
    box(g,ink,x,y-8,w);
    for(let i=0;i<w-7;i+=14){
      box(g,ink,x+i,y-13,2,14);
      if(i%42===0) {
        box(g,ink,x+i,y,6,H-y);
        box(g,edge,x+i+1,y+18,2,H-y);
        line(g,ink,x+i+1,y+21,x+i+14,y+8,3);
      }
      if(rng()<.55)vine(g,x+i,y+7,ri(6,32),ink,edge);
    }
  }
  function foreground(g,w) {
    const ink=c[8];
    if(s===8||s===3) {
      for(let x=25;x<w;x+=ri(363,494)) {
        tree(g,x,294,ri(180,254),ink,true);
        if(s===8) {
          const u=x+183;
          box(g,ink,u-38,148,77,5);
          box(g,ink,u-43,138,87,6);
          box(g,c[12],u-43,138,87);
          for(const d of [-1,1]){
            box(g,ink,u+29*d-3,144,6,216);
            box(g,ink,u+d*43-3,136,6,6);
            box(g,ink,u+d*37,144,1,15);
            oval(g,c[12],u+d*37,160,3,5);
            glow(g,u+d*37,160,12,c[13],.5);
          }
        }
      }
    } else if(s===6) {
      for(let x=12;x<w;x+=ri(250,381)) {
        for(let j=0;j<6;j++)conifer(g,x+ri(-23,45),330,ri(104,196),ink,true);
      }
    } else if(s===10||s===11){
      for(let x=26;x<w;x+=ri(233,405)) {
        const y=ri(65,194);
        box(g,ink,x,y,18,H-y);
        box(g,c[13],x+13,y+1,1,87);
        for(let k=0;k<4;k++){
          box(g,ink,x-3,y+42*k+7,24,7);
          box(g,c[13],x-1,y+42*k+9,19);
        }
        star(g,x+8,y-13,c[13],4);
      }
    } else if(s===5) {
      for(let x=0;x<w;x+=ri(201,310)){
        const h=ri(39,131);
        for(let j=0;j<h;j+=6){
          box(g,ink,x,j,5,4);
          box(g,ink,x+1,j+4,2,2);
        }
        box(g,ink,x-12,h,29,5);
        box(g,c[13],x-10,h+4,25,2);
        glow(g,x+2,h+6,37,c[13],.37);
        box(g,ink,x+37,0,19,H);
        box(g,c[7],x+39,0,3,H);
        for(let i=12;i<320;i+=51)box(g,ink,x+32,i,29,8);
      }
    } else {
      const anchors=[[29,31],[613,105],[954,72],[1391,127],[1720,54],[1949,81]];
      for(let j=0;j<anchors.length;j++){
        const [x,y]=anchors[j],[u,v]=anchors[j+1]||[w+29,31];
        pole(g,x,y);
        if(j===5) {
          // Repeat the span on both edges so its sag survives horizontal wrapping.
          for(const d of [-w,0]){
            wire(g,ink,x+d,y,u+d,v,34);
            wire(g,ink,x+d,y+17,u+d,v+17,27);
          }
        } else if(j===0||j===2) {
          // Leave open sky over the centre of the opening vista.
          wire(g,ink,x+7,y+9,x+212,-11,34);
          wire(g,ink,x+12,y+17,x+212,-5,35);
          wire(g,ink,u-214,-19,u-12,v,59);
          wire(g,ink,u-214,-14,u-9,v+17,54);
        } else {
          wire(g,ink,x,y,u,v,42);
          wire(g,ink,x+9,y+17,u-13,v+17,41);
        }
      }
      for(let x=0;x<w;x+=ri(476,555)){
        const y=ri(215,253);
        const span=x===0?67:ri(83,126);
        jetty(g,x,y,span);
        for(let k=0;k<4;k++) {
          const h=ri(14,32),u=x+ri(3,span-h-1);
          box(g,ink,u,y-h,h,h);
          box(g,c[7],u+1,y-h+1,h-1,2);
          box(g,c[7],u+3,y-h+8,h-7);
          box(g,c[7],u+h-5,y-h+2,2,h-4);
        }
      }
    }
  }
  function grass(g,x,y,n) {
    const dark=mix(c[12],c[11],.63);
    for(let j=0;j<n;j++){
      const u=x+ri(-12,11),h=ri(3,13),d=ri(-7,8);
      line(g,dark,u,y,u+d,y-h,2);
      line(g,c[12],u+d*.53,y-h*.5,u+d,y-h);
      if(rng()<.3)box(g,c[13],u+d,y-h-1,2,2);
    }
  }
  function tiles(g,w,h) {
    const deep=c[11],wall=c[10],slate=mix(deep,wall,.64),edge=mix(wall,c[14],.27);
    // Structural panels, pipes and broken ribs below the deck.
    box(g,deep,0,0,w,h);
    for(let y=12;y<h;y+=48)for(let x=0;x<w;x+=64) {
      const u=x+ri(0,3);
      box(g,slate,u+2,y+4,57,41);
      box(g,deep,u+4,y+7,52,35);
      box(g,wall,u+4,y+32,54,4);
      box(g,deep,u+1,y+40,62,5);
      box(g,slate,u+4,y+40,55,1);
      if(rng()<.6){
        box(g,slate,u+5,y+10,24,21);
        for(let j=0;j<5;j++)box(g,deep,u+8,y+j*3+14,18,2);
        box(g,wall,u+32,y+12,17,2);
      } else {
        line(g,wall,u+8,y+35,u+32,y+12,4);
        line(g,wall,u+32,y+12,u+53,y+35,4);
      }
      if(rng()<.45){
        box(g,wall,u+30,y+4,9,39);
        box(g,slate,u+32,y+3,2,42);
        box(g,deep,u+26,y+17,17,6);
        box(g,wall,u+27,y+18,15,4);
      }
      for(let k=0;k<11;k++)box(g,rng()<.5?slate:deep,u+ri(1,58),y+ri(5,42),ri(1,4),ri(1,3));
    }
    gradient(g,w,16,h,deep+'12',deep);
    const seedBeforeGrain=seed;
    for(let j=0;j<400;j++){
      const x=(j*137+floor(sin(j*13)*8))%w,y=14+floor(57*abs(cos(j*11)));
      box(g,j%4?'#0c122744':'#e3896b21',x,y,ri(1,3),1);
    }
    seed=seedBeforeGrain;
    for(let x=0;x<w;x+=64){
      box(g,wall,x+2,12,5,46);
      box(g,slate,x+5,13,2,39);
      box(g,wall,x,31,9,5);
      box(g,edge,x+2,32,3);
      if(x%192===0){
        wire(g,deep,x+9,12,x+115,14,43,3);
        wire(g,deep,x+9,12,x+129,14,34,2);
      }
    }
    // Walkable lip. The broken warm line reads against either daylight or night scenes.
    box(g,deep,0,0,w,15);
    box(g,c[13],0,0,w,2);
    for(let x=0;x<w;x+=32) {
      box(g,wall,x,2,31,9);
      box(g,edge,x+1,2,29,3);
      box(g,slate,x+2,8,27,3);
      box(g,deep,x+2,9,3,2);
      box(g,deep,x+27,9,2,2);
      box(g,c[14],x+ri(0,14),0,ri(3,16),1);
      box(g,deep,x+ri(0,26),5,ri(3,5),1);
      if (x%128===32) {
        for(let k=0;k<4;k++)line(g,c[13],x+7+k*6,9,x+10+k*6,6,2);
      }
      if(x%128===0) {
        box(g,wall,x+9,12,15,5);
        box(g,c[13],x+11,13,11,2);
        glow(g,x+16,15,13,c[13],.26);
      }
      if([0,1,3,4,8].includes(s)&&rng()<.65) {
        const u=x+ri(1,15);
        for(let j=0;j<6;j++)vine(g,u+ri(0,14),3,ri(8,34),mix(c[12],deep,.45),c[12]);
        for(let j=0;j<14;j++)box(g,rng()<.29?c[13]:c[12],u+ri(-2,14),ri(0,6),ri(1,4),2);
      } else if(s===6){
        for(let j=0;j<6;j++)box(g,c[12],x+ri(0,31),2,ri(1,2),ri(2,14));
        box(g,c[14],x,0,32,3);
      }
    }
  }
  function prepare(stage) {
    if(stage===s)return;
    s=stage;c=colors[s];seed=5017+stage*941;rotors=[];
    sky=layer(768,Y,skybox);
    cloud=layer(1280,Y,clouds);
    seed=2077+s*941;
    far=layer(1280,Y,distant);
    mid=layer(1280,Y,landscape);
    seed=69310+s*941;
    near=layer(2048,H,foreground);
    sea=layer(W,Y);
    rays=s===3?layer(W+48,Y, g=>{
      for(let j=0;j<5;j++){
        const u=95+j*148;
        for(let k=0;k<31;k++)line(g,'#aeffdc08',u+k,0,u-74+k*2,Y,2);
      }
    }):null;
    tile=layer(768,240,tiles);
    dots=Array.from({length:196},()=>[ri(0,W),ri(0,H),rng(),rng()*6.28]);
    foam=Array.from({length:445},()=>[ri(0,W),rng()**1.4,rng()*6.28,ri(1,13),rng()]);
  }
  function strip(g,canvas,x) {
    const w=canvas.width;
    let u=-((round(x)%w+w)%w);
    g.drawImage(canvas,u,0);
    if(u+w<W)g.drawImage(canvas,u+w,0);
  }
  function reflection(g,cam,t,sunX) {
    gradient(g,W,Y,H-Y,mix(c[2],c[9],.51),c[9]);
    g.globalAlpha=s===5?.22:.54;
    for(let y=0;y<H-Y;y+=2) {
      const u=round((sin(t*3+y*.6)*4+sin(y*2+t*2)*3)*(1+y*.024));
      g.drawImage(sea,0,Y-y-2,W,2,u,Y+y,W,2);
    }
    g.globalAlpha=1;
    const isSun=![2,3,5,7,10].includes(s);
    if(isSun){
      glow(g,sunX,Y+16,117,c[13],.73);
      if(s===0) {
        glow(g,sunX,Y+58,126,'#ff672b',.62);
        glow(g,sunX,Y+35,51,'#fff5ac',.76);
      }
    }
    gradient(g,W,Y,H-Y,c[9]+'00',c[11]+'de');
    for(let i=0;i<foam.length;i++){
      const [u,p,a,d,q]=foam[i],v=Y+2+p*149;
      const offset=sin(a+t*(q+1)+v*.06)*6;
      const fire=isSun&&i<(s===0?191:109);
      let x=fire?sunX+((u/W-.5)*(45+138*p)+offset):((u+offset-cam*.04)%W+W)%W;
      g.globalAlpha=(fire?(s===0?.97:.77):.44)*(.74+.26*cos(4*t+a))*(1-p*.52);
      const light=fire||isSun&&abs(x-sunX)<35+26*p;
      box(g,light?(i%4===0?c[2]:c[14]):q>.5?c[9]:c[5],x,v+sin(t+a)*.6,d*((fire?1.3:.8)+p*1.8),p>.4&&i%4===1?2:1);
    }
    g.globalAlpha=1;

  }
  function back(ctx,stage,cam,t) {
    prepare(stage);
    const g=sea.getContext('2d'), sunOffset=57+round(46*sin(cam*.00043));
    ctx.save();ctx.imageSmoothingEnabled=false;
    g.drawImage(sky,-sunOffset,0);
    strip(g,cloud,cam*.045+t*(s===7?12:2));
    strip(g,far,cam*.106);
    const flash=s===7&&(t%7.1<.1||t%7.1>.22&&t%7.1<.27);
    if(flash){
      let x=150+round(sin(floor(t/7.1))*120),y=0;
      for(let j=0;j<12;j++){
        let u=x+round(sin(j*8.7)*22);
        line(g,c[14],x,y,u,y+16,2);
        x=u;y+=16;
      }
      box(g,'#ecaaff60',0,0,W,Y);
    }
    strip(g,mid,cam*.225);
    for(const [u,v,r] of rotors) {
      const x=((u-round(cam*.225)+100)%1280+1280)%1280-100;
      if(x>W+r)continue;
      for(let j=0;j<3;j++){
        const a=t*.85+j*2.094+u;
        line(g,c[7],x,v,x+r*cos(a),v+r*sin(a),2);
        line(g,c[7],x+r*.13*cos(a+.3),v+r*.13*sin(a+.3),x+r*.76*cos(a),v+r*.76*sin(a),3);
      }
      oval(g,c[13],x,v,2);
    }
    if(rays)g.drawImage(rays,-24+round(13*sin(t*.23)),0);
    if(s===0||s===1||s===4||s===6||s===8){
      for(let j=0;j<7;j++) {
        const x=round(((244-cam*.13+t*11+j*22)%799+799)%799-33);
        const y=round(74+sin(t*.67+j*.61)*7+abs(j-3)*6+j%2*7);
        const h=round(1.4+sin(t*4+.86*j)*1.9);
        const col=s===0?c[14]:c[7];
        line(g,col,x-4,y-h,x,y);
        line(g,col,x,y,x+4,y-h);
      }
    }
    ctx.drawImage(sea,0,0);
    reflection(ctx,cam,t,430-sunOffset);
    ctx.globalAlpha=.74;
    strip(ctx,near,cam*.56);
    ctx.globalAlpha=1;
    gradient(ctx,W,Y,78,c[2]+'00',c[2]+'20');
    gradient(ctx,W,Y+78,H-Y-78,c[2]+'20',c[2]+'00');
    ctx.restore();
  }
  function deck(g,p,t,cam) {
    if(p.x>cam+W+16||p.x+p.w<cam-16)return;
    if(p.broken){
      if(p.cooldown<.55) {
        g.globalAlpha=.52+.33*cos(t*27);
        for(let j=0;j<p.w;j+=7)box(g,'#ffb46b',p.x+j,p.y,4,1);
        g.globalAlpha=1;
      }
      return;
    }
    const x=round(p.x),y=round(p.y),w=round(p.w),deep=c[11],ground=p.type==='ground';
    const h=ground?H-y+5:Math.max(round(p.h),8);
    if(ground&&[0,1,3,4,8].includes(s)){
      seed=384+x;
      for(let k=24;k<w-16;k+=ri(90,184)){
        const u=x+k;
        grass(g,u,y-1,ri(8,16));
      }
    }
    const lift=p.type==='lift',broken=p.type==='crumble';
    const edge=lift?'#78fff2':broken?'#ff9054':c[13];
    const move=p.shake>0?round(sin(t*84)*2):0;
    g.save();
    g.translate(move,0);
    box(g,deep,x-1,y,w+2,h+1);
    for(let a=0;a<w;) {
      const u=((x+a)%tile.width+tile.width)%tile.width;
      const b=Math.min(w-a,tile.width-u),z=Math.min(h,tile.height);
      if(x+a+b>cam&&x+a<cam+W)g.drawImage(tile,u,0,b,z,x+a,y,b,z);
      a+=b;
    }
    for(const u of [x,x+w-4]){
      box(g,deep,u,y,4,h);
      box(g,c[10],u+1,y+2,2,h-3);
      box(g,edge,u,y,4,3);
      box(g,c[14],u+1,y+1,2);
      if(ground) for(let a=15;a<h;a+=18)box(g,c[10],u-1,y+a,6,3);
    }
    if(!ground) {
      box(g,deep,x+3,y+h-1,w-6,2);
      box(g,edge,x,y,w,2);
      if(lift) {
        for(let v of [x+8,x+w-15]){
          box(g,deep,v-2,y+h-1,11,4);
          box(g,edge,v,y+h+1,7,2);
          box(g,'#78ffef66',v+1,y+h+3,5,4+sin(t*32)*2);
          glow(g,v+3,y+h+3,13,edge,.47);
        }
        const u=x+w/2;
        line(g,edge,u-4,y+7,u,y+4,2);
        line(g,edge,u,y+4,u+4,y+7,2);
      } else if(broken){
        for(let j=13;j<w-4;j+=17){
          line(g,deep,x+j,y,x+j-3,y+4,2);
          line(g,deep,x+j-3,y+4,x+j+1,y+h-1,2);
          if(p.shake)box(g,'#ffa253',x+j,y+h+2+((t*73+j)%27),2,2);
        }
        if(p.shake>0&&sin(t*54)>0)box(g,'#ff553c80',x,y,w,h);
      } else if(w>=38) {
        box(g,deep,x+6,y+h,w-12,3);
        box(g,c[10],x+8,y+h,w-16,2);
        box(g,edge,x+w/2-6,y+h,12,1);
      }
    }
    g.restore();
  }
  function traps(g,a,t) {
    const x=round(a.x),y=round(a.y),w=round(a.w),h=round(a.h),col='#ff3650';
    if(a.type==='laser'){
      const horiz=w>h,d=horiz?w:h;
      g.save();
      g.translate(x+w/2,y+h/2);
      if(!horiz)g.rotate(PI/2);
      for(let k=-1;k<=1;k+=2){
        box(g,c[11],k*d/2-3,-8,6,16);
        box(g,col,k*d/2-2,-5,4,10);
      }
      if(a.active){
        const r=Math.max(2,round(Math.min(w,h)/2));
        box(g,'#ff174465',-d/2,-r-4,d,2*r+8);
        box(g,col,-d/2,-r,d,2*r);
        box(g,'#ffeed7',-d/2,-1,d,2);
      } else {
        g.globalAlpha=a.warn?.72+sin(t*35)*.23:.31;
        for(let j=-d/2;j<d/2;j+=6)box(g,a.warn?'#ff5e46':col,j,0,4,a.warn?2:1);
      }
      g.restore();
      return;
    }
    const n=Math.max(1,round(w/10)),b=w/n;
    box(g,c[11],x,y+h-3,w,4);
    box(g,col,x,y+h-2,w);
    for(let k=0;k<n;k++){
      const u=x+(k+.5)*b;
      for(let j=0;j<h-2;j++){
        const r=round(b*.44*j/h);
        box(g,'#6e173d',u-r-1,y+j,2*r+3);
        box(g,col,u-r,y+j,r*2+1);
        box(g,'#ffbf8b',u-r,y+j,1);
      }
      box(g,'#fffad8',u,y,1,3);
    }
  }
  function flag(g,obj,t) {
    const x=round(obj.x),y=round(obj.y),ink=obj.active?'#75ffdc':c[14];
    box(g,c[11],x-9,y-4,19,4);
    box(g,c[10],x-6,y-7,13,5);
    box(g,ink,x-4,y-4,9,1);
    box(g,c[11],x-1,y-50,3,44);
    box(g,ink,x-1,y-48,1,38);
    for(let i=0;i<24;i++){
      const v=y-46+sin(i*.28-t*5)*i*.094;
      box(g,c[11],x+2+i,v-1,1,16);
      box(g,obj.active?'#10937e':'#e1363c',x+2+i,v,1,14);
      box(g,ink,x+2+i,v+2,1,1);
    }
    star(g,x+12,y-38,ink,3);
    glow(g,x,y-51,16,ink,.5);
    star(g,x,y-51,ink,3);
    if(obj.active)for(let i=0;i<5;i++)box(g,ink,x+sin(i*71+t)*12,y-((t*22+i*13)%51),1,2);
  }
  function terrain(g,stage,cam,t,platforms,hazards,checkpoint) {
    prepare(stage);g.save();g.imageSmoothingEnabled=false;g.translate(-round(cam),0);
    for(const p of platforms)deck(g,p,t,cam);
    for(const a of hazards)if(a.x+a.w>cam-8&&a.x<cam+W+8)traps(g,a,t);
    if(checkpoint&&abs(checkpoint.x-cam-W/2)<W/2+35)flag(g,checkpoint,t);
    g.restore();
  }
  function front(g,stage,cam,t) {
    prepare(stage);g.save();
    const rain=[2,4,7].includes(s),snow=s===6,petals=s===8;
    const count=rain?178:snow?106:petals||s===3||s===5?61:31;
    for(let i=0;i<count;i++){
      const [u,v,q,a]=dots[i];
      const dx=rain?-149:snow||petals?-16:8,dy=rain?390:snow?36:petals?21:-14;
      const x=((u+dx*t*(q+.65)-cam*(.24+q)+sin(t+a)*(rain?0:8))%W+W)%W;
      const y=((v+dy*t*(q+.61))%H+H)%H;
      if(rain) {
        g.globalAlpha=.14+.3*q;
        line(g,c[14],x,y,x-3,y+7+8*q);
      } else {
        g.globalAlpha=.31+.26*q+.26*sin(t*2+a);
        if(petals)box(g,'#ffbfcf',x,y,3,1+sin(t*3+a));
        else if(snow)box(g,c[14],x,y,q>.6?2:1,q>.6?2:1);
        else if(s===3||s===10){
          if(i%4===1)glow(g,x,y,6,c[12],.7);
          star(g,x,y,c[14],i%9===0?1:0);
        } else box(g,i%3?c[13]:c[14],x,y,1+(q>.7),1+(q>.4));
      }
    }
    g.restore();
  }
  window.World={back,terrain,front};
})();
