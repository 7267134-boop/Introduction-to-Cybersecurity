$c = [System.IO.File]::ReadAllText("chapter_8.html", [System.Text.Encoding]::UTF8)
$lines = $c -split "`r?`n"

# Check all q-item-box blocks
$boxStartRegex = [regex]'<div class="q-item-box'
$matches = $boxStartRegex.Matches($c)
Write-Host "Total q-item-box count in ch8: $($matches.Count)"

$countFormatB = 0
for ($i = 0; $i -lt $lines.Length; $i++) {
    if ($lines[$i] -match 'handleOptionClick\(([^)]*)\)') {
        if ($lines[$i] -match "'q8_\d+_\d+_opt\d+'") {
            $countFormatB++
            if ($countFormatB -le 5) {
                Write-Host "Format B in ch8 at line $($i+1): $($lines[$i].Trim())"
            }
        }
    }
}
Write-Host "Total Format B in ch8: $countFormatB"
