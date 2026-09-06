1..8 | ForEach-Object {
    $f = "chapter_$_.html"
    $lines = Get-Content $f
    for ($i = 0; $i -lt $lines.Length; $i++) {
        if ($lines[$i] -match "function showTab\(") {
            Write-Output "$f : line $($i+1): $($lines[$i].Trim())"
        }
    }
}
