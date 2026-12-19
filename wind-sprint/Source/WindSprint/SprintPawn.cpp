#include "SprintPawn.h"
#include "ProceduralMeshComponent.h"
#include "Camera/CameraComponent.h"
#include "Components/SceneComponent.h"
#include "InputCoreTypes.h"
#include "Math/RotationMatrix.h"
#include "Engine/Font.h"
#include "Components/DirectionalLightComponent.h"
#include "Components/ExponentialHeightFogComponent.h"
#include "Components/InstancedStaticMeshComponent.h"
#include "Engine/Canvas.h"
#include "Engine/Engine.h"
#include "Engine/StaticMesh.h"
#include "Engine/World.h"
#include "GameFramework/PlayerController.h"
#include "GameFramework/PlayerStart.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "Materials/MaterialInterface.h"
#include "UObject/ConstructorHelpers.h"

namespace {
FVector WorldPoint(Sprint::V P) {return FVector(-P.z,P.x,P.y)*100.0;}
FLinearColor Tint(int32 C)
{
    return FLinearColor::FromSRGBColor(FColor((C>>16)&255,(C>>8)&255,C&255));
}
FTransform InstancePose(const Sprint::Piece& M)
{
    const auto R=FRotationMatrix::MakeFromXZ(WorldPoint(M.q.turn({0,0,-1})),WorldPoint(M.q.turn({0,1,0})));
    return FTransform(R.ToQuat(),WorldPoint(M.p),FVector(M.s.z,M.s.x,M.s.y));
}
const TCHAR* const CaptureNames[]={TEXT("Idle"),TEXT("Walk"),TEXT("Run"),TEXT("Balance"),TEXT("Jump"),TEXT("Hop"),TEXT("Duck"),TEXT("StepOver"),TEXT("Safety"),TEXT("Kong"),TEXT("Speed"),TEXT("Diving"),TEXT("Wide"),TEXT("RunningWide"),TEXT("Climb"),TEXT("DiveRoll"),TEXT("Roll"),TEXT("Hang"),TEXT("BackFlip"),TEXT("FrontFlip"),TEXT("SideFlip"),TEXT("RoundOff")};
}
ASprintGameMode::ASprintGameMode()
{
    DefaultPawnClass=ASprintPawn::StaticClass();
    HUDClass=ASprintHUD::StaticClass();
}
AActor* ASprintGameMode::ChoosePlayerStart_Implementation(AController* Player)
{
    if(AActor* Existing=Super::ChoosePlayerStart_Implementation(Player))return Existing;
    return GetWorld()->SpawnActor<APlayerStart>();
}
ASprintPawn::ASprintPawn()
{
    PrimaryActorTick.bCanEverTick=true;
    SetRootComponent(CreateDefaultSubobject<USceneComponent>(TEXT("Origin")));
    Chase=CreateDefaultSubobject<UCameraComponent>(TEXT("Chase"));
    Chase->SetupAttachment(RootComponent);
    Chase->bConstrainAspectRatio=false;
    Sun=CreateDefaultSubobject<UDirectionalLightComponent>(TEXT("Sun"));
    Sun->SetupAttachment(RootComponent);
    Sun->SetMobility(EComponentMobility::Movable);
    Sun->SetRelativeRotation(FRotator(-47,-38,0));
    Sun->SetDynamicShadowDistanceMovableLight(9500.f);
    Mist=CreateDefaultSubobject<UExponentialHeightFogComponent>(TEXT("Horizon"));
    Mist->SetupAttachment(RootComponent);
    Mist->SetMobility(EComponentMobility::Movable);
    static ConstructorHelpers::FObjectFinder<UStaticMesh> Cube(TEXT("/Engine/BasicShapes/Cube.Cube"));
    static ConstructorHelpers::FObjectFinder<UStaticMesh> Sphere(TEXT("/Engine/BasicShapes/Sphere.Sphere"));
    static ConstructorHelpers::FObjectFinder<UStaticMesh> Cylinder(TEXT("/Engine/BasicShapes/Cylinder.Cylinder"));
    static ConstructorHelpers::FObjectFinder<UStaticMesh> Cone(TEXT("/Engine/BasicShapes/Cone.Cone"));
    static ConstructorHelpers::FObjectFinder<UMaterialInterface> Base(TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
    Primitives.Add(Cube.Object);Primitives.Add(Sphere.Object);Primitives.Add(Cylinder.Object);Primitives.Add(Cone.Object);
    Primitives.Add(Cube.Object);Primitives.Add(Sphere.Object);Primitives.Add(Cylinder.Object);
    Paint=Base.Object;
}
void ASprintPawn::BeginPlay()
{
    Super::BeginPlay();
    Race.input(Sprint::Start);
    Buffer.SetNum(35000);
    for(int32 Id=0;Id<3;Id++)
    {
        auto* Mesh=NewObject<UProceduralMeshComponent>(this);
        Mesh->SetupAttachment(RootComponent);
        Mesh->SetMobility(EComponentMobility::Movable);
        Mesh->SetCollisionEnabled(ECollisionEnabled::NoCollision);
        Mesh->SetCanEverAffectNavigation(false);
        Mesh->SetCastShadow(true);
        Mesh->RegisterComponent();
        RunnerMeshes.Add(Mesh);
        Bodies.Add(MakeUnique<FSprintBody>());
        Bodies[Id]->Geometry.build(Id);
    }
    // Additional movable fill lights keep both sides of the runners legible.
    for(int32 I=0;I<2;++I)
    {
        auto* Fill=NewObject<UDirectionalLightComponent>(this);
        Fill->SetupAttachment(RootComponent);
        Fill->SetMobility(EComponentMobility::Movable);
        Fill->SetRelativeRotation(I==0?FRotator(-25,145,0):FRotator(68,100,0));
        Fill->SetIntensity(I==0?2.3f:1.15f);
        Fill->SetLightColor(FLinearColor(.66f,.83f,1.f));
        Fill->SetCastShadows(false);
        Fill->RegisterComponent();
    }
    UpdateScene();
}
UMaterialInstanceDynamic* ASprintPawn::GetPaint(int32 RGB)
{
    auto& Mat=Colors.FindOrAdd(RGB);
    if(!Mat&&Paint)
    {
        Mat=UMaterialInstanceDynamic::Create(Paint,this);
        if(Mat)Mat->SetVectorParameterValue(TEXT("Color"),Tint(RGB));
    }
    return Mat.Get();
}
void ASprintPawn::UpdateBody(int32 Id,const Sprint::Rig::Skeleton& Pose)
{
    auto* Mesh=RunnerMeshes[Id].Get();
    Mesh->SetVisibility(Pose.visible>0);
    if(!Pose.visible)return;
    FSprintBody& Body=*Bodies[Id];
    const auto& Surface=Body.Geometry;
    const bool bInit=Body.Sections.IsEmpty();
    if(bInit)
    {
        // Build per-colour triangle sections once. Shared source normals keep
        // material boundaries smooth; no external skeleton import is required.
        TMap<int32,int32> Lookup;
        TMap<int32,int32> LocalVertex;
        for(int32 I=0;I<Surface.count;I+=3)
        {
            const int32 RGB=int32(Surface.vertex[Surface.index[I]].rgb);
            int32* Existing=Lookup.Find(RGB);
            int32 Group=Existing?*Existing:Body.Sections.AddDefaulted();
            if(!Existing)Lookup.Add(RGB,Group);
            FSprintSurface& Part=Body.Sections[Group];
            Part.MaterialColor=RGB;
            for(int32 J=I;J<I+3;J++)
            {
                const int32 Vertex=Surface.index[J],Key=Vertex+Group*Sprint::Rig::Skin::Capacity;
                if(!LocalVertex.Contains(Key))LocalVertex.Add(Key,Part.VertexMap.Add(Vertex));
                Part.Triangles.Add(LocalVertex.FindChecked(Key));
            }
        }
        Body.Points.SetNum(Surface.size);
        Body.Normals.SetNum(Surface.size);
    }
    for(int32 I=0;I<Surface.size;I++)
    {
        Body.Points[I]=WorldPoint(Surface.skinPoint(Pose,I));
        Body.Normals[I]=FVector::ZeroVector;
    }
    for(int32 I=0;I<Surface.count;I+=3)
    {
        const int32 A=Surface.index[I],B=Surface.index[I+1],C=Surface.index[I+2];
        const FVector Normal=FVector::CrossProduct(Body.Points[C]-Body.Points[A],Body.Points[B]-Body.Points[A]);
        Body.Normals[A]+=Normal;Body.Normals[B]+=Normal;Body.Normals[C]+=Normal;
    }
    const TArray<FVector2D> UV;
    const TArray<FColor> VertexColors;
    const TArray<FProcMeshTangent> Tangents;
    for(int32 Group=0;Group<Body.Sections.Num();Group++)
    {
        auto& Part=Body.Sections[Group];
        Part.Positions.Reset();Part.Normals.Reset();
        for(int32 Vertex:Part.VertexMap)
        {
            Part.Positions.Add(Body.Points[Vertex]);
            Part.Normals.Add(Body.Normals[Vertex].GetSafeNormal());
        }
        if(bInit)
        {
            Mesh->CreateMeshSection(Group,Part.Positions,Part.Triangles,Part.Normals,UV,VertexColors,Tangents,false);
            Mesh->SetMaterial(Group,GetPaint(Part.MaterialColor));
        }
        else Mesh->UpdateMeshSection(Group,Part.Positions,Part.Normals,UV,VertexColors,Tangents);
    }
}
void ASprintPawn::Submit(const Sprint::Batch& Batch,TMap<int32,FSprintInstances>& Pool,bool bStaticScene)
{
    for(auto& Entry:Pool)Entry.Value.Matrices.Reset();
    for(int32 I=0;I<Batch.n;I++)
    {
        const Sprint::Piece& M=Batch.data[I];
        int32 Type=int32(M.shape),RGB=int32(M.rgb);
        auto& Group=Pool.FindOrAdd(RGB|(Type<<24));
        if(!Group.Component)
        {
            auto* Instances=NewObject<UInstancedStaticMeshComponent>(this);
            Instances->SetupAttachment(RootComponent);
            Instances->SetMobility(EComponentMobility::Movable);
            Instances->SetStaticMesh(Primitives[Type]);
            Instances->SetCollisionEnabled(ECollisionEnabled::NoCollision);
            Instances->SetCanEverAffectNavigation(false);
            Instances->SetCastShadow(!bStaticScene||RGB!=0xffffff);
            if(Paint)Instances->SetMaterial(0,GetPaint(RGB));
            Instances->RegisterComponent();
            if(bStaticScene&&M.s.x<150.f)Instances->SetCullDistances(14500,17000);
            Group.Component=Instances;
        }
        Group.Matrices.Add(InstancePose(M));
    }
    for(auto& Entry:Pool)
    {
        auto* Instances=Entry.Value.Component;
        auto& Matrices=Entry.Value.Matrices;
        if(Instances->GetInstanceCount()!=Matrices.Num())
        {
            Instances->ClearInstances();
            if(!Matrices.IsEmpty())Instances->AddInstances(Matrices,false,false,false);
        }
        else if(!Matrices.IsEmpty())Instances->BatchUpdateInstancesTransforms(0,Matrices,false,true,true);
    }
}
void ASprintPawn::UpdateScene()
{
    Sprint::Batch Batch{Buffer.GetData(),Buffer.Num()};
    if(BuiltTrack<0)
    {
        BuiltTrack=3;
        Sun->SetIntensity(BuiltTrack==2?2.5f:5.8f);
        Sun->SetLightColor(Tint(BuiltTrack==2?0xa3a5ff:BuiltTrack==1?0xffbc8d:0xfff2dc));
        Mist->SetFogDensity(.067f);
        Mist->SetFogHeightFalloff(.003f);
        Mist->SetStartDistance(2000.f);
        Mist->SetFogInscatteringColor(Tint(BuiltTrack==2?0x6753af:BuiltTrack==1?0xffad92:0x7dd4ff));
        Sprint::buildWorld(Race,Batch);
        Submit(Batch,Background,true);
    }
    Sprint::Rig::Skeleton Poses[3];
    Sprint::buildFrame(Race,Batch,Poses);
    for(int32 Id=0;Id<3;Id++)UpdateBody(Id,Poses[Id]);
    Submit(Batch,Foreground,false);
    int32 W=0,H=0;
    if(auto* PC=Cast<APlayerController>(GetController()))PC->GetViewportSize(W,H);
    float Aspect=H>0&&W>0?float(W)/H:16.f/9.f;
    auto Cam=Sprint::view(Race,Aspect);
    FRotator Rot=(WorldPoint(Cam.target)-WorldPoint(Cam.eye)).Rotation();
    Rot.Roll=FMath::RadiansToDegrees(Cam.roll);
    Chase->SetWorldLocationAndRotation(WorldPoint(Cam.eye),Rot);
    Chase->SetFieldOfView(FMath::RadiansToDegrees(2.f*FMath::Atan(Aspect*FMath::Tan(FMath::DegreesToRadians(Cam.fov*.5f)))));
}
void ASprintPawn::Tick(float DeltaSeconds)
{
    Super::Tick(DeltaSeconds);
    auto* PC=Cast<APlayerController>(GetController());
    if(!PC)return;
    auto Key=[PC](FKey K){return PC->WasInputKeyJustPressed(K);};
    auto Held=[PC](FKey K){return PC->IsInputKeyDown(K)?1.f:0.f;};
    if(Key(EKeys::R))Race.input(Sprint::Restart);
    if(Key(EKeys::P))Race.input(Sprint::Pause);
    if(Key(EKeys::SpaceBar))Race.input(Sprint::Leap);
    if(Key(EKeys::E))Race.input(Sprint::Traverse);
    if(Key(EKeys::F))Race.input(Sprint::Trick);
    if(Key(EKeys::C))Race.input(Sprint::Low);
    float Dx=0,Dy=0;
    if(PC->IsInputKeyDown(EKeys::LeftMouseButton))PC->GetInputMouseDelta(Dx,Dy);
    Race.control(Held(EKeys::D)-Held(EKeys::A),Held(EKeys::W)-Held(EKeys::S),
        FMath::Max(Held(EKeys::LeftShift),Held(EKeys::RightShift))-Held(EKeys::Q),Held(EKeys::E),Held(EKeys::C),
        Dx*.006f+DeltaSeconds*2.44f*(Held(EKeys::Right)-Held(EKeys::Left)),
        -Dy*.004f+DeltaSeconds*(Held(EKeys::Down)-Held(EKeys::Up)));
    Race.tick(DeltaSeconds);
    Race.events=0;
    UpdateScene();
}
void ASprintHUD::DrawHUD()
{
    Super::DrawHUD();
    auto* Pawn=Cast<ASprintPawn>(GetOwningPawn());
    if(!Pawn||!Canvas||!GEngine)return;
    const auto& State=Pawn->GetRace();
    const float W=Canvas->SizeX,H=Canvas->SizeY,S=FMath::Min(W/1280.f,H/720.f);
    FLinearColor Dark(.005f,.017f,.053f,.82f), Bright=Tint(Sprint::Lime);
    auto Label=[&](const FString& Msg,float X,float Y,float Scale)
    {
        DrawText(Msg,Bright,X,Y,GEngine->GetLargeFont(),Scale*S,false);
    };
    DrawRect(Dark,22*S,22*S,430*S,76*S);
    Label(TEXT("WINDSPRINT   /   FREE ROAM"),36*S,29*S,.95f);
    const int32 Pick=State.choice(State.probe());
    FString Event=State.motion>=0?FString(CaptureNames[State.motion]):Pick>=0?
        FString::Printf(TEXT("E   %s"),CaptureNames[Pick]):FString(TEXT("Explore"));
    if(State.phase==Sprint::Paused)Event=TEXT("PAUSED    P  Resume");
    Label(Event,36*S,59*S,.88f);
    DrawRect(Dark,0,H-56*S,W,56*S);
    Label(TEXT("WASD  Move    Q Walk    Shift  Sprint    Space  Jump    E  Traverse    C  Roll    F  Flip    Arrows  Camera    R  Reset    P  Pause"),22*S,H-42*S,.78f);
}
