$b = [System.IO.File]::ReadAllBytes('chapter_6.html')
Write-Host "Length: $($b.Length)"
Write-Host "First 10 bytes: $($b[0..9] -join ' ')"
