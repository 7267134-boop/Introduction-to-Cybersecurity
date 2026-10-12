$content = [System.IO.File]::ReadAllText("chapter_1.html", [System.Text.Encoding]::UTF8)
$tabs = @("tab-cia", "tab-threats", "tab-standards", "tab-privacy")
foreach ($t in $tabs) {
    $idx = $content.IndexOf("id=`"$t`"")
    if ($idx -gt 0) {
        $sub = $content.Substring($idx, [Math]::Min(1200, $content.Length - $idx))
        Write-Output "=== TAB: $t ==="
        Write-Output $sub
        Write-Output "`n-------------------------------------------`n"
    }
}
