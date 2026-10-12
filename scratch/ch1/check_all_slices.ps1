$files = @(
    "scratch\ch1\slice_head.html",
    "scratch\ch1\tab1_cia.html",
    "scratch\ch1\tab2_threats.html",
    "scratch\ch1\tab3_standards.html",
    "scratch\ch1\tab4_privacy.html",
    "scratch\ch1\slice_tail.html"
)

foreach ($f in $files) {
    if (Test-Path $f) {
        $c = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
        $o = [regex]::Matches($c, '<div[\s>]').Count
        $cl = [regex]::Matches($c, '</div>').Count
        Write-Host "$f : open=$o close=$cl delta=$($o - $cl)"
    }
}
