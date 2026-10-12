$tab1Path = "scratch\ch2\tab1_fundamentals.html"
$va1aPath = "scratch\ch2\va2_1a.html"
$va1bPath = "scratch\ch2\va2_1b.html"

$tab1 = [System.IO.File]::ReadAllText($tab1Path, [System.Text.Encoding]::UTF8)
$va1a = [System.IO.File]::ReadAllText($va1aPath, [System.Text.Encoding]::UTF8)
$va1b = [System.IO.File]::ReadAllText($va1bPath, [System.Text.Encoding]::UTF8)

# Replace old placeholder GRAPHICAL AID 2
$pattern = '(?s)<!-- GRAPHICAL AID 2: KERCKHOFFS PRINCIPLE FLOWCHART -->.*?</div>\s*</div>\s*(?=<!-- 4 CRITICAL REASONS FOR KERCKHOFFS -->)'
if ($tab1 -match $pattern) {
    $tab1 = [regex]::Replace($tab1, $pattern, ($va1a + "`r`n`r`n                        "))
    Write-Host "Replaced old AID 2 with VA2.1a"
} else {
    Write-Host "ERROR: Could not find old AID 2 pattern!"
}

# Insert VA2.1b before section 4
$target = "<!-- 4. SHANNON'S CONFUSION & DIFFUSION -->"
if ($tab1.Contains($target)) {
    $tab1 = $tab1.Replace($target, ($va1b + "`r`n`r`n                    " + $target))
    Write-Host "Inserted VA2.1b before Section 4"
} else {
    Write-Host "ERROR: Could not find Section 4 target!"
}

[System.IO.File]::WriteAllText($tab1Path, $tab1, [System.Text.Encoding]::UTF8)
Write-Host "Updated tab1_fundamentals.html successfully!"
