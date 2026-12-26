import * as T from 'three';
import {W,COLS,CELL,clamp} from './soil.js';

// Record actual projected filament paths at ~0.21 mm intervals. The sparse
// contact list updates only the swept cells of the slower soil simulation.
export class Traces{
  constructor(h){
    this.h=h;this.data=new Uint8Array(W*h);
    this.map=new T.DataTexture(this.data,W,h,T.RedFormat);
    this.map.minFilter=this.map.magFilter=T.LinearFilter;
    this.map.needsUpdate=true;
    this.touches=new Float32Array(COLS*Math.ceil(h/CELL));
    this.shearX=new Float32Array(this.touches.length);this.shearZ=new Float32Array(this.touches.length);
    this.pass=new Uint32Array(this.touches.length);
    this.flowX=new Float32Array(this.touches.length);
    this.flowZ=new Float32Array(this.touches.length);
    this.previous=[];this.cells=[];this.cellsOut=[];
    this.reset();
  }
  reset(){
    this.data.fill(0);this.map.needsUpdate=true;this.stroke=-1;
    this.previous.length=0;this.age=0;this.first=this.h;this.last=0;
  }
  update(s,p,dt){
    const active=p.active&&!s.done&&p.tool==='brush'&&p.tips?.length;
    if(active&&this.solve===p.solve&&this.solve!==undefined)return false;
    this.solve=p.solve;
    const ink=this.data,soil=s.soil;
    if(!active&&this.age<=0)return false;
    this.age-=dt;
    const drop=Math.ceil(196*dt);
    for(let i=this.first*W;i<this.last*W;i++)if(ink[i])ink[i]=Math.max(0,ink[i]-drop);
    if(active){
      const continuous=this.stroke===p.stroke;
      this.stroke=p.stroke;this.age=1.38;
      const count=p.tips.length;
      for(let j=0;j<count+p.shafts.length;j++){
        const t=j<count?p.tips[j]:p.shafts[j-count],x=(t.x/s.width+.5)*W,y=(t.z/s.depth+.5)*this.h;
        const old=this.previous[j]??=( {x,y,weight:0} );
        if(t.pressure>.016&&Number.isFinite(x+y)){
          const travel=continuous&&old.weight>.016&&Math.abs(t.y-old.height)<1.8&&(j<count||t.same);
          const dx=travel?old.x-x:0,dy=travel?old.y-y:0;
          const steps=1+Math.floor(Math.max(Math.abs(dx),Math.abs(dy)));
          const mark=Math.round((98+((j*31)%129))*Math.sqrt(t.pressure));
          // A few long tips leave stronger lines among the densely packed tufts.
          for(let n=0;n<steps;n++){
            const X=Math.floor(x+dx*n/steps),Y=Math.floor(y+dy*n/steps);
            if(X<0||Y<0||X>=W||Y>=this.h)continue;
            const idx=Y*W+X,cell=Math.floor(Y/CELL)*COLS+Math.floor(X/CELL);
            if(s.collision&&steps>2&&Math.abs(soil.height[cell]-t.y)>2
                &&Math.abs(s.floorAt(((X+.5)/W-.5)*s.width,((Y+.5)/this.h-.5)*s.depth)-t.y)>1.7)continue;
            if(this.touches[cell]===0)this.cells.push(cell);
            this.touches[cell]+=t.pressure;
            this.shearX[cell]+=t.pressure*clamp(t.vx/180,-1,1);
            this.shearZ[cell]+=t.pressure*clamp(t.vz/180,-1,1);
            if(j%3===0||j%7===0)ink[idx]=Math.max(ink[idx],mark);
            this.first=Math.min(this.first,Y);this.last=Math.max(this.last,Y+1);
          }
        }
        old.x=x;old.y=y;old.weight=t.pressure;old.height=t.y;
      }
      // Integrate pressure and the actual direction of sliding at each
      // contacted cell. Crossing a tall edge never paints the gap below it.
      let lifted=0;
      const cloth=s.kind===1||s.kind===2;
      for(const k of this.cells){
        const load=this.touches[k],wet=soil.water[k],foam=soil.foam[k];
        const vx=this.shearX[k]/load,vz=this.shearZ[k]/load;
        const speed=clamp(Math.sqrt(vx*vx+vz*vz));
        const rub=dt*clamp(load/5)*speed*(.34+1.02*(p.force??.65));
        const amount=rub*2.25;
        this.pass[k]=p.solve;
        this.flowX[k]=vx*clamp(load/3);this.flowZ[k]=vz*clamp(load/3);
        const dust=Math.min(soil.dust[k],amount*13);
        const mark=Math.min(soil.stain[k],amount*((soil.greasy?2.47:3.2)+wet*(6.8+foam*2.66)));
        soil.dust[k]-=dust;soil.stain[k]-=mark;
        const a=dust*soil.baseDust[k],b=mark*soil.baseStain[k];
        soil.leftDust-=a;soil.leftStain-=b;lifted+=a+b;
        soil.water[k]=Math.max(0,wet-rub*(.28+soil.absorption*.2));
        const lather=wet*(1-.44*soil.absorption)*(1+soil.baseStain[k]*soil.stain[k]);
        soil.foam[k]=clamp(foam+rub*(12*lather*(1-foam)-foam*.89));
        const emulsion=(soil.greasy?.93:s.id==='subway'?.48:.18)*b;
        soil.oil[k]=clamp(soil.oil[k]*(1-clamp(rub*(6.2+wet*4)))+emulsion*(1-.54*wet));
        soil.shiftX[k]=clamp(soil.shiftX[k]+vx*amount*(4+wet*6),-1,1);
        soil.shiftZ[k]=clamp(soil.shiftZ[k]+vz*amount*(4+wet*6),-1,1);
        if(cloth){
          const effect=clamp(44*amount);
          soil.napX[k]+=(vx-soil.napX[k])*effect;
          soil.napZ[k]+=(vz-soil.napZ[k])*effect;
          soil.vX[k]*=1-effect;soil.vZ[k]*=1-effect;
        }
        this.touches[k]=this.shearX[k]=this.shearZ[k]=0;
        if(soil.foam[k]>.001||soil.oil[k]>.001){
          const u=k%COLS;
          const next=k+(Math.abs(vx)>Math.abs(vz)?vx>0?u<COLS-1?1:0:u?-1:0:vz>0?COLS:-COLS);
          const travel=clamp(rub*95,0,.82);
          if(next>=0&&next<soil.oil.length&&Math.abs(soil.height[next]-soil.height[k])<1.65){
            soil.push(k,next,soil.foam[k]*travel,soil.oil[k]*travel*.82);
            this.cellsOut.push(k,next);
          }
        }
      }
      for(const k of this.cellsOut){
        soil.foam[k]=clamp(soil.foam[k]+soil.foamDelta[k]);
        soil.oil[k]=clamp(soil.oil[k]+soil.oilDelta[k]);
        soil.foamDelta[k]=soil.oilDelta[k]=0;
      }
      this.intensity=clamp(lifted/Math.max(1,this.cells.length*dt*1.5));
      this.cellsOut.length=0;
      soil.wet=true;
      this.cells.length=0;soil.changed=true;
    }
    if(this.age<=0){this.first=this.h;this.last=0}
    this.map.needsUpdate=true;
    return true;
  }
}
