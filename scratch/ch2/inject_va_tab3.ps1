$tab3Path = "scratch\ch2\tab3_symmetric.html"
$va3aPath = "scratch\ch2\va2_3a.html"
$va3bPath = "scratch\ch2\va2_3b.html"

$tab3 = [System.IO.File]::ReadAllText($tab3Path, [System.Text.Encoding]::UTF8)
$va3a = [System.IO.File]::ReadAllText($va3aPath, [System.Text.Encoding]::UTF8)
$va3b = [System.IO.File]::ReadAllText($va3bPath, [System.Text.Encoding]::UTF8)

# Replace old placeholder Aid 3 (Feistel)
$pattern1 = '(?s)<!-- GRAPHICAL AID 3: FEISTEL ROUND FLOWCHART -->.*?</div>\s*</div>\s*(?=<!-- FEISTEL CORE PROPERTIES -->)'
if ($tab3 -match $pattern1) {
    $tab3 = [regex]::Replace($tab3, $pattern1, ($va3a + "`r`n`r`n                        "))
    Write-Host "Replaced old Feistel aid with VA2.3a"
} else {
    Write-Host "ERROR: Feistel pattern not found!"
}

# Replace old placeholder Aid 4 (AES Pipeline)
$pattern2 = '(?s)<!-- GRAPHICAL AID 4: AES 10-ROUND PIPELINE -->.*?</div>\s*</div>\s*(?=<!-- AES 4 ROUND OPERATIONS)'
if ($tab3 -match $pattern2) {
    $tab3 = [regex]::Replace($tab3, $pattern2, ($va3b + "`r`n`r`n                        "))
    Write-Host "Replaced old AES pipeline aid with VA2.3b"
} else {
    Write-Host "ERROR: AES pipeline pattern not found!"
}

[System.IO.File]::WriteAllText($tab3Path, $tab3, [System.Text.Encoding]::UTF8)
Write-Host "Updated tab3_symmetric.html successfully!"
