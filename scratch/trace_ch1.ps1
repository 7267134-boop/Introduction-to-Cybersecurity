[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$lines = [System.IO.File]::ReadAllLines("chapter_1.html", [System.Text.Encoding]::UTF8)

$openCount = 0
$closeCount = 0

for ($i = 0; $i -lt $lines.Length; $i++) {
    $line = $lines[$i]
    $o = ([regex]::Matches($line, '<div\b', 'IgnoreCase')).Count
    $c = ([regex]::Matches($line, '</div>', 'IgnoreCase')).Count
    $openCount += $o
    $closeCount += $c
    if ($openCount - $closeCount -lt 0) {
        Write-Output "Line $($i+1): Negative balance! Open=$openCount, Close=$closeCount. Line: $line"
    }
}
Write-Output "Total: Open=$openCount, Close=$closeCount"
