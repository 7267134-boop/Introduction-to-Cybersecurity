$repoPath = "$PSScriptRoot\questions_repo.html"
$txt = [System.IO.File]::ReadAllText($repoPath, [System.Text.Encoding]::UTF8)

$openCount = ([System.Text.RegularExpressions.Regex]::Matches($txt, '<details class="group')).Count
$mcqCount = ([System.Text.RegularExpressions.Regex]::Matches($txt, 'שאלה אמריקאית')).Count
$btnCount = ([System.Text.RegularExpressions.Regex]::Matches($txt, '<button class="q-option-btn"')).Count
$ratio = $btnCount / $mcqCount

Write-Output "Open Questions: $openCount (Expected: 21)"
Write-Output "MCQ Questions: $mcqCount (Expected: 28)"
Write-Output "Option Buttons: $btnCount (Expected: 112)"
Write-Output "Options-to-MCQ Ratio: $ratio (Expected: 4.0)"
