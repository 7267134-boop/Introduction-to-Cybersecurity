$ErrorActionPreference = "Stop"

$baseDir = (Get-Item $PSScriptRoot).Parent.FullName
$htmlPath = "$baseDir\chapter_8.html"
$termsPath = "$baseDir\scratch\find_meta_ch8.txt"

$content = [System.IO.File]::ReadAllText($htmlPath, [System.Text.Encoding]::UTF8)
$terms = [System.IO.File]::ReadAllLines($termsPath, [System.Text.Encoding]::UTF8)

Write-Host "Scanning for forbidden meta terms..."
$foundCount = 0
foreach ($term in $terms) {
    $trimmed = $term.Trim()
    if ($trimmed.Length -eq 0) { continue }
    $matches = [regex]::Matches($content, [regex]::Escape($trimmed))
    if ($matches.Count -gt 0) {
        Write-Host "FOUND META TERM: '$trimmed' (Count: $($matches.Count))"
        $foundCount += $matches.Count
    }
}

if ($foundCount -eq 0) {
    Write-Host "SUCCESS: ZERO FORBIDDEN META TERMS FOUND!"
} else {
    Write-Host "WARNING: Found $foundCount occurrences of meta terms."
}
