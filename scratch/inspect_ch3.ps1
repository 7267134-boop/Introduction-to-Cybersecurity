$path = 'chapter_3.html'
$content = [System.IO.File]::ReadAllText($path, [System.Text.Encoding]::UTF8)

Write-Output ("Chapter 3 File Size: " + $content.Length + " bytes")

# Find sections
$sectionMatches = [regex]::Matches($content, '<section\s+[^>]*id=["'']([^"'']+)["''][^>]*>', [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
Write-Output ("Total <section> tags: " + $sectionMatches.Count)
foreach ($m in $sectionMatches) {
    Write-Output ("Section ID: " + $m.Groups[1].Value)
}

# Find sub-chapters/tabs
$tabMatches = [regex]::Matches($content, '<button\s+[^>]*onclick=["'']switchTab\([''"]([^''"]+)[''"]\)', [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
Write-Output ("Tab buttons found: " + $tabMatches.Count)
foreach ($t in $tabMatches) {
    Write-Output ("Tab switchTab target: " + $t.Groups[1].Value)
}

# Check existing visual aids or svgs
$svgCount = ([regex]::Matches($content, '<svg\s', [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)).Count
Write-Output ("Total SVG tags: " + $svgCount)

# Check tag deltas
$tags = @('div', 'section', 'main', 'aside', 'script', 'button', 'details', 'summary')
foreach ($t in $tags) {
    $opens = ([regex]::Matches($content, "<$t(\s+[^>]*)?>", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)).Count
    $closes = ([regex]::Matches($content, "</$t>", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)).Count
    Write-Output ("Tag <$t>: open=$opens, close=$closes, delta=" + ($opens - $closes))
}
