$lines = Get-Content chapter_6.html -Encoding UTF8
$lineNum = 0
foreach ($l in $lines) {
    $lineNum++
    if ($l -match "from-emerald-900" -or $l -match "from-slate-900" -or $l -match "bg-gradient-to-r from-") {
        Write-Host ("[{0}] {1}" -f $lineNum, $l.Trim())
    }
}
