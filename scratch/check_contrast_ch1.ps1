$curr = Get-Location
$f = Join-Path $curr "chapter_1.html"
$c = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)

# Check for text-white, text-slate-300, text-slate-400, text-slate-200
$matches = [regex]::Matches($c, 'class="[^"]*(text-(?:slate-(?:200|300|400)|white|gray-(?:200|300|400)))[^"]*"')
Write-Host "Total light text class matches in chapter_1.html: " + $matches.Count
$sample = 0
foreach ($m in $matches) {
    if ($sample -lt 30) {
        $idx = $m.Index
        $snippet = $c.Substring([Math]::Max(0, $idx - 80), [Math]::Min(180, $c.Length - [Math]::Max(0, $idx - 80)))
        # Only show if not inside a button with dark bg or badge with dark bg
        if ($snippet -match 'bg-(?:emerald-50|slate-50|white|teal-50)') {
            Write-Host "--- Potential low contrast issue ---"
            Write-Host $snippet.Replace("`r", "").Replace("`n", " ")
            $sample++
        }
    }
}
