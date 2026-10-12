$lines = [System.IO.File]::ReadAllLines("scratch\ch1\slice_tail.html", [System.Text.Encoding]::UTF8)
$stackArr = @()
for ($i = 0; $i -lt $lines.Length; $i++) {
    $line = $lines[$i]
    $matches = [regex]::Matches($line, '<(/?div)[\s>]')
    foreach ($m in $matches) {
        if ($m.Value.StartsWith('</')) {
            if ($stackArr.Count -gt 0) {
                $stackArr = $stackArr[0..($stackArr.Count - 2)]
            } else {
                Write-Host "Unmatched closing div at line $($i+1)"
            }
        } else {
            $stackArr += ($i + 1)
        }
    }
}
Write-Host "slice_tail remaining unclosed divs opened at lines:"
$stackArr | ForEach-Object { Write-Host " - line $_" }
