$slices = @("slice_head.html", "tab1_cia.html", "tab2_threats.html", "tab3_standards.html", "tab4_privacy.html", "slice_tail.html")
foreach ($s in $slices) {
    $p = "scratch\ch1\" + $s
    $txt = [System.IO.File]::ReadAllText($p, [System.Text.Encoding]::UTF8)
    $fips = [regex]::Matches($txt, 'FIPS 199', [System.Text.RegularExpressions.RegexOptions]::IgnoreCase).Count
    $eal = [regex]::Matches($txt, '\bEAL\b').Count
    $stride = [regex]::Matches($txt, 'STRIDE').Count
    Write-Host "$s : FIPS=$fips, EAL=$eal, STRIDE=$stride"
}
