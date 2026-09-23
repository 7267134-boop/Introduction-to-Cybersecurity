$content = [System.IO.File]::ReadAllText("chapter_6.html", [System.Text.Encoding]::UTF8)
$lines = $content -split "`r?`n"

$count = 0
for ($i = 0; $i -lt $lines.Length; $i++) {
    if ($lines[$i] -match "handleOptionClick") {
        $count++
        # Check if line has unescaped quotes or invalid syntax
        $line = $lines[$i]
        # Let's inspect the line
        # Write-Host "$($i+1): $line"
    }
}
Write-Host "Total lines with handleOptionClick: $count"
