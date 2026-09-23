$content = [System.IO.File]::ReadAllText("chapter_6.html", [System.Text.Encoding]::UTF8)
$lines = $content -split "`r?`n"

$onclickRegex = [regex]'onclick="([^"]*)"'
$matches = $onclickRegex.Matches($content)

Write-Host "Total onclick handlers found: $($matches.Count)"

$errorCount = 0
foreach ($m in $matches) {
    $code = $m.Groups[1].Value
    # Check for handleOptionClick
    if ($code -match 'handleOptionClick') {
        # Check if there are quotes issues like '' or unbalanced quotes
        # In JS string '...', if there's unescaped ' or ''
        # Let's inspect cases with double single-quotes or unescaped quotes
        if ($code -match "'[^']*''[^']*'") {
            $errorCount++
            Write-Host "Found '' issue: $code"
        }
    }
}
Write-Host "Total potential quote errors: $errorCount"
