$files = Get-ChildItem -Path . -Filter "chapter_*.html"
foreach ($file in $files) {
    $text = [System.IO.File]::ReadAllText($file.FullName, [System.Text.Encoding]::UTF8)
    $hasKatex = $text.Contains("katex")
    $hasMathJax = $text.Contains("mathjax") -or $text.Contains("MathJax")
    $hasAutoRender = $text.Contains("auto-render")
    $hasDelimiterConfig = $text.Contains("delimiters")
    Write-Output "$($file.Name) -> KaTeX: $hasKatex | MathJax: $hasMathJax | AutoRender: $hasAutoRender | DelimitersConfig: $hasDelimiterConfig"
}
$idxText = [System.IO.File]::ReadAllText("index.html", [System.Text.Encoding]::UTF8)
Write-Output "index.html -> KaTeX: $($idxText.Contains('katex')) | MathJax: $($idxText.Contains('mathjax') -or $idxText.Contains('MathJax'))"
