$lines = Get-Content chapter_6.html
for ($i = 0; $i -lt $lines.Length; $i++) {
    if ($lines[$i] -match "SIMULATION" -or $lines[$i] -match "deep-sim" -or $lines[$i] -match "Bridge") {
        Write-Output "$($i+1): $($lines[$i].Trim())"
    }
}
