$bak1 = [System.IO.File]::ReadAllText("chapter_1.html.bak", [System.Text.Encoding]::UTF8)
$curr1 = [System.IO.File]::ReadAllText("chapter_1.html", [System.Text.Encoding]::UTF8)

Write-Host "=== CHAPTER 1 BACKUP VS CURRENT ==="
Write-Host "Bak1 length: $($bak1.Length), Curr1 length: $($curr1.Length)"

$detailsBak1 = [regex]::Matches($bak1, '<details')
$detailsCurr1 = [regex]::Matches($curr1, '<details')
Write-Host "Bak1 <details> count: $($detailsBak1.Count)"
Write-Host "Curr1 <details> count: $($detailsCurr1.Count)"

$mcqBak1 = [regex]::Matches($bak1, 'q-item-box')
$mcqCurr1 = [regex]::Matches($curr1, 'q-item-box')
Write-Host "Bak1 q-item-box count: $($mcqBak1.Count)"
Write-Host "Curr1 q-item-box count: $($mcqCurr1.Count)"
