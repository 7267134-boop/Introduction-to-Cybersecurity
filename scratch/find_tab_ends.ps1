$files = @("tab2_threats.html", "tab3_standards.html", "tab4_privacy.html")
foreach ($f in $files) {
    $c = [System.IO.File]::ReadAllText("scratch/ch1/$f", [System.Text.Encoding]::UTF8)
    $idx = $c.IndexOf("<div style=`"clear: both;")
    if ($idx -lt 0) {
        $idx = $c.IndexOf("<!-- ניווט בין סעיפים")
    }
    if ($idx -lt 0) {
        $idx = $c.LastIndexOf("</section>")
    }
    Write-Host "$f split marker at index $idx"
}
