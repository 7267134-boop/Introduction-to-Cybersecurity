[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$lines = [System.IO.File]::ReadAllLines("chapter_3.html", [System.Text.Encoding]::UTF8)

$depth = 0
for ($i = 112; $i -lt 692; $i++) {
    $line = $lines[$i]
    $o = ([regex]::Matches($line, '<div\b', 'IgnoreCase')).Count
    $c = ([regex]::Matches($line, '</div>', 'IgnoreCase')).Count
    $depth += ($o - $c)
    if ($depth -le 0) {
        Write-Output "Line $($i+1): Depth dropped to $depth! Content: $line"
    }
}
