$files = @("chapter_1.html", "chapter_2.html", "chapter_3.html", "chapter_4.html", "chapter_5.html", "chapter_6.html", "chapter_7.html", "chapter_8.html", "index.html")

$newMathBlock = @"
    <!-- MathJax 3 (Formula & Mathematical Symbols Rendering) -->
    <script>
        window.MathJax = {
            tex: {
                inlineMath: [['$', '$'], ['\\(', '\\)']],
                displayMath: [['$$', '$$'], ['\\[', '\\]']],
                processEscapes: true,
                processEnvironments: true
            },
            options: {
                skipHtmlTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code']
            }
        };
    </script>
    <script id="MathJax-script" async src="https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js"></script>

    <!-- KaTeX Math Rendering Fallback & Auto-Render -->
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.css">
    <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.js"></script>
    <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/contrib/auto-render.min.js"></script>
    <script defer src="assets/js/math_render.js"></script>
"@

$regex = [regex]'(?s)<!--\s*KaTeX.*?<script defer src="assets/js/math_render\.js"></script>'

foreach ($f in $files) {
    $content = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
    if ($regex.IsMatch($content)) {
        $updated = $regex.Replace($content, $newMathBlock, 1)
        [System.IO.File]::WriteAllText($f, $updated, [System.Text.Encoding]::UTF8)
        Write-Host "Updated math in $f"
    } else {
        Write-Host "WARNING: Could not find math block in $f"
    }
}
