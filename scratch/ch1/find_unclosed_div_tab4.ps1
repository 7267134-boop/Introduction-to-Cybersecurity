$lines = [System.IO.File]::ReadAllLines("scratch\ch1\tab4_privacy.html", [System.Text.Encoding]::UTF8)
$stack = 0
for ($i = 0; $i -lt $lines.Length; $i++) {
    $line = $lines[$i]
    $o = [regex]::Matches($line, '<div[\s>]').Count
    $c = [regex]::Matches($line, '</div>').Count
    $stack += ($o - $c)
    # Write-Host "$($i+1): delta=$stack"
}
Write-Host "tab4_privacy final stack: $stack"

# Find unclosed tags by depth tracking
$stackArr = @()
for ($i = 0; $i -lt $lines.Length; $i++) {
    $line = $lines[$i]
    $matches = [regex]::Matches($line, '<(/?div)[\s>]')
    foreach ($m in $matches) {
        if ($m.Value.StartsWith('</')) {
            if ($stackArr.Count -gt 0) {
                $stackArr = $stackArr[0..($stackArr.Count - 2)]
            } else {
                Write-Host "Extra closing div at line $($i+1)"
            }
        } else {
            $stackArr += ($i + 1)
        }
    }
}
Write-Host "Unclosed divs opened at lines:"
$stackArr | ForEach-Object { Write-Host " - line $_" }
