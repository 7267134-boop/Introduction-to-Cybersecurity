$files = @("chapter_1.html", "chapter_2.html", "chapter_3.html", "chapter_4.html", "chapter_5.html", "chapter_6.html", "chapter_7.html", "chapter_8.html", "index.html")

$allGood = $true

foreach ($f in $files) {
    $c = [System.IO.File]::ReadAllText($f)
    $hasMathJaxCfg = $c -match 'window\.MathJax\s*='
    $hasMathJaxScript = $c -match 'tex-mml-chtml\.js'
    $hasKaTeX = $c -match 'katex\.min\.js'
    $hasMathRender = $c -match 'math_render\.js'
    
    if (-not ($hasMathJaxCfg -and $hasMathJaxScript -and $hasKaTeX -and $hasMathRender)) {
        Write-Host "ERROR in $f : MathJaxCfg=$hasMathJaxCfg, MathJaxScript=$hasMathJaxScript, KaTeX=$hasKaTeX, math_render=$hasMathRender"
        $allGood = $false
    } else {
        Write-Host "OK: $f (MathJax 3 + KaTeX + math_render.js present)"
    }
}

if ($allGood) {
    Write-Host "`nAll 9 files are fully verified and configured for MathJax 3 & KaTeX!"
}
