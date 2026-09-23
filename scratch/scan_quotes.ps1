$lines = [System.IO.File]::ReadAllLines("chapter_6.html")
$found = 0
for ($i = 0; $i -lt $lines.Length; $i++) {
    $line = $lines[$i]
    if ($line -match 'onclick="[^"]*''[^"]*"') {
        # Check if there are internal single quotes inside '...'
        $matches = [regex]::Matches($line, "'([^']*)'")
        # If there are consecutive single quotes or odd quotes
        if ($line -match "''") {
            Write-Host "Double single quote at line $($i+1): $line"
            $found++
        }
    }
}
Write-Host "Total found: $found"
