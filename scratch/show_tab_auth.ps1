$curr = Get-Location
$f = Join-Path $curr "chapter_2.html"
$c = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
$lines = $c -split "`r?`n"
for ($i = 0; $i -lt $lines.Length; $i++) {
    if ($lines[$i] -match 'id=["\x27]tab-auth["\x27]') {
        Write-Host "tab-auth found at line $($i + 1)"
        for ($j = $i; $j -lt [Math]::Min($lines.Length, $i + 60); $j++) {
            Write-Host "$($j + 1): $($lines[$j])"
        }
        break
    }
}
