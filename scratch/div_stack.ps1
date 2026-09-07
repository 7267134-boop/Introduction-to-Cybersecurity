$lines = Get-Content chapter_1.html
$stack = New-Object System.Collections.Generic.Stack[int]
for ($i = 0; $i -lt $lines.Count; $i++) {
    $line = $lines[$i]
    $matches = [regex]::Matches($line, '<div[\s>]|</div>')
    foreach ($m in $matches) {
        if ($m.Value.StartsWith('</div')) {
            if ($stack.Count -eq 0) {
                Write-Host "Unexpected </div> at line $($i+1): $line"
            } else {
                $null = $stack.Pop()
            }
        } else {
            $stack.Push($i + 1)
        }
    }
}
if ($stack.Count -gt 0) {
    Write-Host "Unclosed <div> tags from lines:"
    while ($stack.Count -gt 0) {
        Write-Host "  Line $($stack.Pop())"
    }
} else {
    Write-Host "All <div> tags perfectly matched!"
}
