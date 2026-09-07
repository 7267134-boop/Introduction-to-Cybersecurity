$lines = Get-Content chapter_1.html
$stack = New-Object System.Collections.Generic.Stack[int]
for ($i = 0; $i -lt $lines.Count; $i++) {
    $line = $lines[$i]
    $matches = [regex]::Matches($line, '<div[\s>]|</div>')
    foreach ($m in $matches) {
        if ($m.Value.StartsWith('</div')) {
            if ($stack.Count -gt 0) {
                $openedAt = $stack.Pop()
                if ($openedAt -eq 108) {
                    Write-Host "Line 108 was closed by line $($i+1): $line"
                }
            }
        } else {
            $stack.Push($i + 1)
        }
    }
}
