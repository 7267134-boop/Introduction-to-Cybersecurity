$curr = Get-Location
$f = Join-Path $curr "chapter_2.html"
$c = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)

# 1. Eliminate transparent pale text gradients on headings
$c = [regex]::Replace($c, 'text-transparent bg-clip-text bg-gradient-to-r from-teal-200 via-emerald-100 to-white', 'text-teal-950 font-black')
$c = [regex]::Replace($c, 'bg-clip-text text-transparent bg-gradient-to-r from-teal-200 via-emerald-100 to-white', 'text-teal-950 font-black')

# 2. Ghost paragraphs under mental models
$c = $c.Replace('text-xs md:text-sm text-slate-200 leading-relaxed', 'text-xs md:text-sm text-slate-800 font-medium leading-relaxed')

# 3. Ghost translucent cards: bg-white/10
$c = $c.Replace(
    'p-4 bg-white/10 rounded-2xl border border-white/10 space-y-1.5',
    'p-4 bg-white rounded-2xl border-2 border-slate-200/90 shadow-xs space-y-1.5 text-slate-800'
)
$c = $c.Replace(
    'bg-white/10 backdrop-blur-md px-5 py-4 rounded-2xl border border-white/10 text-center',
    'bg-white px-5 py-4 rounded-2xl border-2 border-emerald-200 shadow-xs text-center text-slate-800'
)

# 4. Launch buttons text colors
$c = $c.Replace(
    'bg-teal-500/20 hover:bg-teal-500/30 text-teal-200 border border-teal-500/40',
    'bg-teal-100 hover:bg-teal-200 text-teal-950 border border-teal-300 font-bold'
)
$c = $c.Replace(
    'bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-200 border border-indigo-500/40',
    'bg-indigo-100 hover:bg-indigo-200 text-indigo-950 border border-indigo-300 font-bold'
)

# 5. Headings and labels with pale 200 colors
$c = $c.Replace('text-teal-200 text-sm mb-1.5', 'text-teal-950 font-bold text-sm mb-1.5')
$c = $c.Replace('text-indigo-200 text-sm mb-1.5', 'text-indigo-950 font-bold text-sm mb-1.5')
$c = $c.Replace('text-emerald-200 text-sm mb-1.5', 'text-emerald-950 font-bold text-sm mb-1.5')
$c = $c.Replace('text-amber-200 text-sm mb-1.5', 'text-amber-950 font-bold text-sm mb-1.5')
$c = $c.Replace('text-teal-200', 'text-teal-950 font-medium')
$c = $c.Replace('text-indigo-200', 'text-indigo-950 font-medium')
$c = $c.Replace('text-emerald-200', 'text-emerald-950 font-medium')
$c = $c.Replace('text-amber-200', 'text-amber-950 font-medium')
$c = $c.Replace('text-rose-200', 'text-rose-950 font-medium')

# 6. Callout boxes
$c = $c.Replace(
    'bg-rose-950/80 border-r-4 border-rose-500 p-4 rounded-l-xl text-rose-200 text-xs leading-relaxed flex items-start gap-3 shadow-md',
    'bg-rose-50 border-r-4 border-rose-500 p-4 rounded-l-xl text-rose-950 text-xs leading-relaxed flex items-start gap-3 shadow-xs border-y border-l border-rose-200 font-medium'
)
$c = $c.Replace(
    'p-4 bg-emerald-500/10 border-r-4 border-emerald-400 rounded-l-xl text-emerald-200 text-base font-semibold',
    'p-4 bg-emerald-50 border-r-4 border-emerald-500 rounded-l-xl text-emerald-950 text-base font-semibold border-y border-l border-emerald-200'
)

[System.IO.File]::WriteAllText($f, $c, [System.Text.Encoding]::UTF8)
Write-Host "Fixed all ghost text and pale headings in chapter_2.html!"
