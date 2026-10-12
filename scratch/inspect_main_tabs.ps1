$lines = Get-Content chapter_7.html
for ($i = 305; $i -lt 1530; $i++) {
    $line = $lines[$i]
    if ($line -match '<h1' -or $line -match '<h2' -or $line -match '<h3' -or $line -match '<section id=' -or $line -match 'class="concept-box' -or $line -match 'id="sim-') {
        Write-Output ("Line " + ($i + 1) + ": " + $line.Trim())
    }
}
