$htmlPath = Join-Path $PSScriptRoot "..\chapter_1.html"
$lines = [System.IO.File]::ReadAllLines($htmlPath, [System.Text.Encoding]::UTF8)

for ($i = 0; $i -lt $lines.Length; $i++) {
    if ($lines[$i] -match "Kerckhoff") {
        Write-Host "Line $($i+1): $($lines[$i].Trim())"
    }
}
