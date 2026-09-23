$utf8 = [System.Text.Encoding]::UTF8
$lines = [System.IO.File]::ReadAllLines("chapter_2.html", $utf8)
for ($i = 0; $i -lt $lines.Length; $i++) {
    if ($lines[$i] -match "id=.tab-asymmetric" -or $lines[$i] -match "RSA") {
        Write-Host "$($i + 1): $($lines[$i].Substring(0, [Math]::Min(100, $lines[$i].Length)))"
    }
}
