@group(1) @binding(0) var sea: texture_2d<f32>;
@group(1) @binding(1) var zBed: texture_depth_2d;
fn rnd(x:u32) -> f32 {
    let y = ((x>>16u)^x)*0x45d9f3bu;
    let z = ((y>>16u)^y)*0x45d9f3bu;
    return f32((z>>16u)^z)*2.3283064e-10;
}
struct Mote {
    @builtin(position) clip:vec4f,
    @location(0) uv:vec2f,
    @location(1) info:vec3f
}
@vertex fn vert(@builtin(vertex_index) id:u32,@builtin(instance_index) instance:u32)->Mote {
    let uv=vec2f(f32((id<<1u)&2u),f32(id&2u))*2.-1.;
    let s=instance*11u;
    let t=u.eye.w;
    let d=t-u.optics.y;
    let bubble=instance>=12600u;
    let v=rnd(s+1u);
    let h=rnd(s+2u);
    let l=rnd(s+3u);
    let j=rnd(s+4u);
    var p = vec3f((v-.5)*27.,-fract(h-t*.004)*9.,(l-.6)*27.);
    p += .17*vec3f(sin(t*.55+p.z),cos(t*.65+p.x),sin(t*.81+p.y));
    if(bubble) {
        p=vec3f((v-.5)*3.6, -.03-2.1*h+(d-h)*(.59+.38*j), -l*2.5+.35);
        p+=vec3f(u.eye.x,0.,u.eye.z)+.038*vec3f(cos(t*8.+j*35.),sin(t*7.),sin(t*5.+j));
    }
    let dist=distance(p,u.eye.xyz);
    let dof = 1.-smoothstep(.05,1.1,dist);
    let size = (1.+dof*2.1)*select(.0014+.006*j*j,.0015+.013*j*j,bubble);
    let alpha = smoothstep(.18,.77,dist)*(1.-smoothstep(5.,13.,dist))*(1.-smoothstep(-.62,.0,p.y));
    let fade = select((.025+.19*pow(rnd(s+7u),4.))*(1.-.83*dof),.46*smoothstep(0.,.23,d)*(1.-smoothstep(1.,3.,d)),bubble);
    var pos=project(p);
    pos.x+=uv.x*size/(u.right.w*u.forward.w);
    pos.y+=uv.y*size/u.forward.w;
    if(alpha*fade<.001) {pos=vec4f(0.,0.,-1.,1.);}
    return Mote(pos,uv,vec3f(dist,alpha*fade,select(0.,1.,bubble)));
}
@fragment fn frag(v:Mote)->@location(0) vec4f {
    let coord=vec2i(v.clip.xy);
    let surface=textureLoad(sea,coord,0).w;
    let radius=length(v.uv);
    if(radius>1. || (surface>0. && surface<v.info.x) || v.clip.z>textureLoad(zBed,coord,0)){discard;}
    var alpha=(1.-smoothstep(.0,.98,radius))*v.info.y;
    if(v.info.z>.5) {
        let ring=smoothstep(.71,.87,radius)*(1.-smoothstep(.87,1.,radius))*(.54+.43*v.uv.y);
        let glint=1.-smoothstep(.04,.39,distance(v.uv,vec2f(.21,.57)));
        alpha=v.info.y*(ring*.52+glint);
    }
    return vec4f(vec3f(.69,.92,1.)*alpha,0.);
}
