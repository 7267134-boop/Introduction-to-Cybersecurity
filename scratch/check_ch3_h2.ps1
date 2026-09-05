[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$lines = [System.IO.File]::ReadAllLines("chapter_3.html", [System.Text.Encoding]::UTF8)
$secs = @("tab-mfa-1", "mod-2", "tab-storage", "tab-attacks", "tab-mfa-2", "tab-mfa-3", "tab-otp", "tab-needham", "tab-kerberos")
foreach ($s in $secs) {
    for ($i = 0; $i -lt $lines.Length; $i++) {
        if ($lines[$i] -match ('<section\s+id="' + $s + '"')) {
            for ($j = $i; $j -lt [Math]::Min($i + 15, $lines.Length); $j++) {
                if ($lines[$j] -match '<h2') {
                    Write-Output ("[$s] Line {0}: {1}" -f ($j + 1), $lines[$j].Trim())
                }
            }
        }
    }
}
