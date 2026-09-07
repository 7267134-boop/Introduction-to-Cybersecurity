$files = @(
    "scratch/ch2_tab1_fundamentals_enrich.html",
    "scratch/ch2_tab2_classical_enrich.html",
    "scratch/ch2_tab3_symmetric_enrich.html",
    "scratch/ch2_tab4_modes_enrich.html",
    "scratch/ch2_tab5_asymmetric_enrich.html",
    "scratch/ch2_tab6_auth_enrich.html"
)

foreach ($f in $files) {
    if (Test-Path $f) {
        $text = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
        $o = ([regex]::Matches($text, '<div\b', 'IgnoreCase')).Count
        $c = ([regex]::Matches($text, '</div>', 'IgnoreCase')).Count
        Write-Output ("File: {0} | Open: {1} | Close: {2} | Diff: {3}" -f $f, $o, $c, ($o - $c))
    } else {
        Write-Output ("File not found: " + $f)
    }
}
