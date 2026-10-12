$curr = Get-Location

# sim_1_3_sources.js
$f1 = Join-Path $curr "assets\js\deep_simulations\sim_1_3_sources.js"
$c1 = [System.IO.File]::ReadAllText($f1, [System.Text.Encoding]::UTF8)
$c1 = $c1.Replace('font-bold text-sm text-white', 'font-bold text-sm text-slate-900')
[System.IO.File]::WriteAllText($f1, $c1, [System.Text.Encoding]::UTF8)

# sim_1_4_risk.js
$f2 = Join-Path $curr "assets\js\deep_simulations\sim_1_4_risk.js"
$c2 = [System.IO.File]::ReadAllText($f2, [System.Text.Encoding]::UTF8)
$c2 = $c2.Replace('font-mono text-white text-xs', 'font-mono text-slate-900 text-xs')
[System.IO.File]::WriteAllText($f2, $c2, [System.Text.Encoding]::UTF8)

Write-Host "Updated simulation text colors to dark slate."
