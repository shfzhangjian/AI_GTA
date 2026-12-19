using UnrealBuildTool;

public class WindSprintTarget : TargetRules
{
    public WindSprintTarget(TargetInfo Target) : base(Target)
    {
        Type = TargetType.Game;
        DefaultBuildSettings = BuildSettingsVersion.Latest;
        IncludeOrderVersion = EngineIncludeOrderVersion.Latest;
        ExtraModuleNames.Add("WindSprint");
    }
}
