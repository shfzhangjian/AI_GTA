// Ember Tide · pixel actors. Anchor at the centre of the character's feet.
// All animation parts are drawn in integer pixels, then mirrored as one sprite.
(() => {
  "use strict";
  const names = ['锚爪','裂风隼','雨幕执刑官','磷火花后','深潜巨像','熔炉暴君','霜脊狼王','雷鸣天眼','月蚀九尾','绯红将军','星环织者','日冕之主'];
  const {sin,cos,round:R,abs,max,min,sqrt,PI} = Math, TAU=PI*2;
  const ink='#0d1021',black='#070b19',deep='#1d2238',slate='#35425b',steel='#647996',ice='#a1c7d1',white='#fffee8';
  const cherry='#b52e4b',red='#ff4946',hot='#ff9650',gold='#ffdb78',aqua='#6dfaff';
  const board=document.createElement('canvas');
  board.width=256; board.height=208;
  const g=board.getContext('2d');
  g.imageSmoothingEnabled=false;
  function start(w,h) {
    g.setTransform(1,0,0,1,128,166);
    g.clearRect(-w,-h,w*2,h+35);
  }
  function stamp(ctx,o,w,h,alpha=1,facing=o.dir) {
    if (o.hurt>0) {
      g.globalCompositeOperation='source-atop';
      g.globalAlpha=min(o.stage===undefined?.58:.31,max(0,(o.hurt-.055)*8));
      rect(-w,-h,w*2,h+35,'#fff5d9');
      g.globalCompositeOperation='source-over';g.globalAlpha=1;
    }
    ctx.save();
    ctx.imageSmoothingEnabled=false;
    ctx.globalAlpha*=alpha;
    ctx.translate(R(o.x),R(o.y));
    if(facing<0)ctx.scale(-1,1);
    ctx.drawImage(board,128-w,166-h,w*2,h+35,-w,-h,w*2,h+35);
    ctx.restore();
  }
  function rect(x,y,w,h,c){
    g.fillStyle=c;g.fillRect(R(x),R(y),R(w),R(h));
  }
  function shadow(fn,offsetX=0,offsetY=0) {
    g.save();g.translate(R(offsetX),R(offsetY));g.scale(-1,1);fn();g.restore();
  }
  function pair(fn) {fn(1);shadow(()=>fn(-1));}
  function move(x,y,fn){g.save();g.translate(R(x),R(y));fn();g.restore();}
  function line(x,y,u,v,w,c){
    x=R(x);y=R(y);u=R(u);v=R(v);w=R(w);
    const length=max(abs(u-x),abs(v-y),1), k=w>>1;
    g.fillStyle=c;
    for(let i=0;i<=length;i++)g.fillRect(x-k+R((u-x)*i/length),y-k+R((v-y)*i/length),w,w);
  }
  function ellipse(x,y,rx,ry,c) {
    x=R(x);y=R(y);rx=R(rx);ry=R(ry);
    g.fillStyle=c;
    for(let j=-ry;j<=ry;j++){
      const w=R(rx*sqrt(1-j*j/((ry+.2)**2)));
      g.fillRect(x-w,y+j,w*2+1,1);
    }
  }
  function circ(x,y,r,c){ellipse(x,y,r,r,c);}
  function ring(x,y,rx,ry,w,c,from=0,end=TAU) {
    const n=Math.ceil(max(rx,ry)*(end-from)*1.08), k=w>>1;
    g.fillStyle=c;
    for(let i=0;i<=n;i++){
      const a=from+i*(end-from)/n;
      g.fillRect(R(x+rx*cos(a))-k,R(y+ry*sin(a))-k,w,w);
    }
  }
  // Even-odd scan conversion keeps the sloped armour edges on the same pixel grid.
  function poly(c,...p) {
    let lo=200,hi=-200;
    for(let i=1;i<p.length;i+=2){p[i]=R(p[i]);lo=min(lo,p[i]);hi=max(hi,p[i]);}
    g.fillStyle=c;
    const q=[];
    for(let y=lo;y<hi;y++) {
      q.length=0;
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        const a=p[i+1],b=p[j+1];
        if((a>y)!=(b>y))q.push(R(p[i]+(p[j]-p[i])*(y+.5-a)/(b-a)));
      }
      if(q.length===2){g.fillRect(min(q[0],q[1]),y,abs(q[1]-q[0]),1);continue;}
      q.sort((a,b)=>a-b);
      for(let i=0;i<q.length;i+=2)g.fillRect(q[i],y,q[i+1]-q[i],1);
    }
  }
  function box(x,y,w,h,d,c) {
    rect(x+d,y,w-2*d,h,c);
    rect(x,y+d,w,h-d*2,c);
    for(let i=1;i<d;i++){
      rect(x+d-i,y+i,w-2*(d-i),1,c);
      rect(x+d-i,y+h-i-1,w-2*(d-i),1,c);
    }
  }
  function pattern(rows,x,y,pal){
    for(let i=0;i<rows.length;i++){
      const s=rows[i];
      for(let j=0;j<s.length;){
        const v=s[j];let k=j+1;
        while(s[k]===v)k++;
        if(pal[v])rect(x+j,y+i,k-j,1,pal[v]);
        j=k;
      }
    }
  }
  function glow(x,y,r,c,strength=.2){
    g.globalAlpha=strength*.42;circ(x,y,r,c);
    g.globalAlpha=strength*.64;circ(x,y,r*.72,c);
    g.globalAlpha=strength;circ(x,y,r*.5,c);
    g.globalAlpha=1;
  }
  const hair=[
    '      #    ##     ',
    '  #   #w###w#     ',
    '  #w##wwwwww##### ',
    '  #wwwwwwwwwwwh#  ',
    ' ##wwwwwwwwwwww## ',
    '#hwwwwwwwwwwwwwwh#',
    ' #hhwwwwhhwwwhww# ',
    '  #hhhwhshwha#hw# ',
    ' #shhshshshaap#h# ',
    '#sshssssh#aa#pp## ',
    ' ##ss#f#s#pa#ppa# ',
    '  #s#hg###patp#  ',
    '  #d#sa#f#aaaa#  ',
    '   #d##ffffrr##  ',
    '    ##rrrffr#    ',
  ];
  const heroPal=[
    {'#':ink,w:'#fff9df',h:'#d6e7e8',s:'#97abc2',a:'#efab77',p:'#ffda9d',t:aqua,d:'#535773',r:'#aa1c36',f:'#ff4835',g:gold,b:hot,l:'#fff999'},
    {'#':ink,w:'#618bd0',h:'#3d5697',s:'#28345c',a:'#f5a97f',p:'#ffe5bd',t:'#afffff',d:'#1e2049',r:'#08688f',f:'#22dce6',g:aqua,b:'#23b7de',l:'#c2ffff'}
  ];
  // Cache the hinged parts once. Nearest-neighbour rotation keeps the pixel grid crisp.
  function part(draw){
    start(24,24);
    draw();
    const img=document.createElement('canvas');
    img.width=img.height=48;
    img.getContext('2d').drawImage(board,104,142,48,48,0,0,48,48);
    return img;
  }
  function pose(img,x,y,angle){
    g.save();g.translate(R(x),R(y));g.rotate(angle);g.drawImage(img,-24,-24);g.restore();
  }
  const heads=heroPal.map((pal,alt)=>[false,true].map(blink=>part(()=>{
    if(alt){
      poly(ink,-3,-10,-9,-14,-15,-12,-12,-12,-15,-6,-10,-8,-11,-4,-4,-8);
      line(-5,-9,-11,-11,2,pal.w);rect(-8,-11,2,3,pal.f);
    }
    pattern(hair,-9,-14,pal);
    if(alt){
      rect(-4,-10,4,1,'#91d1ee');rect(0,-11,2,1,'#91d1ee');rect(4,-10,2,1,'#88beea');
    }
    rect(-6,-1,6,2,pal.f);rect(-5,1,6,1,pal.r);
    if(blink){rect(3,-5,2,3,pal.p);rect(3,-4,2,1,ink);}
  })));
  const blasters=heroPal.map(pal=>part(()=>pattern([
    ' #######      ',
    '#iiiiss#####  ',
    '#sssssss#ii###',
    '#sggbbbbbb#ff#',
    '#sggddddd##ff#',
    '#ddddddd#ss###',
    ' ##########   ',
    '  ###         '
  ],3,-4,{...pal,i:ice,s:steel,d:slate})));
  function hero(ctx,p,t){
    start(52,60);
    const alt=p.id===1?1:0,pal=heroPal[alt],run=abs(p.vx)>12,air=!p.ground,
      dash=p.dash>0,slash=p.slash>0,hurt=p.hurt>.05,down=p.down>0;
    const aiming=(p.manualAim||p.fire>0)&&!dash&&!slash&&!down;
    const facing=aiming?(p.shotDir||p.dir):p.dir, travel=run&&p.vx*facing<0?-1:1;
    const aim=aiming?(p.aim||0):dash?.5:hurt?-.5:run?-.06:.25;
    // Lean away from steep upward shots so the raised arm clears the face.
    const lift=aiming?max(0,-sin(aim))**2:0;
    const a=t*17.8*travel,f=sin(a),lean=down?2:hurt?-3:dash?5:min(run?2*travel:0,2-R(6*lift));
    const y=down?-6:dash?-10:hurt?-13:air?-15:run?-14-R(abs(cos(a))*2):-15+R(.65*sin(t*4.8));
    const hx=dash?lean+2:min(lean,3-R(11*lift));
    // Two independent cloth tips, changing drag and lift as the runner accelerates.
    const scarfX=hx-5*travel, scarfY=y-7;
    for(let k=1;k>=0;k--){
      const len=down?14:dash?41:run||air?28-k*6:21-k*6;
      const flutter=sin(t*(run?13:7)+k*1.2);
      let last=scarfY;
      for(let i=0;i<len;i++){
        let drag=down?9:dash?-4:air?max(-12,min(10,-p.vy*.046)):run?-3:3;
        const j=i/len,dy=R(scarfY+drag*j+sin(j*6-t*(run?12:7)+k)*j*(dash?1.5:4)+flutter*j*1.8+k*3*j);
        const width=max(1,R((k?3:5)-j*j*3));
        const x=scarfX-i*travel;
        rect(x,min(dy,last)-1,1,width+abs(last-dy)+2,k?ink:pal.r);
        rect(x,min(dy,last),1,width+abs(last-dy),k?pal.r:pal.f);
        if(!k&&i<len*.82)rect(x,dy,1,1,alt?'#b2ffff':'#ff9160');
        last=dy;
      }
    }
    // Animated two-segment greaves with bright heel fittings.
    function leg(s){
      let x=s*4,heel=-2,knee=s*3;
      if(down){x=s>0?7:-8;knee=s>0?7:-4;}
      else if(dash){x=s>0?6:-11;heel=s<0?-4:-2;knee=s>0?7:-6;}
      else if(air){x=s>0?3:-7;heel=s>0?-6:-3;knee=s>0?6:-2;}
      else if(run){x=R(8*f*s);heel=-2-R(5*max(0,s*cos(a)));knee=x*.52+max(1,s*cos(a)*6);}
      const ky=down?-4:(y+heel+2)*.5-(air&&s>0?2:0);
      const base=s<0?deep:slate;
      line(s,y+3,knee,ky,6,ink);line(knee,ky,x,heel-1,5,ink);
      line(s,y+3,knee,ky,4,base);line(knee,ky,x,heel-1,3,s<0?deep:'#27334e');
      rect(x-2,heel-1,6,3,ink);rect(x-1,heel-1,4,1,base);
      rect(x-2,heel-3,3,1,s<0?pal.r:pal.b);
      rect(knee-1,ky-1,3,2,s<0?slate:steel);
    }
    leg(-1);leg(1);
    if(!down&&!dash){
      line(lean+1,y-3,lean-11,y+8,4,ink);line(lean+1,y-3,lean-11,y+8,2,'#576d8a');
      rect(lean-12,y+7,2,2,pal.g);
    }
    poly(ink,lean-6,y-6,lean+6,y-6,5,y+3,8,y+6,2,y+7,-2,y+6,-8,y+7,-5,y+1);
    poly('#22314b',lean-4,y-5,lean+4,y-5,3,y+3,5,y+5,-5,y+5);
    rect(lean+1,y-3,3,3,steel); rect(lean+2,y-3,2,2,pal.g);
    rect(-4,y+2,9,2,ink);rect(1,y+2,3,2,pal.b);rect(2,y+2,1,1,pal.g);
    rect(-5,y+2,3,3,'#895044');rect(-5,y+2,3,1,pal.b);
    const bx=lean-4,dx=dash?bx-8:air?bx-5:run?bx+f*4-1:bx-1;
    line(bx,y-3,dx,y+1,5,ink);line(bx,y-3,dx,y,3,slate);
    rect(bx-2,y-4,4,2,steel);rect(bx-1,y-4,3,1,ice);rect(bx-2,y-3,3,1,pal.b);
    rect(dx-2,y,3,1,pal.r);
    const hy=y-(down?1:5)+R(.55*sin(t*5+.5));
    const blink=(t+.75)%4.2<.12||down||hurt;
    pose(heads[alt][blink?1:0],hx,hy,aiming?aim*.38:0);
    if(!down){
      if(slash){
        const u=max(0,min(1,(.22-p.slash)/.18)), cut=-1.1+u*(air?2.25:1.48);
        const x=lean+R(cos(cut)*8),z=y-2+R(sin(cut)*8);
        line(lean-1,y-2,x,z,6,ink);line(lean-1,y-2,x,z,4,slate);
        const l=23*(p.slash<.04?.65:1),tx=x+l*cos(cut),ty=z+l*sin(cut);
        line(x,z,tx,ty,4,pal.f);line(x,z,tx,ty,2,pal.l);
        line(tx,ty,tx+4*cos(cut),ty+4*sin(cut),1,white);
        line(x-3*sin(cut),z+3*cos(cut),x+3*sin(cut),z-3*cos(cut),2,ink);
        rect(x-1,z-1,3,3,pal.g);
      } else {
        // Keep the muzzle at (0,-16) + 15 * aim, independent of the run cycle.
        const co=cos(aim),si=sin(aim),x=aiming?0:lean-2,z=aiming?-16:y-3*si;
        const wristX=x+6*co-2*si,wristY=z+6*si+2*co;
        line(lean-1,y-2,wristX,wristY,6,ink);line(lean-1,y-2,wristX,wristY,3,steel);
        line(lean-1,y-2,wristX,wristY,1,ice);
        pose(blasters[alt],x,z,aim);
        if(aiming&&p.fire>.085){
          glow(18*co,-16+18*si,7,pal.g,.24);
          line(16*co,-16+16*si,21*co,-16+21*si,3,pal.l);
        }
      }
    }
    stamp(ctx,p,52,60,p.inv>0&&sin(t*34)<0?.53:1,facing);
  }

  // A pin of light and layered ceramic housings unify the corrupted machines.
  function pin(x,y,c=steel){
    rect(x-1,y-1,3,3,ink);rect(x,y,1,1,c);
  }
  function eye(x,y,r,c=red,flash=false) {
    circ(x,y,r+2,black);circ(x,y,r+1,flash?white:cherry);
    circ(x,y,r,c);circ(x,y,max(0,r-2),flash?white:gold);
    rect(x-1,y-1,2,2,white);glow(x,y,r+4,c,.25);
  }
  function machineLimb(x,y,u,v,w,c=slate,shine=steel){
    line(x,y,u,v,w+3,ink);
    line(x,y,u,v,w,deep);
    line(x,y-1,u,v-1,w-2,c);
    line(x,y-(w>>1),u,v-(w>>1),1,shine);
  }
  function enemy(ctx,e,t) {
    start(39,56);
    const a=12*t+(e.x*.026),s=sin(a), b=sin(a*.47),
      warn=e.warn>0,lit=warn?white:red,walk=abs(e.vx)>8;
    const leg=(dir,k,z,end,last)=>{machineLimb(k*dir,z,end*dir,last,4);rect(dir*end-2,last,5,2,ink);};
    switch(e.kind) {
      case 'crawler':{
        for(let i=0;i<4;i++){
          let dir=i<2?-1:1,n=sin(a+PI*i+dir),rise=walk?R(max(0,3*cos(a+PI*i+dir))):0;
          let k=(i%2?5:10)+R(walk?n*2:0);
          line(dir*3,-8,dir*k,-8+rise,3,ink);leg(dir,k,-8-rise,k+2,-2-rise);
        }
        move(0,-11+R(walk?s:b),()=>{
          poly(ink,-14,-11,-7,-8,-9,-12,1,-7,7,-7,12,-3,11,4,7,7,-9,7,-13,1);
          poly('#6d394d',-12,-9,-4,-5,-7,-10,3,-6,8,-5,11,-1,8,4,-7,4);
          poly('#c4665f',-9,-5,3,-6,8,-4,10,-2,-6,-1);
          line(-6,-5,4,-5,1,hot);line(-8,-4,-5,2,2,slate);
          line(-3,-4,-1,1,2,slate);rect(-6,3,7,1,red);
          box(1,-3,12,9,2,ink);rect(3,0,8,2,lit);
          eye(7,1,2,lit,warn);
          poly(ice,4,5,7,5,7,9);poly(steel,8,5,11,5,10,8);
        });
        break;
      }
      case 'flyer':{
        const f=R(sin(t*29)*6);
        pair(()=>{
          poly(ink,2,-15,10,-20+f,18,-23+f,15,-12+f,6,-8);
          poly('#77869e',5,-14,16,-21+f,13,-14+f,7,-11);
          line(7,-15,15,-20+f,1,ice);
          line(9,-12,13,-16+f,1,lit);
          line(5,-9,11,-4-f*.3,4,ink);line(6,-9,11,-5-f*.3,1,hot);
        });
        ellipse(0,-12,10,9,ink);ellipse(0,-14,8,6,slate);
        line(-6,-17,3,-19,2,steel);line(-4,-19,1,-19,1,ice);
        box(-5,-15,15,10,3,deep);eye(3,-10,4,lit,warn);
        rect(-4,-3,8,2,black);rect(-3,-2,6,1,hot);
        rect(-2,-1,4,2+R(s),lit);
        break;
      }
      case 'sentry':{
        box(-12,-7,24,7,2,ink);
        for(let k=-9;k<10;k+=6){circ(k,-4,2,slate);rect(k,-4,1,1,steel);}
        box(-9,-16,17,11,2,ink);rect(-7,-14,14,7,slate);
        for(let k=-12;k<-6;k+=2)rect(-6,k,10,1,deep);
        line(-7,-19,-9,-32,1,ink);rect(-10,-33,3,3,lit);
        move(0,warn?-18:-19+R(b),()=>{
          box(-10,-9,19,15,3,ink);box(-9,-8,16,12,2,'#8a504d');
          rect(-7,-8,10,2,'#f8a962');rect(-9,-6,14,3,'#c07148');
          rect(-7,-2,4,1,ink);rect(-7,0,4,1,ink);
          rect(2,-2,12,8,ink);rect(5,0,8,3,steel);
          rect(11,-3,5,10,deep);rect(13,-1,3,6,lit);
          eye(3,1,3,lit,warn);
          if(warn)glow(16,2,8,hot,.4);
        });
        break;
      }
      case 'brute':{
        pair(d=>{
          const x=7+R(walk?d*s*4:0);
          machineLimb(5,-14,x,-5,7);
          box(x-4,-6,11,6,1,ink);rect(x-3,-5,8,2,steel);
        });
        move(0,-21+R(s),()=>{
          box(-14,-10,28,21,5,ink);box(-12,-9,24,17,4,'#8f3946');
          box(-8,-6,15,13,3,deep);
          pair(d=>{
            const x=warn?17:15,y=warn?-6:5+R(d*b*2);
            machineLimb(10,-5,x,y,7);
            box(8,-12,11,13,3,ink);box(9,-11,9,9,2,'#be4646');
            rect(10,-11,6,2,'#f78456');pin(13,-6);
            box(x-5,y-2,11,14,2,black);box(x-4,y-1,9,10,1,slate);
            rect(x-3,y,7,2,steel);rect(x-3,y+6,7,1,lit);
          });
          box(-7,-16,15,11,3,ink);rect(-4,-15,10,2,steel);
          rect(-3,-11,11,2,lit);rect(3,-11,4,2,white);eye(1,1,4,lit,warn);
        });
        break;
      }
      case 'wisp':{
        const n=sin(t*4);
        for(let k=0;k<5;k++){
          let f=t*3+k*1.257, x=R(cos(f)*10),y=-13+R(sin(f)*10);
          line(x,y,x-sin(f)*4,y+cos(f)*4,3,ink);
          line(x,y,x-sin(f)*3,y+cos(f)*3,1,lit);
        }
        ellipse(0,-12,8,9,ink);circ(0,-12,7,'#653767');
        poly('#c75db0',0,-20,7,-14,1,-9,-6,-14);
        eye(0,-13,warn?5:3,'#ff69b1',warn);
        line(-3,-5,R(n*4),1,2,'#9c4782');
        line(3,-4,R(n*3)+3,0,1,'#ff90ab');break;
      }
      default:{
        pair(d=>{
          const k=5+R(walk?s*4:0),u=walk?max(cos(a)*d*3,0):0;
          machineLimb(1,-12,k,-3-u,4);rect(k-2,-3-u,6,3,ink);rect(k-2,-4-u,4,1,hot);
        });
        move(0,-18+R(s),()=>{
          poly('#9f3045',-1,-4,-16,-9+s*3,-12,-5+s*2,-19,-1+s*3,-2,0);
          box(-7,-4,14,13,3,ink);rect(-5,-3,10,6,slate);
          line(1,0,6,-1,2,lit);
          box(-6,-14,15,12,4,ink);poly('#753d6a',-5,-9,-2,-13,6,-13,10,-8,2,-9);
          line(-2,-13,6,-13,1,red);rect(0,-8,9,2,lit);rect(4,-8,3,2,white);
          machineLimb(-5,-1,3,4,5);
          const x=warn?3:14,y=warn?-19:-6;
          line(5,5,x,y,4,ink);line(5,5,x,y,2,lit);line(6,4,x,y,1,gold);
        });
      }
    }
    if(warn){glow(0,e.kind==='brute'?-21:-12,16,red,.12+.12*abs(s));}
    stamp(ctx,e,39,56);
  }

  // Each guardian has its own cut of armour, motion cycle and light spectrum.
  // Palette order: shadow, enamel, bevel, specular, core, inner fire.
  const schemes=[
    ['#592c39','#b34738','#eb7140','#ffb75d','#ff3626','#ffcd54'],
    ['#29375e','#527997','#b0cccf','#fff4d6','#26e7dc','#aaffff'],
    ['#312249','#583d78','#9663a7','#f1a1d2','#fd3272','#ffb382'],
    ['#143343','#19756f','#58be89','#b7ff80','#ff459f','#ffd066'],
    ['#423042','#8d554a','#bc8c5d','#f9d58e','#04e7bd','#aaffed'],
    ['#442039','#782e3f','#cc5740','#ff8942','#ff5124','#ffe33f'],
    ['#283271','#497dc5','#80ceef','#ecffff','#3cefff','#efffab'],
    ['#34235a','#634da1','#ae83dd','#ffe6ad','#ffb113','#fff353'],
    ['#592454','#bc4c76','#f0b4ae','#fff4d7','#ff4684','#ffdd8b'],
    ['#4a1f39','#ab2441','#f04644','#ffad49','#ff5f35','#ffed7e'],
    ['#193453','#1c6882','#4faeb4','#d5ffff','#ff8c69','#ffe693'],
    ['#402549','#9e4b4d','#e6a054','#fff5bc','#ff431e','#ffdb49']
  ];
  function plate(x,y,w,h,p,d=4) {
    box(x-2,y-2,w+4,h+4,d+1,ink);
    box(x,y,w,h,d,p[0]);
    box(x+1,y,w-2,h-4,d-1,p[1]);
    box(x+2,y+1,w-5,max(2,R(h/4)),2,p[2]);
    rect(x+d,y,w-2*d,1,p[3]);
    rect(x+1,y+d,1,h-d*2,p[2]);
    rect(x+w-2,y+d,1,h-d*2,p[0]);
  }
  function bolt(x,y,r,p){
    circ(x,y,r+2,ink);circ(x,y,r,p[2]);circ(x,y+1,r-1,p[0]);circ(x,y,r-2,deep);
    rect(x-1,y-1,3,3,ink);rect(x,y-1,1,2,p[3]);
  }
  function shard(x,y,u,v,w,p,ridge=0){
    // A faceted fin. The off-axis ridge makes paired fins read as left and right.
    const l=max(1,Math.hypot(u-x,v-y)),dx=(v-y)/l,dy=(x-u)/l;
    const fx=x*.72+u*.28,fy=y*.72+v*.28;
    const tx=fx+ridge*dx,ty=fy+ridge*dy;
    poly(ink,x+2*dy,y-2*dx,fx+(w+2)*dx,fy+(w+2)*dy,u-3*dy,v+3*dx,fx-(w+2)*dx,fy-(w+2)*dy);
    poly(p[0],x,y,fx+w*dx,fy+w*dy,u,v,fx-w*dx,fy-w*dy);
    poly(p[1],x,y,tx,ty,u,v,fx-w*dx,fy-w*dy);
    poly(p[2],tx,ty,u,v,fx-w*dx,fy-w*dy);
    line(fx-w*dx,fy-w*dy,u,v,1,p[3]);
    line(tx,ty,u*.7+x*.3,v*.7+y*.3,1,p[2]);
  }
  function core(x,y,r,o,iris=false) {
    const {p,t,q,s,warn}=o, a=t*(q+1), f=sin(t*(warn?30:6));
    circ(x,y,r+5,black);circ(x,y,r+3,p[0]);circ(x,y-1,r+2,p[2]);
    circ(x,y,r+1,ink);circ(x,y,r,p[0]);circ(x,y,r-1,p[4]);
    for(let k=0;k<4;k++){
      const angle=k*Math.PI/2+a;
      ring(x,y,r+3,r+3,2,p[3],angle,angle+.65);
      if(q>=2)ring(x,y,r+5,r+5,1,p[4],-angle,-angle+.95);
    }
    circ(x,y,max(1,r*.66+f),p[5]);
    if(iris){
      let open=warn?5:2;
      ellipse(x+1,y,open,r-1,ink);ellipse(x+1,y,open-1,r-4,p[4]);rect(x,y-4,2,4,white);
    } else {
      circ(x,y,R(r*(warn?.65:.32)),white);rect(x-3,y-2,7,3,white);
    }
    rect(x-r*.65,y-r*.55,2,2,white);
    glow(x,y,r+6,p[4],(warn?.33:.14)+f*.07);
    if(warn){
      rect(x-r-9,y,2*r+19,1,p[5]);rect(x-r-3,y,2*r+7,1,white);
      ring(x,y,r+6+R(f*3),r+6+R(f*3),1,p[5]);
    }
  }
  function turbine(x,y,r,o) {
    const {t,p,q}=o;
    circ(x,y,r+2,ink);circ(x,y,r,p[1]);circ(x,y,r-2,p[2]);circ(x,y,r-3,deep);
    for(let i=0;i<8;i++){
      const a=i*PI/4+t*(3+q);
      line(x+(r-4)*cos(a),y+(r-4)*sin(a),x+3*cos(a+.6),y+3*sin(a+.6),2,p[1]);
    }
    circ(x,y,4,ink);circ(x,y,3,p[4]);rect(x-1,y-1,3,3,p[5]);
  }
  function cable(x,y,u,v,drop,c){
    let lastX=x,lastY=y;
    for(let i=1;i<=8;i++){
      const n=i/8,x1=x+n*(u-x),y1=y+n*(v-y)+4*drop*n*(1-n);
      line(lastX,lastY,x1,y1,3,ink);line(lastX,lastY,x1,y1,1,c);
      lastX=x1;lastY=y1;
    }
  }
  function crab(o){
    const {p,t,q,s,warn,step}=o;
    pair(d=>{
      for(let k=0;k<3;k++){
        const u=step*(k%2?1:-1)*d, foot=17+k*11+R(u*5), knee=foot-5;
        const y=44-abs(u*5),ky=20-k*3+u*4;
        line(knee,ky,foot,y-2,8,ink);line(knee,ky,foot,y-3,5,slate);
        poly(ink,foot-5,y-7,foot+4,y-8,foot+8,y+2,foot-2,y+2);
        poly(p[1],foot-4,y-6,foot+2,y-7,foot+5,y,foot-2,y);
        machineLimb(6,13,knee,ky,9,p[0],p[2]);bolt(knee,ky,5,p);
      }
      cable(20,-11,43,-2,31+s*3,steel);
    });
    move(0,s*2,()=>{
      pair(()=>{
        shard(20,-8,39,-38,6,p);
        shard(12,-14,21,-43,6,p);
        line(8,-20,15,-36,6,ink);line(8,-20,15,-36,3,steel);
        box(9,-40,16,10,3,black);rect(12,-37,10,3,p[4]);rect(17,-37,4,3,p[5]);
      });
      plate(-31,-23,62,44,p,10);
      box(-23,4,46,21,5,ink);box(-21,5,42,17,5,slate);
      pair(()=>{
        box(8,11,11,9,2,deep);
        for(let k=0;k<3;k++)rect(10+k*3,12,1,5,p[4]);
        line(5,-20,19,-14,3,p[0]);
        pin(23,-13);pin(25,-9);pin(16,-17);
      });
      poly(ink,-27,-13,0,-7,27,-13,22,3,0,10,-22,3);
      pair(()=>line(9,-2,22,-7,3,p[4]));
      core(0,1,10,o,true);
      pair(d=>{
        let x=43+sin(t*3+d)*3, y=(warn?-21:-10)+d*s*4;
        machineLimb(21,3,x,y+7,10);
        bolt(28,8,7,p);
        move(x,y,()=>{
          const jaw=warn?7:3+R(s*d*2);
          poly(ink,-12,-2,-16,-19,-10,-30-jaw,-6,-13,-2,-15,3,-5,12,5,6,18,-8,17);
          poly(p[2],-10,-1,-14,-18,-11,-24-jaw,-8,-10,-4,-12,3,3);
          poly(ink,1,8,8,-11,12,-24-jaw,19,-12,19,2,11,15,3,18);
          poly(p[1],3,9,10,-10,12,-19-jaw,17,-11,17,2,11,12,4,15);
          line(12,-15-jaw,16,-8,2,p[2]);line(16,-8,16,1,1,p[3]);
          plate(-11,-2,24,22,p,6);bolt(1,10,6,p);
          rect(-1,9,5,2,p[4]);
        });
      });
    });
  }
  function falcon(o){
    const {p,t,s,warn,q}=o;
    pair(d=>{
      const lift=R((warn?14:0)+s*8);
      for(let i=0;i<5;i++){
        const x=63-i*6,y=-41+i*15-lift;
        shard(9+i*2,-14+i*4,x,y,6,p,-2);
        const dx=9+i*2-x,dy=-14+i*4-y;
        line(x+.26*dx,y+.26*dy,x+.19*dx,y+.19*dy,2,p[4]);
      }
      poly(ink,5,-9,30,-31-lift,59,-38-lift,48,-20-lift,17,-1);
      poly(p[1],9,-10,31,-29-lift,55,-36-lift,46,-24-lift,16,-6);
      line(31,-28-lift,51,-34-lift,3,p[3]);
      line(8,-10,28,-26-lift,3,p[2]);
      turbine(29,-14-lift*.6,13,o);
      shard(6,9,19+s*4,41,6,p);
      line(8,16,14,29,5,ink);line(14,29,11,36,3,p[3]);
    });
    shard(0,4,0,44,8,p);
    plate(-16,-15,32,31,p,8);
    pair(()=>{shard(9,-8,21,20,6,p);shard(6,-23,17,-46,4,p);});
    core(0,8,9,o);
    move(2,-19+s*2,()=>{
      poly(ink,-16,-5,-9,-14,4,-16,17,-9,15,4,1,17,-13,6);
      poly(p[2],-15,-6,-8,-12,4,-14,15,-9,4,-1,-5,-5);
      line(-7,-11,5,-13,3,p[3]);
      line(-10,-3,1,1,2,p[4]);line(5,1,13,-4,2,p[4]);
      poly(gold,2,-3,9,2,4,13,-1,3);poly(hot,2,-3,4,13,-1,3);
    });
  }
  function executioner(o){
    const {p,t,step,s,warn}=o;
    pair(d=>{
      const u=step*d, foot=15+u*5, y=44-abs(u*4);
      machineLimb(5,1,foot,y-3,12);plate(foot-6,y-20,13,16,p);
      box(foot-7,y-5,17,6,2,ink);rect(foot-5,y-4,13,1,p[3]);
      for(let i=0;i<3;i++){
        let k=R(sin(t*5+d+i)*4);
        poly(ink,7+i*4,-9,18+i*4,-13,26+i*6+k,31-i*5,12+i*3+k,38-i*3);
        poly(p[0],8+i*4,-7,17+i*4,-10,23+i*6+k,29-i*5,14+i*3+k,35-i*3);
        line(10+i*4,5,16+i*5+k,30-i*4,1,p[2]);
      }
    });
    move(0,s*2,()=>{
      // Long illuminated cleaver, lifted just before the strike.
      const tipX=warn?-57:59, tipY=warn?-61:-13;
      line(-29,11,tipX,tipY,10,ink);
      line(-29,11,tipX,tipY,6,p[1]);line(-27,13,tipX+1,tipY+1,3,p[4]);
      line(-27,14,tipX+1,tipY+2,1,white);
      plate(-14,-14,28,29,p);
      pair(d=>{
        const x=d<0?30:25,y=d<0?10:-1;
        machineLimb(16,-12,x,y,9);plate(x-6,y-4,12,11,p);
        for(let i=0;i<3;i++)plate(11+i*2,-21+i*6,16,8,p,2);
      });
      box(-13,-30,27,18,5,ink);rect(-6,-20,18,2,p[4]);rect(4,-20,7,2,white);
      poly(ink,-34,-23,-13,-36,-5,-43,9,-43,35,-23,13,-21,-11,-21);
      poly(p[1],-27,-25,-5,-41,8,-41,30,-25,1,-24);
      poly(p[2],-24,-26,-4,-41,1,-41,-13,-26);
      line(2,-39,16,-27,1,p[0]);line(-4,-39,-18,-27,1,p[2]);
      rect(-29,-26,60,2,p[3]);rect(-25,-23,55,1,p[4]);
      line(-26,-24,-29+s*3,-8,1,gold);rect(-30+s*3,-10,3,6,p[4]);
      plate(-12,8,24,9,p,2);core(0,-3,7,o);
    });
  }
  function flower(o){
    const {p,t,q,s,warn}=o;
    const petals=['#67294f','#bf3b73','#ff73a3','#ffcb92'];
    pair(d=>{
      for(let i=0;i<3;i++){
        let ox=6,oy=0;
        for(let k=1;k<=7;k++){
          const x=8+R((i+1)*k*1.9+sin(t*4+d*i+k*.75)*4),y=R(k*6-i*k*.95+cos(k+t*3));
          line(ox,oy,x,y,8-k*.6,ink);line(ox,oy,x,y,6-R(k*.6),p[1]);
          if(k%2)shard(x,y,x+9,y-7,2,p);
          ox=x;oy=y;
        }
        circ(ox,oy,3,p[4]);
      }
    });
    move(0,-6+s*3,()=>{
      for(let k=0;k<11;k++){
        const a=k*TAU/11+sin(t*.9)*.22,r=(warn?51:44)+sin(k*2+t*4)*4;
        shard(4*cos(a),4*sin(a),r*cos(a),r*sin(a),10,p,2);
      }
      for(let k=0;k<8;k++){
        const a=k*TAU/8+cos(t*1.5)*.23,r=(warn?40:33)+cos(k*4+t*5)*3;
        shard(7*cos(a),7*sin(a),r*cos(a),r*sin(a),8,petals,-2);
        circ(R(cos(a)*22),R(sin(a)*22),2,p[5]);
      }
      circ(0,0,19,ink);circ(0,0,16,p[1]);
      for(let i=0;i<8;i++){
        const a=i*PI/4+t*.86;
        circ(16*cos(a),16*sin(a),3,p[0]);circ(16*cos(a),16*sin(a),2,p[2]);
      }
      core(0,0,12,o,true);
    });
  }

  function diver(o){
    const {p,t,q,s,warn,step}=o;
    pair(d=>{
      const shift=d*step*5;
      machineLimb(10,6,14+shift,37,15);
      plate(5+shift,26,18,18,p);
      for(let k=0;k<3;k++)rect(10+shift,30+k*3,12,1,p[0]);
      plate(2+shift,37,23,8,p,3);
      plate(17,-33,14,37,p,5);rect(21,-38,7,5,deep);
      for(let k=0;k<3;k++){
        let f=(t+k*.36+d*.2)%1;
        ring(25+sin(f*9+d)*4,-39-f*19,1+k,1+k,1,p[5]);
      }
      cable(19,-22,33,7,32+s*2,p[4]);
    });
    move(0,1+s*1.5,()=>{
      plate(-24,-13,48,36,p,7);
      pair(d=>{
        const x=39+R(2*d*s),y=warn?-14:6+R(4*d*s);
        machineLimb(21,-6,x,y+7,14,p[0],p[2]);
        plate(21,-12,17,20,p,6);bolt(29,-2,5,p);
        move(x,y,()=>{
          plate(-9,-2,19,23,p);
          for(let i=0;i<3;i++)line(-7,2+i*4,7,4+i*4,2,deep);
          for(let i=-1;i<=1;i++){
            const dy=23+R(cos(i+t*4)*2);
            line(i*6,15,i*7,dy,6,ink);line(i*6,15,i*7,dy,3,p[2]);
            rect(i*7-1,dy-2,3,2,p[4]);
          }
          turbine(0,6,8,o);
        });
      });
      box(-17,5,34,15,3,ink);rect(-14,6,28,10,p[0]);
      for(let i=-12;i<=12;i+=4)rect(i,8,2,7,p[4]);
      bolt(-20,13,3,p);bolt(20,13,3,p);
      circ(0,-20,25,ink);circ(0,-20,23,p[1]);circ(0,-21,21,p[2]);
      ring(0,-20,21,21,2,p[3],3.65,5.06);
      circ(0,-18,18,ink);circ(0,-18,16,'#105966');
      for(let i=0;i<12;i++)pin(20*cos(i*PI/6),-18+20*sin(i*PI/6),gold);
      core(1,-18,11,o,true);
      for(let i=-1;i<=1;i+=2)rect(11*i,-27,2,19,p[2]);
      plate(-7,-46,14,6,p,2);rect(-3,-45,6,2,p[4]);
    });
  }
  function flame(x,y,h,width,f,p){
    for(let i=0;i<3;i++){
      const dx=sin(f+i*3.8)*5,dy=h*(1-.22*i),r=width*(1-.22*i);
      poly(i===0?p[4]:i===1?p[5]:white,x-r,y,x-r*.73,y-dy*.58,x-1,y-dy*.42,
        x+dx,y-dy,x+r*.7,y-dy*.56,x+r,y,x,y+3);
    }
  }
  function furnace(o){
    const {p,t,q,s,warn,step}=o;
    pair(d=>{
      const k=step*d*5;
      machineLimb(11,15,15+k,40,16,p[0],p[2]);
      plate(4+k,27,23,16,p);
      rect(7+k,35,17,3,p[4]);rect(9+k,36,10,1,p[5]);
      const h=warn?33:10+q*4+R(sin(t*21+d)*4);
      flame(23,-35,h+3,7,t*15+d,p);
      plate(15,-35,15,24,p,3);
      for(let i=0;i<3;i++)rect(18,-32+i*5,9,2,p[4]);
      bolt(25,-6,9,p);
    });
    move(0,s*2,()=>{
      plate(-25,-15,50,40,p,8);
      pair(d=>{
        const y=warn?-9:12+R(d*s*4);
        machineLimb(25,-7,41,y+5,15);
        plate(19,-18,22,24,p,6);bolt(30,-6,6,p);
        shard(27,-14,42,-29,5,p);
        move(40,y,()=>{
          plate(-13,-4,26,27,p,6);
          poly(ink,-11,1,0,6,11,1,11,7,0,13,-11,7);
          line(-10,4,0,9,2,p[4]);line(10,4,0,9,2,p[4]);
          for(let k=-1;k<2;k++){plate(k*8-3,16,7,11,p,2);rect(k*8-2,22,5,2,p[5]);}
        });
        shard(5,-22,19,-44,5,p);
      });
      box(-14,-32,28,26,7,ink);box(-12,-31,24,21,6,p[0]);
      poly(p[1],-12,-25,-6,-31,6,-31,12,-25,0,-20);
      pair(()=>{line(3,-20,12,-24,3,p[4]);line(4,-20,9,-22,1,p[5]);});
      rect(-3,-16,7,3,ink);rect(-2,-15,5,1,p[4]);
      circ(0,5,19,ink);ring(0,5,17,17,2,p[2]);
      flame(0,4,warn?31:22+s*4,10,t*17,p);
      core(0,5,11,o);
      for(let k=-1;k<=1;k++)rect(8*k-1,-2,3,16,p[0]);
      rect(-13,11,26,2,p[0]);
    });
  }
  function wolf(o){
    const {p,t,s,warn,step}=o;
    const y=R(s*2);
    for(let i=0;i<3;i++){
      const a=sin(t*3+i)*5;
      shard(-22,10,-62+i*5,-4-i*13+a,9,p);
    }
    for(let k=0;k<4;k++){
      const d=k%2?1:-1,x=k<2?-22:18;
      const u=step*d*(k<2?1:-1)*7,tx=x+5*d+u,ty=43-abs(u);
      machineLimb(x,9,tx-4,27,10,p[1],p[2]);machineLimb(tx-4,27,tx,ty,8);
      bolt(tx-3,27,4,p);plate(tx-5,ty-7,13,8,p,2);rect(tx+2,ty-1,9,2,p[3]);
    }
    move(0,y,()=>{
      ellipse(-5,6,33,19,ink);ellipse(-5,5,30,16,p[1]);ellipse(-9,8,24,11,p[0]);
      for(let k=0;k<5;k++)shard(-21+k*8,-3,-40+k*9,-16-k*4,6,p);
      bolt(-20,8,10,p);
      for(let i=0;i<4;i++)line(-13+i*6,-8,-9+i*6,3,3,p[2]);
      move(20,warn?-11:-4,()=>{
        for(let i=0;i<6;i++) {
          let a=1.55+i*.7;
          shard(4*cos(a),4*sin(a),32*cos(a),33*sin(a),7,p,3);
        }
        shard(-4,-12,-11,-38,6,p);shard(12,-13,14,-37,5,p);
        poly(ink,-13,-13,5,-23,21,-17,26,-7,37,-6,34,6,18,13,-7,8);
        poly(p[1],-12,-12,6,-20,19,-16,24,-5,32,-4,29,2,8,0);
        poly(p[3],-10,-11,6,-20,18,-16,21,-10,10,-13);
        poly(ink,3,-11,22,-8,20,0,11,-2);
        line(10,-8,19,-5,2,p[4]);rect(16,-6,4,2,white);
        poly(p[3],17,2,21,3,20,11);poly(p[3],27,3,31,3,27,10);
        line(11,10,26,warn?15:9,5,ink);line(13,11,26,warn?16:10,2,p[2]);
        core(-4,3,8,o);
      });
    });
  }
  function thunder(o){
    const {p,t,q,s,warn}=o;
    ring(0,0,42,42,3,ink);ring(0,0,42,42,1,p[2]);
    for(let i=0;i<6;i++){
      const a=i*PI/3+t*(.5+.24*q),r=warn?49:41+3*s,x=r*cos(a),y=r*sin(a);
      shard(22*cos(a),22*sin(a),x*1.3,y*1.3,6,p,1);bolt(x,y,6,p);
      circ(x,y,3,p[4]);circ(x,y,2,p[5]);
      const offset=sin(t*19+i)*7;
      line(x,y,x*.83+offset,y*.76,2,p[4]);
      line(x*.83+offset,y*.76,x*.53,y*.53,1,p[5]);
    }
    circ(0,0,33,ink);circ(0,0,30,p[1]);circ(0,0,27,p[0]);
    for(let i=0;i<12;i++){
      const a=i*PI/6-t*.5;
      ring(0,0,28,28,4,p[i%2?2:3],a,a+.33);ring(0,0,24,24,1,p[4],a,a+.39);
    }
    pair(d=>{
      poly(ink,0,-19,28,-26,38,-17,33,2,16,13,0,8);
      poly(p[1],0,-17,27,-24,35,-16,31,0,16,11,0,7);
      line(6,-13,26,-21,2,p[3]);
      shard(24,1,42,11,5,p);shard(20,9,37,22,4,p);
      bolt(29,-13,4,p);
    });
    core(0,0,16,o,true);
  }
  function fox(o){
    const {p,t,s,step,warn}=o;
    // Nine arched, separately swaying tails with white tips.
    for(let k=0;k<9;k++) {
      const a=-2.04+k*.51, f=sin(t*2.6+k), extent=(warn?69:59)+4*f;
      let x=0,y=12;
      for(let j=1;j<=9;j++){
        const r=extent*j/9, bend=a+.19*sin(j*.76+t*2+k);
        const nx=r*sin(bend),ny=12-r*cos(bend),w=R(sin(j*.36)*9+4);
        line(x,y,nx,ny,w+3,ink);
        line(x,y,nx,ny,w,j>6?p[2]:p[1]);line(x,y-2,nx,ny-2,max(1,w-4),j>6?p[3]:p[2]);
        x=nx;y=ny;
      }
      flame(x,y-2,8+f*3,3,t*7+k,p);
    }
    pair(d=>{
      const x=10+step*d*4;
      ellipse(14,25,12,16,ink);ellipse(14,26,10,13,p[1]);
      machineLimb(8,14,x,38,7,p[1],p[2]);box(x-6,38,14,7,2,ink);
      box(x-4,39,11,4,2,p[2]);line(x-3,32,x+3,32,2,gold);
    });
    move(0,s*2,()=>{
      ellipse(0,8,18,23,ink);ellipse(0,8,15,20,p[1]);
      pair(()=>{
        shard(3,13,20,28,6,p);
        poly(ink,5,-18,26,-44,23,-9,32,-13,21,-3,28,-3,7,12);
        poly(p[3],7,-17,24,-39,21,-7,28,-11,17,0,23,-1,5,9);
        poly(p[1],12,-17,22,-32,19,-14);
      });
      core(0,16,8,o);
      poly(ink,-21,-12,-8,-24,9,-24,22,-12,18,0,1,12,-18,0);
      poly(p[3],-20,-12,-7,-22,9,-22,20,-12,16,-1,1,9,-16,-1);
      pair(()=>{
        poly(p[1],1,-17,12,-20,6,-12);
        poly(ink,3,-4,16,-12,11,-4,7,-3);
        line(7,-5,13,-9,1,p[4]);line(9,0,15,-2,2,p[1]);
        rect(19,-3,1,15,gold);rect(18,9,3,6,p[4]);
      });
      poly(p[1],0,-21,4,-16,0,-10,-4,-16);rect(-1,-17,3,3,p[5]);
      poly(ink,-4,1,5,1,1,5);
    });
  }
  function general(o){
    const {p,t,s,step,warn}=o;
    pair(d=>{
      const sway=sin(t*4+d)*5;
      poly(ink,9,-14,31,-12,49+sway,40,27+sway,33,22+sway,40,9,32);
      poly(p[0],15,-10,29,-11,46+sway,37,26+sway,31,22+sway,36,12,32);
      poly(p[1],21,-10,29,-12,45+sway,36,33+sway,31);
      line(27,-10,44+sway,34,2,p[3]);
      const x=16+step*d*5;
      machineLimb(8,7,x,38,14);
      plate(x-7,19,14,18,p);bolt(x,24,4,p);
      plate(x-10,35,20,9,p,3);rect(x-7,39,13,2,ink);
    });
    move(0,s*2,()=>{
      plate(-19,-17,38,36,p,7);
      pair(d=>{
        const x=33+d*3*s,y=(warn?-10:4)+s*d*3;
        machineLimb(22,-11,x,y,12);
        for(let k=0;k<3;k++){
          plate(14+k*3,-24+k*7,21,10,p,2);
          rect(16+k*3,-18+k*7,16,1,gold);
          pin(19+k*3,-20+k*7);
        }
        for(let k=0;k<2;k++)plate(4+k*2,11+k*6,16,7,p,2);
        if(d>0){
          const u=warn?47:54,v=warn?-61:-30;
          line(x,y+4,u,v,9,ink);line(x,y+4,u,v,6,p[4]);line(x+1,y+2,u+1,v,2,p[5]);
          line(x-6,y-4,x+10,y+2,3,p[3]);
        } else {
          plate(x-12,y-3,21,29,p);shard(x-2,y+23,x-1,y+34,5,p);
          bolt(x-1,y+10,7,p);circ(x-1,y+10,3,p[4]);
        }
        plate(x-6,y+1,12,13,p,3);
      });
      box(-14,-36,28,27,6,ink);box(-12,-35,24,13,5,p[1]);
      line(-7,-34,7,-34,2,p[3]);
      pair(()=>{
        poly(ink,0,-25,12,-32,25,-47,18,-28,0,-19);
        poly(p[3],0,-24,13,-31,23,-42,16,-29,0,-22);
        line(3,-17,11,-21,2,p[4]);line(3,-17,7,-19,1,white);
        plate(12,-17,9,9,p,2);
      });
      bolt(0,-25,4,p);core(0,1,9,o);
    });
  }
  function weaver(o){
    const {p,t,q,s,warn}=o;
    const spin=t*(.36+.22*q);
    // Two orbital paths form the web between eight telescoping legs.
    for(let i=0;i<8;i++){
      const a=spin+i*PI/4;
      ring(0,0,41,41,2,p[4],a,a+.49);
      line(38*cos(a),38*sin(a),38*cos(a+2.36),38*sin(a+2.36),1,p[5]);
    }
    for(let i=0;i<8;i++){
      const a=i*PI/4+.39+.11*sin(t*3+i),
        r=(warn?52:46)+R(3*sin(t*5+i)),
        x=R(r*cos(a)),y=R(r*sin(a)),k=18*cos(a-.5),j=18*sin(a-.5);
      machineLimb(k,j,x,y,5,p[1],p[3]);
      const z=a+(i%2?1:-1)*.57;
      shard(x,y,34*cos(z),34*sin(z),4,p,-1);
      bolt(x,y,5,p);circ(x,y,2,p[5]);bolt(k,j,4,p);
    }
    circ(0,0,26,ink);circ(0,0,24,p[1]);ring(0,0,23,23,1,p[3]);
    for(let i=0;i<6;i++){
      const a=i*PI/3-spin;
      ring(0,0,20,20,4,ink,a,a+.77);ring(0,0,20,20,2,p[4],a,a+.6);
    }
    core(0,0,13,o,true);
    pair(()=>{
      shard(9,12,11,37,4,p);line(4,20,8,26,2,p[4]);
    });
  }
  function sun(o){
    const {p,t,q,s,warn}=o;
    const r=warn?59:52+2*s,spin=t*(.25+q*.2),power=warn||q===3;
    // The broken astrolabe accelerates as the last guardian loses health.
    ring(0,-6,r,r,5,ink);ring(0,-6,r,r,3,p[1]);ring(0,-6,r-1,r-1,1,p[3]);
    for(let k=0;k<16;k++){
      const a=k*PI/8+spin,
        x=R(r*cos(a)),y=R(r*sin(a))-6,
        ext=(k%2?10:20)+(power?6:0)+3*sin(t*4+k);
      shard(x,y,(r+ext)*cos(a),-6+(r+ext)*sin(a),k%2?3:5,p);
      circ(x,y,4,ink);circ(x,y,3,p[2]);circ(x,y,1,white);
      ring(0,-6,r-8,r-8,1,p[5],a,a+.28);
    }
    glow(0,-6,48,p[4],.22);
    move(0,s*3,()=>{
      pair(d=>{
        for(let i=0;i<5;i++){
          const tipX=73-i*6,tipY=-47+i*19+sin(t*4+i)*5;
          const rootX=14+i,rootY=-18+4*i;
          shard(rootX,rootY,tipX,tipY,7,p,-2);
          const u=.72;
          line(rootX+(tipX-rootX)*.4,rootY+(tipY-rootY)*.4,rootX+(tipX-rootX)*u,rootY+(tipY-rootY)*u,2,p[5]);
        }
        shard(6,5,30+sin(t*4)*3,45,9,p);
        shard(0,13,14,54,7,p);
      });
      shard(0,6,0,57,11,p);
      plate(-20,-19,40,38,p,8);
      pair(d=>{
        const x=45+4*s*d,y=(warn?-21:4)+8*sin(t*3+d);
        machineLimb(14,-9,30,-1,10,p[0],p[2]);bolt(26,-6,6,p);
        cable(21,-10,x,y,20+2*s,p[4]);
        move(x,y,()=>{
          for(let k=-1;k<=1;k++){
            const fingerX=k*(warn?12:8),fingerY=18+(k===0?4:0)+sin(t*5+k)*3;
            machineLimb(6*k,7,fingerX,fingerY,5,p[2],p[3]);
            shard(fingerX,fingerY,fingerX-3,fingerY+9,3,p);
          }
          plate(-11,-10,22,23,p,5);core(0,1,5,o);
        });
      });
      core(0,4,15,o,true);
      box(-15,-42,30,24,7,ink);box(-13,-41,26,21,6,p[0]);
      pair(()=>{
        poly(ink,0,-31,16,-49,23,-53,21,-28,8,-16,0,-20);
        poly(p[2],0,-30,15,-45,21,-49,19,-29,7,-18,0,-22);
        poly(p[3],0,-30,21,-49,12,-32,1,-26);
        poly(ink,2,-27,16,-36,9,-26,0,-23);
        line(4,-27,12,-32,2,p[4]);line(5,-27,9,-30,1,white);
      });
      shard(0,-31,0,-59,7,p);circ(0,-35,4,p[4]);circ(0,-35,2,white);
    });
  }
  const forms=[crab,falcon,executioner,flower,diver,furnace,wolf,thunder,fox,general,weaver,sun];
  function boss(ctx,b,t) {
    const k=b.stage||0,p=schemes[k],q=b.phase||1,warn=b.warn>0,
      s=sin(t*3.8),step=abs(b.vx)>3?sin(t*8):0;
    start(115,165);
    const base=k===11?-58:k===4?-47:k===5||k===9?-45:-46;
    move(0,base,()=>{
      forms[k]({p,t,q,s,step,warn});
      if(q>=2) {
        for(let i=0;i<q*3;i++){
          const f=(t*.81+i*.13)%1;
          const x=42*sin(i*23+t*.85),y=34-87*f;
          rect(x,y,2,3,p[4]);rect(x,y+2,2,2,p[5]);
        }
      }
    });
    stamp(ctx,b,115,165);
  }
  window.Art={names,hero,enemy,boss};
})();
