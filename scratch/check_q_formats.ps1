$c = [System.IO.File]::ReadAllText("chapter_6.html")
$lines = $c -split "`r?`n"

# Check all q-item-box blocks
$boxStartRegex = [regex]'<div class="q-item-box'
$matches = $boxStartRegex.Matches($c)
Write-Host "Total q-item-box count: $($matches.Count)"

# Let's inspect each question's structure
# Find all occurrences of handleOptionClick and see what format they use
for ($i = 0; $i -lt $lines.Length; $i++) {
    if ($lines[$i] -match 'handleOptionClick\(([^)]*)\)') {
        $args = $matches[1]
        # Check if 3rd arg is an ID like 'q..._opt...'
        if ($lines[$i] -match "'q\d+_\d+_\d+_opt\d+'") {
            Write-Host "Format B (ID target) at line $($i+1): $($lines[$i].Trim())"
        }
    }
}
