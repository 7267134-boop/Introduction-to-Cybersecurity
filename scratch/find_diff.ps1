[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

function Find-Diff($file) {
    Write-Output "Analyzing $file"
    $lines = [System.IO.File]::ReadAllLines($file, [System.Text.Encoding]::UTF8)
    $depth = 0
    $stack = New-Object System.Collections.ArrayList
    for ($i = 0; $i -lt $lines.Length; $i++) {
        $matches = [regex]::Matches($lines[$i], '<div\b[^>]*>|</div>', 'IgnoreCase')
        foreach ($m in $matches) {
            if ($m.Value -like '</div>*') {
                $depth--
                if ($stack.Count -gt 0) {
                    $stack.RemoveAt($stack.Count - 1)
                }
            } else {
                $depth++
                $null = $stack.Add([PSCustomObject]@{ Line = $i + 1; Tag = $m.Value })
            }
        }
    }
    Write-Output "End of file depth: $depth"
    foreach ($item in $stack) {
        Write-Output "Unclosed: Line $($item.Line): $($item.Tag)"
    }
}

Find-Diff "chapter_1.html"
Find-Diff "chapter_2.html"
Find-Diff "chapter_3.html"
