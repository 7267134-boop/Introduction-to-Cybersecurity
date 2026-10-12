$htmlPath = Join-Path $PSScriptRoot "..\chapter_1.html"
$filterPath = Join-Path $PSScriptRoot "filter_books.txt"

$lines = [System.IO.File]::ReadAllLines($htmlPath, [System.Text.Encoding]::UTF8)

# filter_books.txt contains book terms
$filter = [System.IO.File]::ReadAllLines($filterPath, [System.Text.Encoding]::UTF8)

Write-Host "=== BOOK / GUIDE REFERENCES ==="
for ($i = 0; $i -lt $lines.Length; $i++) {
    $line = $lines[$i]
    foreach ($term in $filter) {
        $t = $term.Trim()
        if ([string]::IsNullOrWhiteSpace($t)) { continue }
        if ($line -match [regex]::Escape($t)) {
            Write-Host "Line $($i+1) [$t]: $($line.Trim())"
            break
        }
    }
}
