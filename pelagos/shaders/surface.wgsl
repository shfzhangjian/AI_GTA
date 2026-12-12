struct WaterVertex {
    @builtin(position) clip: vec4f,
    @location(0) base: vec2f,
    @location(1) world: vec3f
}
@vertex fn surfaceVS(@builtin(vertex_index) id:u32) -> WaterVertex {
    // Project concentric rings with density proportional to angular size.
    let theta = 6.2831853*(f32((id%1025u)%1024u)/1024.);
    let radius = .46*(exp(8.4*f32(id/1025u)/640.)-1.);
    let q = u.eye.xz + radius*vec2f(cos(theta),sin(theta));
    let d = offsetAt(q);
    let world = vec3f(q.x,0.,q.y)+d*vec3f(1.,1.,1.)*
        (1.-smoothstep(160.,640.,radius));
    return WaterVertex(project(world),q,world);
}
@fragment fn surfaceFS(v:WaterVertex) -> @location(0) vec4f {
    let q = v.base;
    let dist = distance(v.world,u.eye.xyz);
    let large = textureSampleLevel(gradient,seaSampler,q/66.+halfTexel,0,0.);
    let small = textureSampleLevel(gradient,seaSampler,q/5.7+halfTexel,1,0.);
    let fine = textureSampleLevel(gradient,seaSampler,vec2f(q.x-q.y,q.y+q.x)*.53+vec2f(.107,-.154)*u.eye.w,1,0.);
    let cap = textureSampleLevel(gradient,seaSampler,q.yx*1.94+vec2f(-.26,.096)*u.eye.w,1,0.);
    let ripple = (1.-smoothstep(7.,90.,dist))*small.xy
        + (1.-smoothstep(2.,27.,dist))*.44*vec2f(fine.x+fine.y,fine.y-fine.x)
        + (1.-smoothstep(.5,9.,dist))*.34*cap.yx;
    let slope = (large.xy + ripple*.88)*u.up.w;
    // Negative Jacobian flags overturning crests. Retain it for foam shading.
    let crush = (1.-large.z + .62*(1.-small.z) + .18*(1.-fine.z))*u.up.w;
    return vec4f(slope,crush,dist);
}

struct Focus {
    @builtin(position) clip:vec4f,
    @location(0) source:vec2f
}
// Rasterize the refracted light field into a periodic atlas. Triangles can
// fold and overlap; each ray bundle adds its share of irradiance.
@vertex fn causticVS(@builtin(vertex_index) id:u32) -> Focus {
    let uv = vec2f(f32(id%513u),f32(id/513u))/512.*1.36-.18;
    let a = textureSampleLevel(gradient,seaSampler,uv+halfTexel,1,0.);
    let b = textureSampleLevel(gradient,seaSampler,uv*3.+halfTexel,1,0.);
    let c = textureSampleLevel(gradient,seaSampler,uv+halfTexel,0,0.);
    let s = (a.xy*.82+b.xy*.24+c.xy*.36)*u.up.w;
    let n = normalize(vec3f(s.x,1.,s.y));
    let sun = normalize(vec3f(u.sun.x,1.3,u.sun.z));
    let refr = refract(-sun,n,1./1.333);
    let ref0 = refract(-sun,vec3f(0.,1.,0.),1./1.333);
    let q = uv + (refr.xz/abs(refr.y)-ref0.xz/abs(ref0.y))*.255;
    return Focus(vec4f(q*vec2f(2.,-2.)+vec2f(-1.,1.),.5,1.),uv);
}
@fragment fn causticFS(v:Focus) -> @location(0) f32 {
    let dx=dpdx(v.source)*1024.;
    let dy=dpdy(v.source)*1024.;
    return min(abs(dx.x*dy.y-dx.y*dy.x),6.);
}
