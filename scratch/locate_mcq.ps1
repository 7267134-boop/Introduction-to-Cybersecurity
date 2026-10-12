$curr = Get-Location
$f = Join-Path $curr "chapter_1.html"
$c = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
$idx = $c.IndexOf("FIPS 199")
if ($idx -ge 0) {
    Write-Host "FIPS 199 at index $idx"
    Write-Host ($c.Substring([Math]::Max(0, $idx - 150), 300))
}
$idx2 = $c.IndexOf("Slowloris")
if ($idx2 -ge 0) {
    Write-Host "Slowloris at index $idx2"
    Write-Host ($c.Substring([Math]::Max(0, $idx2 - 150), 300))
}
