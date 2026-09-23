$files = @("chapter_1.html", "chapter_2.html", "chapter_3.html", "chapter_4.html", "chapter_5.html", "chapter_6.html", "chapter_7.html", "chapter_8.html")

foreach ($f in $files) {
    $c = [System.IO.File]::ReadAllText($f)
    $hasHandle = $c -match 'function handleOptionClick\(([^)]*)\)\s*\{([\s\S]*?)\n\s*\}'
    if ($hasHandle) {
        Write-Host "=== $($f) : handleOptionClick($($matches[1])) ==="
        $body = $matches[2] -split "`r?`n"
        for ($k = 0; $k -lt [Math]::Min(12, $body.Length); $k++) {
            Write-Host "  $($body[$k])"
        }
    } else {
        Write-Host "=== $($f) : NO handleOptionClick ==="
    }
}
