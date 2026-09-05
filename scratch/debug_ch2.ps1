$lines = Get-Content 'chapter_2.html'
for ($i = 0; $i -lt $lines.Count; $i++) {
    if ($lines[$i] -match '<section\s+id=') {
        Write-Host "Line $($i+1): $($lines[$i].Trim())"
    }
    if ($lines[$i] -match 'flex justify-between items-center') {
        Write-Host "  Button line $($i+1): $($lines[$i].Trim())"
        for ($j = [Math]::Max(0, $i - 2); $j -le [Math]::Min($lines.Count - 1, $i + 15); $j++) {
            Write-Host "    $($j+1): $($lines[$j])"
        }
    }
}
