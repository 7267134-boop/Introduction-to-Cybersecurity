$lines = Get-Content 'chapter_2.html'
$idx = 0
foreach ($line in $lines) {
    $idx++
    if ($line -match 'הקודם' -or $line -match 'הבא') {
        Write-Host "Line $idx : $($line.Trim())"
    }
}
