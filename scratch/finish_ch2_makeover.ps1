$curr = Get-Location
$f = Join-Path $curr "chapter_2.html"
$c = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)

# 1. Top banner (lines ~345)
$c = $c.Replace(
    'class="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 border-r-4 border-emerald-500 p-6 md:p-8 rounded-3xl text-white shadow-xl mb-10 relative overflow-hidden"',
    'class="bg-gradient-to-br from-slate-50 via-emerald-50/50 to-teal-50/30 border-2 border-emerald-300 p-6 md:p-8 rounded-3xl text-slate-800 shadow-sm mb-10 relative overflow-hidden"'
)
$c = $c.Replace('border border-emerald-500/30 font-bold', 'border border-emerald-300 font-bold')
$c = $c.Replace(
    'class="p-4 bg-emerald-950/80 border border-emerald-500/30 rounded-2xl text-emerald-100 text-xs md:text-sm leading-relaxed mb-4"',
    'class="p-4 bg-emerald-50 border-2 border-emerald-200 rounded-2xl text-emerald-950 text-xs md:text-sm leading-relaxed mb-4 font-medium"'
)
$c = $c.Replace(
    '<div class="bg-slate-800/80 border border-slate-700 p-3 rounded-xl">',
    '<div class="bg-white border-2 border-slate-200 p-3.5 rounded-2xl shadow-xs text-slate-800">'
)
$c = $c.Replace(
    '<div class="bg-emerald-900/60 border border-emerald-400 p-3 rounded-xl shadow-md">',
    '<div class="bg-white border-2 border-emerald-400 ring-2 ring-emerald-200 p-3.5 rounded-2xl shadow-sm text-slate-800">'
)
$c = $c.Replace('text-emerald-200">הצפנה', 'text-emerald-900 font-bold">הצפנה')

# 2. Feistel & 3DES banners (lines ~1613, ~1673, ~1780)
$c = $c.Replace(
    'class="mb-10 p-6 bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 text-white rounded-3xl shadow-md border border-emerald-500/30 space-y-4"',
    'class="mb-10 p-6 bg-gradient-to-br from-slate-50 via-emerald-50/50 to-teal-50/30 text-slate-800 rounded-3xl shadow-sm border-2 border-emerald-300 space-y-4"'
)
$c = $c.Replace(
    'class="bg-slate-900 p-6 md:p-8 rounded-3xl border-2 border-indigo-500/40 text-white shadow-2xl overflow-x-auto no-scrollbar relative mb-8"',
    'class="bg-gradient-to-br from-slate-50 via-indigo-50/40 to-slate-100 p-6 md:p-8 rounded-3xl border-2 border-indigo-200 text-slate-800 shadow-sm overflow-x-auto no-scrollbar relative mb-8"'
)
$c = $c.Replace(
    'class="mb-12 bg-gradient-to-br from-slate-900 to-slate-950 p-7 md:p-8 rounded-3xl border-2 border-slate-800 text-white shadow-xl"',
    'class="mb-12 bg-gradient-to-br from-slate-50 via-amber-50/40 to-slate-100 p-7 md:p-8 rounded-3xl border-2 border-amber-200 text-slate-800 shadow-sm"'
)

# Flowchart internal cards
$c = $c.Replace('bg-slate-800 border-2 border-slate-600 p-4 rounded-2xl shadow-md', 'bg-white border-2 border-slate-200/90 p-4 rounded-2xl shadow-xs text-slate-800')
$c = $c.Replace('bg-slate-800 border-2 border-rose-500/60 p-4 rounded-2xl shadow-md', 'bg-white border-2 border-rose-200 p-4 rounded-2xl shadow-xs text-slate-800')
$c = $c.Replace('bg-slate-800 border-2 border-emerald-500/60 p-4 rounded-2xl shadow-md', 'bg-white border-2 border-emerald-200 p-4 rounded-2xl shadow-xs text-slate-800')
$c = $c.Replace('border-t border-slate-800 pt-3', 'border-t border-slate-200 pt-3')

# 3. Decision tree internal cards (lines ~4836)
$c = $c.Replace('p-4 bg-slate-800/90 rounded-2xl border border-slate-700 flex flex-col justify-between space-y-3', 'p-4 bg-white rounded-2xl border-2 border-slate-200 flex flex-col justify-between space-y-3 shadow-xs text-slate-800')
$c = [regex]::Replace($c, 'bg-(blue|indigo|teal|emerald|amber|purple)-950/70\s+border\s+border-(?:blue|indigo|teal|emerald|amber|purple)-700/60\s+rounded-xl\s+text-center\s+font-bold\s+text-xs\s+text-(?:blue|indigo|teal|emerald|amber|purple)-200', 'bg-$1-50 border-2 border-$1-200 rounded-xl text-center font-bold text-xs text-$1-950')

# 4. Error propagation infographic (lines ~5543)
$c = $c.Replace(
    'class="bg-gradient-to-r from-slate-900 to-teal-950 p-6 md:p-8 rounded-3xl border-2 border-teal-500/40 text-white space-y-4"',
    'class="bg-gradient-to-br from-slate-50 via-teal-50/40 to-slate-100 p-6 md:p-8 rounded-3xl border-2 border-teal-300 text-slate-800 shadow-sm space-y-4"'
)
$c = [regex]::Replace($c, 'p-3 bg-slate-800/80 rounded-xl border border-(slate|teal|indigo|emerald)-700 space-y-1', 'p-3.5 bg-white rounded-xl border-2 border-$1-200 shadow-xs text-slate-800 space-y-1')

# 5. Hybrid encryption & SSL/TLS capstone (lines ~4643, ~4688)
$c = $c.Replace(
    'class="bg-gradient-to-r from-slate-900 to-indigo-950 p-6 md:p-8 rounded-3xl border-2 border-indigo-500/40 text-white space-y-6"',
    'class="bg-gradient-to-br from-slate-50 via-indigo-50/40 to-slate-100 p-6 md:p-8 rounded-3xl border-2 border-indigo-200 text-slate-800 shadow-sm space-y-6"'
)
$c = $c.Replace(
    'class="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-8 md:p-10 rounded-3xl border-2 border-teal-400/50 shadow-2xl text-white space-y-6"',
    'class="bg-gradient-to-br from-slate-50 via-emerald-50/40 to-teal-50/30 p-8 md:p-10 rounded-3xl border-2 border-emerald-300 shadow-sm text-slate-800 space-y-6"'
)
$c = $c.Replace('text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-200 via-emerald-100 to-white', 'text-2xl md:text-3xl font-black text-emerald-950')
$c = [regex]::Replace($c, 'p-4 bg-slate-800/90 rounded-2xl border border-(?:teal|indigo|emerald|amber)-500/30 flex flex-col justify-between', 'p-4 bg-white rounded-2xl border-2 border-slate-200 flex flex-col justify-between shadow-xs text-slate-800')

# 6. Monospace boxes in hybrid encryption
$c = $c.Replace('p-2 bg-slate-950 rounded text-center font-mono text-xs text-teal-900 font-bold', 'p-2 bg-slate-50 rounded-xl border border-slate-300 text-center font-mono text-xs text-slate-900 font-bold')
$c = $c.Replace('p-2 bg-slate-950 rounded text-center font-mono text-xs text-indigo-900 font-bold', 'p-2 bg-slate-50 rounded-xl border border-slate-300 text-center font-mono text-xs text-slate-900 font-bold')
$c = $c.Replace('p-2 bg-slate-950 rounded text-center font-mono text-xs text-emerald-900 font-bold', 'p-2 bg-slate-50 rounded-xl border border-slate-300 text-center font-mono text-xs text-slate-900 font-bold')
$c = $c.Replace('p-3 bg-indigo-900/60 rounded-xl border border-indigo-700 text-center text-xs text-indigo-200', 'p-3 bg-indigo-50 rounded-xl border border-indigo-200 text-center text-xs text-indigo-950 font-bold')

# 7. Remaining DES / OTP table classes
$c = $c.Replace('class="bg-slate-900 text-white p-6 rounded-2xl shadow-md mb-6"', 'class="bg-gradient-to-br from-slate-50 via-emerald-50/30 to-slate-100 text-slate-800 p-6 rounded-2xl border-2 border-emerald-200 shadow-sm mb-6"')
$c = $c.Replace('class="bg-slate-900 text-white p-7 rounded-3xl border border-slate-700 shadow-xl mb-8"', 'class="bg-gradient-to-br from-slate-50 via-emerald-50/30 to-slate-100 text-slate-800 p-7 rounded-3xl border-2 border-emerald-200 shadow-sm mb-8"')
$c = $c.Replace('tr class="bg-slate-950 text-slate-700 font-medium"', 'tr class="bg-slate-100 text-slate-900 font-bold"')
$c = $c.Replace('tr class="bg-emerald-950/60"', 'tr class="bg-emerald-100/70 text-emerald-950 font-bold"')

# Write updated chapter 2
[System.IO.File]::WriteAllText($f, $c, [System.Text.Encoding]::UTF8)
Write-Host "Completed Chapter 2 HTML transformations."
