$html = [System.IO.File]::ReadAllText('chapter_2.html', [System.Text.Encoding]::UTF8)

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
    $o = ([regex]::Matches($sub, '<div\b', 'IgnoreCase')).Count
    $c = ([regex]::Matches($sub, '</div>', 'IgnoreCase')).Count
    $diff = $o - $c
    $hasCloseSec = $sub.Contains('</section>')
    Write-Host "Tab: $id | Length: $($sub.Length) | Open Divs: $o | Close Divs: $c | Diff: $diff | HasCloseSec: $hasCloseSec"
}
