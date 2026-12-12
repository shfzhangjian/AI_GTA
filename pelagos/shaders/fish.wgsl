struct FishVaryings {
    @builtin(position) clip: vec4f,
    @location(0) world: vec3f,
    @location(1) normal: vec3f,
    @location(2) local: vec3f,
    @location(3) fin: vec2f,
    @location(4) @interpolate(flat) kind: vec3f,
};

// A phase delay along the school path lets the turn ripple through the shoal.
// The three offsets move each individual along, above and across the path.
fn fishPath(time: f32, data: vec4f, traits: vec4f) -> vec3f {
    let route = i32(traits.y);
    var center = vec3f(-0.7,-4.12,-11.15);
    var orbit = vec2f(7.6,2.91);
    var spread = vec3f(.48,1.03,1.24);
    var a = -.35 + time*.137;
    switch route {
        case 1: {
            center = vec3f(1.8,-3.21,-16.1);
            orbit = vec2f(8.5,3.08);
            spread = vec3f(.45,.73,1.05);
            a = 2.55 + time*.127;
        }
        case 2: {
            center = vec3f(.53,-5.16,-7.7);
            orbit = vec2f(4.42,1.53);
            spread = vec3f(.58,.89,.70);
            a = .95 - time*.128;
        }
        case 3: {
            center = vec3f(-1.23,-5.69,-10.53);
            orbit = vec2f(4.9,1.95);
            spread = vec3f(.44,.52,.96);
            a = -1.65 + time*.122;
        }
        case 4: {
            center = vec3f(1.93,-2.92,-10.96);
            orbit = vec2f(8.52,2.92);
            spread = vec3f(.54,.84,1.05);
            a = .2 - time*.117;
        }
        case 5: {
            center = vec3f(.26,-5.68,-8.19);
            orbit = vec2f(4.18,1.94);
            spread = vec3f(.57,.68,.84);
            a = (time-18.5)*.163;
        }
        default: {}
    }
    let p = data.xyz * spread;
    let phi = data.w*6.283185;
    a += p.x + .06*sin(.76*time+phi) + .095*sin(2.0*a+traits.w);
    orbit += vec2f(p.z + .121*sin(.83*time+phi));
    let y = p.y + .32*sin(3.0*a+p.y) + .13*sin(.91*time+phi);
    return center + vec3f(orbit.x*sin(a),y,orbit.y*cos(a));
}

@vertex fn fishVertex(
    @location(0) local: vec3f, @location(1) norm: vec3f,
    @location(2) membrane: vec3f, @location(3) data: vec4f,
    @location(4) traits: vec4f
) -> FishVaryings {
    let t = u.eye.w;
    let center = fishPath(t,data,traits);
    let before = center - fishPath(t-.14,data,traits);
    let after = fishPath(t+.14,data,traits) - center;
    let facing = normalize(before+after);
    let side = normalize(vec3f(-facing.z,0.0,facing.x));
    let bank = clamp(1.85*dot(normalize(after)-normalize(before),side),-.34,.34);
    let top = normalize(cross(side,facing)+side*bank);
    let frame = mat3x3f(facing,top,cross(facing,top));

    // A travelling bend grows towards the tail. Transform the normal by
    // the inverse transpose of the bend, preserving specular highlights.
    let part = i32(membrane.z);
    let cycle = t*(7.6+1.29/traits.z + 1.74*data.w) + traits.w*41.7;
    var p = local;
    let s = .43-p.x;
    let phase = cycle-5.4*s;
    let amp = .017 + .221*(s-.25)*(s-.25);
    let slope = .442*(s-.25)*sin(phase)-5.4*amp*cos(phase);
    p.z += amp*sin(phase);
    p.x += .021*s*s*sin(phase)*sin(phase);
    if (part==5) { p.z += sign(p.z)*membrane.y*.053*sin(cycle*.63); }
    if (part==7) { p.z += membrane.x*.046*sin(cycle*.54-membrane.x*4.1); }
    let n = vec3f(norm.x+slope*norm.z,norm.yz);
    var v: FishVaryings;
    v.world = center + frame*(p*traits.z);
    v.clip = project(v.world);
    v.normal = frame*n;
    v.local = local;
    v.fin = membrane.xy;
    v.kind = vec3f(traits.x,membrane.z,data.w);
    return v;
}

fn fishBand(x: f32, width: f32, aa: f32) -> f32 {
    return 1.0 - smoothstep(max(width-aa,0.0),width+aa,abs(x));
}

@fragment fn fishColor(v: FishVaryings) -> @location(0) vec4f {
    let species = i32(v.kind.x);
    let part = i32(v.kind.y);
    let s = .43-v.local.x;
    let y = v.local.y;
    let viewer = normalize(u.eye.xyz-v.world);
    let n0 = v.normal*inverseSqrt(max(dot(v.normal,v.normal),.00001));
    let n = select(-n0,n0,dot(n0,viewer)>0.0);
    let sun = wetSun();
    let light = max(dot(n,sun),0.0);
    let h = normalize(sun+viewer);
    let nh = max(0.0,dot(n,h));
    let fresnel = pow(1.0-saturate(dot(n,viewer)),3.0);
    let aa = .002+fwidth(s)*.43;
    let ay = .002+fwidth(y)*.42;
    let ivory = vec3f(.86,.81,.67);
    let ink = vec3f(.012,.017,.023);
    let gold = vec3f(.95,.625,.035);
    let jack = species==2;
    let banner = species==1;
    let ray = select(v.fin.x,v.fin.y,part==1)*17.0;
    let ribs = (.5+.5*cos(6.283185*ray))*(1.0-smoothstep(.24,.65,fwidth(ray)));
    var pigment = vec3f(.0);
    var sheen = 1.0;

    if (part==6) {
        let iris = mix(vec3f(.23,.39,.34),vec3f(.80,.62,.22),v.fin.y);
        pigment = mix(ink*.25,iris,smoothstep(.53,.65,v.fin.y));
        pigment = mix(pigment,ink,smoothstep(.8,.98,v.fin.y));
        sheen = .82;
    } else if (banner) {
        let collar = fishBand(s-.204-.46*y-.96*y*y,.062,aa);
        let saddle = fishBand(s-.484-.328*y,.095,aa);
        let mask = max(max(collar,saddle),1.0-smoothstep(.051,.079,s));
        let yellow = smoothstep(.57,.68,s+.053*y);
        pigment = mix(mix(ivory,gold,yellow),ink,mask);
        if (part==1) { pigment = gold; }
        if (part==4) { pigment = ink; }
        if (part==5) { pigment = mix(pigment,vec3f(.36,.37,.29),.35); }
        if (part==7) { pigment = ivory; }
        if (part>0) { pigment *= .78+.22*ribs; }
        sheen = .32;
    } else {
        let depth = select(.096,.166,jack);
        let dorsal = smoothstep(-.19,.85,y/depth+.27*n.y);
        let back = select(vec3f(.038,.16,.30),vec3f(.036,.097,.137),jack);
        pigment = mix(vec3f(.76,.78,.74),back,dorsal);
        let lateral = .014 + .018*sin(5.1*s)-.016*s;
        if (jack) {
            pigment *= 1.0-.25*fishBand(y-lateral,.004,ay);
            let spot = length(vec2f(s-.215,y-.05));
            pigment = mix(pigment,ink,.78*fishBand(spot,.022,aa));
        } else {
            let stripe = fishBand(y-lateral,.012+.018*s*s,ay);
            pigment = mix(pigment,gold,stripe*smoothstep(.145,.31,s));
        }
        if (part>0) {
            pigment = select(vec3f(.29,.38,.39),vec3f(.07,.14,.18),jack);
            if (part==5) { pigment = vec3f(.39,.43,.42); }
            if (part==1 && !jack) { pigment = gold; }
            if (part==1 && jack) { pigment *= .69+.47*v.fin.x; }
            pigment *= .73+.27*ribs;
        }
    }

    if (part==0) {
        let gj = select(.204,.279,banner);
        let jaw = select(-.01,-.054,banner);
        let gill = fishBand(s-gj+2.5*y*y,.005,aa) * fishBand(y,.093,ay);
        let mouth = fishBand(y-jaw+.063*s,.004,ay)*(1.0-smoothstep(.067,.129,s));
        pigment *= 1.0-.48*gill-.8*mouth;
        let scales = sin(344.0*s+1.4*sin(415.0*y))*sin(357.0*y);
        pigment *= 1.0+.108*scales*(1.0-smoothstep(.002,.01,aa));
    }
    let ambient = vec3f(.28,.35,.39) * (.84+.38*n.y);
    let diffuse = pigment*(ambient+vec3f(.75,.70,.6)*light)*(.89+.19*v.kind.z);
    let spec = sheen*(.34*pow(nh,18.0)+1.11*pow(nh,106.0));
    // Silver flanks also catch the wide overhead window of refracted sky.
    let window = max(0.0,reflect(-viewer,n).y);
    let silver = select(.0,.22*pow(window,5.0),!banner && part==0);
    return vec4f(diffuse + vec3f(.88,.94,1.0)*(spec+silver+.072*fresnel*sheen),1.0);
}
