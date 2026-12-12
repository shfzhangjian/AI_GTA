// Bake one cloud field for both the panorama and the metal reflections.
import { openBrowser } from './browser.mjs';
import {writeFileSync} from 'node:fs';
const glsl=`#version 300 es
precision highp float;
out vec4 result;
uniform vec2 dims;
uniform float seed;
float hash(vec3 p) {
 p = fract(p * .1031);
 p += dot(p, p.yzx + 33.33);
 return fract((p.x + p.y) * p.z);
}
float noise(vec3 p){
 vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
 vec4 a=vec4(hash(i),hash(i+vec3(0,1,0)),hash(i+vec3(0,0,1)),hash(i+vec3(0,1,1)));
 vec4 b=vec4(hash(i+vec3(1,0,0)),hash(i+vec3(1,1,0)),hash(i+vec3(1,0,1)),hash(i+vec3(1)));
 vec4 v=mix(a,b,f.x);
 return mix(mix(v.x,v.y,f.y),mix(v.z,v.w,f.y),f.z);
}
float dens(vec3 pos,int count) {
 float h=(pos.y-1.)/1.3;
 if(h<=0.||h>=1.)return 0.;
 vec3 p=pos*vec3(.84,1.35,.84)+vec3(70.01+seed,27.,17.);
 p.x+=h*.5;
 float n=0.;
 float w=.50;
 for(int i=0;i<9;i++){
  n+=noise(p)*w;
  w*=.525;
  p = mat3(.8,0.,.6, 0.,1.,0., -.6,0.,.8)*p*2.13+8.;
  if(i>=count) break;
 }
 return max(0.,n-.546-.19*pow(abs(h-.36)*1.56,2.)-.12*(1.-smoothstep(.0,.18,h)));
}
void main(){
 vec2 uv=gl_FragCoord.xy/dims;
 float a=(uv.x-.5)*6.283185,b=(uv.y-.5)*3.14159;
 vec3 d=vec3(cos(b)*cos(a),sin(b),cos(b)*sin(a)), s=normalize(vec3(-.38,.275,-1.));
 float sun=max(0.,dot(d,s)), dist=length(d-s);
 float hy=max(.0,d.y);
 vec3 hor=mix(vec3(.87,.735,.68),vec3(1.,.802,.60),sun);
 vec3 zen=mix(vec3(.067,.20,.35),vec3(.17,.42,.63),sun);
 vec3 col=mix(hor,zen,1.-exp(-4.*hy));
 col+=pow(sun,18.)*vec3(.31,.14,.035)+pow(sun,180.)*vec3(.47,.33,.12);
 col+=vec3(1.,.9,.55)*(1.-smoothstep(.022,.0235,dist));
 if(d.y<0.0)col=mix(hor,vec3(.1,.16,.21),smoothstep(.0,.17,-d.y));
 if(d.y>.02){
  vec3 cir=d/(.012+d.y); cir.x*=.28;
  float haze=.5*noise(cir*4.)+.27*noise(cir*8.)+.17*noise(cir*17.)+.08*noise(cir*34.)+.04*noise(cir*68.);
  col=mix(col,vec3(1.,.847,.721),smoothstep(.53,.82,haze)*.28);
  float ds=1.3/(hy*144.);
  float l=1./hy+ds*hash(vec3(gl_FragCoord.xy,seed));
  float trans=1.;
  vec3 lit=vec3(0.);
  for(int i=0;i<144;i++){
   vec3 p=d*l;
   float n=dens(p,8);
   if (n>.0001) {
    float op=1.-exp(-n*ds*52.);
    float occ=0.;
    float stepLen=.035;
    for(int j=0;j<7;j++){
     occ+=dens(p+stepLen*s,4)*stepLen;
     stepLen*=1.88;
    }
    float diffuse=exp(-occ*22.);
    vec3 shadow=mix(vec3(.32,.39,.505),vec3(.54,.60,.71),smoothstep(1.,1.7,p.y));
    vec3 light=shadow+vec3(.605,.365,.178)*diffuse;
    light+=vec3(.41,.25,.10)*exp(-occ*4.)*pow(sun,20.);
    light+=vec3(.21,.15,.078)*pow(sun,5.)*diffuse;
    light=mix(light,hor,1.-exp(-.048*l));
    lit+=trans*light*op;
    trans*=1.-op;
   }
   if(trans<.004)break;
   l+=ds;
  }
  col=mix(col,lit+trans*col,smoothstep(.02,.16,hy));
 }
 col+=vec3(.26,.14,.038)*pow(sun,66.)+.006*(hash(vec3(gl_FragCoord.xy,1.))-.5);
 result=vec4(col,1.);
}`;
const b=await openBrowser(),p=await b.newPage();
try {
const data=await p.evaluate(({glsl,w,seed})=>{
 const c=document.createElement('canvas');c.width=w;c.height=w/2;
 const gl=c.getContext('webgl2',{preserveDrawingBuffer:true,alpha:false}),program=gl.createProgram();
 for(const [type,source] of [[gl.VERTEX_SHADER,'#version 300 es\nvoid main(){ gl_Position=vec4(float((gl_VertexID<<1)&2)*2.-1.,float(gl_VertexID&2)*2.-1.,0.,1.);}'],[gl.FRAGMENT_SHADER,glsl]]){
 const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));gl.attachShader(program,shader)}
 gl.linkProgram(program);gl.useProgram(program);gl.uniform2f(gl.getUniformLocation(program,'dims'),w,w/2);gl.uniform1f(gl.getUniformLocation(program,'seed'),seed);
 gl.enable(gl.SCISSOR_TEST);
 for(let y=0;y<w/2;y+=256){ gl.scissor(0,y,w,256);gl.drawArrays(gl.TRIANGLES,0,3);gl.readPixels(0,y,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4)); }
 return c.toDataURL('image/jpeg',.963);
},{glsl,w:+process.argv[2]||4096,seed:+process.argv[3]||0});
writeFileSync('src/sky.jpg', Buffer.from(data.split(',')[1],'base64'));
}finally{await b.close()}
