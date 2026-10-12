$curr = Get-Location
1..6 | ForEach-Object {
    $ch = $_
    $f = Join-Path $curr ("chapter_" + $ch + ".html")
    if (Test-Path $f) {
        $content = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
        $scripts = [regex]::Matches($content, '<script[^>]*src=["\x27]([^"\x27]*\.js)["\x27]')
        Write-Host "--- Chapter $ch Scripts ---"
        foreach ($s in $scripts) {
            $src = $s.Groups[1].Value
            $fullSrc = Join-Path $curr ($src.Replace('/', '\'))
            if (Test-Path $fullSrc) {
                $js = [System.IO.File]::ReadAllText($fullSrc, [System.Text.Encoding]::UTF8)
                $darkCount = [regex]::Matches($js, 'bg-(slate|gray|zinc|neutral|emerald|stone)-(800|900|950)|bg-black|from-slate-900|from-slate-950|from-emerald-950').Count
                Write-Host "   $src : DarkCount=$darkCount"
            } else {
                Write-Host "   $src : (External or Not Found)"
            }
        }
    }
}
