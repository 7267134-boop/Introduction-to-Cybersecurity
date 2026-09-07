$content = Get-Content 'scratch/tab3_clean.html' -Raw -Encoding UTF8
$openCount = ([regex]::Matches($content, '<div[\s>]')).Count
$closeCount = ([regex]::Matches($content, '</div>')).Count
Write-Host "tab3_clean.html - Open div: $openCount, Close div: $closeCount"
