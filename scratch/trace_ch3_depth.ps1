[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$lines = [System.IO.File]::ReadAllLines("chapter_3.html", [System.Text.Encoding]::UTF8)

$depth = 0
for ($i = 0; $i -lt $lines.Length; $i++) {
    $line = $lines[$i]
    $o = ([regex]::Matches($line, '<div\b', 'IgnoreCase')).Count
    $c = ([regex]::Matches($line, '</div>', 'IgnoreCase')).Count
    $depth += ($o - $c)
    if ($depth -le 0 -and $i -lt $lines.Length - 50) {
        Write-Output "Depth became $depth at Line $($i+1): $line"
    }
}
