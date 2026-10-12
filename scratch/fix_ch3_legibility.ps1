# fix_ch3_legibility.ps1 (100% Pure ASCII)
$filePath = "chapter_3.html"
$content = [System.IO.File]::ReadAllText($filePath, [System.Text.Encoding]::UTF8)

# 1. Replace all bg-white/10 with bg-white with solid borders
$content = $content.Replace('<div class="p-4 bg-white/10 rounded-2xl border border-white/10 space-y-1.5">', '<div class="p-4 bg-white rounded-2xl border-2 border-slate-200/90 shadow-xs space-y-1.5">')
$content = $content.Replace('<div class="p-3 bg-white/10 rounded-xl border border-emerald-700/50">', '<div class="p-3 bg-white rounded-xl border-2 border-emerald-200/90 shadow-xs">')
$content = $content.Replace('<div class="p-3.5 bg-white/10 rounded-xl border border-emerald-700/40 space-y-1">', '<div class="p-3.5 bg-white rounded-xl border-2 border-emerald-200/90 shadow-xs space-y-1">')
$content = $content.Replace('<div class="p-3 bg-white/10 rounded-xl border border-white/10 space-y-1">', '<div class="p-3 bg-white rounded-xl border-2 border-indigo-200/90 shadow-xs space-y-1 text-slate-800">')

# 2. Section 3.2 Mental model container
$oldSec32 = 'p-6 bg-gradient-to-r from-indigo-950 via-slate-900 to-teal-950 text-white rounded-3xl shadow-md border border-indigo-500/30 space-y-4'
$newSec32 = 'p-6 bg-gradient-to-br from-slate-50 via-indigo-50/60 to-teal-50/40 text-slate-800 rounded-3xl shadow-sm border-2 border-indigo-300/80 space-y-4'
$content = $content.Replace($oldSec32, $newSec32)

# 3. Smart card 512-bit container
$oldSmartCard = 'p-6 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl border border-indigo-800 space-y-4 shadow-lg'
$newSmartCard = 'p-6 bg-gradient-to-br from-slate-50 via-indigo-50/70 to-purple-50/50 text-slate-800 rounded-3xl border-2 border-indigo-300/90 space-y-4 shadow-sm'
$content = $content.Replace($oldSmartCard, $newSmartCard)
$content = $content.Replace('border-b border-indigo-800/80 pb-3', 'border-b border-indigo-200 pb-3')
$content = $content.Replace('class="text-indigo-300 font-bold text-base md:text-lg flex items-center gap-2"', 'class="text-indigo-950 font-black text-base md:text-lg flex items-center gap-2"')
$content = $content.Replace('class="px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-mono border border-indigo-400/30"', 'class="px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-950 text-xs font-bold border border-indigo-300"')
$content = $content.Replace('<p class="text-xs md:text-sm text-indigo-100 leading-relaxed">', '<p class="text-xs md:text-sm text-slate-800 font-medium leading-relaxed">')
$content = $content.Replace('<strong class="text-amber-300 block">', '<strong class="text-indigo-950 block font-bold">')
$content = $content.Replace('p-4 bg-indigo-900/40 rounded-2xl border border-indigo-700/50 space-y-2 text-xs leading-relaxed', 'p-4 bg-white rounded-2xl border-2 border-teal-300 shadow-xs space-y-2 text-xs leading-relaxed')

# 4. Replace pale text classes
$content = $content.Replace('class="text-lg md:text-xl font-black text-emerald-300"', 'class="text-lg md:text-xl font-black text-emerald-950"')
$content = $content.Replace('class="text-lg md:text-xl font-black text-indigo-300"', 'class="text-lg md:text-xl font-black text-indigo-950"')
$content = $content.Replace('class="text-lg md:text-xl font-black text-teal-300"', 'class="text-lg md:text-xl font-black text-teal-950"')
$content = $content.Replace('class="text-lg md:text-xl font-black text-rose-300"', 'class="text-lg md:text-xl font-black text-rose-950"')

$content = $content.Replace('class="text-emerald-300 block font-bold text-sm"', 'class="text-emerald-950 block font-bold text-sm"')
$content = $content.Replace('class="text-indigo-300 block font-bold text-sm"', 'class="text-indigo-950 block font-bold text-sm"')
$content = $content.Replace('class="text-teal-300 block font-bold text-sm"', 'class="text-teal-950 block font-bold text-sm"')
$content = $content.Replace('class="text-rose-300 block font-bold text-sm"', 'class="text-rose-950 block font-bold text-sm"')

$content = $content.Replace('class="text-emerald-300 block mb-1"', 'class="text-emerald-950 block mb-1 font-bold"')
$content = $content.Replace('class="text-emerald-300 block font-bold"', 'class="text-emerald-950 block font-bold"')
$content = $content.Replace('class="text-emerald-300 block text-sm font-bold"', 'class="text-emerald-950 block text-sm font-bold"')
$content = $content.Replace('class="text-emerald-300 text-sm md:text-base font-bold"', 'class="text-emerald-950 text-sm md:text-base font-bold"')
$content = $content.Replace('class="text-teal-300 block font-bold text-sm"', 'class="text-teal-950 block font-bold text-sm"')

# 5. Shannon sim banner
$oldShannon = 'bg-gradient-to-r from-teal-900 to-cyan-900 text-white p-5 rounded-2xl shadow-md border border-teal-700/40'
$newShannon = 'bg-gradient-to-br from-teal-50 via-cyan-50/70 to-slate-100 text-slate-800 p-5 rounded-3xl shadow-sm border-2 border-teal-300/80'
$content = $content.Replace($oldShannon, $newShannon)
$content = $content.Replace('bg-teal-500/20 text-teal-300 font-mono text-xs border border-teal-500/30', 'bg-teal-100 text-teal-950 font-bold text-xs border border-teal-300')
$content = $content.Replace('text-xs bg-teal-800/60 px-3 py-1.5 rounded-xl border border-teal-600/40 text-teal-200', 'text-xs bg-white px-3 py-1.5 rounded-xl border-2 border-teal-300 font-bold text-teal-950')
$content = $content.Replace('text-xs md:text-sm text-teal-100/90 mt-2 leading-relaxed', 'text-xs md:text-sm text-slate-800 font-medium mt-2 leading-relaxed')

[System.IO.File]::WriteAllText($filePath, $content, [System.Text.Encoding]::UTF8)
Write-Host "Fixes applied to chapter_3.html successfully."
