1..8 | ForEach-Object {
    $f = "chapter_$_.html"
    $text = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
    $hasHeebo = $text.Contains("Heebo")
    $hasFA = $text.Contains("font-awesome") -or $text.Contains("fontawesome")
    $hasTailwind = $text.Contains("tailwindcss")
    $hasKatex = $text.Contains("katex")
    Write-Output "$f -> Heebo: $hasHeebo | FA: $hasFA | Tailwind: $hasTailwind | KaTeX: $hasKatex"
}
