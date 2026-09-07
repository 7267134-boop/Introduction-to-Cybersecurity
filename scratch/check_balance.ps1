param($filePath)
$content = [System.IO.File]::ReadAllText($filePath)
$divOpens = ([regex]::Matches($content, '<div\b', 'IgnoreCase')).Count
$divCloses = ([regex]::Matches($content, '</div>', 'IgnoreCase')).Count
$secOpens = ([regex]::Matches($content, '<section\b', 'IgnoreCase')).Count
$secCloses = ([regex]::Matches($content, '</section>', 'IgnoreCase')).Count
Write-Host "$filePath :"
Write-Host "  divs: opens=$divOpens, closes=$divCloses, diff=$($divOpens - $divCloses)"
Write-Host "  sections: opens=$secOpens, closes=$secCloses, diff=$($secOpens - $secCloses)"
