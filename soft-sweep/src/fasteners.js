import * as T from 'three';

// Dimensions are mm. The mounting assembly owns the orientation and moves
// the head by (length - depth) along its local +Y insertion axis.
const orders=[
  ['screw','smooth','rust','bolt','pin'],
  ['bolt','rust','pin','screw','smooth','bolt'],
  ['pin','screw','smooth','bolt','rust','smooth','screw']
];
const sizes={
  // name, length, diameter, exposed shank, lean, azimuth, pitch, cap r, cap h
  screw:['金色螺钉',40,3.32,4.85,.294,-.72,2.84,4.72,2.65],
  smooth:['平头钢钉',30.6,2.46,3.17,.145,1.04,0,3.78,1.28],
  bolt:['六角螺栓',26.8,3.82,2.62,.208,2.91,1.37,5.04,3.52],
  pin:['滚花销钉',14.1,1.78,1.84,.084,-2.37,0,3.12,2.34],
  rust:['锈蚀铁钉',33.8,2.82,5.62,.336,2.03,0,4.23,1.67]
};
export function fastenerSpec(i,index){
  const order=orders[index],kind=order[i%order.length];
  const [name,h,d,reveal,a,phi,step,r,t]=sizes[kind];
  const variation=index===0?0:(i*3+index*2)%5-2+(i>=5?.65:0);
  const length=h+variation*.78,diameter=d+variation*.035;
  return {kind,name,length,diameter,depth:length-reveal-variation*.135,
    angle:a+variation*.013,azimuth:phi+index*.78+i*.138,
    pitch:step?step+variation*.034:0,headRadius:r+variation*.05,headHeight:t+variation*.045};
}

// All geometry belonging to one fastener shares a draw call. The ridges,
// socket walls, bevels and the actual point remain visible after extraction.
const TAU=Math.PI*2;
let grain;
function metalGrain(){
  if(grain)return grain;
  const data=new Uint8Array(256*256);
  let seed=867444;
  for(let i=0;i<data.length;i++){
    seed=Math.imul(1664525,seed)+1013904223|0;
    data[i]=seed>>>24;
  }
  grain=new T.DataTexture(data,256,256,T.RedFormat);
  grain.wrapT=grain.wrapS=T.RepeatWrapping;
  grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipmapLinearFilter;
  grain.generateMipmaps=true;grain.needsUpdate=true;return grain;
}
function metal(spec){
  const rust=spec.kind==='rust';
  const m=new T.MeshStandardMaterial({vertexColors:true,metalness:rust?.62:.86,
    roughness:rust?.63:.32,bumpMap:metalGrain(),bumpScale:rust?.17:.031});
  m.name=spec.name;
  m.customProgramCacheKey=()=>'fastener-finish-v2';
  m.onBeforeCompile=shader=>{
    shader.uniforms.finishKind={value:['smooth','screw','bolt','pin','rust'].indexOf(spec.kind)};
    shader.uniforms.capSize={value:new T.Vector2(spec.headRadius,spec.headHeight)};
    shader.uniforms.metalNoise={value:metalGrain()};
    shader.vertexShader='varying vec3 fastPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      fastPos=position;
    `);
    shader.fragmentShader=`
      varying vec3 fastPos;
      uniform int finishKind;
      uniform vec2 capSize;
      uniform sampler2D metalNoise;
    `+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 fp=fastPos.xz;
      float fr=length(fp);
      vec2 sp=fp+vec2(.47,.89)*fastPos.y;
      float fine=texture2D(metalNoise,sp*.17).r;
      float mottling=texture2D(metalNoise,sp*.024).r;
      float mid=texture2D(metalNoise,sp*.008).r;
      float top=smoothstep(capSize.y-.41,capSize.y,fastPos.y);
      float scratch=sin(131.*fr+mottling*3.)*top;
      float brushed=texture2D(metalNoise,sp*vec2(.28,.019)).r-.5;
      float ox=0.;
      float wear=.12*fine+.14*mottling+.12*brushed+.045*scratch;
      diffuseColor.rgb*=.85+wear;
      if(finishKind==4){
        float flakes=texture2D(metalNoise,vec2(fastPos.y,fp.y-.31*fp.x)*.014).r;
        float corrosion=.33*mid+.28*mottling+.18*fine+.21*flakes;
        ox=smoothstep(.28,.63,corrosion);
        vec3 crust=mix(vec3(.066,.017,.006),vec3(.50,.133,.026),smoothstep(.34,.69,corrosion));
        diffuseColor.rgb=mix(diffuseColor.rgb*.7,crust,ox);
      }else if(finishKind==0){
        // The nail press leaves a diamond pattern on the striking surface.
        vec2 cell=abs(fract(vec2(fp.x+fp.y,fp.x-fp.y)*1.29)-.5);
        float stamp=(1.-smoothstep(.35,.48,max(cell.x,cell.y)))*top;
        diffuseColor.rgb*=1.-.32*stamp*(1.-smoothstep(.77,.95,fr/capSize.x));
      }else if(finishKind==3){
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.49,.27,.11),
          top*smoothstep(.71,.81,mid+.13*fine));
      }
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=clamp(roughnessFactor+.155*(fine-.5)+.24*(mottling-.5)+.29*ox,.17,.96);
    `).replace('#include <metalnessmap_fragment>',`
      #include <metalnessmap_fragment>
      metalnessFactor*=1.-.84*ox;
    `);
  };
  return m;
}

function builder(){
  const positions=[],normals=[],tints=[],uv=[],faces=[];
  function add(g,colour){
    const p=g.attributes.position,n=g.attributes.normal,ix=g.index?.array;
    const base=positions.length/3;
    for(let j=0;j<p.count;j++){
      const x=p.getX(j),y=p.getY(j),z=p.getZ(j);
      positions.push(x,y,z);normals.push(n.getX(j),n.getY(j),n.getZ(j));
      uv.push(.085*(x+.42*y),.085*(z-.62*y));
      const v=typeof colour==='function'?colour(x,y,z,n.getY(j)):colour;
      const shade=(.84+.16*n.getY(j))*(y<0&&y>-1.05?.71:1);
      tints.push(v.r*shade,v.g*shade,v.b*shade);
    }
    for(let k=0;k<(ix?ix.length:p.count);k++)faces.push(base+(ix?ix[k]:k));
    g.dispose();
  }
  function finish(){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setAttribute('color',new T.Float32BufferAttribute(tints,3));
    g.setIndex(faces);g.computeBoundingSphere();
    return g;
  }
  return {add,finish};
}

function spindle(profile,n=36){
  return new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),n);
}
function contour(points){
  const path=new T.Path();
  points.forEach(([x,y],i)=>i?path.lineTo(x,y):path.moveTo(x,y));
  path.closePath();return path;
}
function hex(r){
  return Array.from({length:6},(_,i)=>[r*Math.cos(TAU*i/6),r*Math.sin(TAU*i/6)]);
}
function recessed(spec,b,cap,floor){
  const {kind,headHeight:h,headRadius:r}=spec;
  const bolt=kind==='bolt',pin=kind==='pin';
  const body=new T.Shape();
  const bevel=bolt?.21:pin?.075:.104;
  const inner=r-bevel*(bolt?1.155:1);
  if(bolt){
    hex(inner).forEach(([x,z],i)=>i?body.lineTo(x,z):body.moveTo(x,z));
    body.closePath();
  }else body.absarc(0,0,inner,0,TAU,false);
  const u=.158*r,a=.727*r;
  if(bolt)body.holes.push(contour(hex(r*.496)));
  else if(pin)body.holes.push(contour([[-a,-.47],[a,-.47],[a,.47],[-a,.47]]));
  else body.holes.push(contour([
    [-u,-a],[u,-a],[u,-u*1.65],[u*1.65,-u],[a,-u],[a,u],[u*1.65,u],[u,u*1.65],
    [u,a],[-u,a],[-u,u*1.65],[-u*1.65,u],[-a,u],[-a,-u],[-u*1.65,-u],[-u,-u*1.65]
  ]));
  const base=bolt?.61:h*.48;
  const g=new T.ExtrudeGeometry(body,{depth:h-base-2*bevel,bevelEnabled:true,bevelSize:bevel,
    bevelThickness:bevel,bevelSegments:3,curveSegments:22});
  g.rotateX(-Math.PI*.5);g.translate(0,base+bevel,0);
  const dim=cap.clone().multiplyScalar(.46);
  b.add(g,(x,y,z,ny)=>Math.hypot(x,z)<.8*r&&ny<.49?dim:cap);
  b.add(new T.CylinderGeometry(.79*r,.79*r,.065,32).translate(0,base-.008,0),floor);
  if(!bolt){
    b.add(spindle([[0,0],[r*.52,0],[r*.71,.14],[r*.85,.37],[r*.97,base-.18],
      [r,base-.09],[r*.981,base+.01],[0,base+.01]],44),cap);
  }else{
    // Thin captive washer with a milled edge.
    b.add(spindle([[0,0],[r*.91,0],[r*.993,.12],[r,.24],[r,.46],[r*.967,.59],
      [r*.83,.625],[0,.625]],48),cap.clone().multiplyScalar(.88));
  }
}

// A V-shaped profile follows a continuous helix. Its first turns taper into
// the screwdriver point and its last turns run out under the shoulder.
function thread(spec,b,paint){
  const bolt=spec.kind==='bolt',r=spec.diameter/2,core=r*(bolt?.816:.723),length=spec.length;
  const tip=bolt?.45:4.6;
  const start=-length+tip*.58+spec.pitch*.45,stop=bolt?-.73:-3.42;
  const count=(stop-start)/spec.pitch,N=Math.ceil(count*23);
  b.add(spindle(bolt?[[0,-length],[core*.78,-length],[core,-length+tip],[core,-.38],[r*.87,-.21],[r*.89,.12]]:
    [[0,-length],[core,-length+tip],[core,-3.44],[core+.094,-2.58],[core+.094,-.35],
      [core+.18,-.1],[r,.07]],24),paint.clone().multiplyScalar(.71));
  const v=[],ix=[];
  const profile=[[-.36,-.037],[-.256,.14],[-.052,.98],[.022,1],[.066,.94],[.27,-.054]];
  for(let j=0;j<=N;j++){
    const t=j/N,angle=t*count*TAU;
    const fade=Math.min(1,Math.min(t,1-t)*count*2.3);
    for(let k=0;k<profile.length;k++){
      const [h,rise]=profile[k],y=start+t*(stop-start)+spec.pitch*h;
      const taper=bolt?1:Math.min(1,(y+length)/tip);
      const size=taper*(core+(r-core)*rise*fade);
      v.push(Math.sin(angle)*size,y,Math.cos(angle)*size);
      if(!j||!k)continue;
      const next=j*profile.length+k,prev=next-profile.length;
      ix.push(prev-1,next-1,next,prev-1,next,prev);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);
  g.computeVertexNormals();b.add(g,paint);
}

function plainShaft(spec,b,shaft,cap){
  const {kind,length:l,headRadius:r,headHeight:h}=spec,R=spec.diameter/2;
  const pin=kind==='pin',rust=kind==='rust';
  const profile=[[R,-l+4.9],[R,-6.7]];
  const steps=pin?12:5;
  for(let j=0;j<steps;j++){
    const y=-6.48+j*5.6/steps;
    profile.push([R,y],[R*(pin?1.084:1.035),y+.14],[R,y+.23]);
  }
  profile.push([R,-.51],[R+.21,-.07],[R+.24,.09]);
  b.add(spindle(profile,22),shaft);
  // Four planar facets form the cold-forged tip.
  const tip=new T.CylinderGeometry(R,0,4.96,4,1,false).translate(0,-l+2.48,0);
  tip.computeVertexNormals();b.add(tip,shaft);
  if(pin)return;
  const body=spindle([[0,0],[r*.65,0],[r*.92,.13],[r,.25],[r,h-.28],
    [r*.96,h-.11],[r*.89,h-.032],[r*.55,h],[0,h]],52);
  if(rust){
    const p=body.attributes.position;
    let top=0;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),z=p.getZ(i),a=Math.atan2(z,x),y=p.getY(i);
      const warp=.94+.033*Math.cos(a*3)+.021*Math.sin(9*a)+.009*Math.sin(16*a);
      const dent=.068*(Math.sin(2*x+z)+Math.cos(z*1.6+x*.32)+2);
      const py=y>h*.64?y-dent:y;
      p.setXYZ(i,x*warp,py,z*warp);top=Math.max(top,py);
    }
    body.scale(1,h/top,1);body.computeVertexNormals();
  }
  b.add(body,cap);
}

export function buildFastener(nail,spec,col={}){
  const b=builder(),kind=spec.kind;
  const cap=new T.Color(({screw:0xe9b74d,smooth:0xc4d0d6,bolt:0x8395a3,
    pin:0xc44d35,rust:0x795744})[kind]);
  const dark=(col.black?.color||new T.Color(0x111515)).clone().multiplyScalar(.44);
  const steel=new T.Color(0x929da5);
  if(spec.pitch>0)thread(spec,b,cap);
  else plainShaft(spec,b,kind==='rust'?cap:steel,cap);
  if(kind==='bolt'||kind==='screw'||kind==='pin')recessed(spec,b,cap,dark);
  const mesh=new T.Mesh(b.finish(),metal(spec));
  mesh.name=spec.name;nail.add(mesh);
  return nail;
}
