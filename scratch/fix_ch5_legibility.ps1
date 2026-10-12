# fix_ch5_legibility.ps1 (100% Pure ASCII)
$filePath = "chapter_5.html"
$content = [System.IO.File]::ReadAllText($filePath, [System.Text.Encoding]::UTF8)

# 1. Table headers: replace dark bg-slate-800 headers with light crisp headers
$oldThRow = '<tr class="bg-slate-800 text-white">'
$newThRow = '<tr class="bg-gradient-to-r from-emerald-100 via-teal-100 to-slate-100 text-slate-900 font-extrabold border-b-2 border-emerald-300">'
$content = $content.Replace($oldThRow, $newThRow)

# 2. Transparent text gradients in headings
$oldGradH4 = 'bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent'
$newGradH4 = 'text-teal-950 font-black'
$content = $content.Replace($oldGradH4, $newGradH4)

# 3. Code diagram headers
$content = $content.Replace('bg-emerald-950/90 text-emerald-300 border border-emerald-500/40', 'bg-emerald-100 text-emerald-950 border border-emerald-300 font-bold')

[System.IO.File]::WriteAllText($filePath, $content, [System.Text.Encoding]::UTF8)
Write-Host "Fixes applied to chapter_5.html successfully."
