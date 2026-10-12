$curr = Get-Location
$f = Join-Path $curr "chapter_2.html"
$c = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)

# 1. Footers
$c = $c.Replace('bg-slate-900/80 border border-emerald-500/30 text-xs text-slate-700', 'bg-white border-2 border-emerald-200 text-xs text-slate-700 shadow-xs')

# 2. OTP XOR box (lines ~1077)
$c = $c.Replace('p-4 bg-slate-900 text-white rounded-2xl text-center text-xs font-mono', 'p-4 bg-slate-50 border-2 border-slate-200 text-slate-900 rounded-2xl text-center text-xs font-mono font-bold shadow-inner')
$c = $c.Replace('bg-slate-800 p-2.5 rounded-xl border border-slate-700', 'bg-white p-2.5 rounded-xl border border-slate-300 shadow-xs text-slate-900')

# 3. Lines 1789, 1796
$c = $c.Replace('bg-slate-800/90 p-6 rounded-2xl border-t-4 border-blue-500 shadow-lg', 'bg-white p-6 rounded-2xl border-t-4 border-blue-500 border-x-2 border-b-2 border-slate-200 shadow-xs text-slate-800')
$c = $c.Replace('bg-slate-800/90 p-6 rounded-2xl border-t-4 border-amber-500 shadow-lg', 'bg-white p-6 rounded-2xl border-t-4 border-amber-500 border-x-2 border-b-2 border-slate-200 shadow-xs text-slate-800')

# 4. Lines 2787, 2792
$c = $c.Replace('bg-slate-800 p-4 rounded-xl border border-slate-700', 'bg-white p-4 rounded-xl border-2 border-slate-200 text-slate-800 shadow-xs')

# 5. Monospace pill items
$c = $c.Replace('bg-slate-950 rounded-xl text-center font-mono text-xs border border-teal-600', 'bg-slate-50 rounded-xl text-center font-mono text-xs border border-teal-300 text-teal-950 font-bold')
$c = $c.Replace('bg-slate-950 rounded text-center font-mono text-indigo-900 font-bold border border-slate-700', 'bg-slate-50 rounded-xl text-center font-mono text-indigo-950 font-bold border border-indigo-200')
$c = $c.Replace('bg-slate-950 rounded text-center font-mono text-teal-900 font-bold border border-slate-700', 'bg-slate-50 rounded-xl text-center font-mono text-teal-950 font-bold border border-teal-200')
$c = $c.Replace('bg-slate-900 px-2 py-0.5 rounded text-xs', 'bg-emerald-50 border border-emerald-300 text-emerald-950 px-2 py-0.5 rounded text-xs font-bold')
$c = $c.Replace('bg-slate-900 px-1.5 py-0.5 rounded text-[11px]', 'bg-teal-50 border border-teal-300 text-teal-950 px-1.5 py-0.5 rounded text-[11px] font-bold')
$c = $c.Replace('bg-emerald-800/90 rounded-lg border border-emerald-400', 'bg-emerald-100 rounded-lg border border-emerald-300 text-emerald-950 font-bold')

[System.IO.File]::WriteAllText($f, $c, [System.Text.Encoding]::UTF8)
Write-Host "Polished remaining dark items in chapter_2.html."
