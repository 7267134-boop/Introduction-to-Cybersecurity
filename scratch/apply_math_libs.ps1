$utf8 = [System.Text.Encoding]::UTF8
$katexBlock = [System.IO.File]::ReadAllText("scratch/katex_head_block.html", $utf8)

# 1. Chapters 1, 2, 3: Insert before <style>
foreach ($ch in @("chapter_1.html", "chapter_2.html", "chapter_3.html")) {
    $content = [System.IO.File]::ReadAllText($ch, $utf8)
    if (-not $content.Contains("katex")) {
        $idxStyle = $content.IndexOf("<style>")
        if ($idxStyle -gt 0) {
            $content = $content.Substring(0, $idxStyle) + $katexBlock + "`r`n    " + $content.Substring($idxStyle)
        }
    }
    $tabTarget = "function showTab(tabId) {"
    if ($content.Contains($tabTarget) -and -not $content.Contains("triggerMathRender();")) {
        $content = $content.Replace($tabTarget, "$tabTarget`r`n            if (typeof triggerMathRender === 'function') { setTimeout(triggerMathRender, 30); }")
    }
    [System.IO.File]::WriteAllText($ch, $content, $utf8)
    Write-Output "Applied KaTeX to $ch"
}

# 2. Chapters 4, 5, 6, 7, 8: Replace old KaTeX block with upgraded KaTeX block
foreach ($ch in @("chapter_4.html", "chapter_5.html", "chapter_6.html", "chapter_7.html", "chapter_8.html")) {
    $content = [System.IO.File]::ReadAllText($ch, $utf8)
    $regex = "(?s)<!-- KaTeX for Math Rendering -->.*?<script defer src=""https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/contrib/auto-render.min.js"".*?</script>"
    $content = [regex]::Replace($content, $regex, $katexBlock.Trim())
    
    $tabTarget = "function showTab(tabId) {"
    if ($content.Contains($tabTarget) -and -not $content.Contains("triggerMathRender();")) {
        $content = $content.Replace($tabTarget, "$tabTarget`r`n            if (typeof triggerMathRender === 'function') { setTimeout(triggerMathRender, 30); }")
    }
    [System.IO.File]::WriteAllText($ch, $content, $utf8)
    Write-Output "Upgraded KaTeX in $ch"
}

# 3. index.html: Insert before </head>
$idxContent = [System.IO.File]::ReadAllText("index.html", $utf8)
if (-not $idxContent.Contains("katex")) {
    $idxHead = $idxContent.IndexOf("</head>")
    if ($idxHead -gt 0) {
        $idxContent = $idxContent.Substring(0, $idxHead) + $katexBlock + "`r`n" + $idxContent.Substring($idxHead)
        [System.IO.File]::WriteAllText("index.html", $idxContent, $utf8)
        Write-Output "Applied KaTeX to index.html"
    }
}
