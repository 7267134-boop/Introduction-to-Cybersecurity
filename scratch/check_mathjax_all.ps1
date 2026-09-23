$files = Get-ChildItem "chapter_*.html"
foreach ($f in $files) {
    $c = [System.IO.File]::ReadAllText($f.FullName)
    $matches = [regex]::Matches($c, "MathJax\.typesetPromise")
    Write-Host "$($f.Name): $($matches.Count) calls to MathJax.typesetPromise"
}
