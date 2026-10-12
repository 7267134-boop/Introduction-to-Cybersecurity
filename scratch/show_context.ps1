$curr = Get-Location
$f = Join-Path $curr "chapter_1.html"
$c = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
$idx = $c.IndexOf("FIPS 199")
$sub = $c.Substring($idx - 300, 600)
[System.IO.File]::WriteAllText((Join-Path $curr "scratch\fips_context.txt"), $sub, [System.Text.Encoding]::UTF8)
Write-Host "Wrote context to scratch\fips_context.txt"
