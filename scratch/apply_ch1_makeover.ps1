$curr = Get-Location
$f = Join-Path $curr "chapter_1.html"
$content = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)

# Backup
[System.IO.File]::WriteAllText((Join-Path $curr "chapter_1.html.pre_light_bak"), $content, [System.Text.Encoding]::UTF8)

# 1. Course Journey Map at top (lines ~301)
$content = $content.Replace(
    'class="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 border-2 border-emerald-500/40 rounded-3xl p-8 mb-10 shadow-2xl text-white relative overflow-hidden"',
    'class="bg-gradient-to-br from-slate-50 via-emerald-50/50 to-teal-50/30 border-2 border-emerald-300 rounded-3xl p-8 mb-10 shadow-sm text-slate-800 relative overflow-hidden"'
)
$content = $content.Replace(
    'text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-teal-200 to-lime-200',
    'text-2xl font-black text-emerald-950'
)
$content = $content.Replace('text-xs text-emerald-300 mt-1', 'text-xs text-emerald-800 font-bold mt-1')
$content = $content.Replace('border-b border-emerald-800/60 pb-4', 'border-b border-emerald-200 pb-4')
$content = $content.Replace(
    '<p class="text-slate-300 leading-relaxed text-sm mb-6">',
    '<p class="text-slate-700 leading-relaxed text-sm mb-6">'
)
# Mini cards inside course map
$content = [regex]::Replace($content, 'bg-slate-900/85 p-4 rounded-xl border border-(emerald|teal|amber|cyan|rose|red)-500/40 shadow-sm', 'bg-white p-4 rounded-2xl border-2 border-emerald-100 shadow-xs hover:border-emerald-300 transition-all')

# 2. CIA Triangle Component (line ~524)
$content = $content.Replace(
    'class="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 border-2 border-indigo-500/30 rounded-2xl p-6 md:p-8 mb-10 shadow-2xl relative overflow-hidden"',
    'class="bg-gradient-to-br from-slate-50 via-emerald-50/40 to-teal-50/20 border-2 border-emerald-200/90 rounded-3xl p-6 md:p-8 mb-10 shadow-sm relative overflow-hidden text-slate-800"'
)
$content = $content.Replace(
    'px-3 py-1 bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 rounded-full text-xs font-bold tracking-wider uppercase',
    'px-3 py-1 bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-full text-xs font-bold tracking-wider uppercase'
)
$content = $content.Replace('text-2xl md:text-3xl font-black text-white mt-2', 'text-2xl md:text-3xl font-black text-emerald-950 mt-2')
$content = $content.Replace('text-slate-300 text-sm max-w-2xl mx-auto mt-1', 'text-slate-600 text-sm max-w-2xl mx-auto mt-1')

# 3. Concept box 1.1 (line ~880)
$content = $content.Replace(
    'class="mt-8 concept-box relative bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 text-white p-6 md:p-8 rounded-3xl border-2 border-emerald-500/40 shadow-2xl overflow-hidden"',
    'class="mt-8 concept-box relative bg-gradient-to-br from-slate-50 via-emerald-50/40 to-teal-50/20 text-slate-800 p-6 md:p-8 rounded-3xl border-2 border-emerald-200/90 shadow-sm overflow-hidden"'
)
$content = $content.Replace(
    'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 rounded-full flex items-center justify-center shadow-lg border border-emerald-400/50',
    'bg-emerald-100 hover:bg-emerald-200 text-emerald-800 rounded-full flex items-center justify-center shadow-md border border-emerald-300'
)
$content = $content.Replace(
    'text-xs font-bold text-emerald-400 uppercase tracking-wider bg-emerald-900/60 px-2.5 py-0.5 rounded-full border border-emerald-500/30',
    'text-xs font-bold text-emerald-800 uppercase tracking-wider bg-emerald-100 px-2.5 py-0.5 rounded-full border border-emerald-300'
)
$content = $content.Replace('text-2xl font-black text-white mb-3', 'text-2xl font-black text-emerald-950 mb-3')
$content = $content.Replace(
    '<p class="text-slate-300 text-sm leading-relaxed mb-4">',
    '<p class="text-slate-700 text-sm leading-relaxed mb-4">'
)
$content = [regex]::Replace($content, 'bg-slate-900/80 p-3 rounded-xl border border-(indigo|emerald|amber)-500/30', 'bg-white p-3.5 rounded-xl border border-emerald-200/80 shadow-xs')

# 4. Visual Aid 1.2a (line ~1578)
$content = $content.Replace(
    'class="my-10 bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 border-2 border-emerald-500/40 rounded-3xl p-6 md:p-8 shadow-2xl text-white relative overflow-hidden"',
    'class="my-10 bg-gradient-to-br from-slate-50 via-emerald-50/40 to-teal-50/20 border-2 border-emerald-200/90 rounded-3xl p-6 md:p-8 shadow-sm text-slate-800 relative overflow-hidden"'
)

# 5. Stuxnet Case Study (line ~1751)
$content = $content.Replace(
    'class="bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 text-white rounded-3xl p-8 shadow-xl border-2 border-emerald-500/30"',
    'class="bg-gradient-to-br from-slate-50 via-emerald-50/40 to-teal-50/20 text-slate-800 rounded-3xl p-8 shadow-sm border-2 border-emerald-200/90"'
)
$content = [regex]::Replace($content, 'bg-slate-900/80 p-4 rounded-xl border border-emerald-500/30', 'bg-white p-4 rounded-xl border border-emerald-200/80 shadow-xs text-slate-800')

# 6. Visual Aid 1.2b / Matrix (line ~1821)
$content = $content.Replace(
    'class="my-10 bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 border-2 border-emerald-500/40 rounded-3xl p-6 md:p-8 shadow-2xl text-white relative overflow-hidden"',
    'class="my-10 bg-gradient-to-br from-slate-50 via-emerald-50/40 to-teal-50/20 border-2 border-emerald-200/90 rounded-3xl p-6 md:p-8 shadow-sm text-slate-800 relative overflow-hidden"'
)

# 7. Visual Aid 1.3a & Risk Planning (line ~2216)
$content = $content.Replace(
    'class="my-10 bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 border-2 border-emerald-500/40 rounded-3xl p-6 md:p-8 shadow-2xl text-white relative overflow-hidden"',
    'class="my-10 bg-gradient-to-br from-slate-50 via-emerald-50/40 to-teal-50/20 border-2 border-emerald-200/90 rounded-3xl p-6 md:p-8 shadow-sm text-slate-800 relative overflow-hidden"'
)

# 8. Visual Aids 1.4a, 1.4b, 1.4c (lines ~2789, ~3180, ~3426)
# Replace any remaining dark visual aid containers
$content = $content.Replace(
    'bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 border-2 border-emerald-500/40 rounded-3xl p-6 md:p-8 shadow-2xl text-white relative overflow-hidden',
    'bg-gradient-to-br from-slate-50 via-emerald-50/40 to-teal-50/20 border-2 border-emerald-200/90 rounded-3xl p-6 md:p-8 shadow-sm text-slate-800 relative overflow-hidden'
)

# Replace dark footers in visual aids
$content = [regex]::Replace(
    $content,
    'class="mt-4 p-4 rounded-2xl bg-slate-900/80 border border-emerald-500/30 text-xs text-slate-300 flex items-start gap-3"',
    'class="mt-4 p-4 rounded-2xl bg-white border border-emerald-200/90 text-xs text-slate-700 flex items-start gap-3 shadow-xs"'
)

# Replace dark table headers
$content = $content.Replace('thead class="bg-emerald-900 text-white font-bold"', 'thead class="bg-emerald-100 text-emerald-950 font-bold border-b border-emerald-300"')
$content = $content.Replace('thead class="bg-slate-800 text-white font-bold"', 'thead class="bg-emerald-100 text-emerald-950 font-bold border-b border-emerald-300"')

# Replace SVG dark pill backgrounds in Visual Aid SVGs
$content = $content.Replace('fill="#0f172a"', 'fill="#ffffff"')

# Replace dark badges and text-white headers inside converted containers
$content = [regex]::Replace($content, 'class="text-2xl font-black text-white"', 'class="text-2xl font-black text-emerald-950"')
$content = [regex]::Replace($content, 'class="text-4xl font-black text-white', 'class="text-4xl font-black text-emerald-950')
$content = [regex]::Replace($content, 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30', 'bg-emerald-100 text-emerald-800 border border-emerald-300')
$content = $content.Replace('border-b border-emerald-800/60 pb-4 mb-6', 'border-b border-emerald-200 pb-4 mb-6')
$content = $content.Replace('border-b border-emerald-500/30 pb-6 mb-6', 'border-b border-emerald-200 pb-6 mb-6')

# Write updated chapter 1
[System.IO.File]::WriteAllText($f, $content, [System.Text.Encoding]::UTF8)
Write-Host "Updated chapter_1.html successfully."

# Check remaining dark classes in chapter_1.html
$remaining = [regex]::Matches($content, 'bg-(slate|gray|zinc|neutral|emerald|stone)-(800|900|950)|bg-black|from-slate-900|from-slate-950|from-emerald-950').Count
Write-Host "Remaining dark matches in chapter_1.html: $remaining"
