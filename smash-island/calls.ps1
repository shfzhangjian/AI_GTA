$ErrorActionPreference = 'Stop'
$voice = New-Object -ComObject SAPI.SpVoice
$voice.Voice = $voice.GetVoices('Language=804').Item(0)
$folder = Join-Path $PSScriptRoot 'checks/studio'
New-Item -Type Directory -Force -Path $folder | Out-Null
foreach ($call in @(@('nice','好球！',1,3),@('great','漂亮！',1,2),@('win','比赛胜利！',2,2),@('ace','发球得分！',2,1),@('rally','精彩！',1,3),@('save','好险！',1,2))) {
  $out = New-Object -ComObject SAPI.SpFileStream
  $out.Open((Join-Path $folder ($call[0]+'.wav')),3,$false)
  $voice.AudioOutputStream = $out
  $voice.Rate = $call[2]
  [void]$voice.Speak(('<pitch absmiddle="{0}"><emph>{1}</emph></pitch>' -f $call[3],$call[1]),8)
  $out.Close()
}
