// Short swept capsules at the last three joints. The lookup grid is local
// to the handle and stores references, not a uniform force around the cursor.
const N=64,PITCH=2,INV=1/PITCH;
export class ContactGrid{
  constructor(count){
    this.head=new Int32Array(N*N).fill(-1);
    this.paths=new Float32Array(count*4*9);
    this.refs=new Int32Array(count*3*12*2);
  }
  reset(x,z){
    this.ox=x-PITCH*N*.5;this.oz=z-PITCH*N*.5;
    this.head.fill(-1);this.n=this.end=0;
  }
  add(i,isTip,x,y,z,X,Y,Z,r,dt){
    const a=this.paths,k=this.n;
    a[k]=x;a[k+1]=y;a[k+2]=z;a[k+3]=X-x;a[k+4]=Y-y;a[k+5]=Z-z;
    a[k+6]=i;a[k+7]=r;a[k+8]=isTip?1:.74;this.n=k+9;
    const steps=Math.max(1,Math.ceil(Math.max(Math.abs(X-x),Math.abs(Z-z))*INV));
    let last=-1;
    for(let j=0;j<=steps;j++){
      const u=(x+(X-x)*j/steps-this.ox)*INV,v=(z+(Z-z)*j/steps-this.oz)*INV;
      if(u<0||v<0||u>=N||v>=N)continue;
      const slot=(u|0)+N*(v|0);
      if(last===slot)continue;
      last=slot;
      if(this.end>=this.refs.length){
        const b=new Int32Array(this.refs.length*2);b.set(this.refs);this.refs=b;
      }
      this.refs[this.end]=k;this.refs[this.end+1]=this.head[slot];this.head[slot]=this.end;
      this.end+=2;
    }
    this.dt=dt;
  }
  hit(p,t0,t1){
    const u=(p.x-this.ox)*INV,v=(p.z-this.oz)*INV,d=(p.r*1.3+.25)*INV;
    if(u+d<0||v+d<0||u-d>=N||v-d>=N)return false;
    const a=this.paths;
    let best=-1,force=0;
    for(let z=Math.max(0,(v-d)|0);z<=v+d&&z<N;z++)
    for(let x=Math.max(0,(u-d)|0);x<=u+d&&x<N;x++){
      for(let j=this.head[z*N+x];j>=0;j=this.refs[j+1]){
        const k=this.refs[j],dx=p.x-a[k],dy=p.y-a[k+1],dz=p.z-a[k+2];
        const mx=a[k+3],my=a[k+4],mz=a[k+5],ds=mx*mx+my*my+mz*mz;
        const t=Math.min(t1,Math.max(t0,(dx*mx+dy*my+dz*mz)/(ds+.000001)));
        const r=p.r+a[k+7],q=(dx-mx*t)**2+(dy-my*t)**2+(dz-mz*t)**2;
        if(q>=r*r||ds<.003)continue;
        const strength=(1-q/(r*r))*a[k+8];
        if(strength>force){force=strength;best=k}
      }
    }
    if(best===-1)return false;
    this.hair=a[best+6];this.force=force;
    this.vx=a[best+3]/this.dt;this.vy=a[best+4]/this.dt;this.vz=a[best+5]/this.dt;
    return true;
  }
}
