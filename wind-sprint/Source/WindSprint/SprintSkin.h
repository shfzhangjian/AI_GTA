#pragma once
#include "SprintRig.h"

namespace Sprint {
namespace Rig {
struct Kit {
    Color coat,fur,cloth,scarf,shoe;
};
inline Kit kit(int id){
    return id==0?Kit{0xff7115,0xff8b1d,0x142448,0x03eddd,0xff4422}:
           id==1?Kit{0x6c54e9,0xb4a0ff,0x3c2059,0xffed42,0xffed42}:
                 Kit{0xd9316c,0xebe0cd,0x172650,Rose,Rose};
}
struct Vertex {
    V p;
    float a,b,w,rgb;
};
static_assert(sizeof(Vertex)==7*sizeof(float),"WASM vertex packing");
// Closed cross-sections shared by the UE runtime skin and the WebGL skinned mesh.
// Every bending region has a gradual weight transition across several rings.
struct Skin {
    static constexpr int Sides=16, Capacity=2304;
    Skeleton bind;
    Vertex vertex[Capacity];
    unsigned index[Capacity*6];
    int size=0,count=0;
    void ring(V p,float width,float depth,int a,int b,float w,Color color,bool first=false,bool tail=false){
        if(size+Sides>Capacity)return;
        for(int i=0;i<Sides;i++){
            float u=2*Pi*i/Sides;
            V offset=tail?V{cosf(u)*width,sinf(u)*depth,0}:V{cosf(u)*width,0,sinf(u)*depth};
            vertex[size+i]={p+offset,float(a),float(b),w,float(color)};
            if(!first){
                unsigned j=size+i,k=size+(i+1)%Sides;
                index[count++]=j-Sides;index[count++]=k-Sides;index[count++]=j;
                index[count++]=k-Sides;index[count++]=k;index[count++]=j;
            }
        }
        size+=Sides;
    }
    void build(int id){
        size=count=0;bind=rest();
        Kit k=kit(id);
        // Fitted jacket, waist and compression shorts.
        struct Profile{float y,x,z;};
        const Profile torso[]={{.617f,.11f,.092f},{.576f,.18f,.134f},{.509f,.249f,.158f},
            {.455f,.265f,.17f},{.39f,.248f,.177f},{.32f,.229f,.166f},{.262f,.213f,.149f},
            {.177f,.196f,.144f},{.113f,.202f,.152f},{.067f,.221f,.158f},{.016f,.224f,.166f},
            {-.049f,.222f,.147f},{-.104f,.193f,.107f},{-.119f,.068f,.072f},{-.12f,.001f,.001f}};
        for(auto v:torso){
            int joint=v.y<.159f?Hips:Spine;
            float w=joint==Hips?smooth((v.y+.018f)/.18f):smooth((v.y-.16f)/.21f);
            ring(bind.joint[Hips].p+V{0,v.y,0},v.x,v.z,joint,joint+1,w,v.y>.188f?0x27416a:k.cloth,v.y>.6f);
        }
        for(int j=0;j<2;j++){
            int leg=j?ThighR:ThighL,arm=j?UpperArmR:UpperArmL;
            const Profile pants[]={{-.088f,.009f,.009f},{-.051f,.086f,.096f},{.019f,.118f,.141f},
                {.098f,.125f,.141f},{.182f,.117f,.135f},{.244f,.114f,.125f},{.319f,.105f,.108f},
                {.385f,.091f,.095f},{.43f,.092f,.097f},{.467f,.09f,.094f},{.51f,.083f,.092f},
                {.56f,.081f,.09f},{.588f,.087f,.093f},{.622f,.089f,.092f},{.68f,.09f,.093f},
                {.76f,.077f,.081f},{.826f,.067f,.071f},{.86f,.072f,.072f},{.925f,.07f,.067f},{.946f,.001f,.001f}};
            for(auto v:pants){
                Color color=v.y<.54f?k.cloth:v.y<.845f?0x2e4771:Milk;
                if(v.y>=.588f&&v.y<=.625f)color=k.scarf;
                auto p=bind.joint[leg].p+V{0,-v.y,0};
                if(v.y<.14f)ring(p,v.x,v.z,Hips,leg,smooth((v.y+.072f)/.18f),color,v.y<-.08f);
                else ring(p,v.x,v.z,leg,leg+1,smooth((v.y-Thigh+.106f)/.212f),color);
            }
            const Profile sleeve[]={{-.097f,.003f,.003f},{-.079f,.069f,.075f},{-.05f,.092f,.102f},
                {.01f,.104f,.112f},{.075f,.103f,.106f},{.137f,.096f,.099f},{.167f,.098f,.098f},
                {.225f,.092f,.093f},{.242f,.093f,.094f},{.248f,.071f,.078f},{.287f,.07f,.074f},
                {.331f,.072f,.073f},{.375f,.073f,.075f},{.43f,.076f,.075f},{.481f,.071f,.07f},
                {.514f,.077f,.076f},{.542f,.076f,.076f},{.568f,.076f,.074f},{.64f,.069f,.067f},{.66f,.001f,.001f}};
            for(auto v:sleeve){
                auto col=v.y<.16f?White:v.y<.246f?k.shoe:v.y<.507f?k.fur:v.y<.56f?k.scarf:k.cloth;
                ring(bind.joint[arm].p+V{0,-v.y,0},v.x,v.z,arm,arm+1,smooth((v.y-Arm+.085f)/.17f),col,v.y<-.09f);
            }
        }
        const Profile brush[]={{0,.066f,.061f},{.108f,.087f,.09f},{.217f,.103f,.119f},{.295f,.128f,.142f},
            {.361f,.147f,.158f},{.44f,.154f,.183f},{.515f,.155f,.18f},{.592f,.14f,.165f},
            {.652f,.113f,.133f},{.729f,.081f,.094f},{.8f,.038f,.05f},{.871f,.002f,.002f}};
        for(auto v:brush){
            int bone=v.y<.475f?TailBase:TailMid;
            float center=bone==TailBase?.333f:.628f;
            ring(bind.joint[TailBase].p+V{0,0,v.y},v.x,v.z,bone,bone+1,smooth((v.y-center+.146f)/.292f),
                 v.y>.57f?Milk:k.fur,v.y==0,true);
        }
    }
    V skinPoint(const Skeleton& pose,int i)const{
        const Vertex& v=vertex[i];
        auto deformed=[&](int bone){
            const Joint& j=pose.joint[bone];
            return j.p+j.q.turn(v.p-bind.joint[bone].p);
        };
        return lerp(deformed(int(v.a)),deformed(int(v.b)),v.w);
    }
};
}
}
