# fix_ch2_legibility.ps1 (100% Pure ASCII)
$filePath = "chapter_2.html"
$content = [System.IO.File]::ReadAllText($filePath, [System.Text.Encoding]::UTF8)

# 1. Line 371
$content = $content.Replace('<div class="text-emerald-200">', '<div class="text-emerald-800 font-bold">')

# 2. Section 2.2 Mental model container and text
$oldSec22 = 'bg-gradient-to-r from-indigo-950 via-slate-900 to-purple-950 text-white rounded-3xl shadow-md border border-indigo-500/30 space-y-4'
$newSec22 = 'bg-gradient-to-br from-slate-50 via-indigo-50/60 to-purple-50/40 text-slate-800 rounded-3xl shadow-sm border-2 border-indigo-300/80 space-y-4'
$content = $content.Replace($oldSec22, $newSec22)

# 3. Section 2.4 Mental model container and text
$oldSec24 = 'bg-gradient-to-r from-amber-950 via-slate-900 to-indigo-950 text-white rounded-3xl shadow-md border border-amber-500/30 space-y-4'
$newSec24 = 'bg-gradient-to-br from-slate-50 via-amber-50/60 to-orange-50/40 text-slate-800 rounded-3xl shadow-sm border-2 border-amber-300/80 space-y-4'
$content = $content.Replace($oldSec24, $newSec24)
$content = $content.Replace('class="text-lg md:text-xl font-black text-amber-300"', 'class="text-lg md:text-xl font-black text-amber-950"')
$content = $content.Replace('class="text-amber-300 block font-bold text-sm"', 'class="text-amber-950 font-bold block text-sm"')

# 4. Section 2.4 CFB note
$oldCfb = 'p-4 bg-teal-900 text-white rounded-2xl shadow-md'
$newCfb = 'p-5 bg-teal-50 border-2 border-teal-300/90 text-slate-800 rounded-2xl shadow-xs'
$content = $content.Replace($oldCfb, $newCfb)
$content = $content.Replace('class="flex items-center gap-2 text-amber-300 font-bold text-sm mb-2"', 'class="flex items-center gap-2 text-teal-950 font-bold text-sm mb-2"')
$content = $content.Replace('<p class="text-xs text-teal-100 leading-relaxed">', '<p class="text-xs md:text-sm text-slate-800 font-medium leading-relaxed">')

# 5. Section 2.3 Visual 2.3.1
$content = $content.Replace('text-[11px] text-rose-300 font-mono', 'text-[11px] text-rose-700 font-mono font-bold')
$content = $content.Replace('text-[11px] text-indigo-200 font-mono', 'text-[11px] text-white font-mono font-bold')
$content = $content.Replace('text-xs text-indigo-200 font-bold block mb-1', 'text-xs text-indigo-100 font-bold block mb-1')

# 6. Replace text-slate-200 in mental model intro paragraphs with text-slate-800
$content = $content.Replace('<p class="text-xs md:text-sm text-slate-200 leading-relaxed">', '<p class="text-xs md:text-sm text-slate-800 font-medium leading-relaxed">')

# 7. Replace bg-white/10 inner cards with bg-white rounded-2xl border-2 border-slate-200/90 shadow-xs
$content = $content.Replace('<div class="p-4 bg-white/10 rounded-2xl border border-white/10 space-y-1.5">', '<div class="p-4 bg-white rounded-2xl border-2 border-slate-200/90 shadow-xs space-y-1.5">')

# 8. Section 2.6 Header & buttons
$oldSec26H2 = 'text-3xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-200 via-emerald-100 to-white mb-2'
$newSec26H2 = 'text-3xl md:text-4xl font-black text-teal-950 mb-2'
$content = $content.Replace($oldSec26H2, $newSec26H2)

$oldBtnHash = 'px-4 py-2.5 rounded-xl bg-teal-500/20 hover:bg-teal-500/30 text-teal-200 border border-teal-500/40 text-xs font-bold flex items-center gap-2 transition-all shadow-md cursor-pointer'
$newBtnHash = 'px-4 py-2.5 rounded-xl bg-teal-100 hover:bg-teal-200 text-teal-950 border-2 border-teal-300 text-xs font-extrabold flex items-center gap-2 transition-all shadow-xs cursor-pointer'
$content = $content.Replace($oldBtnHash, $newBtnHash)

$oldBtnPki = 'px-4 py-2.5 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-200 border border-indigo-500/40 text-xs font-bold flex items-center gap-2 transition-all shadow-md cursor-pointer'
$newBtnPki = 'px-4 py-2.5 rounded-xl bg-indigo-100 hover:bg-indigo-200 text-indigo-950 border-2 border-indigo-300 text-xs font-extrabold flex items-center gap-2 transition-all shadow-xs cursor-pointer'
$content = $content.Replace($oldBtnPki, $newBtnPki)

# 9. Digital signature callouts & TLS 4 cards
$oldSigNote = 'p-3 bg-teal-950/70 rounded-xl border border-teal-700/50 text-[11px] text-teal-200'
$newSigNote = 'p-3.5 bg-teal-50 rounded-xl border-2 border-teal-300 text-xs text-teal-950 font-bold'
$content = $content.Replace($oldSigNote, $newSigNote)

$oldSigWarn = 'bg-rose-950/80 border-r-4 border-rose-500 p-4 rounded-l-xl text-rose-200 text-xs leading-relaxed flex items-center gap-3'
$newSigWarn = 'bg-rose-50 border-r-4 border-rose-500 p-4 rounded-l-xl text-rose-950 text-xs leading-relaxed flex items-center gap-3'
$content = $content.Replace($oldSigWarn, $newSigWarn)

$content = $content.Replace('class="font-bold text-teal-200 text-sm mb-1.5"', 'class="font-bold text-teal-950 text-sm mb-1.5"')
$content = $content.Replace('class="font-bold text-indigo-200 text-sm mb-1.5"', 'class="font-bold text-indigo-950 text-sm mb-1.5"')
$content = $content.Replace('class="font-bold text-emerald-200 text-sm mb-1.5"', 'class="font-bold text-emerald-950 text-sm mb-1.5"')
$content = $content.Replace('class="font-bold text-amber-200 text-sm mb-1.5"', 'class="font-bold text-amber-950 text-sm mb-1.5"')

# 10. Grand bridge quote box
$oldBridgeQuote = 'p-4 bg-emerald-500/10 border-r-4 border-emerald-400 rounded-l-xl text-emerald-200 text-base font-semibold'
$newBridgeQuote = 'p-4 bg-emerald-100/80 border-r-4 border-emerald-600 rounded-l-xl text-emerald-950 text-sm md:text-base font-semibold leading-relaxed'
$content = $content.Replace($oldBridgeQuote, $newBridgeQuote)

# 11. Tab 7 Header & visual tree
$content = $content.Replace('bg-white/10 backdrop-blur-md px-5 py-4 rounded-2xl border border-white/10 text-center', 'bg-white px-5 py-4 rounded-2xl border-2 border-teal-300/80 shadow-xs text-center')
$content = $content.Replace('class="text-xl md:text-2xl font-black text-white"', 'class="text-xl md:text-2xl font-black text-slate-900"')

[System.IO.File]::WriteAllText($filePath, $content, [System.Text.Encoding]::UTF8)
Write-Host "Fixes applied to chapter_2.html successfully."
