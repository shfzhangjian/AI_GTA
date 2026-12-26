// All positions and distances are millimetres. The caller owns the output.
function basic(s){
  const floor=s.floorAt,w=s.width*.5,d=s.depth*.5;
  function height(x,z){return Math.abs(x)<=w&&Math.abs(z)<=d?floor(x,z):0}
  function sample(x,z,out){
    const nx=height(x-.22,z)-height(x+.22,z);
    const nz=height(x,z-.22)-height(x,z+.22);
    const k=1/Math.sqrt(nx*nx+nz*nz+.44*.44);
    out.nx=nx*k;out.ny=.44*k;out.nz=nz*k;
    out.low=out.high=out.y=height(x,z);out.ex=out.ez=0;out.d=Infinity;
    return out;
  }
  function move(x0,z0,x1,z1,y,r,out){
    out.x=x1;out.z=z1;out.ex=out.ez=0;
    out.hit=false;
    return false;
  }
  return {height,sample,move};
}

// Project only the ambiguous cells back onto their source triangles. The
// original 0.2 mm grid alone would round the edge of a raised trivet or key
// up/down by a whole grid step. A tile spans 4 x 4 source intervals.
function projection(s,w,d,cols,rows,levels){
  const tw=(cols+3)>>2,th=(rows+3)>>2;
  const head=new Int32Array(tw*th).fill(-1);
  const minY=new Float32Array(tw*th).fill(Infinity);
  for(let j=0;j<rows-1;j++)for(let i=0;i<cols-1;i++){
    const k=j*cols+i,a=levels[k],b=levels[k+1],c=levels[k+cols],f=levels[k+cols+1];
    const bin=(j>>2)*tw+(i>>2),lo=Math.min(a,b,c,f);
    if(Math.max(a,b,c,f)-lo>.16){
      head[bin]=-2;minY[bin]=Math.min(minY[bin],lo);
    }
  }
  let count=0,end=0;
  let link=new Int32Array(131072),tri=new Float64Array(131072);
  s.root?.updateMatrixWorld(true);
  s.root?.traverse(m=>{
    if(!m.isMesh||m.userData.staticScenery||m.userData.fibers)return;
    const g=m.geometry,idx=g.index?.array,p=g.attributes.position;
    const t=m.matrixWorld.elements,points=new Float64Array(3*p.count);
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      points[i*3]=t[0]*x+t[4]*y+t[8]*z+t[12];
      points[i*3+1]=t[1]*x+t[5]*y+t[9]*z+t[13];
      points[i*3+2]=t[2]*x+t[6]*y+t[10]*z+t[14];
    }
    for(let i=0,n=idx?idx.length:p.count;i<n;i+=3){
      const ia=(idx?idx[i]:i)*3,ib=(idx?idx[i+1]:i+1)*3,ic=(idx?idx[i+2]:i+2)*3;
      const x=points[ia],z=points[ia+2],y=points[ia+1];
      const ux=points[ib]-x,uz=points[ib+2]-z,uy=points[ib+1]-y;
      const vx=points[ic]-x,vz=points[ic+2]-z,vy=points[ic+1]-y;
      const det=ux*vz-uz*vx;
      if(Math.abs(det)<1e-9||s.kind===9&&det>0)continue;
      const l=Math.max(0,Math.floor((x+w+Math.min(0,ux,vx))*1.25));
      const r=Math.min(tw-1,Math.floor((x+w+Math.max(0,ux,vx))*1.25));
      const a=Math.max(0,Math.floor((z+d+Math.min(0,uz,vz))*1.25));
      const b=Math.min(th-1,Math.floor((z+d+Math.max(0,uz,vz))*1.25));
      const base=count,initial=end,high=y+Math.max(0,uy,vy);
      const ux0=vz/det,uz0=-vx/det,vx0=-uz/det,vz0=ux/det;
      const uMin=-.40001*(Math.abs(ux0)+Math.abs(uz0));
      const vMin=-.40001*(Math.abs(vx0)+Math.abs(vz0));
      const sumMax=1+.40001*(Math.abs(ux0+vx0)+Math.abs(uz0+vz0));
      for(let j=a;j<=b;j++)for(let u=l;u<=r;u++){
        const cell=j*tw+u;
        if(high<minY[cell]-.16)continue;
        // Reject long radial triangles whose bounding boxes cover the tile
        // but whose three half spaces cannot intersect it.
        const cx=u*.8+.4-w-x,cz=j*.8+.4-d-z;
        const p=cx*ux0+cz*uz0,q=cx*vx0+cz*vz0;
        if(p<uMin||q<vMin||p+q>sumMax)continue;
        if(end===link.length){
          const next=new Int32Array(link.length*2);next.set(link);link=next;
        }
        link[end]=head[cell];link[end+1]=base;head[cell]=end;end+=2;
      }
      if(initial===end)continue;
      if(count+9>tri.length){
        const next=new Float64Array(tri.length*2);next.set(tri);tri=next;
      }
      tri[count++]=x;tri[count++]=z;
      tri[count++]=ux0;tri[count++]=uz0;
      tri[count++]=vx0;tri[count++]=vz0;
      tri[count++]=y;tri[count++]=uy;tri[count++]=vy;
    }
  });
  tri=tri.slice(0,count);link=link.slice(0,end);
  // The smooth part of a crown uses the four neighbouring samples. Abrupt
  // changes use exact barycentric tests in a prebuilt local triangle list.
  return function query(x,z,out){
    if(Math.abs(x)>w||Math.abs(z)>d){
      if(out){out.nx=out.nz=0;out.ny=1}
      return 0;
    }
    const gx=(x+w)*5,gz=(z+d)*5;
    const i=Math.min(cols-2,gx|0),j=Math.min(rows-2,gz|0),k=j*cols+i;
    const a=levels[k],b=levels[k+1],c=levels[k+cols],f=levels[k+cols+1];
    let y=-1,sx=0,sz=0;
    if(Math.max(a,b,c,f)-Math.min(a,b,c,f)>.16){
      for(let step=head[(j>>2)*tw+(i>>2)];step>=0;step=link[step]){
        const q=link[step+1],rx=x-tri[q],rz=z-tri[q+1];
        const u=tri[q+2]*rx+tri[q+3]*rz;
        if(u<-.000001||u>1.000001)continue;
        const v=tri[q+4]*rx+tri[q+5]*rz;
        if(v<-.000001||u+v>1.000001)continue;
        const h=tri[q+6]+u*tri[q+7]+v*tri[q+8];
        if(h>y){
          y=h;
          if(out){
            sx=tri[q+2]*tri[q+7]+tri[q+4]*tri[q+8];
            sz=tri[q+3]*tri[q+7]+tri[q+5]*tri[q+8];
          }
        }
      }
    }
    if(y<0){
      const tx=gx-i,tz=gz-j;
      y=(a+(b-a)*tx)*(1-tz)+(c+(f-c)*tx)*tz;
      if(out){
        sx=5*((b-a)*(1-tz)+(f-c)*tz);
        sz=5*((c-a)*(1-tx)+(f-b)*tx);
      }
    }
    if(out){
      const ny=1/Math.sqrt(1+sx*sx+sz*sz);
      out.nx=-sx*ny;out.ny=ny;out.nz=-sz*ny;
    }
    return y;
  };
}

// Trace monotone, steep runs in both directions. A sloping key shoulder is
// represented by one edge, not a staircase of edges at each raster sample.
// Each feature stores centre, outward normal and the two shelf heights.
function contours(cols,rows,levels,query,w,d){
  const n=cols*rows,nearest=new Int32Array(n).fill(-1),dist=new Float32Array(n).fill(Infinity);
  let features=new Float32Array(65536),len=0;
  function scan(horizontal){
    const M=horizontal?cols:rows,N=horizontal?rows:cols;
    const step=horizontal?1:cols,skip=horizontal?cols:1;
    for(let row=0;row<N;row++){
      for(let i=0;i<M-1;){
        const start=i,base=row*skip,l=levels[base+i*step],dh=levels[base+(i+1)*step]-l;
        if(Math.abs(dh)<.42){i++;continue}
        const sign=dh>0?1:-1;
        i++;
        while(i<M-1&&(levels[base+(i+1)*step]-levels[base+i*step])*sign>.38)i++;
        const h=levels[base+i*step];
        if(Math.abs(h-l)<.89)continue;
        const mid=(l+h)*.5;
        let ix=start;
        while(ix<i-1&&(levels[base+(ix+1)*step]-mid)*sign<0)ix++;
        const a=levels[base+ix*step],b=levels[base+(ix+1)*step];
        let u=ix+(mid-a)/(b-a);
        // The upright sides of the iron brackets have near-zero projected
        // width. Resolve their position inside the interval from the mesh.
        if(Math.abs(a-b)>3){
          let left=ix,right=ix+1;
          for(let pass=0;pass<6;pass++){
            const m=(left+right)*.5;
            const y=query((horizontal?m:row)*.2-w,(horizontal?row:m)*.2-d,null);
            if((y-mid)*sign<0)left=m;else right=m;
          }
          u=(left+right)*.5;
        }
        const x=horizontal?u:row,z=horizontal?row:u;
        const px=Math.round(x),pz=Math.round(z),k=pz*cols+px;
        let nx=horizontal?-sign:0,nz=horizontal?0:-sign;
        if(px>=1&&px<cols-1&&pz>=1&&pz<rows-1){
          const gx=levels[k-1]-levels[k+1],gz=levels[k-cols]-levels[k+cols];
          const ax=gx*2+levels[k-cols-1]+levels[k+cols-1]-levels[k-cols+1]-levels[k+cols+1];
          const az=gz*2+levels[k-cols-1]+levels[k-cols+1]-levels[k+cols-1]-levels[k+cols+1];
          const norm=Math.sqrt(ax*ax+az*az);
          if(norm>.01){nx=ax/norm;nz=az/norm}
        }
        if(len+6>features.length){
          const next=new Float32Array(features.length*2);next.set(features);features=next;
        }
        const d2=(x-px)*(x-px)+(z-pz)*(z-pz);
        if(dist[k]>=d2){dist[k]=d2;nearest[k]=len}
        features[len++]=x;features[len++]=z;
        features[len++]=nx;features[len++]=nz;
        let high=Math.max(l,h),low=Math.min(l,h);
        // Include the rounded shoulder beyond the steep part of the wall.
        const highEnd=sign>0?i:start,lowEnd=sign>0?start:i;
        for(let off=1;off<=8;off++){
          const col=highEnd+sign*off;
          if(col<0||col>=M)break;
          const y=levels[base+col*step];
          if(y<high-.16||y>high+1.2)break;
          high=Math.max(high,y);
        }
        for(let off=1;off<=3;off++){
          const col=lowEnd-sign*off;
          if(col<0||col>=M)break;
          const y=levels[base+col*step];
          if(y>low+.16||y<low-1.2)break;
          low=Math.min(low,y);
        }
        features[len++]=high;features[len++]=low;
      }
    }
  }
  scan(true);scan(false);
  features=features.slice(0,len);
  // Propagate feature indices in two raster sweeps. Distances are evaluated
  // from the original fractional sample, avoiding cumulative grid error.
  function tryEdge(k,from,x,z){
    const e=nearest[from];
    if(e<0||nearest[k]===e)return;
    const a=features[e]-x,b=features[e+1]-z,q=a*a+b*b;
    if(q<dist[k]){dist[k]=q;nearest[k]=e}
  }
  for(let pass=0;pass<2;pass++){
    const sign=pass===0?1:-1;
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const x=pass===0?i:cols-1-i,z=pass===0?j:rows-1-j,k=z*cols+x;
      if(i)tryEdge(k,k-sign,x,z);
      if(j){
        const prev=k-sign*cols;
        tryEdge(k,prev,x,z);
        if(x)tryEdge(k,prev-1,x,z);
        if(x<cols-1)tryEdge(k,prev+1,x,z);
      }
    }
  }
  return {features,nearest};
}

export function makeRelief(s){
  if(s.kind!==0&&s.kind!==9)return basic(s);
  const w=s.width*.5,d=s.depth*.5;
  const cols=Math.ceil(s.width*5)+1,rows=Math.ceil(s.depth*5)+1;
  const levels=new Float32Array(cols*rows);
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    levels[j*cols+i]=s.floorAt(Math.min(w,i*.2-w),Math.min(d,j*.2-d));
  }
  const query=projection(s,w,d,cols,rows,levels);
  const {nearest,features:F}=contours(cols,rows,levels,query,w,d);
  function closest(gx,gz){
    const i=Math.max(0,Math.min(cols-1,(gx+.5)|0));
    const j=Math.max(0,Math.min(rows-1,(gz+.5)|0));
    return nearest[j*cols+i];
  }
  function height(x,z){return query(x,z,null)}
  function sample(x,z,out){
    out.y=query(x,z,out);
    const gx=(x+w)*5,gz=(z+d)*5,e=closest(gx,gz);
    if(e<0){
      out.ex=out.ez=0;out.low=out.high=out.y;out.d=Infinity;
      return out;
    }
    const dx=gx-F[e],dz=gz-F[e+1],nx=F[e+2],nz=F[e+3];
    const offset=dx*nx+dz*nz;
    const side=Math.max(0,Math.abs(dx*nz-dz*nx)-.71);
    out.d=Math.sqrt(offset*offset+side*side)*.2;
    out.ex=nx;out.ez=nz;out.high=F[e+4];out.low=F[e+5];
    return out;
  }

  // Continuous sweep of the strand's horizontal radius against steep sides.
  // Y is the centre height. Gentle slopes are left to the vertical constraint.
  function move(x0,z0,x1,z1,y,r,out){
    out.hit=false;out.ex=out.ez=0;
    if(y>=s.height){
      out.x=x1;out.z=z1;
      return false;
    }
    for(let iter=0;iter<3;iter++){
      const vx=x1-x0,vz=z1-z0,length=Math.sqrt(vx*vx+vz*vz);
      if(length<1e-6)break;
      let t=0,safe=0,collided=false,close=false;
      for(;;){
        const x=x0+vx*t,z=z0+vz*t,gx=(x+w)*5,gz=(z+d)*5;
        const e=closest(gx,gz);
        if(e<0)break;
        const dx=gx-F[e],dz=gz-F[e+1];
        const distance=Math.sqrt(dx*dx+dz*dz)*.2;
        if(distance<1.45+r&&F[e+4]>y-.24){
          close=true;
          const ex=F[e+2],ez=F[e+3],into=vx*ex+vz*ez;
          if(into<-.00001&&height(x-r*ex,z-r*ez)>y+.015){
            let lo=safe,hi=t;
            for(let round=0;round<6;round++){
              const mid=(lo+hi)*.5;
              if(height(x0+vx*mid-r*ex,z0+vz*mid-r*ez)>y+.015)hi=mid;
              else lo=mid;
            }
            out.hit=collided=true;out.ex=ex;out.ez=ez;
            x0+=vx*lo;z0+=vz*lo;
            x1=x0+(vx-ex*into)*(1-lo);
            z1=z0+(vz-ez*into)*(1-lo);
            break;
          }
        }
        if(t>=1)break;
        safe=t;
        t=Math.min(1,t+Math.max(.125,distance-r-1.33)/length);
      }
      if(!collided){
        // Two different lips can be equally near inside a corner. A slide
        // tangent to the first must also clear the second, even if its
        // outward normal is assigned to an adjacent distance-field cell.
        if((close||out.hit)&&height(x1,z1)>y+.04&&height(x0,z0)<=y+.04){
          let lo=0,hi=1;
          for(let pass=0;pass<8;pass++){
            const mid=(lo+hi)*.5;
            if(height(x0+vx*mid,z0+vz*mid)>y+.015)hi=mid;
            else lo=mid;
          }
          const t=Math.max(0,lo-r/length);
          x0+=vx*t;z0+=vz*t;
          const e=closest((x0+w)*5,(z0+d)*5);
          if(e>=0){out.ex=F[e+2];out.ez=F[e+3]}
          out.hit=true;
        }else{x0=x1;z0=z1}
        break;
      }
    }
    out.x=x0;out.z=z0;
    return out.hit;
  }
  return {height,sample,move};
}
