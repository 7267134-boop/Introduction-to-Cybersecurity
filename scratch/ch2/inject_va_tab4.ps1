$tab4Path = "scratch\ch2\tab4_modes.html"
$va4aPath = "scratch\ch2\va2_4a.html"
$va4bPath = "scratch\ch2\va2_4b.html"

$tab4 = [System.IO.File]::ReadAllText($tab4Path, [System.Text.Encoding]::UTF8)
$va4a = [System.IO.File]::ReadAllText($va4aPath, [System.Text.Encoding]::UTF8)
$va4b = [System.IO.File]::ReadAllText($va4bPath, [System.Text.Encoding]::UTF8)

# Replace old placeholder Aid 1 (Modes comparison)
$pattern1 = '(?s)<!-- GRAPHICAL AID 1: VISUAL COMPARISON OF BLOCK CIPHER MODES \(RESTORED FROM BACKUP\) -->.*?</div>\s*</div>\s*(?=<!-- CONCEPT BOX WITH MODAL LAUNCHER BUTTON -->)'
if ($tab4 -match $pattern1) {
    $tab4 = [regex]::Replace($tab4, $pattern1, ($va4a + "`r`n`r`n                    "))
    Write-Host "Replaced old Modes comparison aid with VA2.4a"
} else {
    Write-Host "ERROR: Modes comparison pattern not found!"
}

# Replace old placeholder Aid 2 (Error propagation table)
$pattern2 = '(?s)<!-- SUMMARY ERROR PROPAGATION TABLE -->.*?</div>\s*</div>\s*(?=<!-- NAVIGATION FOOTER -->)'
if ($tab4 -match $pattern2) {
    $tab4 = [regex]::Replace($tab4, $pattern2, ($va4b + "`r`n`r`n                    "))
    Write-Host "Replaced old Error propagation table with VA2.4b"
} else {
    Write-Host "ERROR: Error propagation pattern not found!"
}

[System.IO.File]::WriteAllText($tab4Path, $tab4, [System.Text.Encoding]::UTF8)
Write-Host "Updated tab4_modes.html successfully!"
