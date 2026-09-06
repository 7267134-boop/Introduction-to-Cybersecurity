$utf8 = [System.Text.Encoding]::UTF8
$ch3Path = "chapter_3.html"
$content = [System.IO.File]::ReadAllText($ch3Path, $utf8)

$a1 = '<div id="deep-sim-authfactors-container"'
$a2 = '<div class="grid md:grid-cols-2 gap-8">'
$a3 = '<div id="deep-sim-passwords-container"'
$a4 = 'id="tab-otp"'
$a5 = '<div id="deep-sim-needham-container"'
$a6 = '<div id="deep-sim-kerberos-container"'

Write-Output "A1: $($content.IndexOf($a1))"
Write-Output "A2: $($content.IndexOf($a2))"
Write-Output "A3: $($content.IndexOf($a3))"
Write-Output "A4: $($content.IndexOf($a4))"
Write-Output "A5: $($content.IndexOf($a5))"
Write-Output "A6: $($content.IndexOf($a6))"
