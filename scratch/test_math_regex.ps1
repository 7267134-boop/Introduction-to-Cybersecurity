$files = @("chapter_1.html", "chapter_2.html", "chapter_3.html", "chapter_4.html", "chapter_5.html", "chapter_6.html", "chapter_7.html", "chapter_8.html", "index.html")

foreach ($f in $files) {
    $c = [System.IO.File]::ReadAllText($f)
    if ($c -match '(?s)(<!--\s*KaTeX.*?<script defer src="assets/js/math_render\.js"></script>)') {
        Write-Host "=== $f matched ==="
        Write-Host $matches[1]
    } else {
        Write-Host "=== $f DID NOT MATCH ==="
    }
}
