param(
    [string]$ChapterFile = "chapter_1.html"
)

$fullPath = Join-Path (Get-Location) $ChapterFile
if (-not (Test-Path $fullPath)) {
    Write-Host "File not found: $ChapterFile"
    exit 1
}

$content = [System.IO.File]::ReadAllText($fullPath, [System.Text.Encoding]::UTF8)
Write-Host "File: $ChapterFile (Length: $($content.Length) chars)"

# Tag balance
$tagNames = @("div", "section", "main", "aside", "details", "summary", "button", "script")
foreach ($t in $tagNames) {
    $openCount = [regex]::Matches($content, "<$t\b[^>]*>", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase).Count
    $closeCount = [regex]::Matches($content, "</$t>", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase).Count
    $diff = $openCount - $closeCount
    Write-Host "  Tag <$t>: open=$openCount, close=$closeCount, diff=$diff"
}

# Find tabs
$tabs = [regex]::Matches($content, '<section[^>]*id=["''](tab-[\w\-]+)["''][^>]*>')
Write-Host "`nTabs found: $($tabs.Count)"
foreach ($t in $tabs) {
    $tabId = $t.Groups[1].Value
    $start = $content.IndexOf($t.Value)
    $end = $content.IndexOf("</section>", $start)
    $tabLen = if ($end -gt $start) { $end - $start } else { 0 }
    $tabText = if ($tabLen -gt 0) { $content.Substring($start, $tabLen) } else { "" }
    $svgs = [regex]::Matches($tabText, '<svg\b', [System.Text.RegularExpressions.RegexOptions]::IgnoreCase).Count
    $simButtons = [regex]::Matches($tabText, 'openSingleSim').Count
    Write-Host "  Tab: $tabId | Length: $tabLen chars | SVGs: $svgs | Sim buttons: $simButtons"
}
