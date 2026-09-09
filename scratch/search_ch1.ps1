[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$content = Get-Content 'chapter_1.html' -Encoding UTF8
Write-Host "Total lines in chapter_1.html: $($content.Length)"

Write-Host "`n=== Occurrences of 'ספר' ==="
for ($i = 0; $i -lt $content.Length; $i++) {
    if ($content[$i] -match 'ספר') {
        Write-Host "Line $($i + 1): $($content[$i].Trim())"
    }
}

Write-Host "`n=== Occurrences of 'בואו ננתח' ==="
for ($i = 0; $i -lt $content.Length; $i++) {
    if ($content[$i] -match 'בואו ננתח') {
        Write-Host "Line $($i + 1): $($content[$i].Trim())"
    }
}

Write-Host "`n=== Occurrences of 'צירי סיווג' or 'סיווג התקפות' ==="
for ($i = 0; $i -lt $content.Length; $i++) {
    if ($content[$i] -match 'סיווג') {
        Write-Host "Line $($i + 1): $($content[$i].Trim())"
    }
}

Write-Host "`n=== Occurrences of 'הבטחה מול הערכה' ==="
for ($i = 0; $i -lt $content.Length; $i++) {
    if ($content[$i] -match 'הבטחה מול הערכה') {
        Write-Host "Line $($i + 1): $($content[$i].Trim())"
    }
}

Write-Host "`n=== Occurrences of 'תרשים' ==="
for ($i = 0; $i -lt $content.Length; $i++) {
    if ($content[$i] -match 'תרשים') {
        Write-Host "Line $($i + 1): $($content[$i].Trim())"
    }
}
