// Underside of a recessed kitchen range hood. Each expanded-metal screen is a real mesh.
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

  // Group surfaces by material, including all the expanded-metal ribbons.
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
        const shade=tint*(.71+.29*Math.max(ny,0))*(hole?.79:1);
        path((hole?cut.w:w)-2*inset,(hole?cut.d:d)-2*inset,rad,n,(dx,dz,nx,nz)=>{
          const px=x+dx,pz=z+dz;
          this.vertex(b,px,y,pz,nx*f,ny,nz*f,shade,
            .5+(px-nx*(y1-y)*.61)/this.width,.5-(pz-nz*(y1-y)*.61)/this.depth);
        });
        if(prev!==undefined)this.join(b,prev,base,sz);
        else first=base;
        prev=base;
      };
      for(let i=0;i<=segs;i++){
        const a=-.5*PI*(1-i/segs);
        ring(y0+bevel*(1+Math.sin(a)),bevel*(1-Math.cos(a)),a);
      }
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


  function steelMaps(b){
    // Directional finish on the rolled plate. Longer, shallow scratches interrupt fine parallel grooves.
    const c=canvas(2048,1132),s=canvas(1536,856);
    const grad=c.createLinearGradient(0,0,2048,304);
    for(const [p,color] of [[0,'#a6afb6'],[.14,'#d8e0e3'],[.24,'#b6c2cb'],[.62,'#ebeeee'],[.82,'#b3bec6'],[.91,'#d0d6db'],[1,'#aab3bd']])grad.addColorStop(p,color);
    c.fillStyle=grad;c.fillRect(0,0,c.canvas.width,c.canvas.height);
    c.globalCompositeOperation='overlay';
    field(c,12,1132,.27,b.rand);field(c,35,1132,.22,b.rand);field(c,800,1132,.07,b.rand);
    c.globalCompositeOperation='source-over';
    for(let i=0;i<6000;i++){
      c.fillStyle=i%2===0?'#1f2a370e':'#ffffff25';
      c.fillRect(b.rand()*2200-150,b.rand()*1132,12+b.rand()**2*420,.5+b.rand());
    }
    field(s,24,856,1,b.rand);field(s,140,856,.38,b.rand);field(s,11,856,.45,b.rand);
    const finish=b.texture(s);return {map:b.texture(c,true),roughnessMap:finish,bumpMap:finish,bumpScale:.062};
  }
  function touchPanel(b,x,z,w,d){
    const c=canvas(1200,220);
    c.scale(1200/w,220/d);c.translate(w/2,d/2);
    const fade=c.createLinearGradient(-22,-20,-20,18);
    fade.addColorStop(0,'#414849');fade.addColorStop(.59,'#202426');fade.addColorStop(1,'#101415');
    c.fillStyle=fade;c.fillRect(-w/2,-d/2,w,d);
    function arc(cx,cy,r,a=0,t=2*PI){
      c.beginPath();c.arc(cx,cy,r,a,t);c.stroke();
    }
    function line(x1,y1,x2,y2){
      c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();
    }
    const tint='#dde4e6',active='#b9f9ff';
    c.lineWidth=.42;c.lineJoin='round';c.lineCap='round';c.strokeStyle=tint;
    for(const i of [-2,-1,1,2]){
      c.save();c.strokeStyle='#dde4e634';c.lineWidth=.16;
      arc(i*23,0,7.6);c.restore();
    }
    c.strokeStyle=active;c.shadowColor='#8df6ff';c.shadowBlur=22;
    arc(-46,-1.35,2.61,.16*PI,2.84*PI);
    line(-47.3,.81,-47.3,2);line(-44.7,.81,-44.7,2);
    line(-47.3,2.04,-44.7,2.04);line(-46.65,3.13,-45.35,3.13);
    for(let j=0;j<5;j++){
      const a=-PI*(j/4);
      line(-46+3.65*Math.cos(a),-1.35+3.65*Math.sin(a),-46+4.4*Math.cos(a),-1.35+4.4*Math.sin(a));
    }
    c.shadowBlur=0;c.strokeStyle=tint;c.lineWidth=.54;
    line(-26.3,0,-19.7,0);
    line(19.7,0,26.3,0);line(23,-3.3,23,3.3);
    c.strokeStyle=active;c.shadowBlur=20;
    arc(46,0,3.71,-.31*PI,1.31*PI);line(46,-4,46,.3);
    c.fillStyle=active;c.lineWidth=.26;
    arc(0,-.85,1.13);
    for(let n=0;n<4;n++){
      c.save();c.translate(0,-.85);c.rotate(n*PI/2);
      c.beginPath();c.moveTo(.12,-1.4);c.bezierCurveTo(-2.1,-2.45,-2.05,-5.52,.72,-5.1);
      c.quadraticCurveTo(2.9,-4.75,.12,-1.4);c.fill();c.restore();
    }
    for(let n=0;n<3;n++){
      c.fillStyle=n===2?'#596465':active;c.fillRect(-4.85+3.56*n,6.25,2.72,.69);
    }
    // Allow a little horizontal reflection on the glass only.
    const tex=b.texture(c,true);
    tex.repeat.set(b.width/w,b.depth/d);
    tex.offset.set(.5-tex.repeat.x*(x/b.width+.5),.5-tex.repeat.y*(.5-z/b.depth));
    const panel=b.batch('Touch glass',{map:tex,roughness:.23,metalness:.1,
      emissiveMap:tex,emissive:0x95e9f4,emissiveIntensity:.71});
    b.panel(panel,x,z,w,d,19.55,20.82,5.1,.51);
  }
  function lighting(b,chrome,black){
    // A set of LEDs under frosted glass. Textures occupy the same UV range as
    // the face of the hood, so both lamps can share one material and draw call.
    const c=canvas(1024,80);
    c.scale(1024/b.width,80/24);
    c.translate(b.width/2,12);
    for(const x of [-132,132]){
      const falloff=c.createRadialGradient(x,0,2,x,0,10.5);
      for(const [f,v] of [[0,'#ffe8aa'],[.60,'#ffdd9f'],[.81,'#dbb888'],[.935,'#a98054'],[.97,'#ffe5ac'],[1,'#86654b']])falloff.addColorStop(f,v);
      c.fillStyle=falloff;c.fillRect(x-11,-11,22,22);
      for(let n=0;n<7;n++){
        const u=x+(n?4.95*Math.cos(n*PI/3):0), v=n?4.95*Math.sin(n*PI/3):0;
        const spot=c.createRadialGradient(u,v,0,u,v,3);
        spot.addColorStop(0,'#fffefbb0');spot.addColorStop(.4,'#fffef678');spot.addColorStop(1,'#ffebd000');
        c.fillStyle=spot;c.fillRect(u-3,v-3,6,6);
      }
    }
    c.resetTransform();c.globalCompositeOperation='overlay';
    field(c,1024,80,.08,b.rand);
    const lens=b.texture(c,true);
    lens.repeat.y=b.depth/24;
    lens.offset.y=.5-(.5-69/b.depth)*lens.repeat.y;
    const white=b.batch('Warm diffusers',{map:lens,emissiveMap:lens,emissive:0xfffae7,emissiveIntensity:1.37,roughness:.39});
    for(const side of [-1,1]){
      const x=side*132,z=69;
      b.panel(black,x,z,29.5,29.5,18.4,20.11,14.74,.55,1,null,14);
      b.panel(chrome,x,z,28.15,28.15,18.87,21.83,14.06,.84,1,{w:22.5,d:22.5,r:11.24},14);
      b.panel(black,x,z,22.6,22.6,19.34,20.58,11.29,.46,1,null,14);
      b.panel(chrome,x,z,21.65,21.65,20.39,20.74,10.82,.14,.72,null,14);
      b.panel(white,x,z,20.6,20.6,19.9,20.96,10.29,.46,1,null,14);
      b.panel(white,x,z,19.43,19.43,20.71,21.09,9.71,.17,1,null,14);
    }
  }
  function meshBraid(b,wire,cx,cz,w,d){
    // Alternating slits open into diamonds after expansion. Every wire has a creased blade
    // running down its length. The folded edges have their own normals and cast real shadows.
    const cols=58,rows=80,stepX=w/cols,stepZ=d/rows;
    for(let col=0;col<cols;col++){
      let prev=0;
      for(let j=0;j<=rows;j++){
        const odd=(col+j)%2, sign=odd?1:-1;
        const x=cx-w/2+(col+odd)*stepX,z=cz-d/2+j*stepZ;
        const base=wire.positions.length/3;
        const edge=Math.min(j,rows-j,col,cols-1-col);
        const light=(.86+b.rand()*.16)*(.56+.44*Math.min(1,edge*.30));
        const ht=20.17+sign*.18;
        b.vertex(wire,x-.48,ht-.39,z,-.58,.80,-.15,light*.55);
        b.vertex(wire,x+.02,ht+.18,z,.15,.96,sign*.23,light*1.2);
        b.vertex(wire,x+.42,ht-.14,z,.54,.71,.45,light*.73);
        if(j)wire.faces.push(prev,base,base+1,prev,base+1,prev+1,prev+1,base+1,base+2,prev+1,base+2,prev+2);
        prev=base;
      }
    }
  }

  // Interpolate both sloped faces of the nearest folded strip at the particle's
  // position. In a diamond aperture a particle can reach the backing gauze.
  function screenHeight(x,z){
    const col=(x+68)*(58/136),row=(z+54)*(80/108);
    const i=Math.floor(col),j=Math.floor(row),t=row-j;
    let height=19.65;
    for(let k=Math.max(0,i-1);k<=Math.min(57,i+1);k++){
      const sign=(k+j)%2?1:-1;
      const offset=(col-k-.5-sign*(.5-t))*(136/58)-.02;
      if(offset>=-.50&&offset<=.40){
        const peak=20.35+sign*.18*(1-2*t);
        height=Math.max(height,peak+(offset<0?1.14:-.8)*offset);
      }
    }
    return height;
  }

  function insetAt(x,z,w,d,r){
    const a=Math.abs(x)-w*.5+r,b=Math.abs(z)-d*.5+r;
    return r-Math.hypot(Math.max(a,0),Math.max(b,0))-Math.min(0,Math.max(a,b));
  }
  function fillet(y,t,r){
    return t>=r?y:y-r+Math.sqrt(Math.max(0,t*(2*r-t)));
  }

  // A second, offset steel gauze behind the expanded-metal screens.
  function innerGauze(b){
    const c=canvas(256,256);
    c.fillStyle='#242729';c.fillRect(0,0,256,256);
    for(let i=-16;i<=16;i++){
      for(const dir of [-1,1]){
        const x=i*16+128;
        c.beginPath();c.moveTo(x-135,-8);c.lineTo(x+135,264);
        if(dir<0){c.beginPath();c.moveTo(x+135,-8);c.lineTo(x-135,264)}
        c.lineWidth=6;c.strokeStyle='#585e60';c.stroke();
        c.lineWidth=2.2;c.strokeStyle='#919899';c.stroke();
      }
    }
    field(c,256,256,.085,b.rand);
    return b.texture(c,true,b.width/28,b.depth/22);
  }
  function bolt(b,silver,black,x,z,y){
    b.panel(black,x,z,4.23,4.23,y-.64,y+.06,2.11,.24,1,null,3);
    b.panel(silver,x,z,3.53,3.53,y-.21,y+.38,1.75,.26,.86,null,4);
    b.panel(black,x,z,1.96,.47,y+.24,y+.43,.23,.07,1,null,2);
    b.panel(black,x,z,.47,1.96,y+.26,y+.44,.23,.07,1,null,2);
  }
  window.makeHood=function(T){
    const W=335,D=185,b=new Parts(T,W,D),brushing=steelMaps(b);
    const steel=b.batch('Satin steel',{...brushing,metalness:.61,roughness:.76});
    const shiny=b.batch('Polished edges',{color:0xe4e7e9,metalness:.77,roughness:.26});
    const shadow=b.batch('Graphite seals',{color:0x1b2024,metalness:.35,roughness:.56});
    const latch=b.batch('Lock tabs',{color:0x50565a,metalness:.37,roughness:.5});
    const gauze=b.batch('Charcoal mesh',{map:innerGauze(b),color:0x888d94,metalness:.18,roughness:.72});
    const wire=b.batch('Expanded aluminium',{color:0xbfcad0,roughness:.38,metalness:.47,side:T.DoubleSide});
    // Folded steel skirt and the fine shadow line between the two pressings.
    b.panel(shadow,0,-3,W-14,D-15,0,7.8,6,1.3);
    b.panel(steel,0,0,W-2,D-2,5,14.6,7.9,1.45,.78);
    b.panel(shadow,0,0,W-.82,D-.82,13.8,15.35,7.6,.41);
    b.panel(steel,0,0,W,D,15.07,19.4,8,1.32,1,null,11);
    b.panel(shadow,0,69,138,23.6,18.47,19.83,5.7,.46);
    b.panel(shiny,0,69,137.1,22.6,19.5,20.33,5.6,.31);
    touchPanel(b,0,69,136,21.5);
    lighting(b,shiny,shadow);
    for(const side of [-1,1]){
      const x=side*77,z=-13;
      b.panel(shadow,x,z,151.3,123.6,18.8,19.52,4,.34);
      b.panel(gauze,x,z,140,111,19.42,19.65,1.71,.09);
      b.panel(steel,x,z,148.44,120.32,19.25,22.63,3.05,.92,.95,{w:135,d:107,r:1.65});
      b.panel(shiny,x,z,136.68,108.68,21.9,22.75,2.06,.24,.81,{w:135,d:107,r:1.31});
      meshBraid(b,wire,x,z,136,108);
      for(const dx of [-70.49,70.49]){
        for(const dz of [-56.31,56.31])bolt(b,shiny,shadow,x+dx,z+dz,22.63);
      }
      // A captive spring handle with finger recess, moulded knurls and pivot pins.
      b.panel(shadow,x,36,40.3,21,19.53,22.89,2.45,1.13);
      b.panel(latch,x,36,38.35,18.82,22.13,23.42,1.95,.54,1,{w:32.8,d:13,r:1.71});
      b.panel(steel,x,39.97,30.72,5.88,22.52,25.38,1.16,.82,1);
      for(let i=-4;i<=4;i++)b.panel(latch,x+i*2.18,40,.67,3.68,25.06,25.54,.33,.2,1,null,2);
      for(const s of [-1,1]){
        b.panel(shiny,x+14.22*s,40.16,1.68,1.68,25.03,25.42,.83,.13);
        b.panel(steel,x+39*s,-72.26,14.8,5.92,20.85,23.55,.72,.56,.65);
        b.panel(shiny,x+39*s,-73.12,10.38,3.07,23.08,23.79,.62,.28);
      }
      for(const dx of [-57,57])bolt(b,shiny,shadow,x+dx,-82,19.4);
      for(const dz of [-43,30])bolt(b,shiny,shadow,side*160.12,dz,19.4);
      bolt(b,shiny,shadow,side*159.2,84.5,19.4);
    }
    return b.finish(25.54,(x,z)=>{
      const ax=Math.abs(x),u=Math.abs(ax-77),v=Math.abs(z+13),edge=insetAt(x,z,W,D,8);
      if(edge<0)return 0;
      const led=Math.hypot(ax-132,z-69);
      if(led<14.75){
        if(led<11.25)return led<10.3?21.09:20.67;
        if(led<14.075)return fillet(21.83,Math.min(led-11.25,14.075-led),.84);
        return 20.11;
      }
      if(insetAt(ax,z-69,136,21.5,5.1)>=0)return 20.82;
      if(insetAt(ax,z-69,138,23.6,5.7)>=0)return 20.15;
      if(insetAt(u,z-36,40.3,21,2.45)>=0){
        if(u<15.35&&Math.abs(z-40)<2.94)return 25.49;
        if(u<16.4&&Math.abs(z-36)<6.5)return 22.89;
        return u<19.17&&Math.abs(z-36)<9.41?23.42:22.68;
      }
      if(Math.abs(u-39)<7.4&&Math.abs(z+72.26)<2.95)return 23.73;
      if(insetAt(u,v,135,107,1.31)>0)return screenHeight(x-Math.sign(x)*77,z+13);
      if(Math.hypot(u-70.49,v-56.31)<1.8)return 23.01;
      const frame=insetAt(u,v,148.44,120.32,3.05);
      if(frame>=0)return fillet(22.63,frame,.92);
      if(u<75.65&&v<61.8)return 19.52;
      return fillet(19.4,edge,1.32);
    });
  };
})();

