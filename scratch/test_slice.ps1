$lines = Get-Content 'chapter_1.html' -Encoding UTF8
$sub = $lines[2507..2988] -join "`n"
$openSub = ([regex]::Matches($sub, '<div[\s>]')).Count
$closeSub = ([regex]::Matches($sub, '</div>')).Count
Write-Host "Target slice Open: $openSub, Close: $closeSub"
