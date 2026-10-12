$lines = Get-Content chapter_7.html
for ($i = 0; $i -lt $lines.Count; $i++) {
    $line = $lines[$i]
    if ($line -match 'sim_7_') {
        Write-Output ("Line " + ($i + 1) + ": " + $line.Trim())
    }
}
