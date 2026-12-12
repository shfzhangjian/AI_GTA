import {bindings,layout,shader,buffer,grid,strip,depthState,target} from './gpu.js';

// Two bands of a directional wind-wave spectrum. The large band carries the
// camera. Short waves steepen specular reflections without shaking the viewer.
function spectrum() {
  const n=256, tau=2*Math.PI;
  const data = new Float32Array(2*n*n*4);
  const long = [];
  let seed=19763;
  const random = ()=> ((seed = Math.imul(1664525,seed)+1013904223>>>0)+.5)/4294967296;
  for (const [index,length,rms,peak,cutoff,chop] of [
    [0,66,.232,.40,6.4,1.23], [1,5.7,.0095,7.4,78,1.04]
  ]) {
    const base=4*n*n*index;
    let power=0;
    for (let iz=0; iz<n; ++iz) for(let ix=0; ix<n; ++ix) {
      const x=ix>=n/2 ? ix-n : ix, z=iz>=n/2 ? iz-n : iz;
      const r=Math.hypot(x,z);
      if (!r || r>=n/2) continue;
      const k=tau*r/length;
      const forward=(.54*x+.842*z)/r;
      const spread=(.05+.95*forward**2)*(forward<0?.115:1);
      const density=Math.exp(-(peak*peak)/(k*k) - k*k/(cutoff*cutoff))*spread/(k**4);
      const amp=Math.sqrt(-Math.log(random())*density);
      const phase=tau*random();
      const i=base+(iz*n+ix)*4;
      data[i]=amp*Math.cos(phase);
      data[i+1]=amp*Math.sin(phase);
      data[i+2]=Math.sqrt(9.81*k + 7.4e-5*k*k*k);
      data[i+3]=chop/r;
      power+=amp*amp*.5;
      if(!index && k<2.95) long.push({x:x*tau/length,z:z*tau/length,a:amp,phase,w:data[i+2],sx:chop*x/r,sz:chop*z/r});
    }
    const scale=rms/Math.sqrt(power);
    for(let i=base;i<base+n*n*4;i+=4) {
      data[i]*=scale*.5; data[i+1]*=scale*.5;
    }
    if(!index) for(const m of long) m.a*=scale;
  }
  long.sort((a,b)=>b.a-a.a);
  long.length=750;
  function sample(x,z,t,swell) {
    let h=0,dx=0,dz=0;
    for(const m of long) {
      const p=m.x*x+m.z*z+m.phase-m.w*t;
      const d=m.a*Math.sin(p);
      h+=m.a*Math.cos(p); dx+=m.sx*d; dz+=m.sz*d;
    }
    return [h*swell,dx*swell,dz*swell];
  }
  function floatAt(x,z,t,swell) {
    const [,dx,dz]=sample(x,z,t,swell);
    return sample(x+dx,z+dz,t,swell)[0];
  }
  return {data,floatAt};
}

export async function makeWaves(device,globals) {
  const {data,floatAt}=spectrum();
  const initial=buffer(device,data,GPUBufferUsage.STORAGE);
  const tmp=device.createBuffer({size:data.byteLength,usage:GPUBufferUsage.STORAGE});
  const field=()=>device.createTexture({
    size:[256,256,2],format:'rgba16float',usage:GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.STORAGE_BINDING
  }).createView({dimension:'2d-array'});
  const displacement=field(), slopes=field();
  const [fft,deriv,surface]=await Promise.all([
    shader(device,'fft',globals.code),shader(device,'normals'),shader(device,'surface',globals.code,globals.waves)
  ]);
  const compute=GPUShaderStage.COMPUTE;
  const io=device.createBindGroupLayout({entries:[
    {binding:0,visibility:compute,buffer:{type:'read-only-storage'}},
    {binding:1,visibility:compute,buffer:{type:'storage'}},
    {binding:2,visibility:compute,storageTexture:{format:'rgba16float',viewDimension:'2d-array'}}
  ]});
  const fftLayout=layout(device,globals.layout,io);
  const fftBind=bindings(device,io,initial,tmp,displacement);
  const makeFFT=entryPoint=>device.createComputePipelineAsync({layout:fftLayout,compute:{module:fft,entryPoint}});
  const [x,y,g] = await Promise.all([makeFFT('evolve'),makeFFT('vertical'),
    device.createComputePipelineAsync({layout:'auto',compute:{module:deriv,entryPoint:'gradients'}})]);
  const gBind=bindings(device,g.getBindGroupLayout(0),displacement,slopes);
  const repeat=device.createSampler({addressModeU:'repeat',addressModeV:'repeat',magFilter:'linear',minFilter:'linear',mipmapFilter:'linear'});
  const visibility=GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT;
  const fieldLayout=device.createBindGroupLayout({entries:[
    {binding:0,visibility,sampler:{}},
    ...[1,2].map(binding=>({binding,visibility,texture:{viewDimension:'2d-array'}}))
  ]});
  const fieldGroup=bindings(device,fieldLayout,repeat,displacement,slopes);
  let pLayout=layout(device,globals.layout,fieldLayout);
  const blend={operation:'add',srcFactor:'one',dstFactor:'one'};
  const [water,focus]=await Promise.all(['surface','caustic'].map((key,i)=>device.createRenderPipelineAsync({
    label:key,layout:pLayout,primitive:strip,vertex:{module:surface,entryPoint:key+'VS'},
    fragment:{module:surface,entryPoint:key+'FS',targets:[i ? {format:'r16float',blend:{color:blend,alpha:blend}}:{format:'rgba16float'}]},
    depthStencil:i?undefined:depthState
  })));
  const oceanGrid=grid(device,1024,640), lightGrid=grid(device,512,512);
  const caustics=device.createTexture({size:[1024,1024],format:'r16float',usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.RENDER_ATTACHMENT}).createView();
  function render(encoder,view,z) {
    const pass=encoder.beginComputePass();
    pass.setPipeline(x);
    pass.setBindGroup(0,globals.group);pass.setBindGroup(1,fftBind);
    pass.dispatchWorkgroups(256,2);
    pass.setPipeline(y);pass.dispatchWorkgroups(256,2);
    pass.setPipeline(g);pass.setBindGroup(0,gBind);pass.dispatchWorkgroups(32,32,2);
    pass.end();
    const draw=(attachments,pipeline,mesh)=>{
      const pass=encoder.beginRenderPass(attachments);
      pass.setPipeline(pipeline);
      pass.setBindGroup(0,globals.group);pass.setBindGroup(1,fieldGroup);
      mesh(pass);pass.end();
    };
    draw(target(caustics),focus,lightGrid);
    draw(target(view,z),water,oceanGrid);
  }
  return {floatAt,render,fieldLayout,fieldGroup,caustics};
}
