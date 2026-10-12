$path = "scratch\ch1\tab4_privacy.html"
$content = [System.IO.File]::ReadAllText($path, [System.Text.Encoding]::UTF8)

$va1_4a = [System.IO.File]::ReadAllText("scratch\ch1\va1_4a.html", [System.Text.Encoding]::UTF8)
$va1_4b = [System.IO.File]::ReadAllText("scratch\ch1\va1_4b.html", [System.Text.Encoding]::UTF8)

# Target 1: after US Privacy Act of 1974 box, before Section 3
$m1 = "<!-- 3. NETWORK PRIVACY TOOLS & REQUIREMENTS -->"
if ($content.Contains($m1)) {
    $idx1 = $content.IndexOf($m1)
    $content = $content.Substring(0, $idx1) + $va1_4a + "`r`n`r`n                        " + $content.Substring($idx1)
    Write-Host "Inserted Visual Aid 1.4a successfully!"
} else {
    Write-Host "Could not find Target 1 for tab 4!"
}

# Target 2: before Section 6 (Ethics)
$m2 = "<!-- 6. PROFESSIONAL ETHICS & PASSWORD CRACKING CASE -->"
if ($content.Contains($m2)) {
    $idx2 = $content.IndexOf($m2)
    $content = $content.Substring(0, $idx2) + $va1_4b + "`r`n`r`n                        " + $content.Substring($idx2)
    Write-Host "Inserted Visual Aid 1.4b successfully!"
} else {
    Write-Host "Could not find Target 2 for tab 4!"
}

[System.IO.File]::WriteAllText($path, $content, [System.Text.Encoding]::UTF8)
Write-Host "Saved updated tab4_privacy.html!"
