param([string]$target = "chapter_1.html")

$lines = Get-Content $target -Encoding UTF8
$lineNum = 0
$patterns = @('bg-clip-text', 'text-slate-200', 'text-slate-300', 'text-teal-100', 'text-teal-200', 'text-emerald-100', 'text-emerald-200', 'text-indigo-100', 'text-indigo-200', 'bg-white/10', 'border-white/10')
foreach ($l in $lines) {
    $lineNum++
    foreach ($p in $patterns) {
        if ($l -match $p) {
            $snippet = $l.Trim()
            if ($snippet.Length -gt 110) { $snippet = $snippet.Substring(0, 110) }
            Write-Host ("[{0}] {1} : {2}" -f $lineNum, $p, $snippet)
            break
        }
    }
}
