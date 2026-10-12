$bak2 = [System.IO.File]::ReadAllText("chapter_2_backup.html", [System.Text.Encoding]::UTF8)
$curr2 = [System.IO.File]::ReadAllText("chapter_2.html", [System.Text.Encoding]::UTF8)

Write-Host "=== CHAPTER 2 BACKUP VS CURRENT ==="
Write-Host "Bak2 length: $($bak2.Length), Curr2 length: $($curr2.Length)"

# Find question containers or IDs in Bak2
$matchesBak2 = [regex]::Matches($bak2, 'id="([^"]*question[^"]*)"')
Write-Host "Bak2 question IDs count: $($matchesBak2.Count)"
foreach ($m in $matchesBak2) {
    Write-Host "  ID: $($m.Groups[1].Value)"
}

$matchesCurr2 = [regex]::Matches($curr2, 'id="([^"]*question[^"]*)"')
Write-Host "Curr2 question IDs count: $($matchesCurr2.Count)"
foreach ($m in $matchesCurr2) {
    Write-Host "  ID: $($m.Groups[1].Value)"
}

# Let's count details tags (open questions)
$detailsBak2 = [regex]::Matches($bak2, '<details')
$detailsCurr2 = [regex]::Matches($curr2, '<details')
Write-Host "Bak2 <details> count: $($detailsBak2.Count)"
Write-Host "Curr2 <details> count: $($detailsCurr2.Count)"

# Let's count q-item-box (MCQ questions)
$mcqBak2 = [regex]::Matches($bak2, 'q-item-box')
$mcqCurr2 = [regex]::Matches($curr2, 'q-item-box')
Write-Host "Bak2 q-item-box count: $($mcqBak2.Count)"
Write-Host "Curr2 q-item-box count: $($mcqCurr2.Count)"
