$curr = Get-Location
$f = Join-Path $curr "chapter_2.html"
$c = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
$idx = $c.IndexOf("2.6")
Write-Host "Found 2.6 at index $idx"
if ($idx -ge 0) {
    Write-Host ($c.Substring($idx - 100, 500))
}
