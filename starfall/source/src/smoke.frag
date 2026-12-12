uniform float seconds, smoke, dusk;
varying vec2 vUv;

float hash(vec2 p) {
  vec3 f = fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  f += dot(f,f.yzx+33.33);
  return fract((f.x+f.y)*f.z);
}
float noise(vec2 p) {
  vec2 i=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
             mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
}

void main() {
  float y = vUv.y;
  float x = (vUv.x-.5)*4.8+.74;
  float t = seconds*.22;
  float drift = y*(.75+y*1.42+.36*sin(t*1.6-3.4*y))+.074*sin(19.*y-t*3.)*smoothstep(0.,.17,y);
  vec2 q = vec2(x-drift,y*3.2-t);
  float f = .56*noise(q*2.5)+.26*noise(q*5.6)+.12*noise(q*13.)+.06*noise(q*25.);
  float d = (x-drift+(f-.5)*(.24+y*1.6))/(.109+y*.93);
  float fade = smoothstep(.0,.032,y)*(1.-smoothstep(.049,.958,y));
  float density = .45*smoke*exp(-d*d)*(.2+f)*fade*smoothstep(.0,.14,vUv.x)*(1.-smoothstep(.92,1.,vUv.x));
  vec3 col = mix(vec3(.059,.071,.106),vec3(.301,.254,.258),dusk);
  gl_FragColor = vec4(col,density);
}
