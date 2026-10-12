$tabs = @("tab1_cia.html", "tab2_threats.html", "tab3_standards.html", "tab4_privacy.html")
foreach ($t in $tabs) {
    $path = "scratch\ch1\" + $t
    $content = [System.IO.File]::ReadAllText($path, [System.Text.Encoding]::UTF8)
    $svgs = [regex]::Matches($content, '<svg\b', [System.Text.RegularExpressions.RegexOptions]::IgnoreCase).Count
    Write-Host "$t has $svgs SVGs"
}
