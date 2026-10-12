$curr = Get-Location
$f = Join-Path $curr "chapter_1.html"
$c = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
$lines = $c -split "`r?`n"
for ($i = 0; $i -lt $lines.Length; $i++) {
    if ($lines[$i] -match "במערכת מידע רפואית נקבע כי דליפת מידע") {
        Write-Host "Found FIPS MCQ at line $($i + 1)"
        for ($j = [Math]::Max(0, $i - 3); $j -lt [Math]::Min($lines.Length, $i + 45); $j++) {
            Write-Host "$($j + 1): $($lines[$j])"
        }
    }
}
