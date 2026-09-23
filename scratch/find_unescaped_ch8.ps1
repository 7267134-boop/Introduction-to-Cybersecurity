$lines = [System.IO.File]::ReadAllLines('chapter_8.html', [System.Text.Encoding]::UTF8)
for ($i = 0; $i -lt $lines.Length; $i++) {
    $line = $lines[$i]
    if ($i -gt 1600 -and $i -lt 4000) {
        if ($line -match '<script|<img|alert\(') {
            Write-Host "Ch8 Line $($i+1): $line"
        }
    }
}
