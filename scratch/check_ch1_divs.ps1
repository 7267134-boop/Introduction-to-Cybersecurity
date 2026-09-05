[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$text = [System.IO.File]::ReadAllText('chapter_1.html', [System.Text.Encoding]::UTF8)

# Check between section boundaries
$tabs = @('tab-cia', 'tab-threats', 'tab-standards', 'tab-privacy')
for ($i = 0; $i -lt $tabs.Length; $i++) {
    $curr = $tabs[$i]
    $startIdx = $text.IndexOf('<section id="' + $curr + '"')
    if ($i -lt $tabs.Length - 1) {
        $next = $tabs[$i + 1]
        $endIdx = $text.IndexOf('<section id="' + $next + '"')
    } else {
        $endIdx = $text.IndexOf('</main>')
    }
    
    $block = $text.Substring($startIdx, $endIdx - $startIdx)
    $o = ([System.Text.RegularExpressions.Regex]::Matches($block, '<div\b', 'IgnoreCase')).Count
    $c = ([System.Text.RegularExpressions.Regex]::Matches($block, '</div>', 'IgnoreCase')).Count
    Write-Output "Section $curr : Open=$o, Close=$c, Diff=$($o - $c)"
}
