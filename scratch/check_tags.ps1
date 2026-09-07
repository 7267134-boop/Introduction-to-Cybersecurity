$c = Get-Content chapter_1.html -Raw
$open = ([regex]::Matches($c, '<div[\s>]')).Count
$close = ([regex]::Matches($c, '</div>')).Count
Write-Host "Opens: $open, Closes: $close, Diff: $($open - $close)"
