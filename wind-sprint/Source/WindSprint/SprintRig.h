#pragma once
#include "SprintScenery.h"


namespace Sprint {
namespace Rig {
constexpr float Thigh=.47f,Shin=.455f,Arm=.339f,Forearm=.3f;
enum Bone {
    Root,Hips,Spine,Chest,Neck,Head,
    UpperArmL,LowerArmL,HandL,UpperArmR,LowerArmR,HandR,
    ThighL,CalfL,FootL,ToeL,ThighR,CalfR,FootR,ToeR,
    TailBase,TailMid,TailEnd, BoneCount
};
constexpr int Parent[BoneCount]={-1,0,1,2,3,4, 3,6,7,3,9,10, 1,12,13,14,1,16,17,18, 1,20,21};
constexpr V Bind[BoneCount]={
    {0,0,0},{0,1.02f,0},{0,.145f,0},{0,.175f,0},{0,.267f,0},{0,.274f,-.05f},
    {-.247f,.165f,0},{0,-Arm,0},{0,-Forearm,0},
    {.247f,.165f,0},{0,-Arm,0},{0,-Forearm,0},
    {-.115f,0,0},{0,-Thigh,0},{0,-Shin,0},{0,-.087f,-.138f},
    {.115f,0,0},{0,-Thigh,0},{0,-Shin,0},{0,-.087f,-.138f},
    {0,.008f,.128f},{0,0,.333f},{0,0,.295f}
};
inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
inline V norm(V v){return v*(1/maxf(.000001f,v.len()));}
inline V lerp(V a,V b,float t){return a+(b-a)*t;}
inline Q inv(Q q){return {-q.x,-q.y,-q.z,q.w};}
inline Q qnorm(Q q){
    float k=1.f/sqrtf(q.x*q.x+q.y*q.y+q.z*q.z+q.w*q.w);
    return {q.x*k,q.y*k,q.z*k,q.w*k};
}
inline Q blendQ(Q a,Q b,float w){
    float k=(a.x*b.x+a.y*b.y+a.z*b.z+a.w*b.w)<0?-w:w;
    return qnorm({a.x*(1-w)+b.x*k,a.y*(1-w)+b.y*k,a.z*(1-w)+b.z*k,a.w*(1-w)+b.w*k});
}
// Swing anatomical down onto a measured limb axis, keeping the knee hinge stable.
inline Q downTo(V v){
    v=norm(v);
    if(v.y>.99995f)return rx(Pi);
    return qnorm({-v.z,0,v.x,1-v.y});
}
struct Joint {V p;Q q;};
struct Skeleton {
    Joint joint[BoneCount];
    float visible=0;
    void follow(int i,Q rotation){
        const auto& parent=joint[Parent[i]];
        joint[i]={parent.p+parent.q.turn(Bind[i]),rotation};
    }
    void local(int i,Q q){follow(i,joint[Parent[i]].q*q);}
};
static_assert(sizeof(Skeleton)==sizeof(float)*(7*BoneCount+1),"WASM skeleton packing");
inline Skeleton rest(){
    Skeleton sk{};sk.joint[0]={{0,0,0},{}};
    for(int i=1;i<BoneCount;i++)sk.local(i,{});
    return sk;
}
// Only captured poses feed the body. The same channel decoder drives review and play.
struct Sample { V hip; Q rot[13]; };
inline Sample blend(const Sample& a,const Sample& b,float t){
 Sample result;
 result.hip=lerp(a.hip,b.hip,t);
 for(int i=0;i<13;i++)result.rot[i]=blendQ(a.rot[i],b.rot[i],t);
 return result;
}
inline Sample decode(const Cap::Frame& frame){
 Sample result{};
 auto f=frame.data;
 result.hip={f[0]/4096.f,f[1]/4096.f,0};
 for(int i=0;i<13;i++){
  auto a=f+3+i*4;result.rot[i]=qnorm({float(a[0]),float(a[1]),float(a[2]),float(a[3])});
 }
 return result;
}
inline Sample sample(int m,float u){
 auto clip=Cap::tracks[m];float f=clamp(u)*(clip.n-1);
 int i=int(f);if(i>=clip.n-1)i--;
 return blend(decode(clip.frames[i]),decode(clip.frames[i+1]),f-i);
}
inline Skeleton build(const Sample& m){
 Skeleton sk{};sk.visible=1;
 auto q=m.rot;
 sk.joint[Root]={{},q[0]};sk.joint[Hips]={m.hip,q[0]};
 sk.follow(Spine,q[1]);sk.follow(Chest,q[1]);sk.follow(Neck,q[2]);sk.follow(Head,q[2]);
 for(int i=0;i<2;i++){
  int arm=UpperArmL+i*3,leg=ThighL+i*4;
  sk.follow(arm,q[3+2*i]);sk.follow(arm+1,q[4+2*i]);sk.local(arm+2,{});
  sk.follow(leg,q[7+2*i]);sk.follow(leg+1,q[8+2*i]);
  sk.follow(leg+2,q[11+i]);sk.local(leg+3,{});
 }
 // Nonhuman attachments inherit the captured pelvis.
 sk.local(TailBase,{});sk.local(TailMid,{});sk.local(TailEnd,{});
 return sk;
}
inline void place(Skeleton& sk,V position,Q orientation){
 for(auto& j:sk.joint){j.p=position+orientation.turn(j.p);j.q=orientation*j.q;}
}
inline void plant(Skeleton& sk,int a,V goal,float weight,float upper=Arm,float lower=Forearm){
 auto j=sk.joint;
 V p=j[a].p,delta=lerp(j[a+2].p,goal,weight)-p;
 float len=clamp(delta.len(),absf(upper-lower)+.002f,upper+lower-.001f);
 V dir=norm(delta),pole=j[a+1].p-p;
 V bend=pole-dir*dot(pole,dir);
 if(bend.len()<.001f)return;
 float off=(upper*upper-lower*lower+len*len)/(2*len);
 V e=dir*off+norm(bend)*sqrtf(maxf(0,upper*upper-off*off));
 j[a].q=downTo(e);sk.follow(a+1,downTo(dir*len-e));sk.local(a+2,{});
}
inline Skeleton pose(const Race& r,int id){
 using namespace Cap;
 if(id)return {};
 auto idle=sample(Idle,fract(r.anim/duration(Idle)));
 float phase=fract(r.stride);
 auto walk=sample(Walk,phase);
 auto run=sample(Run,phase);
 Sample travel=blend(walk,run,smooth((r.speed-1.38f)/1.97f));
 if(r.standing>=0&&city[r.standing].kind==Beam)travel=sample(Balance,phase);
 Sample current=blend(idle,travel,r.moveBlend);
 float base=r.y;
 if(r.motion>=0){
  int m=r.motion;
  auto action=sample(m,r.u);
  float factor=smooth(r.u/.114f)*(m==Hang?1:smooth((1-r.u)/.127f));
  if(m==Climb){
   float shift=(r.ty-r.oy)*smooth((r.u-.22f)/.51f);base+=shift;action.hip.y-=shift;
  }
  current=blend(current,action,factor);
 }else if(!r.grounded){
  int clip=r.speed>.85f?Jump:Hop;
  float t=clamp((6.06f-r.vy)/12.12f);
  auto air=sample(clip,mix(clip==Jump?.12f:.27f,clip==Jump?.79f:.75f,t));
  // Capsule flight already carries the measured vertical excursion.
  air.hip.y-=sinf(t*Pi)*(clip==Jump?.46f:.24f);
  current=blend(current,air,smooth(r.airTime/.062f));
 }else if(r.under()||r.low){
  current=sample(Duck,.405f-.114f*cosf(phase*Pi*2));
 }else if(r.land>0){
  float ft=clamp(1-r.land/.158f);
  current=blend(current,sample(Jump,.79f+.21f*ft),1-smooth(ft));
 }
 Skeleton sk=build(current);
 auto j=sk.joint;
 if(r.motion==Roll||r.motion==DiveRoll||r.motion==RoundOff){
  float lift=maxf(0,.345f-j[Head].p.y);
  for(int i=1;i<BoneCount;i++)j[i].p.y+=lift;
 }
 V position{r.x,base,-r.d};Q orientation=ry(-r.heading);
 place(sk,position,orientation);
 if(r.target>=0){
  auto& b=city[r.target];
  if(b.kind==Wall||b.kind==Deck){
   V h=j[Head].p;
   float dx=maxf(0,absf(h.x-b.x)-b.w*.5f),dz=maxf(0,absf(h.z+b.d)-b.l*.5f);
   float edge=sqrtf(dx*dx+dz*dz);
   float lift=maxf(0,b.top+.371f-h.y)*(1-smooth((edge-.06f)/.32f));
   if(lift>0)for(int k=1;k<BoneCount;k++)j[k].p.y+=lift;
  }
  for(int i=0;i<2;i++){
   int arm=UpperArmL+3*i;V p=j[arm+2].p;
   if(r.motion==Hang){
    V goal=position+orientation.turn({i?.255f:-.255f,b.top-.068f-base,-.53f});
    plant(sk,arm,goal,smooth(r.u/.16f));
   }else if(b.kind==Wall||b.kind==Deck){
    int leg=ThighL+4*i;
    V f=j[leg+2].p;
    float dx=maxf(0,absf(f.x-b.x)-b.w*.5f),dz=maxf(0,absf(f.z+b.d)-b.l*.5f);
    float edge=sqrtf(dx*dx+dz*dz);
    if(edge<.19f&&f.y<b.top+.137f){
     Q shoe=j[leg+2].q;
     plant(sk,leg,{f.x,b.top+.137f,f.z},1-smooth(edge/.19f),Thigh,Shin);
     sk.follow(leg+2,shoe);sk.local(leg+3,{});
    }
    V goal{clamp(p.x,b.x-b.w*.5f+.042f,b.x+b.w*.5f-.042f),b.top+.092f,
           clamp(p.z,-b.d-b.l*.5f+.042f,-b.d+b.l*.5f-.042f)};
    float w=1-smooth(((goal-p).len()-.15f)/.24f);
    if(inside(b,p.x,-p.z,.04f)&&p.y<goal.y)w=1;
    if(w>0)plant(sk,arm,goal,w);
   }
  }
 }
 return sk;
}
}
}
