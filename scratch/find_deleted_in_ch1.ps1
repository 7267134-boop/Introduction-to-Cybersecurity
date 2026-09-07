$orig = git show cf8facf:chapter_1.html
$curr = Get-Content chapter_1.html

# Let's find lines in $orig that contain svg, diagram, canvas, mermaid, or img that are not in $curr
$origDiagrams = @()
for ($i = 0; $i -lt $orig.Length; $i++) {
    $line = $orig[$i]
    if ($line -match '<svg|<canvas|class=".*diagram|mermaid|<img|<iframe') {
        $origDiagrams += "$($i+1): $line"
    }
}

Write-Host "Total diagram/visual lines in original: $($origDiagrams.Count)"
$origDiagrams | Select-Object -First 50 | ForEach-Object { Write-Host $_ }
