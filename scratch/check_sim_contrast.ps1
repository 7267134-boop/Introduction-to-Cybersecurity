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
        $m = [regex]::Matches($c, 'text-(?:slate-(?:200|300|400)|white)').Count
        Write-Host "$rel : $m light text occurrences"
    }
}
