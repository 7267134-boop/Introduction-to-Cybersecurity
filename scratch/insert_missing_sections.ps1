$htmlPath = Join-Path $PSScriptRoot "..\chapter_1.html"
$tab2VPath = Join-Path $PSScriptRoot "snippets\tab2_threat_variables.html"
$tab3PPath = Join-Path $PSScriptRoot "snippets\tab3_physical_security.html"

$html = [System.IO.File]::ReadAllText($htmlPath, [System.Text.Encoding]::UTF8)
$tab2V = [System.IO.File]::ReadAllText($tab2VPath, [System.Text.Encoding]::UTF8)
$tab3P = [System.IO.File]::ReadAllText($tab3PPath, [System.Text.Encoding]::UTF8)

# 1. Insert Threat Variables in Tab 2
$anchorTab2 = "<!-- 1. INTRO & 4 ASSETS -->"
$pos2 = $html.IndexOf($anchorTab2)
if ($pos2 -gt 0) {
    Write-Host "Inserting Threat Variables at position $pos2"
    $html = $html.Substring(0, $pos2) + $tab2V + "`r`n`r`n                        " + $html.Substring($pos2)
} else {
    Write-Error "Could not find anchor: $anchorTab2"
}

# 2. Insert Physical Security in Tab 3
$anchorTab3 = "<!-- 5. IT VS PHYSICAL SECURITY (FORR06) -->"
$pos3 = $html.IndexOf($anchorTab3)
if ($pos3 -gt 0) {
    Write-Host "Inserting Physical Security at position $pos3"
    $html = $html.Substring(0, $pos3) + $tab3P + "`r`n`r`n                        " + $html.Substring($pos3)
} else {
    Write-Error "Could not find anchor: $anchorTab3"
}

# 3. Save chapter_1.html
[System.IO.File]::WriteAllText($htmlPath, $html, [System.Text.Encoding]::UTF8)
Write-Host "Successfully saved chapter_1.html (length: $($html.Length) chars)"

# 4. Also copy to chapter_1_4.html and chapter_1_3.html to prevent any version confusion
$c14Path = Join-Path $PSScriptRoot "..\chapter_1_4.html"
$c13Path = Join-Path $PSScriptRoot "..\chapter_1_3.html"
[System.IO.File]::WriteAllText($c14Path, $html, [System.Text.Encoding]::UTF8)
[System.IO.File]::WriteAllText($c13Path, $html, [System.Text.Encoding]::UTF8)
Write-Host "Synchronized to chapter_1_4.html and chapter_1_3.html"
