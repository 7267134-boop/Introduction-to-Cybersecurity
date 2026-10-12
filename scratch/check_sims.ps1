$content = Get-Content chapter_7.html -Raw
if ($content -match 'openSingleSim') { Write-Output "Found openSingleSim" } else { Write-Output "No openSingleSim" }
if ($content -match 'single-sim-modal') { Write-Output "Found single-sim-modal" } else { Write-Output "No single-sim-modal" }
if ($content -match 'simulations-store') { Write-Output "Found simulations-store" } else { Write-Output "No simulations-store" }
if ($content -match 'sim_7_') { Write-Output "Found sim_7_ references" }
