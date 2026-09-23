$files = @("chapter_1.html", "chapter_2.html", "chapter_3.html", "chapter_4.html", "chapter_5.html", "chapter_6.html", "chapter_7.html", "chapter_8.html", "index.html")

foreach ($f in $files) {
    $c = [System.IO.File]::ReadAllText($f)
    Write-Host "=== $f ==="
    $head = [regex]::Match($c, '(?s)<head>([\s\S]*?)</head>').Groups[1].Value
    $mathLines = ($head -split "`r?`n") | Where-Object { $_ -match "katex|mathjax|math_render" }
    foreach ($line in $mathLines) {
        Write-Host "  $($line.Trim())"
    }
}
