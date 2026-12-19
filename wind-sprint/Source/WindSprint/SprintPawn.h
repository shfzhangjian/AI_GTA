#pragma once
#include "CoreMinimal.h"
#include "GameFramework/GameModeBase.h"
#include "GameFramework/HUD.h"
#include "GameFramework/Pawn.h"
#include "SprintActors.h"
#include "SprintPawn.generated.h"

class UCameraComponent;
class UProceduralMeshComponent;
class UStaticMesh;
class UMaterialInterface;
class UMaterialInstanceDynamic;
class UInstancedStaticMeshComponent;
class UExponentialHeightFogComponent;
class UDirectionalLightComponent;

UCLASS()
class WINDSPRINT_API ASprintGameMode : public AGameModeBase
{
    GENERATED_BODY()
public:
    ASprintGameMode();
    virtual AActor* ChoosePlayerStart_Implementation(AController* Player) override;
};

UCLASS()
class WINDSPRINT_API ASprintHUD : public AHUD
{
    GENERATED_BODY()
public:
    virtual void DrawHUD() override;
};

struct FSprintInstances
{
    UInstancedStaticMeshComponent* Component = nullptr;
    TArray<FTransform> Matrices;
};

struct FSprintSurface
{
    int32 MaterialColor=0;
    TArray<int32> VertexMap, Triangles;
    TArray<FVector> Positions, Normals;
};

struct FSprintBody
{
    Sprint::Rig::Skin Geometry;
    TArray<FSprintSurface> Sections;
    TArray<FVector> Points, Normals;
};

UCLASS()
class WINDSPRINT_API ASprintPawn : public APawn
{
    GENERATED_BODY()
public:
    ASprintPawn();
    virtual void BeginPlay() override;
    virtual void Tick(float DeltaSeconds) override;
    const Sprint::Race& GetRace() const { return Race; }
private:
    UPROPERTY() TObjectPtr<UCameraComponent> Chase;
    UPROPERTY() TObjectPtr<UDirectionalLightComponent> Sun;
    UPROPERTY() TObjectPtr<UExponentialHeightFogComponent> Mist;
    UPROPERTY() TArray<TObjectPtr<UStaticMesh>> Primitives;
    UPROPERTY() TObjectPtr<UMaterialInterface> Paint;
    UPROPERTY() TMap<int32, TObjectPtr<UMaterialInstanceDynamic>> Colors;
    TMap<int32,FSprintInstances> Background;
    TMap<int32,FSprintInstances> Foreground;
    TArray<Sprint::Piece> Buffer;
    Sprint::Race Race;
    UPROPERTY() TArray<TObjectPtr<UProceduralMeshComponent>> RunnerMeshes;
    TArray<TUniquePtr<FSprintBody>> Bodies;
    void UpdateBody(int32 Id, const Sprint::Rig::Skeleton& Pose);
    UMaterialInstanceDynamic* GetPaint(int32 RGB);
    int32 BuiltTrack=-1;
    void Submit(const Sprint::Batch& Batch, TMap<int32,FSprintInstances>& Pool, bool bStaticScene);
    void UpdateScene();
};
