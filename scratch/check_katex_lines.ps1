4..8 | ForEach-Object {
    $f = "chapter_$_.html"
    $lines = Get-Content $f
    for ($i = 0; $i -lt 50; $i++) {
        if ($lines[$i] -match "katex") {
            Write-Output "$f : line $($i+1): $($lines[$i].Trim())"
        }
    }
}
