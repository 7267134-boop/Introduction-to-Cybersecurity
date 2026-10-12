$tab5Path = "scratch\ch2\tab5_asymmetric.html"
$va5aPath = "scratch\ch2\va2_5a.html"
$va5bPath = "scratch\ch2\va2_5b.html"

$tab5 = [System.IO.File]::ReadAllText($tab5Path, [System.Text.Encoding]::UTF8)
$va5a = [System.IO.File]::ReadAllText($va5aPath, [System.Text.Encoding]::UTF8)
$va5b = [System.IO.File]::ReadAllText($va5bPath, [System.Text.Encoding]::UTF8)

# Replace old placeholder Aid 1 (Alice & Bob flow)
$pattern1 = '(?s)<!-- GRAPHICAL AID 1: ALICE & BOB ASYMMETRIC FLOW \(RESTORED FROM BACKUP\) -->.*?</div>\s*</div>\s*(?=<!-- GRAPHICAL AID 2: 6 REQUIREMENTS OF PUBLIC-KEY CIPHERS)'
if ($tab5 -match $pattern1) {
    $tab5 = [regex]::Replace($tab5, $pattern1, ($va5a + "`r`n`r`n                        "))
    Write-Host "Replaced old Alice & Bob flow with VA2.5a"
} else {
    Write-Host "ERROR: Alice & Bob pattern not found!"
}

# Replace old placeholder Aid 3 (RSA Pipeline)
$pattern2 = '(?s)<!-- GRAPHICAL AID 3: RSA PIPELINE WITH NUMERICAL EXAMPLE -->.*?</div>\s*</div>\s*(?=<!-- 4\. HEADQUARTERS DILEMMA)'
if ($tab5 -match $pattern2) {
    $tab5 = [regex]::Replace($tab5, $pattern2, ($va5b + "`r`n`r`n                        "))
    Write-Host "Replaced old RSA pipeline with VA2.5b"
} else {
    Write-Host "ERROR: RSA pipeline pattern not found!"
}

[System.IO.File]::WriteAllText($tab5Path, $tab5, [System.Text.Encoding]::UTF8)
Write-Host "Updated tab5_asymmetric.html successfully!"
