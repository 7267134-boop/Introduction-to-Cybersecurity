$utf8 = [System.Text.Encoding]::UTF8

$katexTags = @"
    <!-- KaTeX Math Rendering -->
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.css">
    <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.js"></script>
    <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/contrib/auto-render.min.js"></script>
    <script defer src="assets/js/math_render.js"></script>
"@

# 1. Chapters 1, 2, 3
foreach ($ch in @("chapter_1.html", "chapter_2.html", "chapter_3.html")) {
    $c = [System.IO.File]::ReadAllText($ch, $utf8)
    if (-not $c.Contains("assets/js/math_render.js")) {
        $idx = $c.IndexOf("<style>")
        if ($idx -gt 0) {
            $c = $c.Substring(0, $idx) + $katexTags + "`r`n    " + $c.Substring($idx)
            [System.IO.File]::WriteAllText($ch, $c, $utf8)
            Write-Output "Injected KaTeX into $ch"
        }
    }
}

# 2. Chapters 4, 5, 6, 7, 8
$targetLine = '<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/contrib/auto-render.min.js" onload="renderMathInElement(document.body);"></script>'
$addition = "`r`n    <script defer src=""assets/js/math_render.js""></script>"

foreach ($ch in @("chapter_4.html", "chapter_5.html", "chapter_6.html", "chapter_7.html", "chapter_8.html")) {
    $c = [System.IO.File]::ReadAllText($ch, $utf8)
    if (-not $c.Contains("assets/js/math_render.js")) {
        if ($c.Contains($targetLine)) {
            $c = $c.Replace($targetLine, $targetLine + $addition)
            [System.IO.File]::WriteAllText($ch, $c, $utf8)
            Write-Output "Injected math_render.js into $ch"
        } else {
            Write-Warning "Target line not found in $ch"
        }
    }
}

# 3. index.html
$idxContent = [System.IO.File]::ReadAllText("index.html", $utf8)
if (-not $idxContent.Contains("assets/js/math_render.js")) {
    $idxHead = $idxContent.IndexOf("</head>")
    if ($idxHead -gt 0) {
        $idxContent = $idxContent.Substring(0, $idxHead) + $katexTags + "`r`n" + $idxContent.Substring($idxHead)
        [System.IO.File]::WriteAllText("index.html", $idxContent, $utf8)
        Write-Output "Injected KaTeX into index.html"
    }
}
