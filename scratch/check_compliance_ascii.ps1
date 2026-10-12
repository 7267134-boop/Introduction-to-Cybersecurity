param([string]$target = "chapter_1.html")
$curr = Get-Location
$f = Join-Path $curr $target
$pfile = Join-Path $curr "scratch\purge_terms.txt"
if ((Test-Path $f) -and (Test-Path $pfile)) {
    $c = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
    $lines = [System.IO.File]::ReadAllLines($pfile, [System.Text.Encoding]::UTF8)
    Write-Host "=== Pure ASCII Compliance Check: $target ==="
    $clean = $true
    foreach ($term in $lines) {
        $term = $term.Trim()
        if ($term.Length -gt 0) {
            $cnt = [regex]::Matches($c, [regex]::Escape($term), [System.Text.RegularExpressions.RegexOptions]::IgnoreCase).Count
            if ($cnt -gt 0) {
                Write-Host "   FLAGGED TERM FOUND: '$term' ($cnt occurrences)"
                $clean = $false
            }
        }
    }
    if ($clean) {
        Write-Host ">>> SUCCESS: 100% Clean! 0 Flagged items found."
    }
}
