$curr = [System.IO.File]::ReadAllText('scratch/questions_repo.html', [System.Text.Encoding]::UTF8)

# Find all open questions in current
$openMatches = [regex]::Matches($curr, '(<details class="group.*?</details>)', [System.Text.RegularExpressions.RegexOptions]::Singleline)
Write-Host "Current Open Questions count:" $openMatches.Count

# Find all MCQs in current
$mcqMatches = [regex]::Matches($curr, '(<div class="q-item-box.*?</button>\s*</div>\s*<div class="q-feedback-box hidden"></div>\s*</div>)', [System.Text.RegularExpressions.RegexOptions]::Singleline)
Write-Host "Current MCQs count:" $mcqMatches.Count
