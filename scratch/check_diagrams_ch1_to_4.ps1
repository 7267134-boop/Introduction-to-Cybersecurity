$chapters = @("chapter_1.html", "chapter_2.html", "chapter_3.html", "chapter_4.html", "chapter_5.html")

foreach ($ch in $chapters) {
    $fullPath = Join-Path (Get-Location) $ch
    if (-not (Test-Path $fullPath)) { continue }
    $content = [System.IO.File]::ReadAllText($fullPath, [System.Text.Encoding]::UTF8)
    Write-Host "================== $ch =================="
    
    $tabRegex = [regex]'<section[^>]*id=["''](tab-[^"'']+)["''][^>]*>'
    $matches = $tabRegex.Matches($content)
    
    Write-Host "Found $($matches.Count) tab sections"
    foreach ($m in $matches) {
        $tabId = $m.Groups[1].Value
        
        # Find start of this tab and next tab or main end
        $startIdx = $content.IndexOf($m.Value)
        $endIdx = $content.IndexOf("</section>", $startIdx)
        if ($endIdx -gt $startIdx) {
            $tabHtml = $content.Substring($startIdx, ($endIdx - $startIdx))
            $svgCount = [regex]::Matches($tabHtml, '<svg', [System.Text.RegularExpressions.RegexOptions]::IgnoreCase).Count
            Write-Host "  Tab: $tabId | SVGs: $svgCount"
        }
    }
}
