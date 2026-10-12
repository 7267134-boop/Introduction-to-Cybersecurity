$lines = Get-Content chapter_7.html
for ($i = 1525; $i -lt [Math]::Min(1700, $lines.Count); $i++) {
    $line = $lines[$i]
    if ($line -match '<div id=' -or $line -match '<script' -or $line -match '<aside' -or $line -match 'class="modal' -or $line -match 'id="question-modal' -or $line -match 'id="simulations-store') {
        Write-Output ("Line " + ($i + 1) + ": " + $line.Trim())
    }
}
