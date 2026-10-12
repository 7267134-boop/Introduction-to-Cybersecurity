$curr = Get-Location
$sims = @(
    "assets/js/deep_simulations/sim_1_5_kerckhoffs.js",
    "assets/js/deep_simulations/sim_2_1_classical.js",
    "assets/js/deep_simulations/sim_2_2_transposition.js",
    "assets/js/deep_simulations/sim_2_3_otp.js",
    "assets/js/deep_simulations/sim_2_4_symmetric.js",
    "assets/js/deep_simulations/sim_2_5_asymmetric.js",
    "assets/js/deep_simulations/sim_2_6_hashing.js",
    "assets/js/deep_simulations/sim_2_7_pki.js",
    "assets/js/sim_20_5_modes.js"
)

foreach ($rel in $sims) {
    $f = Join-Path $curr ($rel.Replace('/', '\'))
    if (Test-Path $f) {
        $c = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
        
        # 1. Main outer containers
        $c = $c.Replace('bg-slate-900 rounded-2xl shadow-2xl border border-slate-700 text-slate-200', 'bg-gradient-to-br from-slate-50 via-emerald-50/40 to-teal-50/20 rounded-2xl shadow-sm border-2 border-emerald-200 text-slate-800')
        $c = $c.Replace('bg-slate-900 rounded-2xl shadow-2xl border border-slate-700 text-white', 'bg-gradient-to-br from-slate-50 via-emerald-50/40 to-teal-50/20 rounded-2xl shadow-sm border-2 border-emerald-200 text-slate-800')
        $c = $c.Replace('bg-slate-900 rounded-2xl shadow-2xl border border-slate-700', 'bg-gradient-to-br from-slate-50 via-emerald-50/40 to-teal-50/20 rounded-2xl shadow-sm border-2 border-emerald-200 text-slate-800')
        $c = $c.Replace('bg-slate-900 border border-slate-700', 'bg-white border-2 border-slate-200 text-slate-800')
        $c = $c.Replace('bg-slate-950', 'bg-slate-50 border border-slate-200 text-slate-800')
        $c = $c.Replace('bg-slate-900', 'bg-white border border-slate-200 text-slate-800')
        
        # 2. Panel backgrounds
        $c = $c.Replace('background: rgba(30, 41, 59, 0.7); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.1);', 'background: #ffffff; border: 1px solid #cbd5e1; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);')
        $c = $c.Replace('background: rgba(15, 23, 42, 0.8);', 'background: #f8fafc; border: 1px solid #e2e8f0;')
        $c = $c.Replace('bg-slate-800/90', 'bg-white text-slate-800 border-2 border-slate-200')
        $c = $c.Replace('bg-slate-800/80', 'bg-white text-slate-800 border border-slate-200')
        $c = $c.Replace('bg-slate-800', 'bg-slate-100 text-slate-800 border border-slate-200')
        
        # 3. Typography & contrast (CRITICAL)
        $c = $c.Replace('text-white flex items-center', 'text-slate-900 flex items-center')
        $c = $c.Replace('font-bold text-white', 'font-bold text-slate-900')
        $c = $c.Replace('text-slate-300', 'text-slate-700 font-medium')
        $c = $c.Replace('text-slate-400', 'text-slate-600')
        $c = $c.Replace('text-slate-200', 'text-slate-700 font-medium')
        $c = $c.Replace('text-emerald-400', 'text-emerald-900 font-bold')
        $c = $c.Replace('text-teal-400', 'text-teal-900 font-bold')
        $c = $c.Replace('text-indigo-400', 'text-indigo-900 font-bold')
        $c = $c.Replace('text-amber-400', 'text-amber-900 font-bold')
        
        # 4. Monospace logs and console displays
        $c = $c.Replace('bg-black text-emerald-400 font-mono', 'bg-slate-950 text-emerald-400 font-mono')
        $c = $c.Replace('bg-black rounded-lg border border-slate-900', 'bg-slate-900 rounded-lg border border-slate-700')
        
        [System.IO.File]::WriteAllText($f, $c, [System.Text.Encoding]::UTF8)
        $darkRemaining = [regex]::Matches($c, 'bg-(slate|gray|zinc|neutral|emerald|stone)-(800|900|950)|bg-black').Count
        Write-Host "Updated $rel (Dark remaining: $darkRemaining)"
    }
}
