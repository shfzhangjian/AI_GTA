#pragma once
#include "SprintRace.h"
namespace Sprint {
using Color=unsigned;
constexpr Color Milk=0xfff5dc, White=0xffffff, Ink=0x162344, Blue=0x1661ce, Aqua=0x19dfde, Lime=0xc2ff35, Gold=0xffb322, Red=0xff4829, Rose=0xff426e;
struct V {
    float x,y,z;
    V operator+(V a)const{return {x+a.x,y+a.y,z+a.z};}
    V operator-(V a)const{return {x-a.x,y-a.y,z-a.z};}
    V operator*(float f)const{return {x*f,y*f,z*f};}
    V cross(V a)const{return {y*a.z-z*a.y,z*a.x-x*a.z,x*a.y-y*a.x};}
    float len()const{return sqrtf(x*x+y*y+z*z);}
};
struct Q{
    float x=0,y=0,z=0,w=1;
    Q operator*(Q b)const{return {
        w*b.x+x*b.w+y*b.z-z*b.y,w*b.y+y*b.w+z*b.x-x*b.z,
        w*b.z+z*b.w+x*b.y-y*b.x,w*b.w-x*b.x-y*b.y-z*b.z};}
    V turn(V p)const{V v{x,y,z};V t=v.cross(p)*2;return p+t*w+v.cross(t);}
};
inline Q rx(float a){return {sinf(a*.5f),0,0,cosf(a*.5f)};}
inline Q ry(float a){return {0,sinf(a*.5f),0,cosf(a*.5f)};}
inline Q rz(float a){return {0,0,sinf(a*.5f),cosf(a*.5f)};}
enum Shape {Box,Ball,Tube,Cone,Cushion,Rock,Barrel};
struct Piece {V p,s;Q q;float rgb,shape;};
static_assert(sizeof(Piece)==12*sizeof(float),"Preview instance stride");
struct Batch {
    Piece* data;
    int max,n=0;
    V origin{};Q axis{};
    void at(V p,Q q={}){origin=p;axis=q;}
    void put(Shape type,Color col,V p,V size,Q q={}){
        if(n<max)data[n++]={origin+axis.turn(p),size,axis*q,float(col),float(type)};
    }
    void box(Color c,V p,V s,Q q={}){put(Box,c,p,s,q);}
    void ball(Color c,V p,V s,Q q={}){put(Ball,c,p,s,q);}
    void soft(Color c,V p,V s,Q q={}){put(Cushion,c,p,s,q);}
    void rock(Color c,V p,V s,Q q={}){put(Rock,c,p,s,q);}
    void tube(Color c,V p,float w,float h,Q q={}){put(Tube,c,p,{w,h,w},q);}
    void cone(Color c,V p,float w,float h,Q q={}){put(Cone,c,p,{w,h,w},q);}
    void line(Color c,V a,V b,float w,Shape type=Tube,float depth=0){
        V u=b-a;float len=u.len();if(len<.0001f)return;u=u*(1/len);
        float t=sqrtf(maxf(0,2+2*u.y));
        Q q=t<.001f?rx(Pi):Q{u.z/t,0,-u.x/t,t*.5f};
        put(type,c,(a+b)*.5f,{w,len,depth>0?depth:w},q);
    }
};
struct Random {
    unsigned state;
    float get(){state=1664525u*state+1013904223u;return float(state>>8)*(1.f/16777216);}
};
constexpr Color Teal=0x027984,Scarlet=0xff572e,Charcoal=0x182e49,Cement=0xc1d4df;
inline void architecture(Batch& b,const Block& a){
 float w=a.w,l=a.l,y=a.top;
 b.at({a.x,y,-a.d});
 if(a.kind==Bar||a.kind==Arch){
  if(a.kind==Bar){
   b.line(Scarlet,{-w*.5f,-.07f,0},{w*.5f,-.07f,0},.105f);
   for(int s=-1;s<=1;s+=2)b.line(Charcoal,{.18f*s,-.07f,0},{.52f*s,-.07f,0},.114f);
  }else{
   b.box(Teal,{0,-.545f,0},{w,1.09f,l});
   b.box(Gold,{0,-1.02f,0},{w,.12f,l+.025f});
   for(int s=-1;s<=1;s+=2)for(int f=-1;f<=1;f+=2)
    b.box(White,{.19f*s,-.55f,f*(l*.5f+.016f)},{.51f,.115f,.03f},rz(.5f*s));
  }
  return;
 }
 if(a.kind==Post){
  b.box(Charcoal,{0,-1.65f,0},{w,3.3f,l});
  b.box(Scarlet,{0,-.175f,0},{w+.03f,.35f,l+.04f});return;
 }
 if(a.kind==Beam){
  b.box(Charcoal,{0,-.16f,0},{w,.32f,l});
  b.box(Gold,{0,-.05f,0},{w+.03f,.1f,l+.03f});return;
 }
 if(a.kind==Wall){
  bool side=l>w;float wide=side?l:w,deep=side?w:l;
  b.at({a.x,y,-a.d},ry(side?Pi*.5f:0));
  b.box(Teal,{0,-.68f,0},{wide,1.29f,deep});
  b.soft(Scarlet,{0,-.085f,0},{wide+.034f,.17f,deep+.04f});
  for(int s=-1;s<=1;s+=2){
   b.box(Milk,{s*wide*.35f,.005f,0},{.18f,.012f,deep+.04f});
   for(int f=-1;f<=1;f+=2)for(int i=0;i<3;i++)b.box(White,{s*(wide*.5f-.29f-i*.23f),-.43f,f*(deep*.5f+.012f)},{.095f,.275f,.023f},rz(-.39f));
  }
  return;
 }
 b.box(y<0?0x97afc0:Cement,{0,-.145f,0},{w,.29f,l});
 b.box(Charcoal,{0,-2.65f,0},{w-.04f,4.99f,l-.04f});
 for(int s=-1;s<=1;s+=2){
  for(int j=0;j<2;j++){float r=j?.24f:.09f;
   Color c=r<.12f?Teal:Milk;
   b.box(c,{s*(w*.5f-r),.006f,0},{.078f,.012f,l-.12f});
   b.box(c,{0,.007f,s*(l*.5f-r)},{w-.12f,.012f,.078f});
  }
  b.box(Gold,{0,-.16f,s*l*.5f},{w,.14f,.035f});
  b.box(Gold,{s*w*.5f,-.16f,0},{.035f,.14f,l});
 }
 for(float t=3;t<w-.5f;t+=3)b.box(0x95aebb,{t-w*.5f,.002f,0},{.018f,.004f,l-.6f});
 for(float t=3;t<l-.5f;t+=3)b.box(0x95aebb,{0,.002f,t-l*.5f},{w-.6f,.004f,.018f});
}
inline void buildWorld(const Race&,Batch& b){
 b.n=0;
 for(auto& a:city)if(a.kind!=Arch&&a.kind!=Bar)architecture(b,a);
 Random rng{4125};
 Color colors[]={0xe9b498,0xa0b6ca,0x6d95af,0xf5e1c1,0x628197};
 for(int k=0;k<4;k++)for(int j=-9;j<=9;j++){
  Q facing=ry(k*Pi*.5f);
  for(int z=0;z<2;z++){
   float high=(z?6:-8)+rng.get()*(z?24:17);
   V origin=facing.turn({j*10.f,high,-44.f-z*33-rng.get()*9});
   b.at(origin,facing);
   b.box(colors[(z+j+12)%5],{0,-23,0},{9.6f,46,10});
   b.box(Milk,{0,-.22f,0},{9.84f,.48f,10.22f});
   for(int i=0;i<(z?12:7);i++){
    b.box(0x284968,{0,-1.94f-i*3.08f,5.02f},{8.76f,1.7f,.09f});
    b.box(0x739cb4,{0,-1.81f-i*3.08f,5.07f},{8.58f,1.16f,.04f});
   }
   for(int i=-2;i<=2;i++)b.box(0xb6c5ce,{i*1.8f,-11,5.13f},{.14f,21,.18f});
   b.box(0x7494a9,{1,.75f,0},{4,1.5f,4});
   if((j+k)%3==0){
    b.tube(Scarlet,{-2,1.7f,1},2.8f,3.5f);b.cone(Charcoal,{-2,3.9f,1},3,.93f);
   }
   if((j+2*k)%7==0){
    b.box(Gold,{0,8,0},{.72f,16,.72f});
    b.box(Gold,{3,15.4f,0},{21,.63f,.8f});
    b.line(Charcoal,{0,16,0},{11,15.68f,0},.09f);
    b.box(Scarlet,{-5,14.66f,0},{1.71f,1.12f,.88f});
   }
  }
 }
 b.at({0,-13,0});b.box(0x3d8bae,{0,0,0},{440,1,440});
}
}
