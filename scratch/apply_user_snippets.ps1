$htmlPath = Join-Path $PSScriptRoot "..\chapter_1.html"
$tab3HPath = Join-Path $PSScriptRoot "snippets\tab3_human_factors.html"
$tab4PPath = Join-Path $PSScriptRoot "snippets\tab4_privacy_tools.html"

$html = [System.IO.File]::ReadAllText($htmlPath, [System.Text.Encoding]::UTF8)
$tab3H = [System.IO.File]::ReadAllText($tab3HPath, [System.Text.Encoding]::UTF8)
$tab4P = [System.IO.File]::ReadAllText($tab4PPath, [System.Text.Encoding]::UTF8)

# 1. Tab 3: Insert Human Factors and update SIEM numbering
$anchorSiem = "<!-- 6. AUDITING, LOGGING & SIEM -->"
$posSiem = $html.IndexOf($anchorSiem)
if ($posSiem -gt 0) {
    Write-Host "Inserting Human Factors at position $posSiem"
    $html = $html.Substring(0, $posSiem) + $tab3H + "`r`n`r`n                        " + $html.Substring($posSiem)
    
    # Update badge in SIEM from 5 to 6
    $posSiemAfter = $html.IndexOf($anchorSiem)
    $oldBadge = "<span class=`"w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center text-base font-black`">5</span>"
    $newBadge = "<span class=`"w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center text-base font-black`">6</span>"
    $posBadge = $html.IndexOf($oldBadge, $posSiemAfter)
    if ($posBadge -gt 0 -and $posBadge -lt ($posSiemAfter + 300)) {
        Write-Host "Updating SIEM badge from 5 to 6"
        $html = $html.Substring(0, $posBadge) + $newBadge + $html.Substring($posBadge + $oldBadge.Length)
    } else {
        Write-Warning "Could not find oldBadge 5 near SIEM"
    }
} else {
    Write-Error "Could not find $anchorSiem"
}

# 2. Tab 4: Replace old privacy tools section with tab4_privacy_tools
$anchorOldPStart = "<!-- 4. NETWORK PRIVACY TOOLS & SIMULATION LAUNCHER -->"
$anchorOldPEnd = "<!-- 5. DATA ANONYMIZATION -->"

$posOldStart = $html.IndexOf($anchorOldPStart)
$posOldEnd = $html.IndexOf($anchorOldPEnd)

if ($posOldStart -gt 0 -and $posOldEnd -gt $posOldStart) {
    Write-Host "Replacing Tab 4 Privacy Tools between $posOldStart and $posOldEnd"
    $html = $html.Substring(0, $posOldStart) + $tab4P + "`r`n`r`n                        " + $html.Substring($posOldEnd)
} else {
    Write-Error "Could not find old Tab 4 Privacy Tools boundaries"
}

# 3. Save chapter_1.html
[System.IO.File]::WriteAllText($htmlPath, $html, [System.Text.Encoding]::UTF8)
Write-Host "Successfully saved chapter_1.html (length: $($html.Length) chars)"

# 4. Copy to chapter_1_4.html and chapter_1_3.html
$c14Path = Join-Path $PSScriptRoot "..\chapter_1_4.html"
$c13Path = Join-Path $PSScriptRoot "..\chapter_1_3.html"
[System.IO.File]::WriteAllText($c14Path, $html, [System.Text.Encoding]::UTF8)
[System.IO.File]::WriteAllText($c13Path, $html, [System.Text.Encoding]::UTF8)
Write-Host "Synchronized to chapter_1_4.html and chapter_1_3.html"
