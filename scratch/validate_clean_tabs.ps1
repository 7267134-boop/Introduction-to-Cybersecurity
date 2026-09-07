$tabs = @('clean_tab1.html', 'clean_tab2.html', 'clean_tab3.html', 'clean_tab4.html', 'clean_tab5.html', 'clean_tab6.html')

foreach ($t in $tabs) {
    $path = "scratch/$t"
    $txt = [System.IO.File]::ReadAllText($path, [System.Text.Encoding]::UTF8)
    $o = ([regex]::Matches($txt, '<div\b', 'IgnoreCase')).Count
    $c = ([regex]::Matches($txt, '</div>', 'IgnoreCase')).Count
    $diff = $o - $c
    $hasSecOpen = $txt.Contains('<section')
    $hasSecClose = $txt.Contains('</section>')
    Write-Host "$t : Open Divs=$o | Close Divs=$c | Diff=$diff | HasSecOpen=$hasSecOpen | HasSecClose=$hasSecClose"
}
