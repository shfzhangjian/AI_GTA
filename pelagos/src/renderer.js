import {source,bindings,layout,shader,target,grid,strip} from './gpu.js';
import {makeSky} from './sky.js';
import {makeWaves} from './waves.js';
import {createReef} from './reef.js';
import {createFish} from './fish.js';

async function makeIslands(device) {
  const module=await shader(device,'islands');
  const view=device.createTexture({size:[6144,360],format:'rgba16float',
    usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING}).createView();
  const pipeline=await device.createRenderPipelineAsync({
    layout:'auto',vertex:{module,entryPoint:'geography'},primitive:strip,
    fragment:{module,entryPoint:'forest',targets:[{format:'rgba16float'}]}
  });
  const enc=device.createCommandEncoder();
  const pass=enc.beginRenderPass(target(view));
  pass.setPipeline(pipeline);
  grid(device,6144,720)(pass);
  pass.end();
  device.queue.submit([enc.finish()]);
  return view;
}

export async function createRenderer(canvas,onError) {
  if(!navigator.gpu) throw Error('当前浏览器没有提供 WebGPU，请在 Chrome 或 Edge 中开启图形加速，或观看实录。');
  const adapter = await navigator.gpu.requestAdapter({powerPreference:'high-performance'});
  if(!adapter) throw Error('找不到 WebGPU 适配器，请在 Chrome 或 Edge 中开启硬件加速。');
  const device=await adapter.requestDevice();
  device.addEventListener('uncapturederror', e=>onError(e.error));
  device.lost.then(info=>onError(new Error('显卡连接中断，请刷新页面。 '+info.message)));
  const ctx=canvas.getContext('webgpu');
  const format=navigator.gpu.getPreferredCanvasFormat();
  ctx.configure({device,format,alphaMode:'opaque'});
  const uniform=device.createBuffer({size:7*16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});
  const all=GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT|GPUShaderStage.COMPUTE;
  const shared=device.createBindGroupLayout({entries:[{binding:0,visibility:all,buffer:{}}]});
  const az=.346,alt=.1342;
  const sun=[Math.sin(az)*Math.cos(alt),Math.sin(alt),-Math.cos(az)*Math.cos(alt)];
  const [code,waveCode]=await Promise.all([source('shaders/common.wgsl'),source('shaders/waves.wgsl')]);
  const globals={layout:shared,group:bindings(device,shared,uniform),code,waves:waveCode,sun};
  const [sky,waves,reef,fish,light,post,motes,islands] = await Promise.all([
    makeSky(device), makeWaves(device,globals),createReef(device,globals),createFish(device,globals),
    shader(device,'light',code,waveCode), shader(device,'post',code),shader(device,'motes',code),makeIslands(device)
  ]);
  function groupLayout(...types) {
    return device.createBindGroupLayout({entries:types.map((type,binding)=>({
      binding,visibility:GPUShaderStage.FRAGMENT,...(type==='sampler'?{sampler:{}}:{texture:{sampleType:type}})
    }))});
  }
  const lightGroup=groupLayout('float','sampler','float','float','depth','float','float');
  const bloomGroup=groupLayout('sampler','float'), finalGroup=groupLayout('sampler','float','float','float','float','float');
  const moteGroup=groupLayout('float','depth');
  const add={srcFactor:'one',dstFactor:'one',operation:'add'};
  const build=(module,entryPoint,layouts,color,vertex='tri')=>device.createRenderPipelineAsync({
    label:entryPoint,layout:layout(device,shared,...layouts),vertex:{module,entryPoint:vertex},
    fragment:{module,entryPoint,targets:[color||{format:'rgba16float'}]}
  });
  const [compose,blur,finish,particles]=await Promise.all([
    build(light,'lightFS',[waves.fieldLayout,lightGroup]), build(post,'blur',[bloomGroup]),
    build(post,'finish',[finalGroup],{format}),
    build(motes,'frag',[moteGroup],{format:'rgba16float',blend:{color:add,alpha:add}},'vert')
  ]);
  const smooth=device.createSampler({magFilter:'linear',minFilter:'linear'});
  let textures=[],buffers;
  function resize(width,height) {
    canvas.width=width;canvas.height=height;
    for(const t of textures) t.destroy();
    textures=[];
    const view=(scale=1,format='rgba16float')=>{
      const tex=device.createTexture({size:[Math.ceil(width/scale),Math.ceil(height/scale)],format,
        usage:GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.RENDER_ATTACHMENT});
      textures.push(tex);
      return tex.createView();
    };
    const sea=view(), ground=view(), hdr=view();
    const zSea=view(1,'depth32float'), zGround=view(1,'depth32float');
    const levels=[2,4,8,16].map(s=>view(s));
    buffers={sea,zSea,ground,zGround,hdr,levels,
      input:bindings(device,lightGroup,sky.view,sky.filter,sea,ground,zGround,waves.caustics,islands),
      plankton:bindings(device,moteGroup,sea,zGround),
      bloom:levels.map((_,i)=>bindings(device,bloomGroup,smooth,i?levels[i-1]:hdr)),
      output:bindings(device,finalGroup,smooth,hdr,...levels)};
  }
  function draw(camera) {
    const {width,height}=canvas;
    const {eye,front,up,right,t,amp,exposure,depth,emerged,dived,wet,fov}=camera;
    device.queue.writeBuffer(uniform,0,new Float32Array([
      ...eye,t,...front,Math.tan(fov/2),...right,width/height,...up,amp,...sun,exposure,
      width,height,depth,emerged,depth,dived,1,wet?1:0
    ]));
    const b=buffers;
    const enc=device.createCommandEncoder();
    waves.render(enc,b.sea,b.zSea);
    const world=enc.beginRenderPass(target(b.ground,b.zGround));
    reef(world);fish(world);world.end();
    const composite=enc.beginRenderPass(target(b.hdr));
    composite.setPipeline(compose);
    composite.setBindGroup(0,globals.group);composite.setBindGroup(1,waves.fieldGroup);composite.setBindGroup(2,b.input);
    composite.draw(3);
    if(eye[1]<.33){
      composite.setPipeline(particles);
      composite.setBindGroup(0,globals.group);
      composite.setBindGroup(1,b.plankton);
      composite.draw(3,12800);
    }
    composite.end();
    function fullscreen(view,pipeline,group) {
      const p=enc.beginRenderPass(target(view));
      p.setPipeline(pipeline);p.setBindGroup(0,globals.group);p.setBindGroup(1,group);p.draw(3);p.end();
    }
    b.levels.forEach((v,i)=>fullscreen(v,blur,b.bloom[i]));
    fullscreen(ctx.getCurrentTexture().createView(),finish,b.output);
    device.queue.submit([enc.finish()]);
  }
  return {resize,draw,floatAt:waves.floatAt};
}
