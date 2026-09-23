$files = Get-ChildItem -Filter "*.html"

foreach ($f in $files) {
    $c = [System.IO.File]::ReadAllText($f.FullName)
    $hasMathJax = $c -match 'mathjax'
    $hasKaTeX = $c -match 'katex'
    $hasMathRender = $c -match 'math_render\.js'
    
    # Check for math scripts
    $mathScripts = [regex]::Matches($c, '(?i)<script[^>]*src="[^"]*(mathjax|katex|math_render)[^"]*"[^>]*></script>')
    $scriptList = ($mathScripts | ForEach-Object { $_.Value }) -join "; "
    
    Write-Host "$($f.Name): MathJax=$hasMathJax, KaTeX=$hasKaTeX, math_render=$hasMathRender"
    if ($scriptList) { Write-Host "  Scripts: $scriptList" }
}
