param([string]$filePath)

$lines = [System.IO.File]::ReadAllLines($filePath, [System.Text.Encoding]::UTF8)
$stack = New-Object System.Collections.ArrayList

for ($i = 0; $i -lt $lines.Length; $i++) {
    $line = $lines[$i]
    $lineNum = $i + 1
    $matches = [regex]::Matches($line, "(<div(\s+[^>]*)?>|</div>)", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
    foreach ($m in $matches) {
        $val = $m.Value
        if ($val -like "<div*") {
            [void]$stack.Add([PSCustomObject]@{ Line = $lineNum; Text = $line.Trim() })
        } elseif ($val -eq "</div>") {
            if ($stack.Count -gt 0) {
                $stack.RemoveAt($stack.Count - 1)
            }
        }
    }
}

Write-Host "File: $filePath - Remaining open divs count: $($stack.Count)"
foreach ($item in $stack) {
    Write-Host "Line $($item.Line) : $($item.Text)"
}
