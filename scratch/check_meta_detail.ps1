$ErrorActionPreference = "Stop"

$baseDir = (Get-Item $PSScriptRoot).Parent.FullName
$htmlPath = "$baseDir\chapter_8.html"
$termsPath = "$baseDir\scratch\find_meta_ch8.txt"

$content = [System.IO.File]::ReadAllText($htmlPath, [System.Text.Encoding]::UTF8)
$terms = [System.IO.File]::ReadAllLines($termsPath, [System.Text.Encoding]::UTF8)

for ($i = 0; $i -lt $terms.Count; $i++) {
    $t = $terms[$i].Trim()
    if ($t.Length -eq 0) { continue }
    $cnt = ([regex]::Matches($content, [regex]::Escape($t))).Count
    Write-Host "Index $i - count = $cnt"
    if ($cnt -gt 0) {
        $idx = $content.IndexOf($t)
        $start = [Math]::Max(0, $idx - 50)
        $len = [Math]::Min(120, $content.Length - $start)
        $snippet = $content.Substring($start, $len)
        [System.IO.File]::WriteAllText("$baseDir\scratch\match_snippet.txt", "Match at $idx for term index $i`r`n$snippet", [System.Text.Encoding]::UTF8)
    }
}
