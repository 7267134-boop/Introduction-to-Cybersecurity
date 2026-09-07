$c = Get-Content -Raw "chapter_1.html"
$lines = $c -split "`n"
$bal = 0
for ($i = 2251; $i -lt 3115; $i++) {
    $line = $lines[$i]
    $opens = ([regex]::Matches($line, '<div\b', 'IgnoreCase')).Count
    $closes = ([regex]::Matches($line, '</div>', 'IgnoreCase')).Count
    $bal += ($opens - $closes)
    if ($bal -le 0) {
        Write-Output "Line $($i+1): bal = $bal | $($line.Trim())"
    }
}
