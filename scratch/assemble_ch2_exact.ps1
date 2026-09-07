$orig = [System.IO.File]::ReadAllText('chapter_2_backup_before_all_enrich.html', [System.Text.Encoding]::UTF8)

# Find where tab 1 starts
$tab1Match = [regex]::Match($orig, "<section\b[^>]*id=['""]tab-fundamentals['""][^>]*>")
$tab1Start = $tab1Match.Index

# Find where tab 6 ends
$mainIdx = $orig.IndexOf('</main>')
$lastSectionBeforeMain = $orig.LastIndexOf('</section>', $mainIdx)
$endMatch = [regex]::Match($orig.Substring($lastSectionBeforeMain), "</section>(\s*<!--.*?-->)?")
$tab6End = $lastSectionBeforeMain + $endMatch.Length

# Prefix before tab 1
$prefix = $orig.Substring(0, $tab1Start)
# Suffix after tab 6
$suffix = $orig.Substring($tab6End)

Write-Host "Prefix length: $($prefix.Length)"
Write-Host "Suffix length: $($suffix.Length)"
Write-Host "First 100 chars of suffix:`n$($suffix.Substring(0, [Math]::Min(100, $suffix.Length)))"

# Load clean tabs
$t1 = [System.IO.File]::ReadAllText('scratch/clean_tab1.html', [System.Text.Encoding]::UTF8)
$t2 = [System.IO.File]::ReadAllText('scratch/clean_tab2.html', [System.Text.Encoding]::UTF8)
$t3 = [System.IO.File]::ReadAllText('scratch/clean_tab3.html', [System.Text.Encoding]::UTF8)
$t4 = [System.IO.File]::ReadAllText('scratch/clean_tab4.html', [System.Text.Encoding]::UTF8)
$t5 = [System.IO.File]::ReadAllText('scratch/clean_tab5.html', [System.Text.Encoding]::UTF8)
$t6 = [System.IO.File]::ReadAllText('scratch/clean_tab6.html', [System.Text.Encoding]::UTF8)

$newHtml = $prefix + $t1 + "`n`n" + $t2 + "`n`n" + $t3 + "`n`n" + $t4 + "`n`n" + $t5 + "`n`n" + $t6 + "`n" + $suffix

# Validate overall DIV balance
$openDivs = ([regex]::Matches($newHtml, '<div\b', 'IgnoreCase')).Count
$closeDivs = ([regex]::Matches($newHtml, '</div>', 'IgnoreCase')).Count
$diffDivs = $openDivs - $closeDivs
Write-Host "Overall DIV balance: Open = $openDivs | Close = $closeDivs | Diff = $diffDivs"

$openSec = ([regex]::Matches($newHtml, '<section\b', 'IgnoreCase')).Count
$closeSec = ([regex]::Matches($newHtml, '</section>', 'IgnoreCase')).Count
$diffSec = $openSec - $closeSec
Write-Host "Overall SECTION balance: Open = $openSec | Close = $closeSec | Diff = $diffSec"

if ($diffDivs -eq 0 -and $diffSec -eq 0) {
    [System.IO.File]::WriteAllText('chapter_2.html', $newHtml, [System.Text.Encoding]::UTF8)
    Write-Host "SUCCESS: chapter_2.html assembled and written cleanly! Total length: $($newHtml.Length)"
} else {
    Write-Error "Balance check failed!"
    exit 1
}
