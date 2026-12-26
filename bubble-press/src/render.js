// The raised sheet has an elastic surface over a fixed backing. Each pocket
// shares the same tessellation, with a different seal, tension and contact.
const PocketRenderer = (() => {
  'use strict';
  const palettes = [
    [[26,83,147],[74,148,210],[145,201,242],[205,232,253],[255,255,255]],
    [[147,57,78],[214,107,132],[251,176,193],[255,223,228],[255,255,255]],
    [[33,100,98],[60,166,148],[130,218,195],[200,244,225],[255,255,255]],
    [[84,66,148],[141,121,209],[191,178,246],[231,220,255],[255,255,255]],
    [[137,71,20],[212,125,39],[255,192,102],[255,230,196],[255,255,255]]
  ];
  // Remap the diffuse colours, leaving the softbox reflection neutral.
  function tint(image, color) {
    const c = document.createElement('canvas');
    const w = c.width = image.width, h = c.height = image.height;
    const g = c.getContext('2d');
    g.drawImage(image,0,0);
    const pixels = g.getImageData(0,0,w,h), d = pixels.data, rgb = palettes[color];
    const ramp = new Uint8ClampedArray(768), stops = [0,128,183,221,255];
    for (let i=0,k=0; i<256; i++) {
      if (i > stops[k+1]) k++;
      const a = (i-stops[k])/(stops[k+1]-stops[k]);
      for (let ch=0;ch<3;ch++) ramp[3*i+ch] = rgb[k][ch]*(1-a)+rgb[k+1][ch]*a;
    }
    for (let i=0;i<d.length;i+=4) {
      const p = 3 * ((d[i]*5 + d[i+1]*9 + d[i+2]*2 + 8)>>4);
      d[i]=ramp[p]; d[i+1]=ramp[p+1]; d[i+2]=ramp[p+2];
    }
    g.putImageData(pixels,0,0);
    return c;
  }

  // Trace the four welds in atlas coordinates. The soft outside edge blends
  // the seam into the continuous film under the pockets.
  function sealMasks(atlas) {
    const mask=document.createElement('canvas');
    mask.width=atlas.width;mask.height=atlas.height;
    const t=mask.getContext('2d'), tile=mask.width/4;
    const paths=[
      'M232 86 C132 -37 20 54 20 189 Q19 285 213 404 Q228 415 247 401 C506 245 446 43 341 37 Q275 31 232 86Z',
      'M175 42 Q224 -30 263 47 L316 113 L393 137 Q471 159 394 225 L346 275 L361 355 Q370 435 294 397 L223 366 L152 400 Q70 437 85 346 L92 270 L37 213 Q-18 154 48 131 L133 108Z',
      'M165 69 Q221 -8 279 69 L409 285 Q459 394 337 394 L101 391 Q-1 391 37 291Z',
      'M130 32 H308 Q404 32 405 138 L406 288 Q402 395 304 393 H140 Q32 391 32 286 V133 Q39 32 130 32Z'
    ].map(d=>new Path2D(d));
    for(let i=0;i<8;i++){
      t.save();
      t.translate((i%4)*tile,Math.floor(i/4)*tile);
      t.scale(tile/443,tile/443);
      t.lineJoin='round';t.lineWidth=22;t.fill(paths[i%4]);t.stroke(paths[i%4]);t.restore();
    }
    const ctx=atlas.getContext('2d');
    ctx.save();ctx.globalCompositeOperation='destination-in';
    ctx.filter='blur(8px)';ctx.drawImage(mask,0,0);ctx.restore();
    return atlas;
  }

  const vertex = `#version 300 es
  precision highp float;
  layout(location=0) in vec2 xy;
  layout(location=1) in vec4 center;    // x, y, radius, seed
  layout(location=2) in vec4 contact;   // point on dome, compression, removed air
  layout(location=3) in vec4 motion;    // elastic recoil, hover, rotation, light
  layout(location=4) in vec4 tiles;     // texture atlas selection
  layout(location=5) in float aspect;
  uniform vec2 viewport;
  out vec2 local;
  out vec3 normal;
  out float height;
  flat out vec4 params;
  flat out vec4 response;
  flat out vec4 atlas;
  flat out float seed;
  void main(){
    local = xy; params=contact; response=motion; atlas=tiles; seed=center.w;
    float intact = 1.-contact.w;
    float load=contact.z;
    float r2=dot(xy,xy);
    float cap = max(.0,1.-1.38*r2*r2);
    vec2 delta=xy-contact.xy;
    float sq=dot(delta,delta);
    float push=exp(-sq*4.1);
    float ring=exp(-10.*(sq-.39)*(sq-.39));
    float bend = load * (push*.96 - .13*ring);
    float amplitude = (.51+.025*motion.y+.15*motion.x) * intact;
    float h=amplitude*(1.-bend);
    float profile = sqrt(cap);
    vec2 slope = -xy * 2.76 * r2 * h / max(.13,profile);
    slope += amplitude*profile*load*delta*(7.872*push-5.2*(sq-.39)*ring);
    normal=normalize(vec3(-slope,1.));
    height=profile*h;
    // Lateral stretch is largest between the compressed spot and the weld.
    vec2 lateral = delta * (.20*load*push+.055*load*ring) + xy*.075*motion.x;
    lateral += .035*load*contact.xy;
    vec2 pos = xy + cap*lateral - height*vec2(.038,.050);
    pos *= 1.+cap*.023*motion.y;
    vec2 uv=(center.xy+center.z*pos*vec2(1.,aspect))/viewport;
    gl_Position=vec4(uv.x*2.-1.,1.-uv.y*2.,-.3*height,1.);
  }`;
  const fragment = `#version 300 es
  precision highp float;
  in vec2 local;
  in vec3 normal;
  in float height;
  flat in vec4 params;
  flat in vec4 response;
  flat in vec4 atlas;
  flat in float seed;
  uniform sampler2D sheet;
  uniform sampler2D molded;
  out vec4 outColor;

  mat2 turn(float a){
    float c=cos(a),s=sin(a);
    return mat2(c,s,-s,c);
  }
  // The leading edge of the seal keeps a few highlights even when fully flat.
  void main(){
    float r=length(local);
    float flatness=params.w;
    float force=params.z;
    float intact=1.-flatness;
    vec2 p=local;
    float inside=1.-smoothstep(.58,.94,r);
    float irregular=sin(seed+local.x*4.8+local.y*2.)*cos(seed+local.y*5.8);
    p+=.011*vec2(irregular,sin(14.*seed+5.*local.x-3.*local.y))*(.3+.7*inside);
    vec2 n=normalize(normal).xy;
    vec2 q=turn(response.z)*p;
    q+=inside*((.038*response.x+.012*response.y)*p + force*.19*n);
    vec2 f=turn(seed*12.+.23*response.x)*p;
    f+=irregular*.043*inside;
    bool shaped=atlas.z>2.5;
    vec2 tex=clamp(q,-.989,.989);
    vec2 flatTex=clamp(f,-.989,.989);
    vec3 a=texture(sheet,(atlas.xy+.5+.5*tex)/3.).rgb;
    vec3 b=texture(sheet,(atlas.zw+.5+.5*flatTex)/3.).rgb;
    float weld=1.;
    if(shaped){
      vec2 uv=(vec2(atlas.z-3.,0.)+.5+.5*clamp(q,-.96,.96))/vec2(4.,2.);
      vec4 top=texture(molded,uv);
      a=top.rgb;
      weld=top.a;
      b=texture(molded,uv+vec2(0.,.5)).rgb;
    }
    float gleam=smoothstep(.83,1.,a.r);
    float base=dot(local,vec2(.60,.80));
    // Darken the lower contact arc and let the upper shoulder catch light.
    float occlusion=exp(-125.*(r-.91)*(r-.91))*smoothstep(-.35,1.,base);
    a = clamp((a-.72)*1.10+.72,0.,1.);
    if(!shaped)a *= 1.-.20*occlusion;
    a += (.028-.036*base)*inside*(1.-gleam);
    float light = dot(n,vec2(-.707,-.707));
    float spot = length(local-params.xy);
    float dimple=exp(-spot*spot*5.);
    float edge=exp(-50.*(spot-.47)*(spot-.47));
    float k=force*inside;
    a *= 1.-k*(.34*dimple+.19*edge-.47*light);
    a += k*pow(max(light,0.),7.)*.68;
    a += (.035*response.y+.06*response.x)*inside;
    a += .04*response.x*light;
    a += .25*(height-.48)*inside*k;
    a += edge*k*vec3(.05);
    b=mix(b,vec3(1.),.19);
    if(!shaped)b*=1.-.06*exp(-100.*(r-.88)*(r-.88));
    b+=.11*response.x*irregular;
    vec3 col=mix(a,b,flatness);
    col*=1.+response.w;
    float shadow=length(p-vec2(.058,.074));
    float alpha=1.-smoothstep(.915,1.055,r);
    alpha=max(alpha,.68*intact*(1.-smoothstep(.93,1.07,shadow)));
    if(shaped){
      alpha=weld*(1.-smoothstep(.905,1.006,max(abs(q.x),abs(q.y))))*(1.-smoothstep(1.02,1.26,r));
    }else if(atlas.w>2.5){
      float lum=dot(col,vec3(.35,.55,.10));
      col=mix(vec3(.98,.45,.016),vec3(1.,.88,.12),smoothstep(.32,.78,lum));
      col=mix(col,vec3(1.,1.,.92),smoothstep(.80,.99,lum));
    }
    col*=1.-.12*smoothstep(.90,1.,r)*(1.-smoothstep(.86,1.03,shadow))*intact;
    outColor=vec4(col*alpha,alpha);
  }`;
  function makeGL(gl) {
    const program=gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
      const shader=gl.createShader(type);
      gl.shaderSource(shader,source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const viewport=gl.getUniformLocation(program,'viewport');
    const verts=[], elements=[], divisions=22;
    for (let y=0;y<=divisions;y++) {
      for (let x=0;x<=divisions;x++) {
        verts.push((x/divisions-.5)*2.32,(y/divisions-.5)*2.32);
        const i=y*(divisions+1)+x;
        if (x<divisions && y<divisions) elements.push(i,i+1,i+divisions+1,i+1,i+divisions+2,i+divisions+1);
      }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(elements),gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    for (let i=1;i<=4;i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i,4,gl.FLOAT,false,68,(i-1)*16);
      gl.vertexAttribDivisor(i,1);
    }
    gl.enableVertexAttribArray(5);
    gl.vertexAttribPointer(5,1,gl.FLOAT,false,68,64);
    gl.vertexAttribDivisor(5,1);
    for(let i=0;i<2;i++){
      gl.activeTexture(gl.TEXTURE0+i);
      gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    }
    gl.uniform1i(gl.getUniformLocation(program,'molded'),1);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.SCISSOR_TEST);
    let data=new Float32Array(0);
    return {
      texture(img,shapes) {
        for(let i=0;i<2;i++){
          gl.activeTexture(gl.TEXTURE0+i);
          gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i?shapes:img);
          gl.generateMipmap(gl.TEXTURE_2D);
        }
      },
      draw(bubbles,w,h,rect) {
        gl.viewport(0,0,gl.canvas.width,gl.canvas.height);
        gl.uniform2f(viewport,w,h);
        const sx=gl.canvas.width/w,sy=gl.canvas.height/h;
        const x0=Math.floor(rect.x*sx),y0=Math.floor(rect.y*sy);
        gl.scissor(x0,gl.canvas.height-Math.ceil(rect.b*sy),Math.ceil(rect.a*sx)-x0,Math.ceil(rect.b*sy)-y0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        if (data.length<bubbles.length*17) data=new Float32Array(bubbles.length*17);
        let i=0;
        for (const b of bubbles) {
          data[i++]=b.x; data[i++]=b.y; data[i++]=b.r; data[i++]=b.seed;
          data[i++]=b.px; data[i++]=b.py; data[i++]=b.force; data[i++]=b.flat;
          data[i++]=b.kick; data[i++]=b.hover; data[i++]=b.rot; data[i++]=b.shade;
          data[i++]=b.cell%3; data[i++]=Math.floor(b.cell/3);
          data[i++]=b.mold?2+b.mold:b.fold; data[i++]=b.lit?3:2;
          data[i++]=b.aspect;
        }
        gl.bufferData(gl.ARRAY_BUFFER,data,gl.STREAM_DRAW);
        gl.drawElementsInstanced(gl.TRIANGLES,elements.length,gl.UNSIGNED_SHORT,0,bubbles.length);
      }
    };
  }

  // Canvas path for machines with GPU acceleration disabled.
  function makeCPU(canvas) {
    const g=canvas.getContext('2d');
    let sprites=[];
    return {
      texture(image,shapes) {
        const n=image.width/3;
        sprites=Array.from({length:9},(_,i)=>{
          const tile=document.createElement('canvas');
          tile.width=tile.height=320;
          const t=tile.getContext('2d');
          t.drawImage(image,n*(i%3)+1,n*Math.floor(i/3)+1,n-2,n-2,0,0,320,320);
          const mask=t.createRadialGradient(160,160,144,160,160,160);
          mask.addColorStop(0,'white');mask.addColorStop(1,'transparent');
          t.globalCompositeOperation='destination-in'; t.fillStyle=mask; t.fillRect(0,0,320,320);
          return tile;
        });
        for(let i=0;i<8;i++){
          const c=document.createElement('canvas'),n=shapes.width/4;c.width=c.height=320;
          const t=c.getContext('2d');
          t.drawImage(shapes,i%4*n+5,Math.floor(i/4)*n+5,n-10,n-10,0,0,320,320);
          t.globalCompositeOperation='destination-in';
          for(let j=0;j<2;j++){
            const mask=t.createLinearGradient(0,0,320*(1-j),320*j);
            for(const [pos,v] of [[0,'transparent'],[.06,'white'],[.94,'white'],[1,'transparent']])mask.addColorStop(pos,v);
            t.fillStyle=mask;t.fillRect(0,0,320,320);
          }
          sprites.push(c);
        }
        for(let i=0;i<6;i++){
          const tile=document.createElement('canvas');tile.width=tile.height=320;
          const t=tile.getContext('2d');t.drawImage(sprites[i],0,0);
          t.globalCompositeOperation='color';t.fillStyle='#ffc900';t.fillRect(0,0,320,320);
          t.globalCompositeOperation='destination-in';t.drawImage(sprites[i],0,0);
          sprites.push(tile);
        }
      },
      draw(bubbles,w,h,rect) {
        g.save();
        g.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
        g.beginPath();g.rect(rect.x,rect.y,rect.a-rect.x,rect.b-rect.y);g.clip();
        g.clearRect(0,0,w,h);
        for (const b of bubbles) {
          g.save();
          const scale=b.r*(1+.045*b.kick+.022*b.hover);
          g.translate(b.x,b.y);g.scale(scale,scale*b.aspect);
          if (b.flat<1) {
            g.save();
            g.rotate(b.rot);
            g.scale(1+.046*b.force,1-.094*b.force);
            g.globalAlpha=1-b.flat;
            g.drawImage(sprites[b.mold?8+b.mold:b.cell+(b.lit?17:0)],-1,-1,2,2);
            g.restore();
          }
          if (b.force>.005 && b.flat<1) {
            const dimple=g.createRadialGradient(b.px,b.py,.01,b.px,b.py,.72);
            dimple.addColorStop(0,'#08203a99');dimple.addColorStop(.48,'#092b5455');
            dimple.addColorStop(.77,'#fff8');dimple.addColorStop(1,'#fff0');
            g.fillStyle=dimple;g.globalAlpha=b.force*(1-b.flat);g.fillRect(-1,-1,2,2);
          }
          if(b.flat>0){
            g.rotate(b.mold?b.rot:12*b.seed);g.globalAlpha=b.flat*.88;
            g.drawImage(sprites[b.mold?12+b.mold:6+b.fold],-1,-1,2,2);
          }
          g.restore();
        }
        g.restore();
      }
    };
  }

  return function create(canvas,film,art,onRestore) {
    const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,preserveDrawingBuffer:true,depth:false,stencil:false});
    let surface=gl? makeGL(gl) : makeCPU(canvas);
    let current=-1, backing, pockets, shaped, w, h, resolution, all=[];
    let gap=-1, atlas, variant, alternate;
    // Slot one reuses the exact lighting and surface detail of slot zero.
    // Mixing two versions of the same film preserves the white reflections.
    function selectAtlas(amount){
      if(gap===amount)return;
      gap=amount;
      atlas=pockets;
      if(amount){
        const n=pockets.width/3;
        if(!variant){
          variant=document.createElement('canvas');
          variant.width=pockets.width;variant.height=pockets.height;
          variant.getContext('2d').drawImage(pockets,0,0);
          const tile=document.createElement('canvas');
          tile.width=tile.height=n;
          tile.getContext('2d').drawImage(art.pockets,0,0);
          alternate=tint(tile,[1,0,1,4][current]);
        }
        const g=variant.getContext('2d');
        g.drawImage(pockets,0,0,n,n,n,0,n,n);
        g.globalAlpha=amount;
        g.drawImage(alternate,n,0);
        g.globalAlpha=1;
        atlas=variant;
      }
      surface.texture(atlas,shaped);
    }
    canvas.dataset.renderer=gl?'webgl2':'canvas';
    if(gl) {
      canvas.addEventListener('webglcontextlost',ev=>ev.preventDefault());
      canvas.addEventListener('webglcontextrestored',()=>{
        surface=makeGL(gl);surface.texture(atlas,shaped);onRestore();
      });
    }
    function set(bubbles,width,height,dpr,color){
      w=width; h=height; resolution=dpr; all=bubbles;
      const W=Math.round(w*resolution),H=Math.round(h*resolution);
      if(W!==canvas.width || H!==canvas.height){
        film.width=canvas.width=W;film.height=canvas.height=H;
      }
      if(current!==color){
        current=color;
        pockets=tint(art.pockets,color);
        backing=tint(art.film,color);
        shaped=sealMasks(tint(art.shapes,color));
        variant=alternate=null;gap=-1;
      }
      selectAtlas(all.find(b=>b.tint)?.tint||0);
      const ctx=film.getContext('2d');
      ctx.save();ctx.imageSmoothingQuality='high';
      const portrait=H>W;
      if(portrait){ctx.translate(W,0);ctx.rotate(Math.PI/2)}
      ctx.drawImage(backing,21,21,1495,983,0,0,portrait?H:W,portrait?W:H);
      ctx.restore();
      const light=ctx.createLinearGradient(0,0,W,H);
      light.addColorStop(0,'#fff4');light.addColorStop(.32,'#fff0');light.addColorStop(1,'#08113112');
      ctx.fillStyle=light;ctx.fillRect(0,0,W,H);
      const rim=ctx.createLinearGradient(0,0,0,H);
      rim.addColorStop(0,'#fff7');rim.addColorStop(.008,'#fff0');rim.addColorStop(.99,'#08223200');rim.addColorStop(1,'#08223227');
      ctx.fillStyle=rim;ctx.fillRect(0,0,W,H);
      draw();
    }
    function draw(dirty) {
      if(gl && gl.isContextLost())return;
      let x=0, y=0, a=w, b=h, subset=all;
      if(dirty) {
        if(!dirty.length)return;
        x=w;y=h;a=b=0;
        for(const u of dirty) {
          const r=u.r*1.22+2;
          x=Math.min(x,u.x-r); y=Math.min(y,u.y-r);
          a=Math.max(a,u.x+r); b=Math.max(b,u.y+r);
        }
        x=Math.max(0,Math.floor(x)); y=Math.max(0,Math.floor(y));
        a=Math.min(w,Math.ceil(a)); b=Math.min(h,Math.ceil(b));
        subset=all.filter(c=>c.x+c.r*1.25>=x && c.x-c.r*1.25<=a && c.y+c.r*1.25>=y && c.y-c.r*1.25<=b);
      }
      surface.draw(subset,w,h,{x,y,a,b});
    }
    return {set,draw};
  };
})();
