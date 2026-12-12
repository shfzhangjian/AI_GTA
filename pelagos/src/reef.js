import {shader, bindings, depthState} from './gpu.js';

// The three surface scans (colour and OpenGL normals) are by Rob Tuytel,
// Poly Haven, CC0. https://polyhaven.com/a/aerial_beach_01
// https://polyhaven.com/a/rock_3  https://polyhaven.com/a/coral_mud_01
const scans = ['aerial_beach_01', 'rock_3', 'coral_mud_01'];
const { sin, cos, sqrt, floor, abs, min, max, PI } = Math;
const tau = 2 * PI;
const saturate = a => max(0, min(1, a));
const scale = (a, r) => [a[0]*r, a[1]*r, a[2]*r];
const add = (a, b, r = 1) => [a[0]+r*b[0], a[1]+r*b[1], a[2]+r*b[2]];
const cross = (a,b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
const unit = a => scale(a, 1 / (Math.hypot(...a) || 1));
const up = [0,1,0];
const stride = 10;

// Static geometry shares a single vertex/index buffer. Material number in
// position.w, with the fractional part carrying blade flexibility.
function buildBank() {
  let state = 62891;
  function rand() {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  }
  const jitter = () => rand()*2-1;
  const field = Float32Array.from({length: 32768}, jitter);
  const tap = (x,y,z) => field[(x&31) | ((y&31)<<5) | ((z&31)<<10)];
  const ease = x => x*x*(3-2*x);
  function noise(x,y,z) {
    let i = floor(x), j = floor(y), k = floor(z);
    x = ease(x-i); y = ease(y-j); z = ease(z-k);
    const a = tap(i,j,k)*(1-x) + tap(i+1,j,k)*x;
    const b = tap(i,j+1,k)*(1-x) + tap(i+1,j+1,k)*x;
    const c = tap(i,j,k+1)*(1-x) + tap(i+1,j,k+1)*x;
    const d = tap(i,j+1,k+1)*(1-x) + tap(i+1,j+1,k+1)*x;
    return ((1-y)*a+y*b)*(1-z) + ((1-y)*c+y*d)*z;
  }
  const channel = z => 1.35*sin(.31*z) + .6*cos(.55*z);
  function bed(x,z) {
    const side = saturate((abs(x-channel(z))-1)*.13);
    return -9.5 + 1.06*ease(side) + .52*noise(.19*x,0,.19*z)
      + .18*noise(.57*x,0,.57*z) + .05*noise(1.18*x,0,1.18*z)
      + .13*sin(.64*z + .3*x + sin(.33*x));
  }

  let nv = 0, ni = 0;
  let verts = new Float32Array(1620000 * stride), indices = new Uint32Array(6700000);
  function vertex(p,kind,n,c,light=1) {
    if ((nv+1)*stride > verts.length) {
      const old = verts; verts = new Float32Array(verts.length*2); verts.set(old);
    }
    const i = nv*stride;
    verts[i]=p[0]; verts[i+1]=p[1]; verts[i+2]=p[2]; verts[i+3]=kind;
    verts[i+4]=n[0]; verts[i+5]=n[1]; verts[i+6]=n[2];
    verts[i+7]=c[0]*light; verts[i+8]=c[1]*light; verts[i+9]=c[2]*light;
    return nv++;
  }
  function quad(a,b,c,d) {
    if (ni+6 > indices.length) {
      const old = indices; indices = new Uint32Array(indices.length*2); indices.set(old);
    }
    indices[ni++]=a; indices[ni++]=b; indices[ni++]=c;
    indices[ni++]=c; indices[ni++]=d; indices[ni++]=a;
  }
  const extent = t => t*.155 + Math.sign(t)*max(0, abs(t)-105)**2*.085;
  const half = 132, row = half*2+1;
  for(let j=-half; j<=half; j++) for(let i=-half; i<=half; i++){
    const x = extent(i), z = extent(j)-3, e = .03;
    const n = unit([bed(x-e,z)-bed(x+e,z), 2*e, bed(x,z-e)-bed(x,z+e)]);
    const v = vertex([x,bed(x,z),z],0,n,[1,1,1],.98 + .07*noise(x*.85,2,z*.85));
    if(i>-half && j>-half) quad(v-row-1,v-1,v,v-row);
  }

  // A branching colony grows towards open water. Non-coplanar tips on
  // staghorns and a restricted growth plane on gorgonians.
  function colony(p,h,fan,tint) {
    let azimuth = jitter()*.75 + (rand()<.5?0:PI);
    const axis = [cos(azimuth),0,sin(azimuth)];
    function shoot(base,dir,length,radius,depth,last) {
      const side = unit(cross(dir,abs(dir[2])>.8?[1,0,0]:[0,0,1]));
      const other = cross(dir,side);
      const tip = add(base,dir,length);
      const v = nv, sides = depth<2 ? 3 : 5;
      const light = .48 + .48*(1-depth/last);
      for(let j=0; j<sides; j++) {
        const a = j*tau/sides;
        const n = add(scale(side,cos(a)),other,sin(a));
        vertex(add(add(base,dir,-.52*radius),n,radius),2,n,tint,light);
        vertex(add(tip,n,radius*(depth ? .84 : .46)),2,n,tint,light+(depth ? .08 : .49));
        const a0 = v+2*j, a1 = v+2*((j+1)%sides);
        quad(a0,a1,a1+1,a0+1);
      }
      if(depth===0) return;
      if(fan) {
        const tilt = Math.atan2(dir[0]*axis[0] + dir[2]*axis[2],dir[1]);
        for(const s of [-1,1]) {
          const angle = .87*tilt + s*(.17+.46*rand());
          const aim = unit(add(add(scale(axis,sin(angle)), up, cos(angle)), [0,0,1],.21*jitter()));
          shoot(tip,aim,length*(.75+.28*rand()),radius*.77,depth-1,last);
        }
      } else {
        const branches = rand()<.36 ? 3 : 2, phase=rand()*tau;
        for(let k=0; k<branches; k++) {
          const a = phase + tau*k/branches + .44*jitter();
          const split = add(scale(side,cos(a)),other,sin(a));
          const aim = unit(add(add(dir,split,.36+.66*rand()),up,.1+.35*rand()));
          shoot(tip,aim,length*(.61+.38*rand()),radius*.68,depth-1,last);
        }
      }
    }
    if (fan) {
      for (const s of [-1,0,1]) shoot(p,unit(add(up,axis,s*1.12)),.19*h,.027*h,6,6);
    } else {
      for(let i=0;i<7;i++){
        const a = tau*i/7, r = .38+rand()*1.18;
        shoot(p, unit([r*cos(a),1,r*sin(a)]), h*(.25+.17*rand()),h*.036,3,3);
      }
    }
  }
  // Thin, layered plate corals with scalloped, light growing margins.
  function plate(p,r,tint) {
    const phase = rand()*tau, tilt = jitter()*.21, count = 44;
    const offset = rand()*6, start = nv;
    for(const t of [.01,.32,.7,.91,1,.99,.43,.04]) {
      const underside = nv >= start+count*5;
      for(let j=0;j<count;j++) {
        const a = tau*j/count;
        const s = t*r*(1+.11*sin(4*a+phase)+.055*sin(7*a-offset)+.03*jitter());
        const x = cos(a)*s, z = .83*sin(a)*s;
        let y = s*(.12+tilt*cos(a)+.13*sin(3*a+phase)+.035*sin(8*a))+.016*r*jitter();
        if(underside) y -= .032*r + (1-t)*.105*r;
        const n = unit([-.2*cos(a)-tilt,underside?-1:1,-.2*sin(a)]);
        const light = underside ? .42 : (t===1?1.72:.48+.49*t);
        const v = vertex([p[0]+x,p[1]+y,p[2]+z],2,n,tint,light);
        const w = v+(j===count-1?1-count:1);
        if (v>=start+count) quad(v-count,w-count,w,v);
      }
    }
  }

  const palette = [[.82,.19,.065],[.58,.145,.29],[.82,.49,.24],[.55,.39,.2],
                   [.61,.39,.5],[.24,.42,.26],[.84,.62,.42],[.71,.25,.1]];
  const reefs = [];
  // Lumpy, undercut masses. Plants originate on actual displaced vertices.
  function stone(x,z,r,h,rz,lift,detail,plants) {
    const y = bed(x,z)+lift, phase=rand()*tau, slices=detail*2, count=nv;
    const seeds = [];
    const hue=rand(), light=.68+rand()*.56;
    const color = [light*(.88+hue*.33),light*(1.23-.24*hue),light*(1.03-.27*hue)];
    const skew = .31*jitter(), lean=.29*jitter();
    for(let j=0; j<=detail; j++) {
      const b = PI*(j/detail-.5), ht = sin(b);
      const ring = Math.pow(max(0,cos(b)),.62);
      for(let i=0; i<slices; i++) {
        const a = tau*i/slices, dx=cos(a)*ring, dz=sin(a)*ring;
        const X = 1.63*dx+x, Y=2.35*ht+phase, Z=1.63*dz+z;
        const broad = noise(X,Y,Z);
        const fine = .102*noise(X*2.46,Y*2.46,Z*2.46) + .047*noise(X*6,Y*6,Z*6);
        const strata = sin(13*ht+1.6*dx+phase);
        const L = 1+.36*broad+fine*1.23+.085*strata;
        const p = [x+r*(dx*L+ht*skew), y+h*(ht*(1+.19*broad)+fine-.026*strata), z+rz*(dz*L+ht*lean)];
        const v = vertex(p,1,[0,0,0],color,.89+ht*.16+.17*broad+fine);
        if (plants && ht>.05 && p[1]>bed(p[0],p[2])+.08 && p[1]<-2.35) seeds.push(p);
        const w = v + (i+1===slices ? 1-slices : 1);
        if (j) quad(v-slices,v,w,w-slices);
      }
    }
    // Central differences across the longitude wrap and the bands.
    for (let j=0; j<=detail; j++) for(let i=0;i<slices;i++) {
      const v = count + j*slices+i;
      const l = stride*(v+(i===0?slices-1:-1)), right = stride*(v+(i+1===slices?1-slices:1));
      const below = stride*(v-slices), above = stride*(v+slices);
      const diff = (a,b) => [verts[a]-verts[b],verts[a+1]-verts[b+1],verts[a+2]-verts[b+2]];
      const n = j===0?[0,-1,0] : j===detail?up : unit(cross(diff(above,below),diff(right,l)));
      verts.set(n,v*stride+4);
    }
    if(detail>=10 && r>.88 && x*x+z*z<300) reefs.push({count,end:nv,r,near:x*x+z*z<120});
    if(!seeds.length) return;
    const family = floor(rand()*palette.length);
    for(let i=0;i<plants;i++){
      const p=seeds[floor(rand()*seeds.length)];
      const tint=palette[rand()<.6?family:floor(rand()*palette.length)];
      const size=min(.88,.25+.41*r)*(.48+.76*rand());
      const q=rand();
      if (q<.55) {
        for(let k=0;k<4;k++) plate(add(p,[jitter()*.14, k*.111-.11, jitter()*.14],size),size*(.4+.44*rand()),tint);
      } else if(q<.73) {
        colony(add(p,up,-.072),size*1.14,true,rand()<.65?palette[0]:palette[1]);
      } else {
        colony(add(p,up,-.046),size*.81,false,tint);
      }
    }
  }
  const meadows=[];
  const banks = [
    [-5.9,-5.9,2.06,2.23], [5.95,-7.8,2.31,1.95], [3.85,-4.3,.87,.76],
    [-4.65,-10.2,1.08,.73],[-8.9,-12,2.7,2.2],[7.35,-13.7,2.4,3.03],
    [2.7,-15.9,1.26,.88],[-4.5,-18,2.29,2.52],[-12,-5,3.7,3.31],
    [11.7,-3.6,2.98,2.42],[-5.65,.96,1.68,1.47],[5.73,.37,1.61,1.3],
    [7.26,6.5,2.88,2.6], [-5.4,7.62,1.87,1.98],[1.34,10.68,1.94,1.55],
    [1.47,-27,3.1,1.53],[-11,-21,3.45,3.1],[12,-20.3,4.5,3.2],
  ];
  for(let i=0;i<24;i++) {
    const a=tau*i/24, r=28+rand()*15;
    banks.push([r*cos(a),r*sin(a),1.4+rand()*4,1.05+rand()*2.36]);
  }
  for(const [x,z,r,h] of banks) {
    const close = Math.hypot(x,z)<18;
    stone(x,z,r,h,r*1.01,.39*h,close?22:10,close?Math.ceil(r*4):0);
    for(let i=0;i<13;i++){
      const a=rand()*tau, s=r*(.16+.43*rand()), d=r*(.62+.72*rand());
      const X=x+cos(a)*d, Z=z+sin(a)*d;
      if(abs(X)<3.35&&Z>-5.1&&Z<5.1) continue;
      stone(X,Z,s,s*(.48+rand()*.71),s*(.57+rand()*.62),.09*s,close?10:6,close&&s>.58&&rand()<.53?1:0);
      if(close) meadows.push([X+cos(a)*s,Z+sin(a)*s,s*.66+.3]);
    }
    if(close) for(let j=0;j<55;j++) {
      const a=rand()*tau, d=r*(.94+1.17*rand());
      const s=.019+rand()**3*.31;
      stone(x+cos(a)*d,z+sin(a)*d,s,s*.53,s*.79,0,4,0);
    }
  }
  for(let j=0;j<310;j++) {
    const x=jitter()*9, z=jitter()*10-5;
    const s=.019+rand()**4*.089;
    stone(x,z,s,s*.36,s*.74,0,3,0);
    if(j%11===0) meadows.push([x,z,.27+rand()*.36]);
  }

  // Small continuous patches of eelgrass with a common direction of flow.
  for(const [X,Z,radius] of meadows) {
    const green = .14+rand()*.2, hue = [.43*green,green,.26*green];
    const h=.17+.51*rand();
    for(let j=0;j<18;j++) {
      const a=rand()*tau, d=rand();
      const x=X+d*radius*cos(a), z=Z+d*radius*sin(a);
      const y=bed(x,z)-.043, height=h*(1-.62*d);
      for(let k=0;k<10;k++) {
        const theta=rand()*tau, w=.009+rand()*.019;
        const bend=.15+1.04*rand(), len=height*(.51+.77*rand());
        const bladeAngle=theta+.8*jitter(), light=.67+rand()*.75;
        for(let i=0;i<=4;i++) {
          const t=i*.25, lean=.055+t*t*len*bend;
          const cx=x+lean*cos(theta)+len*.43*t*t;
          const cy=y+len*t*(1-.38*t*bend), cz=z+lean*sin(theta);
          const phi=bladeAngle+.78*t, width=w*(1-.94*t**4);
          const n=unit([-sin(phi),.17+.34*t,cos(phi)]);
          for(const sign of [-1,1]){
            vertex([cx+width*cos(phi)*sign,cy,cz+width*sin(phi)*sign],
              3+len*t*t*.59,n,hue,light*(.23+.78*t));
          }
          if(i) quad(nv-4,nv-3,nv-1,nv-2);
        }
      }
    }
  }
  // The face of a bommie is overgrown with clusters of corallites. Place
  // those patches after the hosts so the underlying rock seeds stay stable.
  function crust(p, radius, tint, soft) {
    const start = nv, row = 14, h = radius*(.44+.37*rand());
    const skew = jitter()*.43;
    for(let j=0;j<=7;j++){
      const latitude = (j/7-.5)*PI;
      for(let i=0;i<row;i++){
        const a = tau*i/row, r = cos(latitude);
        const n = [cos(a)*r,sin(latitude),sin(a)*r];
        const s = 1+jitter()*(soft ? .08 : .21);
        const point = add(p,[(n[0]+n[1]*skew)*radius,n[1]*h,n[2]*radius*.84],s);
        const v = vertex(point,soft?4:1,unit([n[0]+jitter()*.19,n[1]*1.33,n[2]+jitter()*.19]),
                         tint,(.76+.42*n[1])*s);
        if(v>=start+row){
          const w = i===row-1?v+1-row:v+1;
          quad(v-row,w-row,w,v);
        }
      }
    }
  }
  for (const {count,end,r,near} of reefs) {
    for(let j=0;j<(near?29:8)*r*r;j++) {
      const idx = stride*(count+floor(rand()*(end-count)));
      const p = [verts[idx],verts[idx+1],verts[idx+2]];
      const n = [verts[idx+4],verts[idx+5],verts[idx+6]];
      if(n[1]<-.33 || p[1]<bed(p[0],p[2])+.15 || p[1]>-2.9) continue;
      const face = -n[0]*p[0]-n[2]*p[2];
      if(face<.6 && rand()<.72) continue;
      const tint = palette[floor(rand()*palette.length)];
      const bright = scale(tint,.59+.44*rand());
      const q = rand(), s = (.15+rand()**2*.44)*min(1.,.4+r*.35);
      if(q<.045 && face>.8){
        colony(add(p,n,-.05),s*2.37,true,rand()<.6?palette[0]:palette[1]);
      } else if (q<.14 && n[1]>.0){
        colony(add(p,n,-.05),s*1.46,false,tint);
      } else if(q<.26 && n[1]<.51){
        for(let k=0;k<3;k++) plate(add(p,[jitter()*.24,k*.13,jitter()*.24],s),s*(.75+.65*rand()),bright);
      } else {
        const soft = q<.52;
        const hue = soft ? bright : [1.,.96,.9];
        crust(p,s,hue,soft);
        for(let k=0;k<4;k++) {
          const a = rand()*tau;
          const offset = [.9*cos(a),.33*jitter(),.76*sin(a)];
          crust(add(p,offset,s),s*(.31+.46*rand()),hue,soft);
        }
      }
    }
  }
  return {vertices: verts.subarray(0,nv*stride), indices: indices.subarray(0,ni)};
}

async function loadScans(device) {
  const names = scans.flatMap(name => ['diff','nor_gl'].map(map=>'assets/reef_'+name+'_'+map+'.jpg'));
  const images = await Promise.all(names.map(async path => {
    const response = await fetch(path);
    if (!response.ok) throw Error('Cannot load ' + path);
    return createImageBitmap(await response.blob(), {colorSpaceConversion:'none'});
  }));
  const tex = device.createTexture({
    label:'Reef | surface scans', format:'rgba8unorm', size:[1024,1024,6], mipLevelCount:11,
    usage:GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST | GPUTextureUsage.RENDER_ATTACHMENT
  });
  const canvas = new OffscreenCanvas(1024,1024);
  const ctx = canvas.getContext('2d', {alpha:false});
  for (const [layer,image] of images.entries()) {
    ctx.drawImage(image,0,0);
    image.close();
    for(let mip=0,n=1024; n>=1; mip++,n/=2) {
      if(mip) ctx.drawImage(canvas,0,0,n*2,n*2,0,0,n,n);
      device.queue.copyExternalImageToTexture({source:canvas},{texture:tex,origin:[0,0,layer],mipLevel:mip},[n,n]);
    }
  }
  return tex.createView({dimension:'2d-array'});
}

export async function createReef(device, globals) {
  const surfaces = loadScans(device);
  const sun = globals.sun;
  const sx = sun[0]/1.333, sz = sun[2]/1.333, sy = sqrt(1-sx*sx-sz*sz);
  const module = await shader(device,'reef',globals.code,'const reefShear = vec2f(' + sx/sy + ',' + sz/sy + ');');
  const input = [{
    arrayStride:stride*4, attributes:[
      {shaderLocation:0, format:'float32x4', offset:0},
      {shaderLocation:1, format:'float32x3', offset:16},
      {shaderLocation:2, format:'float32x3', offset:28},
    ]
  }];
  const layout = device.createBindGroupLayout({
    label:'Reef | textures', entries:[
      {binding:0, visibility:GPUShaderStage.FRAGMENT, texture:{viewDimension:'2d-array'}},
      {binding:1, visibility:GPUShaderStage.FRAGMENT, sampler:{}},
      {binding:2, visibility:GPUShaderStage.FRAGMENT, texture:{sampleType:'depth'}},
      {binding:3, visibility:GPUShaderStage.FRAGMENT, sampler:{type:'comparison'}},
      {binding:4, visibility:GPUShaderStage.FRAGMENT, texture:{sampleType:'depth'}},
    ]
  });
  const baked = device.createRenderPipelineAsync({
    label:'Reef | static depth', layout:'auto',
    vertex:{module,entryPoint:'reefDepth',buffers:input}, depthStencil:depthState,
  });
  const shaded = device.createRenderPipelineAsync({
    label:'Reef | sea floor', layout:device.createPipelineLayout({bindGroupLayouts:[globals.layout,layout]}),
    vertex:{module,entryPoint:'reefVertex',buffers:input}, depthStencil:depthState,
    fragment:{module,entryPoint:'reefLight',targets:[{format:'rgba16float'}]},
  });
  function upload(data, usage) {
    const buffer = device.createBuffer({size:data.byteLength, usage, mappedAtCreation:true});
    new data.constructor(buffer.getMappedRange()).set(data);
    buffer.unmap();
    return buffer;
  }
  const bank = buildBank();
  const vb = upload(bank.vertices, GPUBufferUsage.VERTEX);
  const ib = upload(bank.indices, GPUBufferUsage.INDEX);
  const count = bank.indices.length;
  function draw(pass, view=0) {
    pass.setVertexBuffer(0,vb);
    pass.setIndexBuffer(ib,'uint32');
    pass.drawIndexed(count,1,0,0,view);
  }
  // Two orthographic maps, one projected along the refracted sunlight
  // and one vertical for horizon occlusion. Both are baked just once.
  const [depthPipeline,litPipeline,scans] = await Promise.all([baked,shaded,surfaces]);
  const encoder = device.createCommandEncoder();
  const maps = [4096,2048].map((size,i)=>{
    const view = device.createTexture({
      size:[size,size],format:'depth32float',usage:GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING
    }).createView();
    const pass = encoder.beginRenderPass({
      colorAttachments:[], depthStencilAttachment:{view,depthClearValue:1,depthLoadOp:'clear',depthStoreOp:'store'}
    });
    pass.setPipeline(depthPipeline);
    draw(pass,i);
    pass.end();
    return view;
  });
  device.queue.submit([encoder.finish()]);
  const filter = device.createSampler({
    magFilter:'linear',minFilter:'linear',mipmapFilter:'linear',
    addressModeU:'repeat',addressModeV:'repeat',maxAnisotropy:4
  });
  const pcf = device.createSampler({compare:'less-equal',magFilter:'linear',minFilter:'linear'});
  const textures = bindings(device,layout,scans,filter,maps[0],pcf,maps[1]);
  return pass => {
    pass.setPipeline(litPipeline);
    pass.setBindGroup(0,globals.group);
    pass.setBindGroup(1,textures);
    draw(pass);
  };
}
