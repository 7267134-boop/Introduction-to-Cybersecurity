$curr = Get-Location
$f = Join-Path $curr "chapter_1.html"
$content = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
$navBtns = [regex]::Matches($content, 'onclick=["\x27]([^"\x27]*tab[^"\x27]*)["\x27]')
foreach ($b in $navBtns) {
    Write-Host ("Nav btn: " + $b.Groups[1].Value)
}
$sections = [regex]::Matches($content, '<section[^>]*id=["\x27]([^"\x27]+)["\x27]')
foreach ($s in $sections) {
    Write-Host ("Section: " + $s.Groups[1].Value)
}
