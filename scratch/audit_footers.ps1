[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$files = Get-ChildItem -Path "chapter_*.html" | Sort-Object Name

foreach ($f in $files) {
    Write-Output "========================================"
    Write-Output "FILE: $($f.Name)"
    Write-Output "========================================"
    $html = [System.IO.File]::ReadAllText($f.FullName, [System.Text.Encoding]::UTF8)

    # Check overall div balance
    $openDivs = ([System.Text.RegularExpressions.Regex]::Matches($html, '<div\b', 'IgnoreCase')).Count
    $closeDivs = ([System.Text.RegularExpressions.Regex]::Matches($html, '</div>', 'IgnoreCase')).Count
    $openSec = ([System.Text.RegularExpressions.Regex]::Matches($html, '<section\b', 'IgnoreCase')).Count
    $closeSec = ([System.Text.RegularExpressions.Regex]::Matches($html, '</section>', 'IgnoreCase')).Count
    Write-Output "Tag Balance: <div> ($openDivs open, $closeDivs close; Diff=$($openDivs - $closeDivs)), <section> ($openSec open, $closeSec close; Diff=$($openSec - $closeSec))"

    # Extract all sections with class="tab-content"
    $pattern = '(?s)<section\s+id="([^"]+)"\s+class="tab-content([^"]*)"\s*>(.*?)</section>'
    $matches = [System.Text.RegularExpressions.Regex]::Matches($html, $pattern)
    Write-Output "Total tab-content sections matched: $($matches.Count)"

    foreach ($m in $matches) {
        $secId = $m.Groups[1].Value
        $secContent = $m.Groups[3].Value
        
        # Check div balance inside this section
        $secOpenDivs = ([System.Text.RegularExpressions.Regex]::Matches($secContent, '<div\b', 'IgnoreCase')).Count
        $secCloseDivs = ([System.Text.RegularExpressions.Regex]::Matches($secContent, '</div>', 'IgnoreCase')).Count
        
        # Find all buttons / links with showTab or chapter link inside section
        $navMatches = [System.Text.RegularExpressions.Regex]::Matches($secContent, '(?s)<(button|a)\s+[^>]*(onclick="showTab\(''[^'']+''\)"|href="chapter_[^"]+\.html")[^>]*>(.*?)</\1>')
        
        Write-Output "  Section [$secId]: Divs Diff = $($secOpenDivs - $secCloseDivs), Nav elements count: $($navMatches.Count)"
        foreach ($btn in $navMatches) {
            $rawText = [System.Text.RegularExpressions.Regex]::Replace($btn.Groups[3].Value, '<[^>]+>', ' ').Trim()
            $rawText = [System.Text.RegularExpressions.Regex]::Replace($rawText, '\s+', ' ')
            $attr = $btn.Value
            if ($attr -match 'onclick="showTab\(''([^'']+)''\)"') {
                $target = "showTab('$($Matches[1])')"
            } elseif ($attr -match 'href="([^"]+)"') {
                $target = "href='$($Matches[1])'"
            } else {
                $target = "unknown"
            }
            Write-Output "    -> Target: $target | Text: '$rawText'"
        }
    }
}
