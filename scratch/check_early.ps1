$lines = Get-Content chapter_1.html
$stack = New-Object System.Collections.Generic.Stack[PSObject]
for ($i = 105; $i -lt 305; $i++) {
    $line = $lines[$i]
    $matches = [regex]::Matches($line, '<div[\s>]|</div>')
    foreach ($m in $matches) {
        if ($m.Value.StartsWith('</div')) {
            if ($stack.Count -gt 0) {
                $top = $stack.Pop()
                # Write-Host "Line $($i+1) closed line $($top.Line)"
            } else {
                Write-Host "Premature close at line $($i+1): $line"
            }
        } else {
            $stack.Push([PSCustomObject]@{ Line = $i + 1; Content = $line.Trim() })
        }
    }
}
Write-Host "Remaining open at line 305:"
foreach ($item in $stack) {
    Write-Host "  Line $($item.Line): $($item.Content)"
}
