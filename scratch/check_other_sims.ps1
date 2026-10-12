$curr = Get-Location
$sims = @("sim_1_2_vectors.js", "sim_1_3_sources.js", "sim_1_4_risk.js")
foreach ($s in $sims) {
    $f = Join-Path $curr ("assets\js\deep_simulations\" + $s)
    $c = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
    $lines = $c -split "`r?`n"
    Write-Host "=== $s ==="
    for ($i = 0; $i -lt $lines.Length; $i++) {
        if ($lines[$i] -match 'text-(?:slate-(?:200|300|400)|white)') {
            Write-Host "$($i + 1): $($lines[$i].Trim())"
        }
    }
}
