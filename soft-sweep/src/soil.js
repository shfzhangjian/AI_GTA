"use strict";
// In object space a key is ~80 units wide. Stain and dust masks have one sample per 6 units.
const W = 1536, CELL = 6, COLS = W / CELL;
const clamp = (v, a=0, b=1) => Math.max(a,Math.min(b,v));
const TAU = Math.PI * 2;
function randomSource(seed) {
  return () => {
    seed = Math.imul(1664525,seed) + 1013904223 | 0;
    return (seed >>> 0) / 4294967296;
  };
}
function layer(w,h) {
  const c=document.createElement("canvas");
  c.width=w; c.height=h;
  return c.getContext("2d");
}
function noiseField(n,rng) {
  const a=Float32Array.from({length:n*n},rng);
  return (x,y) => {
    const i=x|0, j=y|0, u=x-i, v=y-j, k=i+(j*n);
    return (a[k]*(1-u)+a[k+1]*u)*(1-v)+(a[k+n]*(1-u)+a[k+n+1]*u)*v;
  };
}
const radiusOf={air:172,vacuum:135,brush:103,spray:146,jet:103,foam:112,squeegee:126,cloth:138};
class Soil {
  constructor(o) {
    const {h,kind,seed,images}=o;
    this.h=h;
    this.rows = Math.ceil(h/CELL);
    const n=this.rows*COLS, rng=randomSource(seed);
    this.dust=new Float32Array(n).fill(1);
    this.stain=new Float32Array(n).fill(1);
    this.water=new Float32Array(n);
    this.foam=new Float32Array(n);
    this.oil=new Float32Array(n);
    this.shiftX=new Float32Array(n);
    this.shiftZ=new Float32Array(n);
    // The two transfer buffers prevent oil being pushed twice when the brush
    // moves in the same direction that we visit the cells.
    this.foamDelta=new Float32Array(n);
    this.oilDelta=new Float32Array(n);
    this.height=new Float32Array(n);
    this.pitch=o.width/COLS;
    this.vertical=!!(o.wall||o.window);
    this.greasy=kind===8||kind===9;
    this.absorption=[.09,.95,.82,.31,.11,.44,.26,.02,.08,.04,.07,.73,.82,.1][kind];
    this.suds=0;
    for(let k=0;k<n;k++){
      const {x,z}=o.fromGrid((k%COLS+.5)*CELL,((k/COLS|0)+.5)*CELL);
      this.height[k]=o.floorAt(x,z);
    }
    this.fiber=new Float32Array(n);
    this.napX=new Float32Array(n);
    this.napZ=new Float32Array(n);
    this.vX=new Float32Array(n);
    this.vZ=new Float32Array(n);
    this.baseDust=new Float32Array(n);
    this.baseStain=new Float32Array(n);
    this.dirt=layer(W,h);
    this.mark=layer(W,h);
    this.totalDust=0;
    this.totalStain=0;
    this.wet=false;
    this.changed=true;
    const field = noiseField(392,rng), coating=this.dirt.createImageData(W,h), pixels=coating.data;
    // Separate airborne powder, caked films and actual movable fragments.
    for(let y=0,k=0;y<h;y++) {
      for(let x=0;x<W;x++,k+=4) {
        const idx=(x/CELL|0)+(y/CELL|0)*COLS;
        const edge=Math.min(x,W-x,y,h-y);
        const grain=rng(), crack=o.relief[idx]===0 && kind===0;
        const noise=.5*field(x/182,y/182)+.3*field(x/51,y/51)+.2*field(x/11,y/11);
        const amount=clamp((noise-.22)*1.1+(crack?.27:0)+(grain-.48)*.28,0,.9)*clamp((edge-10)/25);
        const tint=(grain*56)|0;
        pixels[k]=87+tint;pixels[k+1]=68+tint;pixels[k+2]=52+tint;
        pixels[k+3]=amount*255;
        this.baseDust[idx]+=amount/(CELL*CELL);
      }
    }
    this.dirt.putImageData(coating,0,0);
    const stamp=(id,x,y,w,d,angle,opacity) => {
      const ctx=id===2?this.dirt:this.mark;
      ctx.save();
      ctx.translate(x,y);ctx.rotate(angle);
      ctx.globalAlpha=opacity;
      const sheet=id>=4?images.patina:images.stains,tile=sheet.naturalWidth*.5;
      ctx.drawImage(sheet,id%2*tile,((id%4)>>1)*tile,tile,tile,-w/2,-d/2,w,d);
      ctx.restore();
      const bound=Math.hypot(w,d)*.5, cos=Math.cos(angle),sin=Math.sin(angle);
      for(let j=Math.max(0,(y-bound)/CELL|0);j<Math.min(this.rows,(y+bound)/CELL);j++)
        for(let i=Math.max(0,(x-bound)/CELL|0);i<Math.min(COLS,(x+bound)/CELL);i++) {
          const dx=(i+.5)*CELL-x,dy=(j+.5)*CELL-y,k=j*COLS+i;
          const distance=((cos*dx+sin*dy)/w)**2+((cos*dy-sin*dx)/d)**2;
          const weight=opacity*clamp(1-distance*6);
          if(id===2) this.baseDust[k]+=weight;
          else this.baseStain[k]+=weight;
        }
    };
    // Slots 4–7 in the second atlas are oil, char, water scale and prints.
    const sets=[
      [[.17,.55,0,254],[.32,.29,1,162],[.52,.68,0,240],[.78,.34,1,219],[.86,.73,0,145]],
      [[.18,.38,1,368],[.27,.72,1,232],[.53,.46,0,421],[.7,.7,1,295],[.85,.3,1,304]],
      [[.16,.32,0,273],[.27,.64,0,294],[.5,.33,1,280],[.63,.69,0,356],[.87,.47,1,199]]
    ];
    const types={
      screen:[[.14,.33,1,240],[.32,.5,7,315],[.62,.61,6,312],[.83,.29,1,238]],
      glass:[[.12,.32,6,304],[.27,.7,7,309],[.44,.36,6,490],[.63,.62,7,374],[.8,.28,6,340],[.84,.7,7,194]],
      hood:[[.15,.52,4,380],[.27,.42,5,440],[.36,.21,4,232],[.52,.36,4,337],[.72,.45,5,474],[.82,.48,4,405],[.86,.75,4,210]],
      stove:[[.14,.25,4,325],[.27,.39,5,486],[.33,.68,4,279],[.52,.55,4,365],[.68,.33,5,457],[.84,.66,4,314],[.86,.24,4,228]],
      subway:[[.2,.27,6,312],[.29,.54,4,300],[.59,.33,6,384],[.75,.54,4,290],[.83,.7,5,215]],
      brick:[[.13,.31,1,300],[.22,.63,5,339],[.51,.5,1,477],[.68,.22,5,244],[.82,.58,1,297]],
      stucco:[[.18,.32,3,269],[.17,.66,1,279],[.48,.43,0,347],[.63,.7,3,320],[.79,.32,1,280]],
      stone:[[.13,.62,0,272],[.32,.38,1,388],[.48,.62,6,329],[.64,.38,4,355],[.82,.5,1,290]]
    };
    for(const [u,v,id,size] of types[o.id]||sets[kind % 3]) {
      const x=W*(u+(rng()-.5)*.063), y=h*(v+(rng()-.5)*.09);
      stamp(id,x,y,size,size*.87,(rng()-.5)*(id>5?.28:2.1),id===6?.68:.93);
      for(let i=0;i<6;i++) {
        const s=size*(.045+rng()*.19);
        stamp(id,x+(rng()-.5)*size*1.18,clamp(y+(rng()-.5)*size,41,h-44),s,s*(.6+rng()*.6),rng()*6,.82);
      }
    }
    for(let i=0;i<32;i++) {
      const s=90+rng()*210;
      stamp(2,s*.45+rng()*(W-s*.9),s*.3+rng()*(h-s*.6),s,s*.69,rng()*3,.34+rng()*.57);
    }
    if(!kind) {
      for(const id of [15,18,22,30,32,34,39,44,47,51,60,61]) {
        const [x,y,w,d]=o.rects[id],s=58+rng()*47;
        stamp(3,(x+w*(.25+rng()*.5))*W,(y+d*.5)*h,s,s*.77,rng()*1.8-1,.43+rng()*.32);
      }
    }
    // Use the actual alpha of the baked food, fingerprints and mineral
    // deposits. Brush pickup and scoring must follow even small splatters.
    const sample=layer(COLS,this.rows);
    sample.imageSmoothingQuality='high';
    sample.drawImage(this.mark.canvas,0,0,COLS,this.rows);
    const alpha=sample.getImageData(0,0,COLS,this.rows).data;
    for(let i=0;i<n;i++) {
      this.baseStain[i]=alpha[4*i+3]/255;
      this.totalDust+=this.baseDust[i]; this.totalStain+=this.baseStain[i];
    }
    this.leftDust=this.totalDust;
    this.leftStain=this.totalStain;
    const ctx=this.dirt;
    // Fine grit with tiny contact occlusion, biased towards the spaces between keys.
    for(let i=0;i<20000;i++) {
      const x=20+rng()*(W-40), y=19+rng()*(h-38);
      const k=(x/CELL|0)+(y/CELL|0)*COLS;
      if(rng()>this.baseDust[k]*1.55) continue;
      const s=.45+rng()**3*3.5;
      ctx.fillStyle=rng()>.37?"#311e10b0":"#845324a6";
      const ellipseY=s*(.5+rng()*.7);
      ctx.beginPath();ctx.ellipse(x,y,s*.57,ellipseY*.61,x%3,0,TAU);ctx.fill();
    }
  }
  // One transfer between neighbouring cells. A raised ridge stops a thin film.
  push(k,target,f,o) {
    if(target===k||this.height[target]-this.height[k]>1.65)return;
    this.foamDelta[k]-=f;this.foamDelta[target]+=f;
    this.oilDelta[k]-=o;this.oilDelta[target]+=o;
  }
  // Droplets can draw narrow wet paths after the player lets go of the nozzle.
  trail(x,z,radius,amount){
    const u=x/this.pitch+COLS*.5,v=z/this.pitch+this.h/(CELL*2),r=.57+radius/this.pitch;
    for(let j=Math.max(0,Math.floor(v-r));j<Math.min(this.rows,v+r);j++)
    for(let i=Math.max(0,Math.floor(u-r));i<Math.min(COLS,u+r);i++){
      const f=clamp(1-((i+.5-u)**2+(j+.5-v)**2)/(r*r))*amount;
      if(f<=0)continue;
      const k=i+j*COLS;
      this.water[k]=clamp(this.water[k]+f*(1-this.absorption*.65));
      this.foam[k]*=1-clamp(f*1.55);
      this.oil[k]*=1-clamp(f*.95);
    }
    this.wet=this.changed=true;
  }
  // Momentum footprint of a single impact. Integral of (1-r^2)^2 over a disk
  // is pi*R^2/3. The normalised kernel keeps a splash from gaining strength
  // merely because it spreads over more cells.
  deposit(x,z,y,radius,energy,jet,ux,uz,cloth){
    const u=x/this.pitch+COLS*.5,v=z/this.pitch+this.h/(CELL*2),r=radius/this.pitch;
    const left=Math.max(0,Math.floor(u-r)),right=Math.min(COLS,Math.ceil(u+r));
    const top=Math.max(0,Math.floor(v-r)),bottom=Math.min(this.rows,Math.ceil(v+r));
    const scale=energy*3/(Math.PI*radius*radius);
    let lifted=0,applied=false;
    for(let j=top;j<bottom;j++)for(let i=left;i<right;i++){
      const dx=(i+.5-u)/r,dz=(j+.5-v)/r;
      const kernel=1-dx*dx-dz*dz;
      if(kernel<=0)continue;
      const k=i+COLS*j;
      if(Math.abs(this.height[k]-y)>1.9)continue;
      const mid=((i+u)*.5|0)+COLS*((j+v)*.5|0);
      if(this.height[mid]>y+1.35)continue;
      const amount=scale*kernel*kernel;
      const wet=this.water[k],foam=this.foam[k];
      const dust=Math.min(this.dust[k],amount*(jet?23:1.85));
      const film=Math.min(this.stain[k],amount*(jet?(this.greasy?3.4:8.7)*(1+foam*1.55):
        (this.greasy?.09:.48)+wet*(this.greasy?.16:.76)));
      this.dust[k]-=dust;this.stain[k]-=film;
      const powder=dust*this.baseDust[k],mark=film*this.baseStain[k];
      this.leftDust-=powder;this.leftStain-=mark;lifted+=powder+mark;
      this.water[k]=clamp(wet+amount*(jet?12.3:3.8));
      const fx=dx*1.27+ux*.69,fz=dz*1.27+uz*.69+(this.vertical?.55:0);
      if(foam>0||this.oil[k]>0){
        this.foam[k]*=1-clamp(amount*(jet?32:10.3));
        this.oil[k]*=1-clamp(amount*((jet?21:4.7)+foam*4));
        const h=Math.abs(fx)>.31?(fx>0?i<COLS-1?1:0:i>0?-1:0):0;
        const b=Math.abs(fz)>.31?(fz>0?j<this.rows-1?COLS:0:j>0?-COLS:0):0;
        const fraction=clamp(amount*(jet?67:36),0,.61);
        this.push(k,k+h+b,this.foam[k]*fraction,this.oil[k]*fraction*.68);
      }
      if(cloth){
        const bend=clamp(amount*(jet?25:3));
        this.napX[k]+=(fx-this.napX[k])*bend;
        this.napZ[k]+=(fz-this.napZ[k])*bend;
        this.vX[k]*=1-bend;this.vZ[k]*=1-bend;
      }
      applied=true;
    }
    if(!applied)return 0;
    for(let j=Math.max(0,top-1);j<Math.min(this.rows,bottom+1);j++)
    for(let i=Math.max(0,left-1);i<Math.min(COLS,right+1);i++){
      const k=i+COLS*j;
      if(!(this.foamDelta[k]||this.oilDelta[k]))continue;
      this.foam[k]=clamp(this.foam[k]+this.foamDelta[k]);
      this.oil[k]=clamp(this.oil[k]+this.oilDelta[k]);
      this.foamDelta[k]=this.oilDelta[k]=0;
    }
    this.changed=this.wet=true;
    return lifted;
  }
  contact(o,p,dt) {
    const {x,y,tool,speed,dx,dy,ax=1,az=0,dirX=0,dirZ=0}=p;
    if(tool==='jet'||tool==='spray'||tool==='brush')return 0;
    const cloth=tool==='cloth',blade=tool==='squeegee',foam=tool==='foam';
    const mm=W/o.width;
    const wide=p.half?mm*p.half:radiusOf[tool]*p.range;
    const deep=p.depth?mm*p.depth:wide;
    const r=blade||cloth?Math.hypot(wide,deep)+2:Math.max(wide,deep);
    let covered=0, pressure=0;
    const air=tool==="air",vac=tool==="vacuum";
    const speedFactor=1+1.4*speed;
    const left=Math.max(0,Math.floor((x-r)/CELL)),right=Math.min(COLS,(x+r)/CELL);
    const top=Math.max(0,Math.floor((y-r)/CELL)),bottom=Math.min(this.rows,(y+r)/CELL);
    for(let j=top;j<bottom;j++) {
      for(let i=left;i<right;i++) {
        const k=j*COLS+i,rx=(i+.5)*CELL-x,rz=(j+.5)*CELL-y;
        const cross=(rx*ax+rz*az)/wide,along=(rz*ax-rx*az)/deep;
        const d=blade?Math.max(cross*cross,along*along):cloth?cross**6+along**6:
          (rx*rx+rz*rz)/(r*r);
        if(d>=1) continue;
        const falloff=clamp((1-d)*(blade?4:1.65));
        const amount=dt*falloff*speedFactor,wet=this.water[k],gap=o.kind===0&&!o.relief[k];
        const old=this.dust[k],mark=this.stain[k];
        // A dry tool shifts powder immediately. Moisture greatly softens set-in dirt.
        let powder,film;
        if(air) {
          powder=(gap?4.8:7.6)*(1-.7*wet);film=0;
          this.water[k]=Math.max(0,wet-amount*3.4);
          this.foam[k]*=1-clamp(amount*6);
        } else if(vac) {
          powder=10;film=wet*3;
          this.water[k]=Math.max(0,wet-amount*3);
          this.foam[k]*=1-clamp(amount*15);this.oil[k]*=1-clamp(amount*11);
        } else if(foam){
          powder=.36;film=.055+.085*wet;
          this.water[k]=clamp(wet+amount*1.32);
          this.foam[k]=clamp(this.foam[k]+amount*6.6*(.87+.13*Math.cos(i*85+j*29)));
          this.oil[k]*=1-clamp(amount*.39);
        } else if(blade||cloth){
          const sat=clamp(p.saturation||0),load=clamp(p.soiled||0);
          const sweep=clamp((p.travel||0)*mm/Math.max(3,deep)*falloff);
          const pull=blade?clamp((.85+2.8*sweep)*falloff):clamp((1-.73*sat)*(amount*17+sweep*1.7));
          const force=blade?.32+wet*.98:1-.49*load;
          powder=(blade?15:11)*force;film=(blade?3.7:5.7)*(.27+speed+wet*1.35+this.foam[k])*force;
          this.water[k]=wet*(1-pull);
          this.foam[k]*=1-pull;
          this.oil[k]*=1-pull*(blade?.74:force);
        } else continue;
        this.dust[k]=Math.max(0,old-amount*powder);
        this.stain[k]=Math.max(0,mark-amount*film);
        const cleaned=(old-this.dust[k])*this.baseDust[k], washed=(mark-this.stain[k])*this.baseStain[k];
        this.leftDust-=cleaned;this.leftStain-=washed;
        covered+=cleaned+washed;
        pressure+=falloff;
        if((o.kind===1||o.kind===2)&&!foam){
          const bend=clamp(33*amount)*(cloth?1:.56);
          const u=air?p.pushX:dirX*speed,v=air?p.pushZ:dirZ*speed;
          this.napX[k]+=(u-this.napX[k])*bend;
          this.napZ[k]+=(v-this.napZ[k])*bend;
          this.vX[k]*=1-bend;this.vZ[k]*=1-bend;
          this.fiber[k]=clamp(this.napZ[k]-.53*this.napX[k],-1,1);
        }
      }
    }
    this.changed=true;
    if(foam||o.kind===1||o.kind===2)this.wet=true;
    return clamp(covered/Math.max(1,pressure*dt*1.5));
  }
  age(dt) {
    if(!this.wet)return;
    let alive=false,suds=0;
    const soak=this.absorption,n=this.water.length;
    // Update bottom-up so each parcel of the surface film moves only once.
    for(let i=n-1;i>=0;i--) {
      let w=this.water[i],f=this.foam[i],o=this.oil[i];
      if(w>0||f>0||o>0){
        // Detergent slowly releases the bound film even while the tool is idle.
        if(f>.15&&this.stain[i]>.001){
          const lifted=Math.min(this.stain[i],dt*f*w*(this.greasy?.081:.103));
          this.stain[i]-=lifted;this.leftStain-=lifted*this.baseStain[i];
          if(this.greasy)o=clamp(o+.52*lifted*this.baseStain[i]);
        }
        if(this.vertical&&w>.09){
          const k=i+COLS;
          const barrier=k<n?clamp(1-(this.height[k]-this.height[i])*.61):1;
          const slide=clamp(dt*barrier*(1-soak*.86)*w*(2.8+14.6*w),0,.76);
          const df=f*slide,oil=o*slide*.53,run=w*slide*.62;
          f-=df;o-=oil;w-=run;
          if(k<n){
            this.foam[k]=clamp(this.foam[k]+df);
            this.oil[k]=clamp(this.oil[k]+oil);
            this.water[k]=clamp(this.water[k]+run);
          }
        }
        this.water[i]=Math.max(0,w-dt*(.054+.094*soak));
        this.foam[i]=Math.max(0,f-dt*(.045+f*(.15+.18*soak)));
        this.oil[i]=Math.max(0,o-dt*(.009+.095*o+.25*f*o));
        suds+=f;alive=true;
      }
      if(this.napX[i]||this.napZ[i]){
        const spring=dt*(13-w*6),damp=Math.exp(-dt*(5.4+3*w));
        this.vX[i]=(this.vX[i]-this.napX[i]*spring)*damp;
        this.vZ[i]=(this.vZ[i]-this.napZ[i]*spring)*damp;
        this.napX[i]+=dt*this.vX[i];this.napZ[i]+=dt*this.vZ[i];
        this.fiber[i]=clamp(this.napZ[i]-.53*this.napX[i],-1,1);
        if(Math.abs(this.napX[i])+Math.abs(this.napZ[i])+Math.abs(this.vX[i])+Math.abs(this.vZ[i])<.012)
          this.napX[i]=this.napZ[i]=this.vX[i]=this.vZ[i]=this.fiber[i]=0;
        alive=true;
      }
    }
    this.suds=suds;this.wet=alive;
    this.changed=true;
  }
  worst(sticky) {
    let x=0,y=0,max=.001;
    for(let i=0;i<this.dust.length;i++) {
      const v=sticky?this.stain[i]*this.baseStain[i]:this.dust[i]*this.baseDust[i];
      if(v>max){x=i%COLS;y=i/COLS|0;max=v}
    }
    return [x*CELL+3,y*CELL+3];
  }
}

export {W,CELL,COLS,clamp,TAU,randomSource,layer,radiusOf,Soil};
