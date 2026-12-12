import {deliveryAt} from './support.js';
import {FIELD,FACTIONS,TYPES,markerLetter,roadNodes} from './simulation.js';

const tau=Math.PI*2;
function arc(c,x,y,r,color,width=1.4,progress=1){
  c.beginPath();c.arc(x,y,r,-Math.PI/2,-Math.PI/2+tau*progress);
  c.lineWidth=width;c.strokeStyle=color;c.stroke();
}
function line(c,from,to,color,width=1){
  c.strokeStyle=color;c.lineWidth=width;c.beginPath();
  c.moveTo(from.x,from.y);c.lineTo(to.x,to.y);c.stroke();
}
function tag(c,x,y,text,color){
  c.font='600 11px "PingFang SC", sans-serif';c.textAlign='center';
  const w=c.measureText(text).width;
  c.fillStyle='#0e171bd9';c.fillRect(x-w/2-5,y-10,w+10,19);
  c.fillStyle=color;c.fillText(text,x,y+3.5);
}
function diamond(c,x,y,letter,color,r=14){
  c.save();c.translate(x,y);c.rotate(.7854);
  c.fillStyle='#0c171be8';c.fillRect(-r*.74,-r*.74,1.48*r,1.48*r);
  c.strokeStyle=color;c.lineWidth=1.6;c.strokeRect(-r*.74,-r*.74,1.48*r,1.48*r);
  c.rotate(-.7854);c.fillStyle=color;c.font='bold '+Math.round(r*.91)+'px sans-serif';
  c.textAlign='center';c.fillText(letter,0,r*.32);c.restore();
}
function circleOnField(c,view,center,radius,color,fill=false){
  const h=view.floor(center.x,center.y)+.064;
  const p=view.project(center.x,center.y,h);
  const rim=view.project(center.x+Math.cos(view.angle)*radius,center.y-Math.sin(view.angle)*radius,h);
  const r=Math.abs(p.x-rim.x);
  c.beginPath();c.ellipse(p.x,p.y,r,r*.78,0,0,tau);c.lineWidth=1.6;c.strokeStyle=color;c.stroke();
  if(fill){c.fillStyle=color+'21';c.fill();}
}

export function terrainChart(field){
  const c=document.createElement('canvas');
  c.width=576;c.height=352;
  const ctx=c.getContext('2d');
  ctx.scale(8,8);
  field.terrain.forEach((tile,i)=>{
    ctx.fillStyle=field.site.naval?(tile===3?'#154763':'#8eaa77'):['#495849','#394b3a','#232e2b','#27546a','#c5af86','#a08c76'][tile];
    ctx.fillRect(i%72,Math.floor(i/72),1,1);
  });
  ctx.strokeStyle='#cbb8919e';ctx.lineWidth=.51;
  for(const road of (field.routes||(field.site.naval?[]:roadNodes))){
    ctx.beginPath();ctx.moveTo(...road[0]);
    for(const p of road.slice(1))ctx.lineTo(...p);
    ctx.stroke();
  }
  return c;
}

export class Overlay {
  constructor(canvas,mini,field){
    this.canvas=canvas;this.mini=mini;
    this.ctx=canvas.getContext('2d');this.small=mini.getContext('2d');
    this.chart=terrainChart(field);
    this.targets=[];this.bursts=[];this.step=0;
    this.shade=document.createElement('canvas');
    this.shade.width=504;this.shade.height=308;
  }
  size(){
    const w=this.canvas.clientWidth,h=this.canvas.clientHeight;
    if(w===this.w&&h===this.h)return;
    this.w=w;this.h=h;
    const scale=Math.min(devicePixelRatio,2);
    this.canvas.width=Math.round(w*scale);this.canvas.height=Math.round(h*scale);
    this.ctx.setTransform(scale,0,0,scale,0,0);
  }
  fog(state,team,view){
    const ctx=this.shade.getContext('2d');
    ctx.globalCompositeOperation='source-over';
    ctx.fillStyle='#0a171d';ctx.fillRect(0,0,504,308);
    ctx.globalCompositeOperation='destination-out';
    for(const u of state.entities){
      if(u.team!==team)continue;
      const x=u.x*7,y=u.y*7,r=TYPES[u.type].sight*7;
      const gradient=ctx.createRadialGradient(x,y,r*.75,x,y,r*1.1);
      gradient.addColorStop(0,'#000');gradient.addColorStop(1,'#0000');
      ctx.fillStyle=gradient;ctx.fillRect(x-r*1.1,y-r*1.1,2.2*r,2.2*r);
    }
    const a=view.project(0,0),b=view.project(72,0),d=view.project(0,44);
    const c=this.ctx;
    c.save();
    c.transform((b.x-a.x)/504,(b.y-a.y)/504,(d.x-a.x)/308,(d.y-a.y)/308,a.x,a.y);
    c.globalAlpha=.43;c.drawImage(this.shade,0,0);c.restore();
    c.beginPath();
    for(const [x,y] of [[0,0],[72,0],[72,44],[0,44]]){
      const p=view.project(x,y);c.lineTo(p.x,p.y);
    }
    c.closePath();c.strokeStyle='#f7db9966';c.lineWidth=1.2;c.stroke();
    c.rect(0,0,this.w,this.h);c.fillStyle='#0a141b69';c.fill('evenodd');
  }
  minimap(game,player){
    const {state,view,selected}=game,c=this.small;
    c.setTransform(1,0,0,1,0,0);
    c.drawImage(this.chart,0,0,480,294);
    const xFactor=480/72,yFactor=294/44;
    for(const u of state.entities){
      c.fillStyle=FACTIONS[u.team];
      const x=u.x*xFactor,y=u.y*yFactor,r=TYPES[u.type].building?6:4;
      c.fillRect(x-r,y-r,r*2,r*2);
      if(selected.has(u.id))arc(c,x,y,8,'white',1.8);
    }
    for(const p of state.points)diamond(c,p.x*xFactor,p.y*yFactor,markerLetter(p.id),FACTIONS[p.owner]||'#fff0c6',18);
    for(const m of state.pulses){
      const color=FACTIONS[m.team],p=deliveryAt(m,Math.min(m.start+7.5,state.now));
      const a={x:m.from.x*xFactor,y:m.from.y*yFactor},b={x:m.to.x*xFactor,y:m.to.y*yFactor};
      c.setLineDash([5,5]);line(c,a,b,color,2);c.setLineDash([]);
      arc(c,b.x,b.y,18,color,3);
      arc(c,p.x*xFactor,p.y*yFactor,7,'#fff',4);
    }
    c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();
    if(game.lens?.place){
      const p=game.lens.place;
      arc(c,p.x*xFactor,p.y*yFactor,16,'white',2);return;
    }
    if(player){
      c.moveTo(player.x*xFactor,player.y*yFactor);
      c.arc(player.x*xFactor,player.y*yFactor,55,game.yaw-.74,game.yaw+.74);
    }else{
      for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
        const p=view.groundAt(u*this.w,v*this.h);
        c.lineTo(p.x*xFactor,p.y*yFactor);
      }
    }
    c.closePath();c.stroke();c.fillStyle='#ecf8ff17';c.fill();
  }
  drawPoints(game,player){
    const c=this.ctx,view=game.view;
    for(const [i,point] of game.state.points.entries()){
      const p=view.project(point.x,point.y,2.24+view.floor(point.x,point.y));
      const color=FACTIONS[point.owner]||'#fff0c2';
      if(!player){
        c.setLineDash([8,4]);circleOnField(c,view,point,2.45,color,true);c.setLineDash([]);
      }
      if(!p.visible||p.x<15||p.x>this.w-15||p.y<18||p.y>this.h+12)continue;
      diamond(c,p.x,p.y,markerLetter(point.id),color,15);
      if(point.charge>0)arc(c,p.x,p.y,20,FACTIONS[point.side],3,point.charge/4);
      const text=point.contested?'争夺中':point.charge?Math.floor(point.charge*25)+'%':game.names[i];
      tag(c,p.x,p.y-31,text,color);
      if(!player)this.targets.push({...p,point,r:26},{...p,y:p.y-30,point,r:21});
    }
  }
  drawUnits(game,player){
    const {view,state,selected,team}=game,c=this.ctx;
    const occupied=player?game.state.points.map(p=>view.project(p.x,p.y,2.24+view.floor(p.x,p.y))):[];
    for(const u of state.entities){
      if(u.id===player?.id)continue;
      const pos=view.units.get(u.id).position;
      const foot=view.project(pos.x,pos.z,pos.y),p=view.tag(u);
      if(!p.visible||p.x<0||p.x>this.w||p.y<-24||p.y>this.h+42)continue;
      const own=u.team===team,sel=selected.has(u.id),def=TYPES[u.type];
      const color=FACTIONS[u.team];
      if(!player){
        this.targets.push({unit:u,x:foot.x,y:foot.y,r:Math.max(13,def.r*view.zoom*this.h/20)});
        this.targets.push({unit:u,x:p.x,y:p.y-8,r:def.building?33:15});
        if(u.alt)line(c,foot,view.project(pos.x,pos.z,.08),color+'99');
        if(sel||game.hover===u.id)circleOnField(c,view,{x:pos.x,y:pos.z},def.r+.14,sel?color:'#fff6d5',true);
        if(u.path&&sel){
          const alert=u.order==='attack'||u.order==='advance';
          let last=foot;c.setLineDash([6,4]);c.lineDashOffset=-game.state.now*22;
          for(const node of u.path){
            const to=view.project(node.x,node.y,.1+view.floor(node.x,node.y));
            line(c,last,to,alert?'#ffbc7c':color,2);last=to;
          }
          c.setLineDash([]);arc(c,last.x,last.y,4,color);
        }
      }
      const n=player?Math.hypot(player.x-u.x,player.y-u.y):0;
      if(player&&n>10&&!def.building)continue;
      const focus=sel||game.hover===u.id;
      const important=def.building||def.ship||u.alt>0||u.type==='crawler';
      const skip=occupied.some(q=>Math.abs(q.x-p.x)<53&&Math.abs(q.y-p.y)<(player?60:20));
      const w=def.building?56:focus?34:23;
      const x=Math.round(p.x),y=Math.round(p.y)-10;
      if(important&&!skip&&(!player||n<15)){
        let text=game.label(u.type);
        if(u.build)text='建造 '+Math.ceil(u.build)+'s';
        if(u.queue.length)text='装配 '+Math.ceil(u.queue[0].time)+'s';
        tag(c,x,y-10,text,color);
        occupied.push(p);
      }
      if(!player&&own&&(u.cover||u.suppressed)&&!skip&&!important){
        const symbol=u.suppressed?'!':'▰';
        c.font='bold 12px sans-serif';c.fillStyle=u.suppressed?'#ff6b46':'#c1ec82';
        c.textAlign='center';c.fillText(symbol,x,y-3);
      }
      if(player&&own&&!important){
        c.fillStyle=color;c.beginPath();c.moveTo(x-5,y-5);c.lineTo(x+5,y-5);c.lineTo(x,y);c.fill();
      }else if(!player||!own){
        c.fillStyle='#101a1ddd';c.fillRect(x-w/2-2,y-1,w+4,6);
        c.fillStyle=color;c.fillRect(x-w/2,y+1,w*u.hp/def.hp,2.6);
        if(u.build||u.queue.length){
          const progress=u.build?1-u.build/def.build:1-u.queue[0].time/TYPES[u.queue[0].type].build;
          c.fillStyle='#ffdc89';c.fillRect(x-w/2,y+5,w*progress,2);
        }
      }
    }
  }
  drawEffects(game,player,now){
    const c=this.ctx;
    for(const e of game.state.effects){
      const a=game.view.project(...e.a,e.y+game.view.floor(...e.a)),b=game.view.project(...e.b,e.endHeight+game.view.floor(...e.b));
      if(!b.visible)continue;
      if(e.source===player?.id){a.x=this.w*.63;a.y=this.h*.78;a.visible=true;}
      if(a.visible){
        const k=1-e.life/.26;
        const segment={x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k};
        line(c,segment,b,'#ffd27360',4);
        line(c,segment,b,'#fff5cb',1.45);
      }
      if(e.hit){
        const r=player?13:8;
        c.fillStyle='#ffd18c';c.beginPath();c.arc(b.x,b.y,r*e.life*1.8,0,tau);c.fill();
        for(let i=0;i<6;i++){
          const t=i*7.34+e.life;
          line(c,b,{x:b.x+Math.cos(t)*r,y:b.y+Math.sin(t)*r},'#ffc265',1.2);
        }
      }
    }
    this.bursts=this.bursts.filter(b=>now-b.start<1030);
    for(const burst of this.bursts){
      const age=(now-burst.start)*.001;
      const p=game.view.project(burst.x,burst.y,game.view.floor(burst.x,burst.y)+burst.alt+.2+age*.6);
      if(!p.visible)continue;
      for(let i=0;i<9;i++){
        const size=(player?34:18)*(age+.2);
        c.globalAlpha=Math.max(0,.76-age*.8);c.fillStyle=age<.17?'#ffb65f':i%2?'#515050':'#696560';
        c.beginPath();c.arc(p.x+Math.cos(i*7)*size,p.y+Math.sin(i*7)*size*.66-size,size*.71,0,tau);c.fill();
      }
      c.globalAlpha=1;
    }
  }
  crosshair(game,now){
    const c=this.ctx,x=this.w/2,y=this.h/2;
    const yaw=(game.yaw/Math.PI*180+450)%360;
    const compassY=this.w<600?66:96;
    c.save();c.shadowColor='#00141e';c.shadowBlur=5;c.textAlign='center';
    c.fillStyle='#fff';c.font='bold 12px monospace';
    for(let dir=Math.floor(yaw/5)*5-45;dir<=yaw+45;dir+=5){
      const at=x+(dir-yaw)*(this.w<530?2:Math.min(5,this.w/132));
      const degree=(dir+360)%360;
      if(Math.abs(at-x)<25)continue;
      c.fillRect(at,compassY,1,degree%15?4:8);
      if(degree%15===0)c.fillText(['N','E','S','W'][degree/90]||degree,at,compassY-4);
    }
    tag(c,x,compassY-2,Math.round(yaw)+'°','#ffe8af');
    const kick=game.view.flash;
    const gap=(game.aiming?3:8)+kick*9;
    c.fillStyle='#fff';c.fillRect(x-1,y-1,2,2);
    if(!game.aiming)for(const k of [-1,1]){
      c.fillRect(x+k*gap,y-1,k*8,2);c.fillRect(x-1,y+k*gap,2,k*8);
    }
    if(game.hitUntil>now){
      for(const u of [-1,1])for(const v of [-1,1])line(c,{x:x+u*5,y:y+v*5},{x:x+u*13,y:y+v*13},'#ffcf78',2.6);
    }
    if(game.hurtUntil>now){
      const g=c.createRadialGradient(x,y,y*.49,x,y,Math.max(x,y));
      g.addColorStop(0,'#9a261300');g.addColorStop(1,'#c63119b0');
      c.fillStyle=g;c.fillRect(0,0,this.w,this.h);
    }
    c.restore();
  }
  draw(game,player,now){
    this.size();
    const {w,h,ctx:c}=this;
    c.clearRect(0,0,w,h);this.targets=[];
    if(game.lens){
      this.drawEffects(game,null,now);
      this.minimap(game,null);return;
    }
    if(!player)this.fog(game.state,game.team,game.view);
    this.drawPoints(game,player);
    this.drawUnits(game,player);
    this.drawEffects(game,player,now);

    if(player)this.crosshair(game,now);
    else{
      if(game.preview){
        c.setLineDash([7,6]);
        for(const u of game.state.entities)if(u.team===game.team&&!u.build&&['hq','relay','outpost'].includes(u.type)){
          circleOnField(c,game.view,u,10,'#9befca',true);
        }
        c.setLineDash([]);
      }
      if(game.preview&&game.pointer){
        circleOnField(c,game.view,game.world(game.pointer),TYPES[game.preview].r,game.canPlace()?'#99ffb2':'#ff6656',true);
      }
      if(game.drag?.active&&!game.drag.pan){
        const {a,b}=game.drag;
        c.fillStyle='#a5edd52b';c.strokeStyle='#bbefdb';c.lineWidth=1.2;
        c.fillRect(a.x,a.y,b.x-a.x,b.y-a.y);c.strokeRect(a.x,a.y,b.x-a.x,b.y-a.y);
      }
      if(game.orderMarker?.until>now){
        const {x,y,attack,until}=game.orderMarker,p=game.view.project(x,y,.1+game.view.floor(x,y));
        arc(c,p.x,p.y,9+(until-now)*.015,attack?'#ff9359':'#c5ffe9',2);
      }
    }
    if(this.step++%3===0)this.minimap(game,player);
  }
  hit(p){
    let best=null,score=Infinity;
    for(const target of this.targets){
      const d=Math.hypot(p.x-target.x,p.y-target.y);
      if(d<target.r&&d<score){best=target;score=d;}
    }
    return best;
  }
}
