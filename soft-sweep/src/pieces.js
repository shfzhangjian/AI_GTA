// Solid household objects in millimetres. All surface heights use local X/Z coordinates.
(function () {
  'use strict';
  const PI = Math.PI;
  function canvas(w,h){
    const c=document.createElement('canvas');
    c.width=w;c.height=h;
    return c.getContext('2d');
  }
  function field(ctx,w,h,alpha,rnd){
    const temp=canvas(w,h), im=temp.createImageData(w,h);
    for(let i=0;i<im.data.length;i+=4){
      im.data[i]=im.data[i+1]=im.data[i+2]=rnd()*255;
      im.data[i+3]=255;
    }
    temp.putImageData(im,0,0);
    ctx.globalAlpha=alpha;
    ctx.drawImage(temp.canvas,0,0,ctx.canvas.width,ctx.canvas.height);
    ctx.globalAlpha=1;
  }
  // Rounded contours. The order is clockwise in plan view, positive Z towards the viewer.
  function path(w,d,r,n,fn){
    for(let corner=0;corner<4;corner++){
      const x=(corner===0||corner===3?1:-1)*(w*.5-r);
      const z=(corner<2?1:-1)*(d*.5-r);
      for(let j=0;j<=n;j++){
        const a=PI*.5*(corner+j/n),nx=Math.cos(a),nz=Math.sin(a);
        fn(x+nx*r,z+nz*r,nx,nz);
      }
    }
  }
  function outline(ctx,w,d,r){
    ctx.beginPath();
    path(w,d,r,10,(x,z)=>ctx.lineTo(x,z));
    ctx.closePath();
  }
  function insetAt(x,z,w,d,r){
    const a=Math.abs(x)-w*.5+r,b=Math.abs(z)-d*.5+r;
    return r-Math.hypot(Math.max(a,0),Math.max(b,0))-Math.min(0,Math.max(a,b));
  }
  function topAt(height,edge,bevel){
    const d=Math.max(0,bevel-edge);
    return height-bevel+Math.sqrt(Math.max(0,bevel**2-d*d));
  }

  // Group surfaces by material, including the numerous individual saddle stitches.
  class Parts {
    constructor(T,width,depth){
      this.T=T; this.width=width;this.depth=depth;
      this.root=new T.Group();this.batches=[];
      let seed=410725;
      this.rand=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
    }
    texture(ctx,color=false,rx=1,ry=1){
      const t=new this.T.CanvasTexture(ctx.canvas);
      if(color)t.colorSpace=this.T.SRGBColorSpace;
      t.anisotropy=8;
      if(rx!==1||ry!==1){
        t.wrapS=t.wrapT=this.T.RepeatWrapping;t.repeat.set(rx,ry);
      }
      return t;
    }
    batch(name,params){
      const m=new this.T.MeshStandardMaterial({vertexColors:true,...params});
      m.name=name;
      const b={m,positions:[],normals:[],colors:[],uv:[],faces:[]};
      this.batches.push(b);
      return b;
    }
    vertex(b,x,y,z,nx,ny,nz,tint,u=x/this.width+.5,v=.5-z/this.depth){
      const i=b.positions.length/3;
      b.positions.push(x,y,z);b.normals.push(nx,ny,nz);
      b.colors.push(tint,tint,tint);b.uv.push(u,v);
      return i;
    }
    join(b,a,c,n){
      for(let j=0;j<n;j++){
        const k=(j+1)%n;
        b.faces.push(a+j,c+j,c+k,a+j,c+k,a+k);
      }
    }
    // A horizontal panel with a convex fillet on each edge. A cut-out uses an
    // additional inward-facing bevel and wall with the same corner tessellation.
    panel(b,x,z,w,d,y0,y1,r,bevel,tint=1,cut=null,n=6){
      const sz=(n+1)*4, segs=4;
      let first,prev;
      const ring=(y,inset,slope,hole=false)=>{
        const rad=(hole?cut.r:r)-inset;
        const base=b.positions.length/3;
        const ny=Math.sin(slope), f=Math.cos(slope)*(hole?-1:1);
        const contact=hole||b.recessed?(.11+.89*Math.exp((y-y1)*.60)):1;
        const shade=tint*(.69+.31*Math.max(ny,0))*(hole?.79:1)*contact;
        const shift=(b.edgeMapping??-.61)*(y1-y);
        path((hole?cut.w:w)-2*inset,(hole?cut.d:d)-2*inset,rad,n,(dx,dz,nx,nz)=>{
          const px=x+dx,pz=z+dz;
          this.vertex(b,px,y,pz,nx*f,ny,nz*f,shade,
            .5+(px+nx*shift)/this.width,.5-(pz+nz*shift)/this.depth);
        });
        if(prev!==undefined)this.join(b,prev,base,sz);
        else first=base;
        prev=base;
      };
      for(let i=0;i<=segs;i++){
        const a=-.5*PI*(1-i/segs);
        ring(y0+bevel*(1+Math.sin(a)),bevel*(1-Math.cos(a)),a);
      }
      if(b.recessed&&y1-y0>4*bevel)ring(y1-3*bevel,0,0);
      for(let i=0;i<=segs;i++){
        const a=.5*PI*i/segs;
        ring(y1-bevel*(1-Math.sin(a)),bevel*(1-Math.cos(a)),a);
      }
      if(!cut){
        const bottom=this.vertex(b,x,y0,z,0,-1,0,tint*.71);
        const top=this.vertex(b,x,y1,z,0,1,0,tint);
        for(let j=0;j<sz;j++){
          const k=(j+1)%sz;
          b.faces.push(bottom,first+j,first+k,top,prev+k,prev+j);
        }
      }else{
        for(let i=segs;i>=0;i--){
          const a=.5*PI*i/segs;
          ring(y1-bevel*(1-Math.sin(a)),-bevel*(1-Math.cos(a)),a,true);
        }
        ring(y1-3*bevel,0,0,true);
        ring(y0,-bevel,-.5*PI,true);
        this.join(b,prev,first,sz);
      }
    }
    finish(height,floorAt){
      for(const b of this.batches){
        const g=new this.T.BufferGeometry();
        for(const [key,array,size] of [['position',b.positions,3],['normal',b.normals,3],['uv',b.uv,2],['color',b.colors,3]]){
          g.setAttribute(key,new this.T.Float32BufferAttribute(array,size));
        }
        g.setIndex(b.faces);g.computeBoundingSphere();
        const mesh=new this.T.Mesh(g,b.m);
        mesh.name=b.m.name;mesh.castShadow=mesh.receiveShadow=true;
        this.root.add(mesh);
      }
      return {root:this.root,width:this.width,depth:this.depth,height,floorAt};
    }
  }

  // Walnut-coloured tray rim and individually milled strips of oiled bamboo.
  function wood(T){
    const W=324,D=180, b=new Parts(T,W,D),random=b.rand;
    const w=2048,h=1138,map=canvas(w,h),relief=canvas(w,h);
    const fill=map.createLinearGradient(0,0,0,h);
    fill.addColorStop(0,'#c68b54');fill.addColorStop(.52,'#dba56b');fill.addColorStop(1,'#c28142');
    map.fillStyle=fill;map.fillRect(0,0,w,h);
    relief.fillStyle='#888';relief.fillRect(0,0,w,h);
    for(let i=0;i<6100;i++){
      const start=random()*w*.94-260,y=random()*h,len=random()**2*900+38;
      const drift=(random()-.5)*13,amp=random()*2.2;
      const wide=random()**4*5+.6;
      const dark=random()<.54;
      for(const c of [map,relief]){
        c.strokeStyle=dark?'#512507':'#ffe2ac';
        c.globalAlpha=(.053+random()*.19)/Math.sqrt(wide);
        c.lineWidth=wide;c.beginPath();c.moveTo(start,y);
        c.bezierCurveTo(start+len*.45,y+amp,start+len*.74,y+drift-amp,start+len,y+drift);
        c.stroke();
      }
    }
    for(const c of [map,relief]){
      c.globalAlpha=1;
      c.globalCompositeOperation='overlay';
      field(c,8,121,.31,random);field(c,250,880,.21,random);field(c,1150,620,.12,random);
      c.globalCompositeOperation='source-over';
    }
    // Grain pores and vascular bundles, with irregular breaks along the cut ends.
    for(let i=0;i<12200;i++){
      map.fillStyle=i%3?'#5e2c0e39':'#fff1c43d';
      map.fillRect(random()*w,random()*h,1+random()**2*12,.45+random());
    }
    const grain=b.texture(map,true),bumps=b.texture(relief);
    const strips=b.batch('Oiled bamboo',{map:grain,bumpMap:bumps,bumpScale:.15,roughness:.45});
    strips.recessed=true;
    const rim=b.batch('Caramelised bamboo',{color:0xba865f,map:grain,bumpMap:bumps,bumpScale:.14,roughness:.36});
    const base=b.batch('Tray liner',{color:0x2e1f17,roughness:.68});
    const band=b.batch('Dark bronze',{color:0x59442b,roughness:.44,metalness:.43});
    const satin=canvas(128,512);
    field(satin,96,1,1,random);field(satin,128,3,.27,random);
    const brass=b.batch('Brushed champagne brass',{color:0xedc180,roughnessMap:b.texture(satin,false,21,2),roughness:.65,metalness:.64});
    b.panel(rim,0,0,W-7,D-7,0,4.5,9,1.05);
    b.panel(band,0,0,W-1.3,D-1.3,3.7,5.7,11,.65);
    b.panel(rim,0,0,W,D,5.35,9.3,11.5,1.04);
    b.panel(base,0,0,303,159,8.8,9.45,3,.2);
    b.panel(rim,0,0,W,D,7.86,19.4,11.5,1.36,1,{w:302,d:158,r:3.5},10);
    const heights=[];
    for(let i=0;i<10;i++){
      const y=18.49+random()*.28, z=(i-4.5)*15.8;
      heights.push(y);
      b.panel(strips,0,z,297.6,13.2,10.25,y,1.8,.96,.78+random()*.29);
    }
    for(const side of [-1,1]){
      b.panel(band,156.5*side,0,7.5,99,18.6,19.48,3.72,.29);
      b.panel(brass,156.5*side,0,6.3,97.6,19.15,19.66,3.14,.2);
      for(const s of [-1,1]){
        b.panel(band,156.5*side,s*43,3.94,3.94,19.5,19.71,1.965,.09);
        b.panel(brass,156.5*side,s*43,3.2,3.2,19.57,19.81,1.59,.105);
        b.panel(band,156.5*side,s*43,2.25,.38,19.73,19.85,.18,.05);
      }
    }
    return b.finish(19.85,(x,z)=>{
      const ax=Math.abs(x),az=Math.abs(z),outer=insetAt(ax,az,W,D,11.5),inner=insetAt(ax,az,302,158,3.5);
      if(outer<0)return 0;
      if(inner<=0){
        if(Math.abs(ax-156.5)<3.15&&az<48.8)return Math.abs(az-43)<1.7?19.85:19.66;
        return topAt(19.4,Math.min(outer,-inner),1.36);
      }
      const i=Math.floor((z+79)/15.8),edge=insetAt(x,z-(i-4.5)*15.8,297.6,13.2,1.8);
      return edge<0?9.45:topAt(heights[i],edge,.96);
    });
  }

  // Pools of deeper glaze around each rounded edge and tiny hand-painted blossoms.
  function tile(T){
    const W=322,D=202,b=new Parts(T,W,D),random=b.rand;
    const scale=5,c=canvas(W*scale,D*scale);
    c.scale(scale,scale);
    c.fillStyle='#76ada7';c.fillRect(0,0,W,D);
    const colors=['#8fc9c3','#80bcb8','#96c8bc','#87c1bc','#8fc2bc','#a6d2c4'];
    const heights=[];
    for(let j=0;j<5;j++) for(let i=0;i<8;i++){
      c.save();c.translate(21+40*i,21+40*j);
      c.fillStyle=colors[Math.floor(random()*colors.length)];
      c.fillRect(-20,-20,40,40);
      const g=c.createRadialGradient(-3,-4,3,0,0,25);
      g.addColorStop(0,'#eeffe919');g.addColorStop(.68,'#aafffa06');g.addColorStop(1,'#176e6938');
      c.fillStyle=g;c.fillRect(-20,-20,40,40);
      for(const [inset,width,opacity] of [[1,3.5,.14],[.92,1.6,.17],[1.94,.53,.18]]){
        c.strokeStyle='#255e59';c.globalAlpha=opacity;c.lineWidth=width;
        outline(c,40-inset*2,40-inset*2,2.35);c.stroke();
      }
      c.globalAlpha=1;
      if((i===0||i===7)&&(j===0||j===4)){
        c.fillStyle='#f9efd5';c.globalAlpha=.85;
        for(let k=0;k<8;k++){
          c.rotate(PI/4);
          c.beginPath();c.moveTo(0,2.35);
          c.bezierCurveTo(-1,4.3,-4.85,8,0,13.4);
          c.bezierCurveTo(4.85,8,1,4.3,0,2.35);c.fill();
          c.save();c.rotate(PI/8);
          c.beginPath();c.arc(0,10.4,.85,0,PI*2);c.fill();c.restore();
        }
        c.beginPath();c.arc(0,0,1.65,0,PI*2);c.fill();
      }
      c.restore();
      heights.push(12.74+random()*.26);
    }
    c.resetTransform();
    c.globalCompositeOperation='overlay';
    field(c,48,35,.13,random);field(c,147,93,.088,random);field(c,993,610,.055,random);
    c.globalCompositeOperation='source-over';
    for(let i=0;i<3400;i++){
      c.fillStyle=i%3?'#104d413b':'#f5ffff6c';
      const s=.45+random()**2*1.8;
      c.fillRect(c.canvas.width*random(),c.canvas.height*random(),s,s);
    }
    const bumps=canvas(512,320);
    field(bumps,37,23,1,random);field(bumps,100,62,.34,random);field(bumps,512,320,.055,random);
    const sand=canvas(256,256);field(sand,256,256,1,random);
    const joints=canvas(W*4,D*4);
    joints.fillStyle='#e2dac8';joints.fillRect(0,0,W*4,D*4);
    joints.globalCompositeOperation='overlay';
    field(joints,W*4,D*4,.22,random);field(joints,400,250,.13,random);
    joints.globalCompositeOperation='source-over';
    joints.scale(4,4);
    for(let i=0;i<40;i++){
      joints.save();
      joints.translate(21+(i%8)*40,21+(i/8|0)*40);
      for(const [thickness,alpha] of [[2.55,.105],[1.5,.18],[.69,.22]]){
        joints.strokeStyle='rgba(30,29,18,'+alpha+')';joints.lineWidth=thickness;
        outline(joints,37.9,37.9,2.1);joints.stroke();
      }
      joints.restore();
    }
    const grit=b.texture(sand,false,8,5);
    const glaze=b.batch('Celadon glaze',{map:b.texture(c,true),bumpMap:b.texture(bumps,false,2,2),bumpScale:.22,roughness:.245});
    const grout=b.batch('Limestone joints',{map:b.texture(joints,true),roughness:.92,bumpMap:grit,bumpScale:.21});
    grout.edgeMapping=.01;
    const cork=b.batch('Fired terracotta',{color:0xb3835c,roughness:.8,bumpMap:grit,bumpScale:.31});
    const trim=b.batch('Brass trim',{color:0xe4b477,roughness:.44,metalness:.52});
    b.panel(cork,0,0,W-2,D-2,0,4.3,5,.84);
    b.panel(trim,0,0,W-1,D-1,3.75,5.24,5.3,.4);
    b.panel(grout,0,0,W,D,5,10.8,5.25,.72);
    for(let i=0;i<40;i++){
      b.panel(glaze,(i%8-3.5)*40,((i/8|0)-2)*40,37.88,37.88,9.67,heights[i],2.12,1.34,1,null,5);
    }
    return b.finish(13,(x,z)=>{
      const i=Math.floor((x+160)/40),j=Math.floor((z+100)/40);
      const outer=insetAt(x,z,W,D,5.25);
      if(outer<0)return 0;
      const du=insetAt(x-(i-3.5)*40,z-(j-2)*40,37.88,37.88,2.12);
      if(i<0||i>=8||j<0||j>=5||du<0)return topAt(10.8,outer,.72);
      return topAt(heights[i+8*j],du,1.34);
    });
  }

  // A fine irregular grain in which each pore has its own crown and torn edge.
  function pores(random){
    const cell=8,count=48,size=count*cell;
    const im=canvas(size,size),data=im.createImageData(size,size);
    const xy=new Float32Array(count*count*2);
    for(let i=0;i<xy.length;i++)xy[i]=random()*.96+.02;
    for(let j=0;j<size;j++)for(let i=0;i<size;i++){
      const x=i/cell+.14*Math.sin(j*PI/16)+random()*.073;
      const y=j/cell+.087*Math.sin(i*PI/12)+random()*.073;
      let first=99,second=100;
      for(let z=Math.floor(y)-1;z<=Math.floor(y)+1;z++)
        for(let k=Math.floor(x)-1;k<=Math.floor(x)+1;k++){
          const index=2*((k+count)%count+count*((z+count)%count));
          const d=(x-k-xy[index])**2+(y-z-xy[index+1])**2;
          if(d<first){second=first;first=d}
          else if(d<second)second=d;
        }
      const t=141+Math.min(.29,second-first)*139-54*Math.exp(-14*(second-first))-41*first+45*(random()-.5);
      const p=4*(i+j*size);
      data.data[p]=data.data[p+1]=data.data[p+2]=t;data.data[p+3]=255;
    }
    im.putImageData(data,0,0);
    return im;
  }
  function leather(T){
    const W=324,D=190,b=new Parts(T,W,D),rand=b.rand;
    const scale=6,c=canvas(W*scale,D*scale),grain=pores(rand);
    c.fillStyle='#a65230';c.fillRect(0,0,c.canvas.width,c.canvas.height);
    c.globalCompositeOperation='overlay';
    field(c,9,6,.19,rand);field(c,33,22,.08,rand);field(c,242,142,.1,rand);
    c.globalAlpha=.22;
    const g=c.createPattern(grain.canvas,'repeat');
    c.fillStyle=g;c.fillRect(0,0,W*scale,D*scale);
    c.globalAlpha=1;c.globalCompositeOperation='source-over';
    c.scale(scale,scale);c.translate(W*.5,D*.5);
    for(let i=0;i<22;i++){
      const a=i/22;
      c.strokeStyle='rgba(52,16,4,'+(.022+.08*a)+')';c.lineWidth=(1-a)*21;
      outline(c,W,D,15);c.stroke();
    }
    const thread=b.batch('Waxed linen',{color:0xf3cf97,roughness:.76});
    const stitch=(x,z,dx,dz)=>{
      // One arched strand, with its ends tucked under the hide at the needle holes.
      const len=Math.hypot(dx,dz),tx=dx/len,tz=dz/len;
      const n=6;
      c.fillStyle='#491b10cc';c.beginPath();c.ellipse(x,z,.46,.27,Math.atan2(dz,dx),0,PI*2);c.fill();
      let prev;
      for(let i=0;i<=6;i++){
        const t=i/6,py=4.52+.36*(1-(t*2-1)**4);
        const h=.1+.12*Math.sin(PI*t),dim=.41+.57*Math.sin(PI*t)**.46;
        const base=thread.positions.length/3;
        for(let j=0;j<n;j++){
          const a=j*2*PI/n, k=Math.cos(a),ny=Math.sin(a),nx=-tz*k,nz=tx*k;
          b.vertex(thread,x+t*dx+nx*h,py+ny*h,z+t*dz+nz*h,nx,ny,nz,dim*(j%2?.85:1));
        }
        if(prev!==undefined)b.join(thread,prev,base,n);
        prev=base;
      }
    };
    for(const d of [4.6,8.2]){
      const aa=W/2-15,bb=D/2-15,r=15-d,arc=PI*r/2;
      c.strokeStyle='#55211095';c.lineWidth=.9;
      outline(c,W-2*d,D-2*d,r);c.stroke();
      const points=[];
      for(let k=0;k<4;k++){
        const a=k*PI/2;
        const x=(k===0||k===3?aa:-aa),z=k<2?bb:-bb;
        const corners=Math.round(arc/3.45);
        for(let j=0;j<corners;j++){
          const theta=a+j*PI*.5/corners;
          points.push([x+Math.cos(theta)*r,z+Math.sin(theta)*r]);
        }
        const n=Math.round(2*(k%2?bb:aa)/3.45);
        for(let j=0;j<n;j++){
          points.push([k%2?x+Math.cos(a+PI/2)*r:x*(1-2*j/n),k%2?z*(1-2*j/n):z+Math.sin(a+PI/2)*r]);
        }
      }
      for(let i=0;i<points.length;i++){
        const [x,z]=points[i],[u,v]=points[(i+1)%points.length];
        stitch(x,z,u-x,v-z);
      }
    }

    // Debossed botanical maker's stamp with a burnished lip.
    c.save();c.translate(134,66);c.rotate(.47);
    for(const dy of [.35,0]){
      c.strokeStyle=dy?'#ffb273ae':'#632712ed';c.lineWidth=.66;c.lineCap='round';
      c.beginPath();c.moveTo(-1,8);c.quadraticCurveTo(1,2,0,-6+dy);c.stroke();
      for(let i=0;i<5;i++){
        c.save();c.translate(0,dy+5.4-i*2.65);c.rotate((i%2?1:-1)*.93);
        c.beginPath();c.moveTo(0,0);c.bezierCurveTo(1.8,-1.4,2.55,-4.4,0,-7.3);
        c.bezierCurveTo(-1.7,-5.5,-2.2,-1.6,0,0);c.stroke();c.restore();
      }
      c.beginPath();c.arc(0,dy,11.1,0,PI*2);c.stroke();
    }
    c.restore();
    const poresMap=b.texture(grain,false,W*scale/384,D*scale/384);
    const hide=b.batch('Vegetable tanned hide',{map:b.texture(c,true),bumpMap:poresMap,bumpScale:.13,roughness:.58});
    const edge=b.batch('Burnished edge',{color:0x602711,roughness:.53,bumpMap:poresMap,bumpScale:.12});
    const base=b.batch('Suede lining',{color:0x7d4123,roughness:1,bumpMap:poresMap,bumpScale:.17});
    b.panel(base,0,0,W-.75,D-.75,0,1.66,14.85,.48,1,null,13);
    b.panel(edge,0,0,W,D,1.31,3.51,15,.31,1,null,13);
    b.panel(hide,0,0,W-.24,D-.24,3.26,4.8,14.93,.71,1,null,15);
    return b.finish(5.1,(x,z)=>{
      const inset=insetAt(x,z,W,D,15);
      if(inset<0)return 0;
      if(inset<.12)return topAt(3.51,inset,.31);
      return Math.abs(inset-4.6)<.29||Math.abs(inset-8.2)<.29?5.07:topAt(4.8,inset-.12,.71);
    });
  }
  window.makePiece=(THREE,id)=>({wood,tile,leather})[id](THREE);
})();
