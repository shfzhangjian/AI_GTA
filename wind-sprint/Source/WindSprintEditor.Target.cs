using UnrealBuildTool;

public class WindSprintEditorTarget : TargetRules
{
    public WindSprintEditorTarget(TargetInfo Target) : base(Target)
    {
        Type = TargetType.Editor;
        DefaultBuildSettings = BuildSettingsVersion.Latest;
        IncludeOrderVersion = EngineIncludeOrderVersion.Latest;
        ExtraModuleNames.Add("WindSprint");
    }
}
