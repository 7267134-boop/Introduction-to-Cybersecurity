$files = Get-ChildItem "chapter_*.html"
foreach ($f in $files) {
    $lines = [System.IO.File]::ReadAllLines($f.FullName)
    $closes = 0
    for ($i = 0; $i -lt $lines.Length; $i++) {
        if ($lines[$i] -match '</html>') {
            $closes++
            Write-Host "$($f.Name): </html> at line $($i+1)"
        }
    }
    Write-Host "$($f.Name): Total lines = $($lines.Length), Total </html> = $closes`n"
}
