$html = [System.IO.File]::ReadAllText("chapter_2.html", [System.Text.Encoding]::UTF8)

Write-Host "=== CHECKING FOR OUT-OF-SYLLABUS BLOAT ==="
$bloatFile = Join-Path "." "scratch\ch2\terms_bloat.txt"
$bloatTerms = [System.IO.File]::ReadAllLines($bloatFile, [System.Text.Encoding]::UTF8)

foreach ($b in $bloatTerms) {
    if ([string]::IsNullOrWhiteSpace($b)) { continue }
    $count = [regex]::Matches($html, [regex]::Escape($b.Trim()), "IgnoreCase").Count
    if ($count -gt 0) {
        Write-Host "WARNING: Bloat term '$b' found $count times" -ForegroundColor Yellow
    } else {
        Write-Host "CLEAN: Bloat term '$b' not found" -ForegroundColor Green
    }
}

Write-Host "`n=== CHECKING FOR MANDATORY SYLLABUS CONCEPTS ==="
$syllabusFile = Join-Path "." "scratch\ch2\terms_syllabus.txt"
$syllabusTerms = [System.IO.File]::ReadAllLines($syllabusFile, [System.Text.Encoding]::UTF8)

foreach ($s in $syllabusTerms) {
    if ([string]::IsNullOrWhiteSpace($s)) { continue }
    $count = [regex]::Matches($html, [regex]::Escape($s.Trim()), "IgnoreCase").Count
    if ($count -gt 0) {
        Write-Host "VERIFIED: Syllabus term '$s' found $count times" -ForegroundColor Green
    } else {
        Write-Host "ERROR: Syllabus term '$s' MISSING!" -ForegroundColor Red
    }
}
