$tab6Path = "scratch\ch2\tab6_auth.html"
$va6aPath = "scratch\ch2\va2_6a.html"
$va6bPath = "scratch\ch2\va2_6b.html"

$tab6 = [System.IO.File]::ReadAllText($tab6Path, [System.Text.Encoding]::UTF8)
$va6a = [System.IO.File]::ReadAllText($va6aPath, [System.Text.Encoding]::UTF8)
$va6b = [System.IO.File]::ReadAllText($va6bPath, [System.Text.Encoding]::UTF8)

# Insert VA2.6a before "THE 6 REQUIREMENTS ANALYTICAL GRID"
$target1 = "<!-- THE 6 REQUIREMENTS ANALYTICAL GRID (ORIGINAL VISUAL RESTORED) -->"
if ($tab6.Contains($target1)) {
    $tab6 = $tab6.Replace($target1, ($va6a + "`r`n`r`n            " + $target1))
    Write-Host "Inserted VA2.6a before Section 3 analytical grid"
} else {
    Write-Host "ERROR: Section 3 analytical grid target not found!"
}

# Replace old placeholder Aid 11 (X.509 Lifecycle) with VA2.6b
$pattern2 = '(?s)<!-- RESTORED VISUAL 11: 3-STAGE X.509 LIFECYCLE FLOWCHART -->.*?</div>\s*</div>\s*(?=<!-- X\.509 8 CORE FIELDS GRID -->)'
if ($tab6 -match $pattern2) {
    $tab6 = [regex]::Replace($tab6, $pattern2, ($va6b + "`r`n`r`n            "))
    Write-Host "Replaced old X.509 flowchart with VA2.6b"
} else {
    Write-Host "ERROR: X.509 flowchart pattern not found!"
}

[System.IO.File]::WriteAllText($tab6Path, $tab6, [System.Text.Encoding]::UTF8)
Write-Host "Updated tab6_auth.html successfully!"
