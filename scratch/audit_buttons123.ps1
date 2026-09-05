[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

Get-ChildItem -Filter "chapter_*.html" | Where-Object { $_.Name -match 'chapter_[123]\.html' } | ForEach-Object {
    $file = $_.Name
    $content = [System.IO.File]::ReadAllText($_.FullName, [System.Text.Encoding]::UTF8)
    Write-Output "========================================"
    Write-Output "FILE: $file"
    Write-Output "========================================"
    
    # Check section IDs
    $sectionMatches = [regex]::Matches($content, '<section\s+id="([^"]+)"')
    $sectionIds = @()
    foreach ($sm in $sectionMatches) {
        $sectionIds += $sm.Groups[1].Value
    }
    Write-Output ("SECTIONS DEFINED: " + ($sectionIds -join ", "))
    
    # Check showTab calls in buttons
    $btnMatches = [regex]::Matches($content, '<button[^>]*onclick="showTab\(''([^'']+)''\)"[^>]*>(.*?)</button>', [System.Text.RegularExpressions.RegexOptions]::Singleline)
    foreach ($bm in $btnMatches) {
        $target = $bm.Groups[1].Value
        $text = [regex]::Replace($bm.Groups[2].Value, '<[^>]+>', ' ')
        $text = [regex]::Replace($text, '\s+', ' ').Trim()
        $exists = if ($sectionIds -contains $target) { "EXISTS" } else { "MISSING_TARGET" }
        Write-Output "  Button target: '$target' [$exists] - text: $text"
    }
}
