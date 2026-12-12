import {readSky} from './rgbe.mjs';
import {bindings, target} from './gpu.js';

// Convert the RGBE capture and build a linear HDR mip chain once. The finite
// solar disc is handled separately to keep its reflection stable at distance.
export async function makeSky(device) {
  const response=await fetch('assets/wasteland_clouds_puresky_4k.hdr');
  if(!response.ok) throw Error('无法读取天空贴图');
  const {width,height,data}=readSky(new Uint8Array(await response.arrayBuffer()));
  const levels=10;
  const src=device.createTexture({format:'rgba8unorm',size:[width,height],
    usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});
  device.queue.writeTexture({texture:src},data,{bytesPerRow:4*width},[width,height]);
  const texture=device.createTexture({format:'rgba16float',size:[width,height],mipLevelCount:levels,
    usage:GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.RENDER_ATTACHMENT});
  const filter=device.createSampler({minFilter:'linear',magFilter:'linear',mipmapFilter:'linear',addressModeU:'repeat'});
  const module=device.createShaderModule({code:`
    override decode: bool;
    @group(0) @binding(0) var inputTex:texture_2d<f32>;
    @group(0) @binding(1) var smp:sampler;
    struct Vertex { @builtin(position) pos:vec4f, @location(0) uv:vec2f };
    @vertex fn vs(@builtin(vertex_index) i:u32)->Vertex {
      let uv=vec2f(f32((i<<1u)&2u),f32(i&2u));
      return Vertex(vec4f(uv*vec2f(2.,-2.)+vec2f(-1.,1.),0.,1.),uv);
    }
    @fragment fn fs(v:Vertex)->@location(0) vec4f {
      let value = textureSampleLevel(inputTex,smp,v.uv,0.);
      if (decode) {
        let rgbe=round(value*255.);
        let sky=rgbe.rgb*exp2(rgbe.a-136.);
        return vec4f(sky*min(1.,30./max(.0001,sky.r)),1.);
      }
      return value;
    }`});
  const pipelines=await Promise.all([1,0].map(decode=>device.createRenderPipelineAsync({
    layout:'auto',vertex:{module,entryPoint:'vs'},
    fragment:{module,entryPoint:'fs',targets:[{format:'rgba16float'}],constants:{decode}}})));
  const encoder=device.createCommandEncoder();
  let prev=src.createView();
  for(let i=0;i<levels;++i){
    const pipeline=pipelines[i===0?0:1];
    const dest=texture.createView({baseMipLevel:i,mipLevelCount:1});
    const pass=encoder.beginRenderPass(target(dest));
    pass.setPipeline(pipeline);pass.setBindGroup(0,bindings(device,pipeline.getBindGroupLayout(0),prev,filter));
    pass.draw(3);pass.end();
    prev=dest;
  }
  device.queue.submit([encoder.finish()]);
  src.destroy();
  return {view:texture.createView(),filter};
}
