$path = "scratch\ch1\tab2_threats.html"
$content = [System.IO.File]::ReadAllText($path, [System.Text.Encoding]::UTF8)

# Read visual aid 1.2a and 1.2b from scratch files
$va1_2a = [System.IO.File]::ReadAllText("scratch\ch1\va1_2a.html", [System.Text.Encoding]::UTF8)
$va1_2b = [System.IO.File]::ReadAllText("scratch\ch1\va1_2b.html", [System.Text.Encoding]::UTF8)

# Target 1: after method 8 closing div, before section 4
$target1 = '                                </div>' + "`r`n" +
'                            </div>' + "`r`n" +
'                        </div>' + "`r`n" +
'`r`n' +
'                        <!-- 4. FEATURED CASE STUDY: STUXNET -->'

if ($content.Contains("<!-- 4. FEATURED CASE STUDY: STUXNET -->")) {
    $idx1 = $content.IndexOf("<!-- 4. FEATURED CASE STUDY: STUXNET -->")
    $content = $content.Substring(0, $idx1) + $va1_2a + "`r`n`r`n                        " + $content.Substring($idx1)
    Write-Host "Inserted Visual Aid 1.2a successfully!"
} else {
    Write-Host "Could not find Target 1!"
}

# Target 2: after stuxnet closing div, before section 5
if ($content.Contains("<!-- 5. CROSS-ASSET VULNERABILITY MATRIX -->")) {
    $idx2 = $content.IndexOf("<!-- 5. CROSS-ASSET VULNERABILITY MATRIX -->")
    $content = $content.Substring(0, $idx2) + $va1_2b + "`r`n`r`n                        " + $content.Substring($idx2)
    Write-Host "Inserted Visual Aid 1.2b successfully!"
} else {
    Write-Host "Could not find Target 2!"
}

[System.IO.File]::WriteAllText($path, $content, [System.Text.Encoding]::UTF8)
Write-Host "Saved updated tab2_threats.html!"
