$lines = Get-Content 'chapter_1.html' -Encoding UTF8
for ($i = 0; $i -lt [Math]::Min($lines.Count, 1840); $i++) {
    $line = $lines[$i]
    if ($line -match '<section id="tab-') {
        Write-Host "=== TAB: $($line.Trim()) (Line $($i+1)) ==="
    }
    elseif ($line -match '<h[2-4]') {
        Write-Host "Line $($i+1): $($line.Trim())"
    }
}
