@group(1) @binding(0) var seaSampler: sampler;
@group(1) @binding(1) var field: texture_2d_array<f32>;
@group(1) @binding(2) var gradient: texture_2d_array<f32>;
const halfTexel = 0.5/256.;
fn offsetAt(q:vec2f) -> vec3f {
    let large = textureSampleLevel(field,seaSampler,q/66.0+halfTexel,0,0.).xyz;
    let small = textureSampleLevel(field,seaSampler,q/5.7+halfTexel,1,0.).xyz;
    return u.up.w * (large + small*.94);
}
fn heightAt(xz:vec2f) -> f32 {
    var d = offsetAt(xz);
    d = offsetAt(xz-d.xz);
    return offsetAt(xz-d.xz).y;
}
