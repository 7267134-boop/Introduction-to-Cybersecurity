$curr = Get-Location
$f = Join-Path $curr "chapter_2.html"
$c = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)

$c = $c.Replace('bg-slate-900 px-2 py-0.5 rounded>(M, MAC)', 'bg-teal-50 border border-teal-300 px-2 py-0.5 rounded-lg text-teal-950 font-bold>(M, MAC)')
$c = $c.Replace('bg-slate-900 px-2 py-0.5 rounded>(M, S)', 'bg-emerald-50 border border-emerald-300 px-2 py-0.5 rounded-lg text-emerald-950 font-bold>(M, S)')
$c = $c.Replace('p-3 bg-indigo-950/70 rounded-xl border border-indigo-700/50 text-[11px] text-indigo-200', 'p-3 bg-indigo-50 rounded-xl border border-indigo-200 text-xs text-indigo-950 font-bold')

[System.IO.File]::WriteAllText($f, $c, [System.Text.Encoding]::UTF8)
Write-Host "Replaced final dark pills in chapter_2.html."
