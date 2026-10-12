# scan_ghost_text.ps1
$files = @("chapter_1.html", "chapter_2.html", "chapter_3.html", "chapter_4.html", "chapter_5.html", "chapter_6.html")

$patterns = @(
    "bg-clip-text",
    "text-slate-200",
    "text-slate-300",
    "text-teal-100",
    "text-teal-200",
    "text-emerald-100",
    "text-emerald-200",
    "text-indigo-100",
    "text-indigo-200",
    "bg-white/10",
    "border-white/10"
)

foreach ($f in $files) {
    if (Test-Path $f) {
        Write-Host "=== Scanning $f ==="
        $lines = Get-Content $f -Encoding UTF8
        $lineNum = 0
        $count = 0
        foreach ($line in $lines) {
            $lineNum++
            foreach ($p in $patterns) {
                if ($line -match $p) {
                    # $lineNum
                    $count++
                    break
                }
            }
        }
        # Write summary
        Write-Host ">>> TOTAL for $($f): $count"
    }
}
