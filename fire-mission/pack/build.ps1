# Run after npm run build. Only the finished executable needs to be copied.
[CmdletBinding()]
param()
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
$project = Split-Path -Parent $PSScriptRoot
$dist = Join-Path $project 'dist'
$release = Join-Path $project 'release'
$exe = Join-Path $release '火线支援.exe'
$source = Join-Path $PSScriptRoot 'Launcher.cs'
$framework = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319'
$compiler = Join-Path $framework 'csc.exe'
if (-not (Test-Path -LiteralPath (Join-Path $dist 'index.html') -PathType Leaf)) {
    throw '未找到 dist/index.html，请先在 Firewatch 项目目录运行 npm run build。'
}
if (-not (Test-Path -LiteralPath $compiler -PathType Leaf)) {
    throw "未找到 .NET Framework 编译器 $compiler"
}
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
Add-Type -AssemblyName System.Drawing

# Render the shield from public/emblem.svg as a Windows executable icon.
function Write-FirewatchIcon([string] $OutputFile) {
    $bitmap = [System.Drawing.Bitmap]::new(128,128)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    $gold = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(243,182,83))
    $ink = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(18,23,23))
    $png = [System.IO.MemoryStream]::new()
    try {
        $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
        $graphics.ScaleTransform(2,2)
        $graphics.TranslateTransform(2,3)
        $graphics.Clear([System.Drawing.Color]::Transparent)
        function Add-EmblemPart($Brush,[int[]] $Coordinates) {
            $points = for ($i=0; $i -lt $Coordinates.Count; $i+=2) {
                [System.Drawing.Point]::new($Coordinates[$i], $Coordinates[$i+1])
            }
            $graphics.FillPolygon($Brush, [System.Drawing.Point[]]$points)
        }
        Add-EmblemPart $ink @(30,0, 56,10, 56,35, 30,59, 4,35, 4,10)
        Add-EmblemPart $gold @(30,2, 54,11, 54,34, 30,56, 6,34, 6,11)
        Add-EmblemPart $ink @(30,6, 50,14, 50,32, 30,51, 10,32, 10,14)
        Add-EmblemPart $gold @(30,10, 27,14, 25,21, 25,31, 35,31, 35,21, 33,14)
        $graphics.FillRectangle($gold,25,33,10,4)
        Add-EmblemPart $gold @(25,40, 35,40, 30,45)
        Add-EmblemPart $gold @(13,17, 22,22, 22,27, 13,22)
        Add-EmblemPart $gold @(47,17, 38,22, 38,27, 47,22)
        Add-EmblemPart $gold @(13,25, 22,30, 22,35, 13,30)
        Add-EmblemPart $gold @(47,25, 38,30, 38,35, 47,30)
        $bitmap.Save($png, [System.Drawing.Imaging.ImageFormat]::Png)
        $writer = [System.IO.BinaryWriter]::new([System.IO.File]::Create($OutputFile))
        try {
            $writer.Write([byte[]]@(0,0,1,0,1,0,128,128,0,0,1,0,32,0))
            $writer.Write([int]$png.Length)
            $writer.Write([int]22)
            $writer.Write($png.ToArray())
        } finally { $writer.Dispose() }
    } finally {
        $png.Dispose()
        $graphics.Dispose()
        $gold.Dispose()
        $ink.Dispose()
        $bitmap.Dispose()
    }
}

$buildId = [guid]::NewGuid().ToString('N')
$zip = Join-Path $PSScriptRoot ($buildId + '.zip')
$icon = Join-Path $PSScriptRoot ($buildId + '.ico')
try {
    [System.IO.Directory]::CreateDirectory($release) | Out-Null
    Write-FirewatchIcon $icon
    [System.IO.Compression.ZipFile]::CreateFromDirectory(
        $dist, $zip, [System.IO.Compression.CompressionLevel]::Optimal, $false, [System.Text.Encoding]::UTF8)
    $arguments = @(
        '/nologo', '/target:winexe', '/platform:anycpu', '/optimize+', '/debug-', '/codepage:65001',
        '/reference:System.IO.Compression.dll', '/reference:System.Windows.Forms.dll',
        "/win32icon:$icon", "/resource:$zip,firewatch.zip", "/out:$exe", $source
    )
    & $compiler @arguments
    if ($LASTEXITCODE -ne 0) { throw "编译失败，退出码 $LASTEXITCODE" }
    $result = Get-Item -LiteralPath $exe
    Write-Host ('已打包 {0}  ({1:N1} MB)' -f $result.FullName, ($result.Length/1MB))
} finally {
    foreach ($file in @($zip,$icon)) {
        if (Test-Path -LiteralPath $file) { Remove-Item -LiteralPath $file -Force }
    }
}
