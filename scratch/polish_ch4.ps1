# polish_ch4.ps1 (100% Pure ASCII)
$filePath = "chapter_4.html"
$content = [System.IO.File]::ReadAllText($filePath, [System.Text.Encoding]::UTF8)

# 1. Line 922
$content = $content.Replace('<div class="text-xs text-slate-300 leading-relaxed space-y-2">', '<div class="text-xs text-slate-800 font-medium leading-relaxed space-y-2">')

# 2. Line 968
$content = $content.Replace('<ul class="list-disc list-inside space-y-1 text-slate-200 pr-2">', '<ul class="list-disc list-inside space-y-1 text-emerald-950 font-medium pr-2">')

# 3. Lines 1739-1751
$oldDomFormula = '<div class="p-3 bg-black/50 rounded-xl font-mono text-center text-emerald-300 text-sm">'
$newDomFormula = '<div class="p-3 bg-indigo-50 border-2 border-indigo-200 rounded-xl font-mono text-center text-indigo-950 font-bold text-base shadow-xs">'
$content = $content.Replace($oldDomFormula, $newDomFormula)

$oldDomEx = '<div class="p-4 bg-slate-800 rounded-2xl border border-slate-700 text-xs text-slate-200 space-y-2">'
$newDomEx = '<div class="p-4 bg-white rounded-2xl border-2 border-indigo-200/90 text-xs text-slate-800 space-y-2 shadow-xs">'
$content = $content.Replace($oldDomEx, $newDomEx)

$content = $content.Replace('<ul class="list-disc list-inside space-y-1 text-slate-300 pr-2">', '<ul class="list-disc list-inside space-y-1 text-slate-700 font-medium pr-2">')

# 4. Lines 2102-2113
$oldMissile = 'p-6 bg-slate-900 text-white rounded-3xl shadow-xl border border-teal-500/30 mb-8 space-y-3'
$newMissile = 'p-6 bg-gradient-to-br from-slate-50 via-teal-50/60 to-slate-100 text-slate-800 rounded-3xl shadow-sm border-2 border-teal-300/80 mb-8 space-y-3'
$content = $content.Replace($oldMissile, $newMissile)
$content = $content.Replace('text-lg font-black text-teal-300 flex items-center gap-2', 'text-lg font-black text-teal-950 flex items-center gap-2')
$content = $content.Replace('p-4 bg-slate-800 rounded-2xl border border-slate-700 text-xs text-slate-200 space-y-2', 'p-4 bg-white rounded-2xl border-2 border-teal-200/90 text-xs text-slate-800 space-y-2 shadow-xs')
$content = $content.Replace('class="text-amber-300">', 'class="text-amber-900 font-bold">')

[System.IO.File]::WriteAllText($filePath, $content, [System.Text.Encoding]::UTF8)
Write-Host "Polish applied to chapter_4.html successfully."
