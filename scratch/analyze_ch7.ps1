$lines = Get-Content chapter_7.html
Write-Output "Total lines: $($lines.Count)"

for ($i = 0; $i -lt $lines.Count; $i++) {
    $line = $lines[$i]
    if ($line -match 'id="tab-' -or $line -match '<main' -or $line -match '</main>' -or $line -match 'class="tab-content') {
        Write-Output ("Line " + ($i + 1) + ": " + $line.Trim())
    }
}
