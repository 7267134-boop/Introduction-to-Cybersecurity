$utf8 = [System.Text.Encoding]::UTF8
$ch4Path = "chapter_4.html"
$content = [System.IO.File]::ReadAllText($ch4Path, $utf8)

$a1 = 'id="deep-sim-matrix-container"'
$a2 = 'id="deep-sim-dac-container"'
$a3 = 'id="deep-sim-rbac-container"'
$a4 = 'id="deep-sim-blp-container"'
$a5 = 'id="deep-sim-biba-container"'
$a6 = 'id="tab-commercial"'

Write-Output "A1: $($content.IndexOf($a1))"
Write-Output "A2: $($content.IndexOf($a2))"
Write-Output "A3: $($content.IndexOf($a3))"
Write-Output "A4: $($content.IndexOf($a4))"
Write-Output "A5: $($content.IndexOf($a5))"
Write-Output "A6: $($content.IndexOf($a6))"
