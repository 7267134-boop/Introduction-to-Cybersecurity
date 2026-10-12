$lines = [System.IO.File]::ReadAllLines("chapter_1.html", [System.Text.Encoding]::UTF8)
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
Write-Host "Unclosed divs in chapter_1.html:"
foreach ($l in $stackArr) {
    Write-Host "Line $l : $($lines[$l - 1].Trim())"
}
