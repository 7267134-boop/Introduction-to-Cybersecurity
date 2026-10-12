param([string]$target = "chapter_4.html")

$lines = Get-Content $target -Encoding UTF8
$darkClasses = @('bg-slate-900', 'bg-slate-950', 'bg-emerald-950', 'bg-teal-950', 'bg-indigo-950', 'bg-slate-800')
$c = 0
$lineNum = 0
foreach ($l in $lines) {
    $lineNum++
    foreach ($d in $darkClasses) {
        if ($l -match $d) {
            $c++
            if ($c -le 25) {
                $snippet = $l.Trim()
                if ($snippet.Length -gt 100) { $snippet = $snippet.Substring(0, 100) }
                Write-Host ("[{0}] {1} : {2}" -f $lineNum, $d, $snippet)
            }
            break
        }
    }
}
Write-Host "Total dark container lines in $($target): $c"
