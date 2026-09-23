$lines = [System.IO.File]::ReadAllLines('chapter_6.html', [System.Text.Encoding]::UTF8)
for ($i = 0; $i -lt $lines.Length; $i++) {
    $line = $lines[$i]
    if ($i -gt 1260 -and $i -lt 3450) {
        if ($line -match '<script' -or $line -match '<img') {
            Write-Host "Line $($i+1): $line"
        }
    }
}
