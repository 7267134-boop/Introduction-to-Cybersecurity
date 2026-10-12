$curr = Get-Location
$sims = @(
    "assets/js/deep_simulations/sim_1_1_cia.js",
    "assets/js/deep_simulations/sim_1_2_vectors.js",
    "assets/js/deep_simulations/sim_1_3_sources.js",
    "assets/js/deep_simulations/sim_1_4_risk.js"
)

foreach ($rel in $sims) {
    $f = Join-Path $curr ($rel.Replace('/', '\'))
    if (Test-Path $f) {
        $c = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
        
        # 1. Main container
        $c = $c.Replace('bg-slate-900 rounded-2xl shadow-2xl border border-slate-700 text-slate-200', 'bg-gradient-to-br from-slate-50 via-emerald-50/40 to-teal-50/20 rounded-2xl shadow-sm border-2 border-emerald-200 text-slate-800')
        $c = $c.Replace('bg-slate-900 rounded-2xl shadow-2xl border border-slate-700 text-white', 'bg-gradient-to-br from-slate-50 via-emerald-50/40 to-teal-50/20 rounded-2xl shadow-sm border-2 border-emerald-200 text-slate-800')
        $c = $c.Replace('bg-slate-900 rounded-2xl shadow-2xl border border-slate-700', 'bg-gradient-to-br from-slate-50 via-emerald-50/40 to-teal-50/20 rounded-2xl shadow-sm border-2 border-emerald-200 text-slate-800')
        
        # 2. Glass panel styling
        $c = $c.Replace('background: rgba(30, 41, 59, 0.7); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.1);', 'background: #ffffff; border: 1px solid #cbd5e1; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);')
        $c = $c.Replace('background: rgba(15, 23, 42, 0.8);', 'background: #f8fafc; border: 1px solid #e2e8f0;')
        
        # 3. Headers and cards
        $c = $c.Replace('border-b border-slate-700', 'border-b border-slate-200')
        $c = $c.Replace('text-white flex items-center', 'text-slate-900 flex items-center')
        $c = $c.Replace('font-bold text-white', 'font-bold text-slate-900')
        $c = $c.Replace('bg-slate-800', 'bg-slate-100')
        $c = $c.Replace('text-slate-300', 'text-slate-600')
        $c = $c.Replace('text-slate-400', 'text-slate-500')
        $c = $c.Replace('text-slate-200', 'text-slate-700')
        $c = $c.Replace('bg-black/90', 'bg-white/95 border-2 border-rose-300 shadow-2xl text-slate-900')
        $c = $c.Replace('bg-slate-950', 'bg-slate-50 border border-slate-200 text-slate-800')
        
        [System.IO.File]::WriteAllText($f, $c, [System.Text.Encoding]::UTF8)
        $darkRemaining = [regex]::Matches($c, 'bg-(slate|gray|zinc|neutral|emerald|stone)-(800|900|950)|bg-black').Count
        Write-Host "Updated $rel (Dark remaining: $darkRemaining)"
    }
}
