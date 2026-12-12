// Static, distant landscape rendered in cylindrical coordinates. Each strip
// is slightly closer than the last, so the nearest terrain hides the rest.
fn random(p:vec2f) -> f32 {
    var q=fract(p.xyx*vec3f(.1021,.1023,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
}
fn mountainNoise(p:vec2f)->f32 {
    let i=floor(p); let f=fract(p); let t=f*f*(3.-2.*f);
    return mix(mix(random(i),random(i+vec2f(1,0)),t.x),
        mix(random(i+vec2f(0,1)),random(i+1.),t.x),t.y);
}
fn hill(p:vec2f,center:vec2f,r:vec2f)->f32 {
    let d=length((p-center)/r);
    return 1.-smoothstep(.035,1.,d);
}
struct Point {
    @builtin(position) clip: vec4f,
    @location(0) world:vec3f,
    @location(1) ridge:f32
}
@vertex fn geography(@builtin(vertex_index) id:u32) -> Point {
    let uv=vec2f(f32(id%6145u)/6144.,f32(id/6400u));
    let theta=(uv.x-.5)*6.2831853;
    let distanceM=610.+(1.-f32(id/6145u)/720.)*3040.;
    let p=vec2f(sin(theta),-cos(theta))*distanceM;
    // Low, forested headlands, a taller ridge and scattered sea stacks.
    var mask=max(1.14*hill(p,vec2f(-1730,-1850),vec2f(1550,750)),
                 .79*hill(p,vec2f(2350,-1430),vec2f(1190,870)));
    mask=max(mask, .77*hill(p,vec2f(-1310,-780),vec2f(838,590)));
    mask=max(mask, .46*hill(p,vec2f(-722,-746),vec2f(357,409)));
    mask=max(mask, .56*hill(p,vec2f(1140,-722),vec2f(489,317)));
    mask=max(mask, .72*hill(p,vec2f(-877,-2650),vec2f(750,480)));
    mask=max(mask, .52*hill(p,vec2f(1890,-2530),vec2f(540,370)));
    mask=max(mask, .86*hill(p,vec2f(1720,1480),vec2f(910,1164)));
    mask=max(mask, 1.11*hill(p,vec2f(-320,2270),vec2f(1455,924)));
    mask=max(mask, .59*hill(p,vec2f(-1611,312),vec2f(504,1238)));
    let q=p*.0031;
    let broad=mountainNoise(q)+.5*mountainNoise(q*1.95+12.);
    let ridge=abs(mountainNoise(q*2.78+.64*broad)-.5);
    let relief=mountainNoise(q*5.82)*.46+mountainNoise(q*13.4)*.31+
        mountainNoise(q*27.1)*.15+mountainNoise(q*57.3)*.08;
    let z=mask*(192.+136.*broad-117.*ridge+87.*relief)-71.+37.*(relief-.5);
    let height=z/distanceM;
    return Point(vec4f(uv.x*2.-1.,height/.16-1.,.5,1.),vec3f(p.x,z,p.y),ridge);
}
@fragment fn forest(v:Point)->@location(0) vec4f {
    let p=v.world;
    let l=length(p);
    let n=normalize(cross(dpdx(p),dpdy(p)));
    let sun=vec3f(.335,.134,-.932);
    let haze=pow(max(0.,dot(normalize(p),sun)),5.);
    let light=clamp(dot(n*sign(n.y),sun),0.,1.);
    let noise=mountainNoise((p.xz+p.y*.33)*.033)*.5+mountainNoise(p.xz*.191)*.5;
    let cliff=smoothstep(.27,.74,1.-abs(n.y)+.39*(noise-.5));
    let foliage=mix(vec3f(.008,.025,.018),vec3f(.047,.073,.049),noise);
    let rock=vec3f(.082,.088,.074)*(.26+1.7*noise);
    let base=mix(foliage,rock,cliff)*(.4+1.87*light);
    let mist=vec3f(.183,.276,.326) + vec3f(.61,.42,.21)*haze;
    let density=.00000119*max(0.,l-656.)*(1.+.64*exp(-max(p.y,0.)*.021));
    let alpha=1.-exp(-density*l*.176);
    return vec4f(mix(base,mist,alpha),1.);
}
