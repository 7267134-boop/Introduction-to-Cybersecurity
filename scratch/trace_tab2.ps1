$lines = [System.IO.File]::ReadAllLines("scratch/ch3/tab2_protocols.html", [System.Text.Encoding]::UTF8)
$stack = 0
for ($i=0; $i -lt $lines.Length; $i++) {
    $line = $lines[$i]
    $o = ([regex]::Matches($line, "<div\b", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)).Count
    $c = ([regex]::Matches($line, "</div>", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)).Count
    $stack += ($o - $c)
    if ($line.Contains("concept-box") -or $line.Contains("</section>")) {
        Write-Output "$($i+1): depth=$stack | $($line.Trim())"
    }
}
