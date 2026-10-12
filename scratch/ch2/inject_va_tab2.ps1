$tab2Path = "scratch\ch2\tab2_classical.html"
$va2aPath = "scratch\ch2\va2_2a.html"
$va2bPath = "scratch\ch2\va2_2b.html"

$tab2 = [System.IO.File]::ReadAllText($tab2Path, [System.Text.Encoding]::UTF8)
$va2a = [System.IO.File]::ReadAllText($va2aPath, [System.Text.Encoding]::UTF8)
$va2b = [System.IO.File]::ReadAllText($va2bPath, [System.Text.Encoding]::UTF8)

# Insert VA2.2a before Section 3
$target1 = "<!-- 3. TRANSPOSITION CIPHERS & SCYTALE -->"
if ($tab2.Contains($target1)) {
    $tab2 = $tab2.Replace($target1, ($va2a + "`r`n`r`n                    " + $target1))
    Write-Host "Inserted VA2.2a before Section 3"
} else {
    Write-Host "ERROR: Section 3 target not found!"
}

# Replace old placeholder Aid for key reuse with VA2.2b
$pattern2 = '(?s)<!-- GRAPHICAL AID: THE DISASTER OF KEY REUSE & SEND CASH FIGURE -->.*?</div>\s*</div>\s*(?=<!-- KEY EXTRACTION WHEN ORIGINAL MESSAGE IS KNOWN -->)'
if ($tab2 -match $pattern2) {
    $tab2 = [regex]::Replace($tab2, $pattern2, ($va2b + "`r`n`r`n                        "))
    Write-Host "Replaced old key reuse box with VA2.2b"
} else {
    Write-Host "ERROR: Old key reuse pattern not found!"
}

[System.IO.File]::WriteAllText($tab2Path, $tab2, [System.Text.Encoding]::UTF8)
Write-Host "Updated tab2_classical.html successfully!"
