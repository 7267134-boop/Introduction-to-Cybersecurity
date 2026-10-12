# transform_ch6.ps1 (100% Pure ASCII)
$filePath = "chapter_6.html"
$content = [System.IO.File]::ReadAllText($filePath, [System.Text.Encoding]::UTF8)

# 1. Transform all Mental Model dark banners
$oldMentalBox = 'bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 border-2 border-emerald-500/50 p-6 rounded-2xl mb-8 shadow-xl text-white relative overflow-hidden'
$newMentalBox = 'bg-gradient-to-br from-slate-50 via-emerald-50/70 to-teal-50/40 border-2 border-emerald-300/80 p-6 rounded-3xl mb-8 shadow-sm text-slate-800 relative overflow-hidden'
$content = $content.Replace($oldMentalBox, $newMentalBox)

# Replace transparent gradient text in Mental Model headers
$oldGradH3 = 'text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-teal-200 to-cyan-200'
$newGradH3 = 'text-xl md:text-2xl font-black text-emerald-950'
$content = $content.Replace($oldGradH3, $newGradH3)

# Replace bg-white/10 inner cards in mental models with clean white cards
$oldInnerCard = 'bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/10'
$newInnerCard = 'bg-white p-4 rounded-2xl border-2 border-slate-200/90 shadow-xs space-y-1'
$content = $content.Replace($oldInnerCard, $newInnerCard)

# Replace pale text in mental model cards
$content = $content.Replace('<p class="text-slate-200 text-xs leading-relaxed">', '<p class="text-slate-700 font-medium text-xs leading-relaxed">')
$content = $content.Replace('font-bold text-emerald-300 block mb-1', 'font-bold text-emerald-950 block text-sm mb-1')
$content = $content.Replace('font-bold text-teal-300 block mb-1', 'font-bold text-teal-950 block text-sm mb-1')
$content = $content.Replace('font-bold text-amber-300 block mb-1', 'font-bold text-amber-950 block text-sm mb-1')

# 2. Transform the narrative bridge boxes
$oldBridgeBox = 'bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 border-2 border-emerald-500/60 p-6 rounded-2xl my-8 text-white shadow-lg'
$newBridgeBox = 'bg-gradient-to-br from-slate-50 via-emerald-50/60 to-teal-50/40 border-2 border-emerald-300/80 p-6 rounded-3xl my-8 text-slate-800 shadow-sm'
$content = $content.Replace($oldBridgeBox, $newBridgeBox)

# Grand capstone box at line 2372
$oldCapstoneBox = 'bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 border-2 border-emerald-500/60 p-8 rounded-3xl my-10 text-white shadow-2xl relative overflow-hidden'
$newCapstoneBox = 'bg-gradient-to-br from-emerald-50 via-teal-50/60 to-amber-50/50 border-2 border-emerald-400 p-8 rounded-3xl my-10 text-slate-800 shadow-md relative overflow-hidden'
$content = $content.Replace($oldCapstoneBox, $newCapstoneBox)

$oldCapstoneH4 = 'text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-teal-200 to-lime-200'
$newCapstoneH4 = 'text-2xl font-black text-emerald-950'
$content = $content.Replace($oldCapstoneH4, $newCapstoneH4)

# Replace titles and text inside narrative bridge boxes
$content = $content.Replace('text-xl font-black text-emerald-300', 'text-xl font-black text-emerald-950')
$content = $content.Replace('<p class="text-slate-200 text-sm leading-relaxed mb-3">', '<p class="text-slate-800 font-medium text-sm leading-relaxed mb-3">')
$content = $content.Replace('<p class="text-slate-200 text-sm leading-relaxed">', '<p class="text-slate-800 font-medium text-sm leading-relaxed">')

[System.IO.File]::WriteAllText($filePath, $content, [System.Text.Encoding]::UTF8)
Write-Host "Transformations applied to chapter_6.html successfully."
