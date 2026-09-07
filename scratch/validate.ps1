$c = Get-Content -Raw "chapter_1.html"
$lines = $c -split "`n"
for ($i = 0; $i -lt $lines.Count; $i++) {
    $line = $lines[$i]
    if ($line -match 'הבא' -or $line -match 'הקודם') {
        Write-Output "Line $($i+1): $($line.Trim())"
    }
}
