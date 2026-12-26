param([switch] $MixOnly, [switch] $Cpu)
$ErrorActionPreference = 'Stop'
Push-Location (Split-Path -Parent $PSScriptRoot)
try {
    ffmpeg -nostdin -y -v error -i work/music-60s-57d52b422c75.wav -i work/music-9s-d667b7c06599.wav -i work/music-12s-38d283c2b0a1.wav -i work/music-4s-f006f0092735.wav -i work/music-3s-fe1cfa05f394.wav -i work/music-2.8s-cc5c169a5283.wav -i work/music-3s-cab45712c192.wav -i work/music-6s-0516b2aef2fb.wav -i work/music-11s-9909f173f641.wav -i work/music-14s-790f815b1767.wav -filter_complex_script video/mix.ffgraph -map '[out]' work/v6-mix.wav
    if ($LASTEXITCODE -ne 0) { throw 'Mix failed' }
    if ($MixOnly) { return }
    if ((Get-ChildItem -Path 'work/frames6/*.jpg').Count -ne 3600) { throw 'Run npm run reel to capture all 3600 frames first.' }
    $encoder = if ($Cpu) {
        @('-c:v','libx264','-preset','fast','-crf','16')
    } else {
        @('-c:v','h264_nvenc','-preset','p6','-tune','hq','-rc','vbr','-cq','18','-b:v','36M','-maxrate','72M','-bufsize','72M')
    }
    $out = 'video/Wingfall-V6-60s.mp4'
    ffmpeg -nostdin -y -v error -framerate 60 -i 'work/frames6/%04d.jpg' -i work/v6-mix.wav -map 0:v -map 1:a -vf 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p,eq=contrast=1.024:saturation=1.016:brightness=-0.003' @encoder -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 256k -ar 48000 -metadata 'title=WINGFALL VI | On the Water' -movflags +faststart -t 60 $out
    if ($LASTEXITCODE -ne 0) { throw 'Encode failed. Use -Cpu if NVENC is unavailable.' }
    ffprobe -v error -show_entries 'format=duration,size:stream=codec_name,width,height,avg_frame_rate,nb_frames,duration,sample_rate' -of json $out
} finally {
    Pop-Location
}
