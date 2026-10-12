$htmlPath = Join-Path $PSScriptRoot "..\chapter_1.html"
$termsPath = Join-Path $PSScriptRoot "search_terms.txt"

$html = [System.IO.File]::ReadAllText($htmlPath, [System.Text.Encoding]::UTF8)
$lines = [System.IO.File]::ReadAllLines($termsPath, [System.Text.Encoding]::UTF8)

Write-Host "=== SEARCH RESULTS IN chapter_1.html ==="
foreach ($line in $lines) {
    $term = $line.Trim()
    if ([string]::IsNullOrWhiteSpace($term)) { continue }
    $pattern = [regex]::Escape($term)
    $matches = [regex]::Matches($html, $pattern, [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
    Write-Host "$term : $($matches.Count)"
}
