$tabs = @(
    "tab1_fundamentals.html",
    "tab2_classical.html",
    "tab3_symmetric.html",
    "tab4_modes.html",
    "tab5_asymmetric.html",
    "tab6_auth.html",
    "tab7_exercises.html"
)
foreach ($t in $tabs) {
    $p = "scratch\ch2\" + $t
    if (Test-Path $p) {
        $c = [System.IO.File]::ReadAllText($p, [System.Text.Encoding]::UTF8)
        $m = [regex]::Matches($c, '<svg[\s>]')
        Write-Host "$t : $($m.Count) SVGs"
    } else {
        Write-Host "$t NOT FOUND"
    }
}
