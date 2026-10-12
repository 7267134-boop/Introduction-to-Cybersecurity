$lines = [System.IO.File]::ReadAllLines("scratch/ch3/tab2_protocols.html", [System.Text.Encoding]::UTF8)
$stack = 0
for ($i=0; $i -lt 196; $i++) {
    $line = $lines[$i]
    $o = ([regex]::Matches($line, "<div\b", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)).Count
    $c = ([regex]::Matches($line, "</div>", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)).Count
    $stack += ($o - $c)
    if ($i -ge 85) {
        Write-Output "$($i+1): (o=$o, c=$c, stack=$stack) $($line.Trim())"
    }
}
