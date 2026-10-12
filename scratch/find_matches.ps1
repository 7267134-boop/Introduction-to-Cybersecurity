$htmlPath = Join-Path $PSScriptRoot "..\chapter_1.html"
$filterPath = Join-Path $PSScriptRoot "filter_terms.txt"

$lines = [System.IO.File]::ReadAllLines($htmlPath, [System.Text.Encoding]::UTF8)
$filter = [System.IO.File]::ReadAllLines($filterPath, [System.Text.Encoding]::UTF8)

Write-Host "=== MATCH DETAILS ==="
for ($i = 0; $i -lt $lines.Length; $i++) {
    $line = $lines[$i]
    foreach ($term in $filter) {
        $t = $term.Trim()
        if ([string]::IsNullOrWhiteSpace($t)) { continue }
        if ($line -match [regex]::Escape($t)) {
            $snippet = if ($line.Length -gt 120) { $line.Substring(0, 120) + "..." } else { $line }
            Write-Host "Line $($i+1) [$t]: $($snippet.Trim())"
        }
    }
}
