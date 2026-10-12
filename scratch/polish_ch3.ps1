$curr = Get-Location
$f = Join-Path $curr "chapter_3.html"
$c = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)

# Needham-Schroeder rows
$c = [regex]::Replace($c, 'class="p-2\.5 bg-slate-800/90 rounded-xl border border-slate-700 flex flex-col md:flex-row md:items-center justify-between gap', 'class="p-3 bg-white rounded-2xl border-2 border-emerald-100 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap text-slate-800')

# Password storage & Salting box
$c = $c.Replace(
    'class="p-6 bg-gradient-to-br from-slate-900 to-emerald-950 text-white rounded-3xl border border-emerald-800 space-y-4 shadow-xl"',
    'class="p-6 bg-gradient-to-br from-slate-50 via-emerald-50/50 to-teal-50/30 text-slate-800 rounded-3xl border-2 border-emerald-300 space-y-4 shadow-sm"'
)

# Biometrics FAR/FRR/CER box
$c = $c.Replace(
    'class="p-6 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl border border-indigo-800 space-y-4 shadow-xl"',
    'class="p-6 bg-gradient-to-br from-slate-50 via-indigo-50/40 to-slate-100 text-slate-800 rounded-3xl border-2 border-indigo-300 space-y-4 shadow-sm"'
)

# Ensure console log has readable neon green text
$c = $c.Replace(
    '<div id="des-step-log" class="h-28 overflow-y-auto dark-scroll bg-slate-900 text-emerald-900 font-bold p-2.5 rounded-xl font-mono',
    '<div id="des-step-log" class="h-28 overflow-y-auto dark-scroll bg-slate-950 text-emerald-400 font-bold p-3 rounded-xl font-mono border border-slate-800 shadow-inner'
)

# Fix remaining light text on light background
$c = [regex]::Replace($c, 'text-slate-300\b', 'text-slate-700 font-medium')
$c = [regex]::Replace($c, 'text-slate-400\b', 'text-slate-600 font-medium')

[System.IO.File]::WriteAllText($f, $c, [System.Text.Encoding]::UTF8)
Write-Host "Polished chapter_3.html with varied pastel & vibrant accents."
