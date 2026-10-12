$curr = Get-Location
$f = Join-Path $curr "chapter_1.html"
$c = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
$idx = $c.IndexOf("FIPS 199")
$start = $c.LastIndexOf("<div class=`"border", $idx)
$end = $c.IndexOf("</div>`r`n                    </div>", $idx)
Write-Host "Start: $start, End: $end"
$snippet = $c.Substring($start, $end - $start + 28)
[System.IO.File]::WriteAllText((Join-Path $curr "scratch\old_fips_mcq.html"), $snippet, [System.Text.Encoding]::UTF8)
Write-Host "Extracted old FIPS MCQ to scratch\old_fips_mcq.html"
