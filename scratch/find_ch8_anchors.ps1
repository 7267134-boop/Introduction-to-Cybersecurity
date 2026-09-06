$lines = Get-Content chapter_8.html
for ($i = 0; $i -lt $lines.Length; $i++) {
    if ($lines[$i] -match '<section id="tab-' -or $lines[$i] -match '<!-- Navigation Buttons -->' -or $lines[$i] -match '<!-- SIMULATION') {
        Write-Output "$($i+1): $($lines[$i].Trim())"
    }
}
