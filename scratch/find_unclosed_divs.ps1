[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

function Parse-Tags($filename) {
    Write-Output "=== Parsing $filename ==="
    $text = [System.IO.File]::ReadAllText($filename, [System.Text.Encoding]::UTF8)
    
    # We will iterate through all tags <div ...> and </div>
    # Using regex matches with index
    $regex = New-Object System.Text.RegularExpressions.Regex('<div\b[^>]*>|</div>', [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
    $matches = $regex.Matches($text)
    
    $stack = New-Object System.Collections.Generic.List[PSObject]
    
    foreach ($m in $matches) {
        $val = $m.Value
        $idx = $m.Index
        
        # Calculate line number
        $lineNum = 1
        $lastNewline = -1
        for ($k = 0; $k -lt $idx; $k++) {
            if ($text[$k] -eq "`n") {
                $lineNum++
                $lastNewline = $k
            }
        }
        
        if ($val -like '</div>*') {
            if ($stack.Count -eq 0) {
                Write-Output "EXTRA closing </div> at Line $lineNum!"
            } else {
                $stack.RemoveAt($stack.Count - 1)
            }
        } else {
            # Open div
            $obj = [PSCustomObject]@{
                Line = $lineNum
                Tag = $val
            }
            $stack.Add($obj)
        }
    }
    
    Write-Output "Finished. Unclosed divs count = $($stack.Count)"
    foreach ($item in $stack) {
        Write-Output "  Unclosed <div> from Line $($item.Line): $($item.Tag)"
    }
}

Parse-Tags "chapter_1.html"
Parse-Tags "chapter_2.html"
Parse-Tags "chapter_3.html"
