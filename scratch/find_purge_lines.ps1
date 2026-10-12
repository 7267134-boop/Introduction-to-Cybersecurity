$curr = Get-Location
$f = Join-Path $curr "chapter_1.html"
$content = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
$lines = $content -split "`r?`n"
$terms = @("FIPS 199", "High Water Mark", "STRIDE", "Slowloris", "ARP Poisoning")
for ($i = 0; $i -lt $lines.Length; $i++) {
    $l = $lines[$i]
    foreach ($t in $terms) {
        if ($l -match [regex]::Escape($t)) {
            Write-Host ("Line " + ($i + 1) + " [$t]: " + $l.Trim().Substring(0, [Math]::Min(110, $l.Trim().Length)))
        }
    }
}
