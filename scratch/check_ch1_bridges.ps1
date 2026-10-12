$curr = Get-Location
$f = Join-Path $curr "chapter_1.html"
$content = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
$secs = @('tab-cia', 'tab-threats', 'tab-standards', 'tab-privacy')
foreach ($s in $secs) {
    $idx = $content.IndexOf("id=`"$s`"")
    if ($idx -ge 0) {
        $nextIdx = $content.IndexOf("</section>", $idx)
        $sub = $content.Substring([Math]::Max($idx, $nextIdx - 800), [Math]::Min(800, $content.Length - ($nextIdx - 800)))
        Write-Host "=== End of $s ==="
        Write-Host $sub
    }
}
