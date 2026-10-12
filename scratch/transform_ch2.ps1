$curr = Get-Location
$f = Join-Path $curr "chapter_2.html"
$c = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)

# Backup
[System.IO.File]::WriteAllText((Join-Path $curr "chapter_2.html.pre_light_bak"), $c, [System.Text.Encoding]::UTF8)

# 1. Visual Aids in Chapter 2 (from-slate-900 via-X-950 to-slate-900)
$c = [regex]::Replace(
    $c,
    'my-10 bg-gradient-to-br from-slate-900 via-(emerald|teal|amber|rose|indigo|purple)-950 to-slate-900 border-2 border-(?:emerald|teal|amber|rose|indigo|purple)-500/40 rounded-3xl p-6 md:p-8 shadow-2xl text-white relative overflow-hidden',
    'my-10 bg-gradient-to-br from-slate-50 via-$1-50/40 to-slate-100 border-2 border-$1-300/80 rounded-3xl p-6 md:p-8 shadow-sm text-slate-800 relative overflow-hidden'
)

# 2. General dark banners
$c = [regex]::Replace(
    $c,
    'bg-gradient-to-r from-slate-900 via-(emerald|teal|indigo)-950 to-slate-900 text-white rounded-3xl shadow-md border border-(?:emerald|teal|indigo)-500/30',
    'bg-gradient-to-br from-slate-50 via-$1-50/50 to-slate-100 text-slate-800 rounded-3xl shadow-sm border-2 border-$1-300/80'
)
$c = [regex]::Replace(
    $c,
    'bg-gradient-to-br from-slate-900 via-(emerald|teal|indigo)-950 to-slate-900 rounded-3xl p-8 md:p-10 text-white',
    'bg-gradient-to-br from-slate-50 via-$1-50/50 to-slate-100 rounded-3xl p-8 md:p-10 text-slate-800 border-2 border-$1-300/80 shadow-sm'
)

# 3. Dark concept cards / boxes
$c = $c.Replace(
    'class="bg-slate-900 text-white p-6 rounded-3xl border border-slate-700 shadow-xl mb-6"',
    'class="bg-gradient-to-br from-slate-50 via-emerald-50/40 to-slate-100 text-slate-800 p-6 rounded-3xl border-2 border-emerald-300 shadow-sm mb-6"'
)
$c = $c.Replace(
    'class="bg-slate-900 rounded-3xl p-6 md:p-8 text-white border-2 border-teal-500/40 shadow-xl space-y-6"',
    'class="bg-gradient-to-br from-slate-50 via-teal-50/40 to-slate-100 rounded-3xl p-6 md:p-8 text-slate-800 border-2 border-teal-300 shadow-sm space-y-6"'
)
$c = $c.Replace(
    'class="bg-slate-900 rounded-3xl p-6 md:p-8 text-white border-2 border-indigo-500/40 shadow-xl space-y-6"',
    'class="bg-gradient-to-br from-slate-50 via-indigo-50/40 to-slate-100 rounded-3xl p-6 md:p-8 text-slate-800 border-2 border-indigo-300 shadow-sm space-y-6"'
)

# 4. Replace sub-cards inside converted containers: bg-slate-800/90, bg-slate-800 -> bg-white
$c = [regex]::Replace($c, 'bg-slate-800(?:/90|/80|/50)?\s+p-([0-9.]+)\s+rounded-2xl\s+border\s+border-[a-z0-9/-]+', 'bg-white p-$1 rounded-2xl border-2 border-slate-200/90 text-slate-800 shadow-xs')
$c = [regex]::Replace($c, 'bg-slate-800(?:/90|/80|/50)?\s+rounded-2xl\s+p-([0-9.]+)\s+border\s+border-[a-z0-9/-]+', 'bg-white rounded-2xl p-$1 border-2 border-slate-200/90 text-slate-800 shadow-xs')

# 5. Replace monospace / sample boxes: bg-slate-950, bg-slate-900
$c = [regex]::Replace($c, 'p-2\.5 bg-slate-950 rounded-xl text-center font-mono text-xs border border-slate-700', 'p-2.5 bg-slate-50 rounded-xl text-center font-mono text-xs border border-slate-300 text-slate-800 font-bold')
$c = [regex]::Replace($c, 'p-3 bg-slate-900 text-teal-300 font-mono text-xs rounded-xl', 'p-3 bg-slate-50 text-slate-800 font-mono text-xs rounded-xl border border-slate-300 font-semibold')
$c = [regex]::Replace($c, 'font-mono text-\[11px\] md:text-xs bg-slate-900 text-teal-300 p-4 rounded-xl dir-ltr text-left overflow-x-auto shadow-inner', 'font-mono text-[11px] md:text-xs bg-slate-50 text-slate-800 p-4 rounded-xl dir-ltr text-left overflow-x-auto border-2 border-slate-200 font-semibold shadow-inner')

# 6. Replace footers / summaries: bg-emerald-950/70, bg-slate-950/80
$c = [regex]::Replace($c, 'bg-emerald-950/70 border border-emerald-500/40 rounded-2xl flex items-start gap-3 text-xs leading-relaxed', 'bg-emerald-50 border-2 border-emerald-200 rounded-2xl flex items-start gap-3 text-xs leading-relaxed text-slate-800 shadow-xs')
$c = [regex]::Replace($c, 'p-4 bg-slate-950/80 rounded-xl border border-slate-800 flex', 'p-4 bg-white rounded-xl border-2 border-slate-200 flex text-slate-800 shadow-xs')

# 7. CRITICAL: Fix light text on light backgrounds
$c = [regex]::Replace($c, 'text-emerald-400\b', 'text-emerald-900 font-extrabold')
$c = [regex]::Replace($c, 'text-teal-400\b', 'text-teal-900 font-extrabold')
$c = [regex]::Replace($c, 'text-indigo-400\b', 'text-indigo-900 font-extrabold')
$c = [regex]::Replace($c, 'text-amber-400\b', 'text-amber-900 font-extrabold')
$c = [regex]::Replace($c, 'text-rose-400\b', 'text-rose-900 font-extrabold')
$c = [regex]::Replace($c, 'text-slate-300\b', 'text-slate-700 font-medium')
$c = [regex]::Replace($c, 'text-slate-400\b', 'text-slate-600 font-medium')
$c = [regex]::Replace($c, 'text-teal-300\b', 'text-teal-900 font-bold')
$c = [regex]::Replace($c, 'text-indigo-300\b', 'text-indigo-900 font-bold')
$c = [regex]::Replace($c, 'text-emerald-300\b', 'text-emerald-900 font-bold')

# Replace text-white headings inside converted containers
$c = [regex]::Replace($c, 'class="text-2xl font-black text-white"', 'class="text-2xl font-black text-emerald-950"')
$c = [regex]::Replace($c, 'class="text-3xl font-black text-white"', 'class="text-3xl font-black text-emerald-950"')
$c = [regex]::Replace($c, 'class="text-xl font-bold text-white"', 'class="text-xl font-bold text-slate-900"')
$c = [regex]::Replace($c, 'class="font-bold text-white', 'class="font-bold text-slate-900')

[System.IO.File]::WriteAllText($f, $c, [System.Text.Encoding]::UTF8)
Write-Host "Updated chapter_2.html successfully."
