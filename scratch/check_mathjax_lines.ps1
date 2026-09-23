$c = [System.IO.File]::ReadAllLines("chapter_1.html")
for ($i = 0; $i -lt $c.Length; $i++) {
    if ($c[$i] -match "MathJax|mathjax") {
        Write-Host "Line $($i+1): $($c[$i].Trim())"
    }
}
