$html = [System.IO.File]::ReadAllText('chapter_2.html', [System.Text.Encoding]::UTF8)
$boxMatches = [regex]::Matches($html, 'class="q-item-box')
Write-Host "Total MCQ boxes found in chapter_2:" $boxMatches.Count

$btnMatches = [regex]::Matches($html, 'class="q-option-btn"')
Write-Host "Total Option buttons found in chapter_2:" $btnMatches.Count

$ratio = $btnMatches.Count / $boxMatches.Count
Write-Host "Ratio of options per MCQ:" $ratio

if ($boxMatches.Count * 4 -eq $btnMatches.Count) {
    Write-Host "CONFIRMED: Exactly 4 options per MCQ across all" $boxMatches.Count "questions!"
} else {
    Write-Warning "Mismatch in 4-options ratio!"
}
