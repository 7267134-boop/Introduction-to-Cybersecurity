$curr = Get-Location
$f = Join-Path $curr "chapter_2.html"
$c = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
$sections = [regex]::Matches($c, '<section[^>]*id=["\x27]([^"\x27]+)["\x27]')
Write-Host "Chapter 2 sections:"
foreach ($s in $sections) {
    Write-Host "   " + $s.Groups[1].Value
}
