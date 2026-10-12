$curr = Get-Location
$f = Join-Path $curr "chapter_1.html"
$c = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
$lines = $c -split "`r?`n"
Write-Host "Finding light text in chapter_1.html:"
for ($i = 0; $i -lt $lines.Length; $i++) {
    $l = $lines[$i]
    if ($l -match 'text-(slate-(?:200|300|400)|emerald-400|teal-400|amber-400|cyan-400|rose-400|indigo-400|red-400)') {
        Write-Host "Line $($i + 1): " + $l.Trim().Substring(0, [Math]::Min(120, $l.Trim().Length))
    }
}
