$content = [System.IO.File]::ReadAllText("chapter_2.html", [System.Text.Encoding]::UTF8)
$tabs = @("tab-fundamentals", "tab-classical", "tab-symmetric", "tab-modes", "tab-asymmetric", "tab-auth")
foreach ($t in $tabs) {
    $idx = $content.IndexOf("id=`"$t`"")
    if ($idx -gt 0) {
        $headerEnd = $content.IndexOf("</header>", $idx)
        if ($headerEnd -gt 0) {
            $sub = $content.Substring($headerEnd, [Math]::Min(600, $content.Length - $headerEnd))
            Write-Output "=== POST-HEADER FOR $t ==="
            Write-Output $sub
            Write-Output "`n-----------------------------------------`n"
        }
    }
}
