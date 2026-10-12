param([string]$filePath)

$lines = [System.IO.File]::ReadAllLines($filePath, [System.Text.Encoding]::UTF8)
$depth = 0

for ($i = 0; $i -lt $lines.Length; $i++) {
    $line = $lines[$i]
    $lineNum = $i + 1
    $opens = ([regex]::Matches($line, '<div(\s+[^>]*)?>', [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)).Count
    $closes = ([regex]::Matches($line, '</div>', [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)).Count
    
    $prevDepth = $depth
    $depth += ($opens - $closes)
    
    if ($line -match '<!-- Visual Aid' -or $line -match '<!-- UNIT' -or $line -match '<!-- END' -or $line -match 'id="tab-') {
        Write-Host "Line $lineNum (Depth: $depth) : $line"
    }
}
Write-Host "Final Depth: $depth"
