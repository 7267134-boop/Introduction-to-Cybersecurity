$c = [System.IO.File]::ReadAllLines("chapter_6.html")
for ($i = 0; $i -lt $c.Length; $i++) {
    if ($c[$i] -match "handleOptionClick" -and $c[$i] -match "''") {
        Write-Host "Line $($i+1): $($c[$i].Trim())"
    }
}
