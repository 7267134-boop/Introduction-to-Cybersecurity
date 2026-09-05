[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$lines = [System.IO.File]::ReadAllLines("chapter_2.html", [System.Text.Encoding]::UTF8)

$sections = @('tab-fundamentals', 'tab-classical', 'tab-symmetric', 'tab-modes', 'tab-asymmetric', 'tab-auth')

for ($s = 0; $s -lt $sections.Length; $s++) {
    $sec = $sections[$s]
    $start = -1
    $end = -1
    for ($i = 0; $i -lt $lines.Length; $i++) {
        if ($lines[$i] -match "<section\s+id=`"$sec`"") { $start = $i }
        if ($start -ge 0 -and $lines[$i] -match '</section>') {
            $end = $i
            # check if it's really the end of tab
            if ($lines[$i] -match "End of $sec" -or $sec -eq 'tab-auth') {
                break
            }
        }
    }
    
    $o = 0; $c = 0
    for ($j = $start; $j -le $end; $j++) {
        $o += ([regex]::Matches($lines[$j], '<div\b', 'IgnoreCase')).Count
        $c += ([regex]::Matches($lines[$j], '</div>', 'IgnoreCase')).Count
    }
    Write-Output "Section $sec (lines $($start+1)-$($end+1)): open=$o, close=$c, diff=$($o - $c)"
}
