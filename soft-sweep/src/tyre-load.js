import * as T from 'three';

// Vented pneumatic support and rubber casing in parallel. Lengths in mm,
// gauge pressure in kPa, axial load in N. Integrate across the curved crown
// rather than assuming the full tread width is always in contact.
export function suspension(index,s,lip){
  const R=s.radius,load=[1570,1730,1510][index],spring=[22,26,20][index];
  const axle={value:new T.Vector4(R,R,0,0)},rotation={value:new T.Vector2(1,0)};
  const pressureStrips=Array.from({length:16},(_,i)=>s.crown((i+.5)*4));
  function area(height,loss){
    let patch=0;
    for(const r of pressureStrips)patch+=16*Math.sqrt(Math.max(0,(r-loss)**2-height*height));
    return patch;
  }
  const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
  function settle(dt,reset=false){
    const loss=5.45*(1-Math.min(1,s.pressure/s.nominal))**1.14;
    let low=0,high=R-lip-9-loss;
    for(let i=0;i<17;i++){
      const x=(low+high)*.5;
      const support=s.pressure*.001*area(R-loss-x,loss)+spring*x+.0205*x*x*x;
      if(support<load)low=x;else high=x;
    }
    const target=loss+(low+high)*.5;
    if(reset){
      s.drop=target;s.loss=loss;s.sinkSpeed=0;s.dragOffset=0;
    }else{
      // The spindle settles under the load and the viscoelastic footprint
      // lags rotation. Fixed maximum substep keeps even slow devices stable.
      for(let t=dt;t>0;t-=1/180){
        const h=Math.min(t,1/180);
        s.loss+=(loss-s.loss)*(1-Math.exp(-12*h));
        s.sinkSpeed+=((target-s.drop)*301-s.sinkSpeed*29)*h;
        s.drop+=s.sinkSpeed*h;
        const skew=Math.tanh(s.omega*.43)*Math.min(3.6,.64+s.drop*.113);
        s.dragOffset+=(skew-s.dragOffset)*(1-Math.exp(-14*h));
      }
    }
    s.axle=R-s.drop;
    s.patchLength=2*Math.sqrt(Math.max(0,(R-s.loss)**2-s.axle**2));
    s.patchArea=area(s.axle,s.loss);
    axle.value.set(R,s.axle,s.loss,s.dragOffset);
  }
  // World-space sector in, unrotated wheel-local coordinates out. Shared by
  // the hit points, nails, wet film particles and the GPU colour/depth passes.
  function point(theta,z,r,out=new T.Vector3()){
    const a=theta+s.roll,dx=Math.sin(a),dy=Math.cos(a),u=Math.abs(z);
    const k=Math.max(0,Math.min(1,(r-lip)/(R-12-lip)));
    const belt=s.crown(Math.min(u,63))-s.loss;
    const d=-dy*belt-s.axle;
    const push=d>2?d:d<=-2?0:(d+2)**2/8;
    const spread=smooth((u-47)/18)*k;
    const shift=s.dragOffset*smooth(push/6)*k;
    const w=r-s.loss*k;
    const x=dx*w+shift,y=dy*w+k*push;
    const {x:c,y:b}=rotation.value;
    return out.set(c*x-b*y,R+b*x+c*y,z+Math.sign(z)*spread*push*(.165+1.52*(1-k)));
  }
  const glsl=`
    uniform vec4 casingLoad;
    uniform vec2 casingTurn;
    vec3 loadedPoint(vec3 p){
      float R=casingLoad.x;
      vec2 v=vec2(p.x,p.y-R);
      float r=max(.001,length(v));
      float k=clamp((r-${lip.toFixed(2)})/(R-12.-${lip.toFixed(2)}),0.,1.);
      float u=min(abs(p.z),63.);
      float z8=u/63.;z8*=z8;z8*=z8;z8*=z8;
      float belt=R-.00084*u*u-2.36*z8-casingLoad.z;
      float dy=dot(v,vec2(-casingTurn.y,casingTurn.x))/r;
      float d=-dy*belt-casingLoad.y;
      float lift=d>2.?d:pow(max(0.,d+2.),2.)*.125;
      float shift=casingLoad.w*smoothstep(0.,6.,lift);
      v*=1.-casingLoad.z*k/r;
      v+=k*mat2(casingTurn.x,casingTurn.y,-casingTurn.y,casingTurn.x)*vec2(shift,lift);
      float flare=sign(p.z)*smoothstep(47.,65.,abs(p.z))*k*lift*(.165+1.52*(1.-k));
      return vec3(v.x,v.y+R,p.z+flare);
    }
  `;
  function bendMaterial(m){
    const previous=m.onBeforeCompile,cache=m.customProgramCacheKey();
    m.customProgramCacheKey=()=>cache+'-casing-'+index;
    m.onBeforeCompile=function(shader,renderer){
      previous.call(this,shader,renderer);
      shader.uniforms.casingLoad=axle;shader.uniforms.casingTurn=rotation;
      shader.vertexShader=glsl+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        transformed=loadedPoint(transformed);
      `).replace('#include <beginnormal_vertex>',`
        #include <beginnormal_vertex>
        vec3 faceN=normalize(objectNormal);
        vec3 tangentA=normalize(cross(faceN,abs(faceN.z)>.96?vec3(1,0,0):vec3(0,0,1)));
        vec3 tangentB=cross(faceN,tangentA);
        vec3 base=loadedPoint(position);
        objectNormal=normalize(cross(loadedPoint(position+.06*tangentA)-base,
                                     loadedPoint(position+.06*tangentB)-base));
      `);
    };
  }
  const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});
  bendMaterial(depth);
  const materials=new Set();
  for(const m of s.rubber.children){
    if(!m.userData.flexible)continue;
    if(!materials.has(m.material)){bendMaterial(m.material);materials.add(m.material)}
    m.frustumCulled=false;m.customDepthMaterial=depth;
  }
  const local=new T.Vector3();
  function setRoll(angle){
    s.roll=angle;
    const c=Math.cos(angle),b=Math.sin(angle);
    rotation.value.set(c,b);
    s.rubber.rotation.z=-angle;
    s.rubber.position.set(-R*b,s.axle-R*c,0);
    s.rubber.updateMatrix();
    for(const q of s.sites){
      point(q.theta,q.lz,s.crown(q.lz),local);
      q.local.copy(local);local.applyMatrix4(s.rubber.matrix);
      q.x=local.x;q.y=local.y;q.z=local.z;
    }
  }
  for(const q of s.sites){q.lz=q.z;q.local=new T.Vector3()}
  Object.assign(s,{setRoll,surfacePoint:point,settle});
  s.axle=R;s.drop=s.loss=s.dragOffset=0;
  s.floorAt=(x,z)=>{
    const r=s.crown(Math.min(63,Math.abs(z)))-s.loss;
    if(Math.abs(x)>r||Math.abs(z)>s.depth*.5)return 0;
    return s.axle+Math.sqrt(Math.max(0,r*r-x*x));
  };
  setRoll(0);
  return s;
}
