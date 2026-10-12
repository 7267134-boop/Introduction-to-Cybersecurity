$lines = Get-Content chapter_7.html
for ($i = 1530; $i -lt $lines.Count; $i++) {
    $line = $lines[$i]
    if ($line -match '<div id="questions-tab-' -or $line -match '<div id="simulations-store"' -or $line -match '<div id="question-modal"' -or $line -match '<div id="single-sim-modal"' -or $line -match '<script' -or $line -match '</body>') {
        Write-Output ("Line " + ($i + 1) + ": " + $line.Trim())
    }
}
