$ErrorActionPreference = "Stop"
$file = Join-Path $PSScriptRoot "..\chapter_5.html"
$content = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)

Write-Output "Validating chapter_5.html..."
$tags = @("div", "main", "aside", "details", "button", "script", "table")
foreach ($t in $tags) {
    $openCount = ([System.Text.RegularExpressions.Regex]::Matches($content, "<$t\b[^>]*>", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)).Count
    $closeCount = ([System.Text.RegularExpressions.Regex]::Matches($content, "</$t>", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)).Count
    $delta = $openCount - $closeCount
    Write-Output "Tag <$t>: Open=$openCount, Close=$closeCount, Delta=$delta"
}
