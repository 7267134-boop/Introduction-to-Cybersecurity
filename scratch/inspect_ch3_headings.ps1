[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$lines = [System.IO.File]::ReadAllLines("chapter_3.html", [System.Text.Encoding]::UTF8)
for ($i = 0; $i -lt $lines.Length; $i++) {
    if ($lines[$i] -match '<section\s+id="([^"]+)"') {
        $sec = $matches[1]
        Write-Output ("=== Section: {0} (Line {1}) ===" -f $sec, ($i + 1))
        for ($j = $i; $j -lt [Math]::Min($i + 35, $lines.Length); $j++) {
            if ($lines[$j] -match '<h[1-4]') {
                Write-Output ("  " + $lines[$j].Trim())
            }
        }
    }
}
