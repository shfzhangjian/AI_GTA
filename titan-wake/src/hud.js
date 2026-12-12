import {clamp,ease,gates} from './flight.js';
const cyan='#97faff',cold='#dbffff',gold='#ffca6b',warn='#ff603e',ink='rgba(4,24,35,.78)',TAU=Math.PI*2;
const f3=n=>String(Math.round(n)).padStart(3,'0');
export function display(canvas){
  const c=canvas.getContext('2d');
  function text(s,x,y,size=18,color=cyan,align='center',alpha=1){
    c.globalAlpha=alpha;c.fillStyle=color;c.textAlign=align;
    c.font='bold '+size+'px Bahnschrift, "Microsoft YaHei", sans-serif';
    c.fillText(s,x,y);c.globalAlpha=1;
  }
  function line(points,color=cyan,l=1.6,a=.88,fill=false){
    c.beginPath();c.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    c.globalAlpha=a;
    if(fill){c.fillStyle=color;c.fill()}else{c.lineWidth=l;c.strokeStyle=color;c.stroke()}
    c.globalAlpha=1;
  }
  const rect=(x,y,w,h,color,a=1)=>{c.globalAlpha=a;c.fillStyle=color;c.fillRect(x,y,w,h);c.globalAlpha=1};
  function circle(x,y,r,color=cyan,l=1.5,a=1,start=0,end=TAU){
    c.beginPath();c.globalAlpha=a;c.strokeStyle=color;c.lineWidth=l;c.arc(x,y,r,start,end);c.stroke();c.globalAlpha=1;
  }
  function brackets(x,y,w,h,r,col,l=2){
    for(const i of [-1,1])for(const j of [-1,1]){
      const a=x+w*i,b=y+h*j;line([a-i*r,b,a,b,a,b-j*r],col,l);
    }
  }
  function tape(x,y,n,step,label,side){
    c.save();c.translate(x,y);
    let base=Math.round(n/step);
    for(let k=-6;k<=6;k++){
      const val=(base+k)*step,dy=(n-val)/step*19;
      if(val<0||Math.abs(dy)<21)continue;
      const strong=val%(step*5)===0,alpha=clamp(1.34-Math.abs(dy)/110);
      line([0,dy,side*(strong?23:12),dy],cyan,strong?2:1.4,alpha);
      if(strong)text(val,side*32,dy,15,cyan,side>0?'left':'right',alpha);
    }
    const a=-side;
    line([0,0,a*11,-19,a*83,-19,a*83,19,a*11,19,0,0],ink,1,.9,true);
    line([a*83,-19,a*11,-19,0,0,a*11,19,a*83,19],cyan);
    text(f3(n),a*48,2,27,cold);text(label,a*49,36,15,cyan);c.restore();
  }
  function bar(x,y,w,p,color,n){
    rect(x,y,w,7,'#021721',.91);
    for(let k=0;k<n;k++)rect(x+k*w/n,y,Math.max(0,Math.min(1,p*n-k)*(w/n-2)),7,color);
  }
  function tag(s,x,y,col=cyan,sz=20){
    c.font='bold '+sz+'px Bahnschrift, "Microsoft YaHei", sans-serif';
    let w=c.measureText(s).width+42;
    const r=sz*.94;
    line([x-w/2,y-r,x+w/2,y-r,x+w/2,y+r-8,x+w/2-8,y+r,x-w/2,y+r],ink,1,.94,true);
    rect(x-w/2,y-r,3,r*2,col);text(s,x,y+1,sz,col);
  }
  function reticle(x,y,s,fight){
    c.save();c.translate(x,y);
    const k=s.critical>0?gold:cold;
    if(fight){
      const r=22+7*s.recoil;
      circle(0,0,r,k,2,.85);
      circle(0,0,r+6,s.overload?warn:gold,3,1,-TAU*.25,-TAU*.25+TAU*s.heat);
      for(let i=0;i<4;i++){c.rotate(TAU/4);line([r-6,0,r+10,0],k,2)}
      if(s.hit>.2){
        for(let i=0;i<4;i++){c.rotate(TAU/4);line([10,10,16,16],gold,3)}
      }
    }else{
      circle(0,0,15,k,1.6,.8);
      line([-53,0,-27,0,-19,8],k,2);line([53,0,27,0,19,8],k,2);
      line([0,-20,0,-30],k,2);
    }
    rect(-2.5,-2.5,5,5,k);c.restore();
  }
  function streaks(strength,t,W,H){
    if(strength<.04)return;
    c.save();c.translate(W/2,H/2);c.scale(W/2,H/2);
    for(let i=0;i<100;i++){
      const r=.57+((i*.3921+t*1.6)%1)*.6,a=i*1.314;
      let l=r+strength*(.04+Math.abs(Math.sin(i*53))*.15);
      const x=Math.cos(a),y=Math.sin(a);
      line([r*x,r*y,l*x,l*y],cold,.0025,strength*.28*(r-.5)*2);
    }c.restore();
  }
  return function hud(s,d,touch){
    const W=canvas.width*1000/canvas.height,H=1000,X=W/2,Y=500;
    c.setTransform(canvas.height/1000,0,0,canvas.height/1000,0,0);c.clearRect(0,0,W,H);
    const m=s.phase,t=s.time,launch=m==='launch',flight=m==='flight',fight=m==='fight';
    if(m==='menu'||m==='done'||m==='lost')return;
    c.textBaseline='middle';
    streaks(Math.max(s.boost*.8,s.flash),t,W,H);
    c.shadowColor='#032435';c.shadowBlur=4;c.shadowOffsetY=1;
    if(m==='finale'){
      if(s.elapsed<1.87){
        const a=W*.22;
        tag('超限警报   /   未知机体',a,190,gold,20);
        if(s.elapsed>.63)text('HGT   >  500 M',a,232,18,cold);
        for(let j=0;j<4;j++)
          line([a-136-j*14,180,a-143-j*14,199],warn,6,.6+.37*Math.sin(17*t));
      }
      return;
    }
    if(m==='break'){
      if(s.elapsed>.37&&s.elapsed<1.51)tag('核心已摧毁',X,212,cyan,22);
      return;
    }
    if(launch&&s.elapsed<1.37){
      const p=clamp(s.elapsed/1.2);
      brackets(X,Y,192,56,17,cyan);
      rect(X-187,Y-51,374,102,ink,.8);
      text('TW – 07    /    引 擎 点 火',X,Y-15,24,cold);
      bar(X-150,Y+15,300,p,cyan,30);
      text(Math.round(p*100)+'  %',X,Y+79,21,cold);
      return;
    }
    const lx=W*.19,rx=W*.81;
    tape(lx,Y,3.6*s.speed,20,'KM/H',1);
    tape(rx,Y,s.altitude,5,'ALT   M',-1);
    if(!fight){
      const heading=180-s.yaw*57;
      for(let i=-12;i<=12;i++){
        const n=2*Math.floor(heading/2)+i*2,k=X+(n-heading)*11;
        const a=clamp(1.6-Math.abs(k-X)/164);
        line([k,78,k,n%10===0?96:87],cold,2,a);
        if(n%10===0)text(n,k,60,17,cold,'center',a);
      }
      line([X-7,100,X,90,X+7,100],gold,1,1,true);
      tag('航向  '+f3(heading)+'°',X,125,cold,16);
      if(flight){
        const x=W*.177,y=175;
        tag('航路校准   '+s.got+' / 3',x,y,cold,18);
        if(s.gate<3){
          const [gx,gy,z]=gates[s.gate], g=d.gate;
          const dx=gx-s.x,dy=gy-s.altitude;
          const x=clamp(g.x*W,.26*W,.74*W),y=clamp(g.y*H,233,694);
          if(s.z-z>52){
            const inside=Math.hypot(dx,dy)<22;
            const half=Math.min(155,Math.max(26,g.r*H));
            brackets(x,y,half+11,half+11,12,inside?cyan:gold,2);
            tag(f3(s.range)+'  M',x,Math.min(732,y+half+40),inside?cyan:gold,16);
          }
          if(Math.abs(dx)>15||Math.abs(dy)>15){
            const a=Math.atan2(-dy,dx);
            c.save();c.translate(X,Y);c.rotate(a);line([66,-10,78,0,66,10],gold,4);c.restore();
          }
        }
        if(s.gateFlash>.1)tag(s.passed?'校准完成   +14%':'偏离校准环',X,214,s.passed?cyan:gold,19);
      }
      reticle(X,Y,s,false);
      if(!s.demo&&!touch){
        if(!flight||s.elapsed<4.3)tag('A D  横移     W S  升降     SHIFT  加速',X,769,cold,20);
        else if(s.gate===3)tag('即将接敌   /   自动悬停',X,769,gold,20);
      }
    }else{
      const tar=d.target;
      const x=tar.x*W,y=tar.y*H;
      const size=clamp(tar.r*H,25,94);
      brackets(x,y,size,size,13,s.critical>0?cold:gold,2.6);
      const r=clamp(s.boss/300);
      rect(X-232,58,464,69,ink,.95);rect(X-232,58,4,69,warn);
      text('机械兽   /   裂颚',X-207,82,21,cold,'left');
      text('CORE   '+f3(r*100)+' %',X+208,82,19,gold,'right');
      bar(X-207,104,416,r,warn,26);
      if(s.locked){
        const danger=s.threat>0;
        const word=danger?'锁定警报    立即横移':'已脱离锁定';
        const col=danger?'#ff9974':cyan;
        tag(word,X,205,col,23);
        bar(X-111,235,222,s.charge,danger?warn:cyan,18);
        for(const j of [-1,1]){
          const a=X+j*(152+s.charge*23);
          line([a+j*16,190,a,205,a+j*16,220],col,5,.79+.2*Math.sin(t*18));
        }
      }else if(s.evade>0)tag('规避成功',X,202,cyan,20);
      if(s.overload)tag('过热   /   冷却中',X,705,gold);
      rect(X-162,770,324,42,ink);
      text('装甲',X-139,791,18,cold,'left');bar(X-81,785,166,s.hp/100,s.hp<=30?warn:cyan,12);
      text(s.hp+'%',X+143,791,18,cold,'right');
      if(!s.demo&&!touch&&s.elapsed<5&&!s.overload)tag('瞄准核心并按住左键   /   空格辅助锁定',X,720,cold,19);
      reticle(d.cursor.x*W,d.cursor.y*H,s,true);
    }
    if(touch&&!s.demo&&m!=='break'){
      c.shadowBlur=0;
      for(let k=0;k<2;k++){
        const x=k?W*.868:W*.132;
        circle(x,690,84,cyan,2,.6);circle(x,690,72,cyan,1,.28);
        if(!k)circle(x+touch.x*52,690-touch.y*52,28,cold,4,.8);
        else text(fight?'脉冲':'加速',x,690,24,cold);
      }
    }
  }
}
