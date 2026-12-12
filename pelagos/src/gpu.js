export async function source(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(url+' '+response.status);
  return response.text();
}

export function layout(device,...groups) {
  return device.createPipelineLayout({bindGroupLayouts:groups});
}

export function bindings(device,layout,...resources) {
  return device.createBindGroup({layout,entries:resources.map((resource,binding)=>({
    binding,resource:resource instanceof GPUBuffer ? {buffer:resource} : resource
  }))});
}

export function buffer(device,data,usage) {
  const gpu = device.createBuffer({size:data.byteLength,usage:usage|GPUBufferUsage.COPY_DST});
  device.queue.writeBuffer(gpu,0,data);
  return gpu;
}

export async function shader(device,name,...parts) {
  const code = parts.join('\n')+'\n'+await source('shaders/'+name+'.wgsl');
  const module = device.createShaderModule({label:name,code});
  const messages=(await module.getCompilationInfo()).messages.filter(m=>m.type==='error');
  if(messages.length) throw Error(name+'\n'+messages.map(m=>m.lineNum+' '+m.message).join('\n'));
  return module;
}

export const depthState = {format:'depth32float',depthWriteEnabled:true,depthCompare:'less'};
export const clear = {loadOp:'clear',storeOp:'store',clearValue:[0,0,0,0]};
export function target(view,depth) {
  return {colorAttachments:[{view,...clear}],depthStencilAttachment:depth && {
    view:depth,depthClearValue:1,depthLoadOp:'clear',depthStoreOp:'store'
  }};
}

// Triangle strips sharing vertices with degenerate triangles between rows.
export function grid(device,cols,rows) {
  const a = new Uint32Array(((cols+1)*2+2)*rows);
  let cursor=0;
  for(let y=0; y<rows; ++y) {
    const start = y*(cols+1);
    a[cursor++]=start;
    for(let x=0; x<=cols; ++x) {
      a[cursor++]=start+x;
      a[cursor++]=start+x+cols+1;
    }
    a[cursor++]=start+2*cols+1;
  }
  const index=buffer(device,a,GPUBufferUsage.INDEX);
  return (pass,instances=1)=>{
    pass.setIndexBuffer(index,'uint32');
    pass.drawIndexed(a.length,instances);
  };
}
export const strip = {topology:'triangle-strip',stripIndexFormat:'uint32'};
