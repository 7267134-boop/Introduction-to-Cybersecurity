$tabs = @("tab1_cia.html", "tab2_threats.html", "tab3_standards.html", "tab4_privacy.html")
foreach ($t in $tabs) {
    $path = "scratch\ch1\" + $t
    $content = [System.IO.File]::ReadAllText($path, [System.Text.Encoding]::UTF8)
    $matches = [regex]::Matches($content, '<svg[^>]*viewBox="([^"]+)"[^>]*>')
    Write-Host "=== $t ($($matches.Count) SVGs with viewBox) ==="
    foreach ($m in $matches) {
        Write-Host "  viewBox: $($m.Groups[1].Value)"
    }
}
