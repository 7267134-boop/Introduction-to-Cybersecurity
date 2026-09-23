$files = @("chapter_1.html", "chapter_2.html", "chapter_3.html", "chapter_4.html", "chapter_5.html", "chapter_6.html", "chapter_7.html", "chapter_8.html")

foreach ($f in $files) {
    $content = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
    
    # Update in showQuestions
    $oldShowMath = "MathJax.typesetPromise([secOpen, secMcq]).catch(err => console.log(err.message));`r`n            }"
    $oldShowMathUnix = "MathJax.typesetPromise([secOpen, secMcq]).catch(err => console.log(err.message));`n            }"
    
    $newShowMath = "MathJax.typesetPromise([secOpen, secMcq]).catch(err => console.log(err.message));`r`n            }`r`n            if (typeof triggerMathRender === 'function') {`r`n                triggerMathRender(secOpen);`r`n                triggerMathRender(secMcq);`r`n            }"
    
    if ($content.Contains($oldShowMath)) {
        $content = $content.Replace($oldShowMath, $newShowMath)
        Write-Host "Added triggerMathRender to showQuestions in $f (CRLF)"
    } elseif ($content.Contains($oldShowMathUnix)) {
        $newShowMathUnix = "MathJax.typesetPromise([secOpen, secMcq]).catch(err => console.log(err.message));`n            }`n            if (typeof triggerMathRender === 'function') {`n                triggerMathRender(secOpen);`n                triggerMathRender(secMcq);`n            }"
        $content = $content.Replace($oldShowMathUnix, $newShowMathUnix)
        Write-Host "Added triggerMathRender to showQuestions in $f (LF)"
    } else {
        Write-Host "Pattern not found in showQuestions for $f"
    }

    [System.IO.File]::WriteAllText($f, $content, [System.Text.Encoding]::UTF8)
}
