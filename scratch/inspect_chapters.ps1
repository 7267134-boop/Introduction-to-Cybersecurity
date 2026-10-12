$curr = Get-Location
1..6 | ForEach-Object {
    $ch = $_
    $f = Join-Path $curr ("chapter_" + $ch + ".html")
    if (Test-Path $f) {
        $content = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
        $m1 = [regex]::Matches($content, "bg-slate-900").Count
        $m2 = [regex]::Matches($content, "bg-slate-950").Count
        $m3 = [regex]::Matches($content, "bg-emerald-950").Count
        $m4 = [regex]::Matches($content, "bg-gray-900").Count
        $m5 = [regex]::Matches($content, "bg-black").Count
        $m6 = [regex]::Matches($content, "from-slate-900").Count
        $m7 = [regex]::Matches($content, "from-slate-950").Count
        $m8 = [regex]::Matches($content, "from-emerald-950").Count
        $totalDark = $m1 + $m2 + $m3 + $m4 + $m5 + $m6 + $m7 + $m8
        Write-Host "Chapter $ch : Length=$($content.Length), TotalDark=$totalDark (s900=$m1, s950=$m2, em950=$m3, g900=$m4, blk=$m5, fromS900=$m6, fromS950=$m7, fromEm950=$m8)"
    }
}
