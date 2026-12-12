import * as THREE from 'three';

// One mipmapped sheet of local, fictional brand artwork. All sizes are in texels.
function adverts() {
  const atlas = document.createElement('canvas');
  atlas.width = atlas.height = 2048;
  const ctx = atlas.getContext('2d');
  const rects = [];
  function tile(x, y, w, h, paint) {
    ctx.save();
    ctx.translate(x,y);
    ctx.beginPath(); ctx.rect(0,0,w,h); ctx.clip();
    ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
    paint(w,h);
    ctx.restore();
    rects.push([(x+2)/2048, 1-(y+h-2)/2048,(w-4)/2048,(h-4)/2048]);
  }
  function text(label,x,y,sz,col,width,weight=900) {
    ctx.fillStyle = col;
    ctx.font = weight + ' ' + sz + 'px Arial, "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(label,x,y,width);
  }
  function rect(x,y,w,h,col) {
    ctx.fillStyle = col; ctx.fillRect(x,y,w,h);
  }
  function outline(x,y,w,h,col,line) {
    ctx.strokeStyle = col; ctx.lineWidth=line; ctx.strokeRect(x,y,w,h);
  }
  function path(d,fill,stroke,lw=1) {
    const p = new Path2D(d);
    if(fill){ctx.fillStyle=fill; ctx.fill(p);}
    if(stroke){ctx.strokeStyle=stroke; ctx.lineWidth=lw; ctx.stroke(p);}
  }
  function circle(x,y,r,c,lw) {
    ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2);
    if(lw) {ctx.strokeStyle=c;ctx.lineWidth=lw;ctx.stroke();}
    else {ctx.fillStyle=c;ctx.fill();}
  }
  function bars(x,y,w,h,color) {
    for(let i=0; i<w; i+=6) rect(x+i,y,1+((i*23)%5),h,color);
  }
  const white = '#ddfbff', ink = '#031320';
  const names = [
    ['九霄電力','KU-JO  //  ENERGY','#12e7ff',0],
    ['赤焰重工','EMBER HEAVY IND.','#fb2007',1],
    ['机体改造','UNIT   UPGRADE','#ff7418',0],
    ['深空港','SPACEDOCK   07','#029bb8',1],
    ['不夜城','NOCTURNE','#fe2274',0],
    ['月影','L U N A   ◇   24H','#75cdff',0],
    ['赛博义体','CYBERNETICS','#ef3215',0],
    ['霓虹剧场','N E O N     G I G','#6832df',1]
  ];
  names.forEach(([label,latin,c,lit],i)=>tile(i*256,0,256,1024,(w,h)=>{
    rect(0,0,w,h,lit?c:ink);
    const fg=lit?white:c;
    outline(10,10,w-20,h-20,fg,5);
    outline(18,18,w-36,h-36,fg,2);
    rect(34,36,188,68,fg);
    text('0'+(7+i)+'    //    N R',128,72,31,ink,162);
    ctx.shadowColor=c; ctx.shadowBlur=lit?0:9;
    for(let j=0;j<label.length;j++){
      text(label[j],128,128+(j+.5)*744/label.length,190,lit?white:fg,187);
      if(!lit)text(label[j],128,128+(j+.5)*744/label.length,184,white,181,600);
    }
    ctx.shadowBlur=0;
    text(latin,128,920,30,fg,191);
    bars(36,955,184,22,fg);
  }));
  // Foil-etched metal koi suspended in a red lunar disc.
  tile(0,1024,512,1024,()=>{
    const sky=ctx.createLinearGradient(0,0,0,1024);
    sky.addColorStop(0,'#001228'); sky.addColorStop(.67,'#024464'); sky.addColorStop(1,'#00b8ea');
    rect(0,0,512,1024,sky);
    const red='#ff3919';
    circle(248,385,222,red);
    for(let i=0;i<5;i++) circle(248,385,235+i*31,'#8cefff66',2);
    for(let i=0;i<25;i++) rect(0,375+i*9,512,i*.21,'#091b38');
    path('M 335 195 C 55 282 27 432 231 553 C 416 665 302 709 215 750 C 420 732 483 608 320 471 Q 186 361 364 245 Z',ink,white,6);
    path('M 337 190 Q 120 253 139 407 C 178 323 267 307 354 289 L 371 216 Z','#e2fcff');
    path('M 337 220 L 227 278 L 310 250 Z',ink);
    circle(321,236,14,ink);circle(321,236,7,red);
    path('M 271 266 Q 88 89 7 221 Q 79 65 271 252 M 346 198 Q 449 42 481 310 Q 442 71 355 215',white);
    path('M 155 361 Q 32 306 25 499 L 144 419 Z M 222 392 L 463 315 L 291 462 Z M 293 681 Q 138 643 25 811 L 131 784 L 8 969 Q 204 869 293 681',ink,white,4);
    for(let i=0;i<8;i++){
      path('M 157 361 L 30 '+(430+i*11)+' M 216 393 L '+(425-i*13)+' '+(338+i*14)+' M 292 687 Q '+(150+i*17)+' 725 '+(61+i*3)+' '+(794+i*18),null,'#63ebff',2);
    }
    for(let k=0;k<20;k++) {
      let t=k/20;
      let x=235-106*Math.cos(t*4.8+.22);
      let y=389+307*t;
      ctx.save();ctx.translate(x,y);ctx.rotate(-Math.atan(1.12*Math.sin(t*4.8+.22)));
      let sz=(1-t*.7);
      ctx.scale(sz,sz);
      for(let m=-2;m<=2;m++){
        const mx= (m*21)+(k%2)*10;
        path('M '+mx+' 0 q 11 19 22 0',null,(m+k)%4===0?red:'#b2eff9',2.6);
      }
      ctx.restore();
    }
    text('月 海',251,88,111,white,396);
    text('L U N A    /    A Q U A R I U M',255,154,18,white,420);
    text('SEA  OF  STARS',259,935,52,white,421);
    bars(69,972,379,14,white);
    outline(13,13,486,998,'#6bdffb',3);
  });
  tile(512,1024,512,1024,()=>{
    rect(0,0,512,1024,'#011624');
    for(let j=0;j<36;j++) rect(20,j*27+29,470,2,'#043553');
    for(let j=0;j<12;j++) rect(35+j*40,20,2,980,'#043553');
    const c='#00e5ff';
    text('軌道交通',256,84,92,c,437);
    text('O R B I T A L      /      T R A N S I T',256,154,20,white,451);
    for(let i=0;i<3;i++) {
      ctx.save();ctx.translate(256,435);ctx.rotate(i*2*Math.PI/3);
      path('M 0 -6 L -115 -200 L 121 -200 Z',i===1?'#ff4617':c);
      path('M 0 -91 L -41 -162 L 41 -162 Z',ink);
      ctx.restore();
    }
    circle(256,435,236,white,3);
    rect(28,697,456,270,c);
    text('07',248,845,301,ink,445);
  });
  const wide=[
    ['機械工房','MOD  /  WORKSHOP','#ff3317'],['清水薬局','PHARMACY   +','#12cdf2'],
    ['北環  ⇄  南港','INNER  LOOP  EXPRESS','#14e7ff'],['深夜食堂','ALL NIGHT  DINER','#f33554'],
    ['空  港   ➜','SPACEPORT   09','#ff7915'],['MIRAI','未来工業   •   SINCE   2092','#3076ff'],
    ['臨界区','RESTRICTED   ZONE','#ff4216'],['B 2   //   03','TRANSIT   TERMINAL','#11e7cf']
  ];
  wide.forEach(([title,sub,color],i)=>tile(1024+(i%2)*512,1024+Math.floor(i/2)*256,512,256,()=>{
    rect(0,0,512,256,i%2?color:ink);
    outline(11,11,490,234,i%2?white:color,5);
    text(title,256,101,133,i%2?ink:white,448);
    rect(33,174,446,54,i%2?ink:color);
    text(sub,256,203,34,i%2?white:ink,405);
    for(let j=0;j<9;j++)rect(29+j*51,26,25,5,i%2?ink:color);
  }));
  const texture = new THREE.CanvasTexture(atlas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return {rects,texture};
}

// Tiled fractal aggregate, potholes, and fine asphalt grain packed in RGB.
function asphalt() {
  const size=512, count=size*size, pixels=new Uint8Array(count*4);
  let seed=1783;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
  const grid=new Float32Array(count);
  const fine=new Float32Array(count),coarse=new Float32Array(count);
  const fade=t=>t*t*(3-2*t);
  for(let i=0;i<count;i++)grid[i]=random();
  for(let n=4;n<=size;n*=2) {
    const scale=n/size;
    for(let y=0;y<size;y++) {
      const iy=Math.floor(y*scale), b=fade(y*scale-iy);
      const row=iy*size,next=((iy+1)%n)*size;
      for(let x=0;x<size;x++){
        const ix=Math.floor(x*scale), a=fade(x*scale-ix), ix2=(ix+1)%n;
        const v=(grid[row+ix]*(1-a)+grid[row+ix2]*a)*(1-b)+(grid[next+ix]*(1-a)+grid[next+ix2]*a)*b;
        if(n<=64)coarse[y*size+x]+=v*2/Math.sqrt(n);
        if(n>=16)fine[y*size+x]+=v*.16667;
      }
    }
  }
  for(let i=0;i<count;i++){
    pixels[4*i]=grid[i]*255;
    pixels[4*i+1]=Math.min(255,coarse[i]*90.7);
    pixels[4*i+2]=Math.min(255,Math.max(0,(fine[i]-.5)*490+128));
    pixels[4*i+3]=255;
  }
  const t=new THREE.DataTexture(pixels,size,size,THREE.RGBAFormat);
  t.wrapS=t.wrapT=THREE.RepeatWrapping;
  t.minFilter=THREE.LinearMipmapLinearFilter;
  t.magFilter=THREE.LinearFilter;
  t.generateMipmaps=true; t.anisotropy=4; t.needsUpdate=true;
  return t;
}

const hash = `
  float hash21(vec2 p){
    vec3 h=fract(p.xyx*vec3(.1031,.1030,.0973));
    h+=dot(h,h.yzx+33.33);
    return fract((h.x+h.y)*h.z);
  }
`;

const blocksVert = `
  attribute vec4 tint;
  attribute vec4 settings;
  varying vec4 vTint, vSet;
  varying vec3 vWorld, vN;
  varying vec2 vUv;
  uniform float clock;
  void main(){
    vec4 p = instanceMatrix * vec4(position,1.);
    vTint=tint;
    vSet=settings;
    vUv=uv;
    vN=normalize(mat3(instanceMatrix)*normal);
    #ifdef VEHICLES
      p.x+=mod(clock*settings.w + settings.y,64.)-32.;
    #endif
    #ifdef HALO
      vec4 eye = modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
      eye.xy += position.xy*vec2(instanceMatrix[0][0],instanceMatrix[1][1]);
      gl_Position=projectionMatrix*eye;
    #else
      gl_Position=projectionMatrix*modelViewMatrix*p;
    #endif
    vWorld=p.xyz;
  }
`;

const blocksFrag = `
  varying vec4 vTint, vSet;
  varying vec3 vWorld, vN;
  varying vec2 vUv;
  uniform vec3 mist;
  uniform float density,clock;
  uniform sampler2D signage,grain;
  ${hash}
  void main(){
    float d=length(vWorld-cameraPosition);
    float fog=exp(-density*density*d*d);
    vec3 col = vTint.rgb;
    #ifdef POSTER
      vec4 tex=texture2D(signage,vSet.xy+vSet.zw*vUv);
      float scan=1.-.15*step(.89,fract(vUv.y*.85+clock*.24+vSet.x));
      float lines=sin(vUv.y*610.)*.066;
      col=tex.rgb*col*vTint.a*(scan+lines)*.63;
      fog=pow(fog,.68);
    #elif defined(HALO)
      vec2 q=(vUv-.5)*2.;
      float t=max(0.,1.-length(q));
      if(vSet.x<.5) {
        col*=t*t*t;
      } else {
        // Rolling steam from warm pavement and rooftop heat exchangers.
        vec2 st=vUv*vec2(.85,.68)+vSet.y;
        vec2 flow=vec2(.037,-.063)*clock;
        float smoke=texture2D(grain,st+flow).g*.65+texture2D(grain,st*1.7-flow*.72).b*.35;
        col*=t*t*smoothstep(.26,.64,smoke)*smoothstep(3.,12.,d);
      }
      gl_FragColor=vec4(col*fog,1.);
      #include <colorspace_fragment>
      return;
    #else
      if(vTint.a<.5){
        vec3 n=abs(vN);
        vec2 wall = vec2(n.z>.68?vWorld.x:vWorld.z,vWorld.y);
        vec2 seam = wall/vec2(2.,1.);
        vec2 tile=floor(seam);
        float grain=hash21(tile);
        float edge=min(fract(seam.x),fract(seam.y));
        float light=.42+n.z*.27+vN.y*.29;
        float up=smoothstep(0.,12.,vWorld.y);
        col*=light*(.46+.25*grain+.34*up)*(.85+.15*step(.025,edge));
        // Reflected advertising washes over support columns.
        float stripe=sin(vWorld.z*.28+sign(vWorld.x)*2.)*.5+.5;
        col+=mix(vec3(.0004,.010,.018),vec3(.029,.002,.0004),pow(stripe,3.))*(1.-smoothstep(7.,27.,vWorld.y))*(.19+grain*.53);
        if(vSet.x>.1 && n.y<.1){
          float seed=vSet.y;
          vec2 p=wall*vec2(vSet.x*1.2,.41+seed*.126)+seed*7.;
          vec2 cell=floor(p);
          vec2 g=fract(p);
          float room=hash21(cell+seed);
          float floorLight=hash21(vec2(cell.y,seed));
          float e=step(.16,g.x)*step(.21,g.y)*step(g.y,.76);
          e*=.52+.48*step(.62,g.y);
          e*=.55+.45*step(.12,fract(g.x*2.));
          float hot=step(.60,room+.31*floorLight);
          vec3 win=mix(vec3(.027,.146,.215),vec3(.22,.57,.71),floorLight*floorLight);
          if(seed>.66 && floorLight>.51)win=vec3(.93,.43,.19);
          if(seed<.23)win*=vec3(.6,.69,1.42);
          float lamp=smoothstep(.67,.70,g.y)*.29;
          col+=win*e*(.038+hot*(.13+lamp+room*room*.51))*vSet.z;
          col*=.82+.18*step(.054,g.x);
        }
      } else {
        fog=pow(fog,.57);
        col*=vTint.a;
        if(vSet.x<0.) col*=.2+.8*smoothstep(.68,1.,sin(clock*4.+vSet.y*15.));
      }
    #endif
    float skyline=smoothstep(40.,105.,d)*(1.-smoothstep(12.,76.,abs(vWorld.x)));
    vec3 atmosphere=mist*vec3(.59,.83,.66)+vec3(.001,.22,.219)*skyline;
    gl_FragColor = vec4(mix(atmosphere,col,fog),1.);
    #include <colorspace_fragment>
  }
`;

const streetVert = `
  varying vec3 w;
  varying vec4 proj;
  void main(){
    w=(modelMatrix*vec4(position,1.)).xyz;
    proj=projectionMatrix*modelViewMatrix*vec4(position,1.);
    gl_Position=proj;
  }
`;

const streetFrag = `
  varying vec3 w;
  varying vec4 proj;
  uniform sampler2D grain, reflection;
  uniform vec3 mist;
  uniform float density, clock;
  ${hash}

  float band(float v,float limit,float aa){
    return 1.-smoothstep(limit,limit+aa,abs(v));
  }
  float splash(vec2 p) {
    vec2 i=floor(p);
    float rnd=hash21(i);
    vec2 uv=fract(p)-.32-.36*vec2(rnd,fract(rnd*15.11));
    float t=fract(clock*1.17+rnd*23.37);
    float r=length(uv);
    return band(r-.31*t,.003,.022)*(1.-t)*step(.58,rnd);
  }
  void main(){
    vec2 p=w.xz;
    vec3 view=normalize(cameraPosition-w);
    float d=distance(w,cameraPosition);
    vec2 uv=proj.xy/proj.w*.5+.5;
    vec3 n=texture2D(grain,p*.087).rgb;
    vec3 n2=texture2D(grain,p.yx*vec2(.45,.18)).rgb;
    vec3 n3=texture2D(grain,p*.019).rgb;
    float puddle=smoothstep(.46,.63,n.g*.54+n3.g*.3+n2.b*.16);
    float rough=(1.-puddle*.86);
    float rain=splash(p*1.4);
    vec2 ripple=(n.bb-.5)*vec2(.012,.089)+(n2.br-.5)*vec2(.018,.074)+(n3.rb-.5)*vec2(.008,.04);
    vec2 distortion=ripple*rough+vec2(.002,.021)*rain;
    uv+=distortion;
    vec2 smear=vec2(.0017,.017)*(.18+rough);
    vec3 reflected=texture2D(reflection,uv).rgb*.34;
    reflected+=texture2D(reflection,uv+smear).rgb*.21;
    reflected+=texture2D(reflection,uv-smear).rgb*.21;
    reflected+=texture2D(reflection,uv+smear*2.7).rgb*.12;
    reflected+=texture2D(reflection,uv-smear*2.7).rgb*.12;

    float x=abs(p.x), z=p.y;
    float aa=min(.16,.5*fwidth(x)+.006);
    float az=min(.3,.5*fwidth(z)+.012);
    float grainy=.69*n.r+.52*n2.r+n2.b+.79*n.b;
    float speck=smoothstep(.78,1.82,grainy+.8*(n.b-.5));
    float zebra=band(mod(z+16.,39.)-19.5,1.63,az);
    float white=band(mod(x+2.15,4.3)-2.15,.066,aa)*step(2.,x)*step(x,14.)*band(mod(z+.8,6.)-3.,1.62,az);
    white=max(white,band(x-15.2,.085,aa));
    float yellow=band(x-.211,.082,aa);
    yellow=max(yellow,band(x-14.3,.048,aa));
    float stripes=band(x-16.6,.9,aa)*step(.56,fract((x+z)*1.07));
    yellow=max(yellow,stripes*.59);
    float cross=band(mod(x+.49,.98)-.49,.28,aa)*step(x,13.45);
    white=mix(white,cross,zebra);
    white=max(white,band(abs(mod(z+16.,39.)-19.5)-2.32,.10,az)*step(x,13.45));
    yellow*=1.-zebra;
    float arr=mod(z+5.,13.)-6.5;
    float chevron=band(arr-abs(x-6.45)*.72,.095,az)*step(abs(x-6.45),.88);
    white=max(white,(1.-zebra)*chevron*.8);
    vec3 paint=(white*vec3(.235,.349,.4)+yellow*vec3(.7,.264,.042))*speck;
    float axle=mod(x,4.3);
    float track=.72+.28*smoothstep(.28,.77,abs(abs(axle-2.15)-.91));
    float seam=max(band(mod(z,7.)-3.5,.014,az),band(mod(x+2.15,4.3)-2.15,.013,aa));
    float drain=band(x-13.79,.19,aa);
    float slot=step(.3,fract(z*6.));
    vec3 road=vec3(.007,.016,.023)*(.5+.53*grainy)*track+paint*.61;
    road*=1.-.68*seam;
    road*=1.-drain*.81*slot;
    float fresnel=pow(1.-max(0.,view.y),3.);
    float sheen=(.31+.58*fresnel)*(1.-.54*rough)*(.31+.45*grainy);
    vec3 rgb=road+reflected*sheen*(1.-drain*.72);
    rgb+=rain*(vec3(.02,.085,.099)+reflected*.24);
    rgb*=1.-.4*smoothstep(15.,19.,x);
    gl_FragColor=vec4(mix(mist,rgb,exp(-density*density*d*d)),1.);
    #include <colorspace_fragment>
  }
`;


export function createCity(scene,renderer) {
  let state=2147489;
  const roll=()=> ((state=Math.imul(1664525,state)+1013904223|0)>>>0)/4294967296;
  const rnd=(a,b)=>a+(b-a)*roll();
  const pick=a=>a[Math.floor(roll()*a.length)];
  const skyFog = scene.fog?.color || new THREE.Color(0x174469);
  const {texture,rects}=adverts();
  const timer={value:0}, aggregate=asphalt();
  const uniforms = {
    signage:{value:texture}, grain:{value:aggregate},
    clock:timer, mist:{value:skyFog}, density:{value:scene.fog?.density||.012}
  };
  const district = new THREE.Group();
  district.name = '新环路  /  Sector 07';
  const box=[], tube=[], print=[], halo=[], traffic=[];
  const temp = new THREE.Object3D();
  const color = new THREE.Color();
  const blank = [0,0,0,0];
  const vA=new THREE.Vector3(), vB=new THREE.Vector3();
  const up=new THREE.Vector3(0,1,0);
  function save(batch,c,gain,params) {
    temp.updateMatrix(); color.set(c);
    batch.push({matrix:temp.matrix.clone(),tint:[color.r,color.g,color.b,gain],params});
  }
  function add(batch,x,y,z,w,h,l,c,gain=0,ry=0,params=blank) {
    temp.position.set(x,y,z);temp.scale.set(w,h,l);
    temp.rotation.set(0,ry,0);
    save(batch,c,gain,params);
  }
  const block=(...args)=>add(box,...args);
  function beam(ax,ay,az,bx,by,bz,r,c,gain=0,round=false) {
    vA.set(ax,ay,az);vB.set(bx,by,bz);
    temp.position.lerpVectors(vA,vB,.5);
    temp.scale.set(r,vA.distanceTo(vB),r);
    temp.quaternion.setFromUnitVectors(up,vB.sub(vA).normalize());
    save(round?tube:box,c,gain,blank);
  }
  function haze(x,y,z,w,h,c,intensity) {
    color.set(c).multiplyScalar(intensity);
    add(halo,x,y,z,w,h,1,color);
  }
  function batch(rows,geometry,defines={},translucent=false) {
    const attributes=new Float32Array(rows.length*4);
    const config=new Float32Array(rows.length*4);
    const material = new THREE.ShaderMaterial({
      name: 'District / '+Object.keys(defines).join(' '),
      defines, uniforms, vertexShader:blocksVert,fragmentShader:blocksFrag,
      transparent:translucent,depthWrite:!translucent,
      blending:translucent?THREE.AdditiveBlending:THREE.NormalBlending
    });
    const mesh=new THREE.InstancedMesh(geometry,material,rows.length);
    rows.forEach((r,i)=>{
      mesh.setMatrixAt(i,r.matrix);
      attributes.set(r.tint,i*4);config.set(r.params,i*4);
    });
    geometry.setAttribute('tint',new THREE.InstancedBufferAttribute(attributes,4));
    geometry.setAttribute('settings',new THREE.InstancedBufferAttribute(config,4));
    mesh.frustumCulled=false;
    district.add(mesh);
    rows.length=0;
  }
  function vapor(x,y,z,w,h,c,intensity){
    color.set(c).multiplyScalar(intensity);
    add(halo,x,y,z,w,h,1,color,0,0,[1,x*.13+z*.39,0,0]);
  }
  const coal=0x101c29, steel=0x324556, nickel=0x4a5f6c, black=0x060c17;
  const orange=0xff3d0c, amber=0xff8b24, cyan=0x05deff, ice=0x8ff9ff, red=0xff1326, violet=0x753bff;
  const panels = [0x142841,0x13243a,0x172638,0x1e3241,0x162634,0x243951];
  const lamps = [orange,orange,cyan,ice,amber,red,cyan];
  const signLight=[cyan,orange,amber,cyan,0xff186a,ice,red,violet,cyan,cyan,orange,cyan,cyan,red,orange,0x2271ff,red,cyan];
  const halfPI=Math.PI/2;

  function sign(id,x,y,z,w,h,angle=0,brightness=1.9,both=false) {
    block(x,y,z,w+.29,h+.27,.33,black,0,angle);
    const a=Math.sin(angle), b=Math.cos(angle);
    add(print,x+a*.178,y,z+b*.178,w,h,1,0xffffff,brightness,angle,rects[id]);
    if(both)add(print,x-a*.178,y,z-b*.178,w,h,1,0xffffff,brightness,angle+Math.PI,rects[id]);
    for(let d of [-1,1]){
      block(x+b*d*(w*.5+.098),y,z-a*d*(w*.5+.098),.07,h+.16,.37,steel,0,angle);
      block(x,y+d*(h*.5+.035),z,w+.2,.045,.37,signLight[id],.88,angle);
    }
    const glowW=Math.max(w*2.75,6);
    haze(x+a*.55,y,z+b*.55,glowW,h*2.41,signLight[id],brightness*.057);
    if(both)haze(x-a*.55,y,z-b*.55,glowW,h*2.41,signLight[id],brightness*.057);
  }
  function tower(x,z,w,l,h,far=false){
    if(Math.abs(z)<73 && Math.abs(x)>20) x=Math.sign(x)*Math.max(Math.abs(x),21.1+w*.5);
    if(Math.abs(x)<12 && Math.abs(z)>64) h=14+Math.abs(x)*1.4;
    const c=pick(panels), accent=pick(lamps),seed=roll();
    block(x,h*.5,z,w,h,l,c,0,0,[rnd(.39,1.13),seed,rnd(.65,1.14),0]);
    const top=h+rnd(1.2,5.4);
    block(x,(h+top)*.5,z,w*.8,top-h,l*.83,coal);
    block(x,h,z,w+.35,.49,l+.47,steel);
    if(seed>.54){
      block(x,h-.32,z,w+.44,.14,l+.55,accent,2.64);
      block(x,h-1.,z,w+.44,.08,l+.54,accent,1.9);
    }
    const sx=-Math.sign(x)||1,sz=-Math.sign(z)||1;
    for(let s of [-1,1]){
      const xx=x+s*(w*.5);
      block(xx,h*.5,z+sz*l*.5,.46,h,.52,coal);
      if(seed>.45) block(xx,h*.55,z+sz*(l*.5+.27),.123,h*.86,.1,accent,1.48);
      if(!far)block(x+sx*w*.5,h*.5,z+s*l*.28,.58,h,.67,steel);
    }
    for(let t=0;t<2;t++){
      const xx=x+rnd(-.32,.32)*w,zz=z+rnd(-.34,.34)*l;
      const aH=rnd(3.8,15.5);
      block(xx,top+aH*.5,zz,.24,aH,.24,steel);
      block(xx,top+aH*.24,zz,.64,aH*.48,.64,coal);
      block(xx,top+aH,zz,.26,.45,.26,red,4,0,[-1,roll(),0,0]);
    }
    if(!far){
      for(let yy=13;yy<h-6;yy+=10.4){
        block(x,yy,z,w+.67,.84,l+.57,coal);
        block(x,yy+.52,z,w+.62,.055,l+.51,steel);
        const t=roll();
        if(t>.39)block(x,yy-.47,z,w+.5,.12,l+.64,t>.86?accent:cyan,1.51);
      }
    }
  }
  // Tiers of setbacks leave the lightest sliver of skyline at street centre.
  for(let side of [-1,1]){
    for(let row=0;row<3;row++){
      for(let z=-135;z<120;z+=16+rnd(0,4)){
        tower(side*(32+row*22+rnd(-3,5)),z,rnd(12,24),rnd(13,21),rnd(33,68)+row*17,row>0);
      }
    }
    for(let x=-65;x<65;x+=16){
      tower(x,side*111-11,rnd(13,20),rnd(10,20),rnd(35,107),true);
      if(Math.abs(x)>6)tower(x,side*rnd(68,98)-10,rnd(10,17),rnd(10,14),rnd(25,86));
    }
    tower(-side*2,side*88-12,13,12,side<0?38:27);
    for(let z=-88;z<=66;z+=16) tower(side*27,z,11.9,15.87,rnd(21,40));
  }
  // Shopfronts, roller doors, projecting ledges, maintenance ducts and service alleys.
  for(let s of [-1,1]){
    block(s*22,-.21,-10,7.2,.87,155,steel);
    block(s*18.43,.125,-10,.14,.25,154,nickel);
    block(s*18.51,.028,-10,.08,.046,152,cyan,1.57);
    for(let i=0;i<14;i++){
      const z=i*10-74, front=rnd(19.77,20.37);
      const c=pick(panels),light=pick(lamps);
      const top=rnd(10.7,15.76);
      block(s*(front+2),top*.5,z,4,top,9.88,c);
      block(s*(front+1),top+4.3,z,2.75,8.6,9.2,c,0,0,[.53,roll(),.95,0]);
      block(s*(front-.27),top,z,1.35,.55,10,coal);
      block(s*(front-.95),top-.33,z,.07,.097,9.96,light,2.96);
      block(s*(front-.48),4.42,z,1.96,.5,10,steel);
      block(s*(front-1.4),4.18,z,.148,.13,9.89,light,2.96);
      block(s*(front-.5),7.54,z,1.14,.41,9.6,coal);
      // Recessed tiled glazing at street level.
      block(s*(front-.073),2.18,z,.147,3.79,8.82,black);
      for(let j=-2;j<=2;j++){
        const zz=z+j*1.68;
        const lit=roll()>.3;
        block(s*(front-.158),2.15,zz,.06,3.39,1.48,lit?0x002538:coal,lit?.78:0);
        if(lit){
          block(s*(front-.21),2.85,zz,.07,.71,1.44,light,.53);
          block(s*(front-.24),2.07,zz,.064,.16,1.42,black);
          for(let g=0;g<4;g++)block(s*(front-.27),2.52+g*.188,zz,.09,.094,1.5,coal);
          block(s*(front-.25),2.83,zz-.37,.14,.87,.07,coal);
          block(s*(front-.25),2.83,zz+.37,.14,.87,.07,coal);
        } else {
          for(let g=0;g<5;g++)block(s*(front-.21),1.92+g*.321,zz,.124,.115,1.42,steel);
        }
        block(s*(front-.24),2.22,zz-.79,.28,3.64,.089,nickel);
        if(lit)block(s*(front-.205),3.76,zz,.086,.22,1.56,light,1.74);
      }
      for(let j=0;j<3;j++)block(s*(front-.25),.79+j*.4,z,.124,.09,8.78,coal);
      const pillar=s*(front-.5);
      block(pillar,4.31,z-4.74,1.13,8.53,.73,c);
      block(pillar,1.07,z-4.74,1.26,1.74,.94,steel);
      block(pillar-s*.64,2.65,z-4.74,.053,1.31,.27,light,2.8);
      const shops=[11,13,10,15,17,11,10,13,15,10,11,13,17,15];
      const shop=shops[s===1?i:13-i];
      const marquee=z+rnd(-1.27,1.27);
      if((i+s)%4!==0)sign(shop,s*(front-.65),5.96,marquee,5.87,2.28,-s*halfPI,.96);
      else {
        block(s*(front-.34),5.93,z,.63,1.94,8.73,black);
        for(let j=0;j<7;j++)block(s*(front-.7),5.24+j*.23,z,.166,.061,7.74,j===0?light:steel,j===0?1.6:0);
      }
      if((i+s)%3===1){
        // Industrial service pods, held above the pavement on braced outriggers.
        const pod=s*18.84;
        block(pod,8.47,z,.73,6.98,1.22,steel);
        block(pod-s*.43,8.42,z,.18,6.17,.9,black);
        for(let j=0;j<6;j++)block(pod-s*.55,5.83+j*.97,z,.28,.69,.66,coal);
        block(pod-s*.76,8.28,z,.14,3.05,.14,light,2.36);
        beam(pod,8.34,z-.25,pod,4.67,z-3.73,.36,steel);
        beam(pod,8.34,z+.25,pod,4.67,z+3.73,.36,steel);
        vapor(s*16.89,1.1,z+2.7,10.71,7.22,ice,.176);
      }
      if(i%3===0) {
        const x=s*18.15;
        for(let j=0;j<4;j++) beam(x,7.49+j*.32,z-4.93,x,7.49+j*.32,z+4.93,.205,j===2?steel:coal,0,true);
        for(let k=-2;k<=2;k++) block(x,7.98,z+k*2.21,.37,1.62,.17,nickel);
        vapor(s*18.52,10.54,z,8.48,7.8,0x8ad0ea,.14);
      }
      if(i%2===0){
        block(s*18.98,1.32,z+.55,.69,2.2,1.46,black);
        block(s*18.56,1.64,z+.55,.13,.91,1.29,light,.75);
        for(let k=0;k<5;k++) block(s*18.47,1.33+k*.15,z+.55,.049,.064,1.3,coal);
        block(s*18.55,.84,z+.55,.1,.2,1.19,steel);
      }
      haze(s*(front-1.77),3.78,z,9.9,7.5,light,.18);
      if(i%3===1)sign(i===4?9:pick([2,5,6,7]),s*(front-.81),14.37,z,3.48,12.43,-s*halfPI,1.22);
      if(i%3!==1){
        // Each bay gets a different grouping of ducts, vents and service grilles.
        const duct=s*(front-.63);
        for(let k=0;k<3;k++){
          const dz=z-3.12+k*.57;
          beam(duct,7.7,dz,duct,21.86+k*.33,dz,.426-k*.089,k===0?steel:nickel,0,true);
          for(let yy=8;yy<20;yy+=3.31)block(duct,yy,dz,.48,.15,.47,coal);
        }
        for(let j=0;j<4;j++){
          let yy=8.88+j*1.31;
          block(duct,yy,z+2.11,1.13,1.2,3.14,coal);
          for(let k=-1;k<=1;k++)block(duct-s*.61,yy+k*.304,z+2.11,.153,.13,3.12,steel);
          block(duct-s*.64,yy,z+3.49,.109,.09,.18,amber,2.1);
        }
        if(i%3===2)sign(pick([0,2,4,5]),s*(front-1.46),10.08,z-.49,1.5,5.3,-s*.35,1.05,true);
      }
      // Low crash rail and regularly spaced running lights.
      for(let k=0;k<4;k++){
        const zz=z-3.75+k*2.5;
        block(s*18.65,.64,zz,.17,1.22,.13,steel);
        block(s*18.65,.99,zz,.25,.11,.23,k%2===0?amber:ice,2.14);
      }
      block(s*18.65,1.18,z,.114,.12,10,steel);
      block(s*18.65,.7,z,.105,.13,10,steel);
      if(i%2===0) {
        // Cantilever roof lamps.
        block(s*18.57,4.89,z,.18,9.72,.18,steel);
        beam(s*18.57,8.76,z,s*15.57,10.36,z,.22,steel);
        beam(s*18.57,8.03,z,s*16.36,9.9,z,.105,coal);
        block(s*14.67,10.36,z,2.32,.284,.48,coal);
        block(s*14.67,10.17,z,2.28,.12,.334,ice,3.02);
        haze(s*14.67,10.03,z,6.42,3.64,cyan,.44);
      }
    }
  }
  // Hanging neon totems are deliberately asymmetric. Width leaves open sight lines.
  function totem(id,s,z,w,h,bottom,dist,direction=1){
    const x=s*dist, y=bottom+h*.5;
    const angle=(direction<0?Math.PI:0)-s*direction*.237;
    for(let k of [.12,.88]){
      block(s*(dist+20)*.5,bottom+h*k,z,20-dist,.23,.35,steel);
      beam(s*20,bottom+h*k+1.6,z,x,bottom+h*k,z,.14,steel);
    }
    sign(id,x,y,z,w,h,angle,id===1?1.83:id===8?1.88:1.58,true);
    block(x-s*(w*.5+.21),y,z-.13,.1,h+.6,.14,signLight[id],2.98,angle);
  }
  totem(0,-1,-9.5,3.12,11.16,5.18,15.55);
  totem(1,1,-13.64,3.38,12.65,5.14,15.48);
  totem(2,-1,-26.4,2.42,9.21,4.9,15.88);
  totem(8,-1,-41.6,10.23,19.66,10.84,15.3);
  totem(3,1,-35.66,2.52,9.9,4.6,16.12);
  totem(9,1,-53.7,7.48,16.21,15.24,16.3);
  totem(6,-1,-68.8,3.4,13.61,24.38,13.1);
  totem(5,1,-70.6,4.52,16.17,16.3,17.4);
  totem(6,-1,10.7,2.47,9.48,5,16.53,-1);
  totem(4,1,3.35,2.49,10.21,5.8,16.17,-1);
  totem(3,-1,23.4,3.62,14.27,6.2,14.9,-1);
  totem(8,1,24.4,7.12,14.7,9,16.53,-1);
  totem(1,-1,43,3.77,15.1,8.71,14.1,-1);
  totem(0,1,40.3,3.58,14.68,4.36,15.4,-1);


  function bridge(z,y,face,wide=true){
    const light=face>0?orange:cyan;
    block(0,y,z,45,1.16,4.61,coal);
    for(let d of [-1,1]){
      let zz=z+2.28*d;
      block(0,y-.46,zz,45,.64,.52,steel);
      block(0,y-.85,zz,45,.105,.26,light,3.18);
      block(0,y+.38,zz,45,.138,.35,nickel);
      for(let n=-6;n<=6;n++){
        const x=n*3.43;
        block(x,y+1.25,zz,.11,1.82,.18,steel);
        block(x,y+2,zz,.29,.29,.26,amber,2.54);
        if(wide)beam(x,y+2,zz,x+3.43,y+.48,zz,.11,steel);
        block(x,y-.67,z,.217,.42,4.42,coal);
        if(n%2===0){
          block(x,y-.84,zz-d*.75,1.98,.125,.35,ice,2.55);
          haze(x,y-.86,zz+d*.42,7,3.14,light,.19);
        }
      }
      block(0,y+2,zz,45,.136,.14,steel);
      block(0,y+1.29,zz,45,.064,.09,steel);
      block(d*14,y*.5,z,2.48,y,3.53,coal);
      block(d*14,y*.5,z+face*1.8,.22,y-.72,.18,light,1.98);
      beam(d*14,y-4.1,z,d*10,y-.63,z,1.16,steel);
    }
    if(wide){
      sign(face>0?12:14,-9*face,y+.83,z+face*2.95,6.88,2.84,face>0?0:Math.PI,1.73);
      sign(16,8.25*face,y+.83,z+face*2.95,6.88,2.84,face>0?0:Math.PI,1.56);
    }
  }
  bridge(-60,13.2,1);
  bridge(38,13.8,-1);
  bridge(-87,24.76,1,false);
  // Air-traffic control spires recede into the distant downpour.
  for(let s of [-1,1]){
    const z=s*107-10,x=s*2;
    block(x,21,z,4.8,42,5.4,coal,0,0,[.97,.23,1.26,0]);
    block(x,42.31,z,5.81,1.2,6.24,nickel);
    block(x,42.96,z,5.92,.235,6.42,cyan,3.21);
    block(x,46,z,2.54,6,2.62,coal);
    block(x,52,z,.36,12,.37,steel);
    block(x,58.2,z,.48,.46,.43,orange,4.96,0,[-1,.1,0,0]);
    for(let d of [-1,1]){
      block(x+d*2.3,32.5,z-s*2.75,.152,18,.33,cyan,1.68);
      vapor(d*7,3,s*43-11,29,13,0x7affea,.278);
      vapor(d*12,2.2,s*25-14,15,6.3,0x7ad4ff,.11);
    }
  }
  // Multiplexed overhead power and tram catenaries.
  for(let z of [-48.1,-22.38,-2.17,15.7,30.8]){
    const height=z===-22.38?25.7:rnd(16,21)+1.17;
    const slope=rnd(-3.5,3.5);
    const sag=rnd(1.8,4.5);
    const yaw=rnd(-2,4.8);
    for(let j=0;j<4;j++){
      const dip=sag*(1+j*.119), width=.037+(j===0?.063:0);
      const Y=t=>height+slope*t-Math.sin(Math.PI*t)*dip+j*.36;
      const Z=t=>z+yaw*t+j*.25;
      for(let step=0;step<16;step++){
        const t=step/16,t1=t+.0625;
        beam(-20+40*t,Y(t),Z(t),-20+40*t1,Y(t1),Z(t1),width,black);
        if(!j && step%2===1){
          block(-20+40*t,Y(t),Z(t),.24,.38,.32,coal);
          block(-20+40*t,Y(t)-.17,Z(t),.21,.1,.33,amber,2.7);
        }
      }
    }
  }
  // Separate lane and phase per air taxi, updated on the GPU.
  for(let i=0;i<23;i++){
    const dir=i%2===1?1:-1;
    const z=pick([-68,-49,-22,8,34,69]);
    const y=(z===-22||z===8)?rnd(24,39):rnd(17,33);
    const params=[0,rnd(0,64),0,dir*rnd(6.1,12.4)];
    const car=(x,dy,dz,w,h,l,c,gain=0)=>add(traffic,x*dir,y+dy,z+dz,w,h,l,c,gain,0,params);
    car(0,0,0,3.71,.61,1.63,pick(panels));
    car(-.43,.5,0,2.18,.54,1.41,black);
    car(-.34,.84,0,1.57,.19,1.3,steel);
    car(1.8,.07,0,.26,.156,1.67,ice,4.88);
    for(let side of [-1,1]){
      car(-1.87,.03,.65*side,.17,.25,.39,red,5.5);
      car(-3.17,.03,.65*side,2.48,.071,.09,orange,2.45);
      car(.29,-.25,.79*side,2.88,.08,.18,cyan,2.2);
    }
  }
  batch(box,new THREE.BoxGeometry());
  batch(tube,new THREE.CylinderGeometry(.5,.5,1,8,1,true));
  batch(print,new THREE.PlaneGeometry(),{POSTER:1});
  batch(traffic,new THREE.BoxGeometry(),{VEHICLES:1});
  batch(halo,new THREE.PlaneGeometry(),{HALO:1},true);
  scene.add(district);

  // The reflected city shares all meshes, materials and buffers. This second
  // view excludes the moving combatants and gameplay effects by construction.
  const mirrorScene=new THREE.Scene();
  mirrorScene.background=skyFog;
  const reflectionRoot = district.clone();
  reflectionRoot.scale.y=-1;
  mirrorScene.add(reflectionRoot);
  const hdr=renderer.extensions.has('EXT_color_buffer_float');
  const mirror=new THREE.WebGLRenderTarget(640,360,{type:hdr?THREE.HalfFloatType:THREE.UnsignedByteType});
  const carpet=new THREE.Mesh(new THREE.PlaneGeometry(61,260),new THREE.ShaderMaterial({
    uniforms:{...uniforms,reflection:{value:mirror.texture}},
    vertexShader:streetVert,fragmentShader:streetFrag
  }));
  carpet.name='Rain-soaked arterial';
  carpet.rotation.x=-Math.PI/2;
  carpet.position.z=-10;
  carpet.onBeforeRender=(r,base,camera)=>{
    const target=r.getRenderTarget(), shadow=r.shadowMap.autoUpdate, xr=r.xr.enabled;
    r.shadowMap.autoUpdate=false;
    r.xr.enabled=false;
    r.setRenderTarget(mirror);
    r.state.buffers.depth.setMask(true);
    if(!r.autoClear)r.clear();
    r.render(mirrorScene,camera);
    r.setRenderTarget(target);
    r.xr.enabled=xr; r.shadowMap.autoUpdate=shadow;
  };
  scene.add(carpet);
  return {
    update(dt,time,playerPosition){
      timer.value=time;
    }
  };
}
