$utf8 = [System.Text.Encoding]::UTF8
$ch2Path = "chapter_2.html"
$content = [System.IO.File]::ReadAllText($ch2Path, $utf8)

$a1 = "(Computational Security)"
$a2 = '<div id="deep-sim-otp-container"'
$a3 = '<i class="fas fa-rocket"></i>'
$a4 = "<!-- SIMULATION: Modes of Operation -->"
$a5 = "<!-- Tab-asymmetric footer nav -->"
$a6 = '<div class="mermaid text-center w-full flex justify-center mb-8" dir="ltr">'

Write-Output "A1: $($content.IndexOf($a1))"
Write-Output "A2: $($content.IndexOf($a2))"
Write-Output "A3: $($content.IndexOf($a3))"
Write-Output "A4: $($content.IndexOf($a4))"
Write-Output "A5: $($content.IndexOf($a5))"
Write-Output "A6: $($content.IndexOf($a6))"
