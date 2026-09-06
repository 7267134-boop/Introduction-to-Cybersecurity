$lines = Get-Content chapter_4.html
for ($i = 0; $i -lt $lines.Length; $i++) {
    if ($lines[$i] -match "SIMULATION" -or $lines[$i] -match "sim_container") {
        Write-Output "$($i+1): $($lines[$i].Trim())"
    }
}
