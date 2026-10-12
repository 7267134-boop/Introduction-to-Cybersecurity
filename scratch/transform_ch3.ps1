$curr = Get-Location
$f = Join-Path $curr "chapter_3.html"
$c = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)

# Backup
[System.IO.File]::WriteAllText((Join-Path $curr "chapter_3.html.pre_light_bak"), $c, [System.Text.Encoding]::UTF8)

# 1. Top banner (lines ~340)
$c = $c.Replace(
    'class="p-6 bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 text-white rounded-3xl shadow-md border border-emerald-500/30 space-y-4"',
    'class="p-6 bg-gradient-to-br from-slate-50 via-emerald-50/50 to-teal-50/30 text-slate-800 rounded-3xl shadow-sm border-2 border-emerald-300 space-y-4"'
)
$c = $c.Replace('text-emerald-400 font-bold', 'text-emerald-950 font-black')

# 2. Lamport / S-Key box (lines ~459)
$c = $c.Replace(
    'class="p-5 bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl border border-slate-700 space-y-3"',
    'class="p-5 bg-gradient-to-br from-slate-50 via-amber-50/40 to-slate-100 text-slate-800 rounded-2xl border-2 border-amber-200 shadow-xs space-y-3"'
)
$c = $c.Replace(
    'class="my-2 p-2 bg-slate-950/80 rounded-xl text-center font-mono text-amber-300 text-xs md:text-sm border border-slate-800"',
    'class="my-2 p-2.5 bg-white rounded-xl text-center font-mono text-amber-950 text-xs md:text-sm border-2 border-amber-200 font-bold shadow-xs"'
)
$c = $c.Replace(
    'class="mt-3 p-3 bg-slate-950/70 rounded-xl border border-slate-700 text-xs text-slate-300 leading-relaxed"',
    'class="mt-3 p-3 bg-white rounded-xl border-2 border-slate-200 text-xs text-slate-700 leading-relaxed font-medium shadow-xs"'
)

# 3. Needham-Schroeder Protocol block (lines ~817)
$c = $c.Replace(
    'class="p-5 bg-slate-900 text-white rounded-2xl border border-slate-700 space-y-3"',
    'class="p-5 bg-gradient-to-br from-slate-50 via-teal-50/40 to-slate-100 text-slate-800 rounded-2xl border-2 border-teal-200 shadow-sm space-y-3"'
)
$c = [regex]::Replace(
    $c,
    'class="p-2\.5 bg-slate-800/90 rounded-xl border border-slate-700 flex flex-col md:flex-row md:items-center justify-between gap-2"',
    'class="p-3 bg-white rounded-xl border-2 border-slate-200/90 flex flex-col md:flex-row md:items-center justify-between gap-2 shadow-xs text-slate-800"'
)
$c = [regex]::Replace(
    $c,
    'class="text-emerald-300 bg-slate-950 px-2 py-0\.5 rounded border border-slate-800"',
    'class="text-emerald-950 font-bold bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-300 shadow-xs"'
)

# 4. Denning-Sacco & Kerberos (lines ~854, ~1009)
$c = $c.Replace(
    'class="my-6 p-6 bg-slate-900 rounded-3xl border-2 border-emerald-500/40 shadow-xl text-white"',
    'class="my-6 p-6 bg-gradient-to-br from-slate-50 via-emerald-50/40 to-slate-100 rounded-3xl border-2 border-emerald-300 shadow-sm text-slate-800"'
)
$c = $c.Replace(
    'class="my-8 p-6 bg-slate-900 rounded-3xl border-2 border-indigo-500/40 shadow-2xl text-white"',
    'class="my-8 p-6 bg-gradient-to-br from-slate-50 via-indigo-50/40 to-slate-100 rounded-3xl border-2 border-indigo-300 shadow-sm text-slate-800"'
)
$c = $c.Replace(
    'class="p-4 bg-emerald-950/40 rounded-xl border border-emerald-500/40 space-y-2"',
    'class="p-4 bg-white rounded-2xl border-2 border-emerald-200 shadow-xs space-y-2 text-slate-800"'
)
$c = $c.Replace(
    'class="font-mono text-emerald-300 p-2 bg-slate-950 rounded border border-emerald-800/60 text-center"',
    'class="font-mono text-emerald-950 font-bold p-2.5 bg-emerald-50 rounded-xl border border-emerald-300 text-center shadow-xs"'
)

# Kerberos 3 servers cards (lines ~1022, 1043, 1064)
$c = [regex]::Replace(
    $c,
    'class="p-3\.5 bg-slate-800/90 rounded-2xl border border-(blue|purple|emerald)-500/40 space-y-2"',
    'class="p-4 bg-white rounded-2xl border-2 border-$1-200 shadow-xs space-y-2 text-slate-800"'
)
$c = [regex]::Replace(
    $c,
    'class="flex items-center justify-between bg-slate-950 p-2 rounded border border-slate-800"',
    'class="flex items-center justify-between bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-slate-800 font-medium"'
)

# 5. Password storage & Salting (lines ~1259)
$c = $c.Replace(
    'class="p-6 bg-gradient-to-br from-slate-900 to-emerald-950 text-white rounded-3xl border border-emerald-800 space-y-4 shadow-xl"',
    'class="p-6 bg-gradient-to-br from-slate-50 via-emerald-50/40 to-slate-100 text-slate-800 rounded-3xl border-2 border-emerald-300 space-y-4 shadow-sm"'
)
$c = $c.Replace(
    'class="p-4 bg-slate-950/80 rounded-2xl border border-emerald-900/60 font-mono text-xs md:text-sm space-y-2 text-center"',
    'class="p-4 bg-white rounded-2xl border-2 border-slate-200 font-mono text-xs md:text-sm space-y-2 text-center text-slate-800 shadow-xs"'
)
$c = $c.Replace(
    'class="p-4 bg-emerald-950/90 rounded-2xl border border-emerald-600 text-xs text-emerald-100 space-y-2"',
    'class="p-4 bg-emerald-50 rounded-2xl border-2 border-emerald-200 text-xs text-emerald-950 space-y-2 font-medium shadow-xs"'
)

# 6. Biometrics FAR/FRR/CER (lines ~1424)
$c = $c.Replace(
    'class="p-6 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl border border-indigo-800 space-y-4 shadow-xl"',
    'class="p-6 bg-gradient-to-br from-slate-50 via-indigo-50/40 to-slate-100 text-slate-800 rounded-3xl border-2 border-indigo-300 space-y-4 shadow-sm"'
)

# 7. Password attacks & Bloom filter (lines ~1963, 2018, 2202, 2228, 2236)
$c = $c.Replace(
    'class="p-4 bg-slate-800/80 rounded-2xl border border-slate-700 space-y-2"',
    'class="p-4 bg-white rounded-2xl border-2 border-slate-200 space-y-2 text-slate-800 shadow-xs"'
)
$c = $c.Replace(
    'font-mono bg-slate-950 text-amber-300 px-1.5 py-0.5 rounded border border-slate-800',
    'font-mono bg-amber-50 text-amber-950 px-2 py-0.5 rounded-lg border border-amber-300 font-bold'
)
$c = $c.Replace(
    'class="p-4 bg-slate-900 text-emerald-400 font-mono text-center rounded-2xl border border-slate-700 text-base md:text-lg shadow-inner"',
    'class="p-4 bg-slate-50 text-emerald-950 font-mono text-center rounded-2xl border-2 border-emerald-200 text-base md:text-lg font-bold shadow-inner"'
)
$c = $c.Replace(
    'class="p-5 bg-slate-900 text-white rounded-2xl border border-slate-700 space-y-3 font-mono text-xs md:text-sm"',
    'class="p-5 bg-slate-50 text-slate-900 rounded-2xl border-2 border-slate-200 space-y-3 font-mono text-xs md:text-sm font-semibold shadow-inner"'
)
$c = $c.Replace(
    'class="p-3.5 bg-emerald-950 rounded-xl border border-emerald-600 text-emerald-200 font-sans font-medium text-xs md:text-sm space-y-1.5"',
    'class="p-4 bg-emerald-50 rounded-xl border-2 border-emerald-200 text-emerald-950 font-sans font-medium text-xs md:text-sm space-y-1.5 shadow-xs"'
)
$c = $c.Replace(
    'class="p-2.5 bg-emerald-900/60 rounded-lg border border-emerald-700/60 text-xs text-white leading-relaxed"',
    'class="p-3 bg-white rounded-lg border border-emerald-200 text-xs text-slate-700 leading-relaxed font-medium shadow-xs"'
)

# 8. Bloom filter in simulations-store (line ~4571)
$c = $c.Replace(
    'class="grid grid-cols-8 sm:grid-cols-16 gap-1.5 p-3 bg-slate-900 rounded-2xl shadow-inner text-center font-mono text-xs"',
    'class="grid grid-cols-8 sm:grid-cols-16 gap-1.5 p-3.5 bg-slate-50 rounded-2xl border-2 border-slate-200 shadow-inner text-center font-mono text-xs text-slate-900 font-bold"'
)

# 9. General text-white and text-slate-300 in converted areas
$c = [regex]::Replace($c, 'text-emerald-400\b', 'text-emerald-900 font-bold')
$c = [regex]::Replace($c, 'text-indigo-400\b', 'text-indigo-900 font-bold')
$c = [regex]::Replace($c, 'text-amber-400\b', 'text-amber-900 font-bold')
$c = [regex]::Replace($c, 'text-blue-300\b', 'text-blue-900 font-bold')
$c = [regex]::Replace($c, 'text-emerald-200\b', 'text-emerald-950 font-medium')
$c = [regex]::Replace($c, 'text-emerald-100\b', 'text-emerald-950 font-medium')
$c = [regex]::Replace($c, 'text-slate-300\b', 'text-slate-700 font-medium')
$c = [regex]::Replace($c, 'text-slate-200\b', 'text-slate-700 font-medium')

# Write updated chapter 3
[System.IO.File]::WriteAllText($f, $c, [System.Text.Encoding]::UTF8)
Write-Host "Updated chapter_3.html successfully."
