$lines = Get-Content "scratch/ch8/tab2.html"
$depth = 0
for ($i = 0; $i -lt $lines.Count; $i++) {
    $line = $lines[$i]
    $o = [regex]::Matches($line, '<div(\s|>)').Count
    $c = [regex]::Matches($line, '</div>').Count
    if ($o -gt 0 -or $c -gt 0) {
        $depth += ($o - $c)
        Write-Host "Line $($i+1): [+$o/-$c | Depth: $depth] $line"
    }
}
Write-Host "FINAL DEPTH: $depth"
