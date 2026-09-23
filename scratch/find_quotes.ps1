$files = @("chapter_6.html", "chapter_8.html")
foreach ($f in $files) {
    Write-Host "Scanning $f for double single-quotes..."
    $lines = [System.IO.File]::ReadAllLines($f, [System.Text.Encoding]::UTF8)
    for ($i = 0; $i -lt $lines.Length; $i++) {
        $line = $lines[$i]
        if ($line.Contains("''")) {
            Write-Host "$f line $($i+1): $line"
        }
    }
}
