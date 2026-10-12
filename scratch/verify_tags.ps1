param([string]$target = "chapter_1.html")
$curr = Get-Location
$f = Join-Path $curr $target
if (Test-Path $f) {
    $c = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
    $tags = @('div', 'section', 'main', 'aside', 'script', 'details', 'summary', 'button', 'table')
    Write-Host "=== Tag Balance Verification: $target ==="
    $allBalanced = $true
    foreach ($t in $tags) {
        $open = [regex]::Matches($c, "<$t(\s+[^>]*)?>", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase).Count
        $close = [regex]::Matches($c, "</$t>", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase).Count
        $diff = $open - $close
        if ($diff -ne 0) { $allBalanced = $false }
        Write-Host "   <$t>: Open=$open, Close=$close, Diff=$diff"
    }
    if ($allBalanced) {
        Write-Host ">>> SUCCESS: All tags perfectly balanced (Delta=0)!" -ForegroundColor Green
    } else {
        Write-Host ">>> WARNING: Imbalance detected!" -ForegroundColor Red
    }
}
