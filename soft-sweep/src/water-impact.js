import {clamp} from './soil.js';

const fields=new WeakMap();
const W=48,H=32,PITCH=8;
const key=(x,z)=>Math.floor(x/PITCH+W/2)+Math.floor(z/PITCH+H/2)*W;

// Reuse a short neighbour list for every hit in the current animation frame.
// Only grains and liquid actually in reach of the pressure front receive force.
class Neighbours {
  constructor(){
    this.head=new Int32Array(W*H);
    this.next=new Int32Array(8192);
    this.kind=new Uint8Array(8192);
    this.item=[];this.time=null;this.sound=-1;
  }
  fill(s,runoff,time){
    this.head.fill(-1);this.time=time;
    let n=0;
    const index=(list,type)=>{
      if(!list)return;
      for(let i=0;i<list.length&&n<this.next.length;i++){
        const a=list[i];
        if(!type&&a.mode)continue;
        const cell=key(a.x,a.z);
        this.next[n]=this.head[cell];this.head[cell]=n;
        this.kind[n]=type;this.item[n++]=a;
      }
    };
    index(s.parts,0);index(runoff?.drops,1);index(runoff?.bubbles,2);index(runoff?.trails,3);
    this.item.length=n;
  }
}

export function waterImpact(grains,s,p,x,z,r,jet,speed,vx=0,vy=0,vz=0){
  if(s.done||s.comparing||r<=0||speed<=0)return;
  const soil=s.soil,y=s.floorAt(x,z);
  const size=clamp(p.range??1,.42,1);
  const momentum=r*r*r*speed;
  const energy=momentum*(jet?.036:.69)*(.7+.3*size);
  const radius=(jet?1.69:2.18)+r*(jet?14.3:15.2);
  const ux=vx/speed,uz=vz/speed,vertical=s.window||s.wall;
  const lifted=soil.deposit(x,z,y,radius,energy,jet,ux,uz,s.kind===1||s.kind===2);
  p.waterImpact=Math.max(p.waterImpact||0,clamp(lifted*.47+Math.sqrt(momentum)*.084));
  if(momentum<.018)return;
  let field=fields.get(soil);
  if(!field){field=new Neighbours();fields.set(soil,field)}
  if(p.time!==field.time)field.fill(s,grains.runoff,p.time);
  if(momentum>1.48&&p.time>field.sound){
    grains.sound(s,'splash',{x,y,z,r:r*3.2},p,clamp(.11+.099*Math.sqrt(momentum)));
    field.sound=p.time+.031+Math.random()*.023;
  }
  const center=key(x,z);
  const spread=radius+.64;
  const peak=energy*3/(Math.PI*spread*spread);
  const normalFraction=clamp(-vy/speed,.27,1);
  for(let row=center-W;row<=center+W;row+=W)for(let cell=row-1;cell<=row+1;cell++){
    for(let j=field.head[cell];j>=0;j=field.next[j]){
      const a=field.item[j],dx=a.x-x,dz=a.z-z;
      const kind=field.kind[j];
      if(kind===0&&a.mode)continue;
      const d2=dx*dx+dz*dz;
      if(d2>=spread*spread)continue;
      const level=s.floorAt(a.x,a.z);
      if(Math.abs(level-y)>2.3)continue;
      if(s.floorAt(a.x-dx*.5,a.z-dz*.5)>y+1.47)continue;
      const inv=1/Math.max(.35,Math.sqrt(d2));
      const kernel=1-d2/(spread*spread);
      const dose=peak*kernel*kernel;
      const along=dx*inv*.76*normalFraction+ux*.8;
      const down=dz*inv*.76*normalFraction+uz*.8+(vertical?.39:0);
      if(kind===3){if(jet)a.age+=dose*2.6;continue}
      if(kind===2){
        const kick=(jet?1990:157)*dose;
        a.vx=clamp(a.vx+kick*along,-185,185);
        a.vz=clamp(a.vz+kick*down,-185,185);
        a.life-=dose*(jet?5.4:1.75);
        continue;
      }
      if(kind===1){
        const kick=(jet?3360:103)*dose/(.63+a.r);
        a.vx=clamp(a.vx+kick*along,-214,214);
        a.vz=clamp(a.vz+kick*down,-214,214);
        a.tremor=Math.max(a.tremor,clamp(kick*.004,0,.32));
        continue;
      }
      const ground=level+a.scaleY*.8;
      if(a.y>ground+3.2)continue;
      const wet=soil.water[s.cell(a.x,a.z)];
      const kick=dose*(jet?2440:142*(1+2.2*wet))/(a.body*(1+wet*.44));
      if(kick<.31)continue;
      if(!a.active&&kick>4)p.hits++;
      a.active=s.awake=true;
      a.vx+=kick*along;a.vz+=kick*down;
      a.spin+=.022*kick*(along*dz-down*dx);
      if(a.y<=ground+.38){
        if(jet&&kick>4.8){
          const slot=(!s.kind&&level<17)||(s.id==='wood'&&level<12)||(s.id==='stove'&&level<17);
          a.vy=Math.max(a.vy,Math.min(slot?318:171,(slot?47:24)*Math.sqrt(kick)*normalFraction));
        }else if(vertical&&wet>.43&&a.r<.71&&kick>3)a.vy=Math.max(a.vy,36+Math.min(35,kick));
      }
    }
  }
}
