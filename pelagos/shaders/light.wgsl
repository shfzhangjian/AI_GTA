@group(2) @binding(0) var skyMap: texture_2d<f32>;
@group(2) @binding(1) var skySampler: sampler;
@group(2) @binding(2) var sea: texture_2d<f32>;
@group(2) @binding(3) var bed: texture_2d<f32>;
@group(2) @binding(4) var zBed: texture_depth_2d;
@group(2) @binding(5) var caustic: texture_2d<f32>;

@group(2) @binding(6) var islands: texture_2d<f32>;
const gold = vec3f(1.,.758,.43);
fn sq(v:f32)->f32 { return v*v; }
fn hash(p:vec2f) -> f32 {
    var q = fract(vec3f(p.xyx)*vec3f(.1031,.103,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
}
fn noise(p:vec2f)->f32 {
    let i = floor(p);
    let f = fract(p);
    let t = f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2f(1.,0.)),t.x),mix(hash(i+vec2f(0.,1.)),hash(i+1.),t.x),t.y);
}

fn atmosphere(r:vec3f,lod:f32)->vec3f {
    let azimuth = atan2(r.x,-r.z) - atan2(u.sun.x,-u.sun.z);
    let uv = vec2f(.59985+azimuth*.15915494,acos(clamp(r.y,0.,1.))*.63661977);
    let hdr=textureSampleLevel(skyMap,skySampler,uv,lod).rgb;
    let cloud=hdr*vec3f(.289,.276,.278);
    let azure=mix(vec3f(1.),vec3f(.59,.82,1.03),smoothstep(.045,.57,r.y));
    return cloud*azure*mix(vec3f(1.06,.925,.705),vec3f(1.),smoothstep(.0,.265,r.y));
}

fn land(r:vec3f, sky:vec3f, reflection:bool)->vec3f {
    if(r.y>.31){return sky;}
    let x=atan2(r.x,-r.z)*.15915494+.5;
    let y=1.-r.y/(length(r.xz)*.32);
    let coast=textureSampleLevel(islands,skySampler,vec2f(x,y),0.);
    return sky*(1.-coast.a)+coast.rgb;
}
fn skyView(r:vec3f,lod:f32,disc:bool) ->vec3f {
    let sky=land(r,atmosphere(r,lod),!disc);
    let a=length(r-u.sun.xyz);
    let aureole = .006/(.0012+a*a);
    let discLight=select(0.,95.*(1.-smoothstep(.005,.0078,a)),disc);
    return sky+gold*(aureole+discLight);
}

fn focus(p:vec2f)->f32 {
    let q=p/9.8;
    let a = textureSampleLevel(caustic,seaSampler,q,0.).r;
    let b = textureSampleLevel(caustic,seaSampler,q+vec2f(.0013,.0011),0.).r;
    let c = textureSampleLevel(caustic,seaSampler,q+vec2f(-.0012,.001),0.).r;
    let g = textureSampleLevel(caustic,seaSampler,vec2f(-q.y,q.x)*.727,0.).r;
    return .235*(a+b+c)+.295*g;
}
fn lightAt(p:vec3f)->vec3f {
    let L=wetSun();
    let q=p.xz-p.y*(L.xz/L.y);
    let f=focus(q);
    let streak=textureSampleLevel(gradient,seaSampler,q/66.,0,0.).z;
    let intensity=.46 + .58*min(4.4,f)*smoothstep(.32,1.34,streak)*1.68;
    return vec3f(1.05,1.,.94)*intensity;
}

fn extinction(t:f32)->vec3f {
    return exp(-vec3f(.205,.078,.055)*t);
}
fn scattering(v:vec3f, depth:f32)->vec3f {
    let directional=pow(saturate(dot(v,wetSun())),5.);
    let zenith=smoothstep(-.86,.85,v.y);
    return (mix(vec3f(.002,.035,.07),vec3f(.006,.191,.325),zenith)
        + vec3f(.036,.235,.219)*directional)*exp(-.066*depth);
}
// Integrate the changing light field through suspended particles in world
// space. Back-project each sample to the point where sunlight enters the sea.
fn shafts(r:vec3f,dist:f32,jitter:f32)->vec3f {
    let L=wetSun();
    let ray=r.xz-r.y*L.xz/L.y;
    let q=u.eye.xz-u.eye.y*L.xz/L.y;
    let end=min(dist,31.);
    let size=end/32.;
    var optical=0.;
    let facing=saturate(dot(r,L));
    for(var i=0;i<32;i++) {
        let t=(f32(i)+jitter)*size;
        let p=q+ray*t;
        let a=textureSampleLevel(gradient,seaSampler,p/66.+halfTexel,0,0.).z;
        let b=textureSampleLevel(gradient,seaSampler,p/26.+halfTexel,0,0.).z;
        let attenuation=exp(-t*.103+min(0.,u.eye.y+r.y*t)*.086);
        optical+=pow(saturate((1.18-a)*1.87+(1.0-b)*.64),3.)*attenuation;
    }
    return vec3f(.24,.85,1.)*optical*size*(.012+.056*pow(facing,3.));
}
fn linearDepth(z:f32) -> f32 {
    return (zNear*zFar)/(zFar-z*(zFar-zNear));
}
fn fresnel(c:f32,ct:f32,eta:f32)->f32 {
    let rs=(eta*c-ct)/max(1e-5,eta*c+ct);
    let rp=(c-eta*ct)/max(1e-5,c+eta*ct);
    return .5*(rs*rs+rp*rp);
}
fn floorLight(color:vec3f, p:vec3f) -> vec3f {
    let depth=max(0.,-p.y);
    return color*lightAt(p)*vec3f(.95,1.12,1.19)*exp(-depth*vec3f(.064,.026,.022));
}
// Screen-space refraction of the seabed. Reproject the bent ray, then
// correct its travel length with the actual depth of the visible geometry.
fn throughWater(origin:vec3f,dir:vec3f)->vec3f {
    var t=clamp((-9.2-origin.y)/min(dir.y,-.13),.0,46.);
    let haze=scattering(dir,1.)*1.14;
    let flat=vec3f(.047,.209,.222)*(.58+.52*noise((origin+dir*t).xz*.37));
    var floorColor=flat;
    var valid=0.;
    var p=origin+dir*t;
    for(var i=0;i<2;i++) {
        let proj=project(p);
        let ndc=proj.xy/max(.0001,proj.w);
        let margin=max(abs(ndc.x),abs(ndc.y));
        if(margin>1.||proj.w<.1){break;}
        let coord=vec2i((ndc*vec2f(.5,-.5)+.5)*u.screen.xy);
        let actual=linearDepth(textureLoad(zBed,coord,0));
        if(actual>70.){break;}
        let dt=(actual-proj.w)/max(.28,dot(dir,u.forward.xyz));
        t=clamp(t+dt,.25,70.);
        p=origin+dir*t;
        floorColor=floorLight(textureLoad(bed,coord,0).rgb,p);
        valid=1.-smoothstep(.72,.995,margin);
    }
    let transmit=extinction(t);
    return mix(haze,mix(flat,floorColor,valid),transmit);
}
fn above(r:vec3f, hit:vec4f) ->vec3f {
    if(hit.w==0.){return skyView(r,0.,true);}
    let p=u.eye.xyz+r*hit.w;
    let n=normalize(vec3f(hit.x,1.,hit.y));
    let nv=saturate(-dot(r,n));
    let outgoing=reflect(r,n);
    let reflected = normalize(vec3f(outgoing.x,max(.006,outgoing.y),outgoing.z));
    let shore = skyView(reflected,1.2+smoothstep(10.,80.,hit.w)*2.8,false);
    let transmissionDir=refract(r,n,1./1.333);
    let ct = sqrt(1.-(1.-nv*nv)/sq(1.333));
    let fr=fresnel(nv,ct,1./1.333);
    let forward=pow(saturate(dot(u.sun.xyz,r)),6.);
    let backlit = smoothstep(.01,.65,p.y+.28*hit.z)*forward;
    let inScatter=vec3f(.008,.148,.112)*backlit;
    let transmission=throughWater(p,transmissionDir);
    let shade=.66+.41*smoothstep(-.46,.49,p.y+hit.z*.21);
    let trans=transmission*shade+inScatter;
    let halfV = normalize(u.sun.xyz-r);
    let nl = saturate(dot(n,u.sun.xyz));
    let rough = .012+.032*smoothstep(3.,42.,hit.w)+.066*smoothstep(25.,300.,hit.w);
    let a2 = rough*rough;
    let nh=saturate(dot(n,halfV));
    let D = a2/(3.14159*sq((nh*nh)*(a2-1.)+1.));
    let ndv=max(.005,nv);
    let G=2.*ndv/(ndv+sqrt(a2+(1.-a2)*ndv*ndv));
    let Gs=2.*nl/(nl+sqrt(a2+(1.-a2)*nl*nl));
    let spec = min(44.,.058*D*G*Gs*fr/ndv);
    var col=mix(trans,shore,fr*G*.87)+gold*spec;
    // Breaking tips and their feathered wake.
    let foamAmount=smoothstep(.54,.85,hit.z);
    if(foamAmount>.001) {
        let flecks = noise(p.xz*41.)*.48+noise(p.xz*114.)*.32+noise(p.xz*9.)*.2;
        let foam = smoothstep(.38,.93,foamAmount-.32+flecks);
        col=mix(col,vec3f(.64,.725,.73)*(.69+nl*.63),foam);
    }
    let fog = 1.-exp(-hit.w*.00185);
    let horizon=atmosphere(normalize(vec3f(r.x,.021,r.z)),4.);
    return mix(col,horizon*.5,fog*.83);
}
fn below(r:vec3f, hit:vec4f, coord:vec2i)->vec3f {
    let eyeDepth=max(0.,-u.eye.y);
    let z=linearDepth(textureLoad(zBed,coord,0));
    var dist=z/max(.001,dot(r,u.forward.xyz));
    var light=vec3f(0.);
    if(hit.w>0. && hit.w<dist) {
        dist=hit.w;
        let n=normalize(vec3f(-hit.x,-1.,-hit.y));
        let nv=saturate(dot(n,-r));
        let outRay=refract(r,n,1.333);
        let reflected=reflect(r,n);
        let p=u.eye.xyz+r*dist;
        let d=clamp((-9.3-p.y)/min(-.08,reflected.y),1.,72.);
        let q=p+reflected*d;
        let reefReflection=mix(scattering(reflected,1.6),vec3f(.12,.32,.24)*lightAt(q),extinction(d));
        light=reefReflection*.87;
        if(dot(outRay,outRay)>.01) {
            let ct=sqrt(max(0.,1.-1.333*1.333*(1.-nv*nv)));
            let f=fresnel(nv,ct,1.333);
            let incoming=skyView(outRay,1.5,true)*vec3f(.76,.94,1.12);
            light=mix(incoming,light,f);
        }
        light+=vec3f(.015,.17,.19)*smoothstep(.24,.69,hit.z);
    } else if(dist<75.) {
        light=floorLight(textureLoad(bed,coord,0).rgb,u.eye.xyz+r*dist);
    }
    let waterColor=scattering(r,eyeDepth);
    let trans=extinction(dist);
    let fogged=mix(waterColor,light,trans);
    let scatter=shafts(r,dist,mix(.5,hash(vec2f(coord)),.57));
    return (fogged+scatter)*vec3f(1.04,1.12,1.22);
}

@vertex fn tri(@builtin(vertex_index) i:u32)->@builtin(position) vec4f {
    let uv=vec2f(f32((i<<1u)&2u),f32(i&2u));
    return vec4f(uv*2.-1.,0.,1.);
}
@fragment fn lightFS(@builtin(position) px:vec4f)->@location(0) vec4f {
    var coord=vec2i(px.xy);
    let r=viewRay(px.xy);
    let hit=textureLoad(sea,coord,0);
    let lens=u.eye.xyz+r*(zNear/dot(u.forward.xyz,r));
    var diff=lens.y;
    if(abs(u.eye.y)<1.7) {diff-=heightAt(lens.xz);}
    var col=vec3f(0.);
    if(diff<0.) { col=below(r,hit,coord); }
    else { col=above(r,hit); }
    // Surface tension rounds and shades the edge of the water on the port.
    let edge=1.-smoothstep(.00018,.00188,abs(diff));
    col=mix(col,vec3f(.033,.105,.101),edge*.77);
    col+=vec3f(.35,.47,.52)*exp(-sq((diff-.00165)*2600.))*.39;
    return vec4f(max(col,vec3f(0.)),select(0.,1.,diff<0.));
}
