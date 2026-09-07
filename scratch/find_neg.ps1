$c = Get-Content -Raw "chapter_1.html"
$lines = $c -split "`n"
$bal = 0
for ($i = 1856; $i -lt 3127; $i++) {
    $line = $lines[$i]
    $opens = ([regex]::Matches($line, '<div\b', 'IgnoreCase')).Count
    $closes = ([regex]::Matches($line, '</div>', 'IgnoreCase')).Count
    $bal += ($opens - $closes)
    if ($bal -lt 0) {
        Write-Output "NEGATIVE at line $($i+1): bal = $bal"
        Write-Output "Line content: $($line.Trim())"
        break
    }
}
