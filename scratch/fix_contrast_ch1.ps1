$curr = Get-Location
$f = Join-Path $curr "chapter_1.html"
$c = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)

# 1. Course map cards
$c = $c.Replace('text-emerald-400 font-bold block mb-1', 'text-emerald-900 font-black block mb-1 text-sm')
$c = $c.Replace('text-teal-400 font-bold block mb-1', 'text-teal-900 font-black block mb-1 text-sm')
$c = $c.Replace('text-amber-400 font-bold block mb-1', 'text-amber-900 font-black block mb-1 text-sm')
$c = $c.Replace('text-cyan-400 font-bold block mb-1', 'text-cyan-900 font-black block mb-1 text-sm')
$c = $c.Replace('text-rose-400 font-bold block mb-1', 'text-rose-900 font-black block mb-1 text-sm')
$c = $c.Replace('text-red-400 font-bold block mb-1', 'text-red-900 font-black block mb-1 text-sm')
$c = $c.Replace('text-indigo-400 font-bold block mb-1', 'text-indigo-900 font-black block mb-1 text-sm')

# 2. Text-slate-300 and text-slate-400 on light backgrounds
$c = $c.Replace('<span class="text-slate-300">', '<span class="text-slate-700 leading-relaxed font-medium">')
$c = $c.Replace('<p class="text-slate-300', '<p class="text-slate-700 font-medium')
$c = $c.Replace('text-xs text-slate-400">', 'text-xs text-slate-600 font-medium">')
$c = $c.Replace('text-xs text-slate-400 •', 'text-xs text-slate-600 font-medium •')
$c = $c.Replace('text-xs text-slate-200', 'text-xs text-slate-700 font-medium')

# 3. Badges and card headers
$c = $c.Replace('text-emerald-400 tracking-wider', 'text-emerald-900 font-extrabold tracking-wider')
$c = $c.Replace('text-emerald-400 block', 'text-emerald-950 font-black block')
$c = $c.Replace('text-indigo-400 block', 'text-indigo-950 font-black block')
$c = $c.Replace('text-amber-400 block', 'text-amber-950 font-black block')
$c = $c.Replace('text-xs uppercase tracking-widest text-emerald-400 font-bold', 'text-xs uppercase tracking-widest text-emerald-900 font-black')

# 4. In Stuxnet and visual aids descriptions
$c = $c.Replace('text-slate-300 leading-relaxed', 'text-slate-700 leading-relaxed font-medium')

# 5. Check SVG text colors
$c = $c.Replace('fill="#cbd5e1"', 'fill="#334155"')
$c = $c.Replace('fill="#94a3b8"', 'fill="#475569"')
$c = $c.Replace('fill="#c7d2fe"', 'fill="#1e1b4b"')
$c = $c.Replace('fill="#a7f3d0"', 'fill="#064e3b"')
$c = $c.Replace('fill="#fde68a"', 'fill="#78350f"')

[System.IO.File]::WriteAllText($f, $c, [System.Text.Encoding]::UTF8)
Write-Host "Updated contrast in chapter_1.html successfully."
