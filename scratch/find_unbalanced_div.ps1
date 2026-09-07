$lines = Get-Content chapter_1.html
$depth = 0
for ($i = 0; $i -lt $lines.Count; $i++) {
    $line = $lines[$i]
    $opens = ([regex]::Matches($line, '<(div|section|main|article|body|html)[\s>]')).Count
    $closes = ([regex]::Matches($line, '</(div|section|main|article|body|html)>')).Count
    $depth += ($opens - $closes)
    if ($depth -lt 1 -and $i -lt ($lines.Count - 50)) {
        Write-Host "Depth reached $depth at line $($i+1): $line"
    }
}
Write-Host "Done scanning."
