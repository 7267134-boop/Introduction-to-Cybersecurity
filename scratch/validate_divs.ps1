param($filePath = "chapter_1.html")
$c = Get-Content -Raw -Encoding UTF8 $filePath
$lines = $c -split "`r?`n"

$tabNames = @("tab-cia", "tab-threats", "tab-standards", "tab-privacy")
for ($t = 0; $t -lt $tabNames.Count; $t++) {
    $tabId = $tabNames[$t]
    $startIdx = -1
    $endIdx = -1
    for ($i = 0; $i -lt $lines.Count; $i++) {
        if ($lines[$i] -match "id=`"$tabId`"") {
            $startIdx = $i
            break
        }
    }
    if ($startIdx -ge 0) {
        # find closing </section>
        $balSec = 0
        for ($i = $startIdx; $i -lt $lines.Count; $i++) {
            $secO = ([regex]::Matches($lines[$i], '<section\b', 'IgnoreCase')).Count
            $secC = ([regex]::Matches($lines[$i], '</section>', 'IgnoreCase')).Count
            $balSec += ($secO - $secC)
            if ($balSec -eq 0) {
                $endIdx = $i
                break
            }
        }
    }
    
    if ($startIdx -ge 0 -and $endIdx -ge 0) {
        $bal = 0
        $minBal = 0
        $badLine = -1
        for ($i = $startIdx; $i -le $endIdx; $i++) {
            $opens = ([regex]::Matches($lines[$i], '<div\b', 'IgnoreCase')).Count
            $closes = ([regex]::Matches($lines[$i], '</div>', 'IgnoreCase')).Count
            $bal += ($opens - $closes)
            if ($bal -lt $minBal) {
                $minBal = $bal
                $badLine = $i + 1
            }
        }
        Write-Output "Tab: $tabId (Lines $($startIdx + 1) to $($endIdx + 1)): Final div balance = $bal, Min balance = $minBal"
    } else {
        Write-Output "Tab: $tabId NOT found or unclosed"
    }
}
