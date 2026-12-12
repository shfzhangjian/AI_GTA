struct View {
    eye: vec4f,              // position (m), simulation seconds
    forward: vec4f,          // forward axis, tan(vertical FOV/2)
    right: vec4f,            // right axis, aspect
    up: vec4f,               // up axis, wave scale
    sun: vec4f,              // direction to sun, exposure
    screen: vec4f,           // resolution, nominal depth, last surface time
    optics: vec4f,           // lens depth, dive time, quality, submersion
}
@group(0) @binding(0) var<uniform> u: View;
const zNear = 0.105;
const zFar = 2200.0;
fn project(p: vec3f) -> vec4f {
    let delta = p - u.eye.xyz;
    let z = dot(delta, u.forward.xyz);
    return vec4f(dot(delta,u.right.xyz)/(u.forward.w*u.right.w), dot(delta,u.up.xyz)/u.forward.w,
                 (z-zNear)*zFar/(zFar-zNear), z);
}
fn viewRay(px: vec2f) -> vec3f {
    let q = (px/u.screen.xy - 0.5)*vec2f(2., -2.)*u.forward.w;
    return normalize(u.forward.xyz + u.right.xyz*(q.x*u.right.w) + u.up.xyz*q.y);
}
fn wetSun() -> vec3f {
    let h = u.sun.xz / 1.333;
    return vec3f(h.x, sqrt(1.-dot(h,h)), h.y);
}
