$curr = Get-Location
$f = Join-Path $curr "assets\js\deep_simulations\sim_1_1_cia.js"
$c = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
$lines = $c -split "`r?`n"
for ($i = 0; $i -lt $lines.Length; $i++) {
    if ($lines[$i] -match 'text-(?:slate-(?:200|300|400)|white)') {
        Write-Host "$($i + 1): $($lines[$i].Trim())"
    }
}
