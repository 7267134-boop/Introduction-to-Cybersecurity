$files = @("chapter_1.html", "chapter_2.html", "chapter_3.html", "chapter_4.html", "chapter_5.html", "chapter_6.html", "chapter_7.html", "chapter_8.html", "index.html")

foreach ($f in $files) {
    $c = [System.IO.File]::ReadAllLines($f)
    for ($i = 0; $i -lt $c.Length; $i++) {
        if ($c[$i] -match '\\\$') {
            Write-Host "$f at line $($i+1): $($c[$i].Trim())"
        }
    }
}
