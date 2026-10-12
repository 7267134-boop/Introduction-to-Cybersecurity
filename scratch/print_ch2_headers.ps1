$content = [System.IO.File]::ReadAllText("chapter_2.html", [System.Text.Encoding]::UTF8)
$tabs = @("tab-fundamentals", "tab-classical", "tab-symmetric", "tab-modes", "tab-asymmetric", "tab-auth", "tab-exercises")
foreach ($t in $tabs) {
    $idx = $content.IndexOf("id=`"$t`"")
    if ($idx -gt 0) {
        $sub = $content.Substring($idx, [Math]::Min(1400, $content.Length - $idx))
        Write-Output "=== TAB: $t ==="
        Write-Output $sub
        Write-Output "`n-------------------------------------------`n"
    }
}
