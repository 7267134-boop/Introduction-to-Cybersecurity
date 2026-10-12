$html = [System.IO.File]::ReadAllText('chapter_1.html', [System.Text.Encoding]::UTF8)

Write-Host "=== CHAPTER 1 QA VALIDATION REPORT ==="
Write-Host "File Size: " $html.Length " characters"

# 1. Tag balances
$tags = @('div', 'section', 'main', 'aside', 'script', 'details')
foreach ($t in $tags) {
    $openCount = [regex]::Matches($html, "<$t(\s+[^>]*)?>").Count
    $closeCount = [regex]::Matches($html, "</$t>").Count
    $diff = $openCount - $closeCount
    Write-Host "Tag <$t>: Open=$openCount, Close=$closeCount, Diff=$diff"
}

# 2. Check tab sections
$tabs = @('tab-cia', 'tab-threats', 'tab-standards', 'tab-privacy')
foreach ($t in $tabs) {
    $foundSec = $html.Contains('id="' + $t + '"')
    $foundQ = $html.Contains('id="questions-' + $t + '"')
    Write-Host "Section [$t]: Content=$foundSec, Questions=$foundQ"
}

# 3. Questions and MCQs count
$boxMatches = [regex]::Matches($html, 'class="q-item-box')
$btnMatches = [regex]::Matches($html, 'class="q-option-btn"')
$detailsMatches = [regex]::Matches($html, '<details class="group')

Write-Host "`nTotal Open Questions (<details class=`"group`"): " $detailsMatches.Count
Write-Host "Total MCQ boxes: " $boxMatches.Count
Write-Host "Total MCQ option buttons: " $btnMatches.Count
$ratio = $btnMatches.Count / $boxMatches.Count
Write-Host "Ratio options per MCQ: " $ratio

Write-Host "=== VALIDATION COMPLETED ==="
