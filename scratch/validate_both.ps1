$files = @("chapter_1.html", "chapter_2.html")

foreach ($file in $files) {
    if (-not (Test-Path $file)) { continue }
    $html = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)
    Write-Host "=== VALIDATING $file ==="
    Write-Host "File Size: $($html.Length) chars"

    foreach ($tagName in @("div", "section", "main", "aside", "script")) {
        $openPattern = "<" + $tagName + "(\s+[^>]*)?>"
        $closePattern = "</" + $tagName + ">"
        $opens = [regex]::Matches($html, $openPattern, "IgnoreCase").Count
        $closes = [regex]::Matches($html, $closePattern, "IgnoreCase").Count
        $diff = $opens - $closes
        $color = if ($diff -eq 0) { "Green" } else { "Red" }
        Write-Host "Tag <$tagName>: Open=$opens, Close=$closes, Diff=$diff" -ForegroundColor $color
    }
}
