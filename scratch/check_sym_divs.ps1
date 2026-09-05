[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$lines = [System.IO.File]::ReadAllLines("chapter_2.html", [System.Text.Encoding]::UTF8)

$stack = New-Object System.Collections.ArrayList
for ($i = 360; $i -lt 746; $i++) {
    $matches = [regex]::Matches($lines[$i], '<div\b[^>]*>|</div>', 'IgnoreCase')
    foreach ($m in $matches) {
        if ($m.Value -like '</div>*') {
            if ($stack.Count -gt 0) {
                $stack.RemoveAt($stack.Count - 1)
            } else {
                Write-Output "Extra </div> at Line $($i+1): $($lines[$i])"
            }
        } else {
            $null = $stack.Add([PSCustomObject]@{ Line = $i + 1; Tag = $m.Value })
        }
    }
}
Write-Output "Remaining unclosed in tab-symmetric: $($stack.Count)"
foreach ($item in $stack) {
    Write-Output "  Line $($item.Line): $($item.Tag)"
}
