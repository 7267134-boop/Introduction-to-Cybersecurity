$html = [System.IO.File]::ReadAllText("chapter_2_backup.html", [System.Text.Encoding]::UTF8)
$termsFile = Join-Path "." "scratch\ch2\terms_diagrams.txt"
$terms = [System.IO.File]::ReadAllLines($termsFile, [System.Text.Encoding]::UTF8)

foreach ($t in $terms) {
    if ([string]::IsNullOrWhiteSpace($t)) { continue }
    $t = $t.Trim()
    $idx = $html.IndexOf($t)
    if ($idx -ge 0) {
        $start = [Math]::Max(0, $idx - 150)
        $len = [Math]::Min(1200, $html.Length - $start)
        $snippet = $html.Substring($start, $len)
        Write-Host "=========================================="
        Write-Host "FOUND: $t at index $idx"
        Write-Host "=========================================="
        Write-Host $snippet
        Write-Host "`n"
    } else {
        Write-Host "NOT FOUND: $t"
    }
}
