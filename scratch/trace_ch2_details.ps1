[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$lines = [System.IO.File]::ReadAllLines("chapter_2.html", [System.Text.Encoding]::UTF8)

function Trace-Section($name, $startLine, $endLine) {
    Write-Output "--- Tracing $name (lines $startLine-$endLine) ---"
    $stack = New-Object System.Collections.ArrayList
    for ($i = $startLine - 1; $i -lt $endLine; $i++) {
        $matches = [regex]::Matches($lines[$i], '<div\b[^>]*>|</div>', 'IgnoreCase')
        foreach ($m in $matches) {
            if ($m.Value -like '</div>*') {
                if ($stack.Count -gt 0) {
                    $stack.RemoveAt($stack.Count - 1)
                } else {
                    Write-Output "EXTRA </div> at Line $($i+1): $($lines[$i].Trim())"
                }
            } else {
                $null = $stack.Add([PSCustomObject]@{ Line = $i + 1; Tag = $m.Value })
            }
        }
    }
    Write-Output "Remaining unclosed ($($stack.Count)):"
    foreach ($item in $stack) {
        Write-Output "  Line $($item.Line): $($item.Tag)"
    }
}

Trace-Section "tab-symmetric" 361 747
Trace-Section "tab-modes" 749 897
Trace-Section "tab-auth" 1193 1750
