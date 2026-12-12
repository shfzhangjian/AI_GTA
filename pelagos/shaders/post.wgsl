@group(1) @binding(0) var s: sampler;
@group(1) @binding(1) var main: texture_2d<f32>;
@group(1) @binding(2) var soft2: texture_2d<f32>;
@group(1) @binding(3) var soft4: texture_2d<f32>;
@group(1) @binding(4) var soft8: texture_2d<f32>;
@group(1) @binding(5) var soft16: texture_2d<f32>;
struct Out { @builtin(position) pos:vec4f, @location(0) uv:vec2f }
@vertex fn tri(@builtin(vertex_index) i:u32)->Out {
    let uv=vec2f(f32((i<<1u)&2u),f32(i&2u));
    return Out(vec4f(uv*vec2f(2.,-2.)+vec2f(-1.,1.),0.,1.),uv);
}
@fragment fn blur(v:Out)->@location(0) vec4f {
    let d=vec2f(1.)/vec2f(textureDimensions(main));
    let k=vec2f(d.x,-d.y);
    var total=textureSampleLevel(main,s,v.uv,0.).rgb*4.;
    total+=textureSampleLevel(main,s,v.uv+d,0.).rgb+textureSampleLevel(main,s,v.uv-d,0.).rgb;
    total+=textureSampleLevel(main,s,v.uv+k,0.).rgb+textureSampleLevel(main,s,v.uv-k,0.).rgb;
    return vec4f(total*.125,1.);
}
fn grain(xy:vec2f) ->f32 {
    return fract(52.982*fract(dot(xy,vec2f(.06711056,.00583715))));
}
fn film(x:vec3f)->vec3f {
    // A soft shoulder keeps highlight color in the sun path.
    let c=max(x-.002,vec3f(0.));
    return saturate(c*(2.20*c+.091)/(c*(2.17*c+.84)+.17));
}
fn drop(uv:vec2f,scale:f32,time:f32)->vec3f {
    var grid=uv*scale;
    grid.y-=time*(.19+.83*grain(vec2f(floor(grid.x),17.)));
    let i=floor(grid);
    let rand=grain(i);
    let off=(fract(vec2f(17.36,23.77)*rand)-.5)*.57;
    let p=(fract(grid)-.5-off)*vec2f(1.15,.83);
    let radius=.026+.16*pow(fract(rand*11.),3.);
    let w=smoothstep(.55,.91,rand)*(1.-smoothstep(radius*.67,radius,length(p)));
    return vec3f(p/radius*w,w);
}
@fragment fn finish(v:Out) -> @location(0) vec4f {
    let a=u.eye.w-u.screen.w;
    var uv=v.uv;
    var lens=0.;
    if(a<4. && a>0. && u.optics.w<.5) {
        let p=uv*vec2f(u.right.w,1.);
        let drops=drop(p,7.,a)+drop(p,17.3,a)*.57;
        let fade=(1.-smoothstep(.0,3.95,a));
        uv+=drops.xy*.032*fade;
        lens=drops.z*fade;
    }
    let raw=textureSampleLevel(main,s,uv,0.);
    let soft=textureSampleLevel(soft2,s,uv,0.).rgb;
    let wide=textureSampleLevel(soft4,s,uv,0.).rgb;
    let glow=textureSampleLevel(soft8,s,uv,0.).rgb;
    let diffuse=textureSampleLevel(soft16,s,uv,0.).rgb;
    let contrast = abs(raw.g-soft.g);
    let antialias = .29*smoothstep(.035,.38,contrast);
    var col=mix(mix(raw.rgb,soft,antialias),wide,lens*.49)+.018*lens;
    col+=max(soft*.06+wide*.048+glow*.054+diffuse*.069-vec3f(.061),vec3f(0.));
    col+=diffuse*.029;
    let ndc=(uv-.5)*vec2f(1.65,1.37);
    let vignette=1.-.33*dot(ndc,ndc);
    let ev=u.sun.w*mix(1.,1.18,raw.a);
    let linear=film(col*ev*vignette);
    let sat=mix(vec3f(dot(linear,vec3f(.2126,.7152,.0722))),linear,1.065);
    let output=pow(max(sat,vec3f(0.)),vec3f(1./2.2));
    return vec4f(output + (grain(v.pos.xy)-.5)*(.006+.004*raw.a),1.);
}
