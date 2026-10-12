$lines = [System.IO.File]::ReadAllLines('chapter_2.html', [System.Text.Encoding]::UTF8)

$amudim = [char]0x05E2 + [char]0x05DE + [char]0x05D5 + [char]0x05D3 + [char]0x05D9 + [char]0x05DD
$basafer = [char]0x05D1 + [char]0x05E1 + [char]0x05E4 + [char]0x05E8

for ($i = 0; $i -lt $lines.Length; $i++) {
    $l = $lines[$i]
    if ($l -match 'Shor') { Write-Output ("Shor at line " + ($i+1) + ": " + $l.Trim()) }
    if ($l -match 'OCSP') { Write-Output ("OCSP at line " + ($i+1) + ": " + $l.Trim()) }
    if ($l.Contains($amudim)) { Write-Output ("amudim at line " + ($i+1) + ": " + $l.Trim()) }
    if ($l.Contains($basafer)) { Write-Output ("basafer at line " + ($i+1) + ": " + $l.Trim()) }
}
