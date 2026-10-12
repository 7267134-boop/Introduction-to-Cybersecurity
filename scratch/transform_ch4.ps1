# transform_ch4.ps1 (100% Pure ASCII)
$filePath = "chapter_4.html"
$content = [System.IO.File]::ReadAllText($filePath, [System.Text.Encoding]::UTF8)

# 1. Tab 4.1 Mental model
$old41 = 'bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white rounded-3xl shadow-xl border border-emerald-500/30 space-y-4 relative overflow-hidden'
$new41 = 'bg-gradient-to-br from-slate-50 via-emerald-50/60 to-teal-50/40 text-slate-800 rounded-3xl shadow-sm border-2 border-emerald-300/80 space-y-4 relative overflow-hidden'
$content = $content.Replace($old41, $new41)
$content = $content.Replace('class="text-xl md:text-2xl font-black text-emerald-300"', 'class="text-xl md:text-2xl font-black text-emerald-950"')

# 2. Tab 4.1 Policy structure card
$old41Struct = 'p-6 bg-slate-900 text-white rounded-3xl shadow-lg border border-slate-700 space-y-3 mb-6'
$new41Struct = 'p-6 bg-gradient-to-br from-slate-50 via-teal-50/60 to-slate-100 text-slate-800 rounded-3xl shadow-sm border-2 border-teal-300/80 space-y-3 mb-6'
$content = $content.Replace($old41Struct, $new41Struct)
$content = $content.Replace('class="text-lg font-black text-emerald-400 flex items-center gap-2"', 'class="text-lg font-black text-teal-950 flex items-center gap-2"')

# 3. Tab 4.1 Table header
$old41Tbl = 'tr class="bg-slate-900 text-white text-xs font-bold uppercase tracking-wider"'
$new41Tbl = 'tr class="bg-gradient-to-r from-emerald-100 via-teal-100 to-slate-100 text-slate-900 text-xs font-black uppercase tracking-wider border-b-2 border-emerald-300"'
$content = $content.Replace($old41Tbl, $new41Tbl)
$content = $content.Replace('border-b border-slate-700 w-1/4', 'border-b border-emerald-300 w-1/4')
$content = $content.Replace('border-b border-slate-700 w-3/8 text-emerald-300', 'border-b border-emerald-300 w-3/8 text-emerald-950 font-extrabold')
$content = $content.Replace('border-b border-slate-700 w-3/8 text-teal-300', 'border-b border-emerald-300 w-3/8 text-teal-950 font-extrabold')

# 4. Tab 4.2 Access Matrix visual card
$old42Matrix = 'overflow-x-auto rounded-2xl border border-slate-200 shadow-sm mb-6 bg-slate-900 text-white p-6'
$new42Matrix = 'overflow-x-auto rounded-3xl border-2 border-teal-300/80 shadow-sm mb-6 bg-gradient-to-br from-slate-50 via-teal-50/40 to-slate-100 p-6 text-slate-800'
$content = $content.Replace($old42Matrix, $new42Matrix)
$content = $content.Replace('text-xs font-bold text-blue-300 uppercase tracking-wider mb-3', 'text-xs font-black text-teal-950 uppercase tracking-wider mb-3')
$content = $content.Replace('tr class="border-b border-slate-700"', 'tr class="border-b-2 border-teal-300"')
$content = $content.Replace('th class="p-3 bg-slate-800 text-blue-300 font-mono"', 'th class="p-3 bg-teal-100 text-teal-950 font-bold font-mono rounded-t-xl"')
$content = $content.Replace('th class="p-3 bg-slate-800 text-emerald-300 font-mono"', 'th class="p-3 bg-emerald-100 text-emerald-950 font-bold font-mono"')
$content = $content.Replace('th class="p-3 bg-slate-800 text-amber-300 font-mono"', 'th class="p-3 bg-amber-100 text-amber-950 font-bold font-mono"')
$content = $content.Replace('tbody class="divide-y divide-slate-800 font-mono"', 'tbody class="divide-y divide-slate-200 font-mono bg-white"')
$content = $content.Replace('td class="p-3 text-cyan-300"', 'td class="p-3 text-teal-900 font-extrabold"')
$content = $content.Replace('td class="p-3 text-emerald-400"', 'td class="p-3 text-emerald-800 font-extrabold"')
$content = $content.Replace('td class="p-3 text-amber-400"', 'td class="p-3 text-amber-800 font-extrabold"')
$content = $content.Replace('td class="p-3 text-right font-bold text-blue-300"', 'td class="p-3 text-right font-bold text-teal-950"')

# 5. Tab 4.2 HRU operations card
$old42Hru = 'p-6 bg-slate-900 text-white rounded-3xl shadow-xl border border-slate-700 mb-8'
$new42Hru = 'p-6 bg-gradient-to-br from-slate-50 via-teal-50/50 to-slate-100 text-slate-800 rounded-3xl shadow-sm border-2 border-teal-300/80 mb-8'
$content = $content.Replace($old42Hru, $new42Hru)
$content = $content.Replace('text-xs font-bold text-amber-400 uppercase tracking-wider mb-2', 'text-xs font-black text-teal-950 uppercase tracking-wider mb-2')
$content = $content.Replace('span class="p-2 bg-slate-800 rounded-lg"', 'span class="p-2.5 bg-white rounded-xl border border-teal-200 text-teal-950 font-bold shadow-xs text-center"')
$content = $content.Replace('grid grid-cols-2 md:grid-cols-3 gap-2 font-mono text-[11px] text-cyan-300', 'grid grid-cols-2 md:grid-cols-3 gap-2 font-mono text-[11px]')

$old42Safety = 'p-4 bg-emerald-950 text-white rounded-2xl space-y-2 text-xs md:text-sm'
$new42Safety = 'p-4 bg-emerald-50 text-emerald-950 rounded-2xl border-2 border-emerald-300 space-y-2 text-xs md:text-sm font-medium'
$content = $content.Replace($old42Safety, $new42Safety)
$content = $content.Replace('strong class="text-emerald-400 block font-bold text-sm"', 'strong class="text-emerald-950 block font-bold text-sm"')

# 6. Tab 4.3 Take-Grant 4 types of rights
$old43Rights = 'p-6 bg-slate-900 text-white rounded-3xl shadow-lg border border-slate-700 mb-8 space-y-4'
$new43Rights = 'p-6 bg-gradient-to-br from-slate-50 via-purple-50/50 to-slate-100 text-slate-800 rounded-3xl shadow-sm border-2 border-purple-300/80 mb-8 space-y-4'
$content = $content.Replace($old43Rights, $new43Rights)
$content = $content.Replace('text-lg font-black text-purple-300', 'text-lg font-black text-purple-950')
$content = $content.Replace('strong class="text-emerald-400 block font-mono text-sm"', 'strong class="text-emerald-900 block font-mono text-sm font-bold"')
$content = $content.Replace('strong class="text-purple-300 block font-mono text-sm"', 'strong class="text-purple-900 block font-mono text-sm font-bold"')
$content = $content.Replace('strong class="text-pink-300 block font-mono text-sm"', 'strong class="text-pink-900 block font-mono text-sm font-bold"')

# 7. Tab 4.3 Take-Grant Scenario box
$old43Scen = 'p-6 md:p-8 bg-slate-900 text-white rounded-3xl shadow-xl border border-purple-500/30 space-y-6 mb-8'
$new43Scen = 'p-6 md:p-8 bg-gradient-to-br from-slate-50 via-purple-50/50 to-slate-100 text-slate-800 rounded-3xl shadow-sm border-2 border-purple-300/80 space-y-6 mb-8'
$content = $content.Replace($old43Scen, $new43Scen)
$content = $content.Replace('text-xs font-bold text-purple-400 uppercase tracking-wider mb-1', 'text-xs font-bold text-purple-900 uppercase tracking-wider mb-1')
$content = $content.Replace('h4 class="text-xl font-bold text-white"', 'h4 class="text-xl font-black text-purple-950"')
$content = $content.Replace('p-4 bg-slate-800/80 rounded-2xl border border-slate-700 space-y-2', 'p-4 bg-white rounded-2xl border-2 border-purple-200/90 shadow-xs space-y-2')
$content = $content.Replace('text-purple-300 font-bold', 'text-purple-950 font-bold')
$content = $content.Replace('text-slate-300 leading-relaxed pr-8', 'text-slate-700 font-medium leading-relaxed pr-8')

# 8. Tab 4.4 RBAC benefits cards
$content = $content.Replace('p-3 bg-slate-800 rounded-xl space-y-1', 'p-3.5 bg-white rounded-xl border-2 border-slate-200/90 shadow-xs space-y-1')

# 9. Tab 4.5 BLP Mental model
$content = $content.Replace('bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white rounded-3xl shadow-xl border border-emerald-500/30 space-y-4 relative overflow-hidden', 'bg-gradient-to-br from-slate-50 via-indigo-50/60 to-purple-50/40 text-slate-800 rounded-3xl shadow-sm border-2 border-indigo-300/80 space-y-4 relative overflow-hidden')

# 10. Tab 4.6 Biba Mental model
$content = $content.Replace('bg-gradient-to-r from-slate-900 via-teal-950 to-slate-900 text-white rounded-3xl shadow-xl border border-teal-500/30 space-y-4 relative overflow-hidden', 'bg-gradient-to-br from-slate-50 via-amber-50/60 to-teal-50/40 text-slate-800 rounded-3xl shadow-sm border-2 border-amber-300/80 space-y-4 relative overflow-hidden')
$content = $content.Replace('class="text-xl md:text-2xl font-black text-teal-300"', 'class="text-xl md:text-2xl font-black text-amber-950"')

# 11. Tab 4.6 Chinese Wall rules
$oldCwRead = 'p-4 bg-teal-950/80 border border-teal-500/40 rounded-2xl text-xs md:text-sm text-teal-100 space-y-2'
$newCwRead = 'p-4 bg-teal-50 border-2 border-teal-300 rounded-2xl text-xs md:text-sm text-slate-800 space-y-2'
$content = $content.Replace($oldCwRead, $newCwRead)

$oldCwWrite = 'p-4 bg-emerald-950/80 border border-emerald-500/40 rounded-2xl text-xs md:text-sm text-emerald-100 space-y-2'
$newCwWrite = 'p-4 bg-emerald-50 border-2 border-emerald-300 rounded-2xl text-xs md:text-sm text-slate-800 space-y-2'
$content = $content.Replace($oldCwWrite, $newCwWrite)
$content = $content.Replace('p-3 bg-white/5 rounded-xl text-xs text-slate-400 border border-white/10', 'p-3.5 bg-amber-50 rounded-xl text-xs text-amber-950 border border-amber-300 font-medium')

# 12. Tab 4.7 Denning Summary Mental model & Grand takeaway
$content = $content.Replace('bg-gradient-to-r from-slate-900 via-amber-950 to-slate-900 text-white rounded-3xl shadow-xl border border-amber-500/30 space-y-4 relative overflow-hidden', 'bg-gradient-to-br from-slate-50 via-amber-50/60 to-orange-50/40 text-slate-800 rounded-3xl shadow-sm border-2 border-amber-300/80 space-y-4 relative overflow-hidden')
$content = $content.Replace('class="text-xl md:text-2xl font-black text-amber-300"', 'class="text-xl md:text-2xl font-black text-amber-950"')

$oldTakeaway = 'p-6 md:p-8 bg-slate-900 text-white rounded-3xl shadow-xl border border-amber-500/40 space-y-4'
$newTakeaway = 'p-6 md:p-8 bg-gradient-to-br from-amber-50 via-orange-50/50 to-amber-100/60 text-slate-800 rounded-3xl shadow-sm border-2 border-amber-300/80 space-y-4'
$content = $content.Replace($oldTakeaway, $newTakeaway)
$content = $content.Replace('class="text-xl font-bold text-amber-300 flex items-center gap-2"', 'class="text-xl font-black text-amber-950 flex items-center gap-2"')
$content = $content.Replace('p-4 bg-slate-800 rounded-2xl border border-slate-700 text-xs md:text-sm text-slate-200 space-y-2', 'p-4 bg-white rounded-2xl border-2 border-amber-200/90 text-xs md:text-sm text-slate-800 font-medium space-y-2 shadow-xs')

# 13. Tab 4.8 Scenario 1
$old48Scen = 'p-6 md:p-8 bg-slate-900 text-white rounded-3xl shadow-xl border border-slate-700 mb-6 space-y-4'
$new48Scen = 'p-6 md:p-8 bg-gradient-to-br from-slate-50 via-teal-50/50 to-slate-100 text-slate-800 rounded-3xl shadow-sm border-2 border-teal-300/80 mb-6 space-y-4'
$content = $content.Replace($old48Scen, $new48Scen)
$content = $content.Replace('text-xs font-bold text-amber-400 uppercase tracking-wider', 'text-xs font-bold text-teal-900 uppercase tracking-wider')
$content = $content.Replace('h4 class="text-lg font-bold text-white mt-1"', 'h4 class="text-lg font-black text-slate-900 mt-1"')
$content = $content.Replace('p-4 bg-slate-800 rounded-2xl border border-slate-700 text-xs text-slate-300 leading-relaxed', 'p-4 bg-white rounded-2xl border-2 border-slate-200/90 text-xs text-slate-800 leading-relaxed shadow-xs')

# 14. Universal cleanup of ghost classes
$content = $content.Replace('p-4 bg-white/10 rounded-2xl border border-white/10 space-y-1.5', 'p-4 bg-white rounded-2xl border-2 border-slate-200/90 shadow-xs space-y-1.5')
$content = $content.Replace('p-4 bg-white/10 rounded-2xl border border-white/10 space-y-2', 'p-4 bg-white rounded-2xl border-2 border-slate-200/90 shadow-xs space-y-2')
$content = $content.Replace('p-3 bg-white/10 rounded-xl space-y-1', 'p-4 bg-white rounded-2xl border-2 border-teal-200/90 shadow-xs space-y-1.5')
$content = $content.Replace('p-3 bg-slate-800/80 rounded-2xl border border-slate-700 space-y-1.5', 'p-4 bg-white rounded-2xl border-2 border-teal-200/90 shadow-xs space-y-1.5')
$content = $content.Replace('p-4 bg-slate-800/80 rounded-2xl border border-slate-700 space-y-1.5', 'p-4 bg-white rounded-2xl border-2 border-teal-200/90 shadow-xs space-y-1.5')
$content = $content.Replace('p-3 bg-slate-800 rounded-xl border border-slate-700 space-y-1', 'p-4 bg-white rounded-2xl border-2 border-purple-200/90 shadow-xs space-y-1.5')
$content = $content.Replace('p-3 bg-slate-800 rounded-xl border border-purple-500/50 space-y-1', 'p-4 bg-white rounded-2xl border-2 border-purple-200/90 shadow-xs space-y-1.5')
$content = $content.Replace('p-3 bg-slate-800 rounded-xl border border-pink-500/50 space-y-1', 'p-4 bg-white rounded-2xl border-2 border-pink-200/90 shadow-xs space-y-1.5')

$content = $content.Replace('<p class="text-xs md:text-sm text-slate-200 leading-relaxed">', '<p class="text-xs md:text-sm text-slate-800 font-medium leading-relaxed">')
$content = $content.Replace('<p class="text-slate-300 leading-relaxed">', '<p class="text-slate-700 font-medium leading-relaxed">')
$content = $content.Replace('<p class="text-slate-300">', '<p class="text-slate-700 font-medium">')
$content = $content.Replace('<p class="text-xs md:text-sm text-slate-300 leading-relaxed">', '<p class="text-xs md:text-sm text-slate-800 font-medium leading-relaxed">')

$content = $content.Replace('class="text-emerald-300 block font-bold text-sm"', 'class="text-emerald-950 block font-bold text-sm"')
$content = $content.Replace('class="text-teal-300 block font-bold text-sm"', 'class="text-teal-950 block font-bold text-sm"')
$content = $content.Replace('class="text-amber-300 block font-bold text-sm"', 'class="text-amber-950 block font-bold text-sm"')
$content = $content.Replace('class="text-orange-300 block font-bold text-sm"', 'class="text-orange-950 block font-bold text-sm"')
$content = $content.Replace('class="text-cyan-300 block font-bold text-sm"', 'class="text-teal-950 block font-bold text-sm"')
$content = $content.Replace('class="text-emerald-400 block font-bold text-sm"', 'class="text-emerald-950 block font-bold text-sm"')
$content = $content.Replace('class="text-emerald-400 block font-bold"', 'class="text-emerald-950 block font-bold"')

[System.IO.File]::WriteAllText($filePath, $content, [System.Text.Encoding]::UTF8)
Write-Host "Transformations applied to chapter_4.html successfully."
