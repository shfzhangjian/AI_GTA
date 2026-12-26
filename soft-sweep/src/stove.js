/* A twin-ring glass and stainless steel gas hob. Dimensions are millimetres. */
(() => {
  'use strict';
  const PI=Math.PI, TAU=2*PI, W=324, D=176, glassY=7.6;
  const canvas=(w,h)=>{
    const c=document.createElement('canvas');
    c.width=w;c.height=h;
    return c.getContext('2d');
  };
  function plateGraphics(random) {
    const g=canvas(W*8,D*8),s=canvas(W*4,D*4);
    g.scale(8,8);g.translate(W/2,D/2);
    s.scale(4,4);s.translate(W/2,D/2);
    const full=c=>c.fillRect(-W/2,-D/2,W,D);
    const wash=g.createLinearGradient(-156,-96,148,103);
    for(const [k,t] of [[0,'#212930'],[.19,'#162029'],[.29,'#1c252d'],[.31,'#121a22'],
        [.74,'#0c1117'],[.78,'#151d25'],[.82,'#11161d'],[1,'#1b222b']])wash.addColorStop(k,t);
    g.fillStyle=wash;full(g);
    s.fillStyle='#9a9a9a';full(s);
    // Hairline marks and faint polishing arcs alter local reflections.
    for(let i=0;i<1030;i++){
      const x=(random()-.5)*W,z=(random()-.5)*D,r=9+random()*94,a=random()*TAU,size=.6+random()**3*10;
      for(const c of [g,s]){
        c.strokeStyle=c===g?'#d2e2ec09':'#ffffff3b';
        c.lineWidth=c===g?.052:.18;
        c.beginPath();c.arc(x+r*Math.cos(a),z+r*Math.sin(a),r,PI+a,PI+a+size/r);c.stroke();
      }
    }
    g.strokeStyle='#89959a65';g.lineWidth=.16;g.beginPath();
    g.roundRect(-159.3,-85.3,318.6,170.6,4.2);g.stroke();
    for(const side of [-1,1]){
      const x=side*80;
      const shade=g.createRadialGradient(x,-9,50,x,-9,69);
      shade.addColorStop(0,'#020306f5');shade.addColorStop(.64,'#0203069c');shade.addColorStop(1,'#01030300');
      g.fillStyle=shade;full(g);
      g.save();g.translate(side*24.2,60);
      g.fillStyle='#060707';g.beginPath();g.arc(0,0,13,0,TAU);g.fill();
      const mark='#e0e6e7';
      g.strokeStyle=mark;g.fillStyle=mark;g.lineCap='round';
      g.lineWidth=.48;g.beginPath();g.arc(0,0,16.25,.26*PI,1.37*PI);g.stroke();
      for(let j=0;j<=20;j++){
        const a=(1.37-j*1.11/20)*PI;
        const x=Math.cos(a),z=Math.sin(a),r=j%5===0?18.1:17.2;
        g.lineWidth=j%5===0?.42:.24;
        g.beginPath();g.moveTo(x*16.35,z*16.35);g.lineTo(x*r,z*r);g.stroke();
      }
      g.lineWidth=.47;g.beginPath();g.arc(0,-16.44,1.14,0,TAU);g.stroke();
      // The burner selector and the two embossed flame marks.
      const flame=(px,pz,k)=>{
        g.save();g.translate(px,pz);g.scale(k,k);g.beginPath();
        g.moveTo(0,-2.6);g.bezierCurveTo(-.1,-.7,-2.4,0,-1.4,1.75);
        g.bezierCurveTo(-.6,3,1.72,2.44,1.73,.76);
        g.quadraticCurveTo(1.7,-1,.75,-1.38);g.lineTo(.57,-.38);
        g.quadraticCurveTo(.83,-1.7,0,-2.6);g.fill();g.restore();
      };
      flame(-10.7,-16.15,1.05);flame(14.25,13,.69);
      for(const j of [-1,1]){
        g.lineWidth=.35;g.beginPath();g.arc(13.3+j*2.33,-10.6,1.7,0,TAU);g.stroke();
        if(j===side)g.fill();
      }
      g.restore();
    }
    // Silk-screened safety pictogram on the glass, with no branding.
    g.save();g.translate(0,-60);g.strokeStyle='#a9b4bacc';g.lineWidth=.48;
    g.beginPath();g.moveTo(-6.35,4.9);g.lineTo(0,-6.1);g.lineTo(6.35,4.9);g.closePath();g.stroke();
    for(const k of [-1.6,0,1.6]){
      g.beginPath();g.moveTo(k,2.25);g.bezierCurveTo(k+.9,1.45,k-.92,.28,k,-.82);g.stroke();
    }
    g.beginPath();g.moveTo(-2.9,3.1);g.lineTo(2.9,3.1);g.stroke();g.restore();
    return [g,s];
  }

  // Rasterise the highest visible triangle once. The pan rests overhang the
  // flame ports, so a radius-only collision test would miss the support tips.
  function makeHeightField(root) {
    const k=5,cols=W*k+1,rows=D*k+1,field=new Float32Array(cols*rows);
    for(const obj of root.children){
      const g=obj.geometry,idx=g.index.array,pos=g.attributes.position.array;
      for(let j=0;j<idx.length;j+=3){
        const a=idx[j]*3,b=idx[j+1]*3,c=idx[j+2]*3;
        const x=(pos[a]+W/2)*k,z=(pos[a+2]+D/2)*k;
        const ux=(pos[b]-pos[a])*k,uz=(pos[b+2]-pos[a+2])*k;
        const vx=(pos[c]-pos[a])*k,vz=(pos[c+2]-pos[a+2])*k;
        const det=ux*vz-uz*vx;
        if(det>=-1e-7)continue;
        const x1=Math.min(cols-1,x+Math.max(0,ux,vx)),z1=Math.min(rows-1,z+Math.max(0,uz,vz));
        const x0=Math.max(0,Math.ceil(x+Math.min(0,ux,vx))),z0=Math.max(0,Math.ceil(z+Math.min(0,uz,vz)));
        for(let iz=z0;iz<=z1;iz++)for(let ix=x0;ix<=x1;ix++){
          const u=((ix-x)*vz-(iz-z)*vx)/det,v=((iz-z)*ux-(ix-x)*uz)/det;
          if(u<-.00008||v<-.00008||u+v>1.00008)continue;
          const id=ix+iz*cols;
          field[id]=Math.max(field[id],pos[a+1]+u*(pos[b+1]-pos[a+1])+v*(pos[c+1]-pos[a+1]));
        }
      }
    }
    return (x,z)=>Math.abs(x)>W/2||Math.abs(z)>D/2?0:
      field[Math.round((x+W/2)*k)+Math.round((z+D/2)*k)*cols];
  }

  window.makeStove=T=>{
    const root=new T.Group(),batches=[];
    root.name='Twin burner';
    let seed=33451;
    const random=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
    const texture=(ctx,color=false)=>{
      const t=new T.CanvasTexture(ctx.canvas);
      if(color)t.colorSpace=T.SRGBColorSpace;
      t.anisotropy=6;t.wrapS=t.wrapT=T.RepeatWrapping;
      return t;
    };
    function batch(name,params){
      const b={name,params,p:[],n:[],uv:[],colors:[],idx:[]};
      batches.push(b);return b;
    }
    function vertex(b,x,y,z,nx,ny,nz,tint,u,v){
      const i=b.p.length/3;
      b.p.push(x,y,z);b.n.push(nx,ny,nz);b.uv.push(u,v);b.colors.push(tint,tint,tint);
      return i;
    }
    function bridge(b,lo,hi,n){
      for(let i=0;i<n;i++){
        const j=(i+1)%n;
        b.idx.push(lo+i,hi+i,hi+j,lo+i,hi+j,lo+j);
      }
    }
    // Generated steel turning marks, metal brushing, and cast iron grain.
    const turning=canvas(1024,1024),iron=canvas(512,512);
    for(const c of [turning,iron]){
      const w=c.canvas.width,im=c.createImageData(w,w),d=im.data;
      const grooves=Float32Array.from({length:1452},()=>random()-.5);
      for(let i=0,j=0;i<w*w;i++,j+=4){
        const x=i%w-w/2,z=(i/w|0)-w/2,r=Math.hypot(x,z);
        const v=c===iron?130+(random()-.5)*188:148+grooves[r*2|0]*111+Math.cos(r*1.82)*12+(random()-.5)*36;
        d[j]=d[j+1]=d[j+2]=v;d[j+3]=255;
      }
      c.putImageData(im,0,0);
    }
    const [enamel,polish]=plateGraphics(random);
    const grain=texture(iron),lathe=texture(turning);
    const glass=batch('Smoked ceramic glass',{map:texture(enamel,true),roughnessMap:texture(polish),roughness:.26,metalness:.05});
    const steel=batch('Spun stainless steel',{color:0xa7aeb3,metalness:.82,roughness:.67,roughnessMap:lathe,bumpMap:lathe,bumpScale:.025});
    const trim=batch('Diamond cut edges',{color:0xe1e0de,metalness:.93,roughness:.165});
    const brass=batch('Machined brass crowns',{color:0xe2ad64,metalness:.78,roughness:.36});
    const cast=batch('Cast iron trivets',{color:0x414446,metalness:.22,roughness:.69,bumpMap:grain,bumpScale:.29});
    const cap=batch('Burner enamel',{color:0x282b2d,metalness:.41,roughness:.63,roughnessMap:lathe,bumpMap:lathe,bumpScale:.042});
    const black=batch('Rubber seats and port recesses',{color:0x111214,roughness:.83});
    const ceramic=batch('Spark plug ceramic',{color:0xf4ecdf,roughness:.29});
    const red=batch('Control pointer',{color:0xd84f2b,roughness:.38,metalness:.14});
    function slab(b,w,d,y0,y1,r,f) {
      let last,n=52;
      for(const [y,k,a] of [[y0,f,0],[y0+f,0,0],[y1-f,0,0],[y1-.33*f,.29*f,.69],[y1-.07*f,.68*f,1.25],[y1,f,PI/2]]){
        const off=b.p.length/3;
        for(let i=0;i<4;i++)for(let j=0;j<=12;j++){
          const t=(i+j/12)*PI/2,c=Math.cos(t),s=Math.sin(t);
          const x=(i===0||i===3?1:-1)*(w/2-r)+(r-k)*c;
          const z=(i<2?1:-1)*(d/2-r)+(r-k)*s;
          vertex(b,x,y,z,c*Math.cos(a),Math.sin(a),s*Math.cos(a),.67+.33*Math.sin(a),x/W+.5,.5-z/D);
        }
        if(last!=null)bridge(b,last,off,n);
        last=off;
      }
      const center=vertex(b,0,y1,0,0,1,0,1,.5,.5);
      for(let i=0;i<n;i++)b.idx.push(center,last+(i+1)%n,last+i);
    }
    function turn(b,x,z,profile,n=96) {
      let last;
      const span=2.02*Math.max(...profile.map(p=>p[0]));
      for(let k=0;k<profile.length;k++){
        const [r,y,tint=1]=profile[k];
        if(k===profile.length-1&&r<.02){
          const center=vertex(b,x,y,z,0,1,0,tint,.5,.5);
          for(let i=0;i<n;i++)b.idx.push(center,last+(i+1)%n,last+i);
          break;
        }
        const lo=profile[Math.max(0,k-1)],hi=profile[Math.min(profile.length-1,k+1)];
        const a=Math.atan2(lo[0]-hi[0],hi[1]-lo[1]),l=Math.cos(a);
        const off=b.p.length/3;
        for(let i=0;i<n;i++){
          const t=i*TAU/n,c=Math.cos(t),s=Math.sin(t);
          vertex(b,x+r*c,y,z+r*s,l*c,Math.sin(a),l*s,tint,.5+r*c/span,.5-r*s/span);
        }
        if(last!=null)bridge(b,last,off,n);
        last=off;
      }
    }
    // Extrude side profiles with a real chamfer, then batch all the sectors.
    function bracket(b,x,z,angle,points,thickness,bevel,shade=1) {
      const path=new T.Shape();
      points.forEach(([u,v],i)=>i?path.lineTo(u,v):path.moveTo(u,v));
      path.closePath();
      const geom=new T.ExtrudeGeometry(path,{depth:thickness,bevelEnabled:!!bevel,bevelSegments:2,
        steps:1,bevelSize:bevel,bevelThickness:bevel});
      geom.translate(0,0,-thickness/2);
      geom.rotateY(-angle);
      const a=geom.attributes.position,h=geom.attributes.normal;
      for(let i=0;i<a.count;i++){
        const px=x+a.getX(i),py=a.getY(i),pz=z+a.getZ(i);
        const light=shade*(.78+.22*Math.max(0,h.getY(i)));
        b.idx.push(vertex(b,px,py,pz,h.getX(i),h.getY(i),h.getZ(i),light,(px+py*.45)/74,(pz+py*.51)/74));
      }
      geom.dispose();
    }
    function box(b,x,z,a,r,w,y,h,d,tint=1){
      const c=Math.cos(a),s=Math.sin(a),cx=x+r*c,cz=z+r*s;
      const at=(u,v)=>[cx+u*c-v*s,cz+u*s+v*c];
      const pairs=[[w/2,d/2],[-w/2,d/2],[-w/2,-d/2],[w/2,-d/2]];
      const start=b.p.length/3;
      for(const [u,v] of pairs){
        const [px,pz]=at(u,v);
        vertex(b,px,y+h,pz,0,1,0,tint,.5+u/50,.5-v/50);
      }
      b.idx.push(start,start+2,start+1,start+2,start,start+3);
      for(let k=0;k<4;k++){
        const t=a+(k+1)*PI/2,nx=Math.cos(t),nz=Math.sin(t),i0=b.p.length/3;
        const p=at(...pairs[k]),q=at(...pairs[(k+1)%4]);
        for(const [pos,yy] of [[p,y],[p,y+h],[q,y+h],[q,y]]){
          vertex(b,pos[0],yy,pos[1],nx,0,nz,tint*(yy===y?.56:.93),pos[0]/50,pos[1]/50);
        }
        b.idx.push(i0,i0+1,i0+2,i0,i0+2,i0+3);
      }
    }
    slab(black,W-4,D-4,0,3.8,7,.55);
    slab(trim,W,D,3.2,5.54,7,.55);
    slab(glass,W-.32,D-.32,5.1,glassY,6.94,.84);

    function burner(x,z,side){
      // Gasket and a pressed, annular spill pan. Its rolled outside edge catches
      // the window light even when the inner recess is in shadow.
      turn(black,x,z,[[59.4,7.48],[59.4,7.9],[58.8,8.32],[50,8.32]],144);
      turn(steel,x,z,[[58.85,7.93],[58.81,8.55],[58.32,9.12],[57.7,9.29],[55.2,9.29],
        [53.36,9.23],[52.18,9.03],[51.75,8.85],[50.8,8.61],[48,8.53],[40,8.53,.88],
        [38.7,8.72,.82],[37.5,9.65,.84],[37.05,10.43],[36.45,10.79],[32,10.82,.66],[.002,10.82,.3]],144);
      turn(trim,x,z,[[58.45,9.05],[58.16,9.29],[57.75,9.35],[57.59,9.31]],128);
      turn(cap,x,z,[[36.1,10.64],[36.1,11.37],[35.6,11.91],[33.5,12.04],[.002,12.04,.28]],112);
      // Four independently modelled supports and foot pads per burner.
      turn(cast,x,z,[[57.48,9.39,.42],[57.89,10.22],[57.93,13.59],[57.73,14.13],[57.32,14.48],
        [56.68,14.57],[54.4,14.57],[53.84,14.29],[53.62,13.71],[53.62,10.52,.68],[53.97,9.39,.33]],144);
      for(let j=0;j<4;j++){
        const a=(j+.5)*PI/2,c=Math.cos(a),u=Math.sin(a);
        turn(black,x+55.8*c,z+55.8*u,[[4.1,8.82],[4.1,10.05],[3.83,10.32],[.01,10.32]],24);
        bracket(cast,x,z,a,[[31.4,25.15],[32.3,27.85],[58.85,27.85],[60.05,26.7],
          [60.05,12],[58.8,10.19],[53.4,10.19],[51.87,13.74],[50.63,19.64],
          [49.63,21.28],[46.27,22.65],[33.1,23.79]],4.17,.79);
        box(cast,x,z,a,45.1,23.25,28.58,.19,2.62,1.45);
      }
      const outer=side===-1?32.4:29.6;
      function crown(r,ri,count,sy){
        // Black recessed slots separate the solid, spaced brass port teeth.
        const base=sy-5.4;
        turn(black,x,z,[[r-.85,11.45],[r-.56,base+.74],[r-.56,sy-.5],[r-1.4,sy-.19],[Math.max(.002,ri-.5),sy-.19]],96);
        turn(brass,x,z,[[r-.94,base-.66],[r+.04,base-.35],[r+.14,base+.5],[r-.12,base+.76],[r-1.34,base+.76]],96);
        const w=(r-.93)*TAU/count*.67;
        for(let j=0;j<count;j++)box(brass,x,z,j*TAU/count,r-1.12,2.24,base+.72,4.22,w,.78+random()*.22);
        if(ri>0){
          turn(cap,x,z,[[r-2.2,sy-1.14],[r-1.84,sy-.91],[r-1.84,sy+.18],
            [r-2.11,sy+.72],[r-2.62,sy+1.02],[r-3.9,sy+1.07],[ri+1.04,sy+.99],
            [ri+.47,sy+.81],[ri,sy+.23],[ri,sy-1.28,.5],[ri+.68,sy-1.5,.32]],128);
          turn(brass,x,z,[[ri-.1,sy-.59],[ri-.22,sy-.46],[ri-.53,sy-.46],[ri-.59,sy-3.3,.53]],96);
        }else{
          turn(cap,x,z,[[r-1.2,sy-.9],[r-1.16,sy+.18],[r-1.42,sy+.82],
            [r-1.92,sy+1.12],[r-3.3,sy+1.25],[.001,sy+1.29]],80);
        }
      }
      crown(outer,outer-10.3,side===-1?58:54,19.65);
      crown(side===-1?12.65:10.71,0,28,21.12);
      // Igniter ceramic and thermocouple with individual insulating ferrules.
      for(let j=0;j<2;j++){
        const a=-PI/2+(j-.5)*.7,px=x+16.3*Math.cos(a),pz=z+16.3*Math.sin(a);
        turn(steel,px,pz,[[2.11,11.7],[2.11,13.07],[1.84,13.52],[.01,13.52]],24);
        turn(j?brass:ceramic,px,pz,[[1.52,13.16],[1.52,18.13],[1.18,18.95],[.01,18.95]],24);
        turn(trim,px,pz,[[.55,18.8],[.55,20.22],[.39,20.57],[.01,20.63]],18);
      }
    }
    function switchKnob(x,z){
      turn(black,x,z,[[12.65,7.54],[12.65,8.46],[12.04,8.97],[.01,8.97]],88);
      turn(trim,x,z,[[12.04,8.65],[12.02,9.23],[11.57,9.61],[9,9.61]],96);
      turn(steel,x,z,[[10.33,9.08],[10.86,9.77],[10.89,14.6],[10.74,15.08],[10.36,15.5],
        [9.64,15.72],[.001,15.72]],104);
      for(let j=0;j<58;j++)box(steel,x,z,TAU*j/58,10.92,.41,10.21,4.54,.54,.87);
      turn(trim,x,z,[[10.84,14.78],[10.81,15.19],[10.42,15.61],[9.97,15.61]],88);
      bracket(steel,x,z,-PI*.5,[[-8.8,15.41],[-8.8,20.31],[-7.95,21.68],[7.95,21.68],
        [8.8,20.31],[8.8,15.41]],4.23,.96);
      box(red,x,z,-PI*.5,6.66,2.8,22.59,.13,1.19);
    }
    for(const side of [-1,1]){
      burner(80*side,-9,side);
      switchKnob(24.2*side,60);
    }
    for(const b of batches){
      const g=new T.BufferGeometry();
      for(const [id,data,n] of [['position',b.p,3],['normal',b.n,3],['color',b.colors,3],['uv',b.uv,2]]){
        g.setAttribute(id,new T.Float32BufferAttribute(data,n));
      }
      g.setIndex(b.idx);g.computeBoundingSphere();
      const m=new T.MeshStandardMaterial({vertexColors:true,...b.params});
      const obj=new T.Mesh(g,m);
      obj.name=m.name=b.name;obj.castShadow=obj.receiveShadow=true;root.add(obj);
    }
    return {root,width:W,depth:D,height:28.77,floorAt:makeHeightField(root)};
  };
})();
