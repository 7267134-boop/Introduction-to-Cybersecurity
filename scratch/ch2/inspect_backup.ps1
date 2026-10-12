$html = [System.IO.File]::ReadAllText("chapter_2_backup.html", [System.Text.Encoding]::UTF8)

# Find all <h2> and <h3> tags
$h2Matches = [regex]::Matches($html, "<h[23][^>]*>(.*?)</h[23]>", "Singleline")
Write-Host "Found $($h2Matches.Count) headings in backup:"
$i = 0
foreach ($m in $h2Matches) {
    $text = [regex]::Replace($m.Groups[1].Value, "<[^>]+>", "").Trim()
    if ($text.Length -gt 0) {
        Write-Host "[$i] $text"
        $i++
    }
}

# Find SVG and visual diagram classes
$svgCount = [regex]::Matches($html, "<svg", "IgnoreCase").Count
Write-Host "SVG count: $svgCount"
