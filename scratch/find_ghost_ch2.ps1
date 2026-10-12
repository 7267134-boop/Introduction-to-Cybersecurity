$curr = Get-Location
$f = Join-Path $curr "chapter_2.html"
$c = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
$lines = $c -split "`r?`n"
Write-Host "Scanning chapter_2.html for ghost text and transparent gradients:"
for ($i = 0; $i -lt $lines.Length; $i++) {
    $l = $lines[$i]
    if ($l -match 'bg-clip-text|text-slate-200|text-(?:teal|indigo|emerald|amber|rose)-200|bg-white/10') {
        Write-Host "Line $($i + 1): " + $l.Trim().Substring(0, [Math]::Min(120, $l.Trim().Length))
    }
}
