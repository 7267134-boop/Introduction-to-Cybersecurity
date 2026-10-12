param([string]$target = "chapter_1.html")
$curr = Get-Location
$f = Join-Path $curr $target
if (Test-Path $f) {
    $c = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
    $purgePatterns = @(
        "FIPS 199",
        "High Water Mark",
        "קו המים העליונים",
        "STRIDE",
        "RFC 2828",
        "סלצר ושרודר",
        "Saltzer",
        "Common Criteria",
        "EAL",
        "Slowloris",
        "ARP Poisoning"
    )
    $metaPatterns = @(
        "במדריך הלמידה",
        "ספר הקורס",
        "בספר הקורס",
        "בספר הלימוד",
        "עמודים \d+",
        "עמ' \d+"
    )
    Write-Host "=== Compliance Check: $target ==="
    $clean = $true
    foreach ($p in $purgePatterns) {
        $cnt = [regex]::Matches($c, [regex]::Escape($p), [System.Text.RegularExpressions.RegexOptions]::IgnoreCase).Count
        if ($cnt -gt 0) {
            Write-Host "   PURGE TERM FOUND: '$p' ($cnt occurrences)" -ForegroundColor Red
            $clean = $false
        }
    }
    foreach ($m in $metaPatterns) {
        $cnt = [regex]::Matches($c, $m, [System.Text.RegularExpressions.RegexOptions]::IgnoreCase).Count
        if ($cnt -gt 0) {
            Write-Host "   META TERM FOUND: '$m' ($cnt occurrences)" -ForegroundColor Red
            $clean = $false
        }
    }
    if ($clean) {
        Write-Host ">>> SUCCESS: 100% Clean! 0 Purge items, 0 Meta references." -ForegroundColor Green
    }
}
