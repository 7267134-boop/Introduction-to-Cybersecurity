$html = [System.IO.File]::ReadAllText('chapter_2_backup_before_all_enrich.html', [System.Text.Encoding]::UTF8)

$pattern = '<section\s+id="([^"]+)"\s+class="tab-content([^"]*)"[^>]*>'
$matches = [regex]::Matches($html, $pattern)

for ($i = 0; $i -lt $matches.Count; $i++) {
    $start = $matches[$i].Index
    $id = $matches[$i].Groups[1].Value
    if ($i -lt $matches.Count - 1) {
        $end = $matches[$i+1].Index
    } else {
        $end = $html.IndexOf('</main>', $start)
        if ($end -lt 0) { $end = $html.Length }
    }
    $sub = $html.Substring($start, $end - $start)
    Write-Host "`n======================================================="
    Write-Host "TAB: $id (Length: $($sub.Length))"
    Write-Host "======================================================="
    
    # Extract all h2, h3, h4
    $hMatches = [regex]::Matches($sub, '<h[234][^>]*>(.*?)</h[234]>')
    foreach ($hm in $hMatches) {
        $cleanText = [regex]::Replace($hm.Groups[1].Value, '<[^>]+>', '').Trim()
        Write-Host "  - $cleanText"
    }
}
