$orig = [System.IO.File]::ReadAllText('chapter_2_backup_before_all_enrich.html', [System.Text.Encoding]::UTF8)
$tab1Match = [regex]::Match($orig, "<section\b[^>]*id=['""]tab-fundamentals['""][^>]*>")
$tab6Match = [regex]::Match($orig, "<section\b[^>]*id=['""]tab-auth['""][^>]*>")
$mainCloseIdx = $orig.IndexOf('</main>', $tab6Match.Index)

$prefix = $orig.Substring(0, $tab1Match.Index)
$suffix = $orig.Substring($mainCloseIdx)

$po = ([regex]::Matches($prefix, '<div\b', 'IgnoreCase')).Count
$pc = ([regex]::Matches($prefix, '</div>', 'IgnoreCase')).Count
Write-Host "Prefix: Open=$po | Close=$pc | Diff=$($po - $pc)"

$so = ([regex]::Matches($suffix, '<div\b', 'IgnoreCase')).Count
$sc = ([regex]::Matches($suffix, '</div>', 'IgnoreCase')).Count
Write-Host "Suffix: Open=$so | Close=$sc | Diff=$($so - $sc)"

# Look at between the end of tab-auth </section> and </main>
$between = $orig.Substring($tab6Match.Index, $mainCloseIdx - $tab6Match.Index)
$bo = ([regex]::Matches($between, '<div\b', 'IgnoreCase')).Count
$bc = ([regex]::Matches($between, '</div>', 'IgnoreCase')).Count
Write-Host "Between tab6 start and </main>: Open=$bo | Close=$bc | Diff=$($bo - $bc)"
