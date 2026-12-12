@group(0) @binding(0) var displacement: texture_2d_array<f32>;
@group(0) @binding(1) var slopes: texture_storage_2d_array<rgba16float,write>;

fn displacementAt(p:vec2i, cascade:i32)->vec3f {
    return textureLoad(displacement,(p+256)%256,cascade,0).xyz;
}
@compute @workgroup_size(8,8)
fn gradients(@builtin(global_invocation_id) id:vec3u) {
    let p = vec2i(id.xy);
    let c = i32(id.z);
    let s = 128.0/select(66.0,5.7,c==1);
    let tx = vec3f(1.,0.,0.)+s*(displacementAt(p+vec2i(1,0),c)-displacementAt(p-vec2i(1,0),c));
    let tz = vec3f(0.,0.,1.)+s*(displacementAt(p+vec2i(0,1),c)-displacementAt(p-vec2i(0,1),c));
    let n = cross(tz,tx);
    textureStore(slopes,p,c,vec4f(n.xz/max(.26,n.y),n.y,tx.y*tx.y+tz.y*tz.y));
}
