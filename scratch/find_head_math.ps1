$files = @("chapter_1.html", "chapter_2.html", "chapter_3.html", "chapter_4.html", "chapter_5.html", "chapter_6.html", "chapter_7.html", "chapter_8.html", "index.html")

foreach ($f in $files) {
    $c = [System.IO.File]::ReadAllLines($f)
    Write-Host "=== $f ==="
    for ($i = 0; $i -lt [Math]::Min(50, $c.Length); $i++) {
        if ($c[$i] -match "katex|math_render") {
            Write-Host "Line $($i+1): $($c[$i])"
        }
    }
}
