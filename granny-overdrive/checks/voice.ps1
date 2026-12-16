Add-Type -AssemblyName System.Speech
$s=New-Object System.Speech.Synthesis.SpeechSynthesizer
$s.SelectVoice("Microsoft Zira Desktop")
$lines=[ordered]@{go='Go!'; granny='Granny!'; deal='What?! Half price?!'; shop='Attention shoppers! Half price eggs!'; sold='Sold out?!'; end='Next door. Seventy percent off!'; move='Out of my way!'; hurry='Last call for eggs!'}
$data=@{}
foreach ($entry in $lines.GetEnumerator()){
$s.Rate=if ($entry.Key -in @('go','granny')){4}else{2}
$f=New-Object System.IO.MemoryStream
$s.SetOutputToWaveStream($f)
$s.Speak($entry.Value)
$s.SetOutputToNull()
$data[$entry.Key]=[Convert]::ToBase64String($f.ToArray())
$f.Dispose()
}
$s.Dispose()
Set-Content -Path 'src/voice.js' -Encoding utf8 -Value ('export default '+($data | ConvertTo-Json -Compress))
Get-Item src/voice.js|Select-Object Length
