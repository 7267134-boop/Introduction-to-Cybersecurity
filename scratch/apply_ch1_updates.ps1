$utf8 = [System.Text.Encoding]::UTF8
$ch1Path = "chapter_1.html"
$content = [System.IO.File]::ReadAllText($ch1Path, $utf8)

$standardsAddition = [System.IO.File]::ReadAllText("scratch/ch1_standards_addition.html", $utf8)
$privacyAddition = [System.IO.File]::ReadAllText("scratch/ch1_privacy_addition.html", $utf8)

# Target 1: Find ISO article
$isoAnchor = '<div class="bg-red-100 text-red-700 font-bold p-2 rounded-lg text-xl">ISO</div>'
$isoIndex = $content.IndexOf($isoAnchor)
if ($isoIndex -lt 0) {
    Write-Error "ISO anchor not found!"
    exit 1
}

# Find </section> after ISO anchor
$sectionCloseIndex = $content.IndexOf("</section>", $isoIndex)
if ($sectionCloseIndex -lt 0) {
    Write-Error "Section close after ISO anchor not found!"
    exit 1
}

# Insert standardsAddition right before this </section>
$content = $content.Substring(0, $sectionCloseIndex) + "`r`n" + $standardsAddition + "`r`n" + $content.Substring($sectionCloseIndex)

# Target 2: in tab-privacy
$simTorAnchor = "<!-- SIMULATION: Tor Onion Routing -->"
$simTorIndex = $content.IndexOf($simTorAnchor)
if ($simTorIndex -lt 0) {
    Write-Error "Sim Tor anchor not found!"
    exit 1
}

$privacyTabAnchor = '<section id="tab-privacy"'
$privacyTabIndex = $content.IndexOf($privacyTabAnchor)
if ($privacyTabIndex -lt 0) {
    Write-Error "Privacy tab anchor not found!"
    exit 1
}

$sectionOpenInPrivacy = $content.IndexOf('<section class="space-y-8 text-lg text-slate-700 leading-relaxed">', $privacyTabIndex)
if ($sectionOpenInPrivacy -lt 0 -or $sectionOpenInPrivacy -gt $simTorIndex) {
    Write-Error "Section open in privacy not found or invalid!"
    exit 1
}

# Replace the range from $sectionOpenInPrivacy to $simTorIndex with $privacyAddition + "`r`n`r`n                        "
$content = $content.Substring(0, $sectionOpenInPrivacy) + $privacyAddition + "`r`n`r`n                        " + $content.Substring($simTorIndex)

[System.IO.File]::WriteAllText($ch1Path, $content, $utf8)
Write-Output "SUCCESS: Updated chapter_1.html with physical security, SIEM, risk assessment methods, and deep privacy content!"
