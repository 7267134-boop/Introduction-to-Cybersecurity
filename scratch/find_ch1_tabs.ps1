$curr = Get-Location
$f = Join-Path $curr "chapter_1.html"
$content = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
$tabs = [regex]::Matches($content, 'id=["\x27](tab[0-9]+|tab-[0-9]+|sec[0-9]+)["\x27]')
Write-Host "Found tabs: " + ($tabs.Count)
foreach ($t in $tabs) {
    Write-Host "   Tab ID: " + $t.Groups[1].Value
}
