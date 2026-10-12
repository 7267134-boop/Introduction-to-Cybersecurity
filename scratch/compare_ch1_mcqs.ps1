$bak = [System.IO.File]::ReadAllText('chapter_1.html.bak', [System.Text.Encoding]::UTF8)
$curr = [System.IO.File]::ReadAllText('chapter_1.html', [System.Text.Encoding]::UTF8)

Write-Host "=== MCQS IN chapter_1.html.bak ==="
$mBak = [regex]::Matches($bak, '<div class="q-item-box.*?<strong[^>]*>(.*?)</strong>', [System.Text.RegularExpressions.RegexOptions]::Singleline)
foreach ($m in $mBak) {
    Write-Host "- " $m.Groups[1].Value.Trim()
}

Write-Host "`n=== MCQS IN current chapter_1.html ==="
$mCurr = [regex]::Matches($curr, '<div class="q-item-box.*?<strong[^>]*>(.*?)</strong>', [System.Text.RegularExpressions.RegexOptions]::Singleline)
foreach ($m in $mCurr) {
    Write-Host "- " $m.Groups[1].Value.Trim()
}
