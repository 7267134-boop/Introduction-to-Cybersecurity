[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

function Validate-Html($filename) {
    Write-Output "========================================"
    Write-Output "VALIDATING: $filename"
    Write-Output "========================================"
    $text = [System.IO.File]::ReadAllText($filename, [System.Text.Encoding]::UTF8)

    # First remove HTML comments <!-- ... --> so tags inside comments don't count
    $cleanText = [System.Text.RegularExpressions.Regex]::Replace($text, '<!--[\s\S]*?-->', '')

    # Find all div tags
    $matches = [System.Text.RegularExpressions.Regex]::Matches($cleanText, '<(/?)div(\s+[^>]*)?>', 'IgnoreCase')
    
    $stack = New-Object System.Collections.Generic.List[int] # stores line numbers
    $extraCloses = New-Object System.Collections.Generic.List[int]

    foreach ($m in $matches) {
        $isClose = $m.Groups[1].Value -eq '/'
        $idx = $m.Index
        
        # calculate line
        $lineNum = 1
        for ($k = 0; $k -lt $idx; $k++) {
            if ($cleanText[$k] -eq "`n") { $lineNum++ }
        }

        if ($isClose) {
            if ($stack.Count -gt 0) {
                $stack.RemoveAt($stack.Count - 1)
            } else {
                $extraCloses.Add($lineNum)
            }
        } else {
            $stack.Add($lineNum)
        }
    }

    Write-Output "Total opening divs: $( ($matches | Where-Object { $_.Groups[1].Value -ne '/' }).Count )"
    Write-Output "Total closing divs: $( ($matches | Where-Object { $_.Groups[1].Value -eq '/' }).Count )"
    Write-Output "Extra closing </div> tags count: $($extraCloses.Count)"
    foreach ($line in $extraCloses) {
        Write-Output "  EXTRA </div> at line $line"
    }
    Write-Output "Unclosed <div> tags count: $($stack.Count)"
    foreach ($line in $stack) {
        Write-Output "  UNCLOSED <div> at line $line"
    }
}

Get-ChildItem -Path "chapter_*.html" | Sort-Object Name | ForEach-Object {
    Validate-Html $_.FullName
}
