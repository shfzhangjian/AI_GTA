// 2D inverse transform, one workgroup per line, two complex transforms in parallel.
// xy = height+i*0, zw = displacement.x+i*displacement.z in the spatial domain.
@group(1) @binding(0) var<storage,read> spectrum: array<vec4f>;
@group(1) @binding(1) var<storage,read_write> temp: array<vec4f>;
@group(1) @binding(2) var outputField: texture_storage_2d_array<rgba16float,write>;
var<workgroup> line: array<vec4f,256>;
fn product(z: vec2f,w: vec2f) -> vec2f {
    return z*w.x + vec2f(-z.y,z.x)*w.y;
}
fn inverse(i: u32, start: vec4f) -> vec4f {
    line[reverseBits(i)>>24u] = start;
    workgroupBarrier();
    for(var span=1u; span<256u; span*=2u) {
        if(i<128u) {
            let k = i % span;
            let a = 2u*(i-k)+k;
            let b = a+span;
            let ang = 3.14159265*f32(k)/f32(span);
            let tw = vec2f(cos(ang),sin(ang));
            let v = line[a];
            let p = line[b];
            let r = vec4f(product(p.xy,tw),product(p.zw,tw));
            line[a] = v+r;
            line[b] = v-r;
        }
        workgroupBarrier();
    }
    return line[i];
}
@compute @workgroup_size(256)
fn evolve(@builtin(workgroup_id) gid: vec3u,@builtin(local_invocation_index) x: u32) {
    let offset = gid.y*65536u;
    let y = gid.x;
    let idx = offset + y*256u + x;
    let neg = offset + ((256u-y)%256u)*256u + (256u-x)%256u;
    let mode = spectrum[idx];
    let phi = mode.z * u.eye.w;
    let rot = vec2f(cos(phi), -sin(phi));
    let h = product(mode.xy,rot) + product(spectrum[neg].xy,rot)*vec2f(1.,-1.);
    let k = vec2f((vec2i(i32(x),i32(y))+128)%256-128);
    let lateral = product(h,vec2f(-k.y,k.x))*mode.w;
    temp[idx] = inverse(x,vec4f(h,lateral));
}
@compute @workgroup_size(256)
fn vertical(@builtin(workgroup_id) gid: vec3u,@builtin(local_invocation_index) y: u32) {
    let x = gid.x;
    let p = inverse(y,temp[gid.y*65536u + y*256u+x]);
    textureStore(outputField,vec2u(x,y),gid.y,vec4f(p.z,p.x,p.w,0.));
}
