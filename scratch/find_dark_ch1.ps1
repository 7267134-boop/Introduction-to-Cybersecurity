$curr = Get-Location
$f = Join-Path $curr "chapter_1.html"
$content = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
$lines = $content -split "`r?`n"
for ($i = 0; $i -lt $lines.Length; $i++) {
    $line = $lines[$i]
    if ($line -match 'bg-(slate|gray|zinc|neutral|emerald|stone)-(800|900|950)|bg-black|from-slate-900|from-slate-950|from-emerald-950') {
        Write-Host ("Line " + ($i + 1) + ": " + $line.Trim().Substring(0, [Math]::Min(120, $line.Trim().Length)))
    }
}
