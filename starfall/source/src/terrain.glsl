uniform float uTime, uDusk, uDawn;
varying vec3 world;
#if defined(SUMMIT) || defined(SLOPE) || defined(RIVER)
varying vec4 detail;
varying vec3 vNormal;
#elif defined(FOREST)
varying vec3 tint;
#endif

#ifdef VERTEX_STAGE
#if defined(SUMMIT) || defined(SLOPE) || defined(RIVER)
attribute vec4 terrain;
#elif defined(FOREST)
attribute vec3 fir;
#endif
void main() {
    world = position;
    #if defined(SUMMIT) || defined(SLOPE)
        detail = terrain;
        vNormal = normal;
    #elif defined(RIVER)
        detail = terrain;
        world.y = -28.;
    #elif defined(FOREST)
        tint = fir;
        world.x += .037 * fir.y * sin(uTime * 1.3 + position.x*.56 + position.z*.24);
    #endif
    gl_Position = projectionMatrix * modelViewMatrix * vec4(world, 1.);
}
#else
uniform samplerCube uSky;

float hash(vec2 p) {
    vec3 p3 = fract(p.xyx * vec3(.1031, .1030, .0973));
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
}
float noise(vec2 p) {
    vec2 f = fract(p);
    vec2 i = floor(p);
    f = f*f*(3.-2.*f);
    return mix(mix(hash(i), hash(i+vec2(1,0)), f.x),
               mix(hash(i+vec2(0,1)), hash(i+1.), f.x), f.y);
}

// The low haze is lit from the west at sunset and the east at dawn.
vec3 airLight(float slope) {
    float side = smoothstep(-.85, .85, slope);
    vec3 blue = vec3(.018, .039, .074);
    blue = mix(blue, mix(vec3(.115,.099,.217), vec3(.43,.178,.145), side), uDusk);
    return mix(blue, mix(vec3(.31,.14,.177), vec3(.082,.096,.177), side), uDawn);
}

void main() {
    float depth = -world.z;
    float bearing = world.x / depth;
    float day = uDawn + uDusk;
    vec3 air = airLight(bearing);
    vec3 color;
    float alpha = 1.;

    #ifdef SUMMIT
        // Stratification and fractures run in different directions.
        vec3 n = normalize(mix(vNormal, normalize(cross(dFdx(world),dFdy(world))), .32));
        vec2 rock = vec2(world.x - world.y * .32, world.y - .20*world.z);
        float fissure = noise(rock * vec2(.29, .087));
        float facets = noise((rock * .076) + n.xy * .2);
        float veins = noise(vec2(.12 * rock.x, dot(rock, vec2(.11, .52))));
        float grit = mix(noise(rock * .57), .5, smoothstep(1.6,5.,length(fwidth(rock))));
        float stone = .55*facets + .25*fissure + .14*veins + .06*grit;
        float snowline = smoothstep(.027,.119, detail.z + (facets - .5)*.046);
        float snow = smoothstep(.51,.78, n.y*.58 + .49*snowline + .69*(stone-.50));
        float east = smoothstep(.03,.70, uDawn);
        vec3 direction = normalize(vec3(mix(1.,-1.,east),.58,.08));
        float light = clamp(dot(direction, n) + (stone-.52)*.34, 0.,1.)
                     * mix(detail.x,detail.y,east);
        float twilight = smoothstep(.016,.105, detail.z);
        vec3 bright = mix(vec3(.117,.176,.251),
            (vec3(.71,.36,.195)*uDusk + vec3(.55,.242,.26)*uDawn) / max(.01,day), day*twilight);
        vec3 shade = mix(vec3(.014,.029,.058), vec3(.055,.077,.154), day);
        vec3 granite = vec3(.0034,.007,.017) + day * vec3(.021,.021,.044);
        vec3 diffuse = mix(granite, shade, snow);
        color = diffuse + light * bright * mix(.173,.98,snow);
        color *= .57 + .77*stone + .10*grit;
        // Height-dependent aerial perspective separates distant rock walls.
        float haze = (.095 + .42*detail.w) + .56 * (1.-smoothstep(-.035,.09,detail.z));
        color = mix(color, air, min(.89,haze) * (1.-day*.26));

    #elif defined(SLOPE) || defined(FOREST)
        float height = world.y + 28.;
        float light;
        float warmth = 0.;
        #ifdef SLOPE
            float east = smoothstep(.03,.70,uDawn);
            float shade = dot(normalize(vNormal), normalize(vec3(1.-2.*east,.6,.2)));
            light = .38 + max(shade,0.) * mix(detail.x,detail.y,east) * .68;
            float woods = .55 * noise(world.xz*.124) + .45 * noise(world.xy*.31);
            light *= .54 + .87*woods;
            if (detail.w > .5) {
                light = .50 + .62 * woods;
                warmth = 1.-smoothstep(.1,2.4,detail.z);
            }
        #else
            float edge = abs(tint.z);
            float boughs = noise(world.xy * vec2(9.,4.4) + tint.x * 43.);
            if (edge > (1.-tint.y)*(.43 + .69*boughs)) discard;
            light = (.12 + tint.y*.59) * (.65 + tint.x*.69) * (.44 + boughs);
        #endif
        color = mix(vec3(.003,.009,.016),vec3(.018,.031,.055),day) * light;
        color += warmth * vec3(.012,.014,.018) * (.7+day);
        float base = smoothstep(25.,900., depth) * .68;
        float low = 1.-smoothstep(.0,.24, height/depth);
        float haze = base + (.17 + .16*base) * low;
        haze *= smoothstep(55.,210.,depth);
        color = mix(color, air, haze * (1. - day*.48));

    #elif defined(RIVER)
        // Reflect the same HDR sky seen by the main camera, perturbed by two
        // trains of short waves. The falloff keeps distant bends stable.
        vec2 p = world.xz;
        float ripple = noise(p * vec2(.72,3.15) + vec2(.08,uTime*.32));
        float ripple2 = noise(p * vec2(.34,1.27) + vec2(uTime*-.20,uTime*.057));
        vec3 n = normalize(vec3(ripple2-.5, 18. + .03 * depth, ripple-.5));
        vec3 dir = reflect(normalize(world-cameraPosition), n);
        vec3 sky = textureCube(uSky, dir).rgb;
        float glint = noise(p*vec2(.49,2.74) - vec2(.14,uTime*.21));
        vec3 water = min(sky,vec3(.72))*(1.27+.48*(1.-day)) + air*(.64+.43*(1.-day));
        float bank = smoothstep(-3.4, .0, detail.z + ripple + .6*ripple2);
        float reflectedTrees = smoothstep(.49,.68, noise(p*vec2(.61,.17)) + .18*glint);
        water *= 1. - bank * (.23 + .38*reflectedTrees);
        color = water * (.64 + .33 * glint + .37 * ripple);
        color = mix(color,air*.74,smoothstep(265.,620.,depth));

    #else
        // Sample a shallow volume in height slices so that it wraps around
        // individual trees and river banks, with the camera above the cloud.
        float h = world.y + 24.;
        vec2 p = world.xz + vec2(-.82,.21) * uTime;
        vec2 layer = p * vec2(.015,.034) + vec2(.003,.067)*h;
        float plume = .55*noise(layer) + .26*noise(layer*2.4+h*.04)
                    + .129*noise(layer*4.3) + .061*noise(layer*9.1);
        float roll = h - 14.*noise(p * vec2(.024,.044)) + 3.;
        float density = smoothstep(.40,.75, plume) * exp(-roll*roll * .018);
        float basin = smoothstep(106.,248., depth) * (1.-smoothstep(450.,650.,depth));
        alpha = (.46 - .1*day) * density * basin;
        color = air * (1.67 + .44*plume - .84*day);
    #endif
    gl_FragColor = vec4(color, alpha);
}
#endif
