$content = git show 066a3f0:chapter_6.html | Out-String
Write-Host "Contains handleOptionClick: $($content.Contains('handleOptionClick'))"
Write-Host "Contains ע''י: $($content.Contains("ע''י"))"
Write-Host "Contains גאדג''ט: $($content.Contains("גאדג''ט"))"
Write-Host "Contains showQuestions: $($content.Contains('function showQuestions'))"
