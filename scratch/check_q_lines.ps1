$c = [System.IO.File]::ReadAllLines("chapter_6.html")
for ($i = 0; $i -lt $c.Length; $i++) {
    if ($c[$i] -match 'id="questions-') {
        Write-Host "Line $($i+1): $($c[$i].Trim())"
    }
}
