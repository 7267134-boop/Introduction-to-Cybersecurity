[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

function Check-FileDivs($filename) {
    Write-Output "--- Checking $filename ---"
    $lines = [System.IO.File]::ReadAllLines($filename, [System.Text.Encoding]::UTF8)
    $depth = 0
    $stack = New-Object System.Collections.Generic.List[string]
    
    for ($i = 0; $i -lt $lines.Length; $i++) {
        $line = $lines[$i]
        
        # Match all open and close div tags on this line
        $matches = [System.Text.RegularExpressions.Regex]::Matches($line, '<div\b[^>]*>|</div>', 'IgnoreCase')
        foreach ($m in $matches) {
            if ($m.Value -like '</div>*') {
                $depth--
                if ($stack.Count -gt 0) { $stack.RemoveAt($stack.Count - 1) }
                if ($depth -lt 0) {
                    Write-Output "Line $($i+1): Extra closing </div>! Depth became $depth. Line: $($line.Trim())"
                }
            } else {
                $depth++
                $stack.Add("Line $($i+1): $($m.Value)")
            }
        }
    }
    Write-Output "Final depth at end of file: $depth"
    if ($depth -gt 0) {
        Write-Output "Unclosed divs remaining on stack (last 5):"
        $count = [Math]::Min(5, $stack.Count)
        for ($j = $stack.Count - $count; $j -lt $stack.Count; $j++) {
            Write-Output "  $($stack[$j])"
        }
    }
}

Check-FileDivs "chapter_1.html"
Check-FileDivs "chapter_2.html"
Check-FileDivs "chapter_3.html"
