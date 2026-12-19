#pragma once
#include "SprintSkin.h"
namespace Sprint {
// The continuous skinned body is rendered separately. Rigid parts follow
// sockets on exactly the same pose, including the ankle, toe and hand.
inline void gear(Batch& b,const Rig::Skeleton& sk,int id,float t,int* sockets=nullptr){
    using namespace Rig;
    const auto [coat,fur,cloth,scarf,shoe]=kit(id);
    int previous=Root,mark=b.n;
    auto flush=[&](){if(sockets)while(mark<b.n)sockets[mark++]=previous;};
    auto socket=[&](int bone){flush();previous=bone;b.at(sk.joint[bone].p,sk.joint[bone].q);};
    for(int side=-1;side<=1;side+=2){
        int foot=side==1?FootR:FootL;
        socket(foot);
        b.soft(shoe,{0,.004f,-.047f},{.202f,.148f,.326f});
        b.soft(Milk,{0,-.062f,-.028f},{.216f,.077f,.279f});
        b.soft(cloth,{0,-.101f,-.028f},{.205f,.036f,.26f});
        b.soft(scarf,{0,-.008f,.108f},{.157f,.055f,.026f});
        for(int j=0;j<3;j++)b.soft(Milk,{0,.063f,-.029f-j*.039f},{.155f,.032f,.018f});
        socket(foot+1);
        b.soft(shoe,{0,.078f,-.029f},{.202f,.111f,.143f});
        b.soft(Milk,{0,.014f,-.029f},{.217f,.068f,.162f});
        b.soft(scarf,{0,-.02f,-.029f},{.185f,.024f,.143f});
        socket(side==1?HandR:HandL);
        b.soft(Ink,{0,-.029f,0},{.149f,.191f,.154f});
        b.ball(fur,{-side*.063f,-.011f,-.046f},{.073f,.116f,.077f});
        b.soft(scarf,{side*.067f,-.032f,0},{.018f,.048f,.09f});
    }
    socket(Chest);
    b.soft(White,{0,.03f,-.138f},{.318f,.354f,.104f});
    b.soft(shoe,{0,.016f,.166f},{.348f,.372f,.15f});
    b.soft(coat,{0,.044f,.21f},{.316f,.281f,.115f});
    for(int i=0;i<2;i++){
        b.box(i?0xf7502c:0xff7b19,{.028f-i*.047f,.089f-i*.081f,-.20f},{.068f,.14f,.018f},rz(.56f));
        b.box(Milk,{-.026f+i*.046f,.092f-i*.082f,.272f},{.071f,.147f,.014f},rz(-.56f));
    }
    socket(Neck);
    b.ball(scarf,{0,-.03f,0},{.582f,.174f,.48f});
    // Secondary cloth motion trails the runner independently of the spine.
    V start=b.origin+b.axis.turn({.17f,-.035f,.138f});
    b.at(start,sk.joint[Root].q);
    for(int j=0;j<2;j++){
        V last{};
        for(int i=1;i<=6;i++){
            V next{(.055f+.016f*j)*i,i*(.01f-.024f*j)+.046f*sinf(t*8-i*.63f),i*.116f};
            b.line(j?0x07acbe:scarf,last,next,.088f,Box,.029f);last=next;
        }
    }
    socket(Head);
    int begin=b.n;
    b.ball(fur,{0,0,0},{.917f,.793f,.805f});
    b.ball(coat,{0,.042f,.059f},{.916f,.741f,.725f});
    for(int side=-1;side<=1;side+=2){
        Q ear=rz(-.42f*side);
        V a{side*.326f,.385f,.013f};
        b.put(Cone,Ink,a,{.38f,.588f,.28f},ear);
        b.put(Cone,fur,a+V{0,-.03f,-.026f},{.407f,.474f,.29f},ear);
        b.put(Cone,0xffb693,a+V{side*.018f,.023f,-.094f},{.271f,.332f,.168f},ear);
        b.ball(Milk,{side*.227f,-.113f,-.237f},{.43f,.338f,.264f},rz(side*.32f));
        b.put(Cone,Milk,{side*.433f,-.083f,-.177f},{.193f,.22f,.217f},rz(-side*1.05f));
        float eye=1-.92f*smooth((sinf(t*1.9f)-.974f)/.026f);
        b.ball(Ink,{side*.172f,-.04f,-.373f},{.091f,.139f*eye,.061f},ry(-side*.35f));
        b.ball(White,{side*.162f,-.011f,-.402f},{.028f*eye,.036f*eye,.017f*eye});
        b.soft(Ink,{side*.196f,.20f,-.267f},{.38f,.225f,.198f},ry(-side*.42f)*rz(.15f*side));
        b.soft(0x009aac,{side*.206f,.204f,-.307f},{.314f,.168f,.16f},ry(-side*.42f)*rz(.15f*side));
        b.soft(Aqua,{side*.207f,.227f,-.33f},{.262f,.109f,.133f},ry(-side*.42f)*rz(.15f*side));
        b.soft(White,{side*.18f,.229f,-.397f},{.059f,.12f,.028f},ry(-side*.43f)*rz(-.44f));
        b.tube(Ink,{side*.446f,.05f,0},.24f,.07f,rz(Pi*.5f));
        b.tube(scarf,{side*.483f,.05f,0},.164f,.032f,rz(Pi*.5f));
    }
    b.ball(Milk,{0,-.184f,-.314f},{.436f,.272f,.293f});
    b.soft(Ink,{0,-.124f,-.454f},{.142f,.095f,.083f});
    for(int side=-1;side<=1;side+=2)
        b.ball(Ink,{side*.037f,-.213f,-.451f},{.09f,.017f,.012f},rz(side*.32f));
    b.put(Tube,Ink,{0,.114f,0},{.91f,.094f,.802f},rx(.13f));
    b.put(Cone,coat,{-.045f,.396f,-.066f},{.25f,.245f,.174f},rz(.57f));

    flush();
    for(int i=begin;i<b.n;i++){
        auto& item=b.data[i];
        item.p=b.origin+(item.p-b.origin)*.79f;
        item.s=item.s*.79f;
    }
}
struct Camera {V eye,target;float fov,roll;};
inline Camera view(const Race& race,float aspect){
 float zoom=clamp(1.12f-aspect),a=race.yaw;
 V center{race.x,race.camY+1.32f,-race.d};
 V back{-sinf(a)*cosf(race.pitch),sinf(race.pitch),cosf(a)*cosf(race.pitch)};
 float distance=4.34f+1.36f*zoom+.24f*clamp(race.speed/6);
 for(float f=.65f;f<distance;f+=.13f){
  V c=center+back*f;bool blocked=false;
  for(auto& b:city)if(b.kind!=Arch&&b.kind!=Bar&&c.y<b.top+.13f&&c.y>b.low-.13f&&inside(b,c.x,-c.z,.15f)){blocked=true;break;}
  if(blocked){distance=maxf(.76f,f-.19f);break;}
 }
 return {center+back*distance,center,57+5*zoom,0};
}
inline void buildFrame(const Race& race,Batch& b,Rig::Skeleton* out){
 b.n=0;out[1]=out[2]={};
 // Cull a beam when it crosses the view after the player has passed beneath it.
 for(auto& a:city){
  if(a.kind!=Arch&&a.kind!=Bar)continue;
  float dx=a.x-race.x,dd=a.d-race.d;
  float depth=-dx*sinf(race.yaw)-dd*cosf(race.yaw);
  bool between=depth>.45f&&depth<5.2f&&absf(dx+sinf(race.yaw)*depth)<a.w*.5f+.18f&&absf(dd+cosf(race.yaw)*depth)<.54f;
  if(!between||race.motion==Cap::Hang)architecture(b,a);
 }
 out[0]=Rig::pose(race,0);gear(b,out[0],0,race.anim);
}
}
